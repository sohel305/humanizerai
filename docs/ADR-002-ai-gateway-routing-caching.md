# ADR-002: Enterprise AI Gateway, Semantic Caching & Provider Fallback

## Status
Accepted (2026-07-13)

## Context & Problem Statement
External clients (`Web SaaS`, `Desktop Client`, `Browser Extension`, `CLI`, `Third-Party Integrations`) currently access workflow endpoints directly or via route handlers. When millions of requests enter the platform simultaneously, direct execution causes:
1. High API provider costs from repetitive identical prompts.
2. Rate limit exhaustions on primary LLM providers (NVIDIA/DeepSeek or Gemini).
3. Lack of unified rate limiting, authentication, cost tracking, and distributed tracing.

## Decision
We introduce a dedicated **Enterprise AI Gateway Layer (`packages/infrastructure/gateway/ai.gateway.ts`)** that sits between external consumers and the internal `AiOrchestrator` / `WorkflowParser`:

1. **Mandatory Interception**: All incoming execution requests must pass through `AiGateway.handle(req)`.
2. **Semantic & Exact Caching**: Before dispatching to the `AiOrchestrator`, the gateway checks `SemanticCache`. If an identical or 98% semantically equivalent prompt + tone + formatting configuration was successfully processed within the TTL (default 24 hours), the gateway returns the cached response instantly with zero token cost and <5ms latency.
3. **Rate Limiting & Token Quotas**: The gateway checks token budgets via `BillingEngine.checkQuota(workspaceId)`. If a tenant exceeds their rate limit or credit balance, the gateway returns `429 Too Many Requests` or `402 Payment Required` before invoking any LLM provider.
4. **Circuit Breaker Failover**: If the primary model provider times out or returns `5xx` errors consecutively, `CircuitBreaker` opens the circuit and instantly routes execution to the secondary provider without failing the user request.

## Consequences
- **Positive**: Up to 35% reduction in LLM provider costs via semantic caching. High availability under provider outages via circuit breaking.
- **Negative/Trade-offs**: Requires centralized token accounting and cache invalidation management.
