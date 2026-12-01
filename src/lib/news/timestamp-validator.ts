export interface TimestampValidationResult {
  isValid: boolean;
  isoTimestamp?: string;
  ageHours?: number;
  error?: string;
}

export function validatePublicationTimestamp(
  rawDate: string | number | undefined | null,
  options?: {
    maxAgeHours?: number;
    clockSkewToleranceMinutes?: number;
    nowOverride?: Date;
  }
): TimestampValidationResult {
  if (rawDate === undefined || rawDate === null || rawDate === '') {
    return {
      isValid: false,
      error: 'Publication timestamp is missing. Omission of date is strictly rejected (no fabricated dates permitted).',
    };
  }

  let date: Date;
  if (typeof rawDate === 'number') {
    // Check if unix epoch in seconds or milliseconds
    date = rawDate < 10000000000 ? new Date(rawDate * 1000) : new Date(rawDate);
  } else if (typeof rawDate === 'string') {
    const trimmed = rawDate.trim();
    if (!trimmed) {
      return {
        isValid: false,
        error: 'Publication date string is empty or whitespace only.',
      };
    }
    date = new Date(trimmed);
  } else {
    return {
      isValid: false,
      error: 'Unsupported timestamp type; must be ISO/RFC string or numeric unix epoch.',
    };
  }

  const timeValue = date.getTime();
  if (isNaN(timeValue)) {
    return {
      isValid: false,
      error: `Invalid date representation: "${rawDate}" cannot be parsed into a calendar timestamp.`,
    };
  }

  const now = options?.nowOverride || new Date();
  const maxAgeHours = options?.maxAgeHours ?? 48;
  const toleranceMinutes = options?.clockSkewToleranceMinutes ?? 15;

  const ageMs = now.getTime() - timeValue;
  const ageHours = ageMs / (1000 * 60 * 60);

  // Future timestamp check
  const futureSkewMs = timeValue - now.getTime();
  if (futureSkewMs > toleranceMinutes * 60 * 1000) {
    return {
      isValid: false,
      error: `Publication timestamp is in the future by ${Math.round(futureSkewMs / 60000)} minutes, exceeding allowable clock skew.`,
    };
  }

  // Freshness check
  if (ageHours > maxAgeHours) {
    return {
      isValid: false,
      ageHours,
      error: `Article is older than the configured freshness window (${ageHours.toFixed(1)}h > ${maxAgeHours}h limit).`,
    };
  }

  return {
    isValid: true,
    isoTimestamp: date.toISOString(),
    ageHours,
  };
}
