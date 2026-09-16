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

/**
 * Key checkpoints (in km) shown in the split table for a race distance
 */
export const RACE_CHECKPOINTS: Partial<Record<RaceDistance, { label: string; km: number }[]>> = {
  "Marathon": [
    { label: "5K", km: 5 },
    { label: "10K", km: 10 },
    { label: "15K", km: 15 },
    { label: "20K", km: 20 },
    { label: "Half", km: 21.0975 },
    { label: "25K", km: 25 },
    { label: "30K", km: 30 },
    { label: "35K", km: 35 },
    { label: "40K", km: 40 },
  ],
};

// Close enough to count as the race (e.g. a typed 26.2 is a marathon)
const RACE_MATCH_TOLERANCE_MILES = 0.05;

/**
 * Finds the race whose distance matches, or null if none does
 */
export function findRaceDistance(miles: number): RaceDistance | null {
  const match = Object.entries(RACE_DISTANCES).find(
    ([, race]) => Math.abs(race.miles - miles) <= RACE_MATCH_TOLERANCE_MILES
  );
  return match ? (match[0] as RaceDistance) : null;
}
