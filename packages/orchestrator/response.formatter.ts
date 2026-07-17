export class ResponseFormatter {
  format(text: string, originalText?: string): string {
    let formatted = text.trim();

    formatted = formatted
      .replace(/<text_to_transform>/g, '')
      .replace(/<\/text_to_transform>/g, '')
      .replace(/<transformed_text>/g, '')
      .replace(/<\/transformed_text>/g, '');

    // Normalize spacing and preserve paragraph breaks
    const newParas = formatted.split(/\r?\n\s*\r?\n+/).map(p => p.trim()).filter(Boolean);

    if (originalText) {
      const originalParas = originalText.trim().split(/\r?\n\s*\r?\n+/).map(p => p.trim()).filter(Boolean);
      
      // If paragraph counts match exactly, join with clean double newlines
      if (originalParas.length > 1 && newParas.length === originalParas.length) {
        return newParas.join('\n\n');
      }
      
      // If original had multiple paragraphs but output merged into 1, attempt sentence-boundary re-alignment
      if (originalParas.length > 1 && newParas.length === 1) {
        const sentences = formatted.match(/[^.!?]+[.!?]+/g) || [formatted];
        if (sentences.length >= originalParas.length) {
          const ratio = Math.ceil(sentences.length / originalParas.length);
          const repairedParas: string[] = [];
          for (let i = 0; i < sentences.length; i += ratio) {
            repairedParas.push(sentences.slice(i, i + ratio).map(s => s.trim()).join(' '));
          }
          if (repairedParas.length === originalParas.length) {
            return repairedParas.join('\n\n');
          }
        }
      }
    }

    return newParas.join('\n\n');
  }
}
