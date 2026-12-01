import assert from 'assert';
import fs from 'fs';
import path from 'path';

// Load .env.local
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
envContent.split('\n').forEach(line => {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith('#')) {
    const idx = trimmed.indexOf('=');
    if (idx > 0) {
      process.env[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim();
    }
  }
});

// Import the route handler GET
import { GET } from '../src/app/api/ingest/preview/route';

async function testApiSecurity() {
  console.log('🧪 Running API Security Verification...\n');

  const secret = process.env.CRON_SECRET || 'test_cron_secret_local';

  // 1. Test Query String secret attempt (MUST BE REJECTED with 401)
  console.log('Test 1: Request with query string ?secret=... (Should be 401 Unauthorized)');
  const queryReq = new Request(`http://localhost:3000/api/ingest/preview?secret=${secret}`, {
    method: 'GET',
    headers: { host: 'newspaper.production.domain' },
  });
  const queryRes = await GET(queryReq);
  assert.strictEqual(queryRes.status, 401, 'Query-string secret authentication must be rejected with 401');
  console.log('✓ Query-string secret was rejected with HTTP 401 Unauthorized.');

  // 2. Test Missing Authorization header (MUST BE REJECTED with 401)
  console.log('\nTest 2: Request without Authorization header (Should be 401 Unauthorized)');
  const unauthReq = new Request('http://localhost:3000/api/ingest/preview', {
    method: 'GET',
    headers: { host: 'newspaper.production.domain' },
  });
  const unauthRes = await GET(unauthReq);
  assert.strictEqual(unauthRes.status, 401, 'Request without Authorization header must be rejected with 401');
  console.log('✓ Request without header was rejected with HTTP 401 Unauthorized.');

  // 3. Test Invalid Bearer token (MUST BE REJECTED with 401)
  console.log('\nTest 3: Request with wrong Bearer token (Should be 401 Unauthorized)');
  const wrongTokenReq = new Request('http://localhost:3000/api/ingest/preview', {
    method: 'GET',
    headers: {
      Authorization: 'Bearer wrong-secret-token-xyz',
      host: 'newspaper.production.domain',
    },
  });
  const wrongTokenRes = await GET(wrongTokenReq);
  assert.strictEqual(wrongTokenRes.status, 401, 'Wrong token must be rejected with 401');
  console.log('✓ Wrong Bearer token was rejected with HTTP 401 Unauthorized.');

  // 4. Test Valid Authorization Bearer header (Should be 200 OK)
  console.log('\nTest 4: Request with valid Authorization: Bearer <CRON_SECRET>');
  const validReq = new Request('http://localhost:3000/api/ingest/preview?limit=1', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${secret}`,
      host: 'newspaper.production.domain',
    },
  });
  const validRes = await GET(validReq);
  assert.strictEqual(validRes.status, 200, 'Valid Bearer token must succeed with 200');
  const validBody = await validRes.json();
  assert.strictEqual(validBody.status, 'success');
  console.log('✓ Valid Bearer token successfully authenticated (HTTP 200 OK).');

  console.log('\n🏆 ALL API SECURITY TESTS PASSED!');
}

testApiSecurity().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
