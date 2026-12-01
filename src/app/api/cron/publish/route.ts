import { NextResponse } from 'next/server';
import { PublishingService } from '@/lib/publishing/publishing-service';

export const dynamic = 'force-dynamic';

function isAuthorized(request: Request): boolean {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get('Authorization');
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (cronSecret && cronSecret !== 'your-secure-random-cron-secret-token') {
    return bearerToken === cronSecret;
  }

  // Reject unauthenticated requests in production
  if (process.env.NODE_ENV === 'production') {
    return false;
  }

  // In local development, require authorization header if CRON_SECRET is configured
  return bearerToken === cronSecret;
}

async function handlePublishRequest(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      {
        status: 'error',
        message: 'Unauthorized: Daily publication triggers require a valid Bearer token.',
      },
      { status: 401 }
    );
  }

  try {
    let force = false;
    let targetDate: string | undefined;

    // Extract optional JSON body parameters if POST
    if (request.method === 'POST') {
      try {
        const body = await request.json();
        force = Boolean(body.force);
        targetDate = typeof body.targetDate === 'string' ? body.targetDate : undefined;
      } catch {
        // No body or empty body is standard for cron requests
      }
    }

    const publishingService = new PublishingService();
    const result = await publishingService.publishDailyEdition({
      force,
      targetDate,
    });

    if (result.status === 'locked') {
      return NextResponse.json(result, { status: 409 });
    }

    if (!result.success) {
      return NextResponse.json(result, { status: 500 });
    }

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        status: 'failed',
        error: (err as Error).message,
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return handlePublishRequest(request);
}

export async function POST(request: Request) {
  return handlePublishRequest(request);
}
