import { NextRequest } from 'next/server';

// ─────────────────────────────────────────────────────────────────────────────
// AI VOCABULARY — words overrepresented in LLM output (Wikipedia field guide)
// ─────────────────────────────────────────────────────────────────────────────
const AI_VOCAB_HEAVY = [
  // Wikipedia "Words to Watch" (direct list)
  'delve', 'tapestry', 'vibrant', 'pivotal', 'testament', 'paramount',
  'commendable', 'meticulous', 'groundbreaking', 'innovative', 'intricate',
  'comprehensive', 'multifaceted', 'nuanced', 'fosters', 'fostering',
  'realm', 'leverage', 'leveraging', 'underscore', 'underscores',
  'noteworthy', 'seamlessly', 'robust', 'streamline', 'streamlining',
  'revolutionize', 'holistic', 'synergy', 'bespoke', 'elevate', 'elevating',
  'trailblazing', 'trailblazer', 'pioneering', 'acclaimed', 'redefining',
  // Legacy / significance cluster
  'indelible', 'enduring legacy', 'lasting legacy', 'evolving landscape',
  'focal point', 'deeply rooted', 'transformative', 'trajectory',
  // Conservation / biology LLM boilerplate
  'crucial for the survival', 'plays a role in the ecosystem',
];

const AI_VOCAB_MEDIUM = [
  'furthermore', 'moreover', 'consequently', 'therefore', 'thus', 'hence',
  'notably', 'significantly', 'essentially', 'ultimately', 'fundamentally',
  'it is worth noting', 'it should be noted', 'it is important to',
  'plays a crucial role', 'plays a vital role', 'plays a key role',
  'a wide range of', 'a wide variety of', 'a myriad of',
  'in the realm of', 'in the field of', 'across various',
  'setting the stage', 'shaping the', 'marking a pivotal',
  'represents a significant', 'reflects broader', 'contributing to the broader',
  'stands as a testament', 'serves as a reminder', 'is a testament',
  'is a reminder', 'key turning point',
];

// ─────────────────────────────────────────────────────────────────────────────
// NEGATIVE PARALLELISM PATTERNS (Wikipedia §3.3)
// ─────────────────────────────────────────────────────────────────────────────
const NEGATIVE_PARALLELISM_PATTERNS = [
  /\bnot just .{3,60}, but (?:also )?/i,
  /\bnot .{3,40}, but (?:rather )?/i,
  /\b.{3,40} rather than .{3,40}/i,
  /\bboth .{3,40} and .{3,40}/i,
];

// ─────────────────────────────────────────────────────────────────────────────
// PROMOTIONAL / PUFFERY PATTERNS
// ─────────────────────────────────────────────────────────────────────────────
const PROMOTIONAL_PATTERNS = [
  /\b(revolutionary|ground-?breaking|cutting-?edge|state-of-the-art|world-class|best-in-class|unprecedented|unparalleled)\b/i,
  /\b(titan of industry|industry leader|visionary|thought leader|luminary)\b/i,
  /\b(reshap(es?|ing)|redefin(es?|ing)|transform(ed|ing|s) the (way|world|industry|landscape))\b/i,
  /\b(driving (?:innovation|change|progress)|at the forefront of|leading the (way|charge))\b/i,
];

// ─────────────────────────────────────────────────────────────────────────────
// OVERUSE OF EM DASHES (Wikipedia §4.4) — more than 1 per 100 words is a tell
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// SENTENCE-OPENING CONNECTORS — AI loves to start sentences with these
// ─────────────────────────────────────────────────────────────────────────────
const SENTENCE_OPENER_PATTERN = /^(Furthermore|Moreover|Additionally|Consequently|Notably|Significantly|Ultimately|However|Nevertheless|In conclusion|In summary|Overall|In essence|As a result|That said|With that said|It is worth noting|It should be noted),?\s/i;

// ─────────────────────────────────────────────────────────────────────────────
// RULE OF THREE — three-item lists separated by commas/conjunctions
// ─────────────────────────────────────────────────────────────────────────────
const RULE_OF_THREE_PATTERN = /\b\w[\w\s]{2,20},\s*\w[\w\s]{2,20},\s*(?:and|or)\s+\w[\w\s]{2,20}/gi;

