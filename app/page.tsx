"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sun, Moon, RotateCcw } from "lucide-react";
import { RunningIcon } from "@/components/icons/running-icon";

import * as timeUtils from "@/lib/timeUtils";
import * as conversionUtils from "@/lib/conversionUtils";
import { useDebounce, useDarkMode, useLocalStorage } from "@/lib/hooks";
import type { CalculatorState } from "@/lib/types";

const DEBOUNCE_DELAY = 300;

const DEFAULT_STATE: CalculatorState = {
  time: "00:21:00",
  distanceMiles: 3.0,
  pace: "07:00",
};

export default function Home() {
  // Dark mode
  const [isDarkMode, toggleDarkMode] = useDarkMode();

  // Persisted state
  const [savedState, setSavedState] = useLocalStorage<CalculatorState>(
    "paces-state",
    DEFAULT_STATE
  );

  // Local state (initialized from saved state)
  const [time, setTime] = useState(savedState.time);
  const [distanceMiles, setDistanceMiles] = useState(savedState.distanceMiles);
  const [pace, setPace] = useState(savedState.pace);

  // Track which field was last edited to determine calculation direction
  const [lastEdited, setLastEdited] = useState<"time" | "distance" | "pace">("time");

  // Split table unit preference
  const [splitUnit, setSplitUnit] = useState<"miles" | "km">("miles");

  // Debounced values for real-time calculation
  const debouncedTime = useDebounce(time, DEBOUNCE_DELAY);
  const debouncedDistance = useDebounce(distanceMiles, DEBOUNCE_DELAY);
  const debouncedPace = useDebounce(pace, DEBOUNCE_DELAY);

  // Sync from saved state on mount
  useEffect(() => {
    setTime(savedState.time);
    setDistanceMiles(savedState.distanceMiles);
    setPace(savedState.pace);
  }, [savedState]);

  // Derived values (computed, not stored)
  const derivedValues = useMemo(() => {
    const distanceKm = conversionUtils.mileToKm(distanceMiles);
    const paceSeconds = timeUtils.toSeconds(pace);
    const kmPaceSeconds = paceSeconds !== null ? paceSeconds / conversionUtils.MILES_TO_KM : null;
    const kmPace = kmPaceSeconds !== null ? timeUtils.toPaceString(kmPaceSeconds) : "00:00";
    const speedMph = paceSeconds !== null && paceSeconds > 0
      ? conversionUtils.paceToSpeedMph(paceSeconds)
      : 0;
    const speedKph = kmPaceSeconds !== null && kmPaceSeconds > 0
      ? conversionUtils.paceToSpeedKph(kmPaceSeconds)
      : 0;

    return { distanceKm, kmPace, speedMph, speedKph };
  }, [distanceMiles, pace]);

  // Generate splits data for the split table
  const splits = useMemo(() => {
    const paceSeconds = timeUtils.toSeconds(pace);
    if (paceSeconds === null || paceSeconds <= 0) return [];

    const distance = splitUnit === "miles" ? distanceMiles : derivedValues.distanceKm;
    if (distance <= 0) return [];

    // Pace per unit (convert mile pace to km pace if needed)
    const pacePerUnit = splitUnit === "miles"
      ? paceSeconds
      : paceSeconds / conversionUtils.MILES_TO_KM;

    const wholeSplits = Math.floor(distance);
    const result = [];

    // Add each whole unit split
    for (let i = 1; i <= wholeSplits; i++) {
      const cumulativeSeconds = pacePerUnit * i;
      result.push({
        label: `${i}`,
        distance: i,
        cumulativeTime: timeUtils.toTimeString(cumulativeSeconds),
      });
    }

    // Add final split if distance is not a whole number
    const remainder = distance - wholeSplits;
    if (remainder > 0.001) {
      const totalSeconds = pacePerUnit * distance;
      result.push({
        label: `${distance.toFixed(2)}`,
        distance: distance,
        cumulativeTime: timeUtils.toTimeString(totalSeconds),
        isFinish: true,
      });
    }

    return result;
  }, [pace, distanceMiles, derivedValues.distanceKm, splitUnit]);

  // Calculate pace from time and distance
  const calculatePaceFromTimeDistance = useCallback(() => {
    const timeSeconds = timeUtils.toSeconds(time);
    if (timeSeconds === null || distanceMiles <= 0) {
      return;
    }

    const paceSeconds = timeSeconds / distanceMiles;
    const newPace = timeUtils.toPaceString(paceSeconds);
    setPace(newPace);
  }, [time, distanceMiles]);

  // Calculate time from pace and distance
  const calculateTimeFromPaceDistance = useCallback(() => {
    const paceSeconds = timeUtils.toSeconds(pace);
    if (paceSeconds === null || distanceMiles <= 0) {
      return;
    }

    const totalSeconds = paceSeconds * distanceMiles;
    const newTime = timeUtils.toTimeString(totalSeconds);
    setTime(newTime);
  }, [pace, distanceMiles]);

  // Real-time calculation effect
  useEffect(() => {
    if (lastEdited === "pace") {
      calculateTimeFromPaceDistance();
    } else {
      calculatePaceFromTimeDistance();
    }
  }, [debouncedTime, debouncedDistance, debouncedPace, lastEdited, calculatePaceFromTimeDistance, calculateTimeFromPaceDistance]);

  // Save state when values change
  useEffect(() => {
    const saveTimeout = setTimeout(() => {
      setSavedState({ time, distanceMiles, pace });
    }, 500);

    return () => clearTimeout(saveTimeout);
  }, [time, distanceMiles, pace, setSavedState]);

  // Handler for setting a preset distance
  const handlePresetDistance = (miles: number) => {
    setDistanceMiles(parseFloat(miles.toFixed(4)));
    setLastEdited("distance");
  };

  // Handler for km input (derived field)
  const handleKmChange = (km: number) => {
    const miles = conversionUtils.kmToMile(km);
    setDistanceMiles(parseFloat(miles.toFixed(4)));
    setLastEdited("distance");
  };

  // Handler for km pace input (derived field)
  const handleKmPaceChange = (kmPaceStr: string) => {
    const kmPaceSeconds = timeUtils.toSeconds(kmPaceStr);
    if (kmPaceSeconds === null) return;

    const milePaceSeconds = kmPaceSeconds * conversionUtils.MILES_TO_KM;
    setPace(timeUtils.toPaceString(milePaceSeconds));
    setLastEdited("pace");
  };

  // Reset to defaults
  const handleReset = () => {
    setTime(DEFAULT_STATE.time);
    setDistanceMiles(DEFAULT_STATE.distanceMiles);
    setPace(DEFAULT_STATE.pace);
    setLastEdited("time");
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <div className="container mx-auto px-4 py-8 max-w-md lg:max-w-4xl">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <RunningIcon className="h-6 w-6" />
            paces
          </h1>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleReset}
              aria-label="Reset all values"
              title="Reset"
            >
              <RotateCcw className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleDarkMode}
              aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
              title={isDarkMode ? "Light mode" : "Dark mode"}
            >
              {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
          </div>
        </header>

        {/* Main content - side by side on desktop */}
        <div className="lg:grid lg:grid-cols-2 lg:gap-8">
          {/* Left column - inputs */}
          <div className="space-y-8">
            {/* Race Distance Presets */}
            <section aria-labelledby="presets-heading">
              <h2 id="presets-heading" className="text-sm font-medium text-muted-foreground mb-3">
                Quick Distances
              </h2>
              <div className="flex flex-wrap gap-2">
                {Object.entries(conversionUtils.RACE_DISTANCES).map(([name, { miles }]) => (
                  <Button
                    key={name}
                    variant="outline"
                    size="sm"
                    onClick={() => handlePresetDistance(miles)}
                    aria-label={`Set distance to ${name}`}
                  >
                    {name}
                  </Button>
                ))}
              </div>
            </section>

            {/* Time & Distance Section */}
            <section aria-labelledby="time-distance-heading">
              <h2 id="time-distance-heading" className="text-sm font-medium text-muted-foreground mb-3">
                Time & Distance
              </h2>
              <div className="space-y-4">
                {/* Time Input */}
                <div>
                  <label htmlFor="time-input" className="block text-sm font-medium mb-1.5">
                    Time
                  </label>
                  <Input
                    id="time-input"
                    type="text"
                    value={time}
                    onChange={(e) => {
                      setTime(e.target.value);
                      setLastEdited("time");
                    }}
                    placeholder="HH:MM:SS"
                    className="h-14 text-xl font-mono"
                    aria-label="Total time in hours, minutes, and seconds"
                    aria-describedby="time-format"
                  />
                  <p id="time-format" className="text-xs text-muted-foreground mt-1">
                    Format: HH:MM:SS or MM:SS
                  </p>
                </div>

                {/* Distance Inputs (side by side) */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="miles-input" className="block text-sm font-medium mb-1.5">
                      Miles
                    </label>
                    <Input
                      id="miles-input"
                      type="number"
                      value={distanceMiles}
                      onChange={(e) => {
                        setDistanceMiles(parseFloat(e.target.value) || 0);
                        setLastEdited("distance");
                      }}
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      className="h-14 text-xl font-mono"
                      aria-label="Distance in miles"
                    />
                  </div>
                  <div>
                    <label htmlFor="km-input" className="block text-sm font-medium mb-1.5">
                      Kilometers
                    </label>
                    <Input
                      id="km-input"
                      type="number"
                      value={parseFloat(derivedValues.distanceKm.toFixed(3))}
                      onChange={(e) => handleKmChange(parseFloat(e.target.value) || 0)}
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      className="h-14 text-xl font-mono"
                      aria-label="Distance in kilometers"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Pace Section */}
            <section aria-labelledby="pace-heading">
              <h2 id="pace-heading" className="text-sm font-medium text-muted-foreground mb-3">
                Pace
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pace-mile-input" className="block text-sm font-medium mb-1.5">
                    Per Mile
                  </label>
                  <Input
                    id="pace-mile-input"
                    type="text"
                    value={pace}
                    onChange={(e) => {
                      setPace(e.target.value);
                      setLastEdited("pace");
                    }}
                    placeholder="MM:SS"
                    className="h-14 text-xl font-mono"
                    aria-label="Pace per mile in minutes and seconds"
                  />
                </div>
                <div>
                  <label htmlFor="pace-km-input" className="block text-sm font-medium mb-1.5">
                    Per Kilometer
                  </label>
                  <Input
                    id="pace-km-input"
                    type="text"
                    value={derivedValues.kmPace}
                    onChange={(e) => handleKmPaceChange(e.target.value)}
                    placeholder="MM:SS"
                    className="h-14 text-xl font-mono"
                    aria-label="Pace per kilometer in minutes and seconds"
                  />
                </div>
              </div>
            </section>

            {/* Speed Section */}
            <section aria-labelledby="speed-heading">
              <h2 id="speed-heading" className="text-sm font-medium text-muted-foreground mb-3">
                Speed
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-secondary/50 rounded-lg p-4">
                  <p className="text-sm text-muted-foreground mb-1">Miles per hour</p>
                  <p className="text-2xl font-mono font-semibold" aria-live="polite">
                    {derivedValues.speedMph.toFixed(1)}
                    <span className="text-sm text-muted-foreground ml-1">mph</span>
                  </p>
                </div>
                <div className="bg-secondary/50 rounded-lg p-4">
                  <p className="text-sm text-muted-foreground mb-1">Kilometers per hour</p>
                  <p className="text-2xl font-mono font-semibold" aria-live="polite">
                    {derivedValues.speedKph.toFixed(1)}
                    <span className="text-sm text-muted-foreground ml-1">kph</span>
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Right column - splits table (sticky on desktop) */}
          <div className="mt-8 lg:mt-0 lg:sticky lg:top-8 lg:self-start">
            {splits.length > 0 && (
              <section aria-labelledby="splits-heading">
                <div className="flex items-center justify-between mb-3">
                  <h2 id="splits-heading" className="text-sm font-medium text-muted-foreground">
                    Split Times
                  </h2>
                  <div className="flex gap-1">
                    <Button
                      variant={splitUnit === "miles" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSplitUnit("miles")}
                      aria-pressed={splitUnit === "miles"}
                    >
                      Miles
                    </Button>
                    <Button
                      variant={splitUnit === "km" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSplitUnit("km")}
                      aria-pressed={splitUnit === "km"}
                    >
                      Km
                    </Button>
                  </div>
                </div>
                <div className="bg-secondary/50 rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-2 px-3 font-medium text-muted-foreground">
                          {splitUnit === "miles" ? "Mile" : "Km"}
                        </th>
                        <th className="text-right py-2 px-3 font-medium text-muted-foreground">
                          Cumulative Time
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {splits.map((split, index) => (
                        <tr
                          key={index}
                          className={`border-b border-border/50 last:border-0 ${
                            split.isFinish ? "bg-primary/5 font-semibold" : ""
                          }`}
                        >
                          <td className="py-2 px-3">
                            {split.isFinish ? (
                              <span className="flex items-center gap-1.5">
                                {split.label}
                                <span className="text-xs text-muted-foreground">(finish)</span>
                              </span>
                            ) : (
                              split.label
                            )}
                          </td>
                          <td className="text-right py-2 px-3 font-mono">
                            {split.cumulativeTime}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-xs text-muted-foreground mt-8 space-y-4">
          <p>Enter time and distance to calculate pace, or enter pace to calculate time.</p>
          <a
            href="https://kaufman.io"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block opacity-40 hover:opacity-70 transition-opacity"
            aria-label="Built by Henry Kaufman"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 128 128"
              className="w-8 h-8"
            >
              <rect width="128" height="128" rx="24" className="fill-foreground" />
              <text
                x="64"
                y="88"
                fontFamily="system-ui, -apple-system, sans-serif"
                fontSize="56"
                fontWeight="700"
                textAnchor="middle"
                className="fill-background"
              >
                HK
              </text>
            </svg>
          </a>
        </footer>
      </div>
    </div>
  );
}
