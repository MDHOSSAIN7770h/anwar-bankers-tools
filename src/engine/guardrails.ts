import { GuardrailPolicy } from '../types/banking';

export const DEFAULT_GUARDRAIL_POLICY: GuardrailPolicy = {
  minExtractionConfidence: 85,
  highValueEscalationUsd: 25000,
  dualControlThresholdUsd: 100000,
  autoClearFpConfidence: 92,
  maxDtiRatio: 43,
  minDscrRatio: 1.25,
  maxLtvRatio: 80,
  strictSarHumanLock: true,
  strictLoanApprovalLock: true,
  strictAccountClosureLock: true,
};

export interface EscalationEvaluation {
  mustEscalate: boolean;
  requiresDualControl: boolean;
  reasons: string[];
}

export function evaluateGuardrails(params: {
  confidence: number;
  monetaryImpactUsd?: number;
  isSarFiling?: boolean;
  isLoanApproval?: boolean;
  isAccountClosure?: boolean;
  hasSanctionsOrPepHit?: boolean;
  policy: GuardrailPolicy;
}): EscalationEvaluation {
  const {
    confidence,
    monetaryImpactUsd = 0,
    isSarFiling,
    isLoanApproval,
    isAccountClosure,
    hasSanctionsOrPepHit,
    policy,
  } = params;

  const reasons: string[] = [];
  let mustEscalate = false;
  let requiresDualControl = false;

  if (confidence < policy.minExtractionConfidence) {
    mustEscalate = true;
    reasons.push(
      `Confidence ${confidence}% below policy floor (${policy.minExtractionConfidence}%)`
    );
  }

  if (monetaryImpactUsd >= policy.highValueEscalationUsd) {
    mustEscalate = true;
    reasons.push(
      `Monetary exposure $${monetaryImpactUsd.toLocaleString()} exceeds $${policy.highValueEscalationUsd.toLocaleString()} threshold`
    );
  }

  if (monetaryImpactUsd >= policy.dualControlThresholdUsd) {
    requiresDualControl = true;
    reasons.push(
      `Dual-control (Maker-Checker) required above $${policy.dualControlThresholdUsd.toLocaleString()}`
    );
  }

  if (isSarFiling && policy.strictSarHumanLock) {
    mustEscalate = true;
    requiresDualControl = true;
    reasons.push('BSA/AML Policy: FinCEN SAR filing strictly requires BSA Officer authorization');
  }

  if (isLoanApproval && policy.strictLoanApprovalLock) {
    mustEscalate = true;
    reasons.push('Credit Policy: Final loan commitment requires licensed Underwriter sign-off');
  }

  if (isAccountClosure && policy.strictAccountClosureLock) {
    mustEscalate = true;
    reasons.push('Operations Policy: Account closure requires Branch/Ops Manager authorization');
  }

  if (hasSanctionsOrPepHit) {
    mustEscalate = true;
    requiresDualControl = true;
    reasons.push('OFAC/PEP Screening: Potential match escalated to MLRO Compliance Desk');
  }

  return { mustEscalate, requiresDualControl, reasons };
}

export function calculateCreditMetrics(params: {
  requestedAmountUsd: number;
  collateralValueUsd: number;
  annualIncomeOrEbitdaUsd: number;
  monthlyGrossIncomeUsd: number;
  monthlyDebtObligationsUsd: number;
  proposedMonthlyPaymentUsd: number;
  annualDebtServiceUsd: number;
  creditScore: number;
  policy: GuardrailPolicy;
}) {
  const {
    requestedAmountUsd,
    collateralValueUsd,
    annualIncomeOrEbitdaUsd,
    monthlyGrossIncomeUsd,
    monthlyDebtObligationsUsd,
    proposedMonthlyPaymentUsd,
    annualDebtServiceUsd,
    creditScore,
    policy,
  } = params;

  const totalMonthlyDebt = monthlyDebtObligationsUsd + proposedMonthlyPaymentUsd;
  const dtiPct = monthlyGrossIncomeUsd > 0 ? (totalMonthlyDebt / monthlyGrossIncomeUsd) * 100 : 0;
  const ltvPct = collateralValueUsd > 0 ? (requestedAmountUsd / collateralValueUsd) * 100 : 100;
  const dscr = annualDebtServiceUsd > 0 ? annualIncomeOrEbitdaUsd / annualDebtServiceUsd : 0;

  // Baseline composite risk score (0-100, higher is stronger)
  let score = 50;
  score += creditScore >= 740 ? 22 : creditScore >= 680 ? 12 : creditScore >= 620 ? 2 : -15;
  score += dtiPct <= 36 ? 15 : dtiPct <= policy.maxDtiRatio ? 7 : -16;
  score += dscr >= 1.5 ? 15 : dscr >= policy.minDscrRatio ? 8 : -15;
  score += ltvPct <= 70 ? 10 : ltvPct <= policy.maxLtvRatio ? 4 : -12;
  const baselineScore = Math.max(5, Math.min(99, Math.round(score)));

  const policyFlags: string[] = [];
  if (dtiPct > policy.maxDtiRatio) {
    policyFlags.push(`DTI ${dtiPct.toFixed(1)}% exceeds ${policy.maxDtiRatio}% policy cap`);
  }
  if (dscr < policy.minDscrRatio) {
    policyFlags.push(`DSCR ${dscr.toFixed(2)}x below ${policy.minDscrRatio.toFixed(2)}x covenant floor`);
  }
  if (ltvPct > policy.maxLtvRatio) {
    policyFlags.push(`LTV ${ltvPct.toFixed(1)}% exceeds ${policy.maxLtvRatio}% collateral limit`);
  }
  if (creditScore < 660) {
    policyFlags.push(`Credit score ${creditScore} below prime underwriting floor (660)`);
  }

  const riskGrade =
    baselineScore >= 80
      ? 'A (Low Risk)'
      : baselineScore >= 65
        ? 'B (Standard)'
        : baselineScore >= 50
          ? 'C (Watch / Exception)'
          : 'D (High Risk)';

  return {
    dtiPct: Number(dtiPct.toFixed(1)),
    ltvPct: Number(ltvPct.toFixed(1)),
    dscr: Number(dscr.toFixed(2)),
    baselineScore,
    riskGrade,
    policyFlags,
    withinPolicy: policyFlags.length === 0,
  };
}
