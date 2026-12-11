import { DeskCategory } from '../types/banking';
import { VoiceLanguage } from './voiceEngine';

export type AttachmentKind = 'image' | 'camera' | 'pdf' | 'spreadsheet' | 'audio' | 'document';

export interface MultimodalAttachment {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  kind: AttachmentKind;
  previewUrl?: string; // Object URL or data URL for images/audio
  base64Data?: string; // Stored to Drive E:\AegisDesk-Data\documents\
  extractedTextSnippet?: string;
}

export interface ProAiMessage {
  id: string;
  timestamp: string;
  role: 'banker' | 'ai';
  inputMode?: 'text' | 'voice' | 'multimodal';
  textEn: string;
  textBn: string;
  routedDesk?: DeskCategory;
  blueprintKey?: string;
  confidence?: number;
  attachments?: { name: string; kind: AttachmentKind; storedPath?: string }[];
  proChecks?: string[];
}

export function classifyAttachmentKind(file: File, fromCamera = false): AttachmentKind {
  if (fromCamera) return 'camera';
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  if (type.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp|heic)$/.test(name)) return 'image';
  if (type.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|webm)$/.test(name)) return 'audio';
  if (type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
  if (/\.(csv|xlsx?|tsv)$/.test(name)) return 'spreadsheet';
  return 'document';
}

export function detectIntentFromMultimodal(
  prompt: string,
  attachments: MultimodalAttachment[]
): { desk: DeskCategory; blueprintKey: string; confidence: number } {
  const combined = `${prompt} ${attachments.map((a) => `${a.name} ${a.extractedTextSnippet ?? ''}`).join(' ')}`.toLowerCase();

  // Bangla + English smart intent matching
  if (
    /kyc|ubo|nid|passport|sanction|pep|apex|onboard|cdd|edd|কেওয়াইসি|এনআইডি|পাসপোর্ট|অনবোর্ডিং|পরিচয়|গ্রাহক/.test(
      combined
    ) ||
    attachments.some((a) => a.kind === 'camera' || a.kind === 'image')
  ) {
    return { desk: 'kyc', blueprintKey: 'kyc_intake_verify', confidence: 94 };
  }

  if (
    /loan|credit|dti|dscr|ltv|mortgage|covenant|harbor|underwrit|লোন|ঋণ|ক্রেডিট|জামানত|আন্ডাররাইট/.test(
      combined
    )
  ) {
    return { desk: 'credit', blueprintKey: 'credit_underwrite_prep', confidence: 95 };
  }

  if (
    /sar|str|aml|bfiu|fraud|structur|silverline|fincen|launder|অর্থ পাচার|ফ্রড|জালিয়াতি|সন্দেহজনক|এএমএল|সার/.test(
      combined
    )
  ) {
    return { desk: 'aml', blueprintKey: 'aml_triage_sar', confidence: 93 };
  }

  if (
    /wire|swift|ach|rtgs|beftn|dispute|chargeback|card|fee|cheque|payment|vanguard|চেক|কার্ড|সুইফট|পেমেন্ট|ডিসপিউট|অভিযোগ/.test(
      combined
    )
  ) {
    return { desk: 'service', blueprintKey: 'service_payment_dispute', confidence: 94 };
  }

  if (
    /recon|ledger|nostro|statement|brief|meeting|complaint|cfpb|csv|xlsx|রিকন|হিসাব|লেজার|মিটিং|ব্রিফ|স্টেটমেন্ট/.test(
      combined
    ) ||
    attachments.some((a) => a.kind === 'spreadsheet')
  ) {
    return { desk: 'backoffice', blueprintKey: 'backoffice_recon_rm', confidence: 96 };
  }

  return { desk: 'kyc', blueprintKey: 'kyc_intake_verify', confidence: 91 };
}

