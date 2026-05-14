import { apiFetch } from './client';
import type { IndexStats, IndexedSource } from '../types/api';

export function getIndexStats(): Promise<IndexStats> {
  return apiFetch<IndexStats>('/index/stats');
}

export function deleteSource(sourceId: string): Promise<{ ok: boolean }> {
  return apiFetch<{ ok: boolean }>(`/sources/${sourceId}`, { method: 'DELETE' });
}

export function listSources(): Promise<IndexedSource[]> {
  return apiFetch<IndexedSource[]>('/sources');
}
