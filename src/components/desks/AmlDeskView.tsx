import React, { useState } from 'react';
import {
  ShieldAlert,
  Activity,
  FileWarning,
  Lock,
  Play,
  CheckCircle2,
  Send,
  Network,
} from 'lucide-react';
import { AmlAlert, GuardrailPolicy } from '../../types/banking';
import { RiskBadge, formatUsd } from '../Badges';

interface Props {
  alerts: AmlAlert[];
  policy: GuardrailPolicy;
  onRunWorkflow: (blueprintKey: string) => void;
  onStageHitl: (payload: {
    category: 'aml';
    subCategory: string;
    title: string;
    entityName: string;
    accountRef: string;
    confidence: number;
    monetaryImpactUsd: number;
    isSarFiling?: boolean;
    aiSummary: string;
    aiRecommendedAction: string;
    evidenceTags: string[];
    draftArtifact?: { title: string; content: string };
  }) => void;
  onClearFalsePositive: (alertId: string) => void;
}

export function AmlDeskView({
  alerts,
  policy,
  onRunWorkflow,
  onStageHitl,
  onClearFalsePositive,
}: Props) {
  const [selectedId, setSelectedId] = useState(alerts[0]?.id ?? '');
  const active = alerts.find((a) => a.id === selectedId) ?? alerts[0];
  const [sarNarrative, setSarNarrative] = useState(active?.sarDraft?.narrative ?? '');

  const selectAlert = (a: AmlAlert) => {
    setSelectedId(a.id);
    setSarNarrative(a.sarDraft?.narrative ?? '');
  };

  if (!active) return null;

  const canAutoRecommendClear = active.falsePositiveLikelihood >= policy.autoClearFpConfidence;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-rose-700 uppercase tracking-wider mb-1">
            Category 4 • Risk, Fraud & AML Triage
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Alert Investigation Assembly, False-Positive Filtering & FinCEN SAR Drafts
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Assemble chronological transaction & counterparty timelines, filter behavioral false positives, and pre-populate FinCEN SARs strictly locked for BSA Officer sign-off.
          </p>
        </div>
        <button
          onClick={() => onRunWorkflow('aml_triage_sar')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-rose-600 text-white hover:bg-rose-700 transition shrink-0"
        >
          <Play className="w-4 h-4 fill-current" />
          Run AML Triage & SAR Agent
        </button>
      </div>

      {/* Alert Selector */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {alerts.map((a) => {
          const isSelected = a.id === active.id;
          return (
            <button
              key={a.id}
              onClick={() => selectAlert(a)}
              className={`text-left rounded-2xl border p-4 transition ${
                isSelected
                  ? 'bg-white border-rose-500/70 ring-1 ring-rose-500/30'
                  : 'bg-[#FAF9F5] border-[#E5E2D9] hover:border-[#D8D4C8]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span className="font-mono text-xs text-rose-700">
                  {a.id} • {a.accountRef}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    a.agentVerdict.includes('SAR')
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-emerald-50 text-emerald-800'
                  }`}
                >
                  {a.agentVerdict}
                </span>
              </div>
              <div className="text-base font-semibold text-slate-900">{a.customerName}</div>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span>{a.alertType}</span>
                <span className="font-mono font-bold text-slate-900">{formatUsd(a.totalFlaggedUsd)}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Baseline Behavioral Comparison (False-Positive Filtering) */}
      <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Activity className="w-4 h-4 text-sky-700" />
            2. Behavioral Baseline & False-Positive Filter
          </h2>
          <span className="text-xs text-slate-600">
            Policy Auto-Clear Floor: <span className="font-mono text-sky-800">{policy.autoClearFpConfidence}%</span>
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
          <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
            <div className="text-[11px] text-slate-600">12-Mo Historical Avg</div>
            <div className="text-base font-mono font-bold text-slate-800 mt-0.5">
              {formatUsd(active.baselineComparison.historicalMonthlyAvgUsd)}
            </div>
          </div>
          <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
            <div className="text-[11px] text-slate-600">Current 30-Day Activity</div>
            <div className="text-base font-mono font-bold text-slate-900 mt-0.5">
              {formatUsd(active.baselineComparison.current30DayUsd)}
            </div>
          </div>
          <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
            <div className="text-[11px] text-slate-600">Behavioral Z-Score</div>
            <div
              className={`text-base font-mono font-bold mt-0.5 ${
                active.baselineComparison.zScore >= 3 ? 'text-rose-700' : 'text-emerald-700'
              }`}
            >
              {active.baselineComparison.zScore}σ
            </div>
          </div>
          <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
            <div className="text-[11px] text-slate-600">False-Positive Likelihood</div>
            <div
              className={`text-base font-mono font-bold mt-0.5 ${
                canAutoRecommendClear ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {active.falsePositiveLikelihood}%
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[#F5F3ED] border border-[#E5E2D9] p-3 text-xs">
          <span className="text-slate-800">{active.baselineComparison.peerGroupDeviation}</span>
          {canAutoRecommendClear && active.status !== 'Cleared (Audited)' && (
            <button
              onClick={() => onClearFalsePositive(active.id)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shrink-0"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Confirm False-Positive Clear (Audited)
            </button>
          )}
          {active.status === 'Cleared (Audited)' && (
            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold shrink-0">
              <CheckCircle2 className="w-4 h-4" /> Cleared & Logged in Audit Chain
            </span>
          )}
        </div>
      </div>

      {/* Investigation Timeline & Counterparties */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-700" />
            1. Chronological Investigation Case Timeline
          </h2>
          <div className="space-y-2">
            {active.timelineEvents.map((ev, i) => (
              <div
                key={i}
                className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-slate-600">
                    {ev.date} • {ev.rail}
                  </span>
                  <span className="font-mono font-bold text-slate-900">{formatUsd(ev.amountUsd)}</span>
                </div>
                <div className="text-slate-900 font-medium mt-1">{ev.counterparty}</div>
                <div className="text-amber-800 mt-1">{ev.flag}</div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#E5E2D9] space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Network className="w-3.5 h-3.5 text-sky-700" />
              Linked Counterparty Graph
            </h3>
            {active.counterparties.map((cp) => (
              <div
                key={cp.name}
                className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-2.5 flex items-start justify-between gap-2 text-xs"
              >
                <div>
                  <div className="font-semibold text-slate-900">
                    {cp.name}{' '}
                    <span className="font-normal text-slate-600">({cp.jurisdiction})</span>
                  </div>
                  <div className="text-slate-600 mt-0.5">{cp.relationship}</div>
                </div>
                <RiskBadge risk={cp.risk} />
              </div>
            ))}
          </div>
        </div>

        {/* Pre-Populated FinCEN SAR Draft */}
        <div className="rounded-2xl border border-rose-500/30 bg-white shadow-sm p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <FileWarning className="w-4 h-4 text-rose-700" />
                3. Pre-Populated FinCEN SAR Filing Draft
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-800 border border-rose-500/30">
                <Lock className="w-3 h-3" /> BSA Officer Lock
              </span>
            </div>

            {active.sarDraft ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-2.5">
                    <span className="text-slate-500 block">FinCEN Category</span>
                    <span className="text-slate-800 font-medium">{active.sarDraft.fincenCategory}</span>
                  </div>
                  <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-2.5">
                    <span className="text-slate-500 block">Suspicious Window & Amount</span>
                    <span className="text-slate-800 font-mono">
                      {active.sarDraft.dateRange} • {formatUsd(active.sarDraft.suspiciousAmountUsd)}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-600 block mb-1">
                    Part V — Suspicious Activity Narrative (Editable by Investigator before BSA Sign-Off)
                  </label>
                  <textarea
                    rows={10}
                    value={sarNarrative}
                    onChange={(e) => setSarNarrative(e.target.value)}
                    className="w-full rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3 text-xs text-slate-800 leading-relaxed focus:outline-none focus:border-rose-500"
                  />
                </div>
              </>
            ) : (
              <div className="rounded-xl bg-emerald-50/80 border border-emerald-500/30 p-5 text-xs text-emerald-900">
                No SAR required for this alert — behavioral model indicates routine annual institutional disbursement ({active.falsePositiveLikelihood}% false-positive likelihood).
              </div>
            )}
          </div>

          {active.sarDraft && (
            <button
              onClick={() =>
                onStageHitl({
                  category: 'aml',
                  subCategory: 'FinCEN SAR Regulatory Filing',
                  title: `FinCEN SAR Filing Sign-Off — ${active.customerName}`,
                  entityName: active.customerName,
                  accountRef: active.accountRef,
                  confidence: active.riskScore,
                  monetaryImpactUsd: active.totalFlaggedUsd,
                  isSarFiling: true,
                  aiSummary: `Alert ${active.id} (${active.alertType}). Z-score ${active.baselineComparison.zScore}σ. ${active.baselineComparison.peerGroupDeviation}`,
                  aiRecommendedAction:
                    'BSA Officer & Checker review Part V narrative and authorize FinCEN BSA E-Filing submission.',
                  evidenceTags: [active.alertType, `Z-Score ${active.baselineComparison.zScore}σ`, '31 CFR 1020.320', 'Dual Control'],
                  draftArtifact: {
                    title: 'FinCEN SAR Part V Narrative',
                    content: sarNarrative,
                  },
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-rose-600 text-white hover:bg-rose-700 transition"
            >
              <Send className="w-4 h-4" />
              Stage SAR Filing for BSA Officer Authorization (HITL)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
