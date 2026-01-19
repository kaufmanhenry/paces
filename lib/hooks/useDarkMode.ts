import { useEffect, useState } from "react";

/**
 * Hook to manage dark mode with localStorage persistence
 */
export function useDarkMode(): [boolean, () => void] {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize from localStorage or system preference
  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const stored = localStorage.getItem("paces-dark-mode");
    if (stored !== null) {
      setIsDarkMode(stored === "true");
    } else {
      // Check system preference
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setIsDarkMode(prefersDark);
    }
    setIsInitialized(true);
  }, []);

  // Apply dark mode class to document
  useEffect(() => {
    if (!isInitialized || typeof window === "undefined") {
      return;
    }

    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    localStorage.setItem("paces-dark-mode", String(isDarkMode));
  }, [isDarkMode, isInitialized]);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  return [isDarkMode, toggleDarkMode];
}
