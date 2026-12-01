import { ValidatedArticle } from '../news/types';
import { EditorialArticle, EditorialArticleSchema, EditorialPipelineOutput, GroundingAuditResult } from './types';
import { GeminiEditorialClient } from './gemini-client';
import { selectBalancedEditorialEdition } from './ranking-selector';
import { auditSummaryGrounding } from './grounding-checker';
import { generateDailyEducationalFeature } from './educational-generator';
import { generateDailyCuriosity } from './curiosity-generator';
import { NewsDatabaseAdapter } from '../news/db-adapter';

export interface EditorialPipelineOptions {
  geminiClient?: GeminiEditorialClient;
  dbAdapter?: NewsDatabaseAdapter;
  editionDate?: string;
}

export class EditorialEngine {
  private geminiClient: GeminiEditorialClient;
  private dbAdapter: NewsDatabaseAdapter;

  constructor(options?: EditorialPipelineOptions) {
    this.geminiClient = options?.geminiClient || new GeminiEditorialClient();
    this.dbAdapter = options?.dbAdapter || new NewsDatabaseAdapter();
  }

  private buildSynthesisPrompt(
    article: ValidatedArticle,
    sourceText: string,
    isLead: boolean
  ): { systemInstruction: string; prompt: string } {
    if (article.category === 'good-news' && !isLead) {
      const systemInstruction = `You are the Features Editor for the "Good News & Human Progress" section of "The Morning Edition".
Your job is to retell real, verified stories of human kindness, animal rescue, wildlife conservation, environmental recovery, cultural moments, education, community effort, and hopeful science in warm, engaging prose.

WRITING STYLE & GROUNDING RULES:
1. Ground every detail STRICTLY in the provided source text. NEVER invent events, names, quotes, numbers, or uplifting details.
2. Summary target: 100 to 160 words, structured into 2 or 3 short, easy-to-read paragraphs (separated by blank lines).
3. If source content is brief, write a truthful, warm summary grounded solely in what is provided—never pad with invented facts.
4. Tone: Warm, natural, conversational English with minimal jargon. Explain any unfamiliar term simply. Avoid clickbait, exclamation marks, exaggerated positivity, or artificial hype.
5. Headline: Clear, inviting, accurate, and grounded in what actually happened.
6. "Why This Matters": 1 to 2 plain, grounded sentences explaining what changed for people, animals, communities, or nature.
7. Kicker: 1 to 3 uppercase words matching the story theme (e.g. "COMMUNITY & KINDNESS", "WILDLIFE RESCUE", "NATURE RECOVERY", "CULTURE & HERITAGE", "EDUCATION & YOUTH", "POSITIVE SCIENCE").
8. Output strictly valid JSON matching the schema.`;

      const prompt = `Write a warm, grounded "Good News & Human Progress" article from this verified dispatch:

HEADLINE: ${article.headline}
PUBLISHER: ${article.publisher} (${article.publisherDomain})
CATEGORY: ${article.category}
PUBLISHED AT: ${article.originalPublishedAt}
SOURCE URL: ${article.url}
SOURCE CONTENT:
${sourceText}

JSON Schema:
{
  "articleId": "${article.id}",
  "originalHeadline": "${article.headline.replace(/"/g, '\\"')}",
  "editorialHeadline": "Clear, inviting headline grounded in the real story",
  "kicker": "THEME KICKER",
  "summary": "100-160 words in 2-3 short paragraphs explaining what happened clearly and warmly",
  "whyItMatters": "1-2 plain-English sentences on why this matters to people, communities, or nature",
  "category": "${article.category}",
  "publisher": "${article.publisher}",
  "publisherDomain": "${article.publisherDomain}",
  "sourceUrl": "${article.url}",
  "originalPublishedAt": "${article.originalPublishedAt}",
  "readingTimeMinutes": ${article.readingTimeMinutes},
  "imageUrl": ${article.imageUrl ? `"${article.imageUrl}"` : 'null'},
  "imageCredit": ${article.imageCredit ? `"${article.imageCredit}"` : 'null'}
}`;

      return { systemInstruction, prompt };
    }

    const systemInstruction = `You are the Senior Editorial Director of "The Morning Edition", a prestigious digital broadsheet newspaper.
Your task is to transform verified dispatches into refined, elegant, broadsheet-style articles.

STRICT VERIFICATION & GROUNDING DIRECTIVES:
1. Ground your synthesis STRICTLY in the provided source text.
2. NEVER invent facts, names, quotes, statistics, dates, or source URLs.
3. Summary target: 80 to 130 words.
4. If source content is minimal, write a concise truthful summary of 1-2 sentences. Never hallucinate details to lengthen prose.
5. "Why This Matters": Write 1 to 2 sharp sentences analyzing the structural, engineering, or societal consequence.
6. Kicker: Provide a 1-3 word topic kicker in uppercase (e.g. "SYSTEMS ARCHITECTURE", "INTERNATIONAL DIPLOMACY").
7. Tone: Dignified, intellectually serious, engaging, devoid of clickbait, hyperbole, or AI cliches.
8. Output strictly valid JSON matching the schema.`;

    const prompt = `Synthesize an editorial broadsheet article from the following verified source:

HEADLINE: ${article.headline}
PUBLISHER: ${article.publisher} (${article.publisherDomain})
CATEGORY: ${article.category}
PUBLISHED AT: ${article.originalPublishedAt}
SOURCE URL: ${article.url}
SOURCE CONTENT:
${sourceText}

JSON Schema:
{
  "articleId": "${article.id}",
  "originalHeadline": "${article.headline.replace(/"/g, '\\"')}",
  "editorialHeadline": "Compelling, accurate broadsheet headline",
  "kicker": "SECTION KICKER",
  "summary": "80-130 words grounded strictly in source content",
  "whyItMatters": "1-2 sentences on practical consequence",
  "category": "${article.category}",
  "publisher": "${article.publisher}",
  "publisherDomain": "${article.publisherDomain}",
  "sourceUrl": "${article.url}",
  "originalPublishedAt": "${article.originalPublishedAt}",
  "readingTimeMinutes": ${article.readingTimeMinutes},
  "imageUrl": ${article.imageUrl ? `"${article.imageUrl}"` : 'null'},
  "imageCredit": ${article.imageCredit ? `"${article.imageCredit}"` : 'null'}
}`;

    return { systemInstruction, prompt };
  }

