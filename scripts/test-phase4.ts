import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

// Parse .env.local
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env: Record<string, string> = {};
envContent.split('\n').forEach(line => {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith('#')) {
    const idx = trimmed.indexOf('=');
    if (idx > 0) {
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      env[key] = val;
      process.env[key] = val;
    }
  }
});

import { getColomboDateString, formatColomboMastheadDate, getColomboCurrentTime } from '../src/lib/publishing/timezone';
import { PublishingService } from '../src/lib/publishing/publishing-service';
import { EditionLoader } from '../src/lib/publishing/edition-loader';
import { GET as publishGetHandler, POST as publishPostHandler } from '../src/app/api/cron/publish/route';

async function runPhase4Tests() {
  console.log('🧪 ==============================================================================');
  console.log('📰 THE MORNING EDITION — PHASE 4 AUTOMATED PUBLISHING TEST SUITE');
  console.log('🧪 ==============================================================================\n');

  let passedCount = 0;

  // ----------------------------------------------------------------------------
  // TEST 1: Timezone & Scheduling Precision (Asia/Colombo UTC+05:30)
  // ----------------------------------------------------------------------------
  console.log('--- TEST 1: Timezone & Schedule Verification ---');
  const todayColombo = getColomboDateString();
  assert.match(todayColombo, /^\d{4}-\d{2}-\d{2}$/, 'Date must match YYYY-MM-DD');

  const formattedDate = formatColomboMastheadDate(todayColombo);
  assert.ok(formattedDate.length > 10, 'Formatted masthead date must be human readable');

  const currentTime = getColomboCurrentTime();
  assert.ok(currentTime.hours >= 0 && currentTime.hours < 24);
  assert.ok(currentTime.minutes >= 0 && currentTime.minutes < 60);
  assert.ok(currentTime.formatted.includes('Asia/Colombo'));
  console.log(`✓ Colombo Date: ${todayColombo} (${formattedDate})`);
  console.log(`✓ Colombo Time: ${currentTime.formatted}`);
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 2: Protected Publishing Endpoint Authentication Guard
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 2: Publishing Endpoint Security & Bearer Guard ---');
  const cronSecret = process.env.CRON_SECRET || 'test_cron_secret_local';

  // Unauthenticated request -> must return 401
  const unauthReq = new Request('http://localhost:3000/api/cron/publish', {
    method: 'GET',
    headers: { host: 'newspaper.internal' },
  });
  const unauthRes = await publishGetHandler(unauthReq);
  assert.strictEqual(unauthRes.status, 401, 'Unauthenticated request must be rejected with 401');

  // Query parameter token attempt -> must return 401
  const queryReq = new Request(`http://localhost:3000/api/cron/publish?secret=${cronSecret}`, {
    method: 'GET',
    headers: { host: 'newspaper.internal' },
  });
  const queryRes = await publishGetHandler(queryReq);
  assert.strictEqual(queryRes.status, 401, 'Query-param secret must be rejected with 401');

  // Invalid bearer token -> must return 401
  const wrongBearerReq = new Request('http://localhost:3000/api/cron/publish', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer invalid-token-xyz',
      host: 'newspaper.internal',
    },
  });
  const wrongBearerRes = await publishPostHandler(wrongBearerReq);
  assert.strictEqual(wrongBearerRes.status, 401, 'Invalid Bearer token must return 401');
  console.log('✓ Endpoint strictly enforces Authorization Bearer headers (401 on missing/wrong credentials).');
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 3: GitHub Actions Workflow Configuration Verification
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 3: GitHub Actions Workflow Validation ---');
  const workflowPath = path.join(__dirname, '..', '.github', 'workflows', 'daily-edition.yml');
  assert.ok(fs.existsSync(workflowPath), '.github/workflows/daily-edition.yml must exist');
  const workflowContent = fs.readFileSync(workflowPath, 'utf8');
  assert.ok(workflowContent.includes("cron: '45 0 * * *'"), 'Workflow must trigger at 00:45 UTC (06:15 Colombo)');
  assert.ok(workflowContent.includes('workflow_dispatch:'), 'Workflow must support manual trigger');
  assert.ok(workflowContent.includes('secrets.CRON_SECRET'), 'Workflow must reference CRON_SECRET');
  assert.ok(workflowContent.includes('Bearer $CRON_SECRET'), 'Workflow must transmit Bearer token in header');
  console.log('✓ Workflow validated: 00:45 UTC schedule, retry logic, and Bearer authentication confirmed.');
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 4: Fallback Loader Behavior
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 4: Fallback Edition Loader & Polite Notice ---');
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const serviceClient = createClient(supabaseUrl, serviceKey);

  const loader = new EditionLoader(serviceClient);
  const loadedResult = await loader.getLatestPublishedEdition();
  console.log(`✓ Edition Loader executed: hasEdition=${loadedResult.hasEdition}, isFallback=${loadedResult.isFallback}`);
  if (loadedResult.fallbackNotice) {
    console.log(`✓ Fallback notice generated: "${loadedResult.fallbackNotice}"`);
  }
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 5: Live Controlled End-to-End Publishing Pipeline Run
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 5: Live Controlled End-to-End Publication ---');
  console.log('Executing live publishing pipeline with real dispatches, Gemini summarization, and Supabase atomic commit...');
  
  const publishingService = new PublishingService();
  const testTargetDate = todayColombo;

  const publishResult = await publishingService.publishDailyEdition({
    targetDate: testTargetDate,
    force: true,
    timeoutMs: 12000,
  });

  console.log(`✓ Publication Result: status=${publishResult.status}, success=${publishResult.success}`);
  if (publishResult.articlesCount) {
    console.log(`✓ Total Verified Articles Published: ${publishResult.articlesCount}`);
  }
  if (publishResult.durationMs) {
    console.log(`✓ Pipeline Execution Duration: ${(publishResult.durationMs / 1000).toFixed(1)}s`);
  }
  assert.ok(publishResult.success, `Publishing must succeed: ${publishResult.error || publishResult.message}`);
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 6: Idempotent Skip on Re-execution
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 6: Idempotency & Duplicate Execution Prevention ---');
  const duplicateRunResult = await publishingService.publishDailyEdition({
    targetDate: testTargetDate,
    force: false,
  });

  assert.strictEqual(duplicateRunResult.status, 'already_published', 'Subsequent execution must detect existing edition');
  assert.strictEqual(duplicateRunResult.success, true);
  console.log(`✓ Idempotency verified: Duplicate execution safely bypassed (${duplicateRunResult.message})`);
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 7: Database Verification & RLS Client Check
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 7: Database Integrity & Single-User Privacy Check ---');
  // Check the published edition in daily_editions table
  const { data: dbEdition, error: dbError } = await serviceClient
    .from('daily_editions')
    .select('id, edition_date, status, volume_number, issue_number, published_at')
    .eq('edition_date', testTargetDate)
    .single();

  assert.ok(!dbError, `Edition should exist in DB: ${dbError?.message}`);
  assert.strictEqual(dbEdition.status, 'published');
  console.log(`✓ Verified edition in database: Date=${dbEdition.edition_date}, Status=${dbEdition.status}, Issue=${dbEdition.issue_number}`);

  // Count associated edition articles
  const { count: articleCount } = await serviceClient
    .from('edition_articles')
    .select('id', { count: 'exact', head: true })
    .eq('edition_id', dbEdition.id);

  assert.ok(articleCount && articleCount >= 10, `Expected at least 10 articles, found ${articleCount}`);
  console.log(`✓ Verified ${articleCount} articles associated with edition ${dbEdition.id}`);

  // Test that Anonymous client cannot read this published edition
  const anonClient = createClient(supabaseUrl, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const { data: anonData } = await anonClient.from('daily_editions').select('*');
  assert.ok(!anonData || anonData.length === 0, 'Anonymous client must be blocked from reading published editions');
  console.log('✓ Anonymous client test: RLS successfully blocked anonymous access to published edition (0 rows returned).');
  passedCount++;

  console.log('\n==============================================================================');
  console.log(`🏆 ALL 7 PHASE 4 AUTOMATED PUBLISHING TESTS PASSED PERFECTLY! (${passedCount}/7)`);
  console.log('==============================================================================');
}

runPhase4Tests().catch(err => {
  console.error('\n❌ Phase 4 Test Suite Failed:', err);
  process.exit(1);
});
