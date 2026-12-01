import { useState, useCallback } from 'react';
import { ApiError } from '../client/apiErrorHandler';

export interface UseApiState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
}

export function useApi<T, A extends unknown[]>(
  apiFn: (...args: A) => Promise<T>
) {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    isLoading: false,
    error: null,
  });

  const execute = useCallback(
    async (...args: A): Promise<T | null> => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      try {
        const res = await apiFn(...args);
        setState({ data: res, isLoading: false, error: null });
        return res;
      } catch (err: unknown) {
        const message =
          err instanceof ApiError
            ? err.userMessage
            : err instanceof Error
            ? err.message
            : 'Request failed. Please try again.';
        setState((prev) => ({ ...prev, isLoading: false, error: message }));
        return null;
      }
    },
    [apiFn]
  );

  const reset = useCallback(() => {
    setState({ data: null, isLoading: false, error: null });
  }, []);

  return {
    ...state,
    execute,
    reset,
  };
}