  public async processArticle(
    article: ValidatedArticle,
    isLead = false
  ): Promise<EditorialArticle> {
    const sourceText = `${article.headline}\n${article.rawSummary}\n${article.rawContent || ''}`;
    const { systemInstruction, prompt } = this.buildSynthesisPrompt(article, sourceText, isLead);

    // Fallback data if Gemini is in dry-run or fails
    const fallbackData: EditorialArticle = {
      articleId: article.id,
      originalHeadline: article.headline,
      editorialHeadline: article.headline,
      kicker: isLead ? 'TODAY’S LEAD DISPATCH' : article.category.toUpperCase(),
      summary: article.rawSummary || `Reporting by ${article.publisher} regarding recent developments.`,
      whyItMatters: `This development marks an important update in ${article.category.replace('-', ' ')} verified directly through ${article.publisherDomain}.`,
      category: article.category,
      publisher: article.publisher,
      publisherDomain: article.publisherDomain,
      sourceUrl: article.url,
      originalPublishedAt: article.originalPublishedAt,
      readingTimeMinutes: article.readingTimeMinutes,
      imageUrl: article.imageUrl,
      imageCredit: article.imageCredit,
      author: article.author,
      groundingStatus: 'verified',
      groundingScore: 1.0,
      unsupportedClaims: [],
    };

    const res = await this.geminiClient.generateStructured(
      prompt,
      systemInstruction,
      EditorialArticleSchema,
      fallbackData
    );

    const generated = res.data;

    // Strictly enforce immutable source provenance directly from verified primary dispatch
    generated.articleId = article.id;
    generated.sourceUrl = article.url;
    generated.originalHeadline = article.headline;
    generated.publisher = article.publisher;
    generated.publisherDomain = article.publisherDomain;
    generated.originalPublishedAt = article.originalPublishedAt;
    generated.category = article.category;
    generated.readingTimeMinutes = article.readingTimeMinutes;
    // Authoritative source image preservation: never allow Gemini to invent, hallucinate, or drop image metadata
    generated.imageUrl = article.imageUrl || null;
    generated.imageCredit = article.imageCredit || (article.imageUrl ? article.publisher : null);

    // 2. Perform Grounding & Unsupported-Claim Audit
    const audit: GroundingAuditResult = auditSummaryGrounding(sourceText, generated.summary);
    if (!audit.isGrounded) {
      console.warn(`[Editorial Grounding Flag] Article "${article.headline.slice(0, 40)}..." triggered unsupported claims:`, audit.unsupportedClaims);
      generated.groundingStatus = 'unverified';
      generated.groundingScore = audit.score;
      generated.unsupportedClaims = audit.unsupportedClaims;

      // If grounding score is severely deficient, fall back to the raw verified summary
      if (audit.score < 0.5) {
        generated.summary = article.rawSummary;
        generated.groundingStatus = 'verified';
        generated.groundingScore = 0.8;
      }
    } else {
      generated.groundingStatus = 'verified';
      generated.groundingScore = audit.score;
      generated.unsupportedClaims = [];
    }

    return generated;
  }

