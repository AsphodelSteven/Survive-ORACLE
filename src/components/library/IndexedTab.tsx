import { Trash2, RefreshCw, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { SourceBadge } from '../sidebar/SourceBadge';
import { deleteSource } from '../../api/library';
import type { IndexedSource } from '../../types/api';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(1)}GB`;
}

interface IndexedTabProps {
  sources: IndexedSource[];
  onRefresh: () => void;
}

export function IndexedTab({ sources, onRefresh }: IndexedTabProps) {
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (source: IndexedSource) => {
    if (!confirm(`Remove "${source.name}" from index? This cannot be undone.`)) return;
    setDeleting(source.id);
    setError(null);
    try {
      await deleteSource(source.id);
      onRefresh();
    } catch (e) {
      setError(String(e));
    } finally {
      setDeleting(null);
    }
  };

  if (sources.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="font-mono text-xs text-zinc-600">NO DOCUMENTS INDEXED</div>
        <div className="font-mono text-xs text-zinc-700">Drag files into the drop zone above to begin indexing</div>
      </div>
    );
  }

  return (
    <div>
      {error && (
        <div className="flex items-center gap-2 border border-red-900 bg-red-950/30 px-3 py-2 mb-3">
          <AlertCircle size={12} className="text-red-400" />
          <span className="font-mono text-xs text-red-400">{error}</span>
        </div>
      )}
      <table className="w-full">
        <thead>
          <tr className="border-b border-zinc-800">
            {['TYPE', 'NAME', 'CHUNKS', 'SIZE', 'INDEXED', ''].map(h => (
              <th key={h} className="font-mono text-xs text-zinc-600 tracking-wider text-left px-3 py-2">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sources.map(src => (
            <tr key={src.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/30 transition-colors">
              <td className="px-3 py-2.5">
                <SourceBadge type={src.source_type} />
              </td>
              <td className="px-3 py-2.5">
                <div className="font-mono text-xs text-zinc-200 max-w-xs truncate">{src.name}</div>
                <div className="font-mono text-xs text-zinc-700 max-w-xs truncate">{src.file_path}</div>
              </td>
              <td className="px-3 py-2.5 font-mono text-xs text-zinc-400">{src.chunk_count.toLocaleString()}</td>
              <td className="px-3 py-2.5 font-mono text-xs text-zinc-400">{formatBytes(src.size_bytes)}</td>
              <td className="px-3 py-2.5 font-mono text-xs text-zinc-500">
                {new Date(src.indexed_at).toLocaleDateString()}
              </td>
              <td className="px-3 py-2.5">
                <button
                  onClick={() => handleDelete(src)}
                  disabled={deleting === src.id}
                  className="text-zinc-700 hover:text-red-400 transition-colors disabled:opacity-50"
                >
                  {deleting === src.id ? (
                    <RefreshCw size={13} className="animate-spin" />
                  ) : (
                    <Trash2 size={13} />
                  )}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
