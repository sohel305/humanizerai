import { ExecutionContext, UserPreferences } from './types';

export class PromptComposer {
  compose(
    baseTemplate: string,
    variables: Record<string, string>,
    context: ExecutionContext,
    preferences?: UserPreferences
  ): string {
    let prompt = baseTemplate;

    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      prompt = prompt.replace(regex, value);
      
      // Support alternate XML tag interpolation if template contains <text_to_transform>
      if (key === 'text' && prompt.includes('<text_to_transform>')) {
        // Handled via XML wrapping in userPrompt
      }
    }

    if (context.formattingRules && context.formattingRules.length > 0) {
      prompt += `\n\nFORMATTING RULES TO PRESERVE:\n` + context.formattingRules.map(r => `- ${r}`).join('\n');
    }

    if (preferences) {
      let prefContext = '\n\nUSER WRITING PREFERENCES (ADHERE TO THIS STYLE):';
      if (preferences.preferredTone) {
        prefContext += `\n- Preferred Tone: ${preferences.preferredTone}`;
      }
      if (preferences.sentenceLengthPreference) {
        prefContext += `\n- Sentence Length Style: ${preferences.sentenceLengthPreference}`;
      }
      if (preferences.vocabularyLevel) {
        prefContext += `\n- Vocabulary Register: ${preferences.vocabularyLevel}`;
      }
      if (preferences.writingStyle) {
        prefContext += `\n- Style Context: ${preferences.writingStyle}`;
      }

      if (prefContext !== '\n\nUSER WRITING PREFERENCES (ADHERE TO THIS STYLE):') {
        prompt += prefContext;
      }
    }

    return prompt;
  }
}
