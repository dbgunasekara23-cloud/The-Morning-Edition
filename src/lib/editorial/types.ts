import { z } from 'zod';
import { NewsCategory, ValidatedArticle } from '../news/types';

export const EditorialArticleSchema = z.object({
  articleId: z.string().uuid(),
  originalHeadline: z.string(),
  editorialHeadline: z.string().min(10).max(300),
  kicker: z.string().min(3).max(60),
  summary: z.string().min(40).max(1500), // ~80-160 words (broadsheet / Good News narrative)
  whyItMatters: z.string().min(20).max(400), // 1-2 concise sentences
  category: z.enum(['ai-ml', 'tech-software', 'world-news', 'good-news']),
  publisher: z.string(),
  publisherDomain: z.string(),
  sourceUrl: z.string().url(),
  originalPublishedAt: z.string().datetime(),
  readingTimeMinutes: z.number().int().min(1).max(30),
  imageUrl: z.string().url().nullable().optional(),
  imageCredit: z.string().nullable().optional(),
  author: z.string().nullable().optional(),
  groundingStatus: z.enum(['verified', 'unverified', 'insufficient_source']).default('verified'),
  groundingScore: z.number().min(0).max(1).default(1.0),
  unsupportedClaims: z.array(z.string()).default([]),
});

export type EditorialArticle = z.infer<typeof EditorialArticleSchema>;

export const EducationalFeatureSchema = z.object({
  id: z.string().uuid(),
  headline: z.string().min(10),
  editorialHeadline: z.string().min(15),
  kicker: z.string().min(3),
  topic: z.string().min(3),
  summary: z.string().min(100).max(1500),
  whyItMatters: z.string().min(20).max(400),
  practicalExample: z.string().min(20),
  educationalTakeaways: z.array(z.string().min(10)).min(3).max(5),
  readingTimeMinutes: z.number().int().min(2).max(10),
  publisher: z.string().default('The Morning Edition Intellectual Desk'),
  sourceUrl: z.string().url().default('https://github.com/the-morning-edition'),
  originalPublishedAt: z.string().datetime(),
  isEducationalOnly: z.literal(true),
});

export type EducationalFeature = z.infer<typeof EducationalFeatureSchema>;

export interface GroundingAuditResult {
  isGrounded: boolean;
  score: number; // 0.0 to 1.0
  unsupportedClaims: string[];
  reason?: string;
}

export const DailyCuriositySchema = z.object({
  headline: z.string().min(5).max(180),
  explanation: z.string().min(30).max(600),
  topic: z.string().min(3).max(50),
  sourceUrl: z.string().url(),
  editionDate: z.string(),
});

export type DailyCuriosity = z.infer<typeof DailyCuriositySchema>;

export interface EditorialPipelineOutput {
  editionDate: string;
  editionTime: string;
  status: 'draft';
  leadStory: EditorialArticle;
  aiMlArticles: EditorialArticle[];
  techArticles: EditorialArticle[];
  worldArticles: EditorialArticle[];
  goodNewsArticles: EditorialArticle[];
  educationalFeature: EducationalFeature;
  dailyCuriosity?: DailyCuriosity | null;
  metrics: {
    totalInputCandidates: number;
    totalSelected: number;
    groundingAuditedCount: number;
    groundingFailedCount: number;
    tokenUsage: {
      promptTokens: number;
      candidatesTokens: number;
      totalTokens: number;
    };
    durationMs: number;
    modelUsed: string;
  };
}
