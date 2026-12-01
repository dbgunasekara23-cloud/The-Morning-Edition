export type ArticleCategory =
  | 'lead'
  | 'ai-ml'
  | 'tech-software'
  | 'world-news'
  | 'good-news'
  | 'learning';

export interface Article {
  id: string;
  headline: string;
  editorialHeadline?: string;
  kicker?: string;
  summary: string;
  whyItMatters: string;
  publisher: string;
  publisherDomain: string;
  sourceUrl: string;
  originalPublishedAt: string;
  readingTimeMinutes: number;
  category: ArticleCategory;
  imageUrl?: string;
  imageCredit?: string;
  imageCaption?: string;
  isDemonstration: boolean;
  author?: string;
  educationalTakeaways?: string[];
  keyQuotes?: string[];
}

export interface DailyCuriosity {
  headline: string;
  explanation: string;
  topic: string;
  sourceUrl: string;
  editionDate: string;
}

export interface DailyEdition {
  id: string;
  editionDate: string;
  editionTime: string;
  volumeNumber: string;
  issueNumber: number;
  editorialNotice?: string;
  motto: string;
  leadStory: Article;
  aiMlArticles: Article[];
  techArticles: Article[];
  worldArticles: Article[];
  goodNewsArticles: Article[];
  learningFeature: Article;
  dailyCuriosity?: DailyCuriosity | null;
  publishedAt: string;
  status: 'published' | 'draft' | 'archived';
}
