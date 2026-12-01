import { z } from 'zod';

export type NewsCategory = 'ai-ml' | 'tech-software' | 'world-news' | 'good-news';
export type FeedType = 'rss' | 'atom' | 'hackernews' | 'google_news_rss';

export interface NewsSourceConfig {
  id: string;
  name: string;
  slug: string;
  feedUrl: string;
  feedType: FeedType;
  category: NewsCategory | 'general';
  publisherName: string;
  publisherDomain: string;
  isActive: boolean;
  freshnessHours: number;
}

export interface RawSourceArticle {
  title?: string;
  link?: string;
  pubDate?: string;
  content?: string;
  summary?: string;
  author?: string;
  imageUrl?: string;
  imageCredit?: string;
  sourceSpecificId?: string;
  hnScore?: number;
}

export const ValidatedArticleSchema = z.object({
  id: z.string().uuid(),
  sourceId: z.string().optional(),
  headline: z.string().min(5).max(400),
  normalizedTitle: z.string().min(3),
  url: z.string().url(),
  urlHash: z.string().length(64),
  rawSummary: z.string(),
  rawContent: z.string().optional(),
  publisher: z.string().min(2),
  publisherDomain: z.string().min(3),
  category: z.enum(['ai-ml', 'tech-software', 'world-news', 'good-news']),
  originalPublishedAt: z.string().datetime(),
  retrievedAt: z.string().datetime(),
  readingTimeMinutes: z.number().int().min(1).max(60),
  author: z.string().optional(),
  imageUrl: z.string().url().optional(),
  imageCredit: z.string().optional(),
  status: z.enum(['pending', 'selected', 'rejected', 'archived']).default('pending'),
  rejectionReason: z.string().optional(),
});

export type ValidatedArticle = z.infer<typeof ValidatedArticleSchema>;

export interface ValidationResult {
  isValid: boolean;
  article?: ValidatedArticle;
  errors: string[];
}

export interface IngestionResult {
  sourceSlug: string;
  sourceName: string;
  category: NewsCategory | 'general';
  fetchedCount: number;
  validCount: number;
  rejectedCount: number;
  duplicateCount: number;
  articles: ValidatedArticle[];
  errors: string[];
  durationMs: number;
}

export interface DeduplicationReport {
  totalInput: number;
  uniqueCount: number;
  duplicatesRemoved: number;
  duplicates: Array<{
    originalTitle: string;
    duplicateTitle: string;
    reason: 'exact_url' | 'url_hash' | 'normalized_title' | 'token_similarity';
  }>;
}
