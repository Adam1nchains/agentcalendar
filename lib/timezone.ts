const FALLBACK_TIMEZONES = [
  "UTC",
  "Asia/Singapore",
  "Asia/Shanghai",
  "Asia/Hong_Kong",
  "Asia/Tokyo",
  "Europe/London",
  "America/New_York",
  "America/Los_Angeles"
];

export function isValidTimezone(value: string) {
  if (!value || value.length > 100) {
    return false;
  }

  try {
    new Intl.DateTimeFormat("en", { timeZone: value }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

export function getSuggestedTimezones(currentTimezone: string) {
  return Array.from(new Set([currentTimezone, ...FALLBACK_TIMEZONES])).filter(
    isValidTimezone
  );
}