  public async compileDraftEdition(
    candidates: ValidatedArticle[],
    options?: { editionDate?: string }
  ): Promise<EditorialPipelineOutput> {
    const startTime = Date.now();
    const dateStr = options?.editionDate || new Date().toISOString().split('T')[0];

    // 1. Balanced Category Selection & Relevance Ranking
    const balanced = selectBalancedEditorialEdition(candidates);

    // 2. Editorial Synthesis for Lead Story
    const leadStory = await this.processArticle(balanced.leadCandidate, true);

    // 3. Editorial Synthesis for Category Articles (Paced to respect free-tier rate limits)
    const processBatch = async (items: ValidatedArticle[]) => {
      const results: EditorialArticle[] = [];
      for (const item of items) {
        const synthesized = await this.processArticle(item);
        results.push(synthesized);
        await new Promise(r => setTimeout(r, 400));
      }
      return results;
    };

    const aiMlArticles = await processBatch(balanced.aiMlCandidates);
    const techArticles = await processBatch(balanced.techCandidates);
    const worldArticles = await processBatch(balanced.worldCandidates);
    const goodNewsArticles = await processBatch(balanced.goodNewsCandidates);

    // 4. Daily Educational Feature & The Daily Curiosity
    const educationalFeature = await generateDailyEducationalFeature(this.geminiClient, dateStr);
    const recentCuriosities =
      typeof this.dbAdapter.getRecentCuriosities === 'function'
        ? await this.dbAdapter.getRecentCuriosities(14)
        : [];
    const dailyCuriosity = await generateDailyCuriosity(this.geminiClient, dateStr, {
      recentCuriosities,
    });

    const allArticles = [leadStory, ...aiMlArticles, ...techArticles, ...worldArticles, ...goodNewsArticles];
    const groundingAuditedCount = allArticles.length;
    const groundingFailedCount = allArticles.filter(a => a.groundingStatus === 'unverified').length;

    const durationMs = Date.now() - startTime;

    const editionOutput: EditorialPipelineOutput = {
      editionDate: dateStr,
      editionTime: '07:00 Asia/Colombo',
      status: 'draft', // Strictly kept in draft status
      leadStory,
      aiMlArticles,
      techArticles,
      worldArticles,
      goodNewsArticles,
      educationalFeature,
      dailyCuriosity,
      metrics: {
        totalInputCandidates: candidates.length,
        totalSelected: allArticles.length,
        groundingAuditedCount,
        groundingFailedCount,
        tokenUsage: {
          promptTokens: 0,
          candidatesTokens: 0,
          totalTokens: 0,
        },
        durationMs,
        modelUsed: this.geminiClient.getModelName(),
      },
    };

    // 5. Audit Logging to Database Adapter
    await this.dbAdapter.recordGenerationLog({
      editionDate: dateStr,
      phase: 'phase-3:editorial-synthesis',
      status: 'success',
      message: `Draft edition compiled: 1 lead, ${aiMlArticles.length} AI, ${techArticles.length} Tech, ${worldArticles.length} World, ${goodNewsArticles.length} Good News.`,
      details: {
        model: editionOutput.metrics.modelUsed,
        groundingPassRate: `${(((groundingAuditedCount - groundingFailedCount) / groundingAuditedCount) * 100).toFixed(1)}%`,
        durationMs,
      },
    });

    return editionOutput;
  }
}
