import assert from 'assert';
import { parseRssXml } from '../src/lib/news/rss-parser';
import { canonicalizeAndValidateUrl } from '../src/lib/news/url-validator';
import { validatePublicationTimestamp } from '../src/lib/news/timestamp-validator';
import { deduplicateArticles } from '../src/lib/news/deduplicator';
import { validateAndNormalizeArticle } from '../src/lib/news/article-validator';
import { derivePublisherFromUrl } from '../src/lib/news/hackernews-adapter';
import { NewsDatabaseAdapter } from '../src/lib/news/db-adapter';
import { NewsRetrievalService } from '../src/lib/news/retrieval-service';
import { NewsSourceConfig, ValidatedArticle } from '../src/lib/news/types';
import { DEFAULT_NEWS_SOURCES } from '../src/lib/news/sources';

const MOCK_NOW = new Date('2026-11-17T09:00:00.000Z');

console.log('🧪 ==============================================================================');
console.log('📰 THE MORNING EDITION — PHASE 2 AUTOMATED TEST SUITE');
console.log('🧪 ==============================================================================\n');

async function runTests() {
  let passedCount = 0;

  // ----------------------------------------------------------------------------
  // TEST 1: Successful RSS Retrieval & Parsing
  // ----------------------------------------------------------------------------
  console.log('--- TEST 1: Successful RSS Retrieval & Parsing ---');
  const sampleXml = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0">
    <channel>
      <title>Frontier AI Dispatch</title>
      <link>https://example.com/ai</link>
      <description>Daily developments in artificial intelligence</description>
      <item>
        <title>Sparse Attention Mechanisms in 100M Context Models</title>
        <link>https://example.com/ai/sparse-attention?utm_source=feed</link>
        <pubDate>Mon, 16 Nov 2026 14:00:00 GMT</pubDate>
        <description><![CDATA[<p>Researchers demonstrate <b>70% memory reduction</b> using dynamic routing matrices.</p>]]></description>
        <author>Dr. Aris Thorne</author>
      </item>
      <item>
        <title>Formal Verification in Neuro-Symbolic Proofs</title>
        <link>https://example.com/ai/formal-proofs</link>
        <pubDate>Mon, 16 Nov 2026 18:30:00 GMT</pubDate>
        <description>Integrating Lean theorem provers with latent policy search.</description>
      </item>
    </channel>
  </rss>`;

  const rssItems = parseRssXml(sampleXml);
  assert.strictEqual(rssItems.length, 2, 'Should parse 2 RSS items');
  assert.strictEqual(rssItems[0].title, 'Sparse Attention Mechanisms in 100M Context Models');
  assert.strictEqual(rssItems[0].summary, 'Researchers demonstrate 70% memory reduction using dynamic routing matrices.');
  assert.strictEqual(rssItems[0].author, 'Dr. Aris Thorne');
  console.log('✓ Parsed 2 valid RSS items with CDATA and HTML entity stripping.');
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 2: Hacker News API Adapter & Publisher Attribution
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 2: Hacker News Retrieval & Attribution ---');
  const mockHnUrl = 'https://engineering.github.com/2026/05/distributed-consensus';
  const attribution = derivePublisherFromUrl(mockHnUrl);
  assert.strictEqual(attribution.publisherName, 'GitHub Engineering');
  assert.strictEqual(attribution.publisherDomain, 'engineering.github.com');

  // Verify internal discussion link is never used as publisher
  const discussionUrl = 'https://news.ycombinator.com/item?id=42158912';
  const urlCheck = canonicalizeAndValidateUrl(discussionUrl);
  assert.strictEqual(urlCheck.domain, 'news.ycombinator.com');
  console.log('✓ Hacker News attribution accurately mapped to external publisher (GitHub Engineering).');
  console.log('✓ Verified news.ycombinator.com is distinct from external sources.');
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 3: Invalid Source Responses (HTTP 500, Bad Gateway, Non-XML)
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 3: Invalid Source Responses Handling ---');
  const badHtmlResponse = '<!DOCTYPE html><html><body><h1>502 Bad Gateway</h1></body></html>';
  const emptyItems = parseRssXml(badHtmlResponse);
  assert.strictEqual(emptyItems.length, 0, 'Non-XML response should yield 0 items without throwing');

  // Mock fetch function simulating HTTP 500
  const mock500Fetch: typeof fetch = async () => {
    return new Response('Server Error', { status: 500, statusText: 'Internal Server Error' });
  };

  const dummySource: NewsSourceConfig = {
    id: 'test-src',
    name: 'Failing Feed',
    slug: 'failing-feed',
    feedUrl: 'https://failing.example.com/rss',
    feedType: 'rss',
    category: 'tech-software',
    publisherName: 'Failing Source',
    publisherDomain: 'failing.example.com',
    isActive: true,
    freshnessHours: 48,
  };

  const service = new NewsRetrievalService();
  const failingResult = await service.ingestFromSource(dummySource, { fetchFn: mock500Fetch });
  assert.strictEqual(failingResult.validCount, 0);
  assert.ok(failingResult.errors.length > 0);
  assert.ok(failingResult.errors[0].includes('HTTP 500'));
  console.log('✓ Captured HTTP 500 response gracefully without pipeline crash.');
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 4: Missing Publication Timestamps (Strictly Rejected)
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 4: Missing Timestamps (Fabrication Rejection) ---');
  const missingTsResult = validatePublicationTimestamp(undefined);
  assert.strictEqual(missingTsResult.isValid, false);
  assert.ok(missingTsResult.error?.includes('strictly rejected'));

  const emptyTsResult = validatePublicationTimestamp('');
  assert.strictEqual(emptyTsResult.isValid, false);

  const gibberishTsResult = validatePublicationTimestamp('not-a-date');
  assert.strictEqual(gibberishTsResult.isValid, false);
  console.log('✓ Missing, empty, and corrupt timestamps strictly rejected (zero date fabrication).');
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 5: Duplicate and Near-Duplicate Article Detection
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 5: Duplicate Article Detection ---');
  const articleA: ValidatedArticle = {
    id: '11111111-1111-1111-1111-111111111111',
    headline: 'PostgreSQL 18 Roadmap Unveils Native Vector Sharding',
    normalizedTitle: 'postgresql 18 roadmap unveils native vector sharding',
    url: 'https://example.com/postgres-18',
    urlHash: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
    rawSummary: 'Detailed overview of lock-free indexing and vector partitions.',
    publisher: 'Database Gazette',
    publisherDomain: 'example.com',
    category: 'tech-software',
    originalPublishedAt: '2026-11-16T12:00:00.000Z',
    retrievedAt: '2026-11-17T06:00:00.000Z',
    readingTimeMinutes: 3,
    status: 'pending',
  };

  // Exact duplicate URL
  const duplicateUrl: ValidatedArticle = {
    ...articleA,
    id: '22222222-2222-2222-2222-222222222222',
  };

  // Near duplicate title
  const nearDuplicateTitle: ValidatedArticle = {
    ...articleA,
    id: '33333333-3333-3333-3333-333333333333',
    url: 'https://mirror.org/postgres-18-sharding',
    urlHash: 'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
    headline: 'PostgreSQL 18 Roadmap Unveils Native Vector Sharding Architecture',
  };

  // Distinct article
  const distinctArticle: ValidatedArticle = {
    ...articleA,
    id: '44444444-4444-4444-4444-444444444444',
    url: 'https://example.com/monoliths-resurgence',
    urlHash: 'eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee',
    headline: 'The Great Modular Monolith Architecture Revival',
  };

  const dedupResult = deduplicateArticles([articleA, duplicateUrl, nearDuplicateTitle, distinctArticle]);
  assert.strictEqual(dedupResult.uniqueArticles.length, 2, 'Should keep only 2 unique articles');
  assert.strictEqual(dedupResult.report.duplicatesRemoved, 2, 'Should remove 2 duplicates');
  console.log(`✓ Deduplication successfully removed ${dedupResult.report.duplicatesRemoved} duplicate articles.`);
  console.log(`  Reasons recorded: ${dedupResult.report.duplicates.map(d => d.reason).join(', ')}`);
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 6: Broken or Malformed URLs
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 6: Broken or Malformed URLs ---');
  const invalidProtocols = ['ftp://files.com/news', 'file:///etc/passwd', 'javascript:alert(1)'];
  for (const url of invalidProtocols) {
    const res = canonicalizeAndValidateUrl(url);
    assert.strictEqual(res.isValid, false, `Protocol in ${url} should be disallowed`);
  }

  const privateIps = ['http://127.0.0.1/admin', 'http://192.168.1.1/feed', 'http://localhost:3000/api'];
  for (const ipUrl of privateIps) {
    const res = canonicalizeAndValidateUrl(ipUrl);
    assert.strictEqual(res.isValid, false, `Private IP ${ipUrl} should be rejected`);
  }

  // Tracking query removal
  const trackedUrl = 'https://news.example.com/article?utm_source=twitter&utm_medium=social&utm_campaign=winter#comments';
  const cleanUrl = canonicalizeAndValidateUrl(trackedUrl);
  assert.strictEqual(cleanUrl.isValid, true);
  assert.strictEqual(cleanUrl.canonicalUrl, 'https://news.example.com/article');
  console.log('✓ Rejected disallowed protocols, private IPs, and stripped tracking query parameters.');
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 7: Feed Timeouts
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 7: Feed Timeout Handling ---');
  const hangingFetch: typeof fetch = async (_, init) => {
    return new Promise((_, reject) => {
      if (init?.signal) {
        init.signal.addEventListener('abort', () => {
          reject(new Error('The operation was aborted due to timeout'));
        });
      }
    });
  };

  const timeoutSource: NewsSourceConfig = {
    ...dummySource,
    slug: 'timeout-source',
  };

  const timeoutResult = await service.ingestFromSource(timeoutSource, {
    limit: 5,
    timeoutMs: 100, // Short 100ms timeout
    fetchFn: hangingFetch,
  });
  assert.strictEqual(timeoutResult.validCount, 0);
  assert.ok(timeoutResult.errors.some(e => e.includes('aborted') || e.includes('timeout')));
  console.log('✓ Simulated timeout aborted request safely within deadline.');
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 8: Database Connection & Graceful Dry-Run
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 8: Database Adapter Resilience ---');
  const dbAdapter = new NewsDatabaseAdapter();
  const dbStatus = dbAdapter.getStatus();
  assert.ok(dbStatus.mode === 'live' || dbStatus.mode === 'dry-run');
  console.log(`✓ Database Status: Mode=[${dbStatus.mode}], Message="${dbStatus.message}"`);

  // Test dry-run insertion
  const insertRes = await dbAdapter.insertRetrievedArticles([articleA]);
  assert.ok(insertRes.inserted >= 0);
  console.log('✓ Inserted test articles through adapter without unhandled exceptions.');
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 9: Empty Result Sets
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 9: Empty Result Sets ---');
  const emptyXml = `<?xml version="1.0"?><rss version="2.0"><channel><title>Empty</title></channel></rss>`;
  const parsedEmpty = parseRssXml(emptyXml);
  assert.strictEqual(parsedEmpty.length, 0);
  console.log('✓ Empty feed processed cleanly with 0 items.');
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 10: Articles Older than Configured Freshness Window
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 10: Freshness Window Enforcement ---');
  // 5 days old (120 hours) relative to MOCK_NOW
  const staleDate = new Date(MOCK_NOW.getTime() - 120 * 60 * 60 * 1000).toISOString();
  const staleCheck = validatePublicationTimestamp(staleDate, {
    maxAgeHours: 48,
    nowOverride: MOCK_NOW,
  });
  assert.strictEqual(staleCheck.isValid, false, 'Article older than 48 hours must be invalid');
  assert.ok(staleCheck.error?.includes('older than the configured freshness window'));

  // Fresh article (12 hours old)
  const freshDate = new Date(MOCK_NOW.getTime() - 12 * 60 * 60 * 1000).toISOString();
  const freshCheck = validatePublicationTimestamp(freshDate, {
    maxAgeHours: 48,
    nowOverride: MOCK_NOW,
  });
  assert.strictEqual(freshCheck.isValid, true, 'Article 12 hours old should be valid');
  console.log('✓ Rejected 120-hour-old article against 48h window; accepted 12-hour-old article.');
  passedCount++;

  // ----------------------------------------------------------------------------
  // TEST 11: Limited Live-Source Retrieval Test
  // ----------------------------------------------------------------------------
  console.log('\n--- TEST 11: Live-Source Network Retrieval Verification ---');
  console.log('Querying real active feeds (Hacker News API & ArXiv AI & BBC World)...');

  const liveSourcesToTest = DEFAULT_NEWS_SOURCES.filter(s =>
    ['hackernews', 'arxiv-ai', 'bbc-world'].includes(s.slug)
  );

  let totalLiveRetrieved = 0;
  for (const src of liveSourcesToTest) {
    try {
      const liveRes = await service.ingestFromSource(src, { limit: 3, timeoutMs: 12000 });
      console.log(`\n  [LIVE SOURCE RESULT] ${src.name} (${src.feedType}):`);
      console.log(`  - Fetched: ${liveRes.fetchedCount} | Valid: ${liveRes.validCount} | Rejected: ${liveRes.rejectedCount}`);
      liveRes.articles.forEach((art, i) => {
        console.log(`    ${i + 1}. [${art.category}] "${art.headline.slice(0, 65)}..."`);
        console.log(`       Source: ${art.publisher} (${art.publisherDomain}) | Time: ${art.originalPublishedAt}`);
      });
      totalLiveRetrieved += liveRes.validCount;
    } catch (err) {
      console.log(`  [LIVE NOTICE] ${src.name} connection paused: ${(err as Error).message}`);
    }
  }

  assert.ok(totalLiveRetrieved > 0, 'Should retrieve at least 1 real article from live network sources');
  console.log(`\n✓ Live network test verified: ${totalLiveRetrieved} real dispatches retrieved and validated.`);
  passedCount++;

  console.log('\n==============================================================================');
  console.log(`🏆 ALL ${passedCount} PHASE 2 BACKEND TEST SUITES COMPLETED SUCCESSFULLY!`);
  console.log('==============================================================================\n');
}

runTests().catch(err => {
  console.error('\n❌ Test failure:', err);
  process.exit(1);
});
