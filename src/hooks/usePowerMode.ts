import { useState, useEffect, useCallback } from 'react';
import { getPowerState, setPowerMode } from '../api/power';
import type { PowerState, PowerMode } from '../types/api';

const DEFAULT_STATE: PowerState = {
  mode: 'GPU',
  status: 'AC_POWER',
  vram_used_mb: 0,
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
    const next: PowerMode = state.mode === 'GPU' ? 'CPU' : 'GPU';
    setLoading(true);
    try {
      const updated = await setPowerMode(next);
      setState(updated);
    } catch {
      // swallow
    } finally {
      setLoading(false);
    }
  }, [state.mode]);

  return { powerState: state, toggle, loading };
}
