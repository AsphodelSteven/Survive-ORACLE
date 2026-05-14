import { useState, useRef, KeyboardEvent } from 'react';
import { Send, Square, Trash2 } from 'lucide-react';

interface QueryInputProps {
  onSend: (query: string) => void;
  onAbort: () => void;
  onClear: () => void;
  isStreaming: boolean;
}

export function QueryInput({ onSend, onAbort, onClear, isStreaming }: QueryInputProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    const q = value.trim();
    if (!q || isStreaming) return;
    setValue('');
    onSend(q);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t border-zinc-800 bg-zinc-950 p-3">
      <div className="flex items-stretch gap-2">
        <div className="flex-1 relative border border-zinc-700 focus-within:border-amber-600 transition-colors">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={e => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="ENTER QUERY... (SHIFT+ENTER for newline)"
            rows={3}
            disabled={isStreaming}
            className="w-full bg-transparent font-mono text-sm text-zinc-200 placeholder-zinc-700 px-3 py-2.5 resize-none outline-none disabled:opacity-50"
          />
          <div className="absolute bottom-2 right-2 font-mono text-xs text-zinc-700">
            {value.length > 0 && `${value.length} chars`}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          {isStreaming ? (
            <button
              onClick={onAbort}
              className="flex items-center gap-1.5 font-mono text-xs tracking-wider px-3 py-2 border border-red-700 text-red-400 hover:border-red-500 hover:text-red-300 transition-colors"
            >
              <Square size={12} />
              <span>ABORT</span>
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!value.trim()}
              className="flex items-center gap-1.5 font-mono text-xs tracking-wider px-3 py-2 border border-amber-600 text-amber-400 hover:border-amber-400 hover:text-amber-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send size={12} />
              <span>SEND</span>
            </button>
          )}
          <button
            onClick={onClear}
            disabled={isStreaming}
            className="flex items-center gap-1.5 font-mono text-xs tracking-wider px-3 py-2 border border-zinc-700 text-zinc-500 hover:border-zinc-500 hover:text-zinc-300 transition-colors disabled:opacity-40"
          >
            <Trash2 size={12} />
            <span>CLEAR</span>
          </button>
        </div>
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <span className="font-mono text-xs text-zinc-700">ENTER to send</span>
        <span className="font-mono text-xs text-zinc-800">•</span>
        <span className="font-mono text-xs text-zinc-700">SHIFT+ENTER for newline</span>
      </div>
    </div>
  );
}
