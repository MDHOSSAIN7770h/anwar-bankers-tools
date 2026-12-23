export type DeskCategory = 'kyc' | 'credit' | 'service' | 'aml' | 'backoffice';

export type NavSection =
  | 'overview'
  | 'dashboard'
  | 'kyc'
  | 'credit'
  | 'service'
  | 'aml'
  | 'backoffice'
  | 'hitl'
  | 'audit'
  | 'guardrails'
  | 'admin-jobs'
  | 'admin-study-requests'
  | 'tools'
  | 'study';

export type DashboardSubPage =
  | 'training-record'
  | 'training-completed'
  | 'online-skills-selling'
  | 'online-business';

export interface TrainingRecordItem {
  id: string;
  title: string;
  provider: string;
  category: string;
  enrolledDate: string;
  targetCompletionDate: string;
  progressPct: number;
  instructor: string;
  mode: 'Online' | 'Classroom' | 'Hybrid';
  status: 'Enrolled' | 'In Progress' | 'Completed';
  completedDate?: string;
  gradeOrScore?: string;
  certificateId?: string;
  notes?: string;
}

export interface OnlineSkillJob {
  id: string;
  title: string;
  category: string;
  clientOrPlatform: string;
  budgetOrRate: string;
  skills: string[];
  deadline: string;
  applyUrl: string;
  description: string;
  status: 'Open' | 'Urgent' | 'Closed';
  postedAt: string;
  updatedBy: string;
}

export interface StudyBookRequestItem {
  id: string;
  bookOrContentName: string;
  details: string;
  requestedBy: string;
  status: 'Pending' | 'Reviewed' | 'Fulfilled';
  submittedAt: string;
}

export type SocialPlatformId = 'facebook' | 'youtube' | 'twitter' | 'whatsapp' | 'telegram';

export interface SocialMediaButtonEntry {
  platform: SocialPlatformId;
  url: string;
  generatedAt: string;
}

export type BankerToolId =
  | 'application-writing'
  | 'office-note'
  | 'circular-reading'
  | 'excel-checking'
  | 'picture-making'
  | 'audio-making'
  | 'picture-to-text'
  | 'text-to-picture'
  | 'excel-all-tasks'
  | 'email-writing'
  | 'whatsapp-writing'
  | 'client-data'
  | 'file-cabinet'
  | 'locker-management'
  | 'audio-to-text'
  | 'content-writing';

export interface ClientRecord {
  id: string;
  cifId: string;
  fullName: string;
  accountNo: string;
  phone: string;
  email: string;
  nidOrTin: string;
  segment: 'Retail' | 'SME' | 'Corporate' | 'VIP / Priority' | 'Friends' | 'Relative' | 'Others';
  balanceUsd: number;
  kycStatus: 'Verified' | 'Pending Refresh' | 'Attention';
  notes: string;
  updatedAt: string;
}

export interface LockerRecord {
  id: string;
  lockerNo: string;
  size: 'Small' | 'Medium' | 'Large';
  status: 'Occupied' | 'Available' | 'Rent Overdue' | 'Maintenance';
  holderName: string;
  accountNo: string;
  phone: string;
  nomineeName: string;
  annualRentUsd: number;
  rentDueDate: string;
  lastAccessLog: string;
  keyCustodian: string;
}

export interface SavedCompletedTask {
  id: string;
  taskNumber: number;
  timestamp: string;
  sourceLabel: string; // e.g., "Tool #1: Application Writing", "Command Desk (AML)", "Tool #5: Picture Making"
  sourceType: 'desk' | 'tool' | 'media';
  title: string;
  entityName?: string;
  aiModel: string;
  instruction: string;
  outputText?: string;
  imageDataUrl?: string;
  audioDataUrl?: string;
  savedDrivePath?: string;
}

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export type ApprovalStatus =
  | 'ai_preparing'
  | 'pending_hitl'
  | 'escalated'
  | 'dual_control_pending'
  | 'approved'
  | 'rejected';

export interface GuardrailPolicy {
  minExtractionConfidence: number; // % e.g., 85
  highValueEscalationUsd: number; // e.g., 25000
  dualControlThresholdUsd: number; // e.g., 100000
  autoClearFpConfidence: number; // % e.g., 92
  maxDtiRatio: number; // % e.g., 43
  minDscrRatio: number; // e.g., 1.25
  maxLtvRatio: number; // % e.g., 80
  strictSarHumanLock: boolean; // Always true by policy, visually enforced
  strictLoanApprovalLock: boolean;
  strictAccountClosureLock: boolean;
}

