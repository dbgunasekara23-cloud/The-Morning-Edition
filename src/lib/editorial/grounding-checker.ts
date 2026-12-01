import { GroundingAuditResult } from './types';

// Regex to capture specific numbers, percentages, multipliers, and currency figures
const NUMERICAL_CLAIM_REGEX = /\b(\d+(?:\.\d+)?%|\$\d+(?:\.\d+)?(?:[BMK]|billion|million|trillion)?|\d+(?:\.\d+)?x|\d{2,}(?:,\d{3})*)\b/gi;

export function auditSummaryGrounding(
  sourceText: string,
  generatedSummary: string,
  minSourceWords = 30
): GroundingAuditResult {
  const cleanSource = sourceText.toLowerCase();
  const sourceWordCount = cleanSource.split(/\s+/).filter(Boolean).length;

  if (sourceWordCount < minSourceWords) {
    return {
      isGrounded: false,
      score: 0.2,
      unsupportedClaims: ['Source text contains insufficient word volume (< 30 words) for verified editorial synthesis.'],
      reason: 'insufficient_source',
    };
  }

  const unsupportedClaims: string[] = [];

  // 1. Audit Numerical & Statistical Claims
  const numbersInSummary = Array.from(generatedSummary.matchAll(NUMERICAL_CLAIM_REGEX)).map(m => m[0].toLowerCase());
  for (const num of numbersInSummary) {
    // Clean commas e.g. "100,000" -> "100000" or raw
    const numClean = num.replace(/,/g, '');
    if (!cleanSource.includes(num) && !cleanSource.includes(numClean)) {
      unsupportedClaims.push(`Numerical or statistical assertion "${num}" does not appear in source material.`);
    }
  }

  // 2. Audit Key Named Entities / Capitalized Words (excluding start of sentences)
  const sentences = generatedSummary.split(/(?<=[.?!])\s+/);
  const entitiesToCheck: string[] = [];
  for (const sentence of sentences) {
    const words = sentence.split(/\s+/);
    // Skip first word of sentence, check subsequent capitalized words
    for (let i = 1; i < words.length; i++) {
      const w = words[i].replace(/[^\w]/g, '');
      if (w.length > 3 && /^[A-Z][a-z]+$/.test(w)) {
        entitiesToCheck.push(w.toLowerCase());
      }
    }
  }

  let entityMatches = 0;
  for (const entity of entitiesToCheck) {
    if (cleanSource.includes(entity)) {
      entityMatches++;
    }
  }

  const entityRatio = entitiesToCheck.length > 0 ? entityMatches / entitiesToCheck.length : 1.0;

  // Calculate overall grounding score
  let score = 1.0;
  if (unsupportedClaims.length > 0) {
    score -= unsupportedClaims.length * 0.35;
  }
  if (entityRatio < 0.6) {
    score -= (0.6 - entityRatio);
    unsupportedClaims.push(`High proportion of ungrounded proper nouns detected (grounding entity ratio: ${(entityRatio * 100).toFixed(0)}%).`);
  }

  score = Math.max(0, Math.min(1.0, score));

  return {
    isGrounded: unsupportedClaims.length === 0 && score >= 0.75,
    score: Number(score.toFixed(2)),
    unsupportedClaims,
    reason: unsupportedClaims.length > 0 ? 'unsupported_claims_detected' : undefined,
  };
}
