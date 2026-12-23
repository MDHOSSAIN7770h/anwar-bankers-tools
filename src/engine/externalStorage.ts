import {
  AmlAlert,
  AuditLogEntry,
  ClientRecord,
  CreditApplication,
  DisputeCase,
  GuardrailPolicy,
  HitlQueueItem,
  KycCase,
  LockerRecord,
  OnlineSkillJob,
  PaymentException,
  ReconBreak,
  RegulatoryComplaint,
  RmClientBrief,
  SavedCompletedTask,
  ServiceTicket,
  SocialMediaButtonEntry,
  StudyBookRequestItem,
  TrainingRecordItem,
  WorkflowRun,
} from '../types/banking';

export interface ExternalStorageStatus {
  connected: boolean;
  driveRoot: string;
  dataRoot: string;
  error?: string;
  paths?: {
    database: string;
    auditLedger: string;
    documents: string;
    backups: string;
    exports: string;
  };
  disk?: {
    label: string;
    size: number;
    free: number;
    fs: string;
  } | null;
  stateSizeBytes?: number;
  lastSavedAt?: string | null;
  auditCount?: number;
  auditSizeBytes?: number;
  backupCount?: number;
  documentCount?: number;
  exportCount?: number;
}

export interface PersistedBankingState {
  officerName: string;
  officerRole: string;
  policy: GuardrailPolicy;
  kycCases: KycCase[];
  creditApps: CreditApplication[];
  serviceTickets: ServiceTicket[];
  paymentExceptions: PaymentException[];
  disputes: DisputeCase[];
  amlAlerts: AmlAlert[];
  reconBreaks: ReconBreak[];
  rmBriefs: RmClientBrief[];
  complaints: RegulatoryComplaint[];
  hitlQueue: HitlQueueItem[];
  recentRuns: WorkflowRun[];
  clients?: ClientRecord[];
  lockers?: LockerRecord[];
  completedTasks?: SavedCompletedTask[];
  trainingRecords?: TrainingRecordItem[];
  onlineSkillJobs?: OnlineSkillJob[];
  socialMediaButtons?: SocialMediaButtonEntry[];
  studyBookRequests?: StudyBookRequestItem[];
}

const STATIC_FALLBACK_STATE_KEY = 'aegisdesk_static_state_v1';

export async function loadFromExternalDrive(): Promise<{
  state: PersistedBankingState | null;
  auditEntries: AuditLogEntry[];
  status: ExternalStorageStatus;
} | null> {
  try {
    const res = await fetch('/api/data');
    if (res.ok) {
      const data = await res.json();
      return {
        state: data.state ?? null,
        auditEntries: Array.isArray(data.auditEntries) ? data.auditEntries : [],
        status: data.status,
      };
    }
  } catch {
    // Fall through to GitHub Pages / static JSON + localStorage fallback
  }

  let fallbackState: PersistedBankingState | null = null;
  try {
    const sRes = await fetch('./data/aegisdesk-state.json');
    if (sRes.ok) {
      const raw = await sRes.json();
      fallbackState = raw && raw.state ? raw.state : raw;
    }
  } catch {
    // ignore
  }

  try {
    const localSaved = localStorage.getItem(STATIC_FALLBACK_STATE_KEY);
    if (localSaved) {
      const parsed = JSON.parse(localSaved);
      if (parsed && typeof parsed === 'object') {
        fallbackState = fallbackState ? { ...fallbackState, ...parsed } : parsed;
      }
    }
  } catch {
    // ignore
  }

  if (fallbackState) {
    return {
      state: fallbackState,
      auditEntries: [],
      status: {
        connected: true,
        driveRoot: 'GitHub Cloud Sync',
        dataRoot: './data/aegisdesk-state.json',
      },
    };
  }
  return null;
}

export async function saveStateToExternalDrive(
  state: PersistedBankingState
): Promise<ExternalStorageStatus | null> {
  try {
    localStorage.setItem(STATIC_FALLBACK_STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
  try {
    const res = await fetch('/api/data', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.status ?? null;
  } catch {
    return null;
  }
}

export async function appendAuditToExternalDrive(
  entries: AuditLogEntry[]
): Promise<boolean> {
  try {
    const res = await fetch('/api/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entries }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function saveDocumentToExternalDrive(doc: {
  caseId: string;
  fileName: string;
  docType: string;
  mimeType?: string;
  sizeBytes?: number;
  base64Data?: string;
  confidence: number;
  extractedFields: Record<string, unknown>;
}): Promise<{ path?: string; status?: ExternalStorageStatus } | null> {
  try {
    const res = await fetch('/api/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(doc),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function createSnapshotBackupOnDriveE(
  state: PersistedBankingState
): Promise<{ ok: boolean; backupPath?: string; status?: ExternalStorageStatus }> {
  try {
    const res = await fetch('/api/backup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state }),
    });
    return await res.json();
  } catch {
    return { ok: false };
  }
}

export async function saveAuditExportToDriveE(
  csv: string,
  entries: AuditLogEntry[]
): Promise<{ ok: boolean; csvPath?: string; jsonPath?: string; status?: ExternalStorageStatus }> {
  try {
    const res = await fetch('/api/export-audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ csv, entries }),
    });
    return await res.json();
  } catch {
    return { ok: false };
  }
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val.toFixed(idx >= 3 ? 1 : 0)} ${units[idx]}`;
}
