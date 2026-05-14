import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { IndexPanel } from './IndexPanel';
import type { IndexStats } from '../../types/api';

interface SidebarProps {
  stats: IndexStats;
  loading: boolean;
  onRefresh: () => void;
}

export function Sidebar({ stats, loading, onRefresh }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`flex flex-col border-r border-zinc-800 bg-zinc-950 transition-all duration-200 relative ${
        collapsed ? 'w-10' : 'w-56'
      }`}
    >
      {collapsed ? (
        <div className="flex flex-col items-center py-3 gap-3">
          <button
            onClick={() => setCollapsed(false)}
            className="text-zinc-600 hover:text-zinc-300 transition-colors"
          >
            <ChevronRight size={14} />
          </button>
          <div
            className="font-mono text-xs text-zinc-700 tracking-widest"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            INDEX
          </div>
        </div>
      ) : (
        <>
          <IndexPanel stats={stats} loading={loading} onRefresh={onRefresh} />
          <button
            onClick={() => setCollapsed(true)}
            className="absolute top-2 -right-3 w-6 h-6 bg-zinc-900 border border-zinc-700 flex items-center justify-center text-zinc-600 hover:text-zinc-300 transition-colors z-10"
          >
            <ChevronLeft size={12} />
          </button>
        </>
      )}
    </aside>
  );
}