// ─────────────────────────────────────────────────────────────────────────────
// HUMAN SIGNALS — contractions, self-reference, colloquial phrasing
// ─────────────────────────────────────────────────────────────────────────────
const HUMAN_CONTRACTIONS = /\b(I'm|I've|I'd|I'll|we're|we've|we'd|don't|doesn't|didn't|won't|wouldn't|can't|couldn't|shouldn't|isn't|aren't|wasn't|weren't|you're|you've|you'd|it's|that's|there's|here's|let's|they're|they've|they'd)\b/gi;
const HUMAN_FIRST_PERSON = /\b(I|me|my|we|our|us)\b/g;
const HUMAN_COLLOQUIAL = /\b(kinda|sorta|gotta|gonna|wanna|yeah|nope|ok|okay|btw|lol|tbh|fr|ngl|lowkey|highkey|vibe|vibes|thing is|honestly|literally|basically)\b/gi;

// ─────────────────────────────────────────────────────────────────────────────
// CORE SENTENCE SCORER
// Returns a value 0.0 (definitely human) → 1.0 (definitely AI)
// ─────────────────────────────────────────────────────────────────────────────
function scoreSentence(sentence: string): number {
  let score = 0.3; // neutral baseline
  const lower = sentence.toLowerCase();
  const words = sentence.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  if (wordCount < 3) return 0.2;

  // ── Signal 1: AI vocabulary (heavy weight)
  let heavyHits = 0;
  for (const term of AI_VOCAB_HEAVY) {
    if (lower.includes(term)) heavyHits++;
  }
  score += Math.min(heavyHits * 0.12, 0.35);

  // ── Signal 2: AI vocabulary (medium weight)
  let mediumHits = 0;
  for (const term of AI_VOCAB_MEDIUM) {
    if (lower.includes(term)) mediumHits++;
  }
  score += Math.min(mediumHits * 0.07, 0.2);

  // ── Signal 3: Sentence-opening connector
  if (SENTENCE_OPENER_PATTERN.test(sentence.trim())) {
    score += 0.12;
  }

  // ── Signal 4: Negative parallelisms
  for (const pattern of NEGATIVE_PARALLELISM_PATTERNS) {
    if (pattern.test(sentence)) {
      score += 0.1;
      break;
    }
  }

  // ── Signal 5: Promotional language
  for (const pattern of PROMOTIONAL_PATTERNS) {
    if (pattern.test(sentence)) {
      score += 0.1;
      break;
    }
  }

  // ── Signal 6: Long average word length (formal/academic register)
  const avgWordLen = words.reduce((a, w) => a + w.replace(/[^a-zA-Z]/g, '').length, 0) / wordCount;
  if (avgWordLen > 6.5) score += 0.1;
  else if (avgWordLen > 5.5) score += 0.05;

  // ── Signal 7: Very long sentences (AI tends to be verbose)
  if (wordCount > 40) score += 0.1;
  else if (wordCount > 28) score += 0.05;

  // ── Signal 8: Rule of three (slight positive signal)
  const threeMatches = sentence.match(RULE_OF_THREE_PATTERN);
  if (threeMatches && threeMatches.length >= 1) score += 0.05;

  // ── Human signals (reduce score)
  const contractionCount = (sentence.match(HUMAN_CONTRACTIONS) || []).length;
  const firstPersonCount = (sentence.match(HUMAN_FIRST_PERSON) || []).length;
  const colloquialCount = (sentence.match(HUMAN_COLLOQUIAL) || []).length;

  score -= contractionCount * 0.1;
  score -= firstPersonCount * 0.05;
  score -= colloquialCount * 0.12;

  // ── Em dash as clause separator (AI overuses this)
  const emDashCount = (sentence.match(/—/g) || []).length;
  score += emDashCount * 0.08;

  return Math.min(Math.max(score, 0.0), 1.0);
}