export interface AgentToolStep {
  id: string;
  stepNumber: number;
  name: string;
  toolName: string;
  dataSource: string;
  policyRule: string;
  status: 'queued' | 'running' | 'completed' | 'warning' | 'escalated';
  confidence: number;
  durationMs: number;
  summary: string;
  outputSnippet?: string;
}

export interface WorkflowRun {
  id: string;
  category: DeskCategory;
  subWorkflow: string;
  title: string;
  entityName: string;
  initiatedBy: string;
  startedAt: string;
  completedAt?: string;
  status: 'running' | 'awaiting_hitl' | 'escalated' | 'completed';
  overallConfidence: number;
  riskLevel: RiskLevel;
  monetaryImpactUsd?: number;
  steps: AgentToolStep[];
  recommendation: string;
  requiresDualControl: boolean;
  hitlItemId?: string;
}

export interface HitlQueueItem {
  id: string;
  category: DeskCategory;
  subCategory: string;
  title: string;
  entityName: string;
  accountRef: string;
  createdAt: string;
  slaDeadline: string;
  riskLevel: RiskLevel;
  confidence: number;
  monetaryImpactUsd?: number;
  status: ApprovalStatus;
  aiSummary: string;
  aiRecommendedAction: string;
  escalationReason?: string;
  requiresDualControl: boolean;
  firstApprover?: string;
  finalApprover?: string;
  decisionNote?: string;
  decidedAt?: string;
  evidenceTags: string[];
  draftArtifact?: {
    title: string;
    content: string;
  };
}

export interface AuditLogEntry {
  id: string;
  sequence: number;
  timestamp: string;
  actorType: 'AI_AGENT' | 'HUMAN_OFFICER' | 'POLICY_ENGINE' | 'SYSTEM';
  actorName: string;
  actorRole: string;
  category: DeskCategory | 'governance';
  action: string;
  promptOrTrigger: string;
  toolCall: string;
  dataSources: string[];
  rulesApplied: string[];
  confidence?: number;
  outcome: 'PREPARED' | 'ESCALATED' | 'APPROVED' | 'REJECTED' | 'BLOCKED' | 'LOGGED';
  previousHash: string;
  hash: string;
}

// 1. KYC & Onboarding
export interface KycDocument {
  id: string;
  docType: 'Passport' | 'Certificate of Incorporation' | 'W-9 / Tax Form' | 'Utility Bill' | 'UBO Declaration' | 'Articles of Association';
  fileName: string;
  status: 'verified' | 'expired' | 'missing' | 'low_confidence';
  confidence: number;
  expiryDate?: string;
  extractedFields: Record<string, { value: string; confidence: number; flag?: string }>;
}

export interface UboNode {
  name: string;
  ownershipPct: number;
  jurisdiction: string;
  pepStatus: 'Clear' | 'PEP Match (Tier 2)' | 'Sanctions Alert';
  sanctionsHit: boolean;
  role: string;
}

export interface KycCase {
  id: string;
  customerName: string;
  entityType: 'Corporate' | 'Individual';
  cifId: string;
  jurisdiction: string;
  riskRating: RiskLevel;
  cddReviewDate: string;
  daysToReview: number;
  status: 'Remediation Needed' | 'Ready for Compliance' | 'Escalated to MLRO' | 'Approved';
  sanctionsStatus: 'Clear' | 'Potential Match' | 'Confirmed Hit';
  pepStatus: 'Clear' | 'PEP Identified';
  overallConfidence: number;
  documents: KycDocument[];
  ubos: UboNode[];
  outreachDraft: string;
  aiFindings: string[];
}

// 2. Credit & Loan Origination
export interface CreditApplication {
  id: string;
  borrowerName: string;
  facilityType: 'Commercial Term Loan' | 'Residential Mortgage' | 'Working Capital LOC' | 'Equipment Finance';
  requestedAmountUsd: number;
  collateralValueUsd: number;
  annualIncomeOrEbitdaUsd: number;
  monthlyGrossIncomeUsd: number;
  monthlyDebtObligationsUsd: number;
  proposedMonthlyPaymentUsd: number;
  annualDebtServiceUsd: number;
  creditScore: number;
  extractionConfidence: number;
  status: 'File Inconsistencies' | 'Underwriting Ready' | 'Escalated' | 'Approved';
  documentsCollected: { name: string; status: 'verified' | 'discrepancy' | 'missing'; note: string }[];
  inconsistencies: string[];
  covenantHealth?: {
    currentDscr: number;
    minRequiredDscr: number;
    leverageRatio: number;
    maxLeverageRatio: number;
    daysPastDue: number;
    earlyWarningFlag: boolean;
    warningNote?: string;
  };
}

