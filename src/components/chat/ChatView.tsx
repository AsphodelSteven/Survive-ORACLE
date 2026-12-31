import { useEffect, useRef } from 'react';
import { MessageBubble } from './MessageBubble';
import { QueryInput } from './QueryInput';
import { Terminal } from 'lucide-react';
import type { ChatMessage } from '../../types/api';

interface ChatViewProps {
  messages: ChatMessage[];
  isStreaming: boolean;
  onSend: (query: string) => void;
  onAbort: () => void;
  onClear: () => void;
}

export function ChatView({ messages, isStreaming, onSend, onAbort, onClear }: ChatViewProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-zinc-800 flex-shrink-0">
        <Terminal size={13} className="text-amber-500" />
        <span className="font-mono text-xs tracking-wider text-zinc-400">QUERY TERMINAL</span>
        {isStreaming && (
          <div className="flex items-center gap-1.5 ml-auto">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse-amber" />
            <span className="font-mono text-xs text-amber-600 tracking-wider">GENERATING</span>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <div className="border border-zinc-800 p-6 max-w-md text-center">
              <div className="font-mono text-xs text-amber-600 tracking-widest mb-3">ORACLE RAG SYSTEM READY</div>
              <div className="font-mono text-xs text-zinc-600 leading-relaxed">
                Submit a query to retrieve context from indexed documents and generate a cited response via Llama-3.
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-left">
                {[
                  'What is the maintenance procedure for...',
                  'Summarize the article on...',
                  'Compare the specifications of...',
                  'What does RFC 4251 state about...',
                ].map((hint, i) => (
                  <button
                    key={i}
                    onClick={() => onSend(hint)}
                    className="font-mono text-xs text-zinc-600 hover:text-zinc-300 border border-zinc-800 hover:border-zinc-700 px-2 py-1.5 text-left transition-colors"
                  >
                    {hint}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, idx) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isStreaming={isStreaming && idx === messages.length - 1 && msg.role === 'assistant'}
              />
            ))}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      <QueryInput
        onSend={onSend}
        onAbort={onAbort}
        onClear={onClear}
        isStreaming={isStreaming}
      />
    </div>
  );
}
