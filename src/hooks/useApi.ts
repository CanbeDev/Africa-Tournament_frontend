import { useState, useEffect } from 'react';

// Generic hook for API calls with loading and error states
export function useApi<T>(
  apiCall: () => Promise<T>,
  dependencies: any[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await apiCall();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        console.error('API call failed:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, dependencies);

  const refetch = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiCall();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('API call failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, refetch };
}

// Hook for tournament data
export function useTournamentData() {
  const { data: status, loading: statusLoading, error: statusError, refetch: refetchStatus } = useApi(
    () => import('../services/api').then(api => api.tournamentApi.getStatus())
  );

  const { data: stats, loading: statsLoading, error: statsError, refetch: refetchStats } = useApi(
    () => import('../services/api').then(api => api.tournamentApi.getStats())
  );

  const { data: teams, loading: teamsLoading, error: teamsError, refetch: refetchTeams } = useApi(
    () => import('../services/api').then(api => api.teamsApi.getAll())
  );

  const { data: matches, loading: matchesLoading, error: matchesError, refetch: refetchMatches } = useApi(
    () => import('../services/api').then(api => api.matchesApi.getAll())
  );

  const loading = statusLoading || statsLoading || teamsLoading || matchesLoading;
  const error = statusError || statsError || teamsError || matchesError;

  const refetchAll = async () => {
    await Promise.all([
      refetchStatus(),
      refetchStats(),
      refetchTeams(),
      refetchMatches()
    ]);
  };

  return {
    status,
    stats,
    teams: teams?.data || [],
    matches: matches?.data || [],
    loading,
    error,
    refetchAll
  };
}
