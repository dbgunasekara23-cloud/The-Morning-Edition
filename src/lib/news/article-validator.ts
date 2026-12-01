import { randomUUID } from 'crypto';
import { RawSourceArticle, ValidatedArticle, NewsSourceConfig, ValidationResult, ValidatedArticleSchema } from './types';
import { canonicalizeAndValidateUrl } from './url-validator';
import { validatePublicationTimestamp } from './timestamp-validator';
import { normalizeTitle } from './deduplicator';
import { classifyArticleCategory } from './classifier';

export function estimateReadingTimeMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.ceil(words / 200);
  return Math.max(1, Math.min(minutes, 30));
}

export function validateAndNormalizeArticle(
  raw: RawSourceArticle,
  sourceConfig: NewsSourceConfig,
  options?: {
    nowOverride?: Date;
  }
): ValidationResult {
  const errors: string[] = [];

  // 1. Headline validation
  const rawTitle = raw.title?.trim();
  if (!rawTitle || rawTitle.length < 5) {
    errors.push(`Headline is missing or too short ("${rawTitle || ''}")`);
  }

  // 2. URL canonicalization and validation
  const urlResult = canonicalizeAndValidateUrl(raw.link);
  if (!urlResult.isValid || !urlResult.canonicalUrl || !urlResult.urlHash || !urlResult.domain) {
    errors.push(urlResult.error || 'Invalid article URL');
  }

  // 3. Timestamp validation (Never fabricated!)
  const tsResult = validatePublicationTimestamp(raw.pubDate, {
    maxAgeHours: sourceConfig.freshnessHours,
    nowOverride: options?.nowOverride,
  });
  if (!tsResult.isValid || !tsResult.isoTimestamp) {
    errors.push(tsResult.error || 'Invalid or missing publication timestamp');
  }

  if (errors.length > 0) {
    return {
      isValid: false,
      errors,
    };
  }

  // 4. Publisher attribution
  const publisher = sourceConfig.publisherName;
  const publisherDomain = urlResult.domain || sourceConfig.publisherDomain;

  // 5. Category classification
  const category = classifyArticleCategory(rawTitle!, raw.summary || '', sourceConfig);

  // 6. Summary normalization & Reading time
  const summary = raw.summary?.trim() || `Reported by ${publisher} (${publisherDomain}).`;
  const readingTime = estimateReadingTimeMinutes(`${rawTitle} ${summary} ${raw.content || ''}`);

  const articleCandidate: ValidatedArticle = {
    id: randomUUID(),
    sourceId: sourceConfig.id,
    headline: rawTitle!,
    normalizedTitle: normalizeTitle(rawTitle!),
    url: urlResult.canonicalUrl!,
    urlHash: urlResult.urlHash!,
    rawSummary: summary,
    rawContent: raw.content?.trim(),
    publisher,
    publisherDomain,
    category,
    originalPublishedAt: tsResult.isoTimestamp!,
    retrievedAt: new Date().toISOString(),
    readingTimeMinutes: readingTime,
    author: raw.author?.trim(),
    imageUrl: raw.imageUrl,
    imageCredit: raw.imageCredit || (raw.imageUrl ? publisher : undefined),
    status: 'pending',
  };

  const parseResult = ValidatedArticleSchema.safeParse(articleCandidate);
  if (!parseResult.success) {
    const zodErrors = ((parseResult.error as any).issues || (parseResult.error as any).errors || []).map(
      (e: any) => `${(e.path || []).join('.')}: ${e.message}`
    );
    return {
      isValid: false,
      errors: zodErrors,
    };
  }

  return {
    isValid: true,
    article: parseResult.data,
    errors: [],
  };
}
