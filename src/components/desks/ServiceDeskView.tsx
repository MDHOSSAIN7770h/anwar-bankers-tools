import React, { useState } from 'react';
import {
  MessageSquare,
  ArrowLeftRight,
  CreditCard,
  Play,
  Send,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  DisputeCase,
  GuardrailPolicy,
  PaymentException,
  ServiceTicket,
} from '../../types/banking';
import { ConfidencePill, formatUsd } from '../Badges';

interface Props {
  tickets: ServiceTicket[];
  payments: PaymentException[];
  disputes: DisputeCase[];
  policy: GuardrailPolicy;
  onRunWorkflow: (blueprintKey: string) => void;
  onStageHitl: (payload: {
    category: 'service';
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

export function ServiceDeskView({
  tickets,
  payments,
  disputes,
  policy,
  onRunWorkflow,
  onStageHitl,
}: Props) {
  const [tab, setTab] = useState<'tickets' | 'payments' | 'disputes'>('tickets');

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-teal-700 uppercase tracking-wider mb-1">
            Category 3 • Front-Desk Service & Dispute Resolution
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Account Servicing, Payment Tracing & Chargebacks
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Automate routine omnichannel servicing, trace SWIFT/Fedwire/ACH exceptions with ISO 20022 repair, and evaluate Reg E / Visa / Mastercard disputes.
          </p>
        </div>
        <button
          onClick={() => onRunWorkflow('service_payment_dispute')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-teal-600 text-white hover:bg-teal-700 transition shrink-0"
        >
          <Play className="w-4 h-4 fill-current" />
          Run Payment & Dispute Agent
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'tickets', label: `1. Account Servicing (${tickets.length})`, icon: MessageSquare },
          { id: 'payments', label: `2. Payment Tracing & Repair (${payments.length})`, icon: ArrowLeftRight },
          { id: 'disputes', label: `3. Chargebacks & Disputes (${disputes.length})`, icon: CreditCard },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap border transition ${
                tab === t.id
                  ? 'bg-teal-50 text-teal-800 border-teal-500/40'
                  : 'bg-white text-slate-600 border-[#E5E2D9] hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Routine Account Servicing */}
      {tab === 'tickets' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {tickets.map((tk) => (
            <div
              key={tk.id}
              className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-teal-700">{tk.id}</span>
                    <span className="px-2 py-0.5 rounded-md text-[11px] bg-[#EFECE4] text-slate-700">
                      {tk.channel}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[11px] bg-teal-50 text-teal-800 font-medium">
                      {tk.requestType}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ConfidencePill confidence={tk.confidence} threshold={policy.minExtractionConfidence} />
                    <span className="text-xs text-amber-700 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {tk.slaRemainingMins}m
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-base font-semibold text-slate-900">
                    {tk.customerName}{' '}
                    <span className="text-xs font-normal text-slate-600">({tk.accountMask})</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 mt-1">{tk.summary}</p>
                </div>

                <div className="space-y-1">
                  {tk.verificationChecks.map((chk, idx) => (
                    <div key={idx} className="text-xs text-slate-700 flex items-start gap-1.5">
                      {chk.startsWith('FLAG') ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-orange-700 shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                      )}
                      <span>{chk}</span>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3 text-xs text-slate-700 leading-relaxed">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-teal-700 mb-1">
                    AI-Drafted Customer Reply
                  </div>
                  {tk.draftReply}
                </div>
              </div>

              <button
                onClick={() =>
                  onStageHitl({
                    category: 'service',
                    subCategory: `Routine Account Servicing (${tk.requestType})`,
                    title: `${tk.requestType} Execution — ${tk.customerName}`,
                    entityName: tk.customerName,
                    accountRef: tk.id,
                    confidence: tk.confidence,
                    aiSummary: tk.summary + ' Verification: ' + tk.verificationChecks.join(' | '),
                    aiRecommendedAction: `Execute ${tk.requestType.toLowerCase()} in core banking and dispatch staged reply via ${tk.channel}.`,
                    evidenceTags: [tk.channel, tk.requestType, `${tk.confidence}% Confidence`],
                    draftArtifact: { title: 'Staged Customer Response', content: tk.draftReply },
                  })
                }
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition"
              >
                <Send className="w-4 h-4" />
                Stage Action & Reply for Desk Sign-Off
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: Payment Tracing & Exception Handling */}
      {tab === 'payments' && (
        <div className="space-y-4">
          {payments.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-teal-700">{p.id}</span>
                  <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-500/30">
                    {p.rail}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-xs font-mono bg-rose-50 text-rose-800 border border-rose-500/30">
                    {p.errorCode}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ConfidencePill confidence={p.confidence} threshold={policy.minExtractionConfidence} />
                  <span className="font-mono text-base font-bold text-slate-900">{formatUsd(p.amountUsd)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[#F5F3ED] border border-[#E5E2D9] p-3">
                  <div className="text-slate-500">Originator → Beneficiary</div>
                  <div className="text-slate-900 font-medium mt-0.5">
                    {p.sender} → {p.beneficiary}
                  </div>
                  <div className="font-mono text-[11px] text-slate-600 mt-1">{p.uetrOrTrace}</div>
                </div>
                <div className="rounded-xl bg-rose-50/90 border border-rose-500/30 p-3">
                  <div className="text-rose-800 font-semibold">Rail Exception Root Cause</div>
                  <div className="text-slate-800 mt-0.5">{p.errorDescription}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-emerald-50/80 border border-emerald-500/30 p-3">
                  <div className="text-emerald-800 font-semibold mb-1">AI-Staged Repair Instruction</div>
                  <div className="text-slate-800 leading-relaxed">{p.proposedRepair}</div>
                </div>
                <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
                  <div className="text-sky-800 font-semibold mb-1">Proactive Customer Update Draft</div>
                  <div className="text-slate-700 leading-relaxed">{p.customerNoticeDraft}</div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() =>
                    onStageHitl({
                      category: 'service',
                      subCategory: `Payment Exception Repair (${p.rail})`,
                      title: `${p.rail} ${p.errorCode} Repair — ${p.sender}`,
                      entityName: p.sender,
                      accountRef: p.id,
                      confidence: p.confidence,
                      monetaryImpactUsd: p.amountUsd,
                      aiSummary: `${p.errorDescription} Trace: ${p.uetrOrTrace}`,
                      aiRecommendedAction: p.proposedRepair,
                      evidenceTags: [p.rail, p.errorCode, formatUsd(p.amountUsd)],
                      draftArtifact: { title: 'Customer Notification Draft', content: p.customerNoticeDraft },
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition"
                >
                  <Send className="w-4 h-4" />
                  Stage Payment Repair & Notify Client (HITL)
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Chargeback & Dispute Intake */}
      {tab === 'disputes' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {disputes.map((d) => (
            <div
              key={d.id}
              className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-teal-700">{d.id}</span>
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-violet-50 text-violet-800">
                      {d.network}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ConfidencePill confidence={d.confidence} threshold={policy.minExtractionConfidence} />
                    <span className="font-mono text-base font-bold text-slate-900">{formatUsd(d.amountUsd)}</span>
                  </div>
                </div>

                <div>
                  <div className="text-base font-semibold text-slate-900">{d.customerName}</div>
                  <div className="text-xs text-slate-600">
                    Merchant: <span className="text-slate-800">{d.merchantName}</span> • Txn {d.transactionDate} • Reg E Clock:{' '}
                    <span className="text-amber-800 font-semibold">{d.regEDeadlineDays}d left</span>
                  </div>
                  <div className="mt-1.5 text-xs font-mono text-sky-800">{d.reasonCode}</div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded-lg bg-[#F4F2EC] border border-[#E5E2D9] p-2">
                    <span className="text-slate-500 block">3D Secure</span>
                    <span className="text-slate-800">{d.authSignals.threeDs}</span>
                  </div>
                  <div className="rounded-lg bg-[#F4F2EC] border border-[#E5E2D9] p-2">
                    <span className="text-slate-500 block">AVS / CVV / Device</span>
                    <span className="text-slate-800">
                      AVS {d.authSignals.avs.slice(0, 1)} • CVV {d.authSignals.cvv.slice(0, 1)} •{' '}
                      {d.authSignals.deviceMatch ? 'Known Device' : 'Unrecognized Device'}
                    </span>
                  </div>
                </div>

                <div
                  className={`rounded-xl border p-3 text-xs leading-relaxed ${
                    d.eligibilityResult.startsWith('Eligible')
                      ? 'bg-emerald-50/80 border-emerald-500/30 text-emerald-950'
                      : 'bg-orange-50/90 border-orange-500/30 text-orange-950'
                  }`}
                >
                  <div className="font-semibold mb-1">{d.eligibilityResult}</div>
                  {d.recommendedOutcome}
                </div>
              </div>

              <button
                onClick={() =>
                  onStageHitl({
                    category: 'service',
                    subCategory: `Chargeback & Dispute (${d.network})`,
                    title: `${d.reasonCode.split('—')[0].trim()} Dispute — ${d.customerName}`,
                    entityName: d.customerName,
                    accountRef: d.id,
                    confidence: d.confidence,
                    monetaryImpactUsd: d.amountUsd,
                    aiSummary: `Merchant ${d.merchantName} (${formatUsd(d.amountUsd)}). Eligibility: ${d.eligibilityResult}. 3DS: ${d.authSignals.threeDs}.`,
                    aiRecommendedAction: d.recommendedOutcome,
                    evidenceTags: [d.network, `Reg E ${d.regEDeadlineDays}d`, d.eligibilityResult],
                  })
                }
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition"
              >
                <Send className="w-4 h-4" />
                Stage Dispute Outcome for Officer Approval
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
