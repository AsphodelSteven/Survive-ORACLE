import { CheckCircle, XCircle, Loader2, Clock } from 'lucide-react';
import type { IngestJob } from '../../types/api';

interface IngestProgressRowProps {
  job: IngestJob;
}

export function IngestProgressRow({ job }: IngestProgressRowProps) {
  const isZim = job.source_type === 'zim';

  return (
    <div className="border border-zinc-800 p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={`font-mono text-xs px-1.5 py-0.5 border ${
            isZim ? 'border-amber-700 text-amber-600' : 'border-zinc-600 text-zinc-400'
          }`}>
            {isZim ? 'ZIM' : 'PDF'}
          </span>
          <span className="font-mono text-xs text-zinc-300 truncate max-w-xs">{job.file_name}</span>
        </div>
        <div>
          {job.status === 'done' && <CheckCircle size={14} className="text-green-500" />}
          {job.status === 'error' && <XCircle size={14} className="text-red-500" />}
          {job.status === 'running' && <Loader2 size={14} className="text-amber-400 animate-spin" />}
          {job.status === 'pending' && <Clock size={14} className="text-zinc-600" />}
        </div>
      </div>

      <div className="w-full bg-zinc-800 h-1.5 mb-1.5">
        <div
          className={`h-full transition-all duration-300 ${
            job.status === 'done'
              ? 'bg-green-500'
              : job.status === 'error'
              ? 'bg-red-500'
              : 'bg-amber-400'
          }`}
          style={{ width: `${job.progress_pct}%` }}
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="font-mono text-xs text-zinc-600">{job.message || job.status.toUpperCase()}</span>
        <span className="font-mono text-xs text-zinc-600">{Math.round(job.progress_pct)}%</span>
      </div>

      {job.error && (
        <div className="mt-1.5 font-mono text-xs text-red-400 border border-red-900 px-2 py-1">
          {job.error}
        </div>
      )}
    </div>
  );
}
