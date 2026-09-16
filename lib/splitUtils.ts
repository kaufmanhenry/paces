/**
 * Split table utilities
 */

import { toTimeString } from "@/lib/timeUtils";
import {
  MILES_TO_KM,
  RACE_CHECKPOINTS,
  findRaceDistance,
  kmToMile,
} from "@/lib/conversionUtils";
import type { Split } from "@/lib/types";

// Distances this close are treated as the same point
const DISTANCE_EPSILON = 0.001;

/**
 * Builds the split table rows: one per whole mile/km, plus the race's key
 * checkpoints (e.g. the half on a marathon) and the finish
 */
export function buildSplits(
  secondsPerMile: number,
  distanceMiles: number,
  unit: "miles" | "km"
): Split[] {
  if (!(secondsPerMile > 0) || !(distanceMiles > 0)) return [];

  const unitsPerMile = unit === "miles" ? 1 : MILES_TO_KM;
  const distance = distanceMiles * unitsPerMile;
  const secondsPerUnit = secondsPerMile / unitsPerMile;
  const timeAt = (d: number) => toTimeString(secondsPerUnit * d);

  const wholeSplits = Math.floor(distance);
  const result: Split[] = [];

  // Add each whole unit split
  for (let i = 1; i <= wholeSplits; i++) {
    result.push({
      label: `${i}`,
      distance: i,
      cumulativeTime: timeAt(i),
    });
  }

  // Add key checkpoints before the finish, tagging a whole unit split when
  // one lands on it (e.g. 5K in the km table)
  const race = findRaceDistance(distanceMiles);
  const checkpoints = race ? RACE_CHECKPOINTS[race] ?? [] : [];
  for (const { label, km } of checkpoints) {
    const d = unit === "km" ? km : kmToMile(km);
    if (d >= distance - DISTANCE_EPSILON) continue;

    const existing = result.find((split) => Math.abs(split.distance - d) < DISTANCE_EPSILON);
    if (existing) {
      existing.checkpoint = label;
    } else {
      result.push({
        label: d.toFixed(2),
        distance: d,
        cumulativeTime: timeAt(d),
        checkpoint: label,
      });
    }
  }
  result.sort((a, b) => a.distance - b.distance);

  // Add final split if distance is not a whole number
  const remainder = distance - wholeSplits;
  if (remainder > DISTANCE_EPSILON) {
    result.push({
      label: distance.toFixed(2),
      distance: distance,
      cumulativeTime: timeAt(distance),
      isFinish: true,
    });
  }

  return result;
}
