import { apiFetch } from './client';
import type { PowerState, PowerMode } from '../types/api';

export function getPowerState(): Promise<PowerState> {
  return apiFetch<PowerState>('/power');
}

export function setPowerMode(mode: PowerMode): Promise<PowerState> {
  return apiFetch<PowerState>('/power', {
    method: 'POST',
    body: JSON.stringify({ mode }),
  });
}
