/**
 * Tone Transfer Rules v3.0
 * ========================
 * Grounded in: Douglas Biber's Multi-Dimensional Analysis (MDA),
 * Brown & Levinson's Politeness Theory, GYAFC corpus (Rao & Tetreault 2018),
 * XFORMAL, Enron Politeness dataset, PSST benchmark, Concise-Lite/Full,
 * Hu et al. 2021/2022, Mukherjee & Dusek 2024.
 *
 * This file stores ALL linguistic specifications as structured data.
 * The engine accesses this data at runtime — never hardcode tone rules inline.
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ToneSpec {
  id: string;
  name: string;
  /** Vocabulary words that DEFINE this tone */
  definingVocab: string[];
  /** Vocabulary words that VIOLATE this tone */
  violatingVocab: string[];
  /** Contraction policy: 'never' | 'always' | 'conditional' */
  contractionPolicy: 'never' | 'always' | 'conditional';
  /** Dominant pronoun persons */
  pronounDominant: string[];
  /** Pronoun persons to avoid */
  pronounAvoid: string[];
  /** Hedging/modality words to USE */
  hedgingUse: string[];
  /** Hedging/modality words to AVOID */
  hedgingAvoid: string[];
  /** Sentence length range [min, max] in words */
  sentenceLengthRange: [number, number];
  /** Active voice percentage target */
  activeVoicePercent: number;
  /** Transition words/phrases that are APPROPRIATE */
  transitionsUse: string[];
  /** Transition words/phrases that VIOLATE this tone */
  transitionsAvoid: string[];
  /** Punctuation patterns description */
  punctuationRules: string;
  /** Emotional/rhetorical markers */
  emotionMarkers: string[];
}

// ─── Formal ──────────────────────────────────────────────────────────────────

export const TONE_FORMAL: ToneSpec = {
  id: 'formal',
  name: 'Formal',
  definingVocab: [
    'utilize', 'ascertain', 'elucidate', 'endeavor', 'facilitate',
    'optimal', 'imperative', 'paradigm', 'commencement', 'mitigate',
    'subsequent', 'cognizant', 'nevertheless', 'furthermore', 'therein',
  ],
  violatingVocab: [
    'cool', 'awesome', 'guys', 'chill', 'kinda', 'sorta', 'freak out',
    'mess up', 'totally', 'super', 'lol', 'btw', 'gonna', 'wanna', 'stuff',
  ],
  contractionPolicy: 'never',
  pronounDominant: ['it', 'one', 'the system', 'the organization'],
  pronounAvoid: ['I', 'you', 'we (casual)'],
  hedgingUse: [
    'may', 'could', 'tends to', 'it appears', 'evidence suggests',
    'indicates', 'highly probable', 'approximately', 'to some extent',
    'is likely to', 'generally', 'arguably',
  ],
  hedgingAvoid: [
    'definitely', 'absolutely', 'obviously', 'utterly', 'totally',
    'literally', 'super', 'crazy',
  ],
  sentenceLengthRange: [20, 35],
  activeVoicePercent: 60, // 40% active, 60% passive → 60% activeVoice target is inverted: store passive
  transitionsUse: [
    'consequently', 'furthermore', 'moreover', 'nevertheless',
    'accordingly', 'thus', 'hence', 'conversely', 'subsequently',
    'notwithstanding', 'in addition', 'on the other hand',
  ],
  transitionsAvoid: [
    'anyways', 'plus', 'so', 'like', 'well', 'also', 'besides',
    'but', 'because', 'then',
  ],
  punctuationRules: 'Heavy semicolons linking independent clauses; colons for lists; Oxford comma mandatory. Exclamation marks and em-dashes strictly prohibited.',
  emotionMarkers: [
    'First, second, third', 'Not only... but also', 'Neither... nor',
    'To mitigate, to manage, and to resolve', 'On the one hand... on the other hand',
    'It is imperative that', 'With respect to', 'In regard to',
    'As evidenced by', 'Notwithstanding the aforementioned',
  ],
};

// ─── Casual ──────────────────────────────────────────────────────────────────

