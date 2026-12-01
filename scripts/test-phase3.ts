import { randomUUID } from 'crypto';
import assert from 'assert';
import { auditSummaryGrounding } from '../src/lib/editorial/grounding-checker';
import { GeminiEditorialClient } from '../src/lib/editorial/gemini-client';
import { selectBalancedEditorialEdition } from '../src/lib/editorial/ranking-selector';
import { EditorialEngine } from '../src/lib/editorial/editorial-pipeline';
import { generateDailyEducationalFeature } from '../src/lib/editorial/educational-generator';
import { EditorialArticleSchema, EducationalFeatureSchema } from '../src/lib/editorial/types';
import { ValidatedArticle } from '../src/lib/news/types';
import { NewsDatabaseAdapter } from '../src/lib/news/db-adapter';

console.log('🧪 ==============================================================================');
console.log('📰 THE MORNING EDITION — PHASE 3 EDITORIAL ENGINE & SECURITY TEST SUITE');
console.log('🧪 ==============================================================================\n');

function createSampleArticle(overrides: Partial<ValidatedArticle> = {}): ValidatedArticle {
  return {
    id: randomUUID(),
    headline: 'Sparse Mixture of Attention Reduces Memory Overhead by 70 Percent',
    normalizedTitle: 'sparse mixture of attention reduces memory overhead by 70 percent',
    url: 'https://arxiv.org/abs/2611.12345',
    urlHash: 'a'.repeat(64),
    rawSummary: 'Researchers introduce sparse dynamic routing matrices that cut Key-Value cache memory overhead by 70% in million-token transformer models.',
    publisher: 'ArXiv Preprints',
    publisherDomain: 'arxiv.org',
    category: 'ai-ml',
    originalPublishedAt: '2026-11-16T18:00:00.000Z',
    retrievedAt: '2026-11-17T06:00:00.000Z',
    readingTimeMinutes: 3,
    status: 'pending',
    ...overrides,
  };
}

