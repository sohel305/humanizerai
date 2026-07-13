export function formatHumanizerOutput(rawOutput: string, context?: Record<string, any>): string {
  let cleaned = rawOutput.replace(/<text_to_transform>|<\/text_to_transform>/g, '').trim();
  // Strip common conversational preamble if LLM included any
  cleaned = cleaned.replace(/^(Here is the rewritten text:|Here is the naturalized version:)\s*/i, '').trim();
  return cleaned;
}