export const TONE_CASUAL: ToneSpec = {
  id: 'casual',
  name: 'Casual',
  definingVocab: [
    'cool', 'vibes', 'awesome', 'legit', 'kinda', 'gotta', 'hangout',
    'chill', 'crazy', 'pretty', 'stoked', 'super', 'totally', 'literally', 'stuff',
  ],
  violatingVocab: [
    'optimal', 'facilitate', 'elucidate', 'ascertain', 'endeavor',
    'commencement', 'paradigm', 'mitigate', 'aforementioned', 'moreover',
    'thus', 'acquire', 'retain', 'subsequent', 'nevertheless',
  ],
  contractionPolicy: 'always',
  pronounDominant: ['I', 'we', 'you'],
  pronounAvoid: ['one', 'the organization', 'it (impersonal)'],
  hedgingUse: [
    'definitely', 'totally', 'maybe', 'probably', 'kinda',
    'sort of', 'literally', 'pretty much',
  ],
  hedgingAvoid: [
    'it appears', 'evidence suggests', 'to some extent',
    'arguably', 'approximately', 'in the aggregate',
  ],
  sentenceLengthRange: [5, 15],
  activeVoicePercent: 95,
  transitionsUse: [
    'so', 'plus', 'anyway', 'like', 'honestly', 'but', 'and',
    'well', 'then', 'right',
  ],
  transitionsAvoid: [
    'furthermore', 'consequently', 'moreover', 'nevertheless',
    'accordingly', 'thus', 'hence', 'conversely', 'subsequently',
    'notwithstanding',
  ],
  punctuationRules: 'Em-dashes for abrupt thought shifts; exclamation marks for energy; ellipses for trailing thoughts. Semicolons entirely forbidden.',
  emotionMarkers: [
    'Mind-blowing', 'Literally the best', 'No way', 'To be honest',
    'At the end of the day', 'Long story short', 'You know?',
    'Right?', 'So crazy', 'Honestly',
  ],
};

// ─── Professional ────────────────────────────────────────────────────────────

export const TONE_PROFESSIONAL: ToneSpec = {
  id: 'professional',
  name: 'Professional',
  definingVocab: [
    'collaborate', 'leverage', 'optimize', 'strategy', 'align',
    'deliverables', 'metrics', 'stakeholders', 'streamline', 'scalable',
    'initiate', 'execute', 'objective', 'capacity', 'synergy',
  ],
  violatingVocab: [
    'chill', 'kinda', 'elucidate', 'aforementioned', 'legit',
    'crazy', 'thusly', 'heretofore', 'stuff', 'hangout',
    'super', 'vibes', 'alas', 'reckon', 'bet',
  ],
  contractionPolicy: 'conditional',
  pronounDominant: ['we', 'you', 'your team'],
  pronounAvoid: ['one', 'I (excessive)', 'the individual'],
  hedgingUse: [
    'anticipate', 'expect to', 'should', 'plan to', 'aim to',
    'confident that', 'typically', 'in most cases', 'is designed to',
  ],
  hedgingAvoid: [
    'definitely', 'totally', 'guaranteed', 'perfect', 'flawless',
    'it appears (too academic)', 'might (too weak)',
  ],
  sentenceLengthRange: [15, 25],
  activeVoicePercent: 80,
  transitionsUse: [
    'additionally', 'in addition', 'therefore', 'as a result',
    'however', 'specifically', 'to illustrate', 'regarding',
    'moving forward', 'ultimately',
  ],
  transitionsAvoid: [
    'anyways', 'plus', 'henceforth', 'thusly', 'like', 'well',
    'heretofore', 'so yeah', 'in a nutshell', 'thereunto',
  ],
  punctuationRules: 'Standard business punctuation. Heavy colons for lists/next steps. Moderate commas. Exclamation marks rare.',
  emotionMarkers: [
    'Looking forward to', 'Best practices', 'Value add', 'Win-win',
    'Moving forward', 'Next steps', 'Action items', 'Core focus',
    'Key takeaways', 'Seamless integration',
  ],
};

// ─── Persuasive ──────────────────────────────────────────────────────────────

export const TONE_PERSUASIVE: ToneSpec = {
  id: 'persuasive',
  name: 'Persuasive',
  definingVocab: [
    'transform', 'guaranteed', 'revolutionary', 'critical', 'essential',
    'unlock', 'discover', 'imagine', 'crucial', 'breakthrough',
    'undeniable', 'superior', 'elevate', 'proven', 'empower',
  ],
  violatingVocab: [
    'perhaps', 'somewhat', 'adequate', 'typical', 'standard',
    'moderate', 'okay', 'might', 'arguably', 'presumably',
    'fine', 'average', 'decent', 'theoretically', 'passable',
  ],
  contractionPolicy: 'always',
  pronounDominant: ['you', 'we', 'your'],
  pronounAvoid: ['one', 'users (impersonal)', 'the company'],
  hedgingUse: [
    'will', 'absolutely', 'without a doubt', 'guaranteed',
    'unquestionably', 'proven', 'undeniable',
  ],
  hedgingAvoid: [
    'might', 'perhaps', 'somewhat', 'to some extent',
    'arguably', 'presumably', 'it appears',
  ],
  sentenceLengthRange: [5, 25], // Highly varied for charismatic pacing
  activeVoicePercent: 90,
  transitionsUse: [
    'imagine if', 'more importantly', 'the truth is', 'consider this',
    'above all', 'unquestionably', 'most notably', 'indeed',
    'clearly', 'now',
  ],
  transitionsAvoid: [
    'alternatively', 'perhaps', 'somewhat', 'on the other hand',
    'to digress', 'ostensibly', 'in theory', 'potentially',
    'assuming that', 'to some extent',
  ],
  punctuationRules: 'Em-dashes for dramatic pauses; exclamation marks for triumph/urgency; question marks for rhetorical engagement.',
  emotionMarkers: [
    'Imagine if...', 'More importantly...', 'Are you tired of...?',
    'Better, faster, stronger', 'Never again will you',
    'The secret is', 'Act now', 'Transform your life',
    "It's not just a tool; it's a solution", 'Unleash your potential',
  ],
};

