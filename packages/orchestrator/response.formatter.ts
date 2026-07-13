export class ResponseFormatter {
  format(text: string): string {
    let formatted = text.trim();

    formatted = formatted
      .replace(/<text_to_transform>/g, '')
      .replace(/<\/text_to_transform>/g, '')
      .replace(/<transformed_text>/g, '')
      .replace(/<\/transformed_text>/g, '');

    return formatted;
  }
}
