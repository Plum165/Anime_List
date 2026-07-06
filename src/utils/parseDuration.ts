/**
 * Best-effort parse of Jikan's free-text duration field (e.g. "24 min per ep",
 * "1 hr 45 min", "2 hr") into minutes. Used only for an "estimated" watch-time
 * stat — the format is inconsistent enough that this is never exact.
 */
export function parseDurationMinutes(duration: string | null): number {
  if (!duration) return 0;

  const hoursMatch = duration.match(/(\d+)\s*hr/);
  const minutesMatch = duration.match(/(\d+)\s*min/);

  const hours = hoursMatch ? Number(hoursMatch[1]) : 0;
  const minutes = minutesMatch ? Number(minutesMatch[1]) : 0;

  return hours * 60 + minutes;
}
