export class PlatformError extends Error {
  constructor(public message: string, public code: string, public status = 500) {
    super(message);
    this.name = 'PlatformError';
  }
}

export class PluginNotFoundError extends PlatformError {
  constructor(pluginId: string) {
    super(`Plugin with ID '${pluginId}' not found in registry.`, 'PLUGIN_NOT_FOUND', 404);
    this.name = 'PluginNotFoundError';
  }
}

export class PermissionDeniedError extends PlatformError {
  constructor(pluginId: string, permission: string) {
    super(`Plugin '${pluginId}' lacks required permission: ${permission}`, 'PERMISSION_DENIED', 403);
    this.name = 'PermissionDeniedError';
  }
}

export class WorkflowExecutionError extends PlatformError {
  constructor(workflowId: string, stepId: string, details: string) {
    super(`Workflow '${workflowId}' failed at step '${stepId}': ${details}`, 'WORKFLOW_EXECUTION_ERROR', 500);
    this.name = 'WorkflowExecutionError';
  }
}

export class CompatibilityError extends PlatformError {
  constructor(pluginId: string, reason: string) {
    super(`Plugin '${pluginId}' is incompatible with current platform runtime: ${reason}`, 'COMPATIBILITY_ERROR', 400);
    this.name = 'CompatibilityError';
  }
}

export class PromptVersionNotFoundError extends PlatformError {
  constructor(promptId: string, version: string) {
    super(`Prompt '${promptId}' version '${version}' not found.`, 'PROMPT_VERSION_NOT_FOUND', 404);
    this.name = 'PromptVersionNotFoundError';
  }
}
