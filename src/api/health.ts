import { apiFetch } from './client';
import type { HealthStatus } from '../types/api';

export function getHealth(): Promise<HealthStatus> {
  return apiFetch<HealthStatus>('/health');
}
