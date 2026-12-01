import { createHash } from 'crypto';

const TRACKING_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'fbclid',
  'gclid',
  'ref',
  'source',
  'feature',
  '_hsenc',
  '_hsmi',
  'mc_cid',
  'mc_eid',
]);

const PRIVATE_IP_REGEX = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[0-1])\.|::1|0\.0\.0\.0)/i;

export interface CanonicalUrlResult {
  isValid: boolean;
  canonicalUrl?: string;
  urlHash?: string;
  domain?: string;
  error?: string;
}

export function canonicalizeAndValidateUrl(rawUrl: string | undefined | null): CanonicalUrlResult {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { isValid: false, error: 'URL is null, empty, or not a string' };
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { isValid: false, error: 'URL is empty after trimming' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { isValid: false, error: `Malformed URL structure: "${trimmed}"` };
  }

  // Validate protocol
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { isValid: false, error: `Disallowed URL protocol "${parsed.protocol}"; only http: and https: are supported` };
  }

  // Validate hostname
  const hostname = parsed.hostname.toLowerCase();
  if (!hostname || !hostname.includes('.')) {
    return { isValid: false, error: `Invalid hostname "${hostname}" lacking top-level domain` };
  }

  if (PRIVATE_IP_REGEX.test(hostname)) {
    return { isValid: false, error: `Rejected internal or private network host: "${hostname}"` };
  }

  // Strip tracking parameters
  const searchParams = new URLSearchParams(parsed.search);
  const keysToDelete: string[] = [];
  searchParams.forEach((_, key) => {
    if (TRACKING_PARAMS.has(key.toLowerCase()) || key.toLowerCase().startsWith('utm_')) {
      keysToDelete.push(key);
    }
  });
  keysToDelete.forEach(k => searchParams.delete(k));

  parsed.search = searchParams.toString() ? `?${searchParams.toString()}` : '';
  parsed.hash = ''; // Remove fragment

  // Normalize path trailing slash
  if (parsed.pathname.length > 1 && parsed.pathname.endsWith('/')) {
    parsed.pathname = parsed.pathname.slice(0, -1);
  }

  const canonicalUrl = parsed.toString();
  const domain = hostname.replace(/^www\./, '');
  const urlHash = createHash('sha256').update(canonicalUrl).digest('hex');

  return {
    isValid: true,
    canonicalUrl,
    domain,
    urlHash,
  };
}
