/**
 * Distance and speed conversion utilities
 */

// Conversion constants
export const MILES_TO_KM = 1.60934;
export const KM_TO_MILES = 1 / MILES_TO_KM;

/**
 * Converts miles to kilometers
 */
export function mileToKm(miles: number): number {
  return miles * MILES_TO_KM;
}

/**
 * Converts kilometers to miles
 */
export function kmToMile(kilometers: number): number {
  return kilometers * KM_TO_MILES;
}

/**
 * Converts pace (seconds per mile) to speed (mph)
 */
export function paceToSpeedMph(paceSecondsPerMile: number): number {
  if (!Number.isFinite(paceSecondsPerMile) || paceSecondsPerMile <= 0) {
    return 0;
  }
  return 3600 / paceSecondsPerMile;
}

/**
 * Converts pace (seconds per km) to speed (kph)
 */
export function paceToSpeedKph(paceSecondsPerKm: number): number {
  if (!Number.isFinite(paceSecondsPerKm) || paceSecondsPerKm <= 0) {
    return 0;
  }
  return 3600 / paceSecondsPerKm;
}

/**
 * Formats speed to a display string
 */
export function formatSpeed(speed: number, unit: "mph" | "kph"): string {
  if (!Number.isFinite(speed) || speed < 0) {
    return `0.0 ${unit}`;
  }
  return `${speed.toFixed(1)} ${unit}`;
}

/**
 * Common race distances in miles
 */
export const RACE_DISTANCES = {
  "5K": { miles: 3.10686, km: 5 },
  "10K": { miles: 6.21371, km: 10 },
  "Half Marathon": { miles: 13.1094, km: 21.0975 },
  "Marathon": { miles: 26.2188, km: 42.195 },
} as const;

export type RaceDistance = keyof typeof RACE_DISTANCES;
