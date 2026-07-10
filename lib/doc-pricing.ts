export interface DocPricing {
  paise: number;
  inr: number;
  label: string;
  tier: string;
}

export function getDocumentPrice(wordCount: number): DocPricing {
  if (wordCount < 1000) return { paise: 2900, inr: 29, label: '₹29', tier: 'small' };
  if (wordCount < 3000) return { paise: 4900, inr: 49, label: '₹49', tier: 'medium' };
  if (wordCount < 6000) return { paise: 7900, inr: 79, label: '₹79', tier: 'large' };
  if (wordCount < 10000) return { paise: 9900, inr: 99, label: '₹99', tier: 'xlarge' };
  return { paise: 14900, inr: 149, label: '₹149', tier: 'xxlarge' };
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function countSentences(text: string): string[] {
  return text.match(/[^.!?]+[.!?]+/g) || [text];
}
