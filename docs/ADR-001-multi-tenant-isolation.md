# ADR-001: Multi-Tenant Architecture & Granular RBAC Isolation

## Status
Accepted (2026-07-13)

## Context & Problem Statement
As the AI Platform scales from a single-user writing application (`Volume 1`) to an Enterprise AI Cloud Platform (`Volume 4`), it must support enterprise organizations (`Organizations`) with multiple distinct divisions or business units (`Workspaces`), collaborative initiatives (`Projects`), and granular membership permissions (`Members`). 

How do we enforce strict data, configuration, storage, and execution boundaries between tenants while preventing any cross-tenant data leakage or unauthorized prompt execution?

## Decision
We adopt a **Hierarchical Multi-Tenant Architecture** governed by an explicit **Role-Based Access Control (RBAC) Engine**:

1. **Hierarchy**: Every resource (`Document`, `Prompt`, `Workflow Execution`, `Plugin Setting`, `Billing Invoice`) is explicitly bound to a `workspaceId` and an `organizationId`.
2. **Strict RBAC Enforcement**: All platform interactions must supply a `TenantContext` containing `userId`, `organizationId`, `workspaceId`, and `role`. Before any engine (`AiOrchestrator`, `FeatureRegistry`, `StorageService`) executes, the `RBACEngine` intercepts and verifies if the user's role satisfies the required permission (`Action`).
3. **Role Definitions**:
   - `Owner`: Full management of organization, workspaces, billing, members, and API keys.
   - `Admin`: Full management of workspace settings, members, and workflows.
   - `Developer`: Can install/configure plugins, register prompts, and execute workflows via API.
   - `Editor`: Can execute workflows and edit documents.
   - `Reviewer`: Can evaluate workflow outputs and perform A/B quality scoring.
   - `Viewer`: Read-only access to documents and execution logs.
   - `Billing Admin`: Management of subscriptions, usage credits, and invoices.
   - `API Admin`: Lifecycle management of enterprise API keys and webhook integrations.

## Consequences
- **Positive**: Complete tenant isolation. Zero risk of cross-organization memory leakage in `UserMemoryEngine` or document storage.
- **Negative/Trade-offs**: Every API route and background task must validate `TenantContext`, adding ~1-2ms of authorization overhead per request.
