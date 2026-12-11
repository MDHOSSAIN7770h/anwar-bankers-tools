import React from 'react';
import { RiskLevel, ApprovalStatus, DeskCategory } from '../types/banking';

export const CATEGORY_META: Record<
  DeskCategory,
  { label: string; shortLabel: string; colorClass: string; badgeClass: string }
> = {
  kyc: {
    label: 'Onboarding & KYC',
    shortLabel: 'KYC',
    colorClass: 'text-sky-700',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  credit: {
    label: 'Credit & Loans',
    shortLabel: 'Credit',
    colorClass: 'text-violet-700',
    badgeClass: 'bg-violet-50 text-violet-800 border-violet-200',
  },
  service: {
    label: 'Front-Desk & Disputes',
    shortLabel: 'Service',
    colorClass: 'text-teal-700',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
  },
  aml: {
    label: 'Risk, Fraud & AML',
    shortLabel: 'AML',
    colorClass: 'text-rose-700',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
  },
  backoffice: {
    label: 'Recon & RM Prep',
    shortLabel: 'Back-Office',
    colorClass: 'text-amber-700',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
};

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  const styles: Record<RiskLevel, string> = {
    low: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    medium: 'bg-amber-50 text-amber-800 border-amber-200',
    high: 'bg-orange-50 text-orange-800 border-orange-200',
    critical: 'bg-rose-50 text-rose-800 border-rose-300',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide border ${styles[risk]}`}>
      {risk}
    </span>
  );
}

export function ApprovalBadge({ status }: { status: ApprovalStatus }) {
  const map: Record<ApprovalStatus, { label: string; cls: string }> = {
    ai_preparing: { label: 'AI Preparing', cls: 'bg-stone-100 text-slate-700 border-stone-300' },
    pending_hitl: { label: 'Awaiting Sign-Off', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
    escalated: { label: 'Auto-Escalated', cls: 'bg-orange-50 text-orange-800 border-orange-300' },
    dual_control_pending: { label: 'Dual Control Req.', cls: 'bg-rose-50 text-rose-800 border-rose-300' },
    approved: { label: 'Authorized', cls: 'bg-emerald-50 text-emerald-800 border-emerald-300' },
    rejected: { label: 'Rejected / Returned', cls: 'bg-stone-100 text-slate-600 border-stone-300' },
  };
  const info = map[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${info.cls}`}>
      {info.label}
    </span>
  );
}

export function ConfidencePill({
  confidence,
  threshold = 85,
}: {
  confidence: number;
  threshold?: number;
}) {
  const below = confidence < threshold;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-mono font-medium border ${
        below
          ? 'bg-orange-50 text-orange-800 border-orange-300'
          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
      }`}
      title={below ? `Below ${threshold}% policy floor — escalated` : `Meets ${threshold}% policy threshold`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${below ? 'bg-orange-500' : 'bg-emerald-600'}`} />
      {confidence}% conf
    </span>
  );
}

export function formatUsd(amount?: number): string {
  if (amount === undefined || Number.isNaN(amount)) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}
