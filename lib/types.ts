/**
 * TypeScript types and interfaces for the pace calculator
 */

import type { ChangeEvent } from "react";

/**
 * Input field configuration
 */
export interface InputFieldConfig {
  id: string;
  label: string;
  value: string | number;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlur: () => void;
  type: "text" | "number";
  placeholder: string;
  step?: string;
  ariaLabel: string;
  ariaDescription?: string;
}

/**
 * Calculator state
 */
export interface CalculatorState {
  time: string;
  distanceMiles: number;
  pace: string;
}

/**
 * Derived values computed from state
 */
export interface DerivedValues {
  distanceKm: number;
  kmPace: string;
  speedMph: number;
  speedKph: number;
}

/**
 * Row in the split table
 */
export interface Split {
  label: string;
  distance: number;
  cumulativeTime: string;
  isFinish?: boolean;
  checkpoint?: string;
}

/**
 * Section grouping for UI
 */
export interface InputSection {
  title: string;
  description?: string;
  fields: InputFieldConfig[];
}

/**
 * Race preset
 */
export interface RacePreset {
  name: string;
  miles: number;
  km: number;
}