async function runPhase3Tests() {
  let passedCount = 0;

  // ----------------------------------------------------------------------------
  // TEST 1: Privacy & Endpoint Access Restrictions (Step 1 Verification)
  // ----------------------------------------------------------------------------
  console.log('--- TEST 1: Privacy & Endpoint Security Restrictions ---');
  // Check migration file 002 exists and contains drop policies
  const fs = require('fs');
  const path = require('path');
  const migrationPath = path.join(__dirname, '..', 'supabase', 'migrations', '002_security_hardening.sql');
  assert.ok(fs.existsSync(migrationPath), 'Migration 002_security_hardening.sql must exist');
  const migrationContent = fs.readFileSync(migrationPath, 'utf8');
  assert.ok(migrationContent.includes('DROP POLICY IF EXISTS "Public can view published editions"'));
  assert.ok(migrationContent.includes('TO authenticated'));
  assert.ok(!migrationContent.includes('TO anon'));
  console.log('✓ Verified Supabase RLS migration 002 revokes anonymous access and restricts to authenticated user.');
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 2: Valid Grounded Summaries
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 2: Valid Grounded Summaries ---');
  const sourceText = 'Engineers at ArXiv demonstrated that dynamic sparsity reduces KV-cache memory by 70% during inference across 100M tokens. By actively pruning inactive historical tokens and computing routing matrices on chip, edge hardware can now execute long-horizon context windows with fractional memory bandwidth and minimal latency penalty.';
  const truthfulSummary = 'Researchers have developed a dynamic sparsity approach that compresses transformer memory overhead by 70% during inference operations across long context windows.';
  const validAudit = auditSummaryGrounding(sourceText, truthfulSummary);
  assert.strictEqual(validAudit.isGrounded, true);
  assert.strictEqual(validAudit.unsupportedClaims.length, 0);
  console.log('✓ Truthful summary verified: Grounding score = ' + validAudit.score);
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 3: Unsupported-Claim Detection & Hallucination Rejection
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 3: Unsupported Claim & Hallucination Detection ---');
  // Summary hallucinates a 95% figure and $50 billion investment not in source
  const hallucinatedSummary = 'Researchers achieved a 95% latency reduction backed by a $50B funding round from European venture syndicates.';
  const hallucinationAudit = auditSummaryGrounding(sourceText, hallucinatedSummary);
  assert.strictEqual(hallucinationAudit.isGrounded, false);
  assert.ok(hallucinationAudit.unsupportedClaims.length >= 1);
  console.log('✓ Hallucination caught: Identified unsupported assertions:');
  hallucinationAudit.unsupportedClaims.forEach(c => console.log('    - ' + c));
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 4: Missing or Insufficient Source Content Handling
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 4: Insufficient Source Content Handling ---');
  const stubSource = 'Brief title.';
  const stubAudit = auditSummaryGrounding(stubSource, 'A lengthy synthetic summary trying to elaborate.');
  assert.strictEqual(stubAudit.isGrounded, false);
  assert.strictEqual(stubAudit.reason, 'insufficient_source');
  console.log('✓ Insufficient source (< 30 words) flagged and prevented from synthetic elaboration.');
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 5: Zod Schema Validation & Invalid Structured Responses
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 5: Structured Schema Validation ---');
  const validEditorialJson = {
    articleId: randomUUID(),
    originalHeadline: 'Original Headline',
    editorialHeadline: 'Mathematical Proofs Synthesized via Automated Reasoning',
    kicker: 'FRONTIER MATHEMATICS',
    summary: 'Researchers across leading academic institutions and AI research laboratories have confirmed that autonomous mathematical theorem-provers, powered by neuro-symbolic reasoning scaffolds, successfully synthesized a rigorous proof for a topological conjecture.',
    whyItMatters: 'Transitions automated artificial intelligence from statistical approximation to mathematically verifiable logical deduction.',
    category: 'ai-ml',
    publisher: 'Quanta Magazine',
    publisherDomain: 'quantamagazine.org',
    sourceUrl: 'https://quantamagazine.org/proofs',
    originalPublishedAt: '2026-11-16T22:00:00.000Z',
    readingTimeMinutes: 4,
    groundingStatus: 'verified',
    groundingScore: 1.0,
    unsupportedClaims: [],
  };

  const schemaCheck = EditorialArticleSchema.safeParse(validEditorialJson);
  if (!schemaCheck.success) {
    console.log('Schema error details:', JSON.stringify(schemaCheck.error, null, 2));
  }
  assert.strictEqual(schemaCheck.success, true);

  // Invalid schema: missing whyItMatters & invalid URL
  const invalidJson = { ...validEditorialJson, whyItMatters: '', sourceUrl: 'not-a-url' };
  const invalidCheck = EditorialArticleSchema.safeParse(invalidJson);
  assert.strictEqual(invalidCheck.success, false);
  console.log('✓ Zod strictly validated compliant output and rejected malformed schemas.');
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 6: Gemini API Failure & Fallback Resilience
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 6: Gemini Client Fallback & Safe Dry-Run Mode ---');
  // Client with unconfigured mock key
  const fallbackClient = new GeminiEditorialClient({ apiKey: 'mock-key', model: 'gemini-2.5-flash' });
  assert.strictEqual(fallbackClient.isLive, false);
  assert.strictEqual(fallbackClient.getModelName(), 'gemini-2.5-flash');

  const engine = new EditorialEngine({ geminiClient: fallbackClient });
  const sampleArt = createSampleArticle();
  const processed = await engine.processArticle(sampleArt);
  assert.strictEqual(processed.articleId, sampleArt.id);
  assert.strictEqual(processed.publisher, sampleArt.publisher);
  assert.ok(processed.summary.length > 20);
  console.log('✓ Fallback executed cleanly when Gemini credentials are unconfigured.');
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 7: Balanced Category Selection & Ranking
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 7: Balanced Category Selection & Editorial Ranking ---');
  const candidatePool: ValidatedArticle[] = [
    createSampleArticle({ category: 'ai-ml', headline: 'AI Lead Story Candidate', imageUrl: 'https://example.com/img.jpg' }),
    createSampleArticle({ category: 'ai-ml', headline: 'AI Story 1' }),
    createSampleArticle({ category: 'ai-ml', headline: 'AI Story 2' }),
    createSampleArticle({ category: 'tech-software', headline: 'Tech Story 1' }),
    createSampleArticle({ category: 'tech-software', headline: 'Tech Story 2' }),
    createSampleArticle({ category: 'world-news', headline: 'World Treaty Signed' }),
    createSampleArticle({ category: 'good-news', headline: 'Conservation Milestone Reached' }),
  ];

  const balanced = selectBalancedEditorialEdition(candidatePool);
  assert.ok(balanced.leadCandidate, 'Lead story must be selected');
  assert.strictEqual(balanced.leadCandidate.headline, 'AI Lead Story Candidate');
  assert.ok(balanced.aiMlCandidates.length >= 1);
  assert.ok(balanced.techCandidates.length >= 1);
  assert.ok(balanced.worldCandidates.length >= 1);
  assert.ok(balanced.goodNewsCandidates.length >= 1);
  console.log(`✓ Balanced selection: Lead=[${balanced.leadCandidate.category}], AI=${balanced.aiMlCandidates.length}, Tech=${balanced.techCandidates.length}, World=${balanced.worldCandidates.length}, Good=${balanced.goodNewsCandidates.length}`);
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 8: Daily Educational Feature Generation
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 8: Daily Educational Feature Synthesis ---');
  const eduFeature = await generateDailyEducationalFeature(fallbackClient, '2026-11-17');
  const eduParsed = EducationalFeatureSchema.safeParse(eduFeature);
  assert.strictEqual(eduParsed.success, true);
  assert.strictEqual(eduFeature.isEducationalOnly, true);
  assert.ok(eduFeature.educationalTakeaways.length >= 3);
  assert.ok(eduFeature.practicalExample.length > 10);
  console.log(`✓ Educational feature generated: "${eduFeature.headline}" (Topic: ${eduFeature.topic})`);
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 9: Empty News Results Guard
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 9: Empty News Results Guard ---');
  assert.throws(() => {
    selectBalancedEditorialEdition([]);
  }, /empty candidate pool/);
  console.log('✓ Attempting to synthesize edition from empty pool throws explicit guarded error.');
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 10: Database Dry-Run Audit Logging & Staged Draft Status
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 10: Database Dry-Run & Staged Draft Status ---');
  const dbAdapter = new NewsDatabaseAdapter();
  const fullEngine = new EditorialEngine({ geminiClient: fallbackClient, dbAdapter });
  const draftEdition = await fullEngine.compileDraftEdition(candidatePool, { editionDate: '2026-11-17' });

  assert.strictEqual(draftEdition.status, 'draft', 'Generated editions must remain in draft status (never auto-published)');
  assert.strictEqual(draftEdition.editionTime, '07:00 Asia/Colombo');
  assert.ok(draftEdition.leadStory);
  assert.ok(draftEdition.educationalFeature);
  assert.strictEqual(draftEdition.metrics.groundingAuditedCount, draftEdition.metrics.totalSelected);
  console.log(`✓ Draft edition compiled and staged in draft status: Total articles = ${draftEdition.metrics.totalSelected}`);
  passedCount++;

  console.log('\n==============================================================================');
  console.log(`🏆 ALL ${passedCount} PHASE 3 EDITORIAL & SECURITY TEST SUITES PASSED!`);
  console.log('==============================================================================\n');
}

runPhase3Tests().catch(err => {
  console.error('\n❌ Phase 3 test failure:', err);
  process.exit(1);
});
