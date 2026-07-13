# Enterprise AI Cloud Platform — Operational Runbooks & Deployment Guides

## 1. Zero-Downtime Blue/Green & Canary Deployments

```mermaid
graph TD
    A[Traffic Load Balancer / AI Gateway] -->|90% Traffic| B[Blue Cluster (Active Prod v4.0.0)]
    A -->|10% Canary| C[Green Cluster (Candidate Prod v4.1.0)]
    C -->|Readiness Probe Passes| D[Check Telemetry & Error Rate]
    D -->|< 0.1% Errors over 15 mins| E[Promote Green to 100% Traffic]
    D -->|> 1.0% Errors or Circuit Tripped| F[Automatic Rollback to 100% Blue]
```

### Canary Rollout Procedure
1. Deploy `v4.1.0` artifact to the **Green Cluster**.
2. Verify Green Cluster health probes:
   ```bash
   curl -i https://green.api.languageintelligence.ai/api/health/readiness
   ```
   Must return `200 OK (status: "READY")`.
3. Update `FeatureFlagEngine` or Load Balancer weighting to `10% Green / 90% Blue`.
4. Monitor `ObservabilityHub` for `span.durationMs > 5000` or `CircuitBreaker` trips (`OPEN`).
5. If clean after 15 minutes, promote Green to 100% traffic and retire Blue cluster.

---

## 2. Incident Response Guides (SEV-1 / SEV-2)

### Incident Scenario A: Primary Provider Outage (`5xx` errors from DeepSeek/Gemini)
- **Symptom**: `ObservabilityHub` triggers `critical` alert (`High error rates`) and `CircuitBreaker` state shifts to `OPEN`.
- **Automatic Mitigation**: The platform automatically routes 100% of incoming workflow generation requests to the secondary fallback provider (`fallbackModelId: meta-llama/Llama-3.3-70B-Instruct-Turbo`).
- **Operator Action**:
  1. Check provider status page.
  2. Verify fallback output latency in `ObservabilityHub.getRecentMetrics()`.
  3. Once provider resolves, `CircuitBreaker` will transition through `HALF_OPEN` to `CLOSED` after consecutive successful test requests.

### Incident Scenario B: Dead-Letter Queue (`DLQ`) Surge (`> 100 failed jobs`)
- **Symptom**: `GET /api/health/readiness` reports `deadLetterQueueSize > 100` or returns `503 Unavailable`.
- **Operator Action**:
  1. Inspect failed payloads in `JobQueuePlatform`:
     ```ts
     const dlqJobs = JobQueuePlatform.getQueueLength('dead_letter');
     ```
  2. Check `ObservabilityHub` alerts for exact error traces (`Rate limit exceeded` vs `XML parse failure`).
  3. Re-queue transient failures via background worker job retry script.
