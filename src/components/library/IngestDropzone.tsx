import { useState, useCallback } from 'react';
import { Upload, FileText, BookOpen } from 'lucide-react';

interface IngestDropzoneProps {
  onFilesSelected: (files: File[]) => void;
  disabled?: boolean;
}

export function IngestDropzone({ onFilesSelected, disabled }: IngestDropzoneProps) {
  const [dragging, setDragging] = useState(false);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    const files = Array.from(e.dataTransfer.files).filter(
      f => f.name.endsWith('.pdf') || f.name.endsWith('.zim')
    );
    if (files.length > 0) onFilesSelected(files);
  }, [disabled, onFilesSelected]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 0) onFilesSelected(files);
    e.target.value = '';
  };

  return (
    <div
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`relative border-2 border-dashed p-8 text-center transition-colors ${
        dragging
          ? 'border-amber-500 bg-amber-500/5'
          : 'border-zinc-700 hover:border-zinc-600'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <input
        type="file"
        accept=".pdf,.zim"
        multiple
        onChange={handleFileInput}
        disabled={disabled}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
      />
      <div className="flex flex-col items-center gap-3">
        <Upload size={24} className={dragging ? 'text-amber-400' : 'text-zinc-600'} />
        <div>
          <div className="font-mono text-sm text-zinc-300">DROP FILES HERE OR CLICK TO SELECT</div>
          <div className="font-mono text-xs text-zinc-600 mt-1">Accepts .PDF and .ZIM files</div>
        </div>
        <div className="flex items-center gap-4 mt-2">
          <div className="flex items-center gap-1.5 font-mono text-xs text-zinc-600">
            <FileText size={12} />
            <span>.PDF Technical Documents</span>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-xs text-zinc-600">
            <BookOpen size={12} />
            <span>.ZIM Kiwix Archives</span>
          </div>
        </div>
      </div>
    </div>
  );
}
