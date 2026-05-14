import { Zap, ZapOff, Activity, Cpu, AlertTriangle } from 'lucide-react';
import type { PowerState } from '../../types/api';

interface TopBarProps {
  powerState: PowerState;
  onTogglePower: () => void;
  powerLoading: boolean;
  activeView: 'chat' | 'library';
  onViewChange: (v: 'chat' | 'library') => void;
}

export function TopBar({ powerState, onTogglePower, powerLoading, activeView, onViewChange }: TopBarProps) {
  const isGpu = powerState.mode === 'GPU';
  const isAc = powerState.status === 'AC_POWER';

  return (
    <header className="flex items-center justify-between h-12 px-4 border-b border-zinc-800 bg-zinc-950 flex-shrink-0">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse-amber" />
          <span className="font-mono text-sm font-semibold tracking-widest text-amber-400 text-amber-glow">
            NEXUS RAG
          </span>
        </div>
        <span className="text-zinc-700 text-xs">|</span>
        <span className="font-mono text-xs text-zinc-500 tracking-wider">COMMAND CENTER v1.0</span>
      </div>

      <nav className="flex items-center gap-1">
        <button
          onClick={() => onViewChange('chat')}
          className={`font-mono text-xs tracking-wider px-3 py-1.5 border transition-colors ${
            activeView === 'chat'
              ? 'border-amber-500 text-amber-400 bg-amber-500/10'
              : 'border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200'
          }`}
        >
          QUERY
        </button>
        <button
          onClick={() => onViewChange('library')}
          className={`font-mono text-xs tracking-wider px-3 py-1.5 border transition-colors ${
            activeView === 'library'
              ? 'border-amber-500 text-amber-400 bg-amber-500/10'
              : 'border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200'
          }`}
        >
          LIBRARY
        </button>
      </nav>

      <div className="flex items-center gap-3">
        <div className={`flex items-center gap-1.5 font-mono text-xs ${isAc ? 'text-zinc-400' : 'text-amber-400 animate-pulse-amber'}`}>
          {isAc ? (
            <>
              <Activity size={12} />
              <span className="tracking-wider">AC POWER / GRID STABLE</span>
            </>
          ) : (
            <>
              <AlertTriangle size={12} />
              <span className="tracking-wider">BATTERY / LOW POWER</span>
            </>
          )}
        </div>

        <button
          onClick={onTogglePower}
          disabled={powerLoading}
          className={`flex items-center gap-1.5 font-mono text-xs tracking-wider px-3 py-1.5 border transition-colors ${
            isGpu
              ? 'border-amber-600 text-amber-400 hover:border-amber-400'
              : 'border-zinc-600 text-zinc-400 hover:border-zinc-400'
          } disabled:opacity-50`}
        >
          {isGpu ? <Zap size={12} /> : <ZapOff size={12} />}
          <span>{isGpu ? 'GPU MODE' : 'CPU MODE'}</span>
        </button>
      </div>
    </header>
  );
}
