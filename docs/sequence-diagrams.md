# Enterprise Execution Sequence Diagrams — Volume 4

## 1. End-to-End Gateway, Caching, and Multi-Tenant Execution Flow

```mermaid
sequenceDiagram
    autonumber
    actor Client as External Client / SaaS
    participant Gateway as Enterprise AI Gateway
    participant RBAC as Tenancy & RBAC Engine
    participant Cache as Semantic Cache Layer
    participant Billing as Billing & Quota Engine
    participant Orch as AI Orchestrator (Vol 2)
    participant Provider as NVIDIA / Gemini Adapter
    participant EventBus as Enterprise Event Bus

    Client->>Gateway: POST /api/v1/execute (API Key + Payload)
    Gateway->>RBAC: Validate API Key & Tenant Context
    RBAC-->>Gateway: TenantContext (orgId, wsId, role=Editor)
    
    Gateway->>RBAC: Check Permission ('llm:generate')
    RBAC-->>Gateway: Permission Allowed
    
    Gateway->>Cache: Check Semantic Cache (promptHash + orgId + wsId)
    alt Cache Hit (Exact or 98% Semantic Match)
        Cache-->>Gateway: Return Cached Response (0 latency, $0 cost)
        Gateway-->>Client: 200 OK (cached=true, output=...)
    else Cache Miss
        Gateway->>Billing: Check Quota & Token Balance (wsId)
        alt Quota Exceeded
            Billing-->>Gateway: 429 Rate Limit / Quota Exceeded
            Gateway-->>Client: 429 Too Many Requests
        else Quota Available
            Billing-->>Gateway: Quota Approved
            Gateway->>Orch: Execute Workflow (TenantContext, text, options)
            Orch->>Provider: LLM Generation API Request
            Provider-->>Orch: Generated Output + Token Usage
            Orch-->>Gateway: Execution Output + Telemetry
            
            Gateway->>Cache: Store Output in Semantic Cache (TTL 24h)
            Gateway->>Billing: Debit Token Balance (wsId, inputTokens, outputTokens)
            Gateway->>EventBus: Publish Event ('WorkflowExecuted', reqId, metrics)
            Gateway-->>Client: 200 OK (cached=false, output=...)
        end
    end
```

---

## 2. Asynchronous Job Queue & Dead-Letter Processing Flow

```mermaid
sequenceDiagram
    autonumber
    actor Client as Enterprise Client
    participant Gateway as AI Gateway / Queue Route
    participant Queue as Job Queue Platform
    participant Worker as Background Queue Worker
    participant Orch as AI Orchestrator
    participant DLQ as Dead Letter Queue (DLQ)

    Client->>Gateway: POST /api/v1/execute (jobId, async=true)
    Gateway->>Queue: Enqueue Job (priority='high', payload)
    Queue-->>Gateway: Job Enqueued (jobId='job_123')
    Gateway-->>Client: 202 Accepted (status='enqueued', jobId='job_123')

    loop Worker Polling
        Worker->>Queue: Dequeue Next Job
        Queue-->>Worker: Job Payload ('job_123')
        Worker->>Orch: Execute Workflow
        alt Execution Successful
            Orch-->>Worker: Result Output
            Worker->>Queue: Mark Job Complete + Store Result
        else Execution Failed (Retries <= Limit)
            Orch-->>Worker: Execution Error (Timeout / Provider 5xx)
            Worker->>Queue: Re-queue with Exponential Backoff
        else Retries Exceeded Limit
            Worker->>DLQ: Move Job to Dead-Letter Queue (DLQ)
            Worker->>Queue: Mark Job Failed
        end
    end
```
