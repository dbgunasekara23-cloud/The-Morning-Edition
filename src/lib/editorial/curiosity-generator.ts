import { DailyCuriosity, DailyCuriositySchema } from './types';
import { GeminiEditorialClient } from './gemini-client';
import { auditSummaryGrounding } from './grounding-checker';

interface CuratedFactSeed {
  headline: string;
  explanation: string;
  topic: string;
  sourceUrl: string;
}

export interface RecentCuriosityRef {
  headline?: string;
  topic?: string;
  sourceUrl?: string;
  editionDate?: string;
}

export interface CuriosityGenerationOptions {
  recentCuriosities?: RecentCuriosityRef[];
  verifySourceLive?: boolean;
}

/**
 * Interleaved, source-verified Daily Curiosity catalog spanning 10 broad, non-tech subjects.
 * Every entry is pre-audited against its authoritative source and written in warm,
 * conversational English (35–65 words, ~15–25 seconds reading time).
 * Ordering interleaves topics so consecutive Asia/Colombo dates rotate subjects cleanly.
 */
export const VERIFIED_CURIOSITY_CATALOG: CuratedFactSeed[] = [
  // Cycle 1 across all 10 subjects
  {
    topic: 'Animals & Wildlife',
    headline: 'Sea Otters Hold Hands While They Sleep',
    explanation:
      'Picture two sleepy sea otters drifting side by side on ocean waves with their paws intertwined. Sea otters hold hands while resting so currents will not separate them overnight. They also wrap themselves in giant kelp like a natural anchor until morning.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Sea_otter',
  },
  {
    topic: 'Space & Astronomy',
    headline: 'On Venus, a Single Day Lasts Longer Than a Year',
    explanation:
      'If you lived on Venus, you would celebrate a new year before finishing a single day. Venus spins backward very slowly, taking 243 Earth days to turn once on its axis while orbiting the Sun in only 225 Earth days.',
    sourceUrl: 'https://science.nasa.gov/venus/facts/',
  },
  {
    topic: 'Food',
    headline: 'Every Real Vanilla Bean Depends on a Brief Single-Day Bloom',
    explanation:
      'Your favorite scoop of vanilla ice cream comes from one of the world’s fussiest flowers. Real vanilla grows from a climbing orchid whose blossoms open for only one day. Outside its native Mexican bees, workers must pollinate each flower by hand before it wilts.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Vanilla',
  },
  {
    topic: 'Language',
    headline: 'The Modern Hawaiian Alphabet Uses Only Thirteen Letters',
    explanation:
      'Imagine writing an entire language using roughly half the English alphabet. Modern Hawaiian uses just thirteen characters: five vowels, seven consonants, and a gentle glottal stop called the ʻokina. With so few letters, its flowing vowel combinations create deeply expressive poetry and song.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Hawaiian_alphabet',
  },
  {
    topic: 'Nature',
    headline: 'Australia’s Great Barrier Reef Is Visible From Space',
    explanation:
      'Built bit by bit by tiny coral animals, Australia’s Great Barrier Reef is the largest living structure on Earth. Stretching over 2,300 kilometers along the coast, it connects more than 2,900 individual reefs and 900 islands—large enough for astronauts to see from orbit.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Great_Barrier_Reef',
  },
  {
    topic: 'Human History',
    headline: 'Ancient Roman Concrete Harbors Grew Stronger in Seawater',
    explanation:
      'While modern concrete seawalls often crumble after a few decades, ancient Roman piers have stood against Mediterranean waves for two millennia. Roman builders mixed lime with volcanic ash, triggering a reaction with seawater that formed interlocking minerals and steadily hardened the harbor walls.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Roman_concrete',
  },
  {
    topic: 'Geography',
    headline: 'Mount Everest Isn’t Actually Earth’s Farthest Peak From Space',
    explanation:
      'Mount Everest rises highest above sea level, yet it is not the point on Earth closest to the stars. Because our spinning planet bulges slightly around its middle, Ecuador’s Mount Chimborazo near the Equator reaches farther from Earth’s center than Everest does.',
    sourceUrl: 'https://oceanservice.noaa.gov/facts/highestpoint.html',
  },
  {
    topic: 'Art & Culture',
    headline: 'The Japanese Art of Kintsugi Repairs Broken Pottery With Gold',
    explanation:
      'When a cherished teacup shatters, most people sweep up the pieces and toss them away. Traditional Japanese kintsugi does the opposite: artisans mend broken pottery using lacquer dusted with powdered gold, treating the cracks as a proud part of its story.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Kintsugi',
  },
  {
    topic: 'Everyday Science',
    headline: 'That Fresh Smell After Rain Has Its Own Word: Petrichor',
    explanation:
      'Almost everyone recognizes that crisp, earthy scent when rain falls on warm, dry ground. Australian researchers named it petrichor in 1964, from the Greek words for stone and mythical blood. Raindrops trap tiny air bubbles that lift natural plant oils into the breeze.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Petrichor',
  },
  {
    topic: 'Surprising Facts',
    headline: 'A Bolt of Lightning Is Five Times Hotter Than the Sun’s Surface',
    explanation:
      'For a split second during a thunderstorm, the air inside a lightning bolt heats up to around 50,000 degrees Fahrenheit. That is roughly five times hotter than the surface of the Sun. This sudden heat makes the air expand violently, creating thunder.',
    sourceUrl: 'https://www.weather.gov/safety/lightning-temperature',
  },

  // Cycle 2 across all 10 subjects
  {
    topic: 'Animals & Wildlife',
    headline: 'Octopuses Have Three Hearts and Blue Blood',
    explanation:
      'An octopus carries surprising biology beneath the waves: three separate hearts and bright blue blood. Two hearts pump blood across its gills, while the third circulates it through the body. Instead of iron, octopuses rely on copper to carry oxygen in cold water.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Octopus',
  },
  {
    topic: 'Space & Astronomy',
    headline: 'Saturn Has a Lower Average Density Than Water',
    explanation:
      'Despite being the second-largest planet in our solar system, Saturn is surprisingly light for its giant size. Made mostly of hydrogen and helium gas, it is the only planet with an average density lower than liquid water—meaning theoretically it could float.',
    sourceUrl: 'https://science.nasa.gov/saturn/facts/',
  },
  {
    topic: 'Food',
    headline: 'Natural Honey Can Stay Good for Centuries',
    explanation:
      'If you spot an old jar of pure honey at the back of a cupboard, chances are it is still good to eat. Bees remove excess water and add natural enzymes that keep honey slightly acidic, creating an environment where spoilage bacteria rarely survive.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Honey',
  },
  {
    topic: 'Language',
    headline: '“The Quick Brown Fox” Packs an Entire Alphabet Into Nine Words',
    explanation:
      'Typists have practiced with “The quick brown fox jumps over the lazy dog” for generations because it uses every letter of the English alphabet. Wordsmiths call a sentence like this a pangram, from Greek roots meaning “every letter.”',
    sourceUrl: 'https://en.wikipedia.org/wiki/Pangram',
  },
  {
    topic: 'Nature',
    headline: 'Bamboo Isn’t a Tree—It’s the World’s Tallest Grass',
    explanation:
      'Walk through a towering bamboo grove and it feels like a forest of wooden trunks, yet botanists place bamboo in the same family as lawn grass. Giant bamboo stalks can shoot up to 46 meters tall, making them the largest grasses on Earth.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Bamboo',
  },
  {
    topic: 'Human History',
    headline: 'An Unwashed Lab Dish Helped Discover Penicillin',
    explanation:
      'Sometimes an untidy desk changes medicine forever. In September 1928, Scottish scientist Alexander Fleming returned from holiday in London to find mold growing on a stray culture plate. Around that speck of Penicillium mold, bacteria had vanished—launching modern antibiotics.',
    sourceUrl: 'https://www.nobelprize.org/prizes/medicine/1945/fleming/biographical/',
  },
  {
    topic: 'Geography',
    headline: 'The Pacific Ocean Was Named After One Unusually Calm Crossing',
    explanation:
      'Although the Pacific Ocean stretches across nearly a third of Earth and spawns huge storms, its name literally means peaceful. In 1520, explorer Ferdinand Magellan sailed out of rough southern straits into calm waters and named it Mar Pacífico, the “peaceful sea.”',
    sourceUrl: 'https://oceanservice.noaa.gov/facts/pacific.html',
  },
  {
    topic: 'Art & Culture',
    headline: 'Mozart Composed His First Symphony at Eight Years Old',
    explanation:
      'While most eight-year-olds are still practicing basic scales, Wolfgang Amadeus Mozart was already writing music for full orchestras. During a quiet stay in London in 1764 while his father recovered from illness, young Mozart composed his Symphony No. 1 and saw it performed.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Symphony_No._1_(Mozart)',
  },
  {
    topic: 'Everyday Science',
    headline: 'Sometimes Hot Water Freezes Faster Than Cold Water',
    explanation:
      'It sounds backward, yet under certain conditions hot water can actually freeze faster than cold water. Known as the Mpemba effect, this puzzle gained fame in the 1960s when Tanzanian student Erasto Mpemba noticed warm ice-cream mix froze quicker than cool mix.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Mpemba_effect',
  },
  {
    topic: 'Surprising Facts',
    headline: 'Sharks Have Swum Earth’s Oceans Longer Than Trees Have Stood on Land',
    explanation:
      'Long before the first forests shaded our planet or dinosaurs walked the land, early sharks were gliding through ancient seas. Fossil scales show shark-like fishes appeared more than 400 million years ago—outlasting multiple mass extinctions with over 500 species still swimming today.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Shark',
  },
];

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function getDateSeedIndex(editionDate: string): number {
  if (/^\d{4}-\d{2}-\d{2}$/.test(editionDate)) {
    const parsedMs = Date.parse(`${editionDate}T00:00:00Z`);
    if (!Number.isNaN(parsedMs)) {
      return Math.floor(parsedMs / 86_400_000);
    }
  }
  return Array.from(editionDate).reduce((acc, char, index) => {
    return (acc * 31 + char.charCodeAt(0) * (index + 1)) >>> 0;
  }, 0);
}

