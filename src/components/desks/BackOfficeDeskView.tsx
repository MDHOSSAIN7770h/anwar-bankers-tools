import React, { useState } from 'react';
import {
  Scale,
  Briefcase,
  MessageSquareWarning,
  Play,
  Send,
  TrendingUp,
  Clock,
  Sparkles,
} from 'lucide-react';
import {
  GuardrailPolicy,
  ReconBreak,
  RegulatoryComplaint,
  RmClientBrief,
} from '../../types/banking';
import { ConfidencePill, RiskBadge, formatUsd } from '../Badges';

interface Props {
  reconBreaks: ReconBreak[];
  rmBriefs: RmClientBrief[];
  complaints: RegulatoryComplaint[];
  policy: GuardrailPolicy;
  onRunWorkflow: (blueprintKey: string) => void;
  onStageHitl: (payload: {
    category: 'backoffice';
    subCategory: string;
    title: string;
    entityName: string;
    accountRef: string;
    confidence: number;
    monetaryImpactUsd?: number;
    aiSummary: string;
    aiRecommendedAction: string;
    evidenceTags: string[];
    draftArtifact?: { title: string; content: string };
  }) => void;
}

export function BackOfficeDeskView({
  reconBreaks,
  rmBriefs,
  complaints,
  policy,
  onRunWorkflow,
  onStageHitl,
}: Props) {
  const [tab, setTab] = useState<'recon' | 'rm' | 'complaints'>('recon');

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-1">
            Category 5 • Back-Office Reconciliation & Relationship Prep
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            3-Way Ledger Recon, RM Meeting Briefs & Complaint SLAs
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Isolate unmatched GL/Nostro/Gateway entries with root-cause notes, compile one-page executive RM client briefs for mobile/tablet, and track CFPB/Reg E complaint deadlines.
          </p>
        </div>
        <button
          onClick={() => onRunWorkflow('backoffice_recon_rm')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-amber-600 text-white hover:bg-amber-700 transition shrink-0"
        >
          <Play className="w-4 h-4 fill-current" />
          Run Recon & RM Prep Agent
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'recon', label: `1. Ledger & Statement Recon (${reconBreaks.length})`, icon: Scale },
          { id: 'rm', label: `2. RM Meeting Briefs (${rmBriefs.length})`, icon: Briefcase },
          { id: 'complaints', label: `3. Complaints & SLA Tracking (${complaints.length})`, icon: MessageSquareWarning },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap border transition ${
                tab === t.id
                  ? 'bg-amber-50 text-amber-800 border-amber-500/40'
                  : 'bg-white text-slate-600 border-[#E5E2D9] hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Reconciliation */}
      {tab === 'recon' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-white border border-[#E5E2D9] p-3.5">
              <div className="text-[11px] text-slate-600">Auto-Matched Today</div>
              <div className="text-lg font-mono font-bold text-emerald-700">14,820 (99.98%)</div>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E2D9] p-3.5">
              <div className="text-[11px] text-slate-600">Open Unmatched Breaks</div>
              <div className="text-lg font-mono font-bold text-amber-700">{reconBreaks.length}</div>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E2D9] p-3.5">
              <div className="text-[11px] text-slate-600">Gross Variance</div>
              <div className="text-lg font-mono font-bold text-slate-900">
                {formatUsd(reconBreaks.reduce((s, b) => s + Math.abs(b.varianceUsd), 0))}
              </div>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E2D9] p-3.5">
              <div className="text-[11px] text-slate-600">Root-Cause Identified</div>
              <div className="text-lg font-mono font-bold text-sky-700">100%</div>
            </div>
          </div>

          {reconBreaks.map((brk) => (
            <div
              key={brk.id}
              className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-amber-700">{brk.id}</span>
                  <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-[#EFECE4] text-slate-800">
                    {brk.rootCauseCategory}
                  </span>
                  <span className="text-xs font-mono text-slate-600">{brk.reference}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ConfidencePill confidence={brk.confidence} threshold={policy.minExtractionConfidence} />
                  <span className="font-mono text-base font-bold text-amber-800">
                    Δ {formatUsd(brk.varianceUsd)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3 flex justify-between">
                  <span className="text-slate-600">{brk.sourceA}</span>
                  <span className="font-mono font-semibold text-slate-900">{formatUsd(brk.amountAUsd)}</span>
                </div>
                <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3 flex justify-between">
                  <span className="text-slate-600">{brk.sourceB}</span>
                  <span className="font-mono font-semibold text-slate-900">{formatUsd(brk.amountBUsd)}</span>
                </div>
              </div>

              <div className="text-xs text-slate-800 bg-[#F5F3ED] border border-[#E5E2D9] rounded-xl p-3">
                <strong className="text-sky-800">AI Root-Cause Note: </strong>
                {brk.rootCauseNote}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="font-mono text-xs text-emerald-800 bg-emerald-50/90 border border-emerald-500/25 rounded-xl px-3 py-2">
                  {brk.proposedJournalEntry}
                </div>
                <button
                  onClick={() =>
                    onStageHitl({
                      category: 'backoffice',
                      subCategory: 'GL & Nostro Reconciliation Entry',
                      title: `Adjusting Journal Entry — ${brk.rootCauseCategory} (${formatUsd(brk.varianceUsd)})`,
                      entityName: `${brk.sourceA} vs ${brk.sourceB}`,
                      accountRef: brk.id,
                      confidence: brk.confidence,
                      monetaryImpactUsd: Math.abs(brk.varianceUsd),
                      aiSummary: brk.rootCauseNote,
                      aiRecommendedAction: brk.proposedJournalEntry,
                      evidenceTags: [brk.rootCauseCategory, brk.reference],
                    })
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  Stage GL Entry (HITL)
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: Relationship Manager Meeting Briefs */}
      {tab === 'rm' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {rmBriefs.map((brief) => (
            <div
              key={brief.id}
              className="rounded-2xl border border-[#E5E2D9] bg-gradient-to-b from-white to-[#F7F6F2] p-4 sm:p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E5E2D9] pb-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                    {brief.segment} • {brief.meetingTime}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">{brief.clientName}</h3>
                  <div className="text-xs text-slate-600">RM: {brief.relationshipManager}</div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-slate-500">Deposits / AUM</div>
                  <div className="text-base font-mono font-bold text-slate-900">
                    {formatUsd(brief.aumOrDepositsUsd)}
                  </div>
                  <div className="text-xs text-emerald-700 inline-flex items-center gap-0.5">
                    <TrendingUp className="w-3 h-3" /> +{brief.depositTrendPct}% QoQ
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Recent Activity & Open Tickets ({brief.openTicketsCount})
                </div>
                <ul className="space-y-1.5 text-xs text-slate-800">
                  {brief.recentActivitySummary.map((item, i) => (
                    <li key={i} className="bg-white shadow-sm border border-[#E5E2D9] rounded-lg px-3 py-2">
                      • {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-1.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Next-Best-Action & Cross-Sell Opportunities
                </div>
                <div className="space-y-2">
                  {brief.nextBestActions.map((nba) => (
                    <div
                      key={nba.action}
                      className="rounded-xl bg-emerald-50/80 border border-emerald-500/25 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-emerald-900">{nba.action}</span>
                        <span className="font-mono font-bold text-emerald-700 shrink-0">
                          +{formatUsd(nba.estimatedRevenueUsd)}/yr
                        </span>
                      </div>
                      <p className="text-slate-700 mt-1">{nba.rationale}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-sky-700 mb-1.5">
                  Executive Talking Points (Mobile / Tablet Call Card)
                </div>
                <div className="space-y-1 text-xs text-slate-700">
                  {brief.talkingPoints.map((tp, idx) => (
                    <div key={idx}>
                      <span className="text-sky-700 font-mono mr-1.5">{idx + 1}.</span>
                      {tp}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Complaint Logging & SLA Tracking */}
      {tab === 'complaints' && (
        <div className="space-y-4">
          {complaints.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-amber-700">{c.id}</span>
                  <span className="px-2 py-0.5 rounded-md text-xs bg-[#EFECE4] text-slate-800">
                    {c.channel}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-xs bg-rose-50 text-rose-800">
                    {c.category}
                  </span>
                  <RiskBadge risk={c.severity} />
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1 text-orange-800 font-semibold">
                    <Clock className="w-3.5 h-3.5" /> Ack: {c.ackDeadlineDays}d • Resolve: {c.resolutionDeadlineDays}d
                  </span>
                </div>
              </div>

              <div>
                <div className="text-base font-semibold text-slate-900">
                  {c.customerName}{' '}
                  <span className="text-xs font-normal text-slate-600">→ Routed to {c.routedDepartment}</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 mt-1">{c.summary}</p>
              </div>

              <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3 text-xs text-slate-800 leading-relaxed">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-700 mb-1">
                  AI-Prepared Regulatory Response Draft
                </div>
                {c.aiDraftResponse}
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() =>
                    onStageHitl({
                      category: 'backoffice',
                      subCategory: `Regulatory Complaint (${c.category})`,
                      title: `Formal Complaint Response Sign-Off — ${c.customerName}`,
                      entityName: c.customerName,
                      accountRef: c.id,
                      confidence: 92,
                      aiSummary: `${c.channel} complaint routed to ${c.routedDepartment}. ${c.summary}`,
                      aiRecommendedAction: `Approve & transmit formal regulatory response within ${c.ackDeadlineDays}-day acknowledgment SLA.`,
                      evidenceTags: [c.channel, c.category, `SLA ${c.resolutionDeadlineDays}d`],
                      draftArtifact: { title: 'Formal Regulatory Response', content: c.aiDraftResponse },
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  Stage Formal Response for Compliance Sign-Off
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