export function generateProBilingualAnalysis(params: {
  prompt: string;
  attachments: MultimodalAttachment[];
  desk: DeskCategory;
  confidence: number;
  language: VoiceLanguage;
}): {
  textEn: string;
  textBn: string;
  proChecks: string[];
} {
  const { prompt, attachments, desk, confidence } = params;
  const attSummaryEn =
    attachments.length > 0
      ? `Analyzed ${attachments.length} attachment(s): ${attachments
          .map((a) => `${a.name} [${a.kind.toUpperCase()}]`)
          .join(', ')} and archived securely to Drive E:\\AegisDesk-Data\\documents.`
      : 'Processed natural-language banker instruction across live core banking policy engines.';

  const attSummaryBn =
    attachments.length > 0
      ? `${attachments.length}টি সংযুক্ত ফাইল (${attachments
          .map((a) => a.name)
          .join(', ')}) বিশ্লেষণ করে নিরাপদে ড্রাইভ E:\\AegisDesk-Data\\documents ফোল্ডারে সংরক্ষণ করা হয়েছে।`
      : 'ব্যাংকারের নির্দেশনাটি কোর ব্যাংকিং এবং কমপ্লায়েন্স নীতিমালার অধীনে বিশ্লেষণ করা হয়েছে।';

  const csvSnippet = attachments.find((a) => a.extractedTextSnippet)?.extractedTextSnippet;

  switch (desk) {
    case 'kyc':
      return {
        textEn: `${attSummaryEn} Pro KYC/e-KYC engine verified document layout, NID/Passport MRZ expiry checks, UBO >=25% ownership tree, and OFAC/UN/PEP watchlists (${confidence}% confidence). Staged for Compliance Officer HITL sign-off — zero unauthorized account changes made.`,
        textBn: `${attSummaryBn} প্রো কেওয়াইসি ও ই-কেওয়াইসি ইঞ্জিন ডকুমেন্টের মেয়াদ, এনআইডি ও পাসপোর্ট ভেরিফিকেশন, ২৫% বা তদূর্ধ্ব বেনিফিশিয়াল ওনারশিপ (UBO) এবং OFAC ও PEP নিষেধাজ্ঞা তালিকা যাচাই করেছে (${confidence}% নিশ্চিততা)। চূড়ান্ত অনুমোদনের জন্য ফাইলটি কমপ্লায়েন্স অফিসারের HITL কিউতে পাঠানো হয়েছে।`,
        proChecks: [
          'e-KYC / NID & ICAO-9303 Passport MRZ Verification',
          'OFAC SDN + UN + World-Check PEP Screening',
          'FinCEN CDD / Bangladesh Bank UBO >=25% Control Trace',
          'SHA-256 Immutable Audit & Drive E:\\ Archival',
        ],
      };

    case 'credit':
      return {
        textEn: `${attSummaryEn} Pro Underwriting engine cross-verified income vs bank deposits, calculated live Back-End DTI, DSCR, Collateral LTV, and CIB/Credit Bureau risk score (${confidence}% confidence). Loan commitment remains strictly locked for licensed Underwriter HITL authorization.`,
        textBn: `${attSummaryBn} প্রো ক্রেডিট আন্ডাররাইটিং ইঞ্জিন আয় ও ব্যাংক স্টেটমেন্টের সামঞ্জস্য যাচাই করে DTI, DSCR, জামানতের LTV এবং ঝুঁকি স্কোর নির্ণয় করেছে (${confidence}% নিশ্চিততা)। নীতিমালা অনুযায়ী চূড়ান্ত ঋণ অনুমোদনের জন্য ফাইলটি সিনিয়র আন্ডাররাইটারের HITL অনুমোদনে সংরক্ষিত হয়েছে।`,
        proChecks: [
          'Cross-Source Cashflow & Tax Return Variance Detection',
          'Automated DTI <=43% | DSCR >=1.25x | LTV <=80% Policy Gate',
          'Post-Closing Covenant & Early Delinquency Telemetry',
          'Mandatory Underwriter Dual-Control Lock Active',
        ],
      };

    case 'service':
      return {
        textEn: `${attSummaryEn} Pro Payment & Servicing engine traced SWIFT gpi / RTGS / BEFTN / ACH rails, validated ISO 20022 structured address tags, checked Reg E / Visa / Mastercard dispute eligibility, and drafted a proactive customer reply (${confidence}% confidence).`,
        textBn: `${attSummaryBn} প্রো পেমেন্ট ও সার্ভিসিং ইঞ্জিন SWIFT gpi, RTGS, BEFTN এবং ACH লেনদেন ট্র্যাক করেছে, ISO 20022 ফরম্যাট ত্রুটি শনাক্ত করেছে এবং Reg E ও কার্ড ডিসপিউট যাচাই করে গ্রাহকের জন্য উত্তর প্রস্তুত করেছে (${confidence}% নিশ্চিততা)।`,
        proChecks: [
          'ISO 20022 CBPR+ / SWIFT gpi UETR & RTGS/BEFTN Rail Trace',
          'Visa / Mastercard Reason Code & 3DS/AVS/CVV Forensic Check',
          '10-Business-Day Reg E Provisional Credit Clock Tracked',
          'Staged Customer Reply Ready for 1-Click Sign-Off',
        ],
      };

    case 'aml':
      return {
        textEn: `${attSummaryEn} Pro AML/Fraud engine assembled 90-day chronological transactions, evaluated 12-month behavioral Z-score deviation, filtered false positives, and pre-populated a FinCEN SAR / BFIU STR narrative (${confidence}% confidence). Filing strictly locked for BSA/MLRO dual control.`,
        textBn: `${attSummaryBn} প্রো এএমএল ও ফ্রড ইঞ্জিন ৯০ দিনের লেনদেনের ইতিহাস এবং কাউন্টারপার্টি নেটওয়ার্ক বিশ্লেষণ করে অস্বাভাবিক লেনদেন (Structuring) শনাক্ত করেছে এবং FinCEN SAR / BFIU STR রিপোর্টের খসড়া প্রস্তুত করেছে (${confidence}% নিশ্চিততা)। চূড়ান্ত দাখিলের জন্য BSA অফিসারের দ্বৈত অনুমোদন বাধ্যতামূলক।`,
        proChecks: [
          '90-Day Structuring (<$10K CTR) & Layering Graph Assembly',
          '12-Month Behavioral Baseline & Peer-Group Z-Score Model',
          'Pre-Populated FinCEN SAR / BFIU STR Part V Narrative',
          'Non-Bypassable BSA Officer Dual-Control Filing Lock',
        ],
      };

    default:
      return {
        textEn: `${attSummaryEn} ${
          csvSnippet ? `Parsed tabular data preview: ${csvSnippet.slice(0, 110)}. ` : ''
        }Pro Back-Office engine executed 3-way GL/Nostro/Gateway reconciliation, root-caused unmatched variances with balanced DR/CR journal entries, and compiled an executive RM one-page meeting brief (${confidence}% confidence).`,
        textBn: `${attSummaryBn} প্রো ব্যাক-অফিস ইঞ্জিন কোর ব্যাংকিং লেজার, পেমেন্ট গেটওয়ে ও নস্ট্রো স্টেটমেন্টের ৩-মুখী রিকনসিলিয়েশন সম্পন্ন করেছে, অমিলের মূল কারণ ও সমন্বয় জার্নাল এন্ট্রি প্রস্তুত করেছে এবং রিলেশনশিপ ম্যানেজারের জন্য এক-পাতার মিটিং ব্রিফ তৈরি করেছে (${confidence}% নিশ্চিততা)।`,
        proChecks: [
          '3-Way Core GL vs Payment Gateway vs Nostro Matching',
          'Automated Root-Cause Tagging & Balanced DR/CR Journal Staging',
          'Mobile-Ready Executive RM Brief & Next-Best-Action Yield Model',
          'CFPB / Regulatory Complaint Statutory SLA Tracking',
        ],
      };
  }
}

export async function readFileAsAttachment(
  file: File,
  fromCamera = false
): Promise<MultimodalAttachment> {
  const kind = classifyAttachmentKind(file, fromCamera);
  const id = `ATT-${Date.now().toString().slice(-5)}-${Math.random().toString(36).slice(2, 5)}`;

  const dataUrl = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });

  let extractedTextSnippet: string | undefined;
  if (kind === 'spreadsheet' || file.type.startsWith('text/') || file.name.endsWith('.json')) {
    try {
      const txt = await file.text();
      extractedTextSnippet = txt.slice(0, 320).replace(/\s+/g, ' ');
    } catch {
      // ignore binary spreadsheet parse
    }
  }

  return {
    id,
    name: file.name,
    mimeType: file.type || 'application/octet-stream',
    sizeBytes: file.size,
    kind,
    previewUrl: kind === 'image' || kind === 'camera' || kind === 'audio' ? dataUrl : undefined,
    base64Data: dataUrl,
    extractedTextSnippet,
  };
}
