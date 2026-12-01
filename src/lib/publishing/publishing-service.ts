import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { randomUUID, createHash } from 'crypto';
import { NewsRetrievalService } from '../news/retrieval-service';
import { NewsDatabaseAdapter } from '../news/db-adapter';
import { DEFAULT_NEWS_SOURCES } from '../news/sources';
import { EditorialEngine } from '../editorial/editorial-pipeline';
import { getColomboDateString } from './timezone';
import { EditorialPipelineOutput } from '../editorial/types';

export interface PublishResult {
  success: boolean;
  status: 'published' | 'already_published' | 'failed' | 'locked';
  editionDate: string;
  editionId?: string;
  articlesCount?: number;
  durationMs?: number;
  message?: string;
  error?: string;
}

export class PublishingService {
  private client: SupabaseClient | null = null;
  private isConfigured = false;

  constructor(customClient?: SupabaseClient) {
    if (customClient) {
      this.client = customClient;
      this.isConfigured = true;
      return;
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (supabaseUrl && serviceKey && !supabaseUrl.includes('your-project') && !serviceKey.includes('your-')) {
      try {
        this.client = createClient(supabaseUrl, serviceKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        this.isConfigured = true;
      } catch (err) {
        this.client = null;
        this.isConfigured = false;
      }
    }
  }

  /**
   * Orchestrates the complete end-to-end publication process for a broadsheet edition.
   */
  public async publishDailyEdition(options?: {
    targetDate?: string;
    force?: boolean;
    timeoutMs?: number;
  }): Promise<PublishResult> {
    const startTime = Date.now();
    const editionDate = options?.targetDate || getColomboDateString();

    if (!this.isConfigured || !this.client) {
      return {
        success: false,
        status: 'failed',
        editionDate,
        error: 'Supabase client credentials are not configured.',
      };
    }

    try {
      // 1. IDEMPOTENCY CHECK
      // Check if an edition for this date is already published
      const { data: existingEdition, error: checkError } = await this.client
        .from('daily_editions')
        .select('id, status, edition_date, published_at')
        .eq('edition_date', editionDate)
        .maybeSingle();

      if (checkError) {
        throw new Error(`Database check failed: ${checkError.message}`);
      }

      if (existingEdition && existingEdition.status === 'published' && !options?.force) {
        return {
          success: true,
          status: 'already_published',
          editionDate,
          editionId: existingEdition.id,
          message: `Edition for ${editionDate} is already published. Idempotent skip executed.`,
        };
      }

      // 2. CONCURRENCY LOCK CHECK
      // Check generation_logs for an active publishing lock in the last 15 minutes
      const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();
      const { data: activeLock } = await this.client
        .from('generation_logs')
        .select('id, created_at')
        .eq('edition_date', editionDate)
        .eq('phase', 'publishing-lock')
        .eq('status', 'info')
        .gte('created_at', fifteenMinutesAgo)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (activeLock && !options?.force) {
        // Check if there is already a completion log after this lock
        const { data: completedLog } = await this.client
          .from('generation_logs')
          .select('id')
          .eq('edition_date', editionDate)
          .in('phase', ['publishing-complete', 'publishing-failed'])
          .gte('created_at', activeLock.created_at)
          .limit(1)
          .maybeSingle();

        if (!completedLog) {
          return {
            success: false,
            status: 'locked',
            editionDate,
            message: 'A publishing pipeline execution is currently in progress for this edition.',
          };
        }
      }

      // Record lock initiation in generation_logs
      await this.client.from('generation_logs').insert({
        edition_date: editionDate,
        phase: 'publishing-lock',
        status: 'info',
        message: 'Publishing pipeline execution initiated.',
        details: { initiated_at: new Date().toISOString() },
      });

      // 3. RETRIEVE REAL NEWS DISPATCHES
      const dbAdapter = new NewsDatabaseAdapter({ client: this.client });
      const retrievalService = new NewsRetrievalService(dbAdapter);
      const activeSources = DEFAULT_NEWS_SOURCES.filter(s => s.isActive);

      const ingestionResult = await retrievalService.runIngestionPipeline({
        sources: activeSources,
        persistToDb: true,
        limitPerSource: 5,
        timeoutMs: options?.timeoutMs || 10000,
      });

      const candidateArticles = ingestionResult.articles;
      if (!candidateArticles || candidateArticles.length === 0) {
        throw new Error('Zero candidate articles retrieved from news sources. Aborting publishing.');
      }

      // 4. EDITORIAL SYNTHESIS (GEMINI ENGINE)
      const editorialEngine = new EditorialEngine({ dbAdapter });
      const draftOutput = await editorialEngine.compileDraftEdition(candidateArticles, {
        editionDate,
      });

      // 5. ATOMIC PUBLICATION TRANSACTION TO SUPABASE
      const publishedEdition = await this.commitEditionToDatabase(draftOutput, editionDate);

      const durationMs = Date.now() - startTime;

      // 6. RECORD COMPLETION LOG
      await this.client.from('generation_logs').insert({
        edition_date: editionDate,
        phase: 'publishing-complete',
        status: 'success',
        message: `Morning Edition for ${editionDate} published successfully at 07:00 Asia/Colombo target.`,
        details: {
          editionId: publishedEdition.id,
          articlesCount: draftOutput.metrics.totalSelected,
          durationMs,
          model: draftOutput.metrics.modelUsed,
        },
      });

      return {
        success: true,
        status: 'published',
        editionDate,
        editionId: publishedEdition.id,
        articlesCount: draftOutput.metrics.totalSelected,
        durationMs,
        message: `The Morning Edition for ${editionDate} published successfully.`,
      };
    } catch (err) {
      const durationMs = Date.now() - startTime;
      const errorMsg = (err as Error).message;

      // Failure recovery: Record error log and safeguard prior editions
      try {
        await this.client.from('generation_logs').insert({
          edition_date: editionDate,
          phase: 'publishing-failed',
          status: 'error',
          message: `Publishing pipeline failed: ${errorMsg}`,
          details: { error: errorMsg, durationMs },
        });

        // Mark any staged draft edition for today as failed so incomplete editions are never displayed
        await this.client
          .from('daily_editions')
          .update({ status: 'failed' })
          .eq('edition_date', editionDate)
          .eq('status', 'draft');
      } catch (logErr) {
        console.error('Failed to log publishing error:', logErr);
      }

      return {
        success: false,
        status: 'failed',
        editionDate,
        durationMs,
        error: errorMsg,
      };
    }
  }

  /**
   * Commits the synthesized edition articles and transitions edition to 'published'.
   */
  private async commitEditionToDatabase(
    draft: EditorialPipelineOutput,
    editionDate: string
  ): Promise<{ id: string }> {
    if (!this.client) throw new Error('Supabase client not initialized');

    // Calculate sequential issue number based on existing count
    const { count: priorEditionsCount } = await this.client
      .from('daily_editions')
      .select('id', { count: 'exact', head: true });

    const issueNumber = (priorEditionsCount || 0) + 1;

    // A. Upsert daily_editions row in 'draft' status first
    const editionPayload: Record<string, any> = {
      edition_date: editionDate,
      edition_time: '07:00 Asia/Colombo',
      volume_number: 'VOL. I',
      issue_number: issueNumber,
      editorial_notice: 'Single-User Daily Broad-Sheet · Asia/Colombo (UTC+05:30)',
      motto: 'Veritas in Luce · Dedicated to Rigorous Truth, Human Progress, and Intellectual Breadth',
      status: 'draft',
      generation_duration_ms: draft.metrics.durationMs,
    };

    if (draft.dailyCuriosity) {
      editionPayload.daily_curiosity = draft.dailyCuriosity;
    }

    let { data: editionRow, error: editionError } = await this.client
      .from('daily_editions')
      .upsert(editionPayload, { onConflict: 'edition_date' })
      .select('id')
      .single();

    // If upsert fails due to missing daily_curiosity column, retry safely without it
    if (editionError && draft.dailyCuriosity && (editionError.message?.includes('daily_curiosity') || editionError.message?.includes('column'))) {
      console.warn('[Publishing Service] daily_curiosity column not yet applied in DB. Retrying baseline edition upsert...');
      delete editionPayload.daily_curiosity;
      const retry = await this.client
        .from('daily_editions')
        .upsert(editionPayload, { onConflict: 'edition_date' })
        .select('id')
        .single();
      editionRow = retry.data;
      editionError = retry.error;
    }

    if (editionError || !editionRow) {
      throw new Error(`Failed to stage draft edition row: ${editionError?.message}`);
    }

    const editionId = editionRow.id;

    // B. Clean up any existing article associations for this edition if re-running
    await this.client.from('edition_articles').delete().eq('edition_id', editionId);

    // C. Insert or resolve Educational Feature in retrieved_articles for foreign key integrity
    const featureUrl = `https://themorningedition.internal/learning/${editionDate}`;
    const featureUrlHash = createHash('sha256').update(featureUrl).digest('hex');
    let featureArticleId: string;

    const { data: existingFeature } = await this.client
      .from('retrieved_articles')
      .select('id')
      .or(`url.eq.${featureUrl},url_hash.eq.${featureUrlHash}`)
      .maybeSingle();

    if (existingFeature) {
      featureArticleId = existingFeature.id;
      await this.client
        .from('retrieved_articles')
        .update({
          headline: draft.educationalFeature.headline,
          raw_summary: draft.educationalFeature.summary,
          url_hash: featureUrlHash,
          metadata: {
            topic: draft.educationalFeature.topic,
            keyTakeaways: draft.educationalFeature.educationalTakeaways,
          },
        })
        .eq('id', featureArticleId);
    } else {
      featureArticleId = randomUUID();
      const { data: featInserted, error: featErr } = await this.client
        .from('retrieved_articles')
        .insert({
          id: featureArticleId,
          headline: draft.educationalFeature.headline,
          normalized_title: draft.educationalFeature.headline.toLowerCase(),
          url: featureUrl,
          url_hash: featureUrlHash,
          raw_summary: draft.educationalFeature.summary,
          publisher: 'The Morning Edition Editorial Faculty',
          publisher_domain: 'themorningedition.internal',
          category: 'tech-software',
          original_published_at: `${editionDate}T01:30:00.000Z`,
          reading_time_minutes: draft.educationalFeature.readingTimeMinutes,
          status: 'selected',
          metadata: {
            topic: draft.educationalFeature.topic,
            keyTakeaways: draft.educationalFeature.educationalTakeaways,
          },
        })
        .select('id')
        .maybeSingle();

      if (featInserted) {
        featureArticleId = featInserted.id;
      } else if (featErr) {
        // Fallback query if conflict occurred
        const { data: featFallback } = await this.client
          .from('retrieved_articles')
          .select('id')
          .or(`url.eq.${featureUrl},url_hash.eq.${featureUrlHash}`)
          .maybeSingle();

        if (featFallback) {
          featureArticleId = featFallback.id;
        } else {
          throw new Error(`Failed to commit educational feature to retrieved_articles: ${featErr.message}`);
        }
      }
    }

    // D. Resolve article IDs to ensure database foreign key integrity
    const allSelectedArticles = [
      draft.leadStory,
      ...draft.aiMlArticles,
      ...draft.techArticles,
      ...draft.worldArticles,
      ...draft.goodNewsArticles,
    ];

    for (const art of allSelectedArticles) {
      const hash = createHash('sha256').update(art.sourceUrl).digest('hex');
      const { data: existing } = await this.client
        .from('retrieved_articles')
        .select('id')
        .or(`url.eq.${art.sourceUrl},url_hash.eq.${hash}`)
        .maybeSingle();

      if (existing) {
        art.articleId = existing.id;
        if (art.imageUrl) {
          // Safely backfill image metadata if the existing row was previously saved without an image
          await this.client
            .from('retrieved_articles')
            .update({
              image_url: art.imageUrl,
              image_credit: art.imageCredit || art.publisher,
            })
            .eq('id', existing.id)
            .is('image_url', null);
        }
      } else {
        const { data: inserted, error: insErr } = await this.client
          .from('retrieved_articles')
          .insert({
            id: art.articleId,
            headline: art.originalHeadline,
            normalized_title: art.originalHeadline.toLowerCase(),
            url: art.sourceUrl,
            url_hash: hash,
            raw_summary: art.summary,
            publisher: art.publisher,
            publisher_domain: art.publisherDomain,
            category: art.category,
            original_published_at: art.originalPublishedAt,
            reading_time_minutes: art.readingTimeMinutes,
            image_url: art.imageUrl || null,
            image_credit: art.imageCredit || (art.imageUrl ? art.publisher : null),
            status: 'selected',
          })
          .select('id')
          .maybeSingle();

        if (inserted) {
          art.articleId = inserted.id;
        } else {
          // If insert conflicted on unique constraint, retrieve existing row's ID
          const { data: fallback } = await this.client
            .from('retrieved_articles')
            .select('id')
            .or(`url.eq.${art.sourceUrl},url_hash.eq.${hash}`)
            .maybeSingle();
          if (fallback) {
            art.articleId = fallback.id;
          } else {
            throw new Error(`Failed to commit or resolve retrieved article for ${art.sourceUrl}: ${insErr?.message}`);
          }
        }
      }
    }

    // E. Assemble all article associations
    const associationRows: Array<{
      edition_id: string;
      article_id: string;
      position: number;
      section: 'lead' | 'ai-ml' | 'tech-software' | 'world-news' | 'good-news' | 'learning';
      editorial_headline: string;
      editorial_summary: string;
      why_it_matters: string;
      kicker: string;
      takeaways: string[];
    }> = [];

    // 1. Lead Story
    associationRows.push({
      edition_id: editionId,
      article_id: draft.leadStory.articleId,
      position: 1,
      section: 'lead',
      editorial_headline: draft.leadStory.editorialHeadline,
      editorial_summary: draft.leadStory.summary,
      why_it_matters: draft.leadStory.whyItMatters,
      kicker: draft.leadStory.kicker,
      takeaways: [],
    });

    // 2. AI & ML Articles
    draft.aiMlArticles.forEach((art, idx) => {
      associationRows.push({
        edition_id: editionId,
        article_id: art.articleId,
        position: idx + 1,
        section: 'ai-ml',
        editorial_headline: art.editorialHeadline,
        editorial_summary: art.summary,
        why_it_matters: art.whyItMatters,
        kicker: art.kicker,
        takeaways: [],
      });
    });

    // 3. Tech & Software Articles
    draft.techArticles.forEach((art, idx) => {
      associationRows.push({
        edition_id: editionId,
        article_id: art.articleId,
        position: idx + 1,
        section: 'tech-software',
        editorial_headline: art.editorialHeadline,
        editorial_summary: art.summary,
        why_it_matters: art.whyItMatters,
        kicker: art.kicker,
        takeaways: [],
      });
    });

    // 4. World News Articles
    draft.worldArticles.forEach((art, idx) => {
      associationRows.push({
        edition_id: editionId,
        article_id: art.articleId,
        position: idx + 1,
        section: 'world-news',
        editorial_headline: art.editorialHeadline,
        editorial_summary: art.summary,
        why_it_matters: art.whyItMatters,
        kicker: art.kicker,
        takeaways: [],
      });
    });

    // 5. Good News Articles
    draft.goodNewsArticles.forEach((art, idx) => {
      associationRows.push({
        edition_id: editionId,
        article_id: art.articleId,
        position: idx + 1,
        section: 'good-news',
        editorial_headline: art.editorialHeadline,
        editorial_summary: art.summary,
        why_it_matters: art.whyItMatters,
        kicker: art.kicker,
        takeaways: [],
      });
    });

    // 6. Educational Feature
    associationRows.push({
      edition_id: editionId,
      article_id: featureArticleId,
      position: 1,
      section: 'learning',
      editorial_headline: draft.educationalFeature.editorialHeadline || draft.educationalFeature.headline,
      editorial_summary: draft.educationalFeature.summary,
      why_it_matters: `Core conceptual understanding of ${draft.educationalFeature.topic} for software systems architects.`,
      kicker: draft.educationalFeature.kicker || 'ONE THING WORTH LEARNING',
      takeaways: draft.educationalFeature.educationalTakeaways,
    });

    // E. Insert all article associations
    const { error: assocError } = await this.client
      .from('edition_articles')
      .insert(associationRows);

    if (assocError) {
      throw new Error(`Failed to commit edition article associations: ${assocError.message}`);
    }

    // F. Atomic State Transition: Promote edition to 'published'
    const { error: publishError } = await this.client
      .from('daily_editions')
      .update({
        status: 'published',
        published_at: new Date().toISOString(),
      })
      .eq('id', editionId);

    if (publishError) {
      throw new Error(`Failed to finalize edition status to published: ${publishError.message}`);
    }

    return { id: editionId };
  }
}
