interface SourceBadgeProps {
  type: 'pdf' | 'zim';
}

export function SourceBadge({ type }: SourceBadgeProps) {
  if (type === 'pdf') {
    return (
      <span className="font-mono text-xs px-1.5 py-0.5 border border-zinc-600 text-zinc-400 uppercase tracking-wider">
        PDF
      </span>
    );
  }
  return (
    <span className="font-mono text-xs px-1.5 py-0.5 border border-amber-700 text-amber-600 uppercase tracking-wider">
      ZIM
    </span>
  );
}
