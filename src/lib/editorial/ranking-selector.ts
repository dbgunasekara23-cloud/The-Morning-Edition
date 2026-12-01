import { ValidatedArticle, NewsCategory } from '../news/types';

export interface ScoredCandidate {
  article: ValidatedArticle;
  score: number;
}

export interface BalancedSelectionResult {
  leadCandidate: ValidatedArticle;
  aiMlCandidates: ValidatedArticle[];
  techCandidates: ValidatedArticle[];
  worldCandidates: ValidatedArticle[];
  goodNewsCandidates: ValidatedArticle[];
  totalCandidatesEvaluated: number;
}

const TIER_1_PUBLISHERS = new Set([
  'arxiv.org',
  'technologyreview.com',
  'bbc.com',
  'bbc.co.uk',
  'nature.com',
  'science.org',
  'acm.org',
  'ieee.org',
]);

export function calculateEditorialRelevanceScore(article: ValidatedArticle): number {
  let score = 50;

  // 1. Source Credibility Tier
  if (TIER_1_PUBLISHERS.has(article.publisherDomain)) {
    score += 25;
  } else if (article.publisherDomain.includes('github') || article.publisherDomain.includes('huggingface')) {
    score += 20;
  } else {
    score += 15;
  }

  // 2. Freshness Score (Hours elapsed)
  const ageHours = (Date.now() - new Date(article.originalPublishedAt).getTime()) / (1000 * 60 * 60);
  if (ageHours <= 12) {
    score += 25;
  } else if (ageHours <= 24) {
    score += 15;
  } else if (ageHours <= 48) {
    score += 5;
  }

  // 3. Completeness & Substance
  const wordCount = (article.rawSummary || '').split(/\s+/).filter(Boolean).length;
  if (wordCount >= 60) {
    score += 15;
  } else if (wordCount >= 25) {
    score += 8;
  }

  // 4. Visual Editorial Imagery Bonus
  if (article.imageUrl) {
    score += 5;
  }

  return score;
}

export function selectBalancedEditorialEdition(
  articles: ValidatedArticle[]
): BalancedSelectionResult {
  if (articles.length === 0) {
    throw new Error('Cannot assemble editorial edition from empty candidate pool.');
  }

  // Score and sort all candidates descending
  const scored: ScoredCandidate[] = articles
    .map(a => ({ article: a, score: calculateEditorialRelevanceScore(a) }))
    .sort((a, b) => b.score - a.score);

  // Group by category
  const pool: Record<NewsCategory, ValidatedArticle[]> = {
    'ai-ml': [],
    'tech-software': [],
    'world-news': [],
    'good-news': [],
  };

  scored.forEach(s => {
    pool[s.article.category].push(s.article);
  });

  // 1. Select Lead Story: Prefer highest scoring AI/ML or Tech story with an image if possible
  let leadCandidate: ValidatedArticle | null = null;
  const leadEligible = [...pool['ai-ml'], ...pool['tech-software']].sort((a, b) => {
    const aImg = a.imageUrl ? 1 : 0;
    const bImg = b.imageUrl ? 1 : 0;
    return bImg - aImg;
  });

  if (leadEligible.length > 0) {
    leadCandidate = leadEligible[0];
    // Remove lead candidate from its category pool
    const cat = leadCandidate.category;
    pool[cat] = pool[cat].filter(a => a.id !== leadCandidate!.id);
  } else {
    leadCandidate = scored[0].article;
  }

  // 2. Target Category Selections
  // AI & ML: target 4–5 articles
  const aiMlCandidates = pool['ai-ml'].slice(0, 5);

  // Technology: target 3–4 articles
  const techCandidates = pool['tech-software'].slice(0, 4);

  // World News: target 3 articles
  const worldCandidates = pool['world-news'].slice(0, 3);

  // Good News: target 2 diverse, non-tech-dominated real stories
  const goodNewsCandidates = selectDiverseGoodNews(pool['good-news'], 2);

  return {
    leadCandidate,
    aiMlCandidates,
    techCandidates,
    worldCandidates,
    goodNewsCandidates,
    totalCandidatesEvaluated: articles.length,
  };
}

