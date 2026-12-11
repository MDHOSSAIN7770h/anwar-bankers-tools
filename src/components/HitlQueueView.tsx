import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Lock,
  Clock,
  FileText,
  UserCheck,
  AlertTriangle,
  Filter,
} from 'lucide-react';
import { DeskCategory, GuardrailPolicy, HitlQueueItem } from '../types/banking';
import { ApprovalBadge, CATEGORY_META, ConfidencePill, RiskBadge, formatUsd } from './Badges';

interface Props {
  items: HitlQueueItem[];
  policy: GuardrailPolicy;
  officerName: string;
  officerRole: string;
  highlightedId?: string | null;
  onDecision: (
    itemId: string,
    decision: 'approve' | 'reject' | 'escalate',
    note: string
  ) => void;
}

export function HitlQueueView({
  items,
  policy,
  officerName,
  officerRole,
  highlightedId,
  onDecision,
}: Props) {
  const [filterCat, setFilterCat] = useState<'all' | DeskCategory>('all');
  const [filterState, setFilterState] = useState<'pending' | 'decided' | 'all'>('pending');
  const [notesById, setNotesById] = useState<Record<string, string>>({});

  const filtered = items.filter((item) => {
    if (filterCat !== 'all' && item.category !== filterCat) return false;
    const isDecided = item.status === 'approved' || item.status === 'rejected';
    if (filterState === 'pending' && isDecided) return false;
    if (filterState === 'decided' && !isDecided) return false;
    return true;
  });

  const pendingCount = items.filter(
    (i) => i.status !== 'approved' && i.status !== 'rejected'
  ).length;

  return (
    <div className="space-y-5">
      {/* Banner */}
      <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-white via-[#FCFBF8] to-emerald-50/70 p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 uppercase tracking-wider mb-1">
              <Lock className="w-3.5 h-3.5" />
              Separation of Duties: Preparation vs. Final Authorization
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Human-in-the-Loop (HITL) Sign-Off Queue
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 mt-1">
              AI agents prepare data, draft filings, and stage entries — only authenticated officers ({officerName} • {officerRole}) can authorize execution.
            </p>
          </div>
          <div className="flex items-center gap-3 self-start sm:self-center">
            <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3.5 py-2 text-center">
              <div className="text-lg font-bold text-amber-700">{pendingCount}</div>
              <div className="text-[11px] text-slate-600">Pending Sign-Off</div>
            </div>
            <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3.5 py-2 text-center">
              <div className="text-lg font-bold text-emerald-700">
                {items.filter((i) => i.status === 'approved').length}
              </div>
              <div className="text-[11px] text-slate-600">Authorized</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <Filter className="w-4 h-4 text-slate-500 shrink-0 mr-1" />
          {(['all', 'kyc', 'credit', 'service', 'aml', 'backoffice'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition border ${
                filterCat === cat
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-500/40'
                  : 'bg-white text-slate-600 border-[#E5E2D9] hover:text-slate-900'
              }`}
            >
              {cat === 'all' ? 'All Desks' : CATEGORY_META[cat].shortLabel}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#E5E2D9] self-start">
          {(['pending', 'decided', 'all'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilterState(st)}
              className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition ${
                filterState === st
                  ? 'bg-[#EFECE4] text-slate-900 shadow'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Queue Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E2D9] bg-[#FAF9F5] p-10 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto mb-2" />
          <div className="text-sm font-semibold text-slate-900">No items match this filter</div>
          <p className="text-xs text-slate-600 mt-1">
            Trigger any workflow across the 5 banking desks to stage new items for review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const meta = CATEGORY_META[item.category];
            const isDecided = item.status === 'approved' || item.status === 'rejected';
            const needsSecondApprover = item.requiresDualControl && !!item.firstApprover && !isDecided;
            const note = notesById[item.id] ?? '';

            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 sm:p-5 transition ${
                  highlightedId === item.id
                    ? 'bg-white border-emerald-400 ring-2 ring-emerald-500/30'
                    : 'bg-white shadow-sm border-[#E5E2D9] hover:border-[#D8D4C8]'
                }`}
              >
                {/* Top Metadata Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${meta.badgeClass}`}>
                      {meta.label}
                    </span>
                    <span className="text-xs font-mono text-slate-600">{item.id}</span>
                    <RiskBadge risk={item.riskLevel} />
                    <ApprovalBadge status={item.status} />
                  </div>
                  <div className="flex items-center gap-2">
                    <ConfidencePill
                      confidence={item.confidence}
                      threshold={policy.minExtractionConfidence}
                    />
                    <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                      <Clock className="w-3.5 h-3.5 text-amber-700" />
                      {item.slaDeadline}
                    </span>
                  </div>
                </div>

                {/* Title & Exposure */}
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {item.entityName} • Ref <span className="font-mono text-slate-700">{item.accountRef}</span> • {item.subCategory}
                    </div>
                  </div>
                  {item.monetaryImpactUsd !== undefined && (
                    <div className="text-left sm:text-right">
                      <div className="text-[11px] uppercase tracking-wider text-slate-500">Exposure</div>
                      <div className="text-base font-bold font-mono text-slate-900">
                        {formatUsd(item.monetaryImpactUsd)}
                      </div>
                    </div>
                  )}
                </div>

                {/* Escalation Alert */}
                {item.escalationReason && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl bg-orange-50/80 border border-orange-500/30 px-3 py-2.5 text-xs text-orange-900">
                    <AlertTriangle className="w-4 h-4 text-orange-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-orange-800">Guardrail Trigger: </span>
                      {item.escalationReason}
                    </div>
                  </div>
                )}

                {/* AI Prepared Summary & Recommendation */}
                <div className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#F5F3ED] border border-[#E5E2D9] p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1">
                      AI Evidence Assembly
                    </div>
                    <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">{item.aiSummary}</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50/80 border border-emerald-500/25 p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 mb-1">
                      Staged Action (Awaiting Human Sign-Off)
                    </div>
                    <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
                      {item.aiRecommendedAction}
                    </p>
                  </div>
                </div>

                {/* Draft Artifact if present */}
                {item.draftArtifact && (
                  <div className="mt-3 rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-800 mb-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      {item.draftArtifact.title}
                    </div>
                    <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
                      {item.draftArtifact.content}
                    </pre>
                  </div>
                )}

                {/* Evidence Tags */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.evidenceTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md text-[11px] bg-[#EFECE4] text-slate-700 border border-[#D8D4C8]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Dual-control tracker */}
                {item.requiresDualControl && (
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs bg-[#F4F2EC] border border-[#E5E2D9] rounded-xl px-3 py-2">
                    <span className="font-semibold text-slate-700 inline-flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-rose-700" />
                      Maker-Checker Dual Control:
                    </span>
                    <span className={item.firstApprover ? 'text-emerald-700 font-medium' : 'text-slate-600'}>
                      1st Sign-Off: {item.firstApprover ? `${item.firstApprover} ✓` : 'Pending Maker'}
                    </span>
                    <span className="text-slate-600">→</span>
                    <span className={item.finalApprover ? 'text-emerald-700 font-medium' : 'text-slate-600'}>
                      2nd Sign-Off: {item.finalApprover ? `${item.finalApprover} ✓` : 'Pending Checker'}
                    </span>
                  </div>
                )}

                {/* Decision Bar */}
                {!isDecided ? (
                  <div className="mt-4 pt-3.5 border-t border-[#E5E2D9] flex flex-col gap-2.5">
                    <input
                      type="text"
                      value={note}
                      onChange={(e) =>
                        setNotesById((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      placeholder="Optional officer rationale / regulatory note (logged permanently in audit chain)..."
                      className="w-full rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <button
                        onClick={() =>
                          onDecision(
                            item.id,
                            'approve',
                            note || (needsSecondApprover ? 'Dual-control 2nd checker authorization granted' : 'Reviewed evidence & authorized')
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.99] transition"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {item.requiresDualControl && !item.firstApprover
                          ? '1st Sign-Off (Maker)'
                          : needsSecondApprover
                            ? '2nd Final Authorize (Checker)'
                            : 'Authorize & Execute'}
                      </button>
                      <button
                        onClick={() =>
                          onDecision(
                            item.id,
                            'escalate',
                            note || 'Escalated to Senior Risk / MLRO Committee'
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-orange-50 text-orange-800 border border-orange-500/40 hover:bg-orange-500/25 transition"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        Escalate to Committee
                      </button>
                      <button
                        onClick={() =>
                          onDecision(
                            item.id,
                            'reject',
                            note || 'Returned to desk — additional verification required'
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#EFECE4] text-slate-800 border border-[#D8D4C8] hover:bg-rose-100 hover:text-rose-800 hover:border-rose-500/40 transition"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject / Return
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 pt-3 border-t border-[#E5E2D9] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <span>
                      Decision by <span className="text-slate-800 font-medium">{item.finalApprover || item.firstApprover}</span> at {item.decidedAt}
                    </span>
                    {item.decisionNote && (
                      <span className="italic text-slate-700">“{item.decisionNote}”</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
