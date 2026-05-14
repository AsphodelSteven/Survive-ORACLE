import { FileText, BookOpen } from 'lucide-react';
import type { CitationBlock } from '../../types/api';

interface CitationFooterProps {
  citations: CitationBlock[];
}

export function CitationFooter({ citations }: CitationFooterProps) {
  if (citations.length === 0) return null;

  return (
    <div className="mt-3 pt-3 border-t border-zinc-800">
      <div className="font-mono text-xs text-zinc-600 mb-2 tracking-wider">SOURCES</div>
      <ul className="space-y-2">
        {citations.map((c, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="font-mono text-xs text-amber-600 mt-0.5 flex-shrink-0">{c.label}</span>
            <div className="flex-1 min-w-0">
              {c.source_type === 'pdf' ? (
                <div className="flex items-start gap-1.5">
                  <FileText size={11} className="text-zinc-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-mono text-xs text-zinc-300 break-all">{c.file_path.split('/').pop()}</div>
                    <div className="font-mono text-xs text-zinc-600">
                      Page {c.page_number} — <span className="text-zinc-500">{c.file_path}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-1.5">
                  <BookOpen size={11} className="text-zinc-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-mono text-xs text-zinc-300">{c.article_title}</div>
                    <div className="font-mono text-xs text-zinc-600 break-all">{c.file_path.split('/').pop()}</div>
                  </div>
                </div>
              )}
              {c.excerpt && (
                <div className="mt-1 font-mono text-xs text-zinc-700 italic truncate">
                  &ldquo;{c.excerpt}&rdquo;
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
