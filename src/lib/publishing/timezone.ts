/**
 * The Morning Edition — Timezone & Publication Scheduling Utilities
 * Target Timezone: Asia/Colombo (UTC+05:30)
 * Scheduled Ingestion: 06:15 Asia/Colombo (00:45 UTC)
 * Target Publication: 07:00 Asia/Colombo (01:30 UTC)
 */

export const PUBLISH_TIMEZONE = 'Asia/Colombo';
export const INGESTION_SCHEDULE_COLOMBO = '06:15';
export const PUBLICATION_SCHEDULE_COLOMBO = '07:00';

/**
 * Returns the current calendar date in Asia/Colombo in YYYY-MM-DD format.
 */
export function getColomboDateString(date: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: PUBLISH_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
}

/**
 * Formats a calendar date into traditional broadsheet masthead format:
 * e.g. "Tuesday, November 17, 2026"
 */
export function formatColomboMastheadDate(dateInput: string | Date): string {
  const dateObj = typeof dateInput === 'string' ? new Date(`${dateInput}T07:00:00+05:30`) : dateInput;
  return new Intl.DateTimeFormat('en-US', {
    timeZone: PUBLISH_TIMEZONE,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(dateObj);
}

/**
 * Returns current hours and minutes in Colombo as [hours, minutes].
 */
export function getColomboCurrentTime(date: Date = new Date()): { hours: number; minutes: number; formatted: string } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: PUBLISH_TIMEZONE,
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  }).formatToParts(date);

  const hours = parseInt(parts.find(p => p.type === 'hour')?.value || '0', 10);
  const minutes = parseInt(parts.find(p => p.type === 'minute')?.value || '0', 10);
  const formatted = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} Asia/Colombo`;

  return { hours, minutes, formatted };
}

export interface RecentColomboDate {
  dateStr: string; // YYYY-MM-DD in Asia/Colombo
  relativeLabel: string; // "Today", "Yesterday", "2 Days Ago"
  displayDate: string; // e.g. "Tuesday, Nov 17"
  fullMastheadDate: string; // e.g. "Tuesday, November 17, 2026"
}

/**
 * Returns the three recent calendar dates in Asia/Colombo:
 * [Today, Yesterday, 2 Days Ago].
 */
export function getThreeRecentColomboDates(baseDate: Date = new Date()): RecentColomboDate[] {
  const dates: RecentColomboDate[] = [];
  const labels = ['Today', 'Yesterday', '2 Days Ago'];

  // Current Colombo date parts
  const todayStr = getColomboDateString(baseDate);
  const [year, month, day] = todayStr.split('-').map(Number);

  for (let offset = 0; offset <= 2; offset++) {
    // Construct calendar date safely by UTC day subtraction at noon to prevent timezone edge shifts
    const d = new Date(Date.UTC(year, month - 1, day - offset, 12, 0, 0));
    const dateStr = d.toISOString().split('T')[0];
    const fullMastheadDate = formatColomboMastheadDate(dateStr);

    const shortFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone: PUBLISH_TIMEZONE,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
    const displayDate = shortFormatter.format(new Date(`${dateStr}T12:00:00+05:30`));

    dates.push({
      dateStr,
      relativeLabel: labels[offset],
      displayDate,
      fullMastheadDate,
    });
  }

  return dates;
}
