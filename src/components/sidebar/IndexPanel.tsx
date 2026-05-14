import { Layers, RefreshCw } from 'lucide-react';
import { SourceBadge } from './SourceBadge';
import type { IndexStats } from '../../types/api';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(1)}GB`;
}

interface IndexPanelProps {
  stats: IndexStats;
  loading: boolean;
  onRefresh: () => void;
}

export function IndexPanel({ stats, loading, onRefresh }: IndexPanelProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-800">
        <div className="flex items-center gap-1.5">
          <Layers size={12} className="text-amber-500" />
          <span className="font-mono text-xs tracking-wider text-zinc-300">CURRENT INDEX</span>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="text-zinc-600 hover:text-zinc-300 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={11} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="flex gap-4 px-3 py-2 border-b border-zinc-800">
        <div>
          <div className="font-mono text-lg font-semibold text-amber-400">{stats.total_sources}</div>
          <div className="font-mono text-xs text-zinc-600">SOURCES</div>
        </div>
        <div>
          <div className="font-mono text-lg font-semibold text-amber-400">{stats.total_chunks.toLocaleString()}</div>
          <div className="font-mono text-xs text-zinc-600">CHUNKS</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {stats.sources.length === 0 ? (
          <div className="px-3 py-6 text-center">
            <div className="font-mono text-xs text-zinc-600">NO SOURCES INDEXED</div>
            <div className="font-mono text-xs text-zinc-700 mt-1">Open Library to add documents</div>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-800/50">
            {stats.sources.map(src => (
              <li key={src.id} className="px-3 py-2.5 hover:bg-zinc-900/50 transition-colors">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="font-mono text-xs text-zinc-200 break-all leading-tight">
                    {src.name}
                  </span>
                  <SourceBadge type={src.source_type} />
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-zinc-600">
                    {src.chunk_count.toLocaleString()} chunks
                  </span>
                  <span className="font-mono text-xs text-zinc-700">
                    {formatBytes(src.size_bytes)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