// ─────────────────────────────────────────────────────────────────────────────
// DOCUMENT-LEVEL SIGNALS (run on whole text, not individual sentences)
// ─────────────────────────────────────────────────────────────────────────────
function documentLevelBonus(text: string): number {
  let bonus = 0;
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  // Em dash density
  const emDashCount = (text.match(/—/g) || []).length;
  const emDashPer100 = (emDashCount / wordCount) * 100;
  if (emDashPer100 > 1.5) bonus += 0.05;

  // Very low human signal throughout entire doc
  const totalContractions = (text.match(HUMAN_CONTRACTIONS) || []).length;
  const totalFirstPerson = (text.match(HUMAN_FIRST_PERSON) || []).length;
  if (totalContractions === 0 && totalFirstPerson === 0) bonus += 0.05;

  // Transition word density
  const transitions = (text.match(/\b(furthermore|moreover|additionally|consequently|notably|ultimately|in conclusion|in summary|overall)\b/gi) || []).length;
  const transitionPer100 = (transitions / wordCount) * 100;
  if (transitionPer100 > 1) bonus += 0.05;
  if (transitionPer100 > 2) bonus += 0.05;

  return Math.min(bonus, 0.15);
}

// ─────────────────────────────────────────────────────────────────────────────
// SAPLING API (optional external check)
// ─────────────────────────────────────────────────────────────────────────────
async function detectWithSapling(text: string) {
  try {
    if (!process.env.SAPLING_API_KEY) return { overall: -1, sentences: [] };
    const response = await fetch('https://api.sapling.ai/api/v1/aidetect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: process.env.SAPLING_API_KEY,
        text: text.substring(0, 5000),
      }),
    });
    if (!response.ok) throw new Error('Sapling error');
    const data = await response.json();
    return {
      overall: data.score || -1,
      sentences: (data.sentence_scores || []).map((s: any) => ({
        sentence: s.sentence,
        score: s.score,
      })),
    };
  } catch {
    return { overall: -1, sentences: [] };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ROUTE HANDLER
// ─────────────────────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text || typeof text !== 'string') {
      return Response.json({ error: 'Text is required' }, { status: 400 });
    }

    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
    if (wordCount < 50) {
      return Response.json(
        { error: 'Please provide at least 50 words for accurate detection' },
        { status: 400 }
      );
    }

    // Try Sapling first (best accuracy if API key is set)
    const saplingResult = await detectWithSapling(text);

    // Split into sentences (handles .  !  ? and fallback to whole text)
    const rawSentences = text.match(/[^.!?]+[.!?]+/g) || [text];

    let scoredSentences: Array<{ sentence: string; score: number; label: string }>;

    if (saplingResult.overall >= 0 && saplingResult.sentences.length > 0) {
      // Use Sapling sentence scores
      scoredSentences = saplingResult.sentences.map((s: any) => ({
        sentence: s.sentence,
        score: s.score,
        label: s.score > 0.8 ? 'ai' : s.score > 0.5 ? 'mixed' : 'human',
      }));
    } else {
      // Use our enhanced local scorer
      const docBonus = documentLevelBonus(text);

      scoredSentences = rawSentences.slice(0, 150).map(s => {
        const base = scoreSentence(s);
        const adjusted = Math.min(base + docBonus, 1.0);
        return {
          sentence: s,
          score: adjusted,
          label: adjusted > 0.72 ? 'ai' : adjusted > 0.48 ? 'mixed' : 'human',
        };
      });
    }

    const overallScore = saplingResult.overall >= 0
      ? Math.round(saplingResult.overall * 100)
      : Math.round(
          scoredSentences.reduce((a, s) => a + s.score, 0) /
          scoredSentences.length * 100
        );

    return Response.json({
      success: true,
      wordCount,
      overallScore,
      aiSentenceCount: scoredSentences.filter(s => s.label === 'ai').length,
      mixedSentenceCount: scoredSentences.filter(s => s.label === 'mixed').length,
      totalSentences: scoredSentences.length,
      scoredSentences,
      isTextMode: true,
      usedSapling: saplingResult.overall >= 0,
    });

  } catch (err) {
    console.error('Text detection error:', err);
    return Response.json({ error: 'Detection failed' }, { status: 500 });
  }
}
