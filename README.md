# AegisDesk AI Pro — Autonomous Banker's Desk Operating System (EN / বাংলা)

A responsive **Mobile, Tablet, and Desktop (PWA)** bilingual banking operations automation platform with **Multimodal Input** (Vocal Speech-to-Text, Voice Note Recording, Text, Picture/ID Upload, Live Camera, PDF/CSV/Excel/Audio Files), **Bangla & English Male/Female AI Voice Synthesis**, premium **Bangla Typography (`Hind Siliguri` + `Noto Sans Bengali` + `Tiro Bangla`)**, and automatic persistence to **External Hard Disk Drive `E:\AegisDesk-Data\`**.

## Five Automated Banking Desk Categories

1. **Customer Onboarding & KYC Remediation**
   - Document intake, OCR classification, and expiry/missing-paperwork flagging (Passports, Corporate Filings, W-9, UBO Declarations).
   - Identity & Entity verification against OFAC/EU/UN sanctions, World-Check PEP, and `>=25%` Beneficial Ownership (UBO) hierarchies.
   - Periodic CDD/EDD review tracking with auto-drafted client outreach and compliance package staging.

2. **Credit & Loan Origination Support**
   - Credit-file preparation with automated cross-document income variance and undisclosed debt detection.
   - Live interactive financial ratio & risk scoring engine (**DTI**, **DSCR**, **LTV**, composite baseline score) evaluated against configurable lending policy caps.
   - Post-closing portfolio & financial covenant monitoring with early delinquency/default alerts.

3. **Front-Desk Service & Dispute Resolution**
   - Routine omnichannel account servicing (Email, Mobile Chat, Branch Queue) for card replacements, fee waivers, statements, and address updates.
   - Payment rail tracing & exception repair across **SWIFT gpi (ISO 20022 CBPR+)**, **Fedwire**, and **ACH (NACHA return codes)** with proactive client status notices.
   - Chargeback & dispute intake checking **Visa/Mastercard** reason codes, 3DS/AVS/CVV signals, and **Reg E** 10-business-day provisional credit deadlines.

4. **Risk, Fraud & AML Triage**
   - Chronological 90-day alert investigation assembly with counterparty risk graphs.
   - Behavioral baseline & Z-score false-positive filtering with audited disposition logging.
   - Auto-populated **FinCEN SAR** (Parts I–V Who/What/When/Where/Why/How narrative) strictly locked for BSA Officer review and filing.

5. **Back-Office Reconciliation & Relationship Prep**
   - 3-way matching across Core Banking GL, Payment Gateways (VisaNet), and Nostro/Fedwire statements with root-cause notes and staged Debit/Credit journal entries.
   - Mobile/tablet-ready **Relationship Manager (RM) One-Page Meeting Briefs** with AUM trends, open tickets, product gaps, and Next-Best-Action revenue recommendations.
   - Formal regulatory complaint logging (CFPB, Reg E, RESPA) with department routing and statutory SLA tracking.

## Core Regulatory Guardrails

- **Human-in-the-Loop (HITL) Sign-Off Queue:** Separates preparation from authorization with **Maker-Checker Dual Control** for high-value exposures (`>=$100K`) and mandatory hard locks on FinCEN SARs, loan approvals, and account closures.
- **Immutable SHA-256 Audit Trail:** Cryptographically hash-chained ledger logging every prompt, tool call, data source, policy rule, and officer decision, complete with **Chain Integrity Verification** and **CSV/JSON** regulatory export.
- **Dynamic Confidence & Risk Thresholds:** Live policy sliders for extraction confidence floors, high-value escalations, dual-control thresholds, AML false-positive floors, and DTI/DSCR/LTV limits.

## External Hard Disk Persistence (Drive `E:\`)

All operational banking data is stored directly on the external hard disk under `E:\AegisDesk-Data\` via the built-in Node.js storage service (`server/storageServer.mjs` on port `5174`, proxied transparently through `/api` for Desktop, Tablet, and Mobile):

- `E:\AegisDesk-Data\database\aegisdesk-state.json` — Atomic JSON database for all 5 desks, HITL queue decisions, guardrails, and workflow runs.
- `E:\AegisDesk-Data\audit\immutable-audit-ledger.ndjson` — Append-only SHA-256 hash-chained regulatory audit ledger.
- `E:\AegisDesk-Data\documents\` — Uploaded KYC/credit document metadata & OCR records.
- `E:\AegisDesk-Data\backups\` — Timestamped full snapshot backups.
- `E:\AegisDesk-Data\exports\` — Examiner-ready CSV and JSON audit exports.

## Running Locally (Desktop, Tablet & Mobile)

```bash
npm install
npm run start
```

`npm run start` launches both the Drive `E:\` storage backend (`http://localhost:5174`) and the responsive web app (`http://localhost:5173`). Open the Network URL from any phone or tablet on the same Wi-Fi network — all actions save directly to Drive `E:\`.
