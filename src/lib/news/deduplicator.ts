import { ValidatedArticle, DeduplicationReport } from './types';

const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from',
  'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
  'this', 'that', 'these', 'those', 'it', 'its', 'as', 'how', 'why', 'what', 'who', 'which',
]);

export function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/^\[(demonstration|demo)\]\s*/i, '')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getTitleTokens(title: string): Set<string> {
  const normalized = normalizeTitle(title);
  const words = normalized.split(/\s+/).filter(w => w.length > 2 && !STOPWORDS.has(w));
  return new Set(words);
}

export function calculateJaccardSimilarity(setA: Set<string>, setB: Set<string>): number {
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersectionCount = 0;
  setA.forEach((token) => {
    if (setB.has(token)) {
      intersectionCount++;
    }
  });
  const unionSize = setA.size + setB.size - intersectionCount;
  return unionSize > 0 ? intersectionCount / unionSize : 0;
}

export function deduplicateArticles(
  articles: ValidatedArticle[],
  similarityThreshold = 0.80
): {
  uniqueArticles: ValidatedArticle[];
  report: DeduplicationReport;
} {
  const uniqueArticles: ValidatedArticle[] = [];
  const seenUrls = new Set<string>();
  const seenHashes = new Set<string>();
  const seenNormalizedTitles = new Set<string>();
  const seenTokenSets: Array<{ title: string; tokens: Set<string> }> = [];

  const duplicates: DeduplicationReport['duplicates'] = [];

  for (const article of articles) {
    // 1. Check Exact URL
    if (seenUrls.has(article.url)) {
      duplicates.push({
        originalTitle: article.headline,
        duplicateTitle: article.headline,
        reason: 'exact_url',
      });
      continue;
    }

    // 2. Check URL Hash
    if (seenHashes.has(article.urlHash)) {
      duplicates.push({
        originalTitle: article.headline,
        duplicateTitle: article.headline,
        reason: 'url_hash',
      });
      continue;
    }

    // 3. Check Normalized Title Exact Match
    const norm = normalizeTitle(article.headline);
    if (seenNormalizedTitles.has(norm)) {
      duplicates.push({
        originalTitle: norm,
        duplicateTitle: article.headline,
        reason: 'normalized_title',
      });
      continue;
    }

    // 4. Check Token Similarity (Near-Duplicates)
    const tokens = getTitleTokens(article.headline);
    let isNearDuplicate = false;
    for (const existing of seenTokenSets) {
      const similarity = calculateJaccardSimilarity(tokens, existing.tokens);
      if (similarity >= similarityThreshold) {
        duplicates.push({
          originalTitle: existing.title,
          duplicateTitle: article.headline,
          reason: 'token_similarity',
        });
        isNearDuplicate = true;
        break;
      }
    }

    if (isNearDuplicate) {
      continue;
    }

    // Passed all deduplication filters
    seenUrls.add(article.url);
    seenHashes.add(article.urlHash);
    seenNormalizedTitles.add(norm);
    seenTokenSets.push({ title: article.headline, tokens });
    uniqueArticles.push(article);
  }

  return {
    uniqueArticles,
    report: {
      totalInput: articles.length,
      uniqueCount: uniqueArticles.length,
      duplicatesRemoved: duplicates.length,
      duplicates,
    },
  };
}
