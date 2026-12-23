import React, { useState } from 'react';
import {
  Calculator,
  FileSpreadsheet,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Play,
  Send,
} from 'lucide-react';
import { CreditApplication, GuardrailPolicy } from '../../types/banking';
import { calculateCreditMetrics } from '../../engine/guardrails';
import { ConfidencePill, formatUsd } from '../Badges';

interface Props {
  applications: CreditApplication[];
  policy: GuardrailPolicy;
  onRunWorkflow: (blueprintKey: string) => void;
  onStageHitl: (payload: {
    category: 'credit';
    subCategory: string;
    title: string;
    entityName: string;
    accountRef: string;
    confidence: number;
    monetaryImpactUsd: number;
    isLoanApproval: boolean;
    aiSummary: string;
    aiRecommendedAction: string;
    evidenceTags: string[];
  }) => void;
}

export function CreditDeskView({
  applications,
  policy,
  onRunWorkflow,
  onStageHitl,
}: Props) {
  const [selectedId, setSelectedId] = useState(applications[0]?.id ?? '');
  const active = applications.find((a) => a.id === selectedId) ?? applications[0];

  // Interactive calculator state synced to selected application
  const [simLoan, setSimLoan] = useState(active?.requestedAmountUsd ?? 1000000);
  const [simCollateral, setSimCollateral] = useState(active?.collateralValueUsd ?? 1400000);
  const [simMonthlyIncome, setSimMonthlyIncome] = useState(active?.monthlyGrossIncomeUsd ?? 45000);
  const [simMonthlyDebt, setSimMonthlyDebt] = useState(active?.monthlyDebtObligationsUsd ?? 8000);
  const [simProposedPmt, setSimProposedPmt] = useState(active?.proposedMonthlyPaymentUsd ?? 9500);
  const [simEbitda, setSimEbitda] = useState(active?.annualIncomeOrEbitdaUsd ?? 400000);
  const [simAnnualDebtSvc, setSimAnnualDebtSvc] = useState(active?.annualDebtServiceUsd ?? 250000);
  const [simScore, setSimScore] = useState(active?.creditScore ?? 740);

  const selectApp = (app: CreditApplication) => {
    setSelectedId(app.id);
    setSimLoan(app.requestedAmountUsd);
    setSimCollateral(app.collateralValueUsd);
    setSimMonthlyIncome(app.monthlyGrossIncomeUsd);
    setSimMonthlyDebt(app.monthlyDebtObligationsUsd);
    setSimProposedPmt(app.proposedMonthlyPaymentUsd);
    setSimEbitda(app.annualIncomeOrEbitdaUsd);
    setSimAnnualDebtSvc(app.annualDebtServiceUsd);
    setSimScore(app.creditScore);
  };

  if (!active) return null;

  const metrics = calculateCreditMetrics({
    requestedAmountUsd: simLoan,
    collateralValueUsd: simCollateral,
    annualIncomeOrEbitdaUsd: simEbitda,
    monthlyGrossIncomeUsd: simMonthlyIncome,
    monthlyDebtObligationsUsd: simMonthlyDebt,
    proposedMonthlyPaymentUsd: simProposedPmt,
    annualDebtServiceUsd: simAnnualDebtSvc,
    creditScore: simScore,
    policy,
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-violet-700 uppercase tracking-wider mb-1">
            Category 2 • Credit & Loan Origination Support
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Credit-File Prep, Underwriting Ratios & Covenant Monitor
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Cross-check borrower files for income discrepancies, compute live DTI/DSCR/LTV risk scores against lending policy, and monitor post-closing covenants.
          </p>
        </div>
        <button
          onClick={() => onRunWorkflow('credit_underwrite_prep')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-violet-600 text-white hover:bg-violet-700 transition shrink-0"
        >
          <Play className="w-4 h-4 fill-current" />
          Run Credit Prep Agent
        </button>
      </div>

      {/* Borrower Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {applications.map((app) => {
          const isSelected = app.id === active.id;
          const hasWarn = app.inconsistencies.length > 0 || app.covenantHealth?.earlyWarningFlag;
          return (
            <button
              key={app.id}
              onClick={() => selectApp(app)}
              className={`text-left rounded-2xl border p-4 transition ${
                isSelected
                  ? 'bg-white border-violet-500/70 ring-1 ring-violet-500/30'
                  : 'bg-[#FAF9F5] border-[#E5E2D9] hover:border-[#D8D4C8]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-mono text-xs text-violet-700">{app.id}</span>
                <ConfidencePill
                  confidence={app.extractionConfidence}
                  threshold={policy.minExtractionConfidence}
                />
              </div>
              <div className="text-sm font-semibold text-slate-900">{app.borrowerName}</div>
              <div className="text-xs text-slate-600 mt-0.5">{app.facilityType}</div>
              <div className="mt-2.5 flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-slate-900">
                  {formatUsd(app.requestedAmountUsd)}
                </span>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    hasWarn
                      ? 'bg-orange-100 text-orange-800'
                      : 'bg-emerald-50 text-emerald-800'
                  }`}
                >
                  {app.status}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main 2-column workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Credit File Preparation & Inconsistencies */}
        <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-violet-700" />
              1. Credit-File Preparation & Data Verification
            </h2>
            <span className="text-xs text-slate-600">{active.documentsCollected.length} Sources</span>
          </div>

          <div className="space-y-2">
            {active.documentsCollected.map((doc) => (
              <div
                key={doc.name}
                className={`rounded-xl border p-3 text-xs ${
                  doc.status === 'verified'
                    ? 'bg-[#F5F3ED] border-[#E5E2D9]'
                    : 'bg-rose-50/90 border-rose-500/35'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                    {doc.status === 'verified' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-700" />
                    )}
                    {doc.name}
                  </span>
                  <span
                    className={`uppercase text-[10px] font-bold px-2 py-0.5 rounded ${
                      doc.status === 'verified'
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {doc.status}
                  </span>
                </div>
                <p className="text-slate-600 mt-1">{doc.note}</p>
              </div>
            ))}
          </div>

          {active.inconsistencies.length > 0 ? (
            <div className="rounded-xl border border-orange-500/35 bg-orange-50/90 p-3.5 space-y-1.5">
              <div className="text-xs font-semibold text-orange-800 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Pre-Underwriting Inconsistencies Flagged
              </div>
              {active.inconsistencies.map((inc, idx) => (
                <p key={idx} className="text-xs text-orange-950 leading-relaxed">
                  • {inc}
                </p>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-50/80 p-3.5 text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              Zero cross-document variances detected across tax returns, pay stubs/financials, and bank statements.
            </div>
          )}

          {/* Post-Closing Portfolio Covenant Monitor */}
          {active.covenantHealth && (
            <div className="pt-3 border-t border-[#E5E2D9] space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-amber-700" />
                3. Post-Closing Portfolio & Covenant Monitor
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-2.5 text-center">
                  <div className="text-[10px] text-slate-600">Live DSCR</div>
                  <div
                    className={`text-sm font-mono font-bold ${
                      active.covenantHealth.currentDscr >= active.covenantHealth.minRequiredDscr
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {active.covenantHealth.currentDscr}x
                  </div>
                  <div className="text-[10px] text-slate-500">Min {active.covenantHealth.minRequiredDscr}x</div>
                </div>
                <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-2.5 text-center">
                  <div className="text-[10px] text-slate-600">Leverage</div>
                  <div
                    className={`text-sm font-mono font-bold ${
                      active.covenantHealth.leverageRatio <= active.covenantHealth.maxLeverageRatio
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {active.covenantHealth.leverageRatio}x
                  </div>
                  <div className="text-[10px] text-slate-500">Max {active.covenantHealth.maxLeverageRatio}x</div>
                </div>
                <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-2.5 text-center">
                  <div className="text-[10px] text-slate-600">Delinquency</div>
                  <div
                    className={`text-sm font-mono font-bold ${
                      active.covenantHealth.daysPastDue === 0 ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {active.covenantHealth.daysPastDue} DPD
                  </div>
                  <div className="text-[10px] text-slate-500">Repayment Status</div>
                </div>
              </div>
              {active.covenantHealth.warningNote && (
                <div className="text-xs text-rose-900 bg-rose-50 border border-rose-500/35 rounded-xl p-2.5">
                  <strong>Early Warning RM Alert:</strong> {active.covenantHealth.warningNote}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Live Financial Calculations & Policy Scoring */}
        <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Calculator className="w-4 h-4 text-emerald-700" />
                2. Preliminary Financial Calculations (Live Stress-Test)
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  metrics.withinPolicy
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {metrics.withinPolicy ? 'Within Policy' : `${metrics.policyFlags.length} Policy Breaches`}
              </span>
            </div>

            {/* Key Computed Ratios */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
                <div className="text-[11px] text-slate-600">Back-End DTI</div>
                <div
                  className={`text-lg font-mono font-bold mt-0.5 ${
                    metrics.dtiPct <= policy.maxDtiRatio ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {metrics.dtiPct}%
                </div>
                <div className="text-[10px] text-slate-500">Cap ≤ {policy.maxDtiRatio}%</div>
              </div>
              <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
                <div className="text-[11px] text-slate-600">DSCR</div>
                <div
                  className={`text-lg font-mono font-bold mt-0.5 ${
                    metrics.dscr >= policy.minDscrRatio ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {metrics.dscr}x
                </div>
                <div className="text-[10px] text-slate-500">Floor ≥ {policy.minDscrRatio}x</div>
              </div>
              <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
                <div className="text-[11px] text-slate-600">Collateral LTV</div>
                <div
                  className={`text-lg font-mono font-bold mt-0.5 ${
                    metrics.ltvPct <= policy.maxLtvRatio ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {metrics.ltvPct}%
                </div>
                <div className="text-[10px] text-slate-500">Cap ≤ {policy.maxLtvRatio}%</div>
              </div>
              <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
                <div className="text-[11px] text-slate-600">Risk Score</div>
                <div className="text-lg font-mono font-bold mt-0.5 text-sky-700">
                  {metrics.baselineScore}/100
                </div>
                <div className="text-[10px] text-slate-600 truncate">{metrics.riskGrade}</div>
              </div>
            </div>

            {/* Editable Inputs for Banker What-If Underwriting */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <label className="rounded-xl bg-[#F5F3ED] border border-[#E5E2D9] p-2.5">
                <span className="text-slate-600 block">Requested Loan ($)</span>
                <input
                  type="number"
                  value={simLoan}
                  onChange={(e) => setSimLoan(Number(e.target.value))}
                  className="mt-1 w-full bg-transparent font-mono text-sm text-slate-900 focus:outline-none"
                />
              </label>
              <label className="rounded-xl bg-[#F5F3ED] border border-[#E5E2D9] p-2.5">
                <span className="text-slate-600 block">Collateral Value ($)</span>
                <input
                  type="number"
                  value={simCollateral}
                  onChange={(e) => setSimCollateral(Number(e.target.value))}
                  className="mt-1 w-full bg-transparent font-mono text-sm text-slate-900 focus:outline-none"
                />
              </label>
              <label className="rounded-xl bg-[#F5F3ED] border border-[#E5E2D9] p-2.5">
                <span className="text-slate-600 block">Monthly Gross Income ($)</span>
                <input
                  type="number"
                  value={simMonthlyIncome}
                  onChange={(e) => setSimMonthlyIncome(Number(e.target.value))}
                  className="mt-1 w-full bg-transparent font-mono text-sm text-slate-900 focus:outline-none"
                />
              </label>
              <label className="rounded-xl bg-[#F5F3ED] border border-[#E5E2D9] p-2.5">
                <span className="text-slate-600 block">Existing + Proposed Monthly Debt ($)</span>
                <input
                  type="number"
                  value={simMonthlyDebt + simProposedPmt}
                  onChange={(e) => setSimProposedPmt(Math.max(0, Number(e.target.value) - simMonthlyDebt))}
                  className="mt-1 w-full bg-transparent font-mono text-sm text-slate-900 focus:outline-none"
                />
              </label>
              <label className="rounded-xl bg-[#F5F3ED] border border-[#E5E2D9] p-2.5">
                <span className="text-slate-600 block">Annual EBITDA / NOI ($)</span>
                <input
                  type="number"
                  value={simEbitda}
                  onChange={(e) => setSimEbitda(Number(e.target.value))}
                  className="mt-1 w-full bg-transparent font-mono text-sm text-slate-900 focus:outline-none"
                />
              </label>
              <label className="rounded-xl bg-[#F5F3ED] border border-[#E5E2D9] p-2.5">
                <span className="text-slate-600 block">Borrower Credit Score</span>
                <input
                  type="number"
                  value={simScore}
                  onChange={(e) => setSimScore(Number(e.target.value))}
                  className="mt-1 w-full bg-transparent font-mono text-sm text-slate-900 focus:outline-none"
                />
              </label>
            </div>

            {metrics.policyFlags.length > 0 && (
              <div className="rounded-xl bg-rose-50/80 border border-rose-500/30 p-3 space-y-1 text-xs text-rose-900">
                {metrics.policyFlags.map((f) => (
                  <div key={f}>• {f}</div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() =>
              onStageHitl({
                category: 'credit',
                subCategory: 'Credit Underwriting & Policy Memo',
                title: `${active.facilityType} Commitment Review — ${active.borrowerName}`,
                entityName: active.borrowerName,
                accountRef: active.id,
                confidence: active.extractionConfidence,
                monetaryImpactUsd: simLoan,
                isLoanApproval: true,
                aiSummary: `DTI ${metrics.dtiPct}%, DSCR ${metrics.dscr}x, LTV ${metrics.ltvPct}%, Baseline Score ${metrics.baselineScore}/100 (${metrics.riskGrade}). ${
                  metrics.policyFlags.length > 0
                    ? 'Policy exceptions: ' + metrics.policyFlags.join('; ')
                    : 'All lending policy thresholds satisfied.'
                }`,
                aiRecommendedAction: metrics.withinPolicy
                  ? `Submit complete credit memo for ${formatUsd(simLoan)} to Underwriter for final commitment sign-off.`
                  : 'Require exception approval or collateral/debt restructuring before loan commitment.',
                evidenceTags: [
                  `DTI ${metrics.dtiPct}%`,
                  `DSCR ${metrics.dscr}x`,
                  `LTV ${metrics.ltvPct}%`,
                  metrics.riskGrade,
                ],
              })
            }
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition"
          >
            <Send className="w-4 h-4" />
            Stage Credit Memo for Underwriter Sign-Off (HITL)
          </button>
        </div>
      </div>
    </div>
  );
}
