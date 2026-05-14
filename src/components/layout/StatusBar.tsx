import { Database, Layers, Cpu } from 'lucide-react';
import type { PowerState, IndexStats } from '../../types/api';

interface StatusBarProps {
  powerState: PowerState;
  stats: IndexStats;
}

function VramBar({ used, total }: { used: number; total: number }) {
  const pct = total > 0 ? Math.min((used / total) * 100, 100) : 0;
  const color = pct > 85 ? 'bg-red-500' : pct > 60 ? 'bg-amber-500' : 'bg-amber-400';
  return (
    <div className="flex items-center gap-2">
      <span className="font-mono text-xs text-zinc-500">VRAM</span>
      <div className="w-24 h-1.5 bg-zinc-800 rounded-sm overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="font-mono text-xs text-zinc-400">
        {Math.round(used)}MB / {Math.round(total)}MB
      </span>
    </div>
  );
}

export function StatusBar({ powerState, stats }: StatusBarProps) {
  return (
    <footer className="flex items-center justify-between h-8 px-4 border-t border-zinc-800 bg-zinc-950 flex-shrink-0">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <Database size={10} className="text-zinc-600" />
          <span className="font-mono text-xs text-zinc-500">
            {stats.total_sources} <span className="text-zinc-600">SOURCES</span>
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Layers size={10} className="text-zinc-600" />
          <span className="font-mono text-xs text-zinc-500">
            {stats.total_chunks.toLocaleString()} <span className="text-zinc-600">CHUNKS</span>
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {powerState.mode === 'GPU' ? (
          <VramBar used={powerState.vram_used_mb} total={powerState.vram_total_mb} />
        ) : (
          <div className="flex items-center gap-1.5">
            <Cpu size={10} className="text-zinc-500" />
            <span className="font-mono text-xs text-zinc-500">CPU MODE — GPU UNLOADED</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse-amber" />
          <span className="font-mono text-xs text-zinc-600">LLAMA-3</span>
        </div>
      </div>
    </footer>
  );
}