const GOOD_NEWS_TECH_HEAVY_REGEX = /\b(ai|artificial intelligence|software|app|smartphone|robot|semiconductor|algorithm|microchip|crypto|blockchain|gadget|drone|silicon)\b/i;
const GOOD_NEWS_HUMAN_NATURE_REGEX = /\b(animal|dog|cat|whale|bird|wildlife|rescue|shelter|community|volunteer|charity|kindness|student|school|teacher|library|forest|coral|tree|museum|art|music|festival|patient|family|farmer|village|neighbor|book)\b/i;
const GOOD_NEWS_ROUNDUP_REGEX = /\b(podcast transcript|weekly roundup|more good news from this week|news roundup|\d+\s+ways\s+to\b|tips?\s+to\b)\b/i;

function selectDiverseGoodNews(pool: ValidatedArticle[], targetCount: number): ValidatedArticle[] {
  if (pool.length <= targetCount) return pool;

  const ranked = [...pool].sort((a, b) => {
    const aText = `${a.headline} ${a.rawSummary}`;
    const bText = `${b.headline} ${b.rawSummary}`;

    // 1. Keep single-event stories ahead of weekly roundups or transcripts
    const aRoundup = GOOD_NEWS_ROUNDUP_REGEX.test(a.headline) ? 1 : 0;
    const bRoundup = GOOD_NEWS_ROUNDUP_REGEX.test(b.headline) ? 1 : 0;
    if (aRoundup !== bRoundup) return aRoundup - bRoundup;

    // 2. Prefer stories centered on people, animals, nature, or culture over tech-heavy items
    const aTechOnly = GOOD_NEWS_TECH_HEAVY_REGEX.test(aText) && !GOOD_NEWS_HUMAN_NATURE_REGEX.test(aText) ? 1 : 0;
    const bTechOnly = GOOD_NEWS_TECH_HEAVY_REGEX.test(bText) && !GOOD_NEWS_HUMAN_NATURE_REGEX.test(bText) ? 1 : 0;
    if (aTechOnly !== bTechOnly) return aTechOnly - bTechOnly;

    // 3. Slight preference for articles with substantial source text (>= 35 words) so summaries stay rich and verifiable
    const aRich = (a.rawSummary + ' ' + (a.rawContent || '')).split(/\s+/).filter(Boolean).length >= 35 ? 1 : 0;
    const bRich = (b.rawSummary + ' ' + (b.rawContent || '')).split(/\s+/).filter(Boolean).length >= 35 ? 1 : 0;
    if (aRich !== bRich) return bRich - aRich;

    return 0;
  });

  const selected: ValidatedArticle[] = [ranked[0]];
  const firstIsTech = GOOD_NEWS_TECH_HEAVY_REGEX.test(`${ranked[0].headline} ${ranked[0].rawSummary}`);

  for (let i = 1; i < ranked.length && selected.length < targetCount; i++) {
    const candidate = ranked[i];
    const candText = `${candidate.headline} ${candidate.rawSummary}`;
    const candIsTech = GOOD_NEWS_TECH_HEAVY_REGEX.test(candText);

    // Avoid picking two tech-leaning stories if a non-tech alternative exists
    if (firstIsTech && candIsTech) {
      const nonTechAlternative = ranked.slice(i + 1).find(
        alt => !GOOD_NEWS_TECH_HEAVY_REGEX.test(`${alt.headline} ${alt.rawSummary}`) && !GOOD_NEWS_ROUNDUP_REGEX.test(alt.headline)
      );
      if (nonTechAlternative) {
        selected.push(nonTechAlternative);
        break;
      }
    }

    // Prefer a distinct publisher domain for the second slot when possible
    if (candidate.publisherDomain === selected[0].publisherDomain) {
      const distinctPubAlt = ranked.slice(i + 1).find(
        alt =>
          alt.publisherDomain !== selected[0].publisherDomain &&
          !GOOD_NEWS_ROUNDUP_REGEX.test(alt.headline) &&
          !(GOOD_NEWS_TECH_HEAVY_REGEX.test(`${alt.headline} ${alt.rawSummary}`) && !GOOD_NEWS_HUMAN_NATURE_REGEX.test(`${alt.headline} ${alt.rawSummary}`))
      );
      if (distinctPubAlt) {
        selected.push(distinctPubAlt);
        break;
      }
    }

    selected.push(candidate);
  }

  return selected;
}
