import {
  AgentToolStep,
  DeskCategory,
  GuardrailPolicy,
  HitlQueueItem,
  RiskLevel,
  WorkflowRun,
} from '../types/banking';
import { evaluateGuardrails } from './guardrails';

export interface WorkflowBlueprint {
  id: string;
  category: DeskCategory;
  subWorkflow: string;
  title: string;
  entityName: string;
  accountRef: string;
  monetaryImpactUsd?: number;
  isSarFiling?: boolean;
  isLoanApproval?: boolean;
  hasSanctionsOrPepHit?: boolean;
  steps: Omit<AgentToolStep, 'id' | 'status'>[];
  recommendation: string;
  evidenceTags: string[];
  draftArtifact?: { title: string; content: string };
}

export const WORKFLOW_BLUEPRINTS: Record<string, WorkflowBlueprint> = {
  kyc_intake_verify: {
    id: 'kyc_intake_verify',
    category: 'kyc',
    subWorkflow: 'Document Intake, UBO & Sanctions Verification',
    title: 'Full KYC/EDD Remediation & UBO Graph Check',
    entityName: 'Apex Maritime Logistics LLC',
    accountRef: 'CIF-8829401',
    hasSanctionsOrPepHit: true,
    steps: [
      {
        stepNumber: 1,
        name: 'Classify & OCR Uploaded Documents',
        toolName: 'doc_intelligence.extract_and_classify()',
        dataSource: 'Document Vault (4 files)',
        policyRule: 'CIP-DOC-01 / Expiry & Completeness Check',
        confidence: 81,
        durationMs: 650,
        summary: 'Classified Cert of Inc (97%), UBO Form (78% low OCR), Passport (EXPIRED Nov 30), Flagged Missing W-9.',
        outputSnippet: '{ expired: ["PA9481023"], missing: ["IRS_W9"], lowConfidenceFields: 2 }',
      },
      {
        stepNumber: 2,
        name: 'Trace Corporate Registry & UBO Tree (>=25%)',
        toolName: 'entity_graph.trace_beneficial_owners()',
        dataSource: 'Delaware Division of Corps + Panama Public Registry',
        policyRule: 'FinCEN CDD Rule (31 CFR 1010.230)',
        confidence: 84,
        durationMs: 780,
        summary: 'Mapped 3 owners totaling 100%; flagged offshore Layer-2 corporate shareholder Pacific Horizon Holdings S.A. (25%).',
        outputSnippet: '{ ubos: 3, layeredOffshore: true, indirectControlUnverified: "25%" }',
      },
      {
        stepNumber: 3,
        name: 'Screen Sanctions (OFAC/EU/UN) & PEP Lists',
        toolName: 'compliance_screener.check_sanctions_pep()',
        dataSource: 'OFAC SDN + World-Check PEP + Maritime Watchlist',
        policyRule: 'OFAC-ZERO-TOLERANCE / EDD-PEP-02',
        confidence: 86,
        durationMs: 690,
        summary: 'Tier-2 PEP phonetic match (84%) on Elena Vance-Morales; secondary maritime vessel name hit on Pacific Horizon.',
        outputSnippet: '{ pepMatches: 1, sanctionsPotentialHits: 1, routeTo: "MLRO_QUEUE" }',
      },
      {
        stepNumber: 4,
        name: 'Compile Remediation Outreach & Stage HITL File',
        toolName: 'hitl_router.stage_compliance_package()',
        dataSource: 'KYC Case Management + Guardrail Engine',
        policyRule: 'HITL-SEPARATION-01 (Prepare vs Authorize)',
        confidence: 81,
        durationMs: 520,
        summary: 'Drafted secure client outreach email requesting passport renewal & W-9; escalated package to MLRO.',
      },
    ],
    recommendation:
      'Escalate to MLRO Compliance Desk for PEP/OFAC disposition and release staged client outreach email for expired passport & missing W-9.',
    evidenceTags: ['Expired Passport', 'Missing W-9', 'Tier-2 PEP', 'Layer-2 UBO'],
    draftArtifact: {
      title: 'Staged KYC Remediation Client Email',
      content:
        'Subject: Action Required — Periodic EDD Review for Apex Maritime Logistics LLC\nPlease upload (1) Unexpired Passport for Carlos Valdes, (2) Signed IRS W-9, and (3) Registry extract for Pacific Horizon Holdings S.A. within 7 business days.',
    },
  },

  credit_underwrite_prep: {
    id: 'credit_underwrite_prep',
    category: 'credit',
    subWorkflow: 'Credit-File Prep & Policy Ratio Engine',
    title: 'Automated Underwriting File & Risk Calculation',
    entityName: 'Harborview Hospitality Group LLC',
    accountRef: 'LN-2026-9058',
    monetaryImpactUsd: 750000,
    isLoanApproval: true,
    steps: [
      {
        stepNumber: 1,
        name: 'Ingest Financials, Tax Returns & Bank Statements',
        toolName: 'credit_ocr.parse_income_and_statements()',
        dataSource: 'Loan Origination Portal + Open Banking Feed',
        policyRule: 'CRED-VERIFY-03 (Cross-Source Income Match)',
        confidence: 79,
        durationMs: 720,
        summary: 'Detected -16.9% ($240K) variance between self-reported P&L and actual bank deposit credits; 2 NSFs + undisclosed MCA debit found.',
        outputSnippet: '{ pnlRevenue: 1420000, verifiedDeposits: 1180000, variancePct: -16.9, undisclosedMca: true }',
      },
      {
        stepNumber: 2,
        name: 'Compute DTI, DSCR, LTV & Baseline Risk Score',
        toolName: 'risk_calc.evaluate_lending_policy()',
        dataSource: 'Bank Credit Policy Engine v4.2 + Experian Biz',
        policyRule: 'MAX_DTI<=43% | MIN_DSCR>=1.25x | MAX_LTV<=80%',
        confidence: 96,
        durationMs: 580,
        summary: 'Calculated DTI 48.3% (FAIL), DSCR 1.09x (FAIL), LTV 89.3% (FAIL), Baseline Score 38/100 (Grade D).',
        outputSnippet: '{ dti: 48.3, dscr: 1.09, ltv: 89.3, score: 38, breaches: 4 }',
      },
      {
        stepNumber: 3,
        name: 'Check Existing Portfolio & Covenant Early Warnings',
        toolName: 'portfolio_monitor.check_covenants()',
        dataSource: 'Core Loan Servicing Ledger',
        policyRule: 'PORT-EWS-01 (Delinquency & Covenant Watch)',
        confidence: 98,
        durationMs: 510,
        summary: 'Alert: Borrower existing equipment note is 14 days past due; Q3 leverage 4.15x breaches 3.50x covenant ceiling.',
      },
      {
        stepNumber: 4,
        name: 'Stage Underwriter Exception Memo (HITL Locked)',
        toolName: 'hitl_router.stage_credit_decision()',
        dataSource: 'Credit Committee Workflow',
        policyRule: 'HITL-LOAN-LOCK (No Autonomous Credit Commitment)',
        confidence: 88,
        durationMs: 490,
        summary: 'Compiled inconsistency memo & escalated to Senior Credit Officer; autonomous approval strictly blocked.',
      },
    ],
    recommendation:
      'Decline as structured or require $150K additional collateral + MCA payoff proof before Senior Credit Officer exception review.',
    evidenceTags: ['Income Variance -16.9%', 'Undisclosed MCA', 'DTI 48.3%', '14 DPD Warning'],
  },

  service_payment_dispute: {
    id: 'service_payment_dispute',
    category: 'service',
    subWorkflow: 'Payment Rail Trace & Chargeback Eligibility',
    title: 'SWIFT gpi Exception Repair & Reg E Dispute Triage',
    entityName: 'Vanguard Precision Tools Corp',
    accountRef: 'PAY-4490',
    monetaryImpactUsd: 148500,
    steps: [
      {
        stepNumber: 1,
        name: 'Query SWIFT gpi Tracker & ISO 20022 Reject Logs',
        toolName: 'payment_rails.trace_uetr()',
        dataSource: 'SWIFT gpi API + Core Wire Hub',
        policyRule: 'CBPR+ ISO 20022 Structured Address Mandate',
        confidence: 96,
        durationMs: 620,
        summary: 'Located stuck wire UETR 97ed4827 at intermediary; rejected with AC01 due to missing TownName & Country XML tags.',
        outputSnippet: '{ status: "RJCT", code: "AC01", missingTags: ["TwnNm", "Ctry"] }',
      },
      {
        stepNumber: 2,
        name: 'Cross-Verify Beneficiary Master & Stage pacs.008 Fix',
        toolName: 'iso20022_repair.build_structured_msg()',
        dataSource: 'Verified Beneficiary Master DB',
        policyRule: 'PAY-REPAIR-02 (No Beneficiary IBAN Alteration)',
        confidence: 93,
        durationMs: 590,
        summary: 'Mapped verified Stuttgart/DE address tags without altering IBAN or amount; validated XML schema 100%.',
      },
      {
        stepNumber: 3,
        name: 'Draft Proactive Customer Status Notification',
        toolName: 'omnichannel_comms.draft_update()',
        dataSource: 'CRM + Client Notification Templates',
        policyRule: 'SLA-WIRE-NOTIFY (Notify within 2 hours)',
        confidence: 95,
        durationMs: 450,
        summary: 'Prepared client status email & queued repair release for Dual-Control sign-off (>$100K wire rule).',
      },
    ],
    recommendation:
      'Approve ISO 20022 structured address repair for $148,500 wire to Stuttgart Werkzeugbau GmbH and transmit client notice.',
    evidenceTags: ['SWIFT gpi', 'AC01 Fixed', 'Dual Control >$100K', 'Schema Validated'],
  },

  aml_triage_sar: {
    id: 'aml_triage_sar',
    category: 'aml',
    subWorkflow: 'AML Investigation Assembly & FinCEN SAR Draft',
    title: 'Alert Triage, Baseline Filtering & SAR Pre-Population',
    entityName: 'Silverline Import Export LLC',
    accountRef: 'AML-2026-884',
    monetaryImpactUsd: 78450,
    isSarFiling: true,
    steps: [
      {
        stepNumber: 1,
        name: 'Assemble 90-Day Profile, Transactions & Counterparty Graph',
        toolName: 'aml_case.assemble_chronology()',
        dataSource: 'Core DDA Ledger + Cash Teller Logs + SWIFT Hub',
        policyRule: 'BSA-CASE-ASSEMBLY (31 CFR 1020.320)',
        confidence: 97,
        durationMs: 740,
        summary: 'Aggregated 4 sub-$10K cash deposits ($9,700–$9,900) across 3 branches + immediate $39,200 wire to Kestrel Trading FZE (UAE).',
        outputSnippet: '{ cashDeposits: 4, maxSingle: 9900, outboundWire: 39200, branchesUsed: 3 }',
      },
      {
        stepNumber: 2,
        name: 'Run Behavioral Baseline & False-Positive Filter',
        toolName: 'fraud_ml.score_behavioral_deviation()',
        dataSource: '12-Month Customer Baseline + NAICS 423990 Peer Model',
        policyRule: 'AML-FP-FILTER (Auto-Clear only if FP >= 92%)',
        confidence: 94,
        durationMs: 660,
        summary: 'Z-score 6.4 (+598% vs baseline); False-positive probability only 8%. Confirmed genuine structuring escalation.',
        outputSnippet: '{ zScore: 6.4, fpProbabilityPct: 8, decision: "ESCALATE_FIU" }',
      },
      {
        stepNumber: 3,
        name: 'Pre-Populate FinCEN SAR (Parts I–V Narrative)',
        toolName: 'reg_reporting.draft_fincen_sar()',
        dataSource: 'FinCEN SAR Schema + Case Evidence Vault',
        policyRule: 'STRICT_SAR_HUMAN_LOCK (AI Cannot Submit SAR)',
        confidence: 91,
        durationMs: 810,
        summary: 'Drafted complete Who/What/When/Where/Why/How FinCEN SAR narrative; strictly locked for BSA Officer review & filing.',
      },
    ],
    recommendation:
      'Review pre-populated FinCEN SAR narrative and authorize BSA E-Filing submission under dual control.',
    evidenceTags: ['Structuring <$10K', 'Z-Score 6.4', 'FinCEN SAR Staged', 'BSA Lock Active'],
    draftArtifact: {
      title: 'Auto-Populated FinCEN SAR Part V Narrative',
      content:
        'WHO: Silverline Import Export LLC (DDA-9048210). WHAT: 4 structured cash deposits ($9,700–$9,900) totaling $39,250 followed by $39,200 wire layering. WHERE: Branches #09, #14, #22 -> Dubai UAE. WHY: Z-score 6.4 deviation (+598%) indicating CTR evasion. Ready for BSA Officer sign-off.',
    },
  },

  backoffice_recon_rm: {
    id: 'backoffice_recon_rm',
    category: 'backoffice',
    subWorkflow: '3-Way Ledger Recon & Executive RM Meeting Brief',
    title: 'Core-to-Gateway Reconciliation & Client Call Brief',
    entityName: 'Core GL / Meridian Cold-Chain Logistics',
    accountRef: 'REC-701 / RM-201',
    monetaryImpactUsd: 125475,
    steps: [
      {
        stepNumber: 1,
        name: 'Match Core GL, VisaNet Gateway & Nostro Statements',
        toolName: 'recon_engine.match_three_way()',
        dataSource: 'Core Banking GL + VisaNet + JPM MT940 + Fedwire EOD',
        policyRule: 'FIN-RECON-01 (T+0 Daily Break Resolution)',
        confidence: 95,
        durationMs: 690,
        summary: 'Matched 14,820/14,823 entries (99.98%); isolated 3 breaks: $440 duplicate posting, $35 wire fee, $125K Fedwire cut-off.',
        outputSnippet: '{ matched: 14820, breaks: 3, autoRootCaused: 3, materialityEscalations: 1 }',
      },
      {
        stepNumber: 2,
        name: 'Stage Adjusting Journal Entries with Root-Cause Notes',
        toolName: 'gl_ledger.stage_journal_entries()',
        dataSource: 'General Ledger Chart of Accounts',
        policyRule: 'SOX-404 (Dual-Control on GL Adjustments >$100K)',
        confidence: 92,
        durationMs: 540,
        summary: 'Prepared balanced DR/CR entries for $440 and $35 breaks; flagged $125,000 timing break for Controller sign-off.',
      },
      {
        stepNumber: 3,
        name: 'Compile One-Page RM Meeting Brief & Next-Best-Action',
        toolName: 'rm_copilot.compile_client_brief()',
        dataSource: 'CRM + Deposit Analytics + Loan Pipeline + Support Queue',
        policyRule: 'RM-PREP-01 (T-2h Pre-Meeting Brief)',
        confidence: 96,
        durationMs: 610,
        summary: 'Generated mobile-ready brief for Meridian Cold-Chain: $2.9M idle cash -> pitched Insured Cash Sweep (+$28.5K rev).',
      },
    ],
    recommendation:
      'Approve staged GL reversing entries ($440 & $35), verify $125K value-date wire settlement, and review Meridian RM brief before 2:00 PM meeting.',
    evidenceTags: ['99.98% Auto-Matched', '3 Breaks Root-Caused', 'RM Brief Ready', '+$28.5K NBA'],
  },
};

