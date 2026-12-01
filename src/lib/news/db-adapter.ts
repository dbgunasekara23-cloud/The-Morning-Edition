import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { ValidatedArticle, NewsSourceConfig } from './types';

export interface DatabaseStatus {
  isConfigured: boolean;
  url?: string;
  mode: 'live' | 'dry-run';
  message: string;
}

export class NewsDatabaseAdapter {
  private client: SupabaseClient | null = null;
  private isConfigured = false;
  private statusMessage = '';

  constructor(options?: { client?: SupabaseClient }) {
    if (options?.client) {
      this.client = options.client;
      this.isConfigured = true;
      this.statusMessage = 'Supabase client injected from caller';
      return;
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && serviceKey && !supabaseUrl.includes('your-project') && !serviceKey.includes('your-')) {
      try {
        this.client = createClient(supabaseUrl, serviceKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        this.isConfigured = true;
        this.statusMessage = 'Supabase client initialized with server credentials';
      } catch (err) {
        this.client = null;
        this.isConfigured = false;
        this.statusMessage = `Failed to initialize Supabase client: ${(err as Error).message}`;
      }
    } else {
      this.isConfigured = false;
      this.statusMessage = 'Supabase environment variables not configured. Operating in safe dry-run mode.';
    }
  }

  public getStatus(): DatabaseStatus {
    return {
      isConfigured: this.isConfigured,
      url: process.env.NEXT_PUBLIC_SUPABASE_URL,
      mode: this.isConfigured ? 'live' : 'dry-run',
      message: this.statusMessage,
    };
  }

  public async insertRetrievedArticles(
    articles: ValidatedArticle[]
  ): Promise<{ inserted: number; skippedDuplicates: number; error?: string }> {
    if (articles.length === 0) {
      return { inserted: 0, skippedDuplicates: 0 };
    }

    if (!this.isConfigured || !this.client) {
      // In dry-run mode, simulate persistence confirmation
      return {
        inserted: articles.length,
        skippedDuplicates: 0,
      };
    }

    try {
      const rows = articles.map(art => ({
        id: art.id,
        source_id: art.sourceId || null,
        headline: art.headline,
        normalized_title: art.normalizedTitle,
        url: art.url,
        url_hash: art.urlHash,
        raw_summary: art.rawSummary,
        raw_content: art.rawContent || null,
        publisher: art.publisher,
        publisher_domain: art.publisherDomain,
        category: art.category,
        original_published_at: art.originalPublishedAt,
        retrieved_at: art.retrievedAt,
        reading_time_minutes: art.readingTimeMinutes,
        author: art.author || null,
        image_url: art.imageUrl || null,
        image_credit: art.imageCredit || null,
        status: art.status,
      }));

      const { data, error } = await this.client
        .from('retrieved_articles')
        .upsert(rows, { onConflict: 'url_hash', ignoreDuplicates: true })
        .select('id');

      if (error) {
        return {
          inserted: 0,
          skippedDuplicates: 0,
          error: error.message,
        };
      }

      const insertedCount = data ? data.length : 0;
      return {
        inserted: insertedCount,
        skippedDuplicates: articles.length - insertedCount,
      };
    } catch (err) {
      return {
        inserted: 0,
        skippedDuplicates: 0,
        error: (err as Error).message,
      };
    }
  }

  public async recordGenerationLog(entry: {
    editionDate: string;
    phase: string;
    status: 'info' | 'warning' | 'error' | 'success';
    message: string;
    details?: Record<string, unknown>;
  }): Promise<void> {
    if (!this.isConfigured || !this.client) {
      // Log to stdout in dry-run mode
      console.log(`[Log ${entry.status.toUpperCase()}] [${entry.phase}] ${entry.message}`);
      return;
    }

    try {
      await this.client.from('generation_logs').insert({
        edition_date: entry.editionDate,
        phase: entry.phase,
        status: entry.status,
        message: entry.message,
        details: entry.details || {},
      });
    } catch (err) {
      console.error('Failed to write generation log to database:', err);
    }
  }

  /**
   * Reads recently published Daily Curiosity items so future editions avoid repeating facts or topics.
   */
  public async getRecentCuriosities(
    limit = 14
  ): Promise<Array<{ headline?: string; topic?: string; sourceUrl?: string; editionDate?: string }>> {
    if (!this.isConfigured || !this.client) {
      return [];
    }

    try {
      const { data, error } = await this.client
        .from('daily_editions')
        .select('edition_date, daily_curiosity')
        .eq('status', 'published')
        .order('edition_date', { ascending: false })
        .limit(limit);

      if (error || !data) {
        return [];
      }

      return data
        .filter((row: any) => row.daily_curiosity && typeof row.daily_curiosity === 'object')
        .map((row: any) => ({
          headline: row.daily_curiosity.headline,
          topic: row.daily_curiosity.topic,
          sourceUrl: row.daily_curiosity.sourceUrl,
          editionDate: row.edition_date,
        }));
    } catch {
      return [];
    }
  }
}