// 3. Front-Desk Service, Payments & Disputes
export interface ServiceTicket {
  id: string;
  channel: 'Email' | 'Mobile Chat' | 'Branch Queue';
  customerName: string;
  accountMask: string;
  requestType: 'Address Update' | 'Statement Request' | 'Card Replacement' | 'Fee Inquiry';
  summary: string;
  confidence: number;
  status: 'AI Drafted' | 'Pending Sign-off' | 'Completed';
  verificationChecks: string[];
  draftReply: string;
  slaRemainingMins: number;
}

export interface PaymentException {
  id: string;
  rail: 'Fedwire' | 'SWIFT gpi' | 'ACH (NACHA)' | 'FedNow';
  uetrOrTrace: string;
  sender: string;
  beneficiary: string;
  amountUsd: number;
  errorCode: string;
  errorDescription: string;
  status: 'Exception Detected' | 'Repair Staged' | 'Escalated' | 'Resolved';
  confidence: number;
  proposedRepair: string;
  customerNoticeDraft: string;
}

export interface DisputeCase {
  id: string;
  customerName: string;
  merchantName: string;
  network: 'Visa' | 'Mastercard' | 'ACH Reg E';
  reasonCode: string;
  amountUsd: number;
  transactionDate: string;
  regEDeadlineDays: number;
  authSignals: { threeDs: string; avs: string; cvv: string; deviceMatch: boolean };
  eligibilityResult: 'Eligible - Provisional Credit' | 'Ineligible - Compelling Evidence' | 'Manual Review Required';
  confidence: number;
  recommendedOutcome: string;
  status: 'Drafted' | 'Pending Approval' | 'Resolved';
}

// 4. Risk, Fraud & AML Triage
export interface AmlAlert {
  id: string;
  customerName: string;
  accountRef: string;
  alertType: 'Cash Structuring (<$10K)' | 'Rapid Cross-Border Layering' | 'Unusual Wire Velocity' | 'Crypto Off-Ramp Anomaly';
  triggeredAt: string;
  totalFlaggedUsd: number;
  riskScore: number; // 0-100
  falsePositiveLikelihood: number; // 0-100
  agentVerdict: 'Escalate - Draft SAR' | 'Recommend False-Positive Clear' | 'Enhanced Investigation';
  status: 'Open' | 'SAR Staged for BSA Officer' | 'Cleared (Audited)' | 'Filed';
  baselineComparison: {
    historicalMonthlyAvgUsd: number;
    current30DayUsd: number;
    zScore: number;
    peerGroupDeviation: string;
  };
  timelineEvents: { date: string; amountUsd: number; counterparty: string; rail: string; flag: string }[];
  counterparties: { name: string; jurisdiction: string; risk: RiskLevel; relationship: string }[];
  sarDraft?: {
    filingType: 'Initial SAR';
    fincenCategory: string;
    dateRange: string;
    suspiciousAmountUsd: number;
    narrative: string;
  };
}

// 5. Back-Office Reconciliation, RM Briefs & Complaints
export interface ReconBreak {
  id: string;
  sourceA: string;
  sourceB: string;
  reference: string;
  postedDate: string;
  amountAUsd: number;
  amountBUsd: number;
  varianceUsd: number;
  rootCauseCategory: 'Settlement Timing Cut-off' | 'Duplicate Gateway Posting' | 'FX Spread / Wire Fee' | 'Unapplied Beneficiary Credit';
  confidence: number;
  rootCauseNote: string;
  proposedJournalEntry: string;
  status: 'Unmatched' | 'Adjustment Staged' | 'Reconciled';
}

export interface RmClientBrief {
  id: string;
  clientName: string;
  segment: 'Commercial Mid-Market' | 'Private Wealth' | 'Corporate Treasury';
  relationshipManager: string;
  meetingTime: string;
  aumOrDepositsUsd: number;
  depositTrendPct: number;
  creditUtilizationPct: number;
  openTicketsCount: number;
  recentActivitySummary: string[];
  productGaps: string[];
  nextBestActions: { action: string; estimatedRevenueUsd: number; rationale: string }[];
  talkingPoints: string[];
}

export interface RegulatoryComplaint {
  id: string;
  customerName: string;
  channel: 'CFPB Portal' | 'Executive Email' | 'Branch Escalation' | 'Phone';
  category: 'Mortgage Servicing' | 'Wire Delay / Fees' | 'Unauthorized EFT (Reg E)' | 'Credit Reporting (FCRA)';
  routedDepartment: string;
  receivedDate: string;
  ackDeadlineDays: number;
  resolutionDeadlineDays: number;
  severity: RiskLevel;
  status: 'Categorized & Routed' | 'Response Drafted' | 'SLA At Risk' | 'Closed';
  summary: string;
  aiDraftResponse: string;
}
