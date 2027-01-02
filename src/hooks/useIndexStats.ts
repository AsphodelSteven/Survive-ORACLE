import { useState, useEffect } from 'react';
import { getIndexStats } from '../api/library';
import type { IndexStats } from '../types/api';

const DEFAULT_STATS: IndexStats = {
  total_sources: 0,
  total_chunks: 0,
  sources: [],
};

export function useIndexStats(refreshTrigger = 0) {
  const [stats, setStats] = useState<IndexStats>(DEFAULT_STATS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await getIndexStats();
        if (active) setStats(data);
      } catch (error) {
        console.error('Error fetching index stats:', error);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [refreshTrigger]);

  return { stats, loading };
}
