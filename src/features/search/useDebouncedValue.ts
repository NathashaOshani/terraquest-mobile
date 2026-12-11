import { useEffect, useState } from 'react';

export const DEFAULT_SEARCH_DEBOUNCE_MS = 300;

/**
 * Debounces a string value by `delayMs` (default 300ms).
 * Cleans up pending timers on every change and resets immediately when cleared
 * to an empty string so clearing search feels instantaneous.
 */
export function useDebouncedValue(
  value: string,
  delayMs: number = DEFAULT_SEARCH_DEBOUNCE_MS,
): string {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const trimmedEmpty = value.trim().length === 0;
    const timeoutId = setTimeout(
      () => {
        setDebounced(value);
      },
      trimmedEmpty ? 0 : delayMs,
    );

    return () => {
      clearTimeout(timeoutId);
    };
  }, [value, delayMs]);

  return debounced;
}
