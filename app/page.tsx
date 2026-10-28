"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import type { CSSProperties } from "react";
import { SuiteFooter } from "@/components/SuiteFooter";

import * as timeUtils from "@/lib/timeUtils";
import * as conversionUtils from "@/lib/conversionUtils";
import * as splitUtils from "@/lib/splitUtils";
import { useDebounce, useDarkMode, useLocalStorage } from "@/lib/hooks";
import type { CalculatorState } from "@/lib/types";

const DEBOUNCE_DELAY = 300;

// The suite entrance for the nth section (globals.css .enter).
const at = (i: number) => ({ "--i": i }) as CSSProperties;

// "07:00" reads as 7:00 and "00:21:00" as 21:00 in prose; the fields keep the
// padded form people type into.
const plainClock = (str: string) => str.replace(/^(00:)+/, "").replace(/^0(\d)/, "$1");
const plainNumber = (n: number, places = 2) => String(parseFloat(n.toFixed(places)));

const PRESET_LABELS: Record<string, string> = { "Half Marathon": "Half", Marathon: "Marathon", "5K": "5K", "10K": "10K" };

// Shared field styles: a label above an underlined input, figures in mono.
const LABEL = "block text-sm font-medium text-muted-foreground";
const FIELD =
  "mt-1 w-full min-w-0 bg-transparent border-0 border-b border-input px-0 py-2 font-mono text-xl tabular-nums text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground";
