import React, { useState } from 'react';
import {
  FileCheck2,
  AlertTriangle,
  Upload,
  ShieldAlert,
  Users,
  CalendarClock,
  Play,
  Send,
  CheckCircle2,
  FileWarning,
} from 'lucide-react';
import { GuardrailPolicy, KycCase } from '../../types/banking';
import { ConfidencePill, RiskBadge } from '../Badges';

interface Props {
  cases: KycCase[];
  policy: GuardrailPolicy;
  onRunWorkflow: (blueprintKey: string) => void;
  onStageHitl: (payload: {
    category: 'kyc';
    subCategory: string;
    title: string;
    entityName: string;
    accountRef: string;
    confidence: number;
    aiSummary: string;
    aiRecommendedAction: string;
    hasSanctionsOrPepHit?: boolean;
    evidenceTags: string[];
    draftArtifact?: { title: string; content: string };
  }) => void;
  onUploadSimulatedDoc: (caseId: string, docName: string) => void;
}

export function KycDeskView({
  cases,
  policy,
  onRunWorkflow,
  onStageHitl,
  onUploadSimulatedDoc,
}: Props) {
  const [selectedId, setSelectedId] = useState(cases[0]?.id ?? '');
  const active = cases.find((c) => c.id === selectedId) ?? cases[0];
  const [activeTab, setActiveTab] = useState<'docs' | 'ubo' | 'refresh'>('docs');
  const [uploadedName, setUploadedName] = useState('');

  if (!active) return null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-sky-700 uppercase tracking-wider mb-1">
            Category 1 • Customer Onboarding & KYC Remediation
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            KYC Document Intake, UBO & Periodic CDD Desk
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Automated ID/tax/corporate extraction, OFAC/PEP & beneficial ownership tracing, and periodic CDD refresh compilation.
          </p>
        </div>
        <button
          onClick={() => onRunWorkflow('kyc_intake_verify')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-sky-600 text-white hover:bg-sky-700 transition shrink-0"
        >
          <Play className="w-4 h-4 fill-current" />
          Run Autonomous KYC Agent
        </button>
      </div>

      {/* Case Selector Pills */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {cases.map((c) => {
          const isSelected = c.id === active.id;
          return (
            <button
              key={c.id}
              onClick={() => setSelectedId(c.id)}
              className={`text-left rounded-2xl border p-4 transition ${
                isSelected
                  ? 'bg-white border-sky-500/60 ring-1 ring-sky-500/30'
                  : 'bg-[#FAF9F5] border-[#E5E2D9] hover:border-[#D8D4C8]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span className="font-mono text-xs text-sky-700">{c.id} • {c.cifId}</span>
                <div className="flex items-center gap-1.5">
                  <RiskBadge risk={c.riskRating} />
                  <ConfidencePill confidence={c.overallConfidence} threshold={policy.minExtractionConfidence} />
                </div>
              </div>
              <div className="text-base font-semibold text-slate-900">{c.customerName}</div>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                <span>{c.jurisdiction}</span>
                <span className="text-amber-800">CDD Due: {c.cddReviewDate} ({c.daysToReview}d)</span>
                <span className={c.sanctionsStatus === 'Clear' ? 'text-emerald-700' : 'text-rose-700 font-medium'}>
                  Sanctions: {c.sanctionsStatus}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'docs', label: '1. Document Intake & Extraction', icon: FileCheck2 },
          { id: 'ubo', label: '2. Identity, Sanctions & UBO Tree', icon: Users },
          { id: 'refresh', label: '3. Periodic KYC Refresh & Outreach', icon: CalendarClock },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap border transition ${
                activeTab === tab.id
                  ? 'bg-sky-50 text-sky-800 border-sky-500/40'
                  : 'bg-white text-slate-600 border-[#E5E2D9] hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Documents */}
      {activeTab === 'docs' && (
        <div className="space-y-4">
          {/* Quick Document Upload Simulator */}
          <div className="rounded-2xl border border-dashed border-[#D8D4C8] bg-[#FAF9F5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-sky-50 text-sky-700">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  Intake New Document (Mobile Camera / PDF Drop)
                </div>
                <p className="text-xs text-slate-600">
                  Classify uploaded W-9, Passport, or Registry Filing and run instant OCR extraction + expiry check.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={uploadedName}
                onChange={(e) => setUploadedName(e.target.value)}
                placeholder="e.g. W9_Signed_2026.pdf"
                className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 text-xs text-slate-900 placeholder:text-slate-500 w-44 sm:w-52"
              />
              <button
                onClick={() => {
                  onUploadSimulatedDoc(active.id, uploadedName.trim() || 'W9_Signed_2026.pdf');
                  setUploadedName('');
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition whitespace-nowrap"
              >
                Extract & Verify
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {active.documents.map((doc) => (
              <div
                key={doc.id}
                className={`rounded-2xl border p-4 ${
                  doc.status === 'verified'
                    ? 'bg-white shadow-sm border-[#E5E2D9]'
                    : doc.status === 'expired' || doc.status === 'missing'
                      ? 'bg-rose-50/90 border-rose-500/35'
                      : 'bg-orange-50/90 border-orange-500/35'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                      {doc.status === 'verified' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      ) : (
                        <FileWarning className="w-4 h-4 text-rose-700" />
                      )}
                      {doc.docType}
                    </div>
                    <div className="text-xs font-mono text-slate-600">{doc.fileName}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase ${
                        doc.status === 'verified'
                          ? 'bg-emerald-100 text-emerald-800'
                          : doc.status === 'low_confidence'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {doc.status.replace('_', ' ')}
                    </span>
                    {doc.confidence > 0 && (
                      <ConfidencePill
                        confidence={doc.confidence}
                        threshold={policy.minExtractionConfidence}
                      />
                    )}
                  </div>
                </div>

                {Object.keys(doc.extractedFields).length === 0 ? (
                  <div className="text-xs text-rose-800 bg-rose-50/80 border border-rose-500/25 rounded-xl p-3">
                    Required regulatory document missing from client dossier — flagged for automated client outreach.
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {Object.entries(doc.extractedFields).map(([k, v]) => (
                      <div
                        key={k}
                        className="rounded-xl bg-[#F5F3ED] border border-[#E7E4DC] px-3 py-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-600">{k}</span>
                          <span className="font-mono text-[11px] text-slate-500">{v.confidence}%</span>
                        </div>
                        <div className="text-slate-900 font-medium mt-0.5">{v.value}</div>
                        {v.flag && (
                          <div className="mt-1 text-[11px] text-orange-800 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 shrink-0" /> {v.flag}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: UBO & Sanctions */}
      {activeTab === 'ubo' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4">
              <div className="text-xs text-slate-600">OFAC / EU / UN Sanctions</div>
              <div className={`text-lg font-bold mt-1 ${active.sanctionsStatus === 'Clear' ? 'text-emerald-700' : 'text-rose-700'}`}>
                {active.sanctionsStatus}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Screened against SDN, EU Consolidated & UN Lists</div>
            </div>
            <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4">
              <div className="text-xs text-slate-600">PEP & Adverse Media</div>
              <div className={`text-lg font-bold mt-1 ${active.pepStatus === 'Clear' ? 'text-emerald-700' : 'text-orange-700'}`}>
                {active.pepStatus}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">World-Check & Politically Exposed Person Registry</div>
            </div>
            <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4">
              <div className="text-xs text-slate-600">Traced Ownership Coverage</div>
              <div className="text-lg font-bold mt-1 text-sky-700">
                {active.ubos.reduce((s, u) => s + u.ownershipPct, 0)}% Traced
              </div>
              <div className="text-[11px] text-slate-500 mt-1">FinCEN CDD Rule &gt;=25% Beneficial Owners</div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-700" />
              Beneficial Ownership (UBO) & Control Hierarchy
            </h3>
            <div className="space-y-2.5">
              {active.ubos.map((ubo) => (
                <div
                  key={ubo.name}
                  className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    ubo.sanctionsHit || ubo.pepStatus !== 'Clear'
                      ? 'bg-rose-50/90 border-rose-500/40'
                      : 'bg-[#F5F3ED] border-[#E5E2D9]'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">{ubo.name}</span>
                      <span className="px-2 py-0.5 rounded-md text-xs font-mono font-semibold bg-sky-50 text-sky-800">
                        {ubo.ownershipPct}% Equity
                      </span>
                      <span className="text-xs text-slate-600">{ubo.jurisdiction}</span>
                    </div>
                    <div className="text-xs text-slate-600 mt-1">{ubo.role}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        ubo.pepStatus === 'Clear'
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'bg-orange-100 text-orange-800'
                      }`}
                    >
                      PEP: {ubo.pepStatus}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        ubo.sanctionsHit
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-emerald-50 text-emerald-800'
                      }`}
                    >
                      {ubo.sanctionsHit ? 'OFAC Review Alert' : 'Sanctions Clear'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Periodic Refresh & Outreach */}
      {activeTab === 'refresh' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-700" />
              AI Compliance Findings & Remediation Checklist
            </h3>
            <ul className="space-y-2">
              {active.aiFindings.map((finding, i) => (
                <li
                  key={i}
                  className="text-xs sm:text-sm text-slate-800 bg-[#F5F3ED] border border-[#E5E2D9] rounded-xl p-3 flex items-start gap-2"
                >
                  <span className="text-sky-700 font-mono font-bold">0{i + 1}.</span>
                  <span>{finding}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-2">
                Auto-Drafted Client KYC Refresh Outreach
              </h3>
              <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans bg-[#F4F2EC] border border-[#E5E2D9] rounded-xl p-3.5 leading-relaxed">
                {active.outreachDraft}
              </pre>
            </div>
            <button
              onClick={() =>
                onStageHitl({
                  category: 'kyc',
                  subCategory: 'Periodic KYC Refresh & Remediation',
                  title: `Compliance Sign-Off & Outreach — ${active.customerName}`,
                  entityName: active.customerName,
                  accountRef: active.cifId,
                  confidence: active.overallConfidence,
                  aiSummary: active.aiFindings.join(' '),
                  aiRecommendedAction:
                    active.sanctionsStatus === 'Clear'
                      ? 'Approve periodic CDD refresh and extend review cycle +24 months.'
                      : 'Release client outreach notice and route PEP/OFAC items to MLRO.',
                  hasSanctionsOrPepHit: active.sanctionsStatus !== 'Clear' || active.pepStatus !== 'Clear',
                  evidenceTags: [active.status, `CDD Due ${active.cddReviewDate}`, `Sanctions: ${active.sanctionsStatus}`],
                  draftArtifact: {
                    title: 'Prepared Client Outreach Email',
                    content: active.outreachDraft,
                  },
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition"
            >
              <Send className="w-4 h-4" />
              Stage Ready-to-Approve File in HITL Queue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