export function createWorkflowRunFromBlueprint(
  blueprint: WorkflowBlueprint,
  initiatedBy: string,
  policy: GuardrailPolicy
): { run: WorkflowRun; hitlItem: HitlQueueItem } {
  const minConf = Math.min(...blueprint.steps.map((s) => s.confidence));
  const evalResult = evaluateGuardrails({
    confidence: minConf,
    monetaryImpactUsd: blueprint.monetaryImpactUsd,
    isSarFiling: blueprint.isSarFiling,
    isLoanApproval: blueprint.isLoanApproval,
    hasSanctionsOrPepHit: blueprint.hasSanctionsOrPepHit,
    policy,
  });

  const runId = `WF-${Date.now().toString().slice(-6)}`;
  const hitlId = `HITL-${Date.now().toString().slice(-4)}`;

  const riskLevel: RiskLevel =
    blueprint.isSarFiling || blueprint.hasSanctionsOrPepHit
      ? 'critical'
      : evalResult.requiresDualControl
        ? 'high'
        : evalResult.mustEscalate
          ? 'medium'
          : 'low';

  const steps: AgentToolStep[] = blueprint.steps.map((s, idx) => ({
    ...s,
    id: `${runId}-S${idx + 1}`,
    status: 'queued',
  }));

  const run: WorkflowRun = {
    id: runId,
    category: blueprint.category,
    subWorkflow: blueprint.subWorkflow,
    title: blueprint.title,
    entityName: blueprint.entityName,
    initiatedBy,
    startedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    status: 'running',
    overallConfidence: minConf,
    riskLevel,
    monetaryImpactUsd: blueprint.monetaryImpactUsd,
    steps,
    recommendation: blueprint.recommendation,
    requiresDualControl: evalResult.requiresDualControl,
    hitlItemId: hitlId,
  };

  const hitlItem: HitlQueueItem = {
    id: hitlId,
    category: blueprint.category,
    subCategory: blueprint.subWorkflow,
    title: `${blueprint.title} — ${blueprint.entityName}`,
    entityName: blueprint.entityName,
    accountRef: blueprint.accountRef,
    createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
    slaDeadline: evalResult.requiresDualControl ? 'Priority 4h SLA' : 'Same-Day EOD SLA',
    riskLevel,
    confidence: minConf,
    monetaryImpactUsd: blueprint.monetaryImpactUsd,
    status: evalResult.requiresDualControl
      ? 'dual_control_pending'
      : evalResult.mustEscalate
        ? 'escalated'
        : 'pending_hitl',
    aiSummary: blueprint.steps.map((s) => s.summary).join(' '),
    aiRecommendedAction: blueprint.recommendation,
    escalationReason: evalResult.reasons.length > 0 ? evalResult.reasons.join(' • ') : undefined,
    requiresDualControl: evalResult.requiresDualControl,
    evidenceTags: blueprint.evidenceTags,
    draftArtifact: blueprint.draftArtifact,
  };

  return { run, hitlItem };
}

export function matchCommandToBlueprint(prompt: string): WorkflowBlueprint {
  const q = prompt.toLowerCase();
  if (q.includes('kyc') || q.includes('ubo') || q.includes('sanction') || q.includes('pep') || q.includes('apex') || q.includes('passport') || q.includes('onboard')) {
    return WORKFLOW_BLUEPRINTS.kyc_intake_verify;
  }
  if (q.includes('loan') || q.includes('credit') || q.includes('dti') || q.includes('dscr') || q.includes('harbor') || q.includes('mortgage') || q.includes('underwrit')) {
    return WORKFLOW_BLUEPRINTS.credit_underwrite_prep;
  }
  if (q.includes('sar') || q.includes('aml') || q.includes('fraud') || q.includes('structur') || q.includes('silverline') || q.includes('fincen') || q.includes('alert')) {
    return WORKFLOW_BLUEPRINTS.aml_triage_sar;
  }
  if (q.includes('wire') || q.includes('swift') || q.includes('ach') || q.includes('dispute') || q.includes('chargeback') || q.includes('payment') || q.includes('vanguard')) {
    return WORKFLOW_BLUEPRINTS.service_payment_dispute;
  }
  return WORKFLOW_BLUEPRINTS.backoffice_recon_rm;
}
