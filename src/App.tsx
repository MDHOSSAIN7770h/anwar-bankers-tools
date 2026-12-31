import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  UserCheck,
  Landmark,
  Headphones,
  ShieldAlert,
  Scale,
  CheckSquare,
  Link2,
  Sliders,
  Shield,
  Menu,
  X,
  Activity,
  Bell,
  HardDrive,
  Wrench,
  ChevronDown,
  ChevronRight,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  BookOpen,
  GraduationCap,
  Award,
  Briefcase,
  TrendingUp,
  LayoutGrid,
  ArrowLeft,
  PlayCircle,
  ExternalLink,
  PenLine,
  CreditCard,
} from 'lucide-react';
import {
  AmlAlert,
  AuditLogEntry,
  BankerToolId,
  ClientRecord,
  CreditApplication,
  DashboardSubPage,
  DeskCategory,
  DisputeCase,
  GuardrailPolicy,
  HitlQueueItem,
  KycCase,
  KycDocument,
  LockerRecord,
  NavSection,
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
} from './types/banking';
import {
  INITIAL_ONLINE_SKILL_JOBS,
  INITIAL_TRAINING_RECORDS,
} from './data/dashboardDefaults';
import {
  INITIAL_AML_ALERTS,
  INITIAL_CLIENTS,
  INITIAL_COMPLAINTS,
  INITIAL_CREDIT_APPS,
  INITIAL_DISPUTES,
  INITIAL_HITL_QUEUE,
  INITIAL_KYC_CASES,
  INITIAL_LOCKERS,
  INITIAL_PAYMENT_EXCEPTIONS,
  INITIAL_RECON_BREAKS,
  INITIAL_RM_BRIEFS,
  INITIAL_SERVICE_TICKETS,
} from './data/mockBankingData';
import { BANKER_TOOLS_CATALOG } from './data/toolsCatalog';
const ToolsSuiteView = lazy(() =>
  import('./components/ToolsSuiteView').then((m) => ({ default: m.ToolsSuiteView }))
);
const StudyContentView = lazy(() =>
  import('./components/StudyContentView').then((m) => ({ default: m.StudyContentView }))
);
const DashboardView = lazy(() =>
  import('./components/DashboardView').then((m) => ({ default: m.DashboardView }))
);
const AdminJobsManagerView = lazy(() =>
  import('./components/AdminJobsManagerView').then((m) => ({ default: m.AdminJobsManagerView }))
);
const AdminStudyRequestsView = lazy(() =>
  import('./components/AdminStudyRequestsView').then((m) => ({ default: m.AdminStudyRequestsView }))
);
import { GeneratedSocialButtonsStrip } from './components/SocialMediaBar';
import { DEFAULT_GUARDRAIL_POLICY, evaluateGuardrails } from './engine/guardrails';
import { appendAuditEntry, exportAuditAsCsv, verifyAuditChain } from './engine/auditLedger';
import {
  ExternalStorageStatus,
  PersistedBankingState,
  appendAuditToExternalDrive,
  createSnapshotBackupOnDriveE,
  loadFromExternalDrive,
  saveAuditExportToDriveE,
  saveDocumentToExternalDrive,
  saveStateToExternalDrive,
} from './engine/externalStorage';
import {
  WORKFLOW_BLUEPRINTS,
  createWorkflowRunFromBlueprint,
} from './engine/agentWorkflowEngine';
import { DEFAULT_VOICE_CONFIG, VoiceConfig, resolveDialect, speakText, startVoiceRecognition } from './engine/voiceEngine';
import { UI_TEXT, UiLanguage } from './data/bilingualText';
import { ParsedAvatarCommand, parseAvatarCommand } from './engine/avatarCommandExecutor';
import {
  EMPTY_FREE_AI_KEYS,
  FreeAiApiKeys,
  FreeAiServerDiscovery,
  discoverFreeAiServers,
} from './engine/freeAiModels';
import { CompletedJobPayload } from './engine/dynamicJobExecutor';
import { OverviewDashboard } from './components/OverviewDashboard';
const KycDeskView = lazy(() =>
  import('./components/desks/KycDeskView').then((m) => ({ default: m.KycDeskView }))
);
const CreditDeskView = lazy(() =>
  import('./components/desks/CreditDeskView').then((m) => ({ default: m.CreditDeskView }))
);
const ServiceDeskView = lazy(() =>
  import('./components/desks/ServiceDeskView').then((m) => ({ default: m.ServiceDeskView }))
);
const AmlDeskView = lazy(() =>
  import('./components/desks/AmlDeskView').then((m) => ({ default: m.AmlDeskView }))
);
const BackOfficeDeskView = lazy(() =>
  import('./components/desks/BackOfficeDeskView').then((m) => ({ default: m.BackOfficeDeskView }))
);
const HitlQueueView = lazy(() =>
  import('./components/HitlQueueView').then((m) => ({ default: m.HitlQueueView }))
);
const AuditTrailView = lazy(() =>
  import('./components/AuditTrailView').then((m) => ({ default: m.AuditTrailView }))
);
const GuardrailsView = lazy(() =>
  import('./components/GuardrailsView').then((m) => ({ default: m.GuardrailsView }))
);
const WorkflowRunnerDrawer = lazy(() =>
  import('./components/WorkflowRunnerDrawer').then((m) => ({ default: m.WorkflowRunnerDrawer }))
);

const STORAGE_KEY_POLICY = 'aegisdesk_policy_v1';
const STORAGE_KEY_AI_KEYS = 'aegisdesk_free_ai_keys_v1';
const STORAGE_KEY_AI_MODEL = 'aegisdesk_free_ai_model_v1';
const STORAGE_KEY_VOICE = 'aegisdesk_voice_v1';
const STORAGE_KEY_LANG = 'aegisdesk_lang_v1';
const STORAGE_KEY_ADMIN = 'aegisdesk_admin_unlocked_v1';
const STORAGE_KEY_BOOK_REQUESTS = 'aegisdesk_book_requests_v1';
const PORTAL_SESSION_KEY = 'anwar_ai_remember_user_v1';
const PORTAL_COOKIE_KEY = 'anwar_ai_session_v1';
const ADMIN_PASS_SHA256 = 'f1866337682d4bea4e61bcf33f2a2f3d4acd27c32145778ec1c12ade39188611';

function isSessionExpired365(parsed: { role?: string; regDate?: string; expiresAt?: string }): boolean {
  if (!parsed || parsed.role === 'admin') return false;
  const now = new Date();
  const todayUtcMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (parsed.expiresAt) {
    const expMs = Date.parse(String(parsed.expiresAt).slice(0, 10) + 'T00:00:00Z');
    if (!Number.isNaN(expMs) && todayUtcMs >= expMs) return true;
  }
  if (parsed.regDate) {
    const startMs = Date.parse(String(parsed.regDate).slice(0, 10) + 'T00:00:00Z');
    if (!Number.isNaN(startMs) && todayUtcMs - startMs >= 365 * 86400000) return true;
  }
  return false;
}

function hasValidPortalLogin(): boolean {
  try {
    const rawLs = localStorage.getItem(PORTAL_SESSION_KEY);
    if (rawLs) {
      const parsed = JSON.parse(rawLs);
      if (parsed && parsed.role) {
        if (isSessionExpired365(parsed)) {
          localStorage.removeItem(PORTAL_SESSION_KEY);
          return false;
        }
        return true;
      }
    }
  } catch {
    // ignore storage parse error
  }
  try {
    const m = document.cookie.match(new RegExp('(?:^|; )' + PORTAL_COOKIE_KEY + '=([^;]*)'));
    if (m) {
      const parsed = JSON.parse(decodeURIComponent(m[1]));
      if (parsed && parsed.role && !isSessionExpired365(parsed)) return true;
    }
  } catch {
    // ignore cookie parse error
  }
  try {
    if (localStorage.getItem(STORAGE_KEY_ADMIN) === '1') return true;
  } catch {
    // ignore
  }
  return false;
}

function getPortalLoginRedirectUrl(): string {
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    return `http://${window.location.hostname}:8080/?redirect=bankers`;
  }
  return 'https://mdhossain7770h.github.io/anwar-ai-portal/?redirect=bankers';
}

function sha256FallbackHex(ascii: string): string {
  const rightRotate = (value: number, amount: number) => (value >>> amount) | (value << (32 - amount));
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = '';
  const words: number[] = [];
  const bytes = new TextEncoder().encode(ascii);
  const asciiBitLength = bytes.length * 8;
  const hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;
  const isComposite: Record<number, number> = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  const padded = new Uint8Array(bytes.length + 1);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  let i = 0;
  const tmp: number[] = Array.from(padded);
  while (tmp.length % 64 !== 56) tmp.push(0);
  for (i = 0; i < tmp.length; i++) {
    words[i >> 2] |= tmp[i] << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength | 0;
  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];
      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash[7] = hash[6];
      hash[6] = hash[5];
      hash[5] = hash[4];
      hash[4] = (hash[3] + temp1) | 0;
      hash[3] = hash[2];
      hash[2] = hash[1];
      hash[1] = hash[0];
      hash[0] = (temp1 + temp2) | 0;
    }
    for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }
  for (i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

async function sha256Hex(text: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback below
  }
  return sha256FallbackHex(text);
}