const TEXT_BUTTON =
  "inline-flex min-h-11 items-center text-sm text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground hover:decoration-foreground transition-colors";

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

  // Exact pace from the field the user entered, not the rounded pace string
  // derived from it, so a 2:25:00 marathon finishes at 2:25:00 rather than
  // 2:25:05. Debounced like the calculation so half-typed times are ignored.
  const secondsPerMile = useMemo(() => {
    const timeSeconds = timeUtils.toSeconds(debouncedTime);
    return lastEdited !== "pace" && timeSeconds !== null && debouncedDistance > 0
      ? timeSeconds / debouncedDistance
      : timeUtils.toSeconds(pace);
  }, [debouncedTime, debouncedDistance, pace, lastEdited]);

  // Derived values (computed, not stored)
  const derivedValues = useMemo(() => {
    const distanceKm = conversionUtils.mileToKm(distanceMiles);
    const kmPaceSeconds = secondsPerMile !== null ? secondsPerMile / conversionUtils.MILES_TO_KM : null;
    const kmPace = kmPaceSeconds !== null ? timeUtils.toPaceString(kmPaceSeconds) : "00:00";
    const speedMph = secondsPerMile !== null && secondsPerMile > 0
      ? conversionUtils.paceToSpeedMph(secondsPerMile)
      : 0;
    const speedKph = kmPaceSeconds !== null && kmPaceSeconds > 0
      ? conversionUtils.paceToSpeedKph(kmPaceSeconds)
      : 0;

    return { distanceKm, kmPace, speedMph, speedKph };
  }, [distanceMiles, secondsPerMile]);

  // Generate splits data for the split table
  const splits = useMemo(() => {
    if (secondsPerMile === null) return [];
    return splitUtils.buildSplits(secondsPerMile, distanceMiles, splitUnit);
  }, [secondsPerMile, distanceMiles, splitUnit]);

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

  // Handler for setting a preset distance. Keeps the pace and works out the
  // time, which is what picking a race usually means: "what does this pace
  // get me over a half?" It used to keep the time, so a 21:00 5K turned into
  // a 1:36 mile when you tapped Half.
  const handlePresetDistance = (miles: number) => {
    setDistanceMiles(parseFloat(miles.toFixed(4)));
    setLastEdited("pace");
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

  const paceText = plainClock(pace);
  const answer = secondsPerMile !== null && secondsPerMile > 0;

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors">
      <div className="w-full max-w-5xl mx-auto px-5 flex-1">
        {/* The suite header: the name, then the two controls as text. */}
        <header className="flex h-16 items-center justify-between">
          <span className="font-display text-[22px]">Paces</span>
          <nav className="flex -mr-2 text-muted-foreground">
            <button onClick={handleReset} className="flex h-11 items-center px-2 text-sm hover:text-foreground transition-colors">
              Reset
            </button>
            <button
              onClick={toggleDarkMode}
              className="flex h-11 items-center px-2 text-sm hover:text-foreground transition-colors"
              aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDarkMode ? "Light" : "Dark"}
            </button>
          </nav>
        </header>

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-14 pt-6 sm:pt-10">
          <div>
            {/* The answer first: the pace, then what it means. */}
            <h1 style={at(0)} className="enter text-[2.75rem] sm:text-[4.25rem] leading-[1.02]" aria-live="polite">
              {answer ? <><span className="tabular-nums">{paceText}</span> a mile</> : "Enter a time and distance"}
            </h1>
            {answer && (
              <p style={at(1)} className="enter mt-4 text-lg sm:text-xl leading-relaxed text-muted-foreground max-w-[34rem]">
                <span className="tabular-nums">{plainNumber(distanceMiles)}</span> mi in{" "}
                <span className="tabular-nums">{plainClock(time)}</span>. That&rsquo;s{" "}
                <span className="tabular-nums">{plainClock(derivedValues.kmPace)}</span> per kilometer, or{" "}
                <span className="tabular-nums">{derivedValues.speedMph.toFixed(1)}</span> mph (
                <span className="tabular-nums">{derivedValues.speedKph.toFixed(1)}</span> km/h).
              </p>
            )}

            <section aria-labelledby="inputs-heading" style={at(2)} className="enter mt-10">
              <h2 id="inputs-heading" className="text-[24px] sm:text-[28px]">Work it out</h2>

              <div className="mt-2 flex flex-wrap items-center gap-x-5 text-sm text-muted-foreground">
                <span>Distance:</span>
                {Object.entries(conversionUtils.RACE_DISTANCES).map(([name, { miles }]) => (
                  <button key={name} onClick={() => handlePresetDistance(miles)} className={TEXT_BUTTON} aria-label={`Set distance to ${name}`}>
                    {PRESET_LABELS[name] ?? name}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-6">
                <div className="col-span-2">
                  <label htmlFor="time-input" className={LABEL}>Time</label>
                  <input
                    id="time-input"
                    type="text"
                    inputMode="numeric"
                    value={time}
                    onChange={(e) => {
                      setTime(e.target.value);
                      setLastEdited("time");
                    }}
                    placeholder="HH:MM:SS"
                    className={FIELD}
                    aria-describedby="time-format"
                  />
                  <p id="time-format" className="mt-1 text-xs text-muted-foreground">HH:MM:SS or MM:SS</p>
                </div>
                <div>
                  <label htmlFor="miles-input" className={LABEL}>Miles</label>
                  <input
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
                    className={FIELD}
                  />
                </div>
                <div>
                  <label htmlFor="km-input" className={LABEL}>Kilometers</label>
                  <input
                    id="km-input"
                    type="number"
                    value={parseFloat(derivedValues.distanceKm.toFixed(3))}
                    onChange={(e) => handleKmChange(parseFloat(e.target.value) || 0)}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    className={FIELD}
                  />
                </div>
                <div>
                  <label htmlFor="pace-mile-input" className={LABEL}>Pace per mile</label>
                  <input
                    id="pace-mile-input"
                    type="text"
                    inputMode="numeric"
                    value={pace}
                    onChange={(e) => {
                      setPace(e.target.value);
                      setLastEdited("pace");
                    }}
                    placeholder="MM:SS"
                    className={FIELD}
                  />
                </div>
                <div>
                  <label htmlFor="pace-km-input" className={LABEL}>Pace per kilometer</label>
                  <input
                    id="pace-km-input"
                    type="text"
                    inputMode="numeric"
                    value={derivedValues.kmPace}
                    onChange={(e) => handleKmPaceChange(e.target.value)}
                    placeholder="MM:SS"
                    className={FIELD}
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Splits: a ruled table, figures in mono; checkpoints named in the
              accent and the finish in bold, no tinted rows or pills. */}
          {splits.length > 0 && (
            <section aria-labelledby="splits-heading" style={at(3)} className="enter mt-12 lg:mt-2">
              <div className="flex items-baseline justify-between gap-4">
                <h2 id="splits-heading" className="text-[24px] sm:text-[28px]">Splits</h2>
                <div className="flex gap-4 text-sm" role="group" aria-label="Split unit">
                  {(["miles", "km"] as const).map((u) => (
                    <button
                      key={u}
                      onClick={() => setSplitUnit(u)}
                      aria-pressed={splitUnit === u}
                      className={`min-h-11 transition-colors ${
                        splitUnit === u ? "text-foreground underline underline-offset-4" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {u === "miles" ? "Miles" : "Km"}
                    </button>
                  ))}
                </div>
              </div>
              <table className="mt-2 w-full text-[15px]">
                <thead>
                  <tr className="text-[13px] text-muted-foreground">
                    <th className="pb-2 text-left font-medium">{splitUnit === "miles" ? "Mile" : "Km"}</th>
                    <th className="pb-2 text-right font-medium">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {splits.map((split, index) => (
                    <tr key={index} className={`border-t border-border ${split.isFinish ? "font-semibold" : ""}`}>
                      <td className="py-2">
                        <span className="font-mono tabular-nums">{split.label}</span>
                        {split.checkpoint && <span className="ml-2 text-sm font-medium text-accent">{split.checkpoint}</span>}
                        {split.isFinish && <span className="ml-2 text-sm">Finish</span>}
                      </td>
                      <td className="py-2 text-right font-mono tabular-nums">{plainClock(split.cumulativeTime)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </div>
      </div>

      <SuiteFooter />
    </div>
  );
}
