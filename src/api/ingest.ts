import { apiFetch } from './client';
import type { IngestJob } from '../types/api';

export function ingestFile(formData: FormData): Promise<IngestJob> {
  return apiFetch<IngestJob>('/ingest/upload', {
    method: 'POST',
    headers: {},
    body: formData,
  });
}

export function ingestByPath(filePath: string, sourceType: 'pdf' | 'zim'): Promise<IngestJob> {
  return apiFetch<IngestJob>('/ingest/path', {
    method: 'POST',
    body: JSON.stringify({ file_path: filePath, source_type: sourceType }),
  });
}

export function getIngestStatus(jobId: string): Promise<IngestJob> {
  return apiFetch<IngestJob>(`/ingest/status/${jobId}`);
}

