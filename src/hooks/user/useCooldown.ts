'use client';

import { useCallback, useEffect, useState } from 'react';

/** Seconds left before an action may run again, ticking down once a second. */
export function useCooldown(seconds: number) {
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (left <= 0) return;
    const timer = window.setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [left]);

  const start = useCallback(() => setLeft(seconds), [seconds]);

  return { left, start, ready: left <= 0 };
}
