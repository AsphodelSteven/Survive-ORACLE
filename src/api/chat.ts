import { API_BASE } from './client';
import type { SSEEvent } from '../types/api';

export interface StreamChatOptions {
  query: string;
  onToken: (text: string) => void;
  onCitations: (citations: SSEEvent['citations']) => void;
  onDone: () => void;
  onError: (err: string) => void;
  signal?: AbortSignal;
}

export async function streamChat(opts: StreamChatOptions): Promise<void> {
  const { query, onToken, onCitations, onDone, onError, signal } = opts;

  const res = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify({ query }),
    signal,
  });

  if (!res.ok || !res.body) {
    onError(`Request failed: ${res.status}`);
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split('\n\n');
    buffer = parts.pop() ?? '';

    for (const part of parts) {
      const line = part.trim();
      if (!line.startsWith('data: ')) continue;
      const jsonStr = line.slice(6);
      try {
        const event: SSEEvent = JSON.parse(jsonStr);
        if (event.type === 'token' && event.text) onToken(event.text);
        else if (event.type === 'citations') onCitations(event.citations);
        else if (event.type === 'done') onDone();
        else if (event.type === 'error' && event.error) onError(event.error);
      } catch {
        // malformed SSE chunk
      }
    }
  }
}
