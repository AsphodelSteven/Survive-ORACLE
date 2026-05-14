export type PowerMode = 'GPU' | 'CPU';

export type PowerStatus = 'AC_POWER' | 'BATTERY';

export interface PowerState {
  mode: PowerMode;
  status: PowerStatus;
  vram_used_mb: number;
  vram_total_mb: number;
}

export interface CitationBlock {
  label: string;
  source_type: 'pdf' | 'zim';
  file_path: string;
  page_number: number | null;
  article_title: string | null;
  excerpt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: CitationBlock[];
  timestamp: number;
}

export type SSEEventType = 'token' | 'citations' | 'done' | 'error';

export interface SSEEvent {
  type: SSEEventType;
  text?: string;
  citations?: CitationBlock[];
  error?: string;
}

export interface IndexedSource {
  id: string;
  name: string;
  source_type: 'pdf' | 'zim';
  file_path: string;
  chunk_count: number;
  indexed_at: string;
  size_bytes: number;
}

export interface IndexStats {
  total_sources: number;
  total_chunks: number;
  sources: IndexedSource[];
}

export type IngestStatus = 'pending' | 'running' | 'done' | 'error';

export interface IngestJob {
  job_id: string;
  file_path: string;
  file_name: string;
  source_type: 'pdf' | 'zim';
  status: IngestStatus;
  progress_pct: number;
  message: string;
  error?: string;
}

export interface ZimFileInfo {
  file_name: string;
  file_path: string;
  size_bytes: number;
  language: string | null;
  title: string | null;
  is_indexed: boolean;
}

export interface CloneJob {
  job_id: string;
  source_path: string;
  target_path: string;
  status: 'running' | 'done' | 'error';
  progress_pct: number;
  bytes_transferred: number;
  bytes_total: number;
  message: string;
}

export interface DetectedDevice {
  path: string;
  label: string;
  available_bytes: number;
}

export interface HealthStatus {
  status: 'ok' | 'degraded';
  ollama_reachable: boolean;
  chroma_ok: boolean;
  model: string;
}