/**
 * Selects a rotated, non-repeating verified curiosity candidate for the given Asia/Colombo date.
 */
function selectRotatedCandidates(
  editionDate: string,
  recentCuriosities: RecentCuriosityRef[] = []
): CuratedFactSeed[] {
  const total = VERIFIED_CURIOSITY_CATALOG.length;
  const startIdx = getDateSeedIndex(editionDate) % total;

  // Build ordered ring starting at today's deterministic slot
  const ordered: CuratedFactSeed[] = [];
  for (let offset = 0; offset < total; offset++) {
    ordered.push(VERIFIED_CURIOSITY_CATALOG[(startIdx + offset) % total]);
  }

  if (recentCuriosities.length === 0) {
    return ordered;
  }

  const recentHeadlines = new Set(
    recentCuriosities.map(r => (r.headline || '').trim().toLowerCase()).filter(Boolean)
  );
  const recentUrls = new Set(
    recentCuriosities.map(r => (r.sourceUrl || '').trim().toLowerCase()).filter(Boolean)
  );
  const lastTopic = (recentCuriosities[0]?.topic || '').trim().toLowerCase();

  // Partition into: (1) fresh fact + fresh topic, (2) fresh fact + any topic, (3) remainder
  const freshFactAndTopic: CuratedFactSeed[] = [];
  const freshFactAnyTopic: CuratedFactSeed[] = [];
  const fallbackRest: CuratedFactSeed[] = [];

  for (const item of ordered) {
    const isRepeatFact =
      recentHeadlines.has(item.headline.trim().toLowerCase()) ||
      recentUrls.has(item.sourceUrl.trim().toLowerCase());
    if (isRepeatFact) {
      fallbackRest.push(item);
      continue;
    }
    if (lastTopic && item.topic.trim().toLowerCase() === lastTopic) {
      freshFactAnyTopic.push(item);
    } else {
      freshFactAndTopic.push(item);
    }
  }

  return [...freshFactAndTopic, ...freshFactAnyTopic, ...fallbackRest];
}

