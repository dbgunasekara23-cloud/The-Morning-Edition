import { XMLParser } from 'fast-xml-parser';
import { RawSourceArticle } from './types';

export interface RssParseOptions {
  timeoutMs?: number;
  userAgent?: string;
  fetchFn?: typeof fetch;
}

const DEFAULT_USER_AGENT = 'TheMorningEdition/1.0 (+https://github.com/the-morning-edition; editorial-curation-agent)';

const TRACKING_PIXEL_REGEX = /(?:tracking|pixel|spacer|beacon|1x1|feedburner|statcounter)/i;

export function isValidImageUrl(url: string | undefined | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) return false;
  if (TRACKING_PIXEL_REGEX.test(trimmed)) return false;
  try {
    new URL(trimmed);
    return true;
  } catch {
    return false;
  }
}

export function cleanImageUrl(url: string | undefined | null): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  const cleaned = url.trim().replace(/&amp;/g, '&').replace(/&#038;/g, '&');
  return isValidImageUrl(cleaned) ? cleaned : undefined;
}

function getTextOrCdata(node: any): string {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (node.__cdata) return String(node.__cdata);
  if (node['#text']) return String(node['#text']);
  return '';
}

function extractImageFromHtml(html: string | undefined | null): { url?: string; credit?: string } {
  if (!html || typeof html !== 'string') return {};

  const imgRegex = /<img\s+[^>]*?src=["']([^"']+)["'][^>]*>/gi;
  let match: RegExpExecArray | null;

  while ((match = imgRegex.exec(html)) !== null) {
    const fullTag = match[0];
    const src = match[1];

    // Exclude explicit 1x1 tracking pixels
    if (/\b(?:width|height)=["']?1["']?/i.test(fullTag)) continue;

    const cleaned = cleanImageUrl(src);
    if (cleaned) {
      const creditMatch = fullTag.match(/(?:data-portal-copyright|data-credit|data-caption|alt)=["']([^"']+)["']/i);
      const credit = creditMatch ? creditMatch[1].trim() : undefined;
      return { url: cleaned, credit: credit && credit.length > 2 && credit.length < 150 ? credit : undefined };
    }
  }

  return {};
}

export function extractImageAndCredit(item: any): { imageUrl?: string; imageCredit?: string } {
  // 1. media:content (single or array)
  const mediaContents = item['media:content']
    ? (Array.isArray(item['media:content']) ? item['media:content'] : [item['media:content']])
    : [];

  for (const mc of mediaContents) {
    const rawUrl = mc?.['@_url'];
    const cleaned = cleanImageUrl(rawUrl);
    const type = mc?.['@_type'] || mc?.['@_medium'];
    if (cleaned && (!type || type === 'image' || String(type).startsWith('image/'))) {
      const rawCredit = typeof mc['media:credit'] === 'string'
        ? mc['media:credit']
        : mc['media:credit']?.['#text'] || mc['media:credit']?.__cdata;
      const credit = rawCredit ? String(rawCredit).trim() : undefined;
      return { imageUrl: cleaned, imageCredit: credit };
    }
  }

  // 2. media:thumbnail (single or array)
  const mediaThumbnails = item['media:thumbnail']
    ? (Array.isArray(item['media:thumbnail']) ? item['media:thumbnail'] : [item['media:thumbnail']])
    : [];

  for (const mt of mediaThumbnails) {
    const cleaned = cleanImageUrl(mt?.['@_url']);
    if (cleaned) {
      return { imageUrl: cleaned };
    }
  }

  // 3. media:group
  if (item['media:group']) {
    const groupRes = extractImageAndCredit(item['media:group']);
    if (groupRes.imageUrl) return groupRes;
  }

  // 4. enclosure (single or array)
  const enclosures = item.enclosure
    ? (Array.isArray(item.enclosure) ? item.enclosure : [item.enclosure])
    : [];

  for (const enc of enclosures) {
    const rawUrl = enc?.['@_url'];
    const cleaned = cleanImageUrl(rawUrl);
    const type = enc?.['@_type'];
    const isImage = (type && String(type).startsWith('image/')) || /\.(jpg|jpeg|png|webp|avif)(?:\?.*)?$/i.test(cleaned || '');
    if (cleaned && isImage) {
      return { imageUrl: cleaned };
    }
  }

  // 5. HTML content (content:encoded, content, description, summary)
  const htmlCandidates = [
    getTextOrCdata(item['content:encoded']),
    getTextOrCdata(item.content),
    getTextOrCdata(item.description),
    getTextOrCdata(item.summary),
  ];

  for (const cand of htmlCandidates) {
    if (cand) {
      const fromHtml = extractImageFromHtml(cand);
      if (fromHtml.url) return { imageUrl: fromHtml.url, imageCredit: fromHtml.credit };
    }
  }

  return {};
}

export function stripHtml(html: string | undefined | null): string {
  if (!html || typeof html !== 'string') return '';
  return html
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘')
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseRssXml(xmlContent: string): RawSourceArticle[] {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    textNodeName: '#text',
    cdataPropName: '__cdata',
    trimValues: true,
  });

  const parsed = parser.parse(xmlContent);
  const results: RawSourceArticle[] = [];

  // Check RSS 2.0 channel -> item
  const channel = parsed.rss?.channel || parsed.rdf?.channel;
  let items = channel?.item;

  // Check Atom feed -> entry
  if (!items && parsed.feed?.entry) {
    items = parsed.feed.entry;
  }

  if (!items) {
    return results;
  }

  const itemArray = Array.isArray(items) ? items : [items];

  for (const item of itemArray) {
    // Title
    const rawTitle = item.title?.__cdata || item.title?.['#text'] || (typeof item.title === 'string' ? item.title : '');
    const title = stripHtml(rawTitle);

    // Link (RSS <link> or Atom <link href="...">)
    let link = '';
    if (typeof item.link === 'string') {
      link = item.link;
    } else if (item.link?.['@_href']) {
      link = item.link['@_href'];
    } else if (Array.isArray(item.link)) {
      const altLink = item.link.find((l: Record<string, string>) => l['@_rel'] === 'alternate') || item.link[0];
      link = altLink?.['@_href'] || '';
    }

    // Publication Date (RSS pubDate or Atom published / updated / dc:date)
    const pubDate =
      item.pubDate ||
      item.published ||
      item.updated ||
      item['dc:date'] ||
      item['dc:Date'] ||
      undefined;

    // Summary / Description
    const rawDesc =
      item.description?.__cdata ||
      item.description?.['#text'] ||
      (typeof item.description === 'string' ? item.description : '') ||
      item.summary?.__cdata ||
      (typeof item.summary === 'string' ? item.summary : '');
    const summary = stripHtml(rawDesc);

    // Full Content (for grounding when feeds include content:encoded or Atom content)
    const rawContentNode =
      getTextOrCdata(item['content:encoded']) ||
      getTextOrCdata(item.content);
    const fullContentText = stripHtml(rawContentNode);
    const content =
      fullContentText && fullContentText.length > summary.length + 40
        ? fullContentText.slice(0, 3000)
        : undefined;

    // Author
    const author =
      item['dc:creator'] ||
      item.author?.name ||
      (typeof item.author === 'string' ? item.author : undefined);

    // Image extraction and attribution
    const { imageUrl, imageCredit } = extractImageAndCredit(item);

    if (title || link) {
      results.push({
        title,
        link,
        pubDate: typeof pubDate === 'string' ? pubDate : undefined,
        summary,
        content,
        author: typeof author === 'string' ? author : undefined,
        imageUrl,
        imageCredit,
      });
    }
  }

  return results;
}

export async function fetchAndParseRssFeed(
  feedUrl: string,
  options?: RssParseOptions
): Promise<RawSourceArticle[]> {
  const timeoutMs = options?.timeoutMs ?? 10000;
  const userAgent = options?.userAgent ?? DEFAULT_USER_AGENT;
  const fetchFn = options?.fetchFn ?? fetch;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchFn(feedUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': userAgent,
        'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText} when fetching ${feedUrl}`);
    }

    const xmlText = await response.text();
    return parseRssXml(xmlText);
  } finally {
    clearTimeout(timeoutId);
  }
}
