import { useState, useEffect } from 'react';

/**
 * Custom hook to debounce any value (e.g. search input strings, fast filter changes)
 * @param value The value to debounce
 * @param delay Milliseconds to delay updating the debounced value (default: 250ms)
 */
export function useDebounce<T>(value: T, delay: number = 250): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
