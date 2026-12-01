import { NewsSourceConfig, ValidatedArticle, IngestionResult, NewsCategory } from './types';
import { DEFAULT_NEWS_SOURCES } from './sources';
import { fetchAndParseRssFeed } from './rss-parser';
import { fetchHackerNewsTopStories } from './hackernews-adapter';
import { validateAndNormalizeArticle } from './article-validator';
import { deduplicateArticles } from './deduplicator';
import { NewsDatabaseAdapter } from './db-adapter';

export interface IngestionPipelineOptions {
  sources?: NewsSourceConfig[];
  categoryFilter?: NewsCategory;
  limitPerSource?: number;
  persistToDb?: boolean;
  timeoutMs?: number;
  fetchFn?: typeof fetch;
}

export interface IngestionPipelineReport {
  timestamp: string;
  totalSourcesQueried: number;
  totalRawFetched: number;
  totalValid: number;
  totalRejected: number;
  totalDuplicatesRemoved: number;
  totalUniqueRetrieved: number;
  categoryBreakdown: Record<NewsCategory, number>;
  sourceResults: IngestionResult[];
  databaseStatus: ReturnType<NewsDatabaseAdapter['getStatus']>;
  persistedCount?: number;
}

export class NewsRetrievalService {
  private dbAdapter: NewsDatabaseAdapter;

  constructor(dbAdapterOrOptions?: NewsDatabaseAdapter | { dbAdapter?: NewsDatabaseAdapter }) {
    if (dbAdapterOrOptions && 'dbAdapter' in dbAdapterOrOptions) {
      this.dbAdapter = dbAdapterOrOptions.dbAdapter || new NewsDatabaseAdapter();
    } else {
      this.dbAdapter = (dbAdapterOrOptions as NewsDatabaseAdapter) || new NewsDatabaseAdapter();
    }
  }

  public async ingestFromSource(
    source: NewsSourceConfig,
    options?: { limit?: number; timeoutMs?: number; fetchFn?: typeof fetch }
  ): Promise<IngestionResult> {
    const startTime = Date.now();
    const errors: string[] = [];
    const validArticles: ValidatedArticle[] = [];
    let fetchedCount = 0;
    let rejectedCount = 0;

    try {
      let rawArticles: Array<{
        title?: string;
        link?: string;
        pubDate?: string;
        content?: string;
        summary?: string;
        author?: string;
        imageUrl?: string;
      }> = [];

      if (source.feedType === 'hackernews') {
        rawArticles = await fetchHackerNewsTopStories({
          limit: options?.limit ?? 15,
          timeoutMs: options?.timeoutMs ?? 10000,
          fetchFn: options?.fetchFn,
        });
      } else {
        // RSS or Atom feed
        rawArticles = await fetchAndParseRssFeed(source.feedUrl, {
          timeoutMs: options?.timeoutMs ?? 10000,
          fetchFn: options?.fetchFn,
        });
      }

      fetchedCount = rawArticles.length;
      const limit = options?.limit ?? 15;
      const toProcess = rawArticles.slice(0, limit);

      for (const raw of toProcess) {
        const valResult = validateAndNormalizeArticle(raw, source);
        if (valResult.isValid && valResult.article) {
          validArticles.push(valResult.article);
        } else {
          rejectedCount++;
          errors.push(`[${raw.title || 'Untitled'}] ${valResult.errors.join('; ')}`);
        }
      }
    } catch (err) {
      errors.push(`Retrieval failed for ${source.slug}: ${(err as Error).message}`);
    }

    const durationMs = Date.now() - startTime;

    return {
      sourceSlug: source.slug,
      sourceName: source.name,
      category: source.category,
      fetchedCount,
      validCount: validArticles.length,
      rejectedCount,
      duplicateCount: 0,
      articles: validArticles,
      errors,
      durationMs,
    };
  }

  public async runIngestionPipeline(
    options?: IngestionPipelineOptions
  ): Promise<{
    articles: ValidatedArticle[];
    report: IngestionPipelineReport;
  }> {
    const sources = (options?.sources || DEFAULT_NEWS_SOURCES).filter(s => s.isActive);
    const filteredSources = options?.categoryFilter
      ? sources.filter(s => s.category === options.categoryFilter || s.category === 'general')
      : sources;

    const sourceResults: IngestionResult[] = [];
    const allValidArticles: ValidatedArticle[] = [];

    // Run sources sequentially or in bounded concurrency to respect publisher terms
    for (const source of filteredSources) {
      const res = await this.ingestFromSource(source, {
        limit: options?.limitPerSource ?? 10,
        timeoutMs: options?.timeoutMs ?? 10000,
        fetchFn: options?.fetchFn,
      });
      sourceResults.push(res);
      allValidArticles.push(...res.articles);
    }

    // Cross-source deduplication
    const { uniqueArticles, report: dedupReport } = deduplicateArticles(allValidArticles);

    // Compute category breakdown
    const categoryBreakdown: Record<NewsCategory, number> = {
      'ai-ml': 0,
      'tech-software': 0,
      'world-news': 0,
      'good-news': 0,
    };
    uniqueArticles.forEach(a => {
      categoryBreakdown[a.category] = (categoryBreakdown[a.category] || 0) + 1;
    });

    let persistedCount = 0;
    if (options?.persistToDb) {
      const dbRes = await this.dbAdapter.insertRetrievedArticles(uniqueArticles);
      persistedCount = dbRes.inserted;
    }

    const report: IngestionPipelineReport = {
      timestamp: new Date().toISOString(),
      totalSourcesQueried: filteredSources.length,
      totalRawFetched: sourceResults.reduce((acc, r) => acc + r.fetchedCount, 0),
      totalValid: allValidArticles.length,
      totalRejected: sourceResults.reduce((acc, r) => acc + r.rejectedCount, 0),
      totalDuplicatesRemoved: dedupReport.duplicatesRemoved,
      totalUniqueRetrieved: uniqueArticles.length,
      categoryBreakdown,
      sourceResults,
      databaseStatus: this.dbAdapter.getStatus(),
      persistedCount,
    };

    return {
      articles: uniqueArticles,
      report,
    };
  }
}
