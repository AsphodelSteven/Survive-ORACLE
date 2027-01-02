import { useState, useCallback, useEffect, useRef } from 'react';
import { ingestFile, ingestByPath, getIngestStatus } from '../api/ingest';
import type { IngestJob } from '../types/api';

export function useIngestProgress(onComplete?: () => void) {
  const [jobs, setJobs] = useState<IngestJob[]>([]);
  // store active polling intervals in a ref to clear them on unmount
  const pollingIntervals = useRef<Record<string, ReturnType<typeof setInterval>>>({});
  

  const updateJob = (updated: IngestJob) => {
    setJobs(prev => {
      const idx = prev.findIndex(j => j.job_id === updated.job_id);
      if (idx === -1) return [...prev, updated];
      const next = [...prev];
      next[idx] = updated;
      return next;
    });
  };

  const pollJob = useCallback((jobId: string) => {
    if (pollingIntervals.current[jobId]) {
      clearInterval(pollingIntervals.current[jobId]);
    }

    const interval = setInterval(async () => {
      const clearJobInterval = () => {
        clearInterval(interval);
        delete pollingIntervals.current[jobId];
      };

      try {
        const job = await getIngestStatus(jobId);
        updateJob(job);
        if (job.status === 'done' || job.status === 'error') {
          clearJobInterval();
          if (job.status === 'done') onComplete?.();
        }
      } catch {
        clearJobInterval();
      }
    }, 2000);

    pollingIntervals.current[jobId] = interval;
  }, [onComplete]);

  useEffect(() => {
    return () => {
      Object.values(pollingIntervals.current).forEach(clearInterval);
      pollingIntervals.current = {};
    };
  }, []);

  const ingestUpload = useCallback(async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      const job = await ingestFile(formData);
      updateJob(job);
      pollJob(job.job_id);
    } catch (e) {
      const errJob: IngestJob = {
        job_id: Math.random().toString(36).slice(2),
        file_path: '',
        file_name: file.name,
        source_type: file.name.endsWith('.zim') ? 'zim' : 'pdf',
        status: 'error',
        progress_pct: 0,
        message: '',
        error: String(e),
      };
      updateJob(errJob);
    }
  }, [pollJob]);

  const ingestPath = useCallback(async (filePath: string, sourceType: 'pdf' | 'zim') => {
    try {
      const job = await ingestByPath(filePath, sourceType);
      updateJob(job);
      pollJob(job.job_id);
    } catch (e) {
      const errJob: IngestJob = {
        job_id: Math.random().toString(36).slice(2),
        file_path: filePath,
        file_name: filePath.split(/[/\\]/).pop() ?? filePath,
        source_type: sourceType,
        status: 'error',
        progress_pct: 0,
        message: '',
        error: String(e),
      };
      updateJob(errJob);
    }
  }, [pollJob]);

  const clearCompleted = useCallback(() => {
    setJobs(prev => prev.filter(j => j.status === 'running' || j.status === 'pending'));
  }, []);

  return { jobs, ingestUpload, ingestPath, clearCompleted };
}
