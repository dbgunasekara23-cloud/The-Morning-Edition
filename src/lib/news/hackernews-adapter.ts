import { RawSourceArticle } from './types';

export interface HackerNewsItem {
  id: number;
  deleted?: boolean;
  type?: string;
  by?: string;
  time?: number;
  text?: string;
  dead?: boolean;
  parent?: number;
  poll?: number;
  kids?: number[];
  url?: string;
  score?: number;
  title?: string;
  descendants?: number;
}

export interface HackerNewsAdapterOptions {
  limit?: number;
  minScore?: number;
  timeoutMs?: number;
  fetchFn?: typeof fetch;
}

const KNOWN_PUBLISHER_DOMAINS: Record<string, string> = {
  'github.com': 'GitHub Engineering',
  'arxiv.org': 'ArXiv Preprints',
  'bloomberg.com': 'Bloomberg Technology',
  'reuters.com': 'Reuters Tech',
  'nytimes.com': 'The New York Times',
  'wsj.com': 'The Wall Street Journal',
  'theverge.com': 'The Verge',
  'arstechnica.com': 'Ars Technica',
  'wired.com': 'WIRED Magazine',
  'nature.com': 'Nature Research',
  'science.org': 'Science Journal',
  'ieee.org': 'IEEE Spectrum',
  'acm.org': 'ACM Communications',
  'blog.mozilla.org': 'Mozilla Research',
  'developer.apple.com': 'Apple Developer',
};

export function derivePublisherFromUrl(url: string): { publisherName: string; publisherDomain: string } {
  try {
    const parsed = new URL(url);
    const domain = parsed.hostname.toLowerCase().replace(/^www\./, '');
    
    // Exact domain match
    if (KNOWN_PUBLISHER_DOMAINS[domain]) {
      return { publisherName: KNOWN_PUBLISHER_DOMAINS[domain], publisherDomain: domain };
    }

    // Subdomain suffix match (e.g. engineering.github.com -> github.com)
    for (const [knownDomain, name] of Object.entries(KNOWN_PUBLISHER_DOMAINS)) {
      if (domain === knownDomain || domain.endsWith(`.${knownDomain}`)) {
        return { publisherName: name, publisherDomain: domain };
      }
    }

    // Clean formatted domain name fallback: e.g. "blog.rust-lang.org" -> "Rust-lang"
    const parts = domain.split('.');
    const baseName = parts.length >= 2 ? parts[parts.length - 2] : domain;
    const capitalized = baseName.charAt(0).toUpperCase() + baseName.slice(1);
    return {
      publisherName: capitalized,
      publisherDomain: domain,
    };
  } catch {
    return {
      publisherName: 'Independent Source',
      publisherDomain: 'unknown',
    };
  }
}

export async function fetchHackerNewsTopStories(
  options?: HackerNewsAdapterOptions
): Promise<RawSourceArticle[]> {
  const limit = options?.limit ?? 15;
  const minScore = options?.minScore ?? 25;
  const timeoutMs = options?.timeoutMs ?? 10000;
  const fetchFn = options?.fetchFn ?? fetch;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    // 1. Fetch top story IDs
    const listRes = await fetchFn('https://hacker-news.firebaseio.com/v0/topstories.json', {
      signal: controller.signal,
    });

    if (!listRes.ok) {
      throw new Error(`Hacker News top stories endpoint failed: HTTP ${listRes.status}`);
    }

    const storyIds: number[] = await listRes.json();
    if (!Array.isArray(storyIds)) {
      return [];
    }

    // Process first N candidates (e.g. up to limit * 2 to filter by score & external URL)
    const candidates = storyIds.slice(0, Math.min(storyIds.length, limit * 2));
    const articles: RawSourceArticle[] = [];

    // Fetch story details in parallel with concurrency limit
    const itemPromises = candidates.map(async (id) => {
      try {
        const itemRes = await fetchFn(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, {
          signal: controller.signal,
        });
        if (!itemRes.ok) return null;
        const item: HackerNewsItem = await itemRes.json();
        return item;
      } catch {
        return null;
      }
    });

    const items = await Promise.all(itemPromises);

    for (const item of items) {
      if (!item || item.type !== 'story' || item.deleted || item.dead) {
        continue;
      }

      // Check minimum score threshold for quality curation
      if (item.score !== undefined && item.score < minScore) {
        continue;
      }

      // CRITICAL: We only curate verified external stories with legitimate URLs
      // Hacker News discussions without external URLs (Ask HN, text posts) are skipped
      // so news.ycombinator.com is never mistaken for the original article publisher.
      if (!item.url || item.url.includes('news.ycombinator.com')) {
        continue;
      }

      if (!item.title || !item.time) {
        continue;
      }

      const { publisherName, publisherDomain } = derivePublisherFromUrl(item.url);

      articles.push({
        title: item.title,
        link: item.url,
        pubDate: new Date(item.time * 1000).toISOString(),
        summary: `Curated via Hacker News (${item.score} community points, ${item.descendants ?? 0} commentary contributions). Original dispatch published by ${publisherName}.`,
        author: item.by,
        sourceSpecificId: `hn-${item.id}`,
        hnScore: item.score,
      });

      if (articles.length >= limit) {
        break;
      }
    }

    return articles;
  } finally {
    clearTimeout(timeoutId);
  }
}