// ─── Friendly ────────────────────────────────────────────────────────────────

export const TONE_FRIENDLY: ToneSpec = {
  id: 'friendly',
  name: 'Friendly',
  definingVocab: [
    'please', 'appreciate', 'happy to', 'glad', 'welcome',
    'wonderful', 'great', 'thanks', 'kindly', 'hopefully',
    'love', 'share', 'together', 'warm', 'helpful',
  ],
  violatingVocab: [
    'must', 'required', 'demand', 'fail', 'unacceptable',
    'forced', 'arbitrary', 'optimal', 'paradigm', 'immediately',
    'strictly', 'prohibited', 'liable', 'thus', 'henceforth',
  ],
  contractionPolicy: 'always',
  pronounDominant: ['I', 'we', 'you'],
  pronounAvoid: ['one', 'the team (cold)', 'users (impersonal)'],
  hedgingUse: [
    'just', 'might', 'maybe', 'if you have time',
    'whenever you\'re ready', 'I was hoping', 'hopefully',
    'could you please', 'it would be great if',
  ],
  hedgingAvoid: [
    'must', 'required', 'immediately', 'strictly',
    'you are obligated', 'it is demanded',
  ],
  sentenceLengthRange: [10, 20],
  activeVoicePercent: 70, // Active preferred, but passive for softening blame
  transitionsUse: [
    'also', 'by the way', 'just to add', 'of course', 'luckily',
    'thankfully', 'feel free to', 'as always', 'on a bright note',
    'in the meantime',
  ],
  transitionsAvoid: [
    'therefore', 'thus', 'in conclusion', 'furthermore', 'namely',
    'ergo', 'consequently', 'notwithstanding', 'albeit', 'hitherto',
  ],
  punctuationRules: 'Liberal exclamation marks for warmth (smile, not shout). Em-dashes for friendly asides. Ellipses for soft trailing.',
  emotionMarkers: [
    'Hope you\'re having a great day', 'Thanks so much',
    'No worries at all', 'I really appreciate', 'Feel free to',
    'Whenever you\'re ready', 'Happy to help', 'Sounds great',
    'Let\'s team up', 'Take care',
  ],
};

// ─── Concise ─────────────────────────────────────────────────────────────────

export const TONE_CONCISE: ToneSpec = {
  id: 'concise',
  name: 'Concise',
  definingVocab: [
    'cut', 'use', 'show', 'start', 'end', 'build', 'make',
    'plan', 'run', 'lead', 'cost', 'drop', 'stop', 'send', 'test',
  ],
  violatingVocab: [
    'utilize', 'facilitate', 'in order to', 'due to the fact that',
    'at this point in time', 'absolutely essential', 'basic fundamentals',
    'completely eliminate', 'future plans', 'join together',
    'past history', 'whether or not', 'with the exception of',
    'a large number of', 'for the purpose of',
  ],
  contractionPolicy: 'always',
  pronounDominant: ['we', 'you (minimal)'],
  pronounAvoid: ['there is', 'it is (expletive)', 'those who are'],
  hedgingUse: ['will', 'must', 'can', 'should'],
  hedgingAvoid: [
    'it appears', 'evidence might suggest', 'probably',
    'to the best of our knowledge', 'has the potential to',
    'to some extent', 'in most cases',
  ],
  sentenceLengthRange: [5, 15],
  activeVoicePercent: 100,
  transitionsUse: [
    'first', 'next', 'then', 'finally', 'but', 'and', 'or',
    'so', 'now', 'also',
  ],
  transitionsAvoid: [
    'in spite of the fact that', 'as a matter of fact',
    'in the event that', 'for the most part',
    'it is worth noting that', 'furthermore', 'nevertheless',
    'on the other hand', 'subsequently', 'with reference to',
  ],
  punctuationRules: 'Periods and bullet points only. Commas only when grammatically mandatory. Zero semicolons or em-dashes.',
  emotionMarkers: [
    'Update required', 'Action needed', 'Error detected',
    'System offline', 'Meeting scheduled', 'Data missing',
    'Policy changed', 'Deadline extended', 'Task completed',
    'Payment failed',
  ],
};

// ─── Registry ────────────────────────────────────────────────────────────────

export const TONE_RULES: Record<string, ToneSpec> = {
  formal: TONE_FORMAL,
  casual: TONE_CASUAL,
  professional: TONE_PROFESSIONAL,
  persuasive: TONE_PERSUASIVE,
  friendly: TONE_FRIENDLY,
  concise: TONE_CONCISE,
};

/**
 * Get the tone spec for a given tone name.
 * Returns undefined if the tone is not found.
 */
export function getToneSpec(tone: string): ToneSpec | undefined {
  return TONE_RULES[tone.toLowerCase()];
}
