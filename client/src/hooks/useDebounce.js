import { useState, useEffect } from 'react';

/**
 * Custom hook to debounce rapidly changing values (e.g. search bar input).
 * @param {any} value - Value to debounce
 * @param {number} delay - Debounce delay in milliseconds
 */
export const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;
