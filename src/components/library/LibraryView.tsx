import { useState } from 'react';
import { Database, HardDrive } from 'lucide-react';
import { IndexedTab } from './IndexedTab';
import { IngestDropzone } from './IngestDropzone';
import { IngestProgressRow } from './IngestProgressRow';
import { ProvisioningTab } from '../provisioning/ProvisioningTab';
import { useIngestProgress } from '../../hooks/useIngestProgress';
import type { IndexStats } from '../../types/api';

type Tab = 'indexed' | 'provisioning';

interface LibraryViewProps {
  stats: IndexStats;
  onRefresh: () => void;
}

export function LibraryView({ stats, onRefresh }: LibraryViewProps) {
  const [activeTab, setActiveTab] = useState<Tab>('indexed');
  const { jobs, ingestUpload, clearCompleted } = useIngestProgress(onRefresh);

  const activeJobs = jobs.filter(j => j.status === 'running' || j.status === 'pending');

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-1 px-4 py-3 border-b border-zinc-800 flex-shrink-0">
        <button
          onClick={() => setActiveTab('indexed')}
          className={`flex items-center gap-1.5 font-mono text-xs tracking-wider px-3 py-1.5 border transition-colors ${
            activeTab === 'indexed'
              ? 'border-amber-600 text-amber-400 bg-amber-500/5'
              : 'border-zinc-700 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300'
          }`}
        >
          <Database size={11} />
          INDEXED SOURCES
          {stats.total_sources > 0 && (
            <span className="bg-zinc-800 text-zinc-400 font-mono text-xs px-1.5 py-0.5 rounded-sm">
              {stats.total_sources}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('provisioning')}
          className={`flex items-center gap-1.5 font-mono text-xs tracking-wider px-3 py-1.5 border transition-colors ${
            activeTab === 'provisioning'
              ? 'border-amber-600 text-amber-400 bg-amber-500/5'
              : 'border-zinc-700 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300'
          }`}
        >
          <HardDrive size={11} />
          PROVISIONING
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === 'indexed' && (
          <div className="p-4 space-y-4">
            <IngestDropzone
              onFilesSelected={files => files.forEach(ingestUpload)}
              disabled={activeJobs.length > 0}
            />

            {jobs.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs text-zinc-500 tracking-wider">INGEST QUEUE</span>
                  {jobs.some(j => j.status === 'done' || j.status === 'error') && (
                    <button
                      onClick={clearCompleted}
                      className="font-mono text-xs text-zinc-600 hover:text-zinc-300 transition-colors"
                    >
                      CLEAR COMPLETED
                    </button>
                  )}
                </div>
                <div className="space-y-2">
                  {jobs.map(job => <IngestProgressRow key={job.job_id} job={job} />)}
                </div>
              </div>
            )}

            <IndexedTab sources={stats.sources} onRefresh={onRefresh} />
          </div>
        )}

        {activeTab === 'provisioning' && (
          <div className="p-4">
            <ProvisioningTab />
          </div>
        )}
      </div>
    </div>
  );
}
