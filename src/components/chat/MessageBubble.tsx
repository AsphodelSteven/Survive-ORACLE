import { CitationFooter } from './CitationFooter';
import type { ChatMessage } from '../../types/api';

interface MessageBubbleProps {
  message: ChatMessage;
  isStreaming?: boolean;
}

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function MessageBubble({ message, isStreaming }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end mb-4">
        <div className="max-w-2xl">
          <div className="flex items-center justify-end gap-2 mb-1">
            <span className="font-mono text-xs text-zinc-600">{formatTime(message.timestamp)}</span>
            <span className="font-mono text-xs text-zinc-500 tracking-wider">OPERATOR</span>
          </div>
          <div className="bg-zinc-800 border border-zinc-700 px-4 py-2.5">
            <p className="font-mono text-sm text-zinc-100 leading-relaxed whitespace-pre-wrap">{message.content}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start mb-4">
      <div className="max-w-3xl w-full">
        <div className="flex items-center gap-2 mb-1">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span className="font-mono text-xs text-amber-600 tracking-wider">ORACLE</span>
          </div>
          <span className="font-mono text-xs text-zinc-600">{formatTime(message.timestamp)}</span>
        </div>
        <div className="border border-zinc-800 bg-zinc-900/50 px-4 py-3">
          <div className="font-mono text-sm text-zinc-200 leading-relaxed whitespace-pre-wrap">
            {message.content}
            {isStreaming && <span className="cursor-blink ml-0.5" />}
          </div>
          {message.citations && message.citations.length > 0 && (
            <CitationFooter citations={message.citations} />
          )}
        </div>
      </div>
    </div>
  );
}
