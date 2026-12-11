import React from 'react';
import {
  X,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  ShieldAlert,
  Database,
  Scale,
  ArrowRight,
  Cpu,
  Terminal,
} from 'lucide-react';
import { WorkflowRun } from '../types/banking';
import { CATEGORY_META, ConfidencePill, RiskBadge, formatUsd } from './Badges';

interface Props {
  run: WorkflowRun | null;
  confidenceThreshold: number;
  onClose: () => void;
  onGoToHitl: (hitlId?: string) => void;
}

export function WorkflowRunnerDrawer({
  run,
  confidenceThreshold,
  onClose,
  onGoToHitl,
}: Props) {
  if (!run) return null;

  const meta = CATEGORY_META[run.category];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-white/35 backdrop-blur-sm">
      <div className="relative w-full max-w-xl bg-white border-l border-[#E5E2D9] h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E5E2D9] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${meta.badgeClass}`}>
                {meta.label}
              </span>
              <span className="text-xs font-mono text-slate-600">{run.id}</span>
              <RiskBadge risk={run.riskLevel} />
            </div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 leading-snug">
              {run.title}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Entity: <span className="text-slate-800 font-medium">{run.entityName}</span>
              {run.monetaryImpactUsd ? ` • Exposure ${formatUsd(run.monetaryImpactUsd)}` : ''}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-[#EFECE4] transition"
            aria-label="Close agent workflow trace"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Banner */}
        <div className="px-4 sm:px-5 py-3 bg-[#F5F3ED] border-b border-[#E5E2D9] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            {run.status === 'running' ? (
              <>
                <Loader2 className="w-4 h-4 text-emerald-700 animate-spin" />
                <span className="text-emerald-800 font-medium">
                  Agent executing multi-step workflow across banking systems...
                </span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4 text-amber-700" />
                <span className="text-amber-900 font-medium">
                  Preparation Complete — Locked for Human Authorization (HITL)
                </span>
              </>
            )}
          </div>
          <ConfidencePill confidence={run.overallConfidence} threshold={confidenceThreshold} />
        </div>

        {/* Steps timeline */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-emerald-700" />
            Live Multi-Step Tool & Policy Trace (Auto-Logged to SHA-256 Audit Chain)
          </div>

          {run.steps.map((step) => {
            const isRunning = step.status === 'running';
            const isDone = step.status === 'completed';
            const isWarn = step.status === 'warning' || step.status === 'escalated';

            return (
              <div
                key={step.id}
                className={`rounded-xl border p-3.5 transition ${
                  isRunning
                    ? 'bg-emerald-50/90 border-emerald-500/50 animate-pulse-border'
                    : isWarn
                      ? 'bg-orange-50/90 border-orange-500/40'
                      : isDone
                        ? 'bg-white shadow-sm border-[#E5E2D9]'
                        : 'bg-[#F7F6F2] border-[#EBE8E0] opacity-60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {isRunning ? (
                      <Loader2 className="w-4 h-4 text-emerald-700 animate-spin shrink-0" />
                    ) : isWarn ? (
                      <AlertTriangle className="w-4 h-4 text-orange-700 shrink-0" />
                    ) : isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-slate-600 shrink-0" />
                    )}
                    <span className="text-sm font-semibold text-slate-900 truncate">
                      {step.stepNumber}. {step.name}
                    </span>
                  </div>
                  {(isDone || isWarn) && (
                    <ConfidencePill confidence={step.confidence} threshold={confidenceThreshold} />
                  )}
                </div>

                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-600">
                  <div className="flex items-center gap-1.5 font-mono text-sky-800 truncate">
                    <Terminal className="w-3 h-3 shrink-0" />
                    <span className="truncate">{step.toolName}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <Database className="w-3 h-3 text-slate-500 shrink-0" />
                    <span className="truncate">{step.dataSource}</span>
                  </div>
                </div>

                <div className="mt-1 flex items-center gap-1.5 text-[11px] text-amber-800">
                  <Scale className="w-3 h-3 shrink-0" />
                  <span>Rule: {step.policyRule}</span>
                </div>

                {(isDone || isWarn || isRunning) && (
                  <p className="mt-2 text-xs text-slate-800 leading-relaxed bg-[#F5F3ED] rounded-lg p-2.5 border border-[#E7E4DC]">
                    {step.summary}
                  </p>
                )}

                {step.outputSnippet && (isDone || isWarn) && (
                  <pre className="mt-2 text-[11px] font-mono text-emerald-800 bg-[#F4F2EC] rounded-lg p-2 overflow-x-auto border border-[#E5E2D9]">
                    {step.outputSnippet}
                  </pre>
                )}
              </div>
            );
          })}

          {run.status !== 'running' && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-50/90 p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-1">
                Prepared Recommendation (Awaiting Banker Sign-Off)
              </div>
              <p className="text-sm text-slate-900 leading-relaxed">{run.recommendation}</p>
              {run.requiresDualControl && (
                <div className="mt-2.5 text-xs text-rose-800 bg-rose-50/80 border border-rose-500/30 rounded-lg px-3 py-2">
                  Dual-Control Guardrail Active: Requires Maker & Checker (2nd Officer) authorization before execution.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E5E2D9] bg-[#F4F2EC] flex flex-col sm:flex-row gap-2.5 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-medium bg-[#EFECE4] text-slate-800 hover:bg-[#DFDBD0] transition"
          >
            Continue Working
          </button>
          <button
            disabled={run.status === 'running'}
            onClick={() => onGoToHitl(run.hitlItemId)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition"
          >
            Open in HITL Sign-Off Queue
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
