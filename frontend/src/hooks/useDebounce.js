import { useState, useEffect } from "react";

/**
 * Custom hook to debounce any rapidly changing value (e.g., search input keystrokes).
 * 
 * HOW DEBOUNCING WORKS:
 * 1. As the user types in the search box, `value` updates on every single keystroke.
 * 2. Instead of triggering an API call immediately, a timer (`setTimeout`) is scheduled.
 * 3. If the user types another character before `delay` (e.g., 400ms) elapses, the `useEffect` cleanup
 *    function executes `clearTimeout(handler)`, cancelling the previous timer.
 * 4. Only when the user stops typing for the full `delay` duration, the timer elapses and updates `debouncedValue`.
 * 5. This ensures we make only 1 API call per search action instead of N calls for N keystrokes.
 * 
 * @param {*} value - The raw input value to debounce
 * @param {number} delay - Debounce delay in milliseconds (default: 400ms)
 * @returns {*} The debounced value
 */
export function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Set a timer to update debouncedValue after the specified delay
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cancel the timer if value changes (user is still typing) or component unmounts
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default useDebounce;
