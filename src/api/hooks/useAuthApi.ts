import { useState, useCallback } from 'react';
import { authApiService, AuthMeResponse } from '../services/auth/authApiService';
import { ApiError } from '../client/apiErrorHandler';

export function useAuthApi() {
  const [profile, setProfile] = useState<AuthMeResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCurrentUser = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const me = await authApiService.getMe();
      setProfile(me);
      return me;
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError ? err.userMessage : 'Unable to verify session.';
      setError(msg);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { profile, isLoading, error, fetchCurrentUser };
}