/**
 * Returns a deterministic, source-verified curiosity fact for an Asia/Colombo edition date.
 * Rotates topics across consecutive days and avoids repeating recently published facts.
 */
export function getCuratedDailyCuriosity(
  editionDate?: string,
  options?: CuriosityGenerationOptions
): DailyCuriosity {
  const safeDate =
    editionDate && typeof editionDate === 'string'
      ? editionDate
      : new Date().toISOString().split('T')[0];

  const ordered = selectRotatedCandidates(safeDate, options?.recentCuriosities);
  const item = ordered[0];

  return {
    headline: item.headline,
    explanation: item.explanation,
    topic: item.topic,
    sourceUrl: item.sourceUrl,
    editionDate: safeDate,
  };
}

/**
 * Verifies that the primary source URL is reachable and retrieves a clean text excerpt
 * for grounding Gemini synthesis without inventing facts or citations.
 */
async function verifyAndFetchPrimarySource(
  sourceUrl: string
): Promise<{ reachable: boolean; excerpt: string }> {
  try {
    let fetchTarget = sourceUrl;
    let isWikiSummary = false;

    const wikiMatch = sourceUrl.match(/^https:\/\/en\.wikipedia\.org\/wiki\/(.+)$/);
    if (wikiMatch) {
      fetchTarget = `https://en.wikipedia.org/api/rest_v1/page/summary/${wikiMatch[1]}`;
      isWikiSummary = true;
    }

    const res = await fetch(fetchTarget, {
      headers: {
        'User-Agent': 'TheMorningEdition/1.0 (+https://themorningedition.example.com)',
        Accept: isWikiSummary ? 'application/json' : 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return { reachable: false, excerpt: '' };
    }

    const body = await res.text();
    if (isWikiSummary) {
      try {
        const parsed = JSON.parse(body);
        const extract = typeof parsed.extract === 'string' ? parsed.extract.trim() : '';
        return { reachable: extract.length > 0, excerpt: extract.slice(0, 1500) };
      } catch {
        return { reachable: false, excerpt: '' };
      }
    }

    const stripped = body
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    return { reachable: stripped.length > 100, excerpt: stripped.slice(0, 1500) };
  } catch {
    return { reachable: false, excerpt: '' };
  }
}

/**
 * Generates and verifies the Daily Curiosity for an edition using primary-source checks,
 * topic rotation, anti-repetition filtering, and light conversational Gemini synthesis.
 * Supports flexible parameter signatures: (client, date, opts) or (date, client, opts) or (date).
 */
export async function generateDailyCuriosity(
  arg1?: GeminiEditorialClient | string,
  arg2?: string | GeminiEditorialClient,
  arg3?: CuriosityGenerationOptions
): Promise<DailyCuriosity> {
  let geminiClient: GeminiEditorialClient | undefined;
  let editionDate: string;

  if (typeof arg1 === 'string') {
    editionDate = arg1;
    geminiClient = typeof arg2 === 'object' && arg2 !== null ? (arg2 as GeminiEditorialClient) : undefined;
  } else {
    geminiClient = arg1;
    editionDate = typeof arg2 === 'string' ? arg2 : new Date().toISOString().split('T')[0];
  }

  const recentCuriosities = arg3?.recentCuriosities || [];
  const verifySourceLive = arg3?.verifySourceLive ?? Boolean(geminiClient?.isLive);

  const candidates = selectRotatedCandidates(editionDate, recentCuriosities);
  let chosen = candidates[0];
  let liveSourceExcerpt = '';

  if (verifySourceLive) {
    for (const candidate of candidates.slice(0, 5)) {
      const check = await verifyAndFetchPrimarySource(candidate.sourceUrl);
      if (check.reachable) {
        chosen = candidate;
        liveSourceExcerpt = check.excerpt;
        break;
      }
    }
  }

  const verifiedFallback: DailyCuriosity = {
    headline: chosen.headline,
    explanation: chosen.explanation,
    topic: chosen.topic,
    sourceUrl: chosen.sourceUrl,
    editionDate,
  };

  if (!geminiClient) {
    return verifiedFallback;
  }

  try {
    const sourceContext = liveSourceExcerpt
      ? `${chosen.explanation}\n\nPrimary Source Excerpt:\n${liveSourceExcerpt}`
      : chosen.explanation;

    const prompt = `Write today's "Daily Curiosity" fact for The Morning Edition (${editionDate}) using ONLY the verified facts below.

Subject: ${chosen.topic}
Verified Headline Idea: ${chosen.headline}
Verified Source Text:
${sourceContext}
Authoritative Source URL: ${chosen.sourceUrl}

Style & Grounding Rules:
1. Length: Write 35 to 65 words in the explanation field (quick 15–30 second read).
2. Opening: Start with a vivid, engaging opening sentence—avoid cliché "Did you know" openers.
3. Tone: Simple, warm, conversational English that anyone can enjoy without specialist knowledge. No stiff academic phrasing, unnecessary jargon, or exclamation marks.
4. Accuracy: Use ONLY facts confirmed in the verified source text above. Never invent numbers, names, dates, or outside claims.
5. Keep topic as "${chosen.topic}", sourceUrl as "${chosen.sourceUrl}", and editionDate as "${editionDate}".
6. Output strictly valid JSON matching the schema.`;

    const systemInstruction = `You are the Curiosity Editor for The Morning Edition.
Write light, delightful, source-verified daily facts in plain, conversational English (35–65 words).
Output strictly valid JSON with keys: headline, explanation, topic, sourceUrl, editionDate.`;

    const res = await geminiClient.generateStructured(
      prompt,
      systemInstruction,
      DailyCuriositySchema,
      verifiedFallback
    );

    if (res.data && res.data.headline && res.data.explanation) {
      const words = countWords(res.data.explanation);
      const audit = auditSummaryGrounding(sourceContext, res.data.explanation, 15);

      if (words >= 32 && words <= 72 && audit.isGrounded) {
        return {
          headline: res.data.headline.trim(),
          explanation: res.data.explanation.trim(),
          topic: chosen.topic,
          sourceUrl: chosen.sourceUrl, // Strictly preserve verified primary source URL
          editionDate,
        };
      }
    }

    return verifiedFallback;
  } catch (err) {
    console.warn(`[Daily Curiosity] Generation fallback triggered for ${editionDate}:`, (err as Error).message);
    return verifiedFallback;
  }
}
