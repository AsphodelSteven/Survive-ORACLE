import { apiFetch } from './client';
import type { ZimFileInfo, CloneJob, DetectedDevice } from '../types/api';

export function listZimFiles(): Promise<ZimFileInfo[]> {
  return apiFetch<ZimFileInfo[]>('/provision/zim');
}

export function detectDevices(): Promise<DetectedDevice[]> {
  return apiFetch<DetectedDevice[]>('/provision/devices');
}

export function cloneToExternal(sourcePath: string, targetPath: string): Promise<CloneJob> {
  return apiFetch<CloneJob>('/provision/clone', {
    method: 'POST',
    body: JSON.stringify({ source_path: sourcePath, target_path: targetPath }),
  });
}

export function getCloneStatus(jobId: string): Promise<CloneJob> {
  return apiFetch<CloneJob>(`/provision/clone/${jobId}`);
}