export default function App() {
  const [portalLoggedIn, setPortalLoggedIn] = useState<boolean>(() => hasValidPortalLogin());
  const loginRedirectUrl = getPortalLoginRedirectUrl();

  useEffect(() => {
    const verifyOrRedirect = () => {
      const ok = hasValidPortalLogin();
      setPortalLoggedIn(ok);
      if (!ok && typeof window !== 'undefined') {
        window.location.replace(loginRedirectUrl);
      }
    };
    verifyOrRedirect();
    window.addEventListener('focus', verifyOrRedirect);
    window.addEventListener('storage', verifyOrRedirect);
    document.addEventListener('visibilitychange', verifyOrRedirect);
    return () => {
      window.removeEventListener('focus', verifyOrRedirect);
      window.removeEventListener('storage', verifyOrRedirect);
      document.removeEventListener('visibilitychange', verifyOrRedirect);
    };
  }, [loginRedirectUrl]);

  const [section, setSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [voiceDockCollapsed, setVoiceDockCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : true
  );
  const [dashboardDropdownOpen, setDashboardDropdownOpen] = useState(true);
  const [dashboardSubPage, setDashboardSubPage] = useState<DashboardSubPage>('training-record');
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(true);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_ADMIN) === '1';
    } catch {
      return false;
    }
  });
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminPasswordError, setAdminPasswordError] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [pendingAdminSection, setPendingAdminSection] = useState<NavSection | null>(null);
  const [activeTool, setActiveTool] = useState<BankerToolId>('application-writing');

  const [uiLang, setUiLang] = useState<UiLanguage>(() => {
    try {
      return (localStorage.getItem(STORAGE_KEY_LANG) as UiLanguage) || 'en';
    } catch {
      return 'en';
    }
  });

  const [voiceConfig, setVoiceConfig] = useState<VoiceConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_VOICE);
      return saved ? { ...DEFAULT_VOICE_CONFIG, ...JSON.parse(saved) } : DEFAULT_VOICE_CONFIG;
    } catch {
      return DEFAULT_VOICE_CONFIG;
    }
  });

  const t = UI_TEXT[uiLang];

  const handleUiLangChange = (lang: UiLanguage) => {
    setUiLang(lang);
    try {
      localStorage.setItem(STORAGE_KEY_LANG, lang);
    } catch {
      // ignore
    }
  };

  const handleVoiceConfigChange = (cfg: VoiceConfig) => {
    setVoiceConfig(cfg);
    try {
      localStorage.setItem(STORAGE_KEY_VOICE, JSON.stringify(cfg));
    } catch {
      // ignore
    }
  };

  const [officerName, setOfficerName] = useState('MDHOSSAIN');
  const [officerRole, setOfficerRole] = useState('DEVELOPER');

  // Bulletproof JS + CSS viewport mode: guarantees Desktop sidebar & Mobile bottom bar NEVER render together
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(window.innerWidth >= 1024);
    sync();
    mq.addEventListener?.('change', sync);
    window.addEventListener('resize', sync);
    return () => {
      mq.removeEventListener?.('change', sync);
      window.removeEventListener('resize', sync);
    };
  }, []);

  const [policy, setPolicy] = useState<GuardrailPolicy>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_POLICY);
      return saved ? { ...DEFAULT_GUARDRAIL_POLICY, ...JSON.parse(saved) } : DEFAULT_GUARDRAIL_POLICY;
    } catch {
      return DEFAULT_GUARDRAIL_POLICY;
    }
  });

  const [selectedAiModelId, setSelectedAiModelId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_AI_MODEL) || 'auto-free';
    } catch {
      return 'auto-free';
    }
  });

  const [freeAiKeys, setFreeAiKeys] = useState<FreeAiApiKeys>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_AI_KEYS);
      return saved ? { ...EMPTY_FREE_AI_KEYS, ...JSON.parse(saved) } : EMPTY_FREE_AI_KEYS;
    } catch {
      return EMPTY_FREE_AI_KEYS;
    }
  });

  const [serverDiscovery, setServerDiscovery] = useState<FreeAiServerDiscovery>({
    ollamaOnline: false,
    ollamaModels: [],
    pollinationsAvailable: true,
  });

  useEffect(() => {
    discoverFreeAiServers().then(setServerDiscovery);
  }, []);

  // Core banking states (all live & dynamically writable by ANWAR AI jobs + persisted to Drive E:\)
  const [kycCases, setKycCases] = useState<KycCase[]>(INITIAL_KYC_CASES);
  const [creditApps, setCreditApps] = useState<CreditApplication[]>(INITIAL_CREDIT_APPS);
  const [serviceTickets, setServiceTickets] = useState<ServiceTicket[]>(INITIAL_SERVICE_TICKETS);
  const [paymentExceptions, setPaymentExceptions] = useState<PaymentException[]>(INITIAL_PAYMENT_EXCEPTIONS);
  const [disputes, setDisputes] = useState<DisputeCase[]>(INITIAL_DISPUTES);
  const [amlAlerts, setAmlAlerts] = useState<AmlAlert[]>(INITIAL_AML_ALERTS);
  const [reconBreaks, setReconBreaks] = useState<ReconBreak[]>(INITIAL_RECON_BREAKS);
  const [rmBriefs, setRmBriefs] = useState<RmClientBrief[]>(INITIAL_RM_BRIEFS);
  const [complaints, setComplaints] = useState<RegulatoryComplaint[]>(INITIAL_COMPLAINTS);
  const [clients, setClients] = useState<ClientRecord[]>(INITIAL_CLIENTS);
  const [lockers, setLockers] = useState<LockerRecord[]>(INITIAL_LOCKERS);
  const [completedTasks, setCompletedTasks] = useState<SavedCompletedTask[]>([]);
  const [trainingRecords, setTrainingRecords] = useState<TrainingRecordItem[]>(INITIAL_TRAINING_RECORDS);
  const [onlineSkillJobs, setOnlineSkillJobs] = useState<OnlineSkillJob[]>(INITIAL_ONLINE_SKILL_JOBS);
  const [socialMediaButtons, setSocialMediaButtons] = useState<SocialMediaButtonEntry[]>([]);
  const [studyBookRequests, setStudyBookRequests] = useState<StudyBookRequestItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BOOK_REQUESTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [sidebarBookInput, setSidebarBookInput] = useState('');
  const [sidebarBookSaved, setSidebarBookSaved] = useState(false);

  const [hitlQueue, setHitlQueue] = useState<HitlQueueItem[]>(INITIAL_HITL_QUEUE);
  const [highlightedHitlId, setHighlightedHitlId] = useState<string | null>(null);

  const [auditEntries, setAuditEntries] = useState<AuditLogEntry[]>([]);
  const auditRef = useRef<AuditLogEntry[]>([]);

  const [recentRuns, setRecentRuns] = useState<WorkflowRun[]>([]);
  const [activeRun, setActiveRun] = useState<WorkflowRun | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [storageStatus, setStorageStatus] = useState<ExternalStorageStatus | null>(null);
  const [hydratedFromDisk, setHydratedFromDisk] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 4000);
  };

  // Helper to sequentially append tamper-evident SHA-256 audit records + write straight to Drive E:\
  const auditQueuePromise = useRef<Promise<void>>(Promise.resolve());
  const recordAudit = (
    draft: Omit<AuditLogEntry, 'id' | 'sequence' | 'timestamp' | 'previousHash' | 'hash'>
  ) => {
    auditQueuePromise.current = auditQueuePromise.current.then(async () => {
      const nextEntry = await appendAuditEntry(auditRef.current, draft);
      auditRef.current = [nextEntry, ...auditRef.current];
      setAuditEntries(auditRef.current);
      await appendAuditToExternalDrive([nextEntry]);
    });
  };

  // Hydrate all banking state & immutable SHA-256 audit ledger from External Hard Disk Drive E:\ on startup
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const disk = await loadFromExternalDrive();
      if (cancelled) return;

      if (disk?.status) {
        setStorageStatus(disk.status);
      }

      if (disk?.state) {
        if (disk.state.officerName) setOfficerName(disk.state.officerName);
        if (disk.state.officerRole) setOfficerRole(disk.state.officerRole);
        if (disk.state.policy) setPolicy({ ...DEFAULT_GUARDRAIL_POLICY, ...disk.state.policy });
        if (Array.isArray(disk.state.kycCases)) setKycCases(disk.state.kycCases);
        if (Array.isArray(disk.state.creditApps)) setCreditApps(disk.state.creditApps);
        if (Array.isArray(disk.state.serviceTickets)) setServiceTickets(disk.state.serviceTickets);
        if (Array.isArray(disk.state.paymentExceptions)) setPaymentExceptions(disk.state.paymentExceptions);
        if (Array.isArray(disk.state.disputes)) setDisputes(disk.state.disputes);
        if (Array.isArray(disk.state.amlAlerts)) setAmlAlerts(disk.state.amlAlerts);
        if (Array.isArray(disk.state.reconBreaks)) setReconBreaks(disk.state.reconBreaks);
        if (Array.isArray(disk.state.rmBriefs)) setRmBriefs(disk.state.rmBriefs);
        if (Array.isArray(disk.state.complaints)) setComplaints(disk.state.complaints);
        if (Array.isArray(disk.state.clients)) setClients(disk.state.clients);
        if (Array.isArray(disk.state.lockers)) setLockers(disk.state.lockers);
        if (Array.isArray(disk.state.completedTasks)) setCompletedTasks(disk.state.completedTasks);
        if (Array.isArray(disk.state.trainingRecords)) setTrainingRecords(disk.state.trainingRecords);
        if (Array.isArray(disk.state.onlineSkillJobs)) setOnlineSkillJobs(disk.state.onlineSkillJobs);
        if (Array.isArray(disk.state.socialMediaButtons)) setSocialMediaButtons(disk.state.socialMediaButtons);
        if (Array.isArray(disk.state.studyBookRequests)) setStudyBookRequests(disk.state.studyBookRequests);
        if (Array.isArray(disk.state.hitlQueue)) setHitlQueue(disk.state.hitlQueue);
        if (Array.isArray(disk.state.recentRuns)) setRecentRuns(disk.state.recentRuns);
      }

      if (disk && disk.auditEntries.length > 0) {
        auditRef.current = disk.auditEntries;
        setAuditEntries(disk.auditEntries);
      } else if (auditRef.current.length === 0) {
        // First-time boot on Drive E:\ — write cryptographic genesis audit trail
        recordAudit({
          actorType: 'SYSTEM',
          actorName: 'AegisDesk Policy Kernel',
          actorRole: 'Governance Engine',
          category: 'governance',
          action: 'Initialized Banking Guardrails & External Drive E:\\ Storage',
          promptOrTrigger: 'System Startup Bootstrapping (E:\\AegisDesk-Data)',
          toolCall: 'policy_kernel.enforce_locks(sar=true, loans=true, storage="E:\\AegisDesk-Data")',
          dataSources: ['Bank Risk Policy v4.2', 'External Drive E:\\ Transcend'],
          rulesApplied: ['HITL-SEPARATION-01', 'SOX-404-DUAL-CONTROL', 'SHA256-CHAIN-GENESIS'],
          outcome: 'LOGGED',
        });
        recordAudit({
          actorType: 'AI_AGENT',
          actorName: 'AML Triage Copilot',
          actorRole: 'Autonomous Prep Agent',
          category: 'aml',
          action: 'Assembled Alert AML-2026-884 & Pre-Populated FinCEN SAR Draft',
          promptOrTrigger: 'Scheduled TM Alert Trigger: Cash Structuring (<$10K)',
          toolCall: 'reg_reporting.draft_fincen_sar(alert="AML-2026-884")',
          dataSources: ['Core DDA Ledger', 'Branch Teller Cash Logs', 'SWIFT Hub'],
          rulesApplied: ['31 CFR 1020.320', 'STRICT_SAR_HUMAN_LOCK'],
          confidence: 91,
          outcome: 'ESCALATED',
        });
        recordAudit({
          actorType: 'AI_AGENT',
          actorName: 'KYC Remediation Copilot',
          actorRole: 'Autonomous Prep Agent',
          category: 'kyc',
          action: 'Extracted Apex Maritime Docs & Flagged PEP/OFAC + Expired Passport',
          promptOrTrigger: 'Periodic CDD Review Monitor (T-9 Days)',
          toolCall: 'compliance_screener.check_sanctions_pep(cif="CIF-8829401")',
          dataSources: ['Document Vault', 'OFAC SDN', 'World-Check PEP', 'Panama Registry'],
          rulesApplied: ['CDD-RULE-04', 'MIN_CONFIDENCE>=85%'],
          confidence: 81,
          outcome: 'ESCALATED',
        });
        recordAudit({
          actorType: 'AI_AGENT',
          actorName: 'Credit Origination Copilot',
          actorRole: 'Autonomous Prep Agent',
          category: 'credit',
          action: 'Prepared Meridian Cold-Chain $1.85M Credit Memo (DSCR 1.52x, LTV 69.8%)',
          promptOrTrigger: 'Loan Origination File Complete Event (LN-2026-9041)',
          toolCall: 'risk_calc.evaluate_lending_policy(loan="LN-2026-9041")',
          dataSources: ['Audited Financials', '6-Mo Bank Statements', 'MAI Appraisal'],
          rulesApplied: ['MAX_DTI<=43%', 'MIN_DSCR>=1.25x', 'DUAL_CONTROL>=$100K'],
          confidence: 94,
          outcome: 'PREPARED',
        });
      }

      setHydratedFromDisk(true);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const buildPersistedSnapshot = (): PersistedBankingState => ({
    officerName,
    officerRole,
    policy,
    kycCases,
    creditApps,
    serviceTickets,
    paymentExceptions,
    disputes,
    amlAlerts,
    reconBreaks,
    rmBriefs,
    complaints,
    clients,
    lockers,
    completedTasks,
    trainingRecords,
    onlineSkillJobs,
    socialMediaButtons,
    studyBookRequests,
    hitlQueue,
    recentRuns,
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BOOK_REQUESTS, JSON.stringify(studyBookRequests));
    } catch {
      // ignore storage errors
    }
  }, [studyBookRequests]);

  // Auto-persist every banking desk state update atomically to Drive E:\AegisDesk-Data\
  useEffect(() => {
    if (!hydratedFromDisk) return;
    const timer = setTimeout(async () => {
      const nextStatus = await saveStateToExternalDrive(buildPersistedSnapshot());
      if (nextStatus) setStorageStatus(nextStatus);
    }, 350);
    return () => clearTimeout(timer);
  }, [
    hydratedFromDisk,
    officerName,
    officerRole,
    policy,
    kycCases,
    creditApps,
    serviceTickets,
    paymentExceptions,
    disputes,
    amlAlerts,
    reconBreaks,
    rmBriefs,
    complaints,
    clients,
    lockers,
    completedTasks,
    trainingRecords,
    onlineSkillJobs,
    socialMediaButtons,
    studyBookRequests,
    hitlQueue,
    recentRuns,
  ]);

  const handleSubmitBookRequest = (bookOrContentName: string, details = '') => {
    const cleanName = bookOrContentName.trim();
    if (!cleanName) return;
    let requester = officerName || 'User';
    try {
      const rawUser = localStorage.getItem(PORTAL_SESSION_KEY);
      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        if (parsed?.name || parsed?.email) {
          requester = parsed.email ? `${parsed.name || ''} (${parsed.email})`.trim() : parsed.name;
        }
      }
    } catch {
      // ignore
    }
    const newItem: StudyBookRequestItem = {
      id: `REQ-${Date.now().toString().slice(-5)}`,
      bookOrContentName: cleanName,
      details: details.trim(),
      requestedBy: requester,
      status: 'Pending',
      submittedAt: new Date().toLocaleString([], {
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setStudyBookRequests((prev) => [newItem, ...prev]);
    recordAudit({
      actorType: 'HUMAN_OFFICER',
      actorName: requester,
      actorRole: 'User',
      category: 'governance',
      action: `Submitted Book / Content Request to Admin Panel: "${cleanName}"`,
      promptOrTrigger: 'Study Content Request Form',
      toolCall: 'study_requests.deposit_admin()',
      dataSources: ['Study Content Form'],
      rulesApplied: ['ADMIN-INBOX-DEPOSIT'],
      outcome: 'LOGGED',
    });
    showToast(
      uiLang === 'bn'
        ? `✅ "${cleanName}" অ্যাডমিন প্যানেলে জমা হয়েছে!`
        : `✅ Deposited "${cleanName}" to Admin Panel!`
    );
  };

  // Save ANY completed AI task (from Command Desk, 5 Desks, or all 15 Tools) one-by-one onto Home Page & Drive E:\
  const handleRecordCompletedTask = (
    draft: Omit<SavedCompletedTask, 'id' | 'taskNumber' | 'timestamp'>
  ) => {
    setCompletedTasks((prev) => {
      const nextNum = prev.length > 0 ? Math.max(...prev.map((t) => t.taskNumber)) + 1 : 1;
      const entry: SavedCompletedTask = {
        id: `TASK-${Date.now().toString().slice(-6)}-${nextNum}`,
        taskNumber: nextNum,
        timestamp: new Date().toLocaleString([], {
          month: 'short',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
        ...draft,
      };
      return [entry, ...prev].slice(0, 100);
    });
  };

  const handleDeleteCompletedTask = (id: string) => {
    setCompletedTasks((prev) => prev.filter((t) => t.id !== id));
    showToast('Removed task card from Home Page list');
  };

  const handleCreateBackupOnDriveE = async () => {
    const res = await createSnapshotBackupOnDriveE(buildPersistedSnapshot());
    if (res.ok && res.backupPath) {
      if (res.status) setStorageStatus(res.status);
      recordAudit({
        actorType: 'HUMAN_OFFICER',
        actorName: officerName,
        actorRole: officerRole,
        category: 'governance',
        action: 'Created Full Banking Database & Audit Snapshot on External Drive E:\\',
        promptOrTrigger: 'Manual Backup Snapshot Request',
        toolCall: `external_storage.snapshot("${res.backupPath}")`,
        dataSources: ['E:\\AegisDesk-Data\\database', 'E:\\AegisDesk-Data\\audit'],
        rulesApplied: ['BCP-BACKUP-RETENTION'],
        outcome: 'LOGGED',
      });
      showToast(`Snapshot saved to ${res.backupPath}`);
    } else {
      showToast('Failed to write backup to Drive E:\\ — verify external disk connection');
    }
  };

  const handleExportAuditToDriveE = async (csv: string, entries: AuditLogEntry[]) => {
    const res = await saveAuditExportToDriveE(csv, entries);
    if (res.ok && res.csvPath) {
      if (res.status) setStorageStatus(res.status);
      showToast(`Audit CSV & JSON saved to E:\\AegisDesk-Data\\exports`);
    } else {
      showToast('Could not write export to Drive E:\\');
    }
  };

  const handlePolicyChange = (next: GuardrailPolicy) => {
    setPolicy(next);
    try {
      localStorage.setItem(STORAGE_KEY_POLICY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    recordAudit({
      actorType: 'HUMAN_OFFICER',
      actorName: officerName,
      actorRole: officerRole,
      category: 'governance',
      action: 'Updated Confidence & Risk Guardrail Policy Thresholds',
      promptOrTrigger: 'Guardrails Policy Control Panel',
      toolCall: `policy_kernel.update(minConf=${next.minExtractionConfidence}%, dualControl=$${next.dualControlThresholdUsd})`,
      dataSources: ['Governance Configuration'],
      rulesApplied: ['POLICY-CHANGE-AUDIT'],
      outcome: 'LOGGED',
    });
  };

  const handleSelectedAiModelChange = (modelId: string) => {
    setSelectedAiModelId(modelId);
    try {
      localStorage.setItem(STORAGE_KEY_AI_MODEL, modelId);
    } catch {
      // ignore
    }
  };

  const handleFreeAiKeysChange = (keys: FreeAiApiKeys) => {
    setFreeAiKeys(keys);
    try {
      localStorage.setItem(STORAGE_KEY_AI_KEYS, JSON.stringify(keys));
    } catch {
      // ignore
    }
  };

  // Multi-step Autonomous Agent Runner
  const executeBlueprint = (blueprintKey: string, customPrompt?: string) => {
    const bp = WORKFLOW_BLUEPRINTS[blueprintKey] ?? WORKFLOW_BLUEPRINTS.kyc_intake_verify;
    const { run, hitlItem } = createWorkflowRunFromBlueprint(bp, officerName, policy);

    setActiveRun(run);
    setRecentRuns((prev) => [run, ...prev]);

    // Step-by-step live execution animation with cryptographic audit logging per step
    run.steps.forEach((step, idx) => {
      const startDelay = idx * 650;
      setTimeout(() => {
        setActiveRun((curr) =>
          curr && curr.id === run.id
            ? {
                ...curr,
                steps: curr.steps.map((s, i) =>
                  i === idx ? { ...s, status: 'running' } : s
                ),
              }
            : curr
        );
      }, startDelay);

      setTimeout(() => {
        const belowFloor = step.confidence < policy.minExtractionConfidence;
        const stepStatus = belowFloor ? 'warning' : 'completed';

        recordAudit({
          actorType: 'AI_AGENT',
          actorName: `Aegis ${bp.category.toUpperCase()} Agent`,
          actorRole: 'Multi-Step Workflow Runner',
          category: bp.category,
          action: `${step.name} — ${bp.entityName}`,
          promptOrTrigger: customPrompt || `Workflow ${run.id}: ${bp.title}`,
          toolCall: step.toolName,
          dataSources: [step.dataSource],
          rulesApplied: [step.policyRule],
          confidence: step.confidence,
          outcome: belowFloor ? 'ESCALATED' : 'PREPARED',
        });

        setActiveRun((curr) => {
          if (!curr || curr.id !== run.id) return curr;
          const updatedSteps = curr.steps.map((s, i) =>
            i === idx ? { ...s, status: stepStatus as typeof s.status } : s
          );
          const isLast = idx === curr.steps.length - 1;
          const finishedRun: WorkflowRun = {
            ...curr,
            steps: updatedSteps,
            status: isLast
              ? run.requiresDualControl || run.overallConfidence < policy.minExtractionConfidence
                ? 'escalated'
                : 'awaiting_hitl'
              : 'running',
            completedAt: isLast ? new Date().toLocaleTimeString() : undefined,
          };

          if (isLast) {
            setRecentRuns((prev) =>
              prev.map((r) => (r.id === run.id ? finishedRun : r))
            );
            setHitlQueue((prev) => [hitlItem, ...prev]);
            handleRecordCompletedTask({
              sourceLabel: `Banking Desk (${bp.category.toUpperCase()})`,
              sourceType: 'desk',
              title: `${bp.title} — ${bp.entityName}`,
              entityName: bp.entityName,
              aiModel: 'ANWAR AI Multi-Step Agent',
              instruction: customPrompt || bp.title,
              outputText: `${bp.recommendation}\n\nSteps Executed:\n${bp.steps.map((s) => `• ${s.name}: ${s.summary}`).join('\n')}`,
            });
            showToast(`Workflow ${run.id} completed → Saved to Home Page & HITL Queue`);
          }
          return finishedRun;
        });
      }, startDelay + 550);
    });
  };

  const handleStageHitl = (payload: {
    category: DeskCategory;
    subCategory: string;
    title: string;
    entityName: string;
    accountRef: string;
    confidence: number;
    monetaryImpactUsd?: number;
    isSarFiling?: boolean;
    isLoanApproval?: boolean;
    hasSanctionsOrPepHit?: boolean;
    aiSummary: string;
    aiRecommendedAction: string;
    evidenceTags: string[];
    draftArtifact?: { title: string; content: string };
  }) => {
    const evalRes = evaluateGuardrails({
      confidence: payload.confidence,
      monetaryImpactUsd: payload.monetaryImpactUsd,
      isSarFiling: payload.isSarFiling,
      isLoanApproval: payload.isLoanApproval,
      hasSanctionsOrPepHit: payload.hasSanctionsOrPepHit,
      policy,
    });

    const id = `HITL-${Date.now().toString().slice(-4)}`;
    const newItem: HitlQueueItem = {
      id,
      category: payload.category,
      subCategory: payload.subCategory,
      title: payload.title,
      entityName: payload.entityName,
      accountRef: payload.accountRef,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
      slaDeadline: evalRes.requiresDualControl ? 'Priority 4h SLA' : 'Same-Day EOD SLA',
      riskLevel:
        payload.isSarFiling || payload.hasSanctionsOrPepHit
          ? 'critical'
          : evalRes.requiresDualControl
            ? 'high'
            : evalRes.mustEscalate
              ? 'medium'
              : 'low',
      confidence: payload.confidence,
      monetaryImpactUsd: payload.monetaryImpactUsd,
      status: evalRes.requiresDualControl
        ? 'dual_control_pending'
        : evalRes.mustEscalate
          ? 'escalated'
          : 'pending_hitl',
      aiSummary: payload.aiSummary,
      aiRecommendedAction: payload.aiRecommendedAction,
      escalationReason: evalRes.reasons.length > 0 ? evalRes.reasons.join(' • ') : undefined,
      requiresDualControl: evalRes.requiresDualControl,
      evidenceTags: payload.evidenceTags,
      draftArtifact: payload.draftArtifact,
    };

    setHitlQueue((prev) => [newItem, ...prev]);
    setHighlightedHitlId(id);

    recordAudit({
      actorType: 'AI_AGENT',
      actorName: `Aegis ${payload.category.toUpperCase()} Desk`,
      actorRole: 'Preparation Agent',
      category: payload.category,
      action: `Staged HITL Package: ${payload.title}`,
      promptOrTrigger: `Banker staged ${payload.subCategory} (${payload.accountRef})`,
      toolCall: `hitl_router.stage_item(id="${id}", dualControl=${evalRes.requiresDualControl})`,
      dataSources: ['Core Banking Records', 'Guardrail Policy Engine'],
      rulesApplied: evalRes.reasons.length > 0 ? evalRes.reasons : ['HITL-SEPARATION-01'],
      confidence: payload.confidence,
      outcome: evalRes.mustEscalate ? 'ESCALATED' : 'PREPARED',
    });

    showToast(`Staged ${id} in HITL Sign-Off Queue`);
  };

  // Officer HITL Decision (Supports Maker-Checker Dual Control!)
  const handleHitlDecision = (
    itemId: string,
    decision: 'approve' | 'reject' | 'escalate',
    note: string
  ) => {
    const target = hitlQueue.find((i) => i.id === itemId);
    if (!target) return;

    const timestampLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    let nextStatus = target.status;
    let firstApprover = target.firstApprover;
    let finalApprover = target.finalApprover;
    let auditOutcome: AuditLogEntry['outcome'] = 'LOGGED';
    let toastMsg = '';

    if (decision === 'approve') {
      if (target.requiresDualControl && !target.firstApprover) {
        firstApprover = `${officerName} (Maker)`;
        nextStatus = 'dual_control_pending';
        auditOutcome = 'LOGGED';
        toastMsg = `${itemId}: 1st Maker Sign-Off recorded. Awaiting 2nd Checker authorization.`;
      } else {
        finalApprover = target.requiresDualControl
          ? `${officerName} (Checker)`
          : `${officerName} (${officerRole})`;
        nextStatus = 'approved';
        auditOutcome = 'APPROVED';
        toastMsg = `${itemId} Authorized & Executed by ${officerName}.`;
      }
    } else if (decision === 'escalate') {
      nextStatus = 'escalated';
      auditOutcome = 'ESCALATED';
      toastMsg = `${itemId} Escalated to Senior Risk / MLRO Committee.`;
    } else {
      finalApprover = `${officerName}`;
      nextStatus = 'rejected';
      auditOutcome = 'REJECTED';
      toastMsg = `${itemId} Rejected & returned to desk.`;
    }

    setHitlQueue((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              status: nextStatus,
              firstApprover,
              finalApprover,
              decisionNote: note,
              decidedAt: timestampLabel,
            }
          : item
      )
    );

    recordAudit({
      actorType: 'HUMAN_OFFICER',
      actorName: officerName,
      actorRole: officerRole,
      category: target.category,
      action: `HITL ${decision.toUpperCase()} — ${target.title}`,
      promptOrTrigger: `Officer Note: ${note}`,
      toolCall: `hitl_authorization.${decision}(itemId="${itemId}", dualControl=${target.requiresDualControl})`,
      dataSources: ['HITL Authorization Queue', target.accountRef],
      rulesApplied: target.requiresDualControl
        ? ['HITL-SEPARATION-01', 'SOX-MAKER-CHECKER']
        : ['HITL-SEPARATION-01'],
      confidence: target.confidence,
      outcome: auditOutcome,
    });

    showToast(toastMsg);

    if (voiceConfig.autoSpeak) {
      const spokenDecision =
        voiceConfig.language === 'bn'
          ? decision === 'approve'
            ? `${itemId} সফলভাবে অনুমোদিত হয়েছে এবং ড্রাইভ ই অডিট লগে সংরক্ষিত হয়েছে।`
            : decision === 'escalate'
              ? `${itemId} সিনিয়র রিস্ক কমিটিতে এস্কেলেট করা হয়েছে।`
              : `${itemId} বাতিল করে ডেস্কে ফেরত পাঠানো হয়েছে।`
          : toastMsg;
      speakText(spokenDecision, voiceConfig);
    }
  };

  // Simulated KYC document upload & OCR extraction
  const handleUploadKycDoc = (caseId: string, fileName: string) => {
    const isTax = fileName.toLowerCase().includes('w9') || fileName.toLowerCase().includes('tax');
    const newConf = isTax ? 96 : 89;

    setKycCases((prev) =>
      prev.map((c) => {
        if (c.id !== caseId) return c;
        const extractedFields: KycDocument['extractedFields'] = isTax
          ? {
              'Form Type': { value: 'IRS Form W-9 (Rev. 2024)', confidence: 98 },
              'TIN Cross-Check': { value: 'Exact Match with Core CIF', confidence: 97 },
              'Signature Verified': { value: 'Signed Today (Digital Timestamp)', confidence: 95 },
            }
          : {
              'Document Verified': { value: fileName, confidence: 91 },
              'Expiry Status': { value: 'Valid through 2034-11-15', confidence: 94 },
              'MRZ Checksum': { value: 'Valid ICAO-9303 Checksum', confidence: 96 },
            };
        const newDoc: KycDocument = {
          id: `DOC-${Date.now().toString().slice(-3)}`,
          docType: isTax ? 'W-9 / Tax Form' : 'Passport',
          fileName,
          status: 'verified',
          confidence: newConf,
          extractedFields,
        };
        const updatedDocs = c.documents.filter((d) => !(isTax && d.docType === 'W-9 / Tax Form' && d.status === 'missing'));
        return {
          ...c,
          overallConfidence: Math.min(97, Math.max(c.overallConfidence, 91)),
          documents: [newDoc, ...updatedDocs],
        };
      })
    );

    recordAudit({
      actorType: 'AI_AGENT',
      actorName: 'KYC Document Intelligence Agent',
      actorRole: 'OCR & Classification',
      category: 'kyc',
      action: `Classified & Extracted "${fileName}" for Case ${caseId}`,
      promptOrTrigger: `Manual/Mobile Document Intake (${fileName})`,
      toolCall: `doc_intelligence.extract_and_classify(file="${fileName}")`,
      dataSources: ['Client Upload Portal', 'IRS TIN API / ICAO MRZ'],
      rulesApplied: ['CIP-DOC-01', `MIN_CONFIDENCE>=${policy.minExtractionConfidence}%`],
      confidence: newConf,
      outcome: 'PREPARED',
    });

    saveDocumentToExternalDrive({
      caseId,
      fileName,
      docType: isTax ? 'W-9 / Tax Form' : 'Passport',
      confidence: newConf,
      extractedFields: isTax
        ? { formType: 'IRS Form W-9 (Rev. 2024)', tinMatch: 'Exact Match' }
        : { document: fileName, expiry: '2034-11-15', mrzChecksum: 'Valid ICAO-9303' },
    }).then((res) => {
      if (res?.status) setStorageStatus(res.status);
    });

    showToast(`Extracted, verified & stored "${fileName}" on Drive E:\\ (${newConf}% conf)`);
  };

  // Audited False-Positive AML clear
  const handleClearFalsePositive = (alertId: string) => {
    const alert = amlAlerts.find((a) => a.id === alertId);
    if (!alert) return;

    setAmlAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: 'Cleared (Audited)' } : a))
    );

    recordAudit({
      actorType: 'HUMAN_OFFICER',
      actorName: officerName,
      actorRole: officerRole,
      category: 'aml',
      action: `Cleared False-Positive AML Alert ${alertId} (${alert.customerName})`,
      promptOrTrigger: `Behavioral FP Likelihood ${alert.falsePositiveLikelihood}% >= Policy ${policy.autoClearFpConfidence}%`,
      toolCall: `aml_case.clear_false_positive(alertId="${alertId}", zScore=${alert.baselineComparison.zScore})`,
      dataSources: ['12-Month Customer Baseline', 'Historical Grant Wires'],
      rulesApplied: [`AML_FP_CLEAR>=${policy.autoClearFpConfidence}%`, 'BSA-ALERT-DISPOSITION-LOG'],
      confidence: alert.falsePositiveLikelihood,
      outcome: 'APPROVED',
    });

    showToast(`Alert ${alertId} cleared as False Positive and recorded in SHA-256 audit log`);
  };

  // REAL DYNAMIC USER JOB COMMITTER:
  // When user uploads files or gives ANY custom instruction, this inserts a REAL new live record
  // into the target banking desk + stages the completed deliverable in HITL + writes SHA-256 audit + persists to Drive E:\!
  const handleDynamicJobCompleted = (job: CompletedJobPayload) => {
    const shortStamp = Date.now().toString().slice(-4);

    if (job.desk === 'kyc') {
      const newKyc: KycCase = {
        id: `KYC-${shortStamp}`,
        customerName: job.entityName,
        entityType: /ltd|llc|inc|corp|group|textiles|motors|holdings/i.test(job.entityName)
          ? 'Corporate'
          : 'Individual',
        cifId: `CIF-${shortStamp}88`,
        jurisdiction: 'Verified by ANWAR AI',
        riskRating: job.riskLevel,
        cddReviewDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        daysToReview: 30,
        status: job.riskLevel === 'high' || job.riskLevel === 'critical' ? 'Escalated to MLRO' : 'Ready for Compliance',
        sanctionsStatus: job.riskLevel === 'critical' ? 'Potential Match' : 'Clear',
        pepStatus: job.riskLevel === 'high' || job.riskLevel === 'critical' ? 'PEP Identified' : 'Clear',
        overallConfidence: job.confidence,
        documents: (job.attachmentNames.length > 0 ? job.attachmentNames : ['Banker_Instruction_Intake.txt']).map(
          (fn, idx) => ({
            id: `DOC-${shortStamp}-${idx + 1}`,
            docType: fn.toLowerCase().includes('w9') || fn.toLowerCase().includes('tax') ? 'W-9 / Tax Form' : 'Passport',
            fileName: fn,
            status: 'verified',
            confidence: job.confidence,
            extractedFields: {
              'Subject / Entity': { value: job.entityName, confidence: job.confidence },
              'AI Model Used': { value: job.usedModel, confidence: 99 },
              'Instruction Processed': { value: job.instruction.slice(0, 80) || 'Uploaded file intake', confidence: 98 },
            },
          })
        ),
        ubos: [
          {
            name: job.entityName,
            ownershipPct: 100,
            jurisdiction: 'Primary Jurisdiction',
            pepStatus: 'Clear',
            sanctionsHit: false,
            role: 'Primary Subject (Screened by ANWAR AI)',
          },
        ],
        outreachDraft: job.deliverableContent,
        aiFindings: job.stepsExecuted.length > 0 ? job.stepsExecuted : [job.summaryEn],
      };
      setKycCases((prev) => [newKyc, ...prev]);
    } else if (job.desk === 'credit') {
      const requested = job.monetaryAmountUsd || 350000;
      const newLoan: CreditApplication = {
        id: `LN-${shortStamp}`,
        borrowerName: job.entityName,
        facilityType: /mortgage/i.test(job.instruction) ? 'Residential Mortgage' : 'Commercial Term Loan',
        requestedAmountUsd: requested,
        collateralValueUsd: Math.round(requested * 1.35),
        annualIncomeOrEbitdaUsd: Math.round(requested * 0.36),
        monthlyGrossIncomeUsd: Math.round((requested * 0.36) / 12),
        monthlyDebtObligationsUsd: Math.round((requested * 0.06) / 12),
        proposedMonthlyPaymentUsd: Math.round(requested * 0.0085),
        annualDebtServiceUsd: Math.round(requested * 0.24),
        creditScore: 735,
        extractionConfidence: job.confidence,
        status: job.riskLevel === 'high' || job.riskLevel === 'critical' ? 'File Inconsistencies' : 'Underwriting Ready',
        documentsCollected: (job.attachmentNames.length > 0 ? job.attachmentNames : ['Banker_Credit_Instruction.txt']).map(
          (fn) => ({ name: fn, status: 'verified', note: `Processed by ${job.usedModel}` })
        ),
        inconsistencies: job.riskLevel === 'high' || job.riskLevel === 'critical' ? [job.recommendedAction] : [],
      };
      setCreditApps((prev) => [newLoan, ...prev]);
    } else if (job.desk === 'service') {
      const newTicket: ServiceTicket = {
        id: `SRV-${shortStamp}`,
        channel: 'Branch Queue',
        customerName: job.entityName,
        accountMask: `Acct •••• ${shortStamp}`,
        requestType: /card/i.test(job.instruction)
          ? 'Card Replacement'
          : /fee/i.test(job.instruction)
            ? 'Fee Inquiry'
            : /address/i.test(job.instruction)
              ? 'Address Update'
              : 'Statement Request',
        summary: job.instruction || job.jobTitle,
        confidence: job.confidence,
        status: 'AI Drafted',
        verificationChecks: job.stepsExecuted.length > 0 ? job.stepsExecuted : ['Verified by ANWAR AI'],
        draftReply: job.deliverableContent,
        slaRemainingMins: 30,
      };
      setServiceTickets((prev) => [newTicket, ...prev]);
    } else if (job.desk === 'aml') {
      const newAlert: AmlAlert = {
        id: `AML-${shortStamp}`,
        customerName: job.entityName,
        accountRef: `DDA-${shortStamp}01`,
        alertType: job.csvMetrics?.structuringCount
          ? 'Cash Structuring (<$10K)'
          : 'Unusual Wire Velocity',
        triggeredAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
        totalFlaggedUsd: job.monetaryAmountUsd || job.csvMetrics?.totalAmountUsd || 25000,
        riskScore: job.riskLevel === 'critical' ? 92 : job.riskLevel === 'high' ? 84 : 58,
        falsePositiveLikelihood: job.riskLevel === 'low' ? 88 : 15,
        agentVerdict: 'Escalate - Draft SAR',
        status: 'SAR Staged for BSA Officer',
        baselineComparison: {
          historicalMonthlyAvgUsd: 15000,
          current30DayUsd: job.monetaryAmountUsd || job.csvMetrics?.totalAmountUsd || 25000,
          zScore: 4.2,
          peerGroupDeviation: job.summaryEn,
        },
        timelineEvents: [
          {
            date: new Date().toISOString().slice(0, 10),
            amountUsd: job.monetaryAmountUsd || job.csvMetrics?.totalAmountUsd || 25000,
            counterparty: job.entityName,
            rail: job.attachmentNames.length > 0 ? `Uploaded (${job.attachmentNames[0]})` : 'Banker Instruction',
            flag: job.jobTitle,
          },
        ],
        counterparties: [
          { name: job.entityName, jurisdiction: 'Under Review', risk: job.riskLevel, relationship: 'Flagged Subject' },
        ],
        sarDraft: {
          filingType: 'Initial SAR',
          fincenCategory: 'ANWAR AI Investigation & Pre-Populated SAR/STR',
          dateRange: new Date().toISOString().slice(0, 10),
          suspiciousAmountUsd: job.monetaryAmountUsd || job.csvMetrics?.totalAmountUsd || 25000,
          narrative: job.deliverableContent,
        },
      };
      setAmlAlerts((prev) => [newAlert, ...prev]);
    } else {
      // Back-office: create either Recon Break (if CSV/ledger) or Regulatory Complaint / RM Brief
      if (job.csvMetrics || /recon|ledger|nostro|csv|break/i.test(job.instruction)) {
        const newBreak: ReconBreak = {
          id: `REC-${shortStamp}`,
          sourceA: job.attachmentNames[0] || 'Banker Uploaded Statement',
          sourceB: 'Core Banking General Ledger',
          reference: `ANWAR-${shortStamp}`,
          postedDate: new Date().toISOString().slice(0, 10),
          amountAUsd: job.csvMetrics?.totalAmountUsd || job.monetaryAmountUsd || 0,
          amountBUsd: job.csvMetrics?.totalAmountUsd || job.monetaryAmountUsd || 0,
          varianceUsd: job.csvMetrics?.duplicateCount ? job.csvMetrics.duplicateCount * 100 : 0,
          rootCauseCategory: job.csvMetrics?.duplicateCount ? 'Duplicate Gateway Posting' : 'Settlement Timing Cut-off',
          confidence: job.confidence,
          rootCauseNote: job.summaryEn,
          proposedJournalEntry: job.recommendedAction,
          status: 'Adjustment Staged',
        };
        setReconBreaks((prev) => [newBreak, ...prev]);
      } else {
        const newComplaint: RegulatoryComplaint = {
          id: `CMP-${shortStamp}`,
          customerName: job.entityName,
          channel: 'Executive Email',
          category: 'Wire Delay / Fees',
          routedDepartment: 'ANWAR AI Back-Office Desk',
          receivedDate: new Date().toISOString().slice(0, 10),
          ackDeadlineDays: 3,
          resolutionDeadlineDays: 15,
          severity: job.riskLevel,
          status: 'Response Drafted',
          summary: job.instruction || job.jobTitle,
          aiDraftResponse: job.deliverableContent,
        };
        setComplaints((prev) => [newComplaint, ...prev]);
      }
    }

    // Stage the real completed deliverable in HITL Sign-Off Queue
    handleStageHitl({
      category: job.desk,
      subCategory: `ANWAR AI Executed Job (${job.usedModel})`,
      title: job.jobTitle,
      entityName: job.entityName,
      accountRef: job.id,
      confidence: job.confidence,
      monetaryImpactUsd: job.monetaryAmountUsd,
      isSarFiling: job.desk === 'aml' && /sar|str|fincen|bfiu/i.test(job.instruction + job.jobTitle),
      isLoanApproval: job.desk === 'credit',
      aiSummary: job.summaryEn,
      aiRecommendedAction: job.recommendedAction,
      evidenceTags: [
        job.usedModel,
        `Desk: ${job.desk.toUpperCase()}`,
        ...(job.attachmentNames.length > 0 ? [`${job.attachmentNames.length} File(s)`] : []),
        ...(job.deliverablePath ? ['Saved E:\\'] : []),
      ],
      draftArtifact: {
        title: job.deliverableTitle,
        content: job.deliverableContent,
      },
    });

    // Also add to Recent Autonomous Runs so it shows in the execution history
    const customRun: WorkflowRun = {
      id: job.id,
      category: job.desk,
      subWorkflow: `Custom Instruction (${job.usedModel})`,
      title: job.jobTitle,
      entityName: job.entityName,
      initiatedBy: officerName,
      startedAt: job.createdAt,
      completedAt: job.createdAt,
      status: 'awaiting_hitl',
      overallConfidence: job.confidence,
      riskLevel: job.riskLevel,
      monetaryImpactUsd: job.monetaryAmountUsd,
      steps: (job.stepsExecuted.length > 0 ? job.stepsExecuted : [job.summaryEn]).map((st, idx) => ({
        id: `${job.id}-S${idx + 1}`,
        stepNumber: idx + 1,
        name: st,
        toolName: `anwar_ai.${job.desk}_executor()`,
        dataSource: job.attachmentNames.join(', ') || 'Banker Direct Instruction',
        policyRule: 'ANWAR-HITL-GOVERNANCE',
        status: 'completed',
        confidence: job.confidence,
        durationMs: 420,
        summary: st,
      })),
      recommendation: job.recommendedAction,
      requiresDualControl: (job.monetaryAmountUsd ?? 0) >= policy.dualControlThresholdUsd || job.desk === 'aml',
    };
    setRecentRuns((prev) => [customRun, ...prev]);
    handleRecordCompletedTask({
      sourceLabel: `Command Desk (${job.desk.toUpperCase()})`,
      sourceType: 'desk',
      title: job.deliverableTitle || job.jobTitle,
      entityName: job.entityName,
      aiModel: job.usedModel,
      instruction: job.instruction,
      outputText: job.deliverableContent,
      savedDrivePath: job.deliverablePath,
    });

    showToast(`✅ Completed "${job.jobTitle}" → Saved to Home Page, ${job.desk.toUpperCase()} Desk & Drive E:\\`);
  };

  // Master Autonomous Avatar Command Executor — executes real actions across ALL 5 desks, Audit, HITL & Drive E:\!
  const handleExecuteAvatarCommand = async (
    parsed: ParsedAvatarCommand,
    rawPrompt: string
  ) => {
    switch (parsed.action) {
      case 'SWITCH_AVATAR_MALE':
        handleVoiceConfigChange({ ...voiceConfig, gender: 'male', preferredVoiceURI: undefined });
        showToast('Male AI Avatar (Arif / Marcus) activated');
        return;

      case 'SWITCH_AVATAR_FEMALE':
        handleVoiceConfigChange({ ...voiceConfig, gender: 'female', preferredVoiceURI: undefined });
        showToast('Female AI Avatar (Nusrat / Clara) activated');
        return;

      case 'SWITCH_DIALECT_BN_BD':
        handleUiLangChange('bn');
        handleVoiceConfigChange({ ...voiceConfig, language: 'bn', dialect: 'bn-BD' });
        showToast('🇧🇩 বাংলাদেশি বাংলা (Nabanita / Pradeep Neural) চালু হয়েছে');
        return;

      case 'SWITCH_DIALECT_BN_IN':
        handleUiLangChange('bn');
        handleVoiceConfigChange({ ...voiceConfig, language: 'bn', dialect: 'bn-IN' });
        showToast('🇮🇳 ভারতীয় বাংলা (Tanishaa / Bashkar Neural) চালু হয়েছে');
        return;

      case 'SWITCH_LANG_EN':
        handleUiLangChange('en');
        handleVoiceConfigChange({ ...voiceConfig, language: 'en', dialect: 'en-US' });
        showToast('🇺🇸 English Neural Voice (Clara / Marcus) activated');
        return;

      case 'APPROVE_LOW_RISK': {
        const eligible = hitlQueue.filter(
          (i) =>
            !i.requiresDualControl &&
            i.riskLevel === 'low' &&
            i.status !== 'approved' &&
            i.status !== 'rejected'
        );
        if (eligible.length > 0) {
          for (const item of eligible) {
            handleHitlDecision(
              item.id,
              'approve',
              'Authorized via AI Avatar low-risk delegation command'
            );
          }
          showToast(`Authorized ${eligible.length} low-risk HITL item(s); high-risk dual-control locks preserved.`);
        } else {
          showToast('No remaining low-risk non-dual-control items; high-risk items remain locked for manual sign-off.');
        }
        navigateTo('hitl');
        return;
      }

      case 'NAVIGATE_ONLY':
        if (parsed.targetSection) navigateTo(parsed.targetSection);
        return;

      case 'RUN_ALL_DESKS': {
        // Execute ALL 5 banking desk blueprints, clear verified false positive, verify SHA-256 chain, and backup to Drive E:\!
        const allKeys = [
          'kyc_intake_verify',
          'credit_underwrite_prep',
          'service_payment_dispute',
          'aml_triage_sar',
          'backoffice_recon_rm',
        ];
        const generatedRuns: WorkflowRun[] = [];
        const generatedHitl: HitlQueueItem[] = [];

        for (const key of allKeys) {
          const bp = WORKFLOW_BLUEPRINTS[key];
          const { run, hitlItem } = createWorkflowRunFromBlueprint(bp, `${officerName} (via AI Avatar)`, policy);
          const completedRun: WorkflowRun = {
            ...run,
            status: run.requiresDualControl ? 'escalated' : 'awaiting_hitl',
            completedAt: new Date().toLocaleTimeString(),
            steps: run.steps.map((s) => ({
              ...s,
              status: s.confidence < policy.minExtractionConfidence ? 'warning' : 'completed',
            })),
          };
          generatedRuns.push(completedRun);
          generatedHitl.push(hitlItem);

          recordAudit({
            actorType: 'AI_AGENT',
            actorName: voiceConfig.gender === 'female' ? 'Nusrat/Clara AI Avatar' : 'Arif/Marcus AI Avatar',
            actorRole: 'Autonomous 5-Desk Sweep',
            category: bp.category,
            action: `Avatar Auto-Executed: ${bp.title} — ${bp.entityName}`,
            promptOrTrigger: rawPrompt,
            toolCall: `avatar_orchestrator.run("${key}")`,
            dataSources: bp.steps.map((s) => s.dataSource),
            rulesApplied: bp.steps.map((s) => s.policyRule),
            confidence: completedRun.overallConfidence,
            outcome: completedRun.requiresDualControl ? 'ESCALATED' : 'PREPARED',
          });
        }

        setRecentRuns((prev) => [...generatedRuns, ...prev]);
        setHitlQueue((prev) => [...generatedHitl, ...prev]);
        setActiveRun(generatedRuns[0]);
        handleClearFalsePositive('AML-2026-891');
        await verifyAuditChain(auditRef.current);
        await handleCreateBackupOnDriveE();
        handleRecordCompletedTask({
          sourceLabel: 'Autonomous 5-Desk Master Sweep',
          sourceType: 'desk',
          title: 'Full 5-Desk Banking Automation + AML Clear + Drive E:\\ Backup',
          aiModel: 'ANWAR AI Dual Avatars',
          instruction: rawPrompt,
          outputText: parsed.executedTasksEn.join('\n'),
        });
        showToast('ALL 5 Banking Desks automated + Saved to Home Page & Drive E:\\!');
        return;
      }

      case 'BACKUP_DRIVE_E':
        await handleCreateBackupOnDriveE();
        navigateTo('guardrails');
        return;

      case 'EXPORT_AUDIT_DRIVE_E':
        await handleExportAuditToDriveE(exportAuditAsCsv(auditRef.current), auditRef.current);
        navigateTo('audit');
        return;

      case 'VERIFY_AUDIT': {
        const res = await verifyAuditChain(auditRef.current);
        navigateTo('audit');
        showToast(
          res.valid
            ? `SHA-256 Chain Verified: ${res.checkedCount}/${res.checkedCount} records intact!`
            : `Audit chain warning at ${res.brokenAtId}`
        );
        return;
      }

      case 'CLEAR_AML_FP':
        handleClearFalsePositive('AML-2026-891');
        navigateTo('aml');
        return;

      case 'OPEN_HITL_APPROVAL':
        navigateTo('hitl');
        showToast('HITL Sign-Off Queue opened — tap Authorize to sign off');
        return;

      default:
        if (parsed.blueprintKey) {
          executeBlueprint(parsed.blueprintKey, rawPrompt);
        }
        if (parsed.targetSection && parsed.targetSection !== 'overview') {
          setTimeout(() => navigateTo(parsed.targetSection!), 450);
        }
        return;
    }
  };

  const handleFloatingMicCommand = (gender: 'female' | 'male') => {
    const nextCfg: VoiceConfig = { ...voiceConfig, gender, preferredVoiceURI: undefined };
    handleVoiceConfigChange(nextCfg);
    showToast(
      uiLang === 'bn'
        ? `${gender === 'female' ? 'নুসরাত' : 'আরিফ'} শুনছে — আপনার কমান্ড বলুন...`
        : `${gender === 'female' ? 'Clara' : 'Marcus'} is listening — speak your command...`
    );

    let captured = '';
    startVoiceRecognition({
      dialect: resolveDialect(nextCfg),
      onInterim: () => {},
      onFinal: (txt) => {
        captured = txt;
      },
      onEnd: async () => {
        if (!captured.trim()) return;
        const parsed = parseAvatarCommand(captured, false);
        await handleExecuteAvatarCommand(parsed, captured);
        const effDialect = parsed.switchDialect ?? resolveDialect(nextCfg);
        const effGender = parsed.switchGender ?? gender;
        speakText(effDialect === 'en-US' ? parsed.summaryEn : parsed.summaryBn, {
          ...nextCfg,
          dialect: effDialect,
          language: effDialect === 'en-US' ? 'en' : 'bn',
          gender: effGender,
        });
      },
      onError: (err) => showToast(err),
    });
  };

  const pendingHitlCount = hitlQueue.filter(
    (i) => i.status !== 'approved' && i.status !== 'rejected'
  ).length;

  const navItems: {
    id: NavSection;
    label: string;
    shortLabel: string;
    group: 'desk' | 'gov';
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'overview', label: t.navLabels.overview, shortLabel: uiLang === 'bn' ? 'হোম' : 'Desk', group: 'desk', icon: LayoutDashboard },
    {
      id: 'hitl',
      label: t.navLabels.hitl,
      shortLabel: 'HITL',
      group: 'gov',
      icon: CheckSquare,
      badge: pendingHitlCount,
    },
    { id: 'audit', label: t.navLabels.audit, shortLabel: 'Audit', group: 'gov', icon: Link2 },
    { id: 'guardrails', label: t.navLabels.guardrails, shortLabel: 'Rules', group: 'gov', icon: Sliders },
    {
      id: 'admin-jobs',
      label: uiLang === 'bn' ? 'অনলাইন স্কিল জবস' : 'Online Skills Jobs',
      shortLabel: 'Jobs',
      group: 'gov',
      icon: Briefcase,
      badge: onlineSkillJobs.filter((j) => j.status !== 'Closed').length,
    },
    {
      id: 'admin-study-requests',
      label: uiLang === 'bn' ? 'বই ও কনটেন্ট রিকোয়েস্ট' : 'Book / Content Requests',
      shortLabel: 'Requests',
      group: 'gov',
      icon: BookOpen,
      badge: studyBookRequests.filter((r) => r.status === 'Pending').length,
    },
  ];

  const dashboardMenuItems: {
    id: DashboardSubPage;
    num: string;
    labelEn: string;
    labelBn: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'training-record', num: '1', labelEn: 'Training Record', labelBn: 'ট্রেনিং রেকর্ড', icon: GraduationCap },
    { id: 'training-completed', num: '2', labelEn: 'Training Completed', labelBn: 'সম্পন্ন ট্রেনিং', icon: Award },
    { id: 'online-skills-selling', num: '3', labelEn: 'Online Skills Selling', labelBn: 'অনলাইন স্কিলস সেলিং', icon: Briefcase },
    { id: 'online-business', num: '4', labelEn: 'Online Business', labelBn: 'অনলাইন বিজনেস', icon: TrendingUp },
  ];

  const openDashboardPage = (sub: DashboardSubPage) => {
    setDashboardSubPage(sub);
    setSection('dashboard');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isAdminProtectedSection = (sec: NavSection) =>
    sec === 'hitl' || sec === 'audit' || sec === 'guardrails' || sec === 'admin-jobs' || sec === 'admin-study-requests';

  const navigateTo = (sec: NavSection) => {
    if (isAdminProtectedSection(sec) && !adminUnlocked) {
      setPendingAdminSection(sec);
      setAdminMenuOpen(false);
      setMobileMenuOpen(false);
      setAdminPasswordError('');
      setAdminPasswordInput('');
      setAdminModalOpen(true);
      return;
    }
    setSection(sec);
    setMobileMenuOpen(false);
    setAdminMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminPasswordError('');
    const candidatePwd = adminPasswordInput.trim();
    let verifiedOk = false;
    let verifiedSource = 'Local SHA-256 Auth';

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: candidatePwd }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      const ctype = res.headers.get('content-type') || '';
      if (ctype.includes('application/json')) {
        const data = await res.json();
        verifiedOk = Boolean(res.ok && data.ok);
        verifiedSource = 'Admin Auth Service';
      } else {
        // Static hosting (GitHub Pages / offline build) returns non-JSON 404 -> use SHA-256 check
        const digest = await sha256Hex(candidatePwd);
        verifiedOk = digest === ADMIN_PASS_SHA256;
      }
    } catch {
      // Static GitHub Pages or offline mode without backend -> verify SHA-256 directly
      const digest = await sha256Hex(candidatePwd);
      verifiedOk = digest === ADMIN_PASS_SHA256;
    }

    if (verifiedOk) {
      setAdminUnlocked(true);
      try {
        localStorage.setItem(STORAGE_KEY_ADMIN, '1');
      } catch {
        // ignore storage errors
      }
      setAdminModalOpen(false);
      setAdminPasswordInput('');
      recordAudit({
        actorType: 'HUMAN_OFFICER',
        actorName: officerName,
        actorRole: officerRole,
        category: 'governance',
        action: 'Admin Panel Unlocked via Authenticated Password',
        promptOrTrigger: 'Admin Security Gate',
        toolCall: 'admin_auth.verify_sha256()',
        dataSources: [verifiedSource],
        rulesApplied: ['ADMIN-ACCESS-CONTROL'],
        outcome: 'APPROVED',
      });
      if (pendingAdminSection) {
        setSection(pendingAdminSection);
        setPendingAdminSection(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setAdminMenuOpen(true);
      }
      showToast(uiLang === 'bn' ? 'অ্যাডমিন প্যানেল আনলক হয়েছে' : 'Admin Panel Unlocked');
    } else {
      setAdminPasswordError(
        uiLang === 'bn' ? 'ভুল পাসওয়ার্ড! অনুগ্রহ করে সঠিক অ্যাডমিন পাসওয়ার্ড দিন।' : 'Incorrect Admin Password. Access denied.'
      );
      recordAudit({
        actorType: 'SYSTEM',
        actorName: 'Admin Auth Gate',
        actorRole: 'Security',
        category: 'governance',
        action: 'Blocked Invalid Admin Panel Password Attempt',
        promptOrTrigger: 'Failed Admin Unlock Attempt',
        toolCall: 'admin_auth.verify_sha256()',
        dataSources: [verifiedSource],
        rulesApplied: ['ADMIN-ACCESS-CONTROL'],
        outcome: 'BLOCKED',
      });
    }
  };

  const handleLockAdminPanel = () => {
    setAdminUnlocked(false);
    try {
      localStorage.removeItem(STORAGE_KEY_ADMIN);
    } catch {
      // ignore storage errors
    }
    setAdminMenuOpen(false);
    if (isAdminProtectedSection(section)) {
      setSection('overview');
    }
    showToast(uiLang === 'bn' ? 'অ্যাডমিন প্যানেল লক করা হয়েছে' : 'Admin Panel Locked');
  };

  const openTool = (toolId: BankerToolId) => {
    setActiveTool(toolId);
    setSection('tools');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const originalPortalUrl =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
      ? 'http://localhost:8080/'
      : 'https://mdhossain7770h.github.io/anwar-ai-portal/';

  if (!portalLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 rounded-full bg-orange-500/20 text-orange-400 mx-auto flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold">Login Required — ANWAR AI PORTAL</h1>
          <p className="text-xs text-slate-300 font-bangla">
            এই পোর্টালে প্রবেশ করতে প্রথমে লগইন করতে হবে। আপনাকে লগইন পেজে নিয়ে যাওয়া হচ্ছে...
          </p>
          <a
            href={loginRedirectUrl}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold transition"
          >
            Go to Login Page
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-[#F7F6F2] text-slate-900 flex ${uiLang === 'bn' ? 'lang-bn' : ''}`}>
      {/* Desktop Persistent Sidebar — Pro Executive 20px Layout (Only mounted on Desktop >= 1024px) */}
      {isDesktop && (
      <aside className="desktop-only-sidebar flex-col w-[292px] xl:w-[324px] 2xl:w-[344px] shrink-0 border-r border-[#E5E2D9] bg-[#FDFCFA] sticky top-0 h-screen shadow-xs">
        <div
          style={{ height: '64px', minHeight: '64px', maxHeight: '64px', display: 'flex', alignItems: 'center', gap: '12px' }}
          className="px-5 border-b border-orange-700/30 bg-gradient-to-r from-orange-600 to-orange-500 shadow-xs"
        >
          <div className="w-10 h-10 rounded-xl bg-white/20 border border-white/35 flex items-center justify-center text-white shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[20px] font-bold text-white leading-tight tracking-tight">ANWAR AI</div>
            <div className="text-[12px] text-orange-50 font-semibold tracking-wide truncate">{t.appSubtitle}</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
          {/* 0. BACK TO ORIGINAL PORTAL BUTTON */}
          <a
            href={originalPortalUrl}
            style={{ backgroundColor: '#fff7ed', color: '#9a3412' }}
            className={`w-full flex items-center justify-between gap-2 px-4 py-3 rounded-2xl text-[16px] font-bold transition border-2 border-orange-400 hover:bg-orange-100 shadow-xs ${uiLang === 'bn' ? 'font-bangla' : ''}`}
          >
            <span className="flex items-center gap-2.5 truncate">
              <ArrowLeft className="w-4 h-4 shrink-0 text-orange-600" />
              <span className="truncate">
                {uiLang === 'bn' ? 'মূল পোর্টালে ফিরে যান' : 'Back to Main Portal'}
              </span>
            </span>
          </a>

          {/* 1. TOP LEFT-SIDE BUTTON: DASHBOARD WITH 4-ITEM DROPDOWN LIST */}
          <div>
            <button
              type="button"
              onClick={() => setDashboardDropdownOpen((o) => !o)}
              style={{ backgroundColor: '#0f172a', color: '#ffffff' }}
              className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl text-[20px] leading-snug font-bold transition border shadow-sm btn-dark-contrast ${
                section === 'dashboard'
                  ? 'bg-slate-900 text-white border-orange-500 ring-2 ring-orange-300'
                  : 'bg-slate-900 text-white border-slate-800 hover:bg-slate-800'
              }`}
            >
              <span className="flex items-center gap-3 truncate" style={{ color: '#ffffff' }}>
                <LayoutGrid className="w-5 h-5 shrink-0" style={{ color: '#fb923c' }} />
                <span className="truncate" style={{ color: '#ffffff' }}>
                  {uiLang === 'bn' ? 'ড্যাশবোর্ড (DASHBOARD)' : 'DASHBOARD'}
                </span>
              </span>
              {dashboardDropdownOpen ? (
                <ChevronDown className="w-5 h-5 shrink-0" style={{ color: '#ffffff' }} />
              ) : (
                <ChevronRight className="w-5 h-5 shrink-0" style={{ color: '#ffffff' }} />
              )}
            </button>

            {dashboardDropdownOpen && (
              <div className="mt-2 ml-2 pl-2.5 border-l-2 border-slate-300 space-y-1.5">
                {dashboardMenuItems.map((item) => {
                  const Icon = item.icon;
                  const isSelected = section === 'dashboard' && dashboardSubPage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openDashboardPage(item.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-[19px] leading-snug transition flex items-center gap-2.5 border ${
                        isSelected
                          ? 'bg-orange-50 text-orange-950 font-bold border-orange-300 border-l-4 border-l-orange-500 shadow-xs'
                          : 'bg-white text-slate-800 font-medium border-[#ECE9E1] hover:border-orange-300 hover:bg-orange-50/40'
                      } ${uiLang === 'bn' ? 'font-bangla' : ''}`}
                    >
                      <span
                        className={`inline-flex items-center justify-center min-w-[28px] h-7 px-1.5 rounded-lg font-mono text-[13px] font-bold shrink-0 ${
                          isSelected
                            ? 'bg-orange-600 text-white'
                            : 'bg-[#F3F0E8] text-slate-800 border border-[#E2DDD0]'
                        }`}
                      >
                        {String(item.num).padStart(2, '0')}
                      </span>
                      <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-orange-600' : 'text-slate-600'}`} />
                      <span className="leading-snug">
                        {uiLang === 'bn' ? item.labelBn : item.labelEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. COMMAND DESK BUTTON */}
          {navItems
            .filter((n) => n.group === 'desk')
            .map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl text-[20px] leading-snug font-bold transition border ${
                    active
                      ? 'bg-gradient-to-r from-orange-50 to-amber-50/70 text-orange-950 border-orange-300 border-l-4 border-l-orange-500 shadow-xs'
                      : 'bg-white text-slate-900 border-[#EAE7DF] hover:border-orange-300 hover:bg-orange-50/40 shadow-2xs'
                  }`}
                >
                  <span className="flex items-center gap-3 truncate">
                    <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-orange-600' : 'text-slate-700'}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                </button>
              );
            })}

          {/* 3. STUDY CONTENT BUTTON */}
          <button
            type="button"
            onClick={() => navigateTo('study')}
            style={section === 'study' ? { backgroundColor: '#059669', color: '#ffffff' } : undefined}
            className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl text-[20px] leading-snug font-bold transition border ${
              section === 'study'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-700 shadow-sm btn-dark-contrast'
                : 'bg-white text-slate-900 border-[#EAE7DF] hover:border-emerald-400 hover:bg-emerald-50/50 shadow-2xs'
            } ${uiLang === 'bn' ? 'font-bangla' : ''}`}
          >
            <span className="flex items-center gap-3 truncate" style={section === 'study' ? { color: '#ffffff' } : undefined}>
              <BookOpen
                className={`w-5 h-5 shrink-0 ${section === 'study' ? 'text-white' : 'text-emerald-700'}`}
              />
              <span className="truncate">{uiLang === 'bn' ? 'স্টাডি কনটেন্ট' : 'STUDY CONTENT'}</span>
            </span>
          </button>

          {/* INLINE FORM RIGHT UNDER STUDY CONTENT BUTTON (DEPOSITS TO ADMIN PANEL) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!sidebarBookInput.trim()) return;
              handleSubmitBookRequest(sidebarBookInput.trim());
              setSidebarBookInput('');
              setSidebarBookSaved(true);
              setTimeout(() => setSidebarBookSaved(false), 3500);
            }}
            className="rounded-2xl border border-emerald-300 bg-emerald-50/60 p-3 space-y-2 shadow-2xs"
          >
            <label className="block text-[12px] font-bold text-emerald-950 leading-snug font-bangla">
              {uiLang === 'bn'
                ? 'পছন্দের বই বা কনটেন্ট লিখে জমা দিন:'
                : 'Write your book name or content that you want:'}
            </label>
            <input
              type="text"
              required
              value={sidebarBookInput}
              onChange={(e) => setSidebarBookInput(e.target.value)}
              placeholder={uiLang === 'bn' ? 'বইয়ের নাম বা কনটেন্ট...' : 'Book name or content...'}
              className="w-full rounded-xl bg-white border border-emerald-200 px-3 py-2 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
            />
            <div className="flex items-center justify-between gap-2">
              <button
                type="submit"
                style={{ backgroundColor: '#059669', color: '#ffffff' }}
                className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[13px] font-bold py-1.5 px-3 transition shadow-2xs"
              >
                Submit
              </button>
              {sidebarBookSaved && (
                <span className="text-[11px] font-bold text-emerald-800 whitespace-nowrap">✓ Sent!</span>
              )}
            </div>
          </form>

          {/* 4. TOOLS (15) BUTTON WITH MATCHING ALIGNED DROPDOWN LIST */}
          <div>
            <button
              type="button"
              onClick={() => setToolsDropdownOpen((o) => !o)}
              style={{ backgroundColor: '#ea580c', color: '#ffffff' }}
              className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl text-[20px] leading-snug font-bold transition border shadow-sm btn-dark-contrast ${
                section === 'tools'
                  ? 'bg-gradient-to-r from-orange-700 to-orange-600 text-white border-orange-700 ring-2 ring-orange-300'
                  : 'bg-gradient-to-r from-orange-600 to-amber-500 text-white border-orange-600 hover:from-orange-700 hover:to-amber-600'
              }`}
            >
              <span className="flex items-center gap-3 truncate" style={{ color: '#ffffff' }}>
                <Wrench className="w-5 h-5 shrink-0" style={{ color: '#fef3c7' }} />
                <span className="truncate" style={{ color: '#ffffff' }}>
                  {uiLang === 'bn' ? 'TOOLS (১৬টি টুলস)' : 'TOOLS (16)'}
                </span>
              </span>
              {toolsDropdownOpen ? (
                <ChevronDown className="w-5 h-5 shrink-0" style={{ color: '#ffffff' }} />
              ) : (
                <ChevronRight className="w-5 h-5 shrink-0" style={{ color: '#ffffff' }} />
              )}
            </button>

            {toolsDropdownOpen && (
              <div className="mt-2 ml-2 pl-2.5 border-l-2 border-orange-200 space-y-1.5">
                {BANKER_TOOLS_CATALOG.map((tool) => {
                  const isSelected = section === 'tools' && activeTool === tool.id;
                  return (
                    <button
                      key={tool.id}
                      onClick={() => openTool(tool.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-[19px] leading-snug transition flex items-center gap-2.5 border ${
                        isSelected
                          ? 'bg-orange-50 text-orange-950 font-bold border-orange-300 border-l-4 border-l-orange-500 shadow-xs'
                          : 'bg-white text-slate-800 font-medium border-[#ECE9E1] hover:border-orange-300 hover:bg-orange-50/40'
                      } ${uiLang === 'bn' ? 'font-bangla' : ''}`}
                      title={`${tool.number}> ${tool.labelEn}`}
                    >
                      <span
                        className={`inline-flex items-center justify-center min-w-[28px] h-7 px-1.5 rounded-lg font-mono text-[13px] font-bold shrink-0 ${
                          isSelected
                            ? 'bg-orange-600 text-white'
                            : 'bg-[#F3F0E8] text-orange-700 border border-[#E2DDD0]'
                        }`}
                      >
                        {String(tool.number).padStart(2, '0')}
                      </span>
                      <span className="leading-snug">
                        {uiLang === 'bn' ? tool.labelBn.replace(/^[০-৯]+\.\s*/, '') : tool.labelEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 5. DEDICATED CONTENT WRITING BUTTON RIGHT UNDER TOOLS */}
          <button
            type="button"
            onClick={() => openTool('content-writing')}
            style={
              section === 'tools' && activeTool === 'content-writing'
                ? { backgroundColor: '#0f766e', color: '#ffffff' }
                : undefined
            }
            className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl text-[19px] leading-snug font-bold transition border ${
              section === 'tools' && activeTool === 'content-writing'
                ? 'bg-gradient-to-r from-teal-700 to-emerald-600 text-white border-teal-700 shadow-sm btn-dark-contrast'
                : 'bg-white text-slate-900 border-[#EAE7DF] hover:border-teal-500 hover:bg-teal-50/50 shadow-2xs'
            } ${uiLang === 'bn' ? 'font-bangla' : ''}`}
          >
            <span
              className="flex items-center gap-3 truncate"
              style={section === 'tools' && activeTool === 'content-writing' ? { color: '#ffffff' } : undefined}
            >
              <PenLine
                className={`w-5 h-5 shrink-0 ${
                  section === 'tools' && activeTool === 'content-writing' ? 'text-white' : 'text-teal-700'
                }`}
              />
              <span className="truncate">{uiLang === 'bn' ? 'CONTENT WRITING (কনটেন্ট)' : 'CONTENT WRITING'}</span>
            </span>
          </button>

          {/* 6. PAYMENT LINK BUTTON IN LEFT SIDEBAR */}
          <a
            href="https://sites.google.com/view/massbd-payment/payment?authuser=1"
            target="_blank"
            rel="noopener noreferrer"
            style={{ backgroundColor: '#059669', color: '#ffffff' }}
            className="w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl text-[19px] leading-snug font-bold transition border border-emerald-700 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white btn-dark-contrast shadow-xs"
          >
            <span className="flex items-center gap-3 truncate" style={{ color: '#ffffff' }}>
              <CreditCard className="w-5 h-5 shrink-0" style={{ color: '#d1fae5' }} />
              <span className="truncate" style={{ color: '#ffffff' }}>PAYMENT</span>
            </span>
            <ExternalLink className="w-4 h-4 shrink-0" style={{ color: '#ffffff' }} />
          </a>
        </nav>

        {/* Generated Social Media Quick Buttons (if user generated any) */}
        {socialMediaButtons.length > 0 && (
          <div className="px-3.5 py-2.5 border-t border-[#E5E2D9] bg-white">
            <GeneratedSocialButtonsStrip buttons={socialMediaButtons} compact />
          </div>
        )}

        {/* Developer / Active Officer Card */}
        <div className="p-4 border-t border-[#E5E2D9] bg-[#F7F5EF]">
          <div className="text-[18px] font-bold text-slate-900 truncate">MDHOSSAIN</div>
          <div className="text-[14px] font-semibold text-orange-700 tracking-wide truncate">DEVELOPER</div>
          <div className="mt-1.5 inline-flex items-center gap-1.5 text-[12px] text-emerald-700 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            HITL Dual-Control Active
          </div>
        </div>
      </aside>
      )}

      {/* Mobile / Tablet Slide-Over Drawer — Pro 20px Buttons */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[88vw] bg-[#FDFCFA] border-r border-[#E5E2D9] h-full flex flex-col z-10 shadow-2xl">
            <div className="p-4 border-b border-orange-700/30 bg-gradient-to-r from-orange-600 to-orange-500 flex items-center justify-between text-white">
              <div className="flex items-center gap-2.5">
                <Shield className="w-6 h-6 text-white" />
                <div>
                  <span className="font-bold text-[19px] text-white block leading-tight">ANWAR AI</span>
                  <span className="text-[11px] font-semibold text-orange-100">{t.appSubtitle}</span>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl text-white/90 hover:bg-white/20"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
              {/* Mobile / Tablet Back to Original Portal */}
              <a
                href={originalPortalUrl}
                style={{ backgroundColor: '#fff7ed', color: '#9a3412' }}
                className={`w-full flex items-center justify-between gap-2 px-4 py-3 rounded-2xl text-[16px] font-bold transition border-2 border-orange-400 hover:bg-orange-100 ${uiLang === 'bn' ? 'font-bangla' : ''}`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <ArrowLeft className="w-4 h-4 shrink-0 text-orange-600" />
                  <span className="truncate">
                    {uiLang === 'bn' ? 'মূল পোর্টালে ফিরে যান' : 'Back to Main Portal'}
                  </span>
                </span>
              </a>

              {/* Mobile / Tablet Top DASHBOARD Dropdown */}
              <div>
                <button
                  type="button"
                  onClick={() => setDashboardDropdownOpen((o) => !o)}
                  style={{ backgroundColor: '#0f172a', color: '#ffffff' }}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl text-[18px] font-bold bg-slate-900 text-white btn-dark-contrast shadow-xs"
                >
                  <span className="flex items-center gap-3" style={{ color: '#ffffff' }}>
                    <LayoutGrid className="w-5 h-5 shrink-0" style={{ color: '#fb923c' }} />
                    <span style={{ color: '#ffffff' }}>DASHBOARD</span>
                  </span>
                  {dashboardDropdownOpen ? (
                    <ChevronDown className="w-5 h-5 shrink-0" style={{ color: '#ffffff' }} />
                  ) : (
                    <ChevronRight className="w-5 h-5 shrink-0" style={{ color: '#ffffff' }} />
                  )}
                </button>
                {dashboardDropdownOpen && (
                  <div className="mt-2 ml-2 pl-2.5 border-l-2 border-slate-300 space-y-1.5">
                    {dashboardMenuItems.map((item) => {
                      const Icon = item.icon;
                      const isSelected = section === 'dashboard' && dashboardSubPage === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => openDashboardPage(item.id)}
                          className={`w-full text-left px-3 py-2.5 rounded-xl text-[16px] leading-snug font-semibold flex items-center gap-2.5 border ${
                            isSelected
                              ? 'bg-orange-50 text-orange-950 font-bold border-orange-300'
                              : 'bg-white text-slate-800 border-[#ECE9E1]'
                          }`}
                        >
                          <span className="inline-flex items-center justify-center min-w-[26px] h-6 px-1 rounded-md bg-[#F3F0E8] font-mono text-[12px] font-bold text-slate-800 shrink-0">
                            {String(item.num).padStart(2, '0')}
                          </span>
                          <Icon className="w-4 h-4 shrink-0 text-orange-600" />
                          <span>{uiLang === 'bn' ? item.labelBn : item.labelEn}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {navItems
                .filter((n) => n.group === 'desk')
                .map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => navigateTo(item.id)}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl text-[18px] font-bold transition border ${
                      active
                        ? 'bg-orange-50 text-orange-950 border-orange-300 border-l-4 border-l-orange-500'
                        : 'bg-white text-slate-900 border-[#EAE7DF] hover:bg-orange-50/40'
                    }`}
                  >
                    <span className="flex items-center gap-3 truncate">
                      <Icon className="w-5 h-5 shrink-0 text-orange-600" />
                      <span className="truncate">{item.label}</span>
                    </span>
                  </button>
                );
              })}

              {/* Mobile / Tablet Slide-Over STUDY CONTENT Button */}
              <button
                type="button"
                onClick={() => navigateTo('study')}
                style={section === 'study' ? { backgroundColor: '#059669', color: '#ffffff' } : undefined}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl text-[18px] font-bold transition border ${
                  section === 'study'
                    ? 'bg-emerald-600 text-white border-emerald-700 btn-dark-contrast'
                    : 'bg-white text-slate-900 border-[#EAE7DF] hover:bg-emerald-50/50'
                }`}
              >
                <span className="flex items-center gap-3 truncate">
                  <BookOpen className={`w-5 h-5 shrink-0 ${section === 'study' ? 'text-white' : 'text-emerald-700'}`} />
                  <span className="truncate">{uiLang === 'bn' ? 'স্টাডি কনটেন্ট' : 'STUDY CONTENT'}</span>
                </span>
              </button>

              {/* Mobile Inline Form Under STUDY CONTENT */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!sidebarBookInput.trim()) return;
                  handleSubmitBookRequest(sidebarBookInput.trim());
                  setSidebarBookInput('');
                  setSidebarBookSaved(true);
                  setTimeout(() => setSidebarBookSaved(false), 3500);
                }}
                className="rounded-2xl border border-emerald-300 bg-emerald-50/60 p-3 space-y-2"
              >
                <label className="block text-[12px] font-bold text-emerald-950 font-bangla">
                  {uiLang === 'bn'
                    ? 'পছন্দের বই বা কনটেন্ট লিখে জমা দিন:'
                    : 'Write your book name or content that you want:'}
                </label>
                <input
                  type="text"
                  required
                  value={sidebarBookInput}
                  onChange={(e) => setSidebarBookInput(e.target.value)}
                  placeholder={uiLang === 'bn' ? 'বইয়ের নাম বা কনটেন্ট...' : 'Book name or content...'}
                  className="w-full rounded-xl bg-white border border-emerald-200 px-3 py-2 text-[13px] text-slate-900"
                />
                <button
                  type="submit"
                  style={{ backgroundColor: '#059669', color: '#ffffff' }}
                  className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[13px] font-bold py-1.5 px-3 transition"
                >
                  Submit
                </button>
              </form>

              {/* Mobile / Tablet Slide-Over TOOLS Dropdown */}
              <div>
                <button
                  type="button"
                  onClick={() => setToolsDropdownOpen((o) => !o)}
                  style={{ backgroundColor: '#ea580c', color: '#ffffff' }}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl text-[18px] font-bold bg-gradient-to-r from-orange-600 to-amber-500 text-white btn-dark-contrast shadow-xs"
                >
                  <span className="flex items-center gap-3" style={{ color: '#ffffff' }}>
                    <Wrench className="w-5 h-5 shrink-0" style={{ color: '#fef3c7' }} />
                    <span style={{ color: '#ffffff' }}>{uiLang === 'bn' ? 'TOOLS (১৬টি টুলস)' : 'TOOLS (16)'}</span>
                  </span>
                  {toolsDropdownOpen ? (
                    <ChevronDown className="w-5 h-5 shrink-0" style={{ color: '#ffffff' }} />
                  ) : (
                    <ChevronRight className="w-5 h-5 shrink-0" style={{ color: '#ffffff' }} />
                  )}
                </button>
                {toolsDropdownOpen && (
                  <div className="mt-2 ml-2 pl-2.5 border-l-2 border-orange-200 space-y-1.5">
                    {BANKER_TOOLS_CATALOG.map((tool) => (
                      <button
                        key={tool.id}
                        onClick={() => openTool(tool.id)}
                        className={`w-full text-left px-3 py-2.5 rounded-xl text-[16px] leading-snug font-medium flex items-center gap-2.5 border ${
                          section === 'tools' && activeTool === tool.id
                            ? 'bg-orange-50 text-orange-950 font-bold border-orange-300'
                            : 'bg-white text-slate-800 border-[#ECE9E1]'
                        } ${uiLang === 'bn' ? 'font-bangla' : ''}`}
                      >
                        <span className="inline-flex items-center justify-center min-w-[26px] h-6 px-1 rounded-md bg-[#F3F0E8] font-mono text-[12px] font-bold text-orange-700 shrink-0">
                          {String(tool.number).padStart(2, '0')}
                        </span>
                        <span className="leading-snug">
                          {uiLang === 'bn' ? tool.labelBn.replace(/^[০-৯]+\.\s*/, '') : tool.labelEn}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Dedicated CONTENT WRITING Button right under TOOLS */}
              <button
                type="button"
                onClick={() => openTool('content-writing')}
                style={
                  section === 'tools' && activeTool === 'content-writing'
                    ? { backgroundColor: '#0f766e', color: '#ffffff' }
                    : undefined
                }
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl text-[18px] font-bold transition border ${
                  section === 'tools' && activeTool === 'content-writing'
                    ? 'bg-teal-700 text-white border-teal-700 btn-dark-contrast'
                    : 'bg-white text-slate-900 border-[#EAE7DF] hover:bg-teal-50/50'
                }`}
              >
                <span className="flex items-center gap-3 truncate">
                  <PenLine
                    className={`w-5 h-5 shrink-0 ${
                      section === 'tools' && activeTool === 'content-writing' ? 'text-white' : 'text-teal-700'
                    }`}
                  />
                  <span className="truncate">{uiLang === 'bn' ? 'CONTENT WRITING (কনটেন্ট)' : 'CONTENT WRITING'}</span>
                </span>
              </button>

              {/* Mobile PAYMENT Link Button */}
              <a
                href="https://sites.google.com/view/massbd-payment/payment?authuser=1"
                target="_blank"
                rel="noopener noreferrer"
                style={{ backgroundColor: '#059669', color: '#ffffff' }}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl text-[18px] font-bold transition border border-emerald-700 bg-gradient-to-r from-emerald-600 to-teal-600 text-white btn-dark-contrast shadow-xs"
              >
                <span className="flex items-center gap-3 truncate" style={{ color: '#ffffff' }}>
                  <CreditCard className="w-5 h-5 shrink-0" style={{ color: '#d1fae5' }} />
                  <span className="truncate" style={{ color: '#ffffff' }}>PAYMENT</span>
                </span>
                <ExternalLink className="w-4 h-4 shrink-0" style={{ color: '#ffffff' }} />
              </a>
            </div>

            {/* Mobile Drawer Generated Social Media Buttons */}
            {socialMediaButtons.length > 0 && (
              <div className="px-3.5 py-2.5 border-t border-[#E5E2D9] bg-white">
                <GeneratedSocialButtonsStrip buttons={socialMediaButtons} compact />
              </div>
            )}

            {/* Mobile Drawer Footer — Developer Credit */}
            <div className="p-3.5 border-t border-[#E5E2D9] bg-[#F7F5EF] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[15px] font-bold text-slate-900 truncate">MDHOSSAIN</div>
                <div className="text-[12px] font-semibold text-orange-700 tracking-wide truncate">DEVELOPER</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (!adminUnlocked) {
                    setPendingAdminSection(null);
                    setAdminPasswordError('');
                    setAdminPasswordInput('');
                    setAdminModalOpen(true);
                  } else {
                    setAdminMenuOpen(true);
                  }
                }}
                style={{ color: '#ffffff' }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white btn-dark-contrast shrink-0"
              >
                {adminUnlocked ? <Unlock className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
                <span>Admin</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar (All Viewports — Pixel-Locked Single-Row 64px Executive Orange Theme) */}
        <header
          style={{
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'nowrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            height: isDesktop ? '64px' : '56px',
            minHeight: isDesktop ? '64px' : '56px',
            maxHeight: isDesktop ? '64px' : '56px',
            width: '100%',
            boxSizing: 'border-box',
          }}
          className="sticky top-0 z-30 border-b border-orange-700/25 bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 text-white shadow-sm px-2.5 sm:px-6"
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: '8px',
              minWidth: 0,
              flex: '1 1 0%',
              overflow: 'hidden',
            }}
          >
            {!isDesktop && (
              <>
                <button
                  onClick={() => setMobileMenuOpen(true)}
                  className="p-2 rounded-xl bg-white/20 border border-white/30 text-white hover:bg-white/30 shrink-0 inline-flex items-center justify-center"
                  aria-label="Open navigation menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-1.5 min-w-0">
                  <Shield className="w-5 h-5 text-white shrink-0" />
                  <div className="leading-tight min-w-0">
                    <span className="font-bold text-[14px] sm:text-[15px] text-white block truncate">ANWAR AI</span>
                    <span className="text-[9px] font-semibold text-orange-100 block truncate">BANK AI AGENT</span>
                  </div>
                </div>
              </>
            )}
            {isDesktop && (
              <div className="flex items-center gap-2 text-xs text-orange-50 min-w-0 overflow-hidden">
                <span className="px-2.5 py-1 rounded-lg bg-white/20 text-white border border-white/30 font-semibold backdrop-blur-xs shrink-0 whitespace-nowrap">
                  Live Desk Environment
                </span>
                <span className="text-orange-200 hidden xl:inline shrink-0">•</span>
                <span className="font-medium text-white/95 truncate hidden xl:inline">
                  Preparation Separated from Final Human Authorization
                </span>
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              flexWrap: 'nowrap',
              alignItems: 'center',
              gap: isDesktop ? '8px' : '6px',
              flexShrink: 0,
            }}
          >
            <a
              href={originalPortalUrl}
              style={{ backgroundColor: '#fff7ed', color: '#9a3412' }}
              className="inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl text-xs font-extrabold border border-white hover:bg-orange-100 shadow-xs transition whitespace-nowrap"
              title="Back to Main Portal (ANWAR AI PORTAL)"
              aria-label="Back to Main Portal"
            >
              <ArrowLeft className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span className="hidden sm:inline">{uiLang === 'bn' ? 'মূল পোর্টালে ফিরুন' : 'Back to Main Portal'}</span>
            </a>

            <button
              onClick={() => {
                const nextDialect =
                  resolveDialect(voiceConfig) === 'bn-BD'
                    ? 'bn-IN'
                    : resolveDialect(voiceConfig) === 'bn-IN'
                      ? 'en-US'
                      : 'bn-BD';
                const nextLang: UiLanguage = nextDialect === 'en-US' ? 'en' : 'bn';
                handleUiLangChange(nextLang);
                handleVoiceConfigChange({ ...voiceConfig, language: nextLang, dialect: nextDialect });
              }}
              style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
              className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-slate-900 btn-light-contrast border border-white/80 hover:bg-orange-50 shadow-xs transition font-bangla whitespace-nowrap"
              title="Switch between Bangladeshi Bangla (BD), Indian Bangla (IN), and English"
            >
              <span className="sm:hidden" style={{ color: '#0f172a' }}>
                {resolveDialect(voiceConfig) === 'bn-BD'
                  ? 'BD'
                  : resolveDialect(voiceConfig) === 'bn-IN'
                    ? 'IN'
                    : 'EN'}
              </span>
              <span className="hidden sm:inline" style={{ color: '#0f172a' }}>
                {resolveDialect(voiceConfig) === 'bn-BD'
                  ? '🇧🇩 বাংলা BD'
                  : resolveDialect(voiceConfig) === 'bn-IN'
                    ? '🇮🇳 বাংলা IN'
                    : '🇺🇸 EN'}
              </span>
            </button>

            {/* PASSWORD-LOCKED ADMIN DROPDOWN BUTTON (Houses HITL, Immutable Audit Log & Policy/Drive E:\) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (!adminUnlocked) {
                    setPendingAdminSection(null);
                    setAdminPasswordError('');
                    setAdminPasswordInput('');
                    setAdminModalOpen(true);
                  } else {
                    setAdminMenuOpen((o) => !o);
                  }
                }}
                style={{ backgroundColor: '#0f172a', color: '#ffffff' }}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-900 text-white btn-dark-contrast border border-slate-800 hover:bg-slate-800 shadow-xs transition whitespace-nowrap"
              >
                {adminUnlocked ? (
                  <Unlock className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                )}
                <span className="sm:hidden" style={{ color: '#ffffff' }}>Admin</span>
                <span className="hidden sm:inline" style={{ color: '#ffffff' }}>{uiLang === 'bn' ? 'অ্যাডমিন (Admin)' : 'Admin'}</span>
                {adminUnlocked && pendingHitlCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-500 text-white">
                    {pendingHitlCount}
                  </span>
                )}
                <ChevronDown className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform shrink-0 ${adminMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {adminUnlocked && adminMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setAdminMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-[min(22rem,calc(100vw-24px))] rounded-2xl bg-[#FDFCFA] border border-[#DFDBD0] shadow-2xl p-2.5 z-50 space-y-1.5">
                    <div className="px-3 py-1 flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {uiLang === 'bn' ? 'অ্যাডমিন কন্ট্রোল (আনলকড)' : 'Admin Controls (Unlocked)'}
                      </span>
                      <button
                        type="button"
                        onClick={handleLockAdminPanel}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                      >
                        <Lock className="w-3 h-3" />
                        Lock
                      </button>
                    </div>
                    {navItems
                      .filter((n) => n.group === 'gov')
                      .map((item) => {
                        const Icon = item.icon;
                        const active = section === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => navigateTo(item.id)}
                            className={`w-full flex items-center justify-between gap-2.5 px-4 py-3 rounded-xl text-[20px] leading-snug font-semibold transition border text-left ${
                              active
                                ? 'bg-orange-50 text-orange-950 border-orange-300 border-l-4 border-l-orange-500'
                                : 'bg-white text-slate-900 border-[#EAE7DF] hover:border-orange-300 hover:bg-orange-50/40'
                            }`}
                          >
                            <span className="flex items-center gap-3 truncate">
                              <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-orange-600' : 'text-slate-600'}`} />
                              <span className="truncate">{item.label}</span>
                            </span>
                            {item.badge !== undefined && item.badge > 0 && (
                              <span className="px-2.5 py-0.5 rounded-full text-[13px] font-bold bg-orange-600 text-white shrink-0">
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Desk Workspace — Pro 20px Readable Body Scale */}
        <main className="pro-body-20 flex-1 min-w-0 p-3.5 sm:p-6 lg:p-8 pb-32 lg:pb-16 max-w-[1600px] w-full mx-auto">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-[#E5E2D9] bg-white p-8 text-center shadow-xs space-y-2">
                <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <div className="text-sm font-semibold text-slate-600 font-bangla">
                  {uiLang === 'bn' ? 'লোড হচ্ছে...' : 'Loading workspace module...'}
                </div>
              </div>
            }
          >
          {section === 'overview' && (
            <OverviewDashboard
              uiLang={uiLang}
              onChangeUiLang={handleUiLangChange}
              voiceConfig={voiceConfig}
              onChangeVoiceConfig={handleVoiceConfigChange}
              hitlQueue={hitlQueue}
              auditEntries={auditEntries}
              recentRuns={recentRuns}
              completedTasks={completedTasks}
              onDeleteCompletedTask={handleDeleteCompletedTask}
              policy={policy}
              selectedAiModelId={selectedAiModelId}
              onChangeSelectedAiModelId={handleSelectedAiModelChange}
              freeAiKeys={freeAiKeys}
              serverDiscovery={serverDiscovery}
              onNavigate={navigateTo}
              onRunBlueprint={(key, promptText) => executeBlueprint(key, promptText)}
              onExecuteAvatarCommand={handleExecuteAvatarCommand}
              onDynamicJobCompleted={handleDynamicJobCompleted}
              onOpenRun={(run) => setActiveRun(run)}
              onStorageStatusUpdate={(st) => setStorageStatus(st)}
              onNotify={showToast}
            />
          )}

          {section === 'dashboard' && (
            <DashboardView
              activeSubPage={dashboardSubPage}
              onSelectSubPage={setDashboardSubPage}
              uiLang={uiLang}
              trainingRecords={trainingRecords}
              onChangeTrainingRecords={setTrainingRecords}
              onlineSkillJobs={onlineSkillJobs}
              socialMediaButtons={socialMediaButtons}
              onChangeSocialMediaButtons={setSocialMediaButtons}
              adminUnlocked={adminUnlocked}
              onOpenAdminJobsManager={() => navigateTo('admin-jobs')}
              onNotify={showToast}
            />
          )}

          {section === 'admin-jobs' && (
            <AdminJobsManagerView
              jobs={onlineSkillJobs}
              onChangeJobs={setOnlineSkillJobs}
              officerName={officerName}
              onNotify={showToast}
            />
          )}

          {section === 'admin-study-requests' && (
            <AdminStudyRequestsView
              requests={studyBookRequests}
              onChangeRequests={setStudyBookRequests}
              onNotify={showToast}
            />
          )}

          {section === 'kyc' && (
            <KycDeskView
              cases={kycCases}
              policy={policy}
              onRunWorkflow={(key) => executeBlueprint(key)}
              onStageHitl={handleStageHitl}
              onUploadSimulatedDoc={handleUploadKycDoc}
            />
          )}

          {section === 'credit' && (
            <CreditDeskView
              applications={creditApps}
              policy={policy}
              onRunWorkflow={(key) => executeBlueprint(key)}
              onStageHitl={handleStageHitl}
            />
          )}

          {section === 'service' && (
            <ServiceDeskView
              tickets={serviceTickets}
              payments={paymentExceptions}
              disputes={disputes}
              policy={policy}
              onRunWorkflow={(key) => executeBlueprint(key)}
              onStageHitl={handleStageHitl}
            />
          )}

          {section === 'aml' && (
            <AmlDeskView
              alerts={amlAlerts}
              policy={policy}
              onRunWorkflow={(key) => executeBlueprint(key)}
              onStageHitl={handleStageHitl}
              onClearFalsePositive={handleClearFalsePositive}
            />
          )}

          {section === 'backoffice' && (
            <BackOfficeDeskView
              reconBreaks={reconBreaks}
              rmBriefs={rmBriefs}
              complaints={complaints}
              policy={policy}
              onRunWorkflow={(key) => executeBlueprint(key)}
              onStageHitl={handleStageHitl}
            />
          )}

          {section === 'study' && (
            <StudyContentView
              uiLang={uiLang}
              voiceConfig={voiceConfig}
              selectedAiModelId={selectedAiModelId}
              freeAiKeys={freeAiKeys}
              onRecordCompletedTask={handleRecordCompletedTask}
              onSubmitBookRequest={handleSubmitBookRequest}
              onStorageStatusUpdate={(st) => setStorageStatus(st)}
              onNotify={showToast}
            />
          )}

          {section === 'tools' && (
            <ToolsSuiteView
              activeTool={activeTool}
              onSelectTool={(id) => setActiveTool(id)}
              uiLang={uiLang}
              voiceConfig={voiceConfig}
              selectedAiModelId={selectedAiModelId}
              freeAiKeys={freeAiKeys}
              onChangeFreeAiKeys={handleFreeAiKeysChange}
              clients={clients}
              onChangeClients={setClients}
              lockers={lockers}
              onChangeLockers={setLockers}
              onRecordCompletedTask={handleRecordCompletedTask}
              onStorageStatusUpdate={(st) => setStorageStatus(st)}
              onNotify={showToast}
            />
          )}

          {section === 'hitl' && (
            <HitlQueueView
              items={hitlQueue}
              policy={policy}
              officerName={officerName}
              officerRole={officerRole}
              highlightedId={highlightedHitlId}
              onDecision={handleHitlDecision}
            />
          )}

          {section === 'audit' && (
            <AuditTrailView
              entries={auditEntries}
              onExportToDriveE={handleExportAuditToDriveE}
            />
          )}

          {section === 'guardrails' && (
            <GuardrailsView
              policy={policy}
              onChangePolicy={handlePolicyChange}
              officerName={officerName}
              officerRole={officerRole}
              onChangeOfficer={(name, role) => {
                setOfficerName(name);
                setOfficerRole(role);
              }}
              selectedAiModelId={selectedAiModelId}
              onChangeSelectedAiModelId={handleSelectedAiModelChange}
              freeAiKeys={freeAiKeys}
              onChangeFreeAiKeys={handleFreeAiKeysChange}
              serverDiscovery={serverDiscovery}
              storageStatus={storageStatus}
              onCreateBackup={handleCreateBackupOnDriveE}
            />
          )}
          </Suspense>
          {/* Persistent Bottom Line Channel Bar on Every Page */}
          <footer className="mt-8 mb-16 lg:mb-2 pt-4 border-t border-[#E5E2D9]">
            <div className="rounded-xl bg-slate-900 text-white border border-slate-700 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm shadow-xs">
              <div className="flex items-center gap-2 font-bold flex-wrap justify-center sm:justify-start">
                <PlayCircle className="w-5 h-5 text-red-500 shrink-0" />
                <span>AI_AUTOMATION Channel:</span>
                <a
                  href="https://www.youtube.com/@mdhossain5501-f4g"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-300 hover:text-amber-200 underline break-all"
                >
                  https://www.youtube.com/@mdhossain5501-f4g
                </a>
              </div>
              <a
                href="https://www.youtube.com/@mdhossain5501-f4g"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold shrink-0 transition"
              >
                <PlayCircle className="w-4 h-4" />
                <span>Open AI_AUTOMATION Channel</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </footer>
        </main>

        {/* Mobile & Small Tablet Persistent Bottom Navigation Bar (Only mounted below 1024px) */}
        {!isDesktop && (
        <nav className="mobile-only-nav fixed bottom-0 inset-x-0 z-40 bg-[#FDFCFA]/95 backdrop-blur-md border-t border-[#E5E2D9] px-2 pt-1.5 pb-safe shadow-[0_-4px_16px_rgba(15,23,42,0.06)]">
          <div className="grid grid-cols-4 gap-1.5 max-w-md mx-auto">
            <button
              type="button"
              onClick={() => navigateTo('overview')}
              className={`relative flex flex-col items-center justify-center py-2 rounded-xl text-[11px] font-semibold transition ${
                section === 'overview'
                  ? 'text-orange-700 bg-orange-50'
                  : 'text-slate-600 hover:bg-[#F3F0E8]'
              }`}
            >
              <LayoutDashboard className="w-5 h-5 mb-0.5" />
              <span>{uiLang === 'bn' ? 'হোম' : 'Home'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setToolsDropdownOpen(true);
                setMobileMenuOpen(true);
              }}
              className={`relative flex flex-col items-center justify-center py-2 rounded-xl text-[11px] font-semibold transition ${
                section === 'tools'
                  ? 'text-orange-700 bg-orange-50'
                  : 'text-slate-600 hover:bg-[#F3F0E8]'
              }`}
            >
              <Wrench className="w-5 h-5 mb-0.5" />
              <span>{uiLang === 'bn' ? 'টুলস (১৬)' : 'Tools (16)'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSection('overview');
                window.scrollTo({ top: 0, behavior: 'smooth' });
                handleFloatingMicCommand(voiceConfig.gender);
              }}
              className="relative flex flex-col items-center justify-center py-2 rounded-xl text-[11px] font-semibold text-emerald-700 bg-emerald-50/80 hover:bg-emerald-100/80 transition"
            >
              <Shield className="w-5 h-5 mb-0.5" />
              <span>{uiLang === 'bn' ? 'AI ভয়েস' : 'AI Voice'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!adminUnlocked) {
                  setPendingAdminSection('hitl');
                  setAdminPasswordError('');
                  setAdminPasswordInput('');
                  setAdminModalOpen(true);
                } else {
                  setAdminMenuOpen((o) => !o);
                }
              }}
              className={`relative flex flex-col items-center justify-center py-2 rounded-xl text-[11px] font-semibold transition ${
                isAdminProtectedSection(section)
                  ? 'text-orange-700 bg-orange-50'
                  : 'text-slate-700 hover:bg-[#F3F0E8]'
              }`}
            >
              {adminUnlocked ? (
                <Unlock className="w-5 h-5 mb-0.5 text-emerald-600" />
              ) : (
                <Lock className="w-5 h-5 mb-0.5 text-amber-600" />
              )}
              <span>{uiLang === 'bn' ? 'অ্যাডমিন' : 'Admin'}</span>
              {adminUnlocked && pendingHitlCount > 0 && (
                <span className="absolute top-1 right-4 min-w-[16px] h-4 px-1 rounded-full bg-orange-600 text-white text-[9px] font-bold flex items-center justify-center">
                  {pendingHitlCount}
                </span>
              )}
            </button>
          </div>
        </nav>
        )}
      </div>

      {/* Live Multi-Step Agent Workflow Trace Drawer */}
      <Suspense fallback={null}>
        <WorkflowRunnerDrawer
          run={activeRun}
          confidenceThreshold={policy.minExtractionConfidence}
          onClose={() => setActiveRun(null)}
          onGoToHitl={(hitlId) => {
            setActiveRun(null);
            if (hitlId) setHighlightedHitlId(hitlId);
            navigateTo('hitl');
          }}
        />
      </Suspense>

      {/* Collapsible Floating Dual Male & Female AI Avatar Command Dock (Never blocks tool action buttons) */}
      {section !== 'overview' && (
        <div className="fixed bottom-[76px] lg:bottom-4 right-3 z-30 flex items-center gap-1 rounded-full bg-white/95 backdrop-blur border border-[#DCD8CC] p-1 shadow-lg">
          {!voiceDockCollapsed && (
            <>
              <button
                onClick={() => handleFloatingMicCommand('female')}
                className={`group flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full border transition ${
                  voiceConfig.gender === 'female'
                    ? 'bg-pink-50 border-pink-300'
                    : 'bg-transparent border-transparent hover:bg-[#F4F2EC]'
                }`}
                title="Give voice command to Female AI Avatar (Nusrat / Clara)"
              >
                <span className="w-8 h-8 rounded-full overflow-hidden border-2 border-emerald-600 shrink-0">
                  <img
                    src="./avatars/female-avatar-pro.jpg"
                    alt="Female AI Avatar"
                    className="w-full h-full object-cover object-top"
                  />
                </span>
                <span className={`text-[11px] font-bold text-slate-800 hidden sm:inline ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                  {uiLang === 'bn' ? 'নুসরাত 🎤' : 'Clara 🎤'}
                </span>
              </button>

              <button
                onClick={() => handleFloatingMicCommand('male')}
                className={`group flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full border transition ${
                  voiceConfig.gender === 'male'
                    ? 'bg-sky-50 border-sky-300'
                    : 'bg-transparent border-transparent hover:bg-[#F4F2EC]'
                }`}
                title="Give voice command to Male AI Avatar (Arif / Marcus)"
              >
                <span className="w-8 h-8 rounded-full overflow-hidden border-2 border-emerald-600 shrink-0">
                  <img
                    src="./avatars/male-avatar-pro.jpg"
                    alt="Male AI Avatar"
                    className="w-full h-full object-cover object-top"
                  />
                </span>
                <span className={`text-[11px] font-bold text-slate-800 hidden sm:inline ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                  {uiLang === 'bn' ? 'আরিফ 🎤' : 'Marcus 🎤'}
                </span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setVoiceDockCollapsed((v) => !v)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition"
            title={voiceDockCollapsed ? 'Open Voice Avatars (Clara / Marcus)' : 'Minimize Voice Avatars'}
            aria-label={voiceDockCollapsed ? 'Open Voice Avatars' : 'Minimize Voice Avatars'}
          >
            <span>{voiceDockCollapsed ? '🎤 AI' : '×'}</span>
          </button>
        </div>
      )}

      {/* ADMIN PANEL SECURITY PASSWORD MODAL */}
      {adminModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAdminUnlockSubmit}
            className="w-full max-w-md rounded-3xl bg-[#FDFCFA] border border-[#DFDBD0] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-gradient-to-r from-orange-600 to-amber-500 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Lock className="w-5 h-5" />
                <span className={`font-bold text-[19px] ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                  {uiLang === 'bn' ? 'অ্যাডমিন প্যানেল লক' : 'Admin Panel Locked'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAdminModalOpen(false)}
                className="p-1.5 rounded-xl text-white/90 hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className={`text-sm text-slate-700 ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                {uiLang === 'bn'
                  ? 'মানব অনুমোদন (HITL), অপরিবর্তনীয় অডিট লগ এবং নীতিমালা ও ড্রাইভ E:\\ অ্যাক্সেস করতে অ্যাডমিন পাসওয়ার্ড দিন।'
                  : 'Enter the Admin password to unlock HITL Approvals, Immutable Audit Trail, and Policy & Drive E:\\ settings.'}
              </p>

              <div className="relative">
                <input
                  type={showAdminPassword ? 'text' : 'password'}
                  autoFocus
                  value={adminPasswordInput}
                  onChange={(e) => {
                    setAdminPasswordInput(e.target.value);
                    setAdminPasswordError('');
                  }}
                  placeholder="Enter Admin Password..."
                  className="w-full rounded-2xl bg-white border border-[#D8D4C8] pl-4 pr-12 py-3 text-slate-900 focus:outline-none focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShowAdminPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-900"
                  aria-label="Toggle password visibility"
                >
                  {showAdminPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {adminPasswordError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-800">
                  {adminPasswordError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setAdminModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#EFECE4] text-slate-800 hover:bg-[#E4E0D5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold bg-orange-600 text-white hover:bg-orange-700"
                >
                  <Unlock className="w-4 h-4" />
                  Unlock Admin
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto z-50 max-w-md rounded-2xl bg-slate-900 border border-emerald-600 text-white px-4 py-3 text-xs sm:text-sm shadow-2xl flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
