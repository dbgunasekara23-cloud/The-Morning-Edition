import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// Load .env.local
const envPath = path.join(process.cwd(), '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env: Record<string, string> = {};
envContent.split('\n').forEach(line => {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith('#')) {
    const idx = trimmed.indexOf('=');
    if (idx > 0) {
      env[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim();
    }
  }
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error('Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey);

async function runDiagnosis() {
  console.log('====================================================');
  console.log(' STEP 2 — VERIFY LIVE SUPABASE IMAGE DATA');
  console.log('====================================================\n');

  // 1. Retrieved Articles Count
  const { count: totalRetrieved, error: countErr } = await supabase
    .from('retrieved_articles')
    .select('*', { count: 'exact', head: true });

  if (countErr) {
    console.error('Error counting retrieved_articles:', countErr.message);
    return;
  }
  console.log(`Total retrieved articles in database: ${totalRetrieved}`);

  // 2. Retrieved Articles with Image URLs
  const { data: articlesWithImages, error: imgErr } = await supabase
    .from('retrieved_articles')
    .select('id, headline, publisher, publisher_domain, image_url, image_credit, original_published_at')
    .not('image_url', 'is', null)
    .neq('image_url', '');

  if (imgErr) {
    console.error('Error fetching articles with images:', imgErr.message);
    return;
  }

  const countWithImages = articlesWithImages?.length || 0;
  console.log(`Retrieved articles with non-empty image_url: ${countWithImages} (${((countWithImages / (totalRetrieved || 1)) * 100).toFixed(1)}%)`);

  // Breakdown by publisher
  const { data: allArticles, error: allErr } = await supabase
    .from('retrieved_articles')
    .select('publisher, image_url');

  if (!allErr && allArticles) {
    const publisherStats: Record<string, { total: number; withImage: number }> = {};
    for (const a of allArticles) {
      const pub = a.publisher || 'Unknown';
      if (!publisherStats[pub]) publisherStats[pub] = { total: 0, withImage: 0 };
      publisherStats[pub].total++;
      if (a.image_url && a.image_url.trim() !== '') {
        publisherStats[pub].withImage++;
      }
    }
    console.log('\n--- Breakdown by Publisher ---');
    for (const [pub, stats] of Object.entries(publisherStats)) {
      console.log(`- ${pub}: ${stats.withImage}/${stats.total} with images (${((stats.withImage / stats.total) * 100).toFixed(1)}%)`);
    }
  }

  // 3. Published Edition Articles
  const { data: editions, error: edErr } = await supabase
    .from('daily_editions')
    .select('id, edition_date, status')
    .order('edition_date', { ascending: false });

  console.log(`\n--- Daily Editions (${editions?.length || 0} found) ---`);
  if (editions) {
    for (const ed of editions) {
      console.log(`- Edition ${ed.edition_date} (${ed.status}): ID ${ed.id}`);
    }
  }

  // Check edition_articles
  const { data: editionArticles, error: eaErr } = await supabase
    .from('edition_articles')
    .select(`
      id,
      edition_id,
      section,
      position,
      retrieved_articles (
        id,
        headline,
        publisher,
        image_url,
        image_credit
      )
    `);

  if (!eaErr && editionArticles) {
    console.log(`\nTotal published edition article associations: ${editionArticles.length}`);
    let publishedWithImages = 0;
    for (const ea of editionArticles) {
      const ra = ea.retrieved_articles as any;
      if (ra?.image_url && ra.image_url.trim() !== '') {
        publishedWithImages++;
        console.log(`  [HAS IMAGE] Section: ${ea.section}, Pub: ${ra.publisher}`);
        console.log(`              URL: ${ra.image_url.slice(0, 80)}...`);
      }
    }
    console.log(`Published articles with image_url: ${publishedWithImages} of ${editionArticles.length}`);
  }

  // 4. Test Accessibility of sample image URLs
  if (articlesWithImages && articlesWithImages.length > 0) {
    console.log('\n--- Accessibility Check of Sample Image URLs ---');
    const sample = articlesWithImages.slice(0, 5);
    for (const item of sample) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        const resp = await fetch(item.image_url!, {
          method: 'HEAD',
          signal: controller.signal,
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
        });
        clearTimeout(timeout);
        console.log(`- HTTP ${resp.status} for ${item.publisher}: ${item.image_url!.slice(0, 70)}...`);
      } catch (err: any) {
        console.log(`- FAILED (${err.message}) for ${item.publisher}: ${item.image_url!.slice(0, 70)}...`);
      }
    }
  } else {
    console.log('\n--- No images found in retrieved_articles to test accessibility ---');
  }

  console.log('\n====================================================');
}

runDiagnosis().catch(err => {
  console.error('Fatal diagnosis error:', err);
  process.exit(1);
});
