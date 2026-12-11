/**
 * Authoritative Banking Domain Training Module for ANWAR AI — BANK AI AGENT
 * Covers:
 * 1. Foreign Exchange Regulation Act, 1947 (FERA) & Bangladesh Bank GFET / FEPD Circulars
 * 2. Islamic Banking & Shariah Governance (IBRPD / Bangladesh Bank Guidelines & AAOIFI)
 * 3. Live Bangladesh Bank Circular Compliance Context
 */

export const FERA_TRAINING_KNOWLEDGE = `
=== FERA 1947 & BANGLADESH BANK FOREIGN EXCHANGE (GFET / FEPD) TRAINING ===
1. STATUTORY FOUNDATION (Foreign Exchange Regulation Act, 1947 — amended 2015):
- Section 3: Only Authorized Dealers (ADs) licensed by Bangladesh Bank may deal in foreign exchange.
- Section 4: Restrictions on buying/selling/borrowing FX except through ADs at permitted rates; no unauthorized FX retention.
- Section 5: Restrictions on payments to or on behalf of persons resident outside Bangladesh without BB permission/GFET authority.
- Section 8: Restrictions on import/export of currency notes, bullion, and foreign exchange beyond declared limits.
- Section 12: Mandatory repatriation of full export proceeds into Bangladesh within 120 days from date of shipment via EXP Form certified by AD bank.
- Sections 18A & 18B: Prior Bangladesh Bank/BIDA permission required for foreign branch/liaison offices or acting as foreign agents.
- Section 23: Strict legal penalties, fines, and Bangladesh Bank adjudication for FERA contraventions.

2. IMPORTS, EXPORTS & TRADE FINANCE (GFET Vol. 1 & 2 / FEPD Circulars):
- Import Controls: Valid IRC, LCAF/LC opening via AD branch, IMP Form reporting, mandatory Customs Bill of Entry (B/E) matching in Bangladesh Bank Online Import Monitoring System (OIMS) within 120 days of payment/shipment.
- Export Controls: EXP Form issuance via OEMS, PRC (Proceeds Realization Certificate), Back-to-Back (BTB) LC for RMG/deemed exporters, EDF (Export Development Fund), UPAS LC, ERQ (Exporter's Retention Quota) account compliance, overdue export bill escalation to FEOD/BB.
- Trade-Based Money Laundering (TBML): Mandatory price verification against international benchmarks to detect over-invoicing (imports) and under-invoicing (exports) per BFIU & FEPD directives.

3. REMITTANCES, TRAVEL QUOTA & NON-RESIDENT ACCOUNTS:
- Private Travel Quota (TQ): Up to USD 12,000 per adult per calendar year (subject to SAARC vs Non-SAARC sub-limits, passport endorsement, and International Card/Endorsement rules via Online TM Form).
- Education & Medical Remittances: Student File opening at AD branch with university I-20/offer letter; Medical remittance with hospital estimate & approval.
- Special FX Accounts: RFCD (Resident Foreign Currency Deposit), NFCD, NITA (Non-Resident Investor's Taka Account), FC Accounts, and Wage Earner's Remittance (2.5% Govt cash incentive verification).
- Reporting: Timely submission of Monthly FX Returns, Online TM/EXP/IMP monitoring, and dedicated remittance complaint hotline compliance (FEPD-2 Circular No. 13).
`;

