import { useState, useEffect } from 'react';
import { RefreshCw, HardDrive, Copy, AlertCircle } from 'lucide-react';
import { listZimFiles, detectDevices, cloneToExternal, getCloneStatus } from '../../api/provision';
import type { ZimFileInfo, DetectedDevice, CloneJob } from '../../types/api';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(1)}GB`;
}

export function ProvisioningTab() {
  const [zimFiles, setZimFiles] = useState<ZimFileInfo[]>([]);
  const [devices, setDevices] = useState<DetectedDevice[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [targetDevice, setTargetDevice] = useState('');
  const [cloneJobs, setCloneJobs] = useState<CloneJob[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [zims, devs] = await Promise.all([listZimFiles(), detectDevices()]);
      setZimFiles(zims);
      setDevices(devs);
      if (devs.length > 0 && !targetDevice) setTargetDevice(devs[0].path);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const toggleSelect = (path: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const pollCloneJob = (jobId: string) => {
    const iv = setInterval(async () => {
      try {
        const job = await getCloneStatus(jobId);
        setCloneJobs(prev => prev.map(j => j.job_id === jobId ? job : j));
        if (job.status === 'done' || job.status === 'error') clearInterval(iv);
      } catch {
        clearInterval(iv);
      }
    }, 1500);
  };

  const handleClone = async () => {
    if (selected.size === 0 || !targetDevice) return;
    setError(null);
    for (const srcPath of selected) {
      try {
        const job = await cloneToExternal(srcPath, targetDevice);
        setCloneJobs(prev => [...prev, job]);
        pollCloneJob(job.job_id);
      } catch (e) {
        setError(String(e));
      }
    }
    setSelected(new Set());
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-mono text-sm text-zinc-200 tracking-wider">ZIM FILE PROVISIONING</div>
          <div className="font-mono text-xs text-zinc-600 mt-0.5">Select files to clone to external device (Raspberry Pi IIAB)</div>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-1.5 font-mono text-xs tracking-wider px-2 py-1.5 border border-zinc-700 text-zinc-500 hover:border-zinc-500 hover:text-zinc-300 transition-colors"
        >
          <RefreshCw size={11} className={loading ? 'animate-spin' : ''} />
          REFRESH
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 border border-red-900 bg-red-950/30 px-3 py-2">
          <AlertCircle size={12} className="text-red-400 flex-shrink-0" />
          <span className="font-mono text-xs text-red-400">{error}</span>
        </div>
      )}

      <div className="border border-zinc-800 p-3">
        <div className="font-mono text-xs text-zinc-500 tracking-wider mb-2">TARGET DEVICE</div>
        <div className="flex items-center gap-2">
          {devices.length > 0 ? (
            <select
              value={targetDevice}
              onChange={e => setTargetDevice(e.target.value)}
              className="flex-1 bg-zinc-900 border border-zinc-700 font-mono text-xs text-zinc-200 px-2 py-1.5 outline-none focus:border-amber-600"
            >
              {devices.map(d => (
                <option key={d.path} value={d.path}>
                  {d.path} — {d.label} ({formatBytes(d.available_bytes)} free)
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={targetDevice}
              onChange={e => setTargetDevice(e.target.value)}
              placeholder="/mnt/sdcard"
              className="flex-1 bg-zinc-900 border border-zinc-700 font-mono text-xs text-zinc-200 placeholder-zinc-700 px-2 py-1.5 outline-none focus:border-amber-600"
            />
          )}
          <div className="flex items-center gap-1.5 font-mono text-xs text-zinc-600">
            <HardDrive size={12} />
            <span>{devices.length} device(s) detected</span>
          </div>
        </div>
      </div>

      <div className="border border-zinc-800">
        <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-800">
          <span className="font-mono text-xs text-zinc-500 tracking-wider">AVAILABLE ZIM FILES</span>
          <span className="font-mono text-xs text-zinc-600">{selected.size} SELECTED</span>
        </div>

        {zimFiles.length === 0 && !loading ? (
          <div className="px-3 py-8 text-center">
            <div className="font-mono text-xs text-zinc-600">NO ZIM FILES FOUND IN DATA DIRECTORY</div>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-800/60">
            {zimFiles.map(zim => (
              <li
                key={zim.file_path}
                onClick={() => toggleSelect(zim.file_path)}
                className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors ${
                  selected.has(zim.file_path)
                    ? 'bg-amber-500/5 border-l-2 border-amber-600'
                    : 'hover:bg-zinc-900/50 border-l-2 border-transparent'
                }`}
              >
                <div className={`w-4 h-4 border flex items-center justify-center flex-shrink-0 transition-colors ${
                  selected.has(zim.file_path) ? 'border-amber-500 bg-amber-500/20' : 'border-zinc-700'
                }`}>
                  {selected.has(zim.file_path) && <div className="w-2 h-2 bg-amber-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-zinc-200 truncate">{zim.file_name}</span>
                    {zim.is_indexed && (
                      <span className="font-mono text-xs text-green-600 border border-green-900 px-1">INDEXED</span>
                    )}
                  </div>
                  <div className="font-mono text-xs text-zinc-600">
                    {zim.title && <span className="mr-2">{zim.title}</span>}
                    {zim.language && <span className="mr-2 text-zinc-700">[{zim.language}]</span>}
                    <span>{formatBytes(zim.size_bytes)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        onClick={handleClone}
        disabled={selected.size === 0 || !targetDevice}
        className="flex items-center gap-2 font-mono text-xs tracking-wider px-4 py-2.5 border border-amber-700 text-amber-400 hover:border-amber-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed w-full justify-center"
      >
        <Copy size={13} />
        CLONE {selected.size > 0 ? `${selected.size} FILE(S)` : 'SELECTED'} TO EXTERNAL
      </button>

      {cloneJobs.length > 0 && (
        <div className="space-y-2">
          <div className="font-mono text-xs text-zinc-500 tracking-wider">CLONE OPERATIONS</div>
          {cloneJobs.map(job => (
            <div key={job.job_id} className="border border-zinc-800 p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs text-zinc-300 truncate">{job.source_path.split('/').pop()}</span>
                <span className={`font-mono text-xs ${
                  job.status === 'done' ? 'text-green-500' :
                  job.status === 'error' ? 'text-red-500' : 'text-amber-400'
                }`}>
                  {job.status.toUpperCase()}
                </span>
              </div>
              <div className="w-full bg-zinc-800 h-1.5 mb-1.5">
                <div
                  className={`h-full transition-all duration-300 ${
                    job.status === 'done' ? 'bg-green-500' :
                    job.status === 'error' ? 'bg-red-500' : 'bg-amber-400'
                  }`}
                  style={{ width: `${job.progress_pct}%` }}
                />
              </div>
              <div className="flex justify-between">
                <span className="font-mono text-xs text-zinc-600">{job.message}</span>
                <span className="font-mono text-xs text-zinc-600">
                  {formatBytes(job.bytes_transferred)} / {formatBytes(job.bytes_total)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
