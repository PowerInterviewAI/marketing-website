'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError } from '@/lib/api/client';
import { refreshSignedIn } from '@/lib/api/session';

import { useSessionExpired } from './useSessionExpired';

export interface ApiResource<T> {
  data: T | undefined;
  error: ApiError | null;
  loading: boolean;
  /** Fetch again, keeping the current data on screen until the answer arrives. */
  reload: () => void;
}

/**
 * One authenticated read. A 401 is not shown as an error: it means the session is gone, so it
 * goes to sign-in instead. Every other failure is kept for the page to render with a retry.
 */
export function useApi<T>(load: () => Promise<T>): ApiResource<T> {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const onExpired = useSessionExpired();
  const loadRef = useRef(load);
  loadRef.current = load;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    loadRef
      .current()
      .then((value) => {
        if (cancelled) return;
        refreshSignedIn();
        setData(value);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const apiError =
          err instanceof ApiError ? err : new ApiError(0, 'UNKNOWN', String(err ?? 'Error'));
        if (apiError.isUnauthorized) {
          onExpired();
          return;
        }
        setError(apiError);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt, onExpired]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { data, error, loading, reload };
}
