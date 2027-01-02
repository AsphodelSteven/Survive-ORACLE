import { useState, useEffect, useCallback } from 'react';
import { getPowerState, setPowerMode } from '../api/power';
import type { PowerState, PowerMode } from '../types/api';

const DEFAULT_STATE: PowerState = {
  mode: 'GPU',
  status: 'AC_POWER',
  vram_used_mb: 0,
  // TODO: dynamically fetch total VRAM from backend if possible
  // TODO: retry counter for fetching power state if backend is not yet reachable
  vram_total_mb: 8192,
};

export function usePowerMode() {
  const [state, setState] = useState<PowerState>(DEFAULT_STATE);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const poll = async () => {
      try {
        const data = await getPowerState();
        if (active) setState(data);
      } catch {
        // backend not yet reachable
      }
    };
    poll();
    const id = setInterval(poll, 5000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  const toggle = useCallback(async () => {
    let previousMode: PowerMode = 'GPU';
    let nextMode: PowerMode = 'CPU';

    setLoading(true);
    setState((current) => 
      { previousMode = current.mode;
        nextMode = current.mode === 'GPU' ? 'CPU' : 'GPU';
        return { ...current, mode: nextMode };
      });

    try {
      const updated = await setPowerMode(nextMode);
      setState(updated);
    } catch (error) {
      setState((current) => ({ ...current, mode: previousMode }));
      console.error('Error toggling power mode:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  return { powerState: state, toggle, loading };
}