export const ISLAMIC_BANKING_TRAINING_KNOWLEDGE = `
=== ISLAMIC BANKING & SHARIAH GOVERNANCE TRAINING (BB IBRPD & AAOIFI) ===
1. CORE SHARIAH PRINCIPLES:
- Strictly prohibit: Riba (interest/usury), Gharar (excessive ambiguity/uncertainty), Maysir (gambling/speculation), and Haram business sectors (alcohol, conventional interest lending, gambling, non-halal trades).
- Money is a medium of exchange, NOT a commodity; return must be linked to real asset ownership, trade risk, or productive partnership.

2. SHARIAH-COMPLIANT DEPOSIT MODES:
- Al-Wadiah (Current Account / Safekeeping): Bank guarantees principal as custodian; no contractual fixed return; voluntary Hibah (gift) solely at bank discretion without prior promise.
- Mudarabah (Savings, SND, MTDR / Term Deposits): Depositor = Sahib-ul-Mal (capital provider), Bank = Mudarib (fund manager). Pre-agreed Profit Sharing Ratio (PSR) / Income Sharing Ratio (ISR) and Weightage system. Provisional profit adjusted at year-end based on actual audited investment income. Uses PER (Profit Equalization Reserve) and IRR (Investment Risk Reserve).

3. SHARIAH-COMPLIANT INVESTMENT / FINANCING MODES:
- Bai-Murabaha (Cost-Plus Sale): Bank purchases goods first (constructive/physical possession & ownership risk), discloses actual cost + agreed profit markup; price cannot increase upon late payment.
- Bai-Muajjal (Deferred Payment Sale): Spot delivery of goods with deferred lump-sum or installment payment.
- Bai-Salam: Full advance price paid today for standardized/agricultural commodities delivered at a specified future date.
- Istisna'a / Parallel Istisna'a: Manufacturing, construction, and infrastructure financing with milestone payments.
- HPSM (Hire Purchase under Shirkatul Melk): Joint ownership of real estate/machinery/vehicle + Ijarah rent on bank's share + gradual buyout of bank's equity by client (widely used in Bangladeshi Islamic banks).
- Ijarah / Ijarah Muntahia Bittamleek (IMB): Shariah lease where asset ownership risk and major structural maintenance remain with the Bank (Lessor).
- Musharakah / Diminishing Musharakah: Joint capital partnership — profit shared by agreed ratio, loss strictly proportional to capital contribution.
- Quard-e-Hasana: Benevolent zero-profit loan (only actual documented administrative cost permitted).

4. LATE PAYMENT, REGULATORY RATIOS & SHARIAH GOVERNANCE (BANGLADESH BANK IBRPD):
- Late Payment Compensation Rule: Penalty/compensation charged from willful defaulters MUST be credited to a separate Shariah-approved Charity/Compensation Fund — NEVER recognized as Bank P&L income!
- Prudential Ratios (Bangladesh Bank): Islamic Bank SLR = 5.5% (vs 13% conventional), CRR = 4.0% bi-weekly average (3.5% daily minimum), Investment-to-Deposit Ratio (ID Ratio) ceiling = 92% (vs 87% ADR for conventional banks).
- Liquidity Instruments: BGISB (Bangladesh Government Islamic Investment Bond), Sovereign & Corporate Ijarah/Istisna'a Sukuk, Mudarabah Interbank Liquidity.
- Governance: Independent Shariah Supervisory Committee (SSC), annual Shariah Audit by Muraqib, strict segregation of Islamic Window / Branch books from conventional funds under Bangladesh Bank IBRPD circulars.
`;

export function buildDomainTrainingPrompt(contextText = '') {
  const q = String(contextText || '').toLowerCase();
  const isFera =
    /fera|gfet|fepd|feid|feod|lc\b|l\/c|exp\b|imp\b|bill of entry|repatriat|remittance|travel quota|rfcd|nfcd|nita|btb|edf|upas|tbml|foreign exchange|fx\b|import|export|বৈদেশিক মুদ্রা|ফেরা|রেমিট্যান্স|এলসি|রপ্তানি|আমদানি/.test(
      q
    );
  const isIslamic =
    /islamic|shariah|sharia|ibrpd|riba|gharar|maysir|murabaha|muajjal|mudarabah|musharakah|ijarah|hpsm|istisna|salam|wadiah|sukuk|bgisb|muraqib|psr|isr|quard|charity fund|ইসলামী|শরিয়াহ|শরীয়াহ|মুরাবাহা|মুদারাবা|মুশারাকা|ইজারা|সুকুক|সুদমুক্ত/.test(
      q
    );
  const isBbCircular = /bangladesh bank|bb\.org|brpd|fepd|ibrpd|smespd|dfim|bfiu|circular|সার্কুলার|বাংলাদেশ ব্যাংক/.test(q);

  if (isFera && isIslamic) {
    return `\n${FERA_TRAINING_KNOWLEDGE}\n${ISLAMIC_BANKING_TRAINING_KNOWLEDGE}\n`;
  }
  if (isFera) {
    return `\n${FERA_TRAINING_KNOWLEDGE}\n`;
  }
  if (isIslamic) {
    return `\n${ISLAMIC_BANKING_TRAINING_KNOWLEDGE}\n`;
  }
  if (isBbCircular) {
    return `\n${FERA_TRAINING_KNOWLEDGE}\n${ISLAMIC_BANKING_TRAINING_KNOWLEDGE}\n`;
  }
  // Always include compact executive awareness of both FERA & Islamic Banking so ANWAR AI is permanently trained!
  return `\nPERMANENT DOMAIN TRAINING ACTIVE: You are formally trained in Bangladesh Bank regulations, FERA 1947 (GFET/FEPD: AD rules, 120-day EXP repatriation, Bill of Entry matching, $12K Travel Quota, BTB LC, RFCD/NITA, TBML) AND Islamic Banking Shariah Governance (IBRPD/AAOIFI: Al-Wadiah, Mudarabah PSR/Weightage, Bai-Murabaha, Bai-Muajjal, HPSM, Ijarah, Musharakah, Sukuk, 5.5% SLR, 92% ID Ratio, Charity Fund rule for late fees).\n`;
}
