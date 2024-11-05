"use client";

import { Input } from "@/components/ui/input";
import { useState } from "react";

// Utility functions for time conversion
const timeUtils = {
  /**
   * Converts MM:SS or HH:MM:SS format to seconds
   * @param timeStr - Time string in MM:SS or HH:MM:SS format
   * @returns Total seconds
   */
  toSeconds: (timeStr: string): number => {
    const parts = timeStr.split(":").map(Number);
    if (parts.length === 2) {
      const [minutes, seconds] = parts;
      return minutes * 60 + seconds;
    }
    const [hours, minutes, seconds] = parts;
    return hours * 3600 + minutes * 60 + seconds;
  },

  /**
   * Formats seconds to MM:SS
   * @param totalSeconds - Number of seconds to format
   * @returns Formatted string in MM:SS format
   */
  toPaceString: (totalSeconds: number): string => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.round(totalSeconds % 60);
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}`;
  },

  /**
   * Formats seconds to HH:MM:SS
   * @param totalSeconds - Number of seconds to format
   * @returns Formatted string in HH:MM:SS format
   */
  toTimeString: (totalSeconds: number): string => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.round(totalSeconds % 60);
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
      2,
      "0"
    )}:${String(seconds).padStart(2, "0")}`;
  },
};

// Calculator functions for pace/time/distance conversions
const paceCalculator = {
  /**
   * Calculates pace from time and distance
   * @returns Pace in seconds per unit
   */
  calculatePace: (timeSeconds: number, distance: number): number => {
    return Math.round(timeSeconds / distance);
  },

  /**
   * Calculates total time from pace and distance
   * @returns Total time in seconds
   */
  calculateTime: (paceSeconds: number, distance: number): number => {
    return Math.round(paceSeconds * distance);
  },
};

// Add conversion utilities
const conversionUtils = {
  /**
   * Converts mile pace (seconds) to kilometer pace (seconds)
   * @param milePaceSeconds - Pace in seconds per mile
   * @returns Pace in seconds per kilometer
   */
  mileToKmPace: (milePaceSeconds: number): number => {
    return Math.round(milePaceSeconds / 1.60934);
  },

  /**
   * Converts kilometer pace (seconds) to mile pace (seconds)
   * @param kmPaceSeconds - Pace in seconds per kilometer
   * @returns Pace in seconds per mile
   */
  kmToMilePace: (kmPaceSeconds: number): number => {
    return Math.round(kmPaceSeconds * 1.60934);
  }
};

const Converter = () => {
  // Initial values: 3 miles at 7:00 pace = 21:00 total time
  const [time, setTime] = useState("00:21:00");
  const [distance, setDistance] = useState(3.0);
  const [pace, setPace] = useState("07:00");
  const [kmPace, setKmPace] = useState("04:21"); // Initial km pace equivalent to 7:00/mi

  // Input change handlers
  const handleInputChange = {
    time: (e: React.ChangeEvent<HTMLInputElement>) => setTime(e.target.value),
    distance: (e: React.ChangeEvent<HTMLInputElement>) =>
      setDistance(parseFloat(e.target.value) || 0),
    pace: (e: React.ChangeEvent<HTMLInputElement>) => setPace(e.target.value),
    kmPace: (e: React.ChangeEvent<HTMLInputElement>) => setKmPace(e.target.value),
  };

  // Blur handlers for calculations
  const handleBlur = {
    timeOrDistance: () => {
      const timeSeconds = timeUtils.toSeconds(time);
      const paceSeconds = paceCalculator.calculatePace(timeSeconds, distance);
      setPace(timeUtils.toPaceString(paceSeconds));
      setKmPace(timeUtils.toPaceString(conversionUtils.mileToKmPace(paceSeconds)));
    },
    pace: () => {
      const paceSeconds = timeUtils.toSeconds(pace);
      setKmPace(timeUtils.toPaceString(conversionUtils.mileToKmPace(paceSeconds)));
      const totalSeconds = paceCalculator.calculateTime(paceSeconds, distance);
      setTime(timeUtils.toTimeString(totalSeconds));
    },
    kmPace: () => {
      const kmPaceSeconds = timeUtils.toSeconds(kmPace);
      const milePaceSeconds = conversionUtils.kmToMilePace(kmPaceSeconds);
      setPace(timeUtils.toPaceString(milePaceSeconds));
      const totalSeconds = paceCalculator.calculateTime(milePaceSeconds, distance);
      setTime(timeUtils.toTimeString(totalSeconds));
    },
  };

  // Input field configurations
  const inputFields = [
    {
      label: "Time (HH:MM:SS)",
      value: time,
      onChange: handleInputChange.time,
      onBlur: handleBlur.timeOrDistance,
      type: "text",
      placeholder: "HH:MM:SS",
    },
    {
      label: "Distance (miles/km)",
      value: distance,
      onChange: handleInputChange.distance,
      onBlur: handleBlur.timeOrDistance,
      type: "number",
      step: "0.01",
      placeholder: "Distance",
    },
    {
      label: "Pace (MM:SS per mile)",
      value: pace,
      onChange: handleInputChange.pace,
      onBlur: handleBlur.pace,
      type: "text",
      placeholder: "MM:SS",
    },
    {
      label: "Pace (MM:SS per km)",
      value: kmPace,
      onChange: handleInputChange.kmPace,
      onBlur: handleBlur.kmPace,
      type: "text",
      placeholder: "MM:SS",
    },
  ];

  return (
    <div>
      {inputFields.map((field, index) => (
        <div key={index} className="mb-4">
          <label className="text-sm font-medium text-muted-foreground mb-1 block">
            {field.label}
          </label>
          <Input {...field} />
        </div>
      ))}
    </div>
  );
};

export default function Home() {
  return (
    <div className="container flex flex-col items-center justify-center h-screen mx-auto">
      <Converter />
    </div>
  );
}
