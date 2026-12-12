/**
 * Rolling indexation policy for dated puzzle archive pages.
 *
 * Keeping hundreds of expired daily puzzle pages in the index dilutes
 * site-wide crawl budget and quality signals (Scaled Content / Crawled -
 * currently not indexed). Every archive date remains accessible and playable
 * for users, while search engines only index the recent active window.
 */

const DAY_MS = 86_400_000;

export const STRANDS_INDEX_WINDOW_DAYS = 30;
// Keep Connections & Wordle dated archive pages playable for users but noindex
// so crawl budget and topical authority stay focused on Strands and evergreen
// hubs (/connections-hint-today, /connections-purple-group, /wordle-solver, etc.).
export const CONNECTIONS_INDEX_WINDOW_DAYS = -1;
export const WORDLE_INDEX_WINDOW_DAYS = -1;

function parseUtcDate(dateStr: string): number {
  const year = Number(dateStr.slice(0, 4));
  const month = Number(dateStr.slice(5, 7));
  const day = Number(dateStr.slice(8, 10));
  if (!year || !month || !day) return NaN;
  return Date.UTC(year, month - 1, day);
}

/**
 * Returns true if `targetDate` falls within `windowDays` before `latestDate`
 * (inclusive). A negative `windowDays` disables indexing for all dated entries.
 * If dates cannot be parsed, defaults to true to avoid accidentally hiding pages.
 */
export function isWithinIndexWindow(
  targetDate: string,
  latestDate: string | undefined,
  windowDays: number
): boolean {
  if (windowDays < 0) return false;
  if (!latestDate) return true;
  const target = parseUtcDate(targetDate);
  const latest = parseUtcDate(latestDate);
  if (Number.isNaN(target) || Number.isNaN(latest)) return true;

  const diffDays = (latest - target) / DAY_MS;
  return diffDays <= windowDays;
}
