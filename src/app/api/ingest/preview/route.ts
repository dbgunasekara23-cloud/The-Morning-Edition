import { NextResponse } from 'next/server';
import { NewsRetrievalService } from '@/lib/news/retrieval-service';
import { DEFAULT_NEWS_SOURCES } from '@/lib/news/sources';
import { NewsCategory } from '@/lib/news/types';

export const dynamic = 'force-dynamic';

function isAuthorized(request: Request): boolean {
  const cronSecret = process.env.CRON_SECRET;
  const isProduction = process.env.NODE_ENV === 'production';

  // Extract auth header strictly from Authorization Bearer header (no query-string secrets)
  const authHeader = request.headers.get('Authorization');
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (cronSecret && cronSecret !== 'your-secure-random-cron-secret-token') {
    return bearerToken === cronSecret;
  }

  // In production, unrestricted access is strictly blocked
  if (isProduction) {
    return false;
  }

  // In local development without configured secret, allow local loopback inspection
  const host = request.headers.get('host') || '';
  return host.includes('localhost') || host.includes('127.0.0.1');
}

export async function GET(request: Request) {
  // Enforce access control guard
  if (!isAuthorized(request)) {
    return NextResponse.json(
      {
        status: 'error',
        message: 'Unauthorized: Ingestion endpoints are restricted to authenticated personal services.',
      },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const categoryParam = searchParams.get('category') as NewsCategory | null;
  const sourceSlug = searchParams.get('source');
  const limitParam = parseInt(searchParams.get('limit') || '5', 10);
  const persist = searchParams.get('persist') === 'true';

  let sources = DEFAULT_NEWS_SOURCES.filter(s => s.isActive);
  if (sourceSlug) {
    sources = sources.filter(s => s.slug === sourceSlug);
  }

  const service = new NewsRetrievalService();

  try {
    const { articles, report } = await service.runIngestionPipeline({
      sources,
      categoryFilter: categoryParam || undefined,
      limitPerSource: Math.min(Math.max(limitParam, 1), 20),
      persistToDb: persist,
      timeoutMs: 8000,
    });

    return NextResponse.json({
      status: 'success',
      pipeline: 'Phase 2: Real News Ingestion & Validation',
      report,
      articlesCount: articles.length,
      sampleArticles: articles.slice(0, 5).map(a => ({
        headline: a.headline,
        category: a.category,
        publisher: a.publisher,
        publisherDomain: a.publisherDomain,
        url: a.url,
        originalPublishedAt: a.originalPublishedAt,
        readingTimeMinutes: a.readingTimeMinutes,
      })),
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: 'error',
        message: (err as Error).message,
      },
      { status: 500 }
    );
  }
}
