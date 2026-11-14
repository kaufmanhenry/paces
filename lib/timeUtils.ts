/**
 * Time conversion utilities for pace calculations
 */

/**
 * Validates if a string is in valid time format (MM:SS or HH:MM:SS)
 */
export function isValidTimeFormat(timeStr: string): boolean {
  const trimmed = timeStr.trim();
  // Match MM:SS or HH:MM:SS format
  const timeRegex = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/;
  const match = trimmed.match(timeRegex);

  if (!match) return false;

  const parts = trimmed.split(":").map(Number);

  if (parts.length === 2) {
    const [minutes, seconds] = parts;
    return minutes >= 0 && seconds >= 0 && seconds < 60;
  }

  if (parts.length === 3) {
    const [hours, minutes, seconds] = parts;
    return hours >= 0 && minutes >= 0 && minutes < 60 && seconds >= 0 && seconds < 60;
  }

  return false;
}

/**
 * Converts a time string (MM:SS or HH:MM:SS) to total seconds
 * Returns null if the format is invalid
 */
export function toSeconds(timeStr: string): number | null {
  if (!isValidTimeFormat(timeStr)) {
    return null;
  }

  const parts = timeStr.trim().split(":").map(Number);

  if (parts.length === 2) {
    const [minutes, seconds] = parts;
    return minutes * 60 + seconds;
  }

  const [hours, minutes, seconds] = parts;
  return hours * 3600 + minutes * 60 + seconds;
}

/**
 * Masks free input into a fixed clock shape, stopwatch style: only digits are
 * kept and they fill from the right, so typing 2,1,3,0 into an HH:MM:SS field
 * reads 00:00:02 → 00:00:21 → 00:02:13 → 00:21:30. The colons are never typed,
 * which matters on phones, where the numeric keypad has no colon key.
 * Extra digits push the oldest ones off the left.
 */
export function maskClock(input: string, groups: 2 | 3): string {
  const width = groups * 2;
  const digits = input.replace(/\D/g, "").slice(-width).padStart(width, "0");
  return digits.match(/\d{2}/g)!.join(":");
}

/**
 * Tidies a masked clock whose fields overflowed, e.g. 00:00:90 → 00:01:30.
 * Returns the input unchanged when it is already valid.
 */
export function normalizeClock(clock: string): string {
  if (isValidTimeFormat(clock)) return clock;
  const parts = clock.split(":").map(Number);
  if (parts.some((n) => !Number.isFinite(n))) return clock;
  const total = parts.reduce((acc, n) => acc * 60 + n, 0);
  return parts.length === 3 ? toTimeString(total) : toPaceString(total);
}

/**
 * Converts total seconds to pace string (MM:SS)
 */
export function toPaceString(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return "00:00";
  }

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.round(totalSeconds % 60);

  // Handle case where rounding seconds gives 60
  if (seconds === 60) {
    return `${String(minutes + 1).padStart(2, "0")}:00`;
  }

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Converts total seconds to time string (HH:MM:SS)
 */
export function toTimeString(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return "00:00:00";
  }

  // Round before splitting so e.g. 59.6s carries into the next minute
  const rounded = Math.round(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Formats seconds to a human-readable duration (e.g., "1h 23m 45s")
 */
export function toReadableDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return "0s";
  }

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.round(totalSeconds % 60);

  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`);

  return parts.join(" ");
}
