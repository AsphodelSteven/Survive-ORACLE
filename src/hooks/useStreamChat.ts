import { useState, useCallback, useRef } from 'react';
import { streamChat } from '../api/chat';
import type { ChatMessage, CitationBlock } from '../types/api';

function makeId() {
  return Math.random().toString(36).slice(2);
}

export function useStreamChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(async (query: string) => {
    const userMsg: ChatMessage = {
      id: makeId(),
      role: 'user',
      content: query,
      timestamp: Date.now(),
    };
    const assistantId = makeId();
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg, assistantMsg]);
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    await streamChat({
      query,
      signal: controller.signal,
      onToken: (text) => {
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantId ? { ...m, content: m.content + text } : m
          )
        );
      },
      onCitations: (citations) => {
        if (!citations) return;
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantId ? { ...m, citations } : m
          )
        );
      },
      onDone: () => {
        setIsStreaming(false);
        abortRef.current = null;
      },
      onError: (err) => {
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantId
              ? { ...m, content: m.content || `[Error: ${err}]` }
              : m
          )
        );
        setIsStreaming(false);
        abortRef.current = null;
      },
    });
  }, []);

  const abort = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return { messages, isStreaming, sendMessage, abort, clearMessages };
}
