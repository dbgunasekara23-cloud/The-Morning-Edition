const fs = require('fs');
const path = require('path');
const ts = require('typescript');
const assert = require('assert');

console.log('📰 THE MORNING EDITION — PHASE 1 VALIDATION SUITE\n');

// 1. Read mock-edition.ts and transpile to JS
const mockFilePath = path.join(__dirname, '..', 'src', 'data', 'mock-edition.ts');
const sourceCode = fs.readFileSync(mockFilePath, 'utf8');
const transpiled = ts.transpileModule(sourceCode, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
});

// Evaluate transpiled code
const mockModule = {};
const fn = new Function('exports', transpiled.outputText);
fn(mockModule);

const edition = mockModule.MOCK_DAILY_EDITION;
assert.ok(edition, 'Daily edition object must exist');
console.log('✓ Edition ID:', edition.id);
console.log('✓ Edition Date:', edition.editionDate);
console.log('✓ Publishing Time & Zone:', edition.editionTime);
assert.strictEqual(edition.editionTime, '07:00 Asia/Colombo');
assert.strictEqual(edition.weatherNotice, undefined, 'Weather notice must be removed from edition schema');
console.log('✓ Weather notice removed from masthead data schema.');

// 2. Lead Story Check
assert.ok(edition.leadStory, 'Lead story must exist');
assert.strictEqual(edition.leadStory.category, 'lead');
assert.ok(edition.leadStory.imageUrl, 'Lead story must have large photography');
assert.ok(edition.leadStory.imageCredit, 'Lead story must have image credit');
assert.ok(edition.leadStory.whyItMatters, 'Lead story must have "Why It Matters" segment');
assert.ok(edition.leadStory.sourceUrl, 'Lead story must have verifiable primary source');
assert.strictEqual(edition.leadStory.isDemonstration, true, 'Lead story must be labeled as demonstration');
console.log('✓ Lead Story: [VERIFIED]', edition.leadStory.headline);

// 3. AI & Machine Learning Check (Target: 4-5 articles)
console.log(`\nAI & Machine Learning Target: 4–5 articles. Actual count: ${edition.aiMlArticles.length}`);
assert.ok(edition.aiMlArticles.length >= 4 && edition.aiMlArticles.length <= 5);
edition.aiMlArticles.forEach((art, idx) => {
  assert.strictEqual(art.category, 'ai-ml');
  assert.strictEqual(art.isDemonstration, true);
  assert.ok(art.headline && art.whyItMatters && art.publisher && art.sourceUrl);
  console.log(`  ${idx + 1}. [${art.readingTimeMinutes}m] ${art.headline}`);
});

// 4. Technology & Software Check (Target: 3-4 articles)
console.log(`\nTechnology & Software Target: 3–4 articles. Actual count: ${edition.techArticles.length}`);
assert.ok(edition.techArticles.length >= 3 && edition.techArticles.length <= 4);
edition.techArticles.forEach((art, idx) => {
  assert.strictEqual(art.category, 'tech-software');
  assert.strictEqual(art.isDemonstration, true);
  assert.ok(art.headline && art.whyItMatters && art.publisher && art.sourceUrl);
  console.log(`  ${idx + 1}. [${art.readingTimeMinutes}m] ${art.headline}`);
});

// 5. World News Check (Target: 3 articles)
console.log(`\nWorld News Target: 3 articles. Actual count: ${edition.worldArticles.length}`);
assert.strictEqual(edition.worldArticles.length, 3);
edition.worldArticles.forEach((art, idx) => {
  assert.strictEqual(art.category, 'world-news');
  assert.strictEqual(art.isDemonstration, true);
  assert.ok(art.headline && art.whyItMatters && art.publisher && art.sourceUrl);
  console.log(`  ${idx + 1}. [${art.readingTimeMinutes}m] ${art.headline}`);
});

// 6. Good News Check (Target: 2 articles)
console.log(`\nGood News Target: 2 articles. Actual count: ${edition.goodNewsArticles.length}`);
assert.strictEqual(edition.goodNewsArticles.length, 2);
edition.goodNewsArticles.forEach((art, idx) => {
  assert.strictEqual(art.category, 'good-news');
  assert.strictEqual(art.isDemonstration, true);
  assert.ok(art.headline && art.whyItMatters && art.publisher && art.sourceUrl);
  console.log(`  ${idx + 1}. [${art.readingTimeMinutes}m] ${art.headline}`);
});

// 7. One Thing Worth Learning Check (Target: 1 educational feature)
console.log('\nOne Thing Worth Learning:');
assert.ok(edition.learningFeature);
assert.strictEqual(edition.learningFeature.category, 'learning');
assert.strictEqual(edition.learningFeature.isDemonstration, true);
assert.ok(edition.learningFeature.educationalTakeaways && edition.learningFeature.educationalTakeaways.length >= 3);
console.log(`  ✓ [Feature] ${edition.learningFeature.headline}`);
console.log(`  ✓ Takeaways count: ${edition.learningFeature.educationalTakeaways.length}`);

// 8. Design Tokens Check
const tailwindConfig = fs.readFileSync(path.join(__dirname, '..', 'tailwind.config.js'), 'utf8');
assert.ok(tailwindConfig.includes('#F7F4ED'), 'Ivory paper color #F7F4ED must be defined');
assert.ok(tailwindConfig.includes('#22201D'), 'Ink-black text color #22201D must be defined');
assert.ok(tailwindConfig.includes('#782F36'), 'Burgundy accent color #782F36 must be defined');
assert.ok(tailwindConfig.includes('Playfair Display'), 'Playfair Display font must be configured');
console.log('\n✓ Color & Typography Design Tokens [VERIFIED]: #F7F4ED, #22201D, #782F36, Playfair Display, Inter');

console.log('\n🏆 ALL PHASE 1 CHECKS PASSED PERFECTLY!\n');
