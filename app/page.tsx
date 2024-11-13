"use client";

import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";

// Utility functions for time conversion
const timeUtils = {
  toSeconds: (timeStr: string): number => {
    const parts = timeStr.split(":").map(Number);
    if (parts.length === 2) {
      const [minutes, seconds] = parts;
      return minutes * 60 + seconds;
    }
    const [hours, minutes, seconds] = parts;
    return hours * 3600 + minutes * 60 + seconds;
  },

  toPaceString: (totalSeconds: number): string => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.round(totalSeconds % 60);
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}`;
  },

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

// Conversion utilities
const conversionUtils = {
  mileToKm: (miles: number): number => miles * 1.60934,
  kmToMile: (kilometers: number): number => kilometers / 1.60934,
};

const Converter = () => {
  const [time, setTime] = useState("00:21:00");
  const [distanceMiles, setDistanceMiles] = useState(3.0);
  const [distanceKm, setDistanceKm] = useState(conversionUtils.mileToKm(3.0));
  const [pace, setPace] = useState("07:00");
  const [kmPace, setKmPace] = useState("04:21");

  // Synchronize kilometers when miles change
  useEffect(() => {
    setDistanceKm(
      parseFloat(conversionUtils.mileToKm(distanceMiles).toFixed(3))
    );
  }, [distanceMiles]);

  // Synchronize miles when kilometers change
  useEffect(() => {
    setDistanceMiles(
      parseFloat(conversionUtils.kmToMile(distanceKm).toFixed(3))
    );
  }, [distanceKm]);

  const handleInputChange = {
    time: (e: React.ChangeEvent<HTMLInputElement>) => setTime(e.target.value),
    distanceMiles: (e: React.ChangeEvent<HTMLInputElement>) =>
      setDistanceMiles(parseFloat(e.target.value) || 0),
    distanceKm: (e: React.ChangeEvent<HTMLInputElement>) =>
      setDistanceKm(parseFloat(e.target.value) || 0),
    pace: (e: React.ChangeEvent<HTMLInputElement>) => setPace(e.target.value),
    kmPace: (e: React.ChangeEvent<HTMLInputElement>) =>
      setKmPace(e.target.value),
  };

  const handleBlur = {
    timeOrDistance: () => {
      const timeSeconds = timeUtils.toSeconds(time);
      const paceSeconds = Math.round(timeSeconds / distanceMiles);
      setPace(timeUtils.toPaceString(paceSeconds));
      setKmPace(timeUtils.toPaceString(Math.round(paceSeconds / 1.60934)));
    },
    pace: () => {
      const paceSeconds = timeUtils.toSeconds(pace);
      setKmPace(timeUtils.toPaceString(Math.round(paceSeconds / 1.60934)));
      const totalSeconds = Math.round(paceSeconds * distanceMiles);
      setTime(timeUtils.toTimeString(totalSeconds));
    },
    kmPace: () => {
      const kmPaceSeconds = timeUtils.toSeconds(kmPace);
      const milePaceSeconds = Math.round(kmPaceSeconds * 1.60934);
      setPace(timeUtils.toPaceString(milePaceSeconds));
      const totalSeconds = Math.round(milePaceSeconds * distanceMiles);
      setTime(timeUtils.toTimeString(totalSeconds));
    },
  };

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
      label: "Distance (miles)",
      value: distanceMiles,
      onChange: handleInputChange.distanceMiles,
      onBlur: handleBlur.timeOrDistance,
      type: "number",
      step: "0.01",
      placeholder: "Distance in miles",
    },
    {
      label: "Distance (km)",
      value: distanceKm,
      onChange: handleInputChange.distanceKm,
      onBlur: handleBlur.timeOrDistance,
      type: "number",
      step: "0.01",
      placeholder: "Distance in kilometers",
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
    <div className="w-full px-4">
      {inputFields.map((field, index) => (
        <div key={index} className="mb-4 w-full">
          <label className="text-sm font-medium text-muted-foreground mb-1 block">
            {field.label}
          </label>
          <Input {...field} className="w-full h-16 text-2xl" />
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
