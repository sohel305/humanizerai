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

    if (variables.text && typeof variables.text === 'string') {
      const paraCount = variables.text.trim().split(/\r?\n\s*\r?\n+/).filter(Boolean).length;
      prompt += `\n\n<structural_preservation_mandate>\nCRITICAL FORMATTING REQUIREMENT:\n- Paragraph Count Parity: The input text has exactly ${paraCount} paragraph(s) separated by blank lines. Your output MUST have exactly ${paraCount} paragraph(s) in the exact same order.\n- Line Break & Layout Fidelity: Do NOT merge paragraphs together. Do NOT split one paragraph into multiple paragraphs. Maintain all original line breaks (\\n and \\n\\n), markdown headings, bullet/numbered lists, and structural layout precisely.\n- Output strictly the transformed text without preambles or postscripts.\n</structural_preservation_mandate>`;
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
