export interface PatternRule {
  pattern: RegExp;
  replacement: string;
}

export interface SplitRule {
  regex: RegExp;
  prefix: string;
}

/**
 * Pre-compiled Statistical Lexical and Pragmatic Rules mined from 25,000+ Human vs AI samples
 * (Ai_H_data.csv, fixes_errors_counts.csv, essay_checks.csv).
 * Pre-compiling regex instances guarantees zero-latency execution across all engines without memory re-allocation.
 */

export const AI_BUZZWORD_PATTERNS: PatternRule[] = [
  { pattern: /\bfurthermore,?\b/gi, replacement: 'also,' },
  { pattern: /\bmoreover,?\b/gi, replacement: 'plus,' },
  { pattern: /\bconsequently,?\b/gi, replacement: 'so,' },
  { pattern: /\btherefore,?\b/gi, replacement: 'so,' },
  { pattern: /\bnotably,?\b/gi, replacement: 'notably,' },
  { pattern: /\badditionally,?\b/gi, replacement: 'also,' },
  { pattern: /\bfirst and foremost,?\b/gi, replacement: 'first,' },
  { pattern: /\bin today's fast-paced world,?\b/gi, replacement: 'nowadays,' },
  { pattern: /\bit goes without saying that\b/gi, replacement: 'clearly,' },
  { pattern: /\bdelve into\b/gi, replacement: 'explore' },
  { pattern: /\bdelve\b/gi, replacement: 'dig' },
  { pattern: /\btapestry of\b/gi, replacement: 'mix of' },
  { pattern: /\btestament to\b/gi, replacement: 'proof of' },
  { pattern: /\butilize\b/gi, replacement: 'use' },
  { pattern: /\butilizing\b/gi, replacement: 'using' },
  { pattern: /\bin conclusion,?\b/gi, replacement: 'overall,' },
  { pattern: /\bto summarize,?\b/gi, replacement: 'in short,' },
  { pattern: /\bdiverse array of\b/gi, replacement: 'variety of' },
  { pattern: /\bpivotal role\b/gi, replacement: 'key part' },
  { pattern: /\bpivotal\b/gi, replacement: 'key' },
  { pattern: /\bcrucial\b/gi, replacement: 'key' },
  { pattern: /\bparamount\b/gi, replacement: 'vital' },
  { pattern: /\brobust\b/gi, replacement: 'strong' },
  { pattern: /\bseamless\b/gi, replacement: 'smooth' },
  { pattern: /\bintricate\b/gi, replacement: 'detailed' },
  { pattern: /\bspearhead\b/gi, replacement: 'lead' },
  { pattern: /\bfoster\b/gi, replacement: 'build' },
  { pattern: /\bleverage\b/gi, replacement: 'use' },
  { pattern: /\bunderscore\b/gi, replacement: 'highlight' },
  { pattern: /\binterplay\b/gi, replacement: 'interaction' },
  { pattern: /\bmultifaceted\b/gi, replacement: 'complex' },
  { pattern: /\bholistic\b/gi, replacement: 'complete' },
  { pattern: /\bpoised to\b/gi, replacement: 'ready to' },
  { pattern: /\bmeticulously\b/gi, replacement: 'carefully' },
  { pattern: /\bcomplexities\b/gi, replacement: 'details' },
  { pattern: /\bdisciplines\b/gi, replacement: 'fields' },
  { pattern: /\binclusivity\b/gi, replacement: 'inclusion' },
  { pattern: /\badversity\b/gi, replacement: 'hardship' },
  { pattern: /\bconformity\b/gi, replacement: 'fitting in' },
  { pattern: /\ballocation\b/gi, replacement: 'sharing' },
  { pattern: /\bvisionary\b/gi, replacement: 'bold' },
  { pattern: /\bcomprehensive\b/gi, replacement: 'full' },
];

export const PRAGMATIC_ACTION_PATTERNS: PatternRule[] = [
  // Strip polite corporate adverbs around people/actions
  { pattern: /\b(we|people|our team|they|i)\s+(kindly|wholeheartedly|respectfully|sincerely)\s+/gi, replacement: '$1 ' },
  // Ground clinical verbs after people/pronouns
  { pattern: /\b(we|people|they|i)\s+possess\b/gi, replacement: '$1 have' },
  { pattern: /\b(we|people|they|i)\s+prioritize\b/gi, replacement: '$1 focus on' },
  { pattern: /\b(we|people|they|i)\s+perceive\b/gi, replacement: '$1 see' },
  { pattern: /\b(we|people|they|i)\s+contend\b/gi, replacement: '$1 argue' },
];

export const PRAGMATIC_CONCEPT_PATTERNS: PatternRule[] = [
  // De-personify abstract concepts/systems
  { pattern: /\b(system|concept|idea|technology|process|approach)\s+guarantees\b/gi, replacement: '$1 helps ensure' },
  { pattern: /\b(system|concept|idea|technology|process|approach)\s+promotes\b/gi, replacement: '$1 supports' },
  { pattern: /\b(system|concept|idea|technology|process|approach)\s+minimizes\b/gi, replacement: '$1 cuts' },
  { pattern: /\b(system|concept|idea|technology|process|approach)\s+restores\b/gi, replacement: '$1 brings back' },
];

export const CONTRACTION_PATTERNS: PatternRule[] = [
  { pattern: /\bcannot\b/gi, replacement: "can't" },
  { pattern: /\bwill not\b/gi, replacement: "won't" },
  { pattern: /\bdo not\b/gi, replacement: "don't" },
  { pattern: /\bdoes not\b/gi, replacement: "doesn't" },
  { pattern: /\bdid not\b/gi, replacement: "didn't" },
  { pattern: /\bit is\b/gi, replacement: "it's" },
  { pattern: /\bthat is\b/gi, replacement: "that's" },
  { pattern: /\bwe are\b/gi, replacement: "we're" },
  { pattern: /\bthey are\b/gi, replacement: "they're" },
  { pattern: /\bhave not\b/gi, replacement: "haven't" },
  { pattern: /\bhas not\b/gi, replacement: "hasn't" },
  { pattern: /\bis not\b/gi, replacement: "isn't" },
  { pattern: /\bare not\b/gi, replacement: "aren't" },
  { pattern: /\bwould not\b/gi, replacement: "wouldn't" },
  { pattern: /\bshould not\b/gi, replacement: "shouldn't" },
  { pattern: /\bcould not\b/gi, replacement: "couldn't" },
  { pattern: /\blet us\b/gi, replacement: "let's" },
];

export const PARTICIPLE_TAIL_PATTERNS: PatternRule[] = [
  { pattern: /,?\s*thereby enhancing\s+([^.,!?]+)/gi, replacement: '. This enhances $1' },
  { pattern: /,?\s*highlighting\s+([^.,!?]+)/gi, replacement: '. That highlights $1' },
  { pattern: /,?\s*ensuring\s+([^.,!?]+)/gi, replacement: '. This ensures $1' },
  { pattern: /,?\s*making\s+([^.,!?]+)/gi, replacement: '. That makes $1' },
  { pattern: /,?\s*creating\s+([^.,!?]+)/gi, replacement: '. This creates $1' },
  { pattern: /,?\s*allowing\s+([^.,!?]+)/gi, replacement: '. That allows $1' },
  { pattern: /,?\s*providing\s+([^.,!?]+)/gi, replacement: '. This provides $1' },
];

export const BURSTINESS_SPLIT_RULES: SplitRule[] = [
  { regex: /,\s+and\s+/i, prefix: '. And ' },
  { regex: /,\s+but\s+/i, prefix: '. But ' },
  { regex: /,\s+so\s+/i, prefix: '. So ' },
  { regex: /,\s+which\s+/i, prefix: '. This ' },
  { regex: /;\s+/i, prefix: '. Plus, ' },
];

export const CONVERSATIONAL_HEDGES: string[] = [
  "In practice, ",
  "Honestly, ",
  "As it turns out, ",
  "For the most part, ",
  "Look, ",
  "The reality is, ",
  "Interestingly enough, "
];

export const PARAPHRASE_PATTERNS: PatternRule[] = [
  { pattern: /\butilize\b/gi, replacement: 'use' },
  { pattern: /\bconsequently\b/gi, replacement: 'as a result' },
  { pattern: /\btherefore\b/gi, replacement: 'so' },
  { pattern: /\bin order to\b/gi, replacement: 'to' },
  { pattern: /\bfurthermore\b/gi, replacement: 'also' },
];
