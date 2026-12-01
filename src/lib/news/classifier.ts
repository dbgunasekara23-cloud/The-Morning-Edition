import { NewsCategory, NewsSourceConfig } from './types';

const AI_KEYWORDS = [
  'artificial intelligence', 'machine learning', 'neural network', 'deep learning',
  'llm', 'language model', 'transformer', 'reinforcement learning', 'diffusion model',
  'generative ai', 'openai', 'anthropic', 'deepmind', 'gemini', 'gpt', 'claude',
  'inference', 'fine-tuning', 'reasoning model', 'kv-cache', 'attention mechanism',
  'hugging face', 'arxiv', 'computer vision', 'robotics'
];

const GOOD_NEWS_KEYWORDS = [
  'milestone', 'afforestation', 'restoration', 'recovery', 'clean energy', 'conservancy',
  'pediatric', 'eradication', 'cure', 'protected species', 'solar record', 'wind record',
  'reforestation', 'humanitarian', 'philanthropic', 'sanctuary', 'biodiversity',
  'kindness', 'community', 'animal rescue', 'wildlife', 'conservation', 'shelter',
  'volunteer', 'charity', 'literacy', 'scholarship', 'clean water', 'coral reef',
  'reunited', 'generosity', 'cultural heritage', 'rescued', 'adopted', 'service dog'
];

const WORLD_NEWS_KEYWORDS = [
  'treaty', 'diplomacy', 'united nations', 'ambassador', 'summit', 'foreign affairs',
  'global trade', 'international maritime', 'parliament', 'sovereignty', 'accord',
  'cross-border', 'peacekeeping', 'consortium'
];

export function classifyArticleCategory(
  title: string,
  summary: string,
  sourceConfig: NewsSourceConfig
): NewsCategory {
  // If the source has a strictly specialized category, respect it
  if (sourceConfig.category !== 'general') {
    // If it's a general tech source like Hacker News, allow promotion to AI/ML or Good News if strong signal
    if (sourceConfig.category === 'tech-software') {
      const combined = `${title} ${summary}`.toLowerCase();
      if (AI_KEYWORDS.some(kw => combined.includes(kw))) {
        return 'ai-ml';
      }
      if (GOOD_NEWS_KEYWORDS.some(kw => combined.includes(kw))) {
        return 'good-news';
      }
    }
    return sourceConfig.category;
  }

  // For general / discovery feeds, inspect text content
  const combined = `${title} ${summary}`.toLowerCase();

  // 1. AI & Machine Learning match
  let aiScore = 0;
  for (const kw of AI_KEYWORDS) {
    if (combined.includes(kw)) aiScore++;
  }

  // 2. Good News match
  let goodScore = 0;
  for (const kw of GOOD_NEWS_KEYWORDS) {
    if (combined.includes(kw)) goodScore++;
  }

  // 3. World News match
  let worldScore = 0;
  for (const kw of WORLD_NEWS_KEYWORDS) {
    if (combined.includes(kw)) worldScore++;
  }

  if (aiScore > 0 && aiScore >= goodScore && aiScore >= worldScore) return 'ai-ml';
  if (goodScore > 0 && goodScore >= worldScore) return 'good-news';
  if (worldScore > 0) return 'world-news';

  return 'tech-software';
}
