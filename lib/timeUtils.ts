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

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  let seconds = Math.round(totalSeconds % 60);

  // Handle case where rounding seconds gives 60
  if (seconds === 60) {
    seconds = 0;
    // This is a simplification; for edge cases we just round
  }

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
