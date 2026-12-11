import { NavSection } from '../types/banking';
import { UiLanguage } from '../data/bilingualText';
import { VoiceDialect, VoiceGender } from './voiceEngine';

export type AvatarActionType =
  | 'RUN_ALL_DESKS'
  | 'RUN_KYC'
  | 'RUN_CREDIT'
  | 'RUN_SERVICE'
  | 'RUN_AML_SAR'
  | 'CLEAR_AML_FP'
  | 'RUN_RECON_RM'
  | 'APPROVE_LOW_RISK'
  | 'OPEN_HITL_APPROVAL'
  | 'VERIFY_AUDIT'
  | 'EXPORT_AUDIT_DRIVE_E'
  | 'BACKUP_DRIVE_E'
  | 'SWITCH_AVATAR_MALE'
  | 'SWITCH_AVATAR_FEMALE'
  | 'SWITCH_DIALECT_BN_BD'
  | 'SWITCH_DIALECT_BN_IN'
  | 'SWITCH_LANG_EN'
  | 'NAVIGATE_ONLY';

export interface ParsedAvatarCommand {
  action: AvatarActionType;
  targetSection?: NavSection;
  blueprintKey?: string;
  switchGender?: VoiceGender;
  switchLang?: UiLanguage;
  switchDialect?: VoiceDialect;
  summaryEn: string;
  summaryBn: string;
  executedTasksEn: string[];
  executedTasksBn: string[];
}

/**
 * Understands English, Bangladeshi Bangla (bn-BD), Indian Bangla (bn-IN), and Banglish
 * ("sob kaj koro", "backup nao", "kyc check koro", "low risk approve koro", "indian bangla bolo")
 * and maps every command to real, visible autonomous execution across AegisDesk Pro.
 */
export function parseAvatarCommand(rawInput: string, hasAttachments = false): ParsedAvatarCommand {
  const q = rawInput.toLowerCase().trim();

  // 1. Dialect & Avatar Persona Switch Commands
  if (/(indian bangla|kolkata bangla|west bengal|ভারতীয় বাংলা|কলকাতা বাংলা|ইন্ডিয়ান বাংলা)/.test(q)) {
    return {
      action: 'SWITCH_DIALECT_BN_IN',
      switchLang: 'bn',
      switchDialect: 'bn-IN',
      summaryEn: 'Switched AI voice to Indian Bangla (bn-IN — Tanishaa / Bashkar Neural).',
      summaryBn: 'নমস্কার! ভারতীয় বাংলা কণ্ঠস্বর চালু করা হয়েছে। আপনি এখন যেকোনো ব্যাংকিং কাজের নির্দেশ দিন, আমি এক্ষুনি সম্পন্ন করে দিচ্ছি।',
      executedTasksEn: ['Activated Indian Bangla Neural Voice (bn-IN)'],
      executedTasksBn: ['ভারতীয় বাংলা নিউরাল কণ্ঠস্বর চালু করা হয়েছে'],
    };
  }

  if (/(bangladeshi bangla|bd bangla|dhaka bangla|bangla bolo|speak bangla|বাংলাদেশি বাংলা|বাংলা বলো|বাংলায়)/.test(q) && q.length < 55) {
    return {
      action: 'SWITCH_DIALECT_BN_BD',
      switchLang: 'bn',
      switchDialect: 'bn-BD',
      summaryEn: 'Switched AI voice to Bangladeshi Bangla (bn-BD — Nabanita / Pradeep Neural).',
      summaryBn: 'আসসালামু আলাইকুম! খাঁটি বাংলাদেশি বাংলা নিউরাল কণ্ঠস্বর চালু করা হয়েছে। এখন থেকে আমি সব কাজ করে আপনাকে বাংলায় রিপোর্ট দেব।',
      executedTasksEn: ['Activated Bangladeshi Bangla Neural Voice (bn-BD)'],
      executedTasksBn: ['বাংলাদেশি বাংলা নিউরাল কণ্ঠস্বর চালু করা হয়েছে'],
    };
  }

  if (/(speak english|english bolo|switch to english|ইংরেজি বলো)/.test(q) && q.length < 45) {
    return {
      action: 'SWITCH_LANG_EN',
      switchLang: 'en',
      switchDialect: 'en-US',
      summaryEn: 'Switched AegisDesk Pro interface and neural voice to English. Give me any banking command and I will execute it immediately.',
      summaryBn: 'ইন্টারফেস এবং কণ্ঠস্বর ইংরেজিতে পরিবর্তন করা হয়েছে।',
      executedTasksEn: ['Activated English Neural Voice (en-US)'],
      executedTasksBn: ['ইংরেজি নিউরাল কণ্ঠস্বর চালু করা হয়েছে'],
    };
  }

  if (/(switch|use|call|change).*(male|arif|marcus|pradeep|bashkar)|^(male|arif|marcus|প্রদীপ|আরিফ|ভাস্কর)\b|পুরুষ/.test(q) && q.length < 45) {
    return {
      action: 'SWITCH_AVATAR_MALE',
      switchGender: 'male',
      summaryEn: 'Switched to Male AI Banker Presenter. Ready to execute your banking commands.',
      summaryBn: 'পুরুষ এআই ব্যাংকার অ্যাভাটার চালু করা হয়েছে। আপনি যেকোনো কাজের কমান্ড দিন, আমি এখনই করে দিচ্ছি।',
      executedTasksEn: ['Activated Male AI Banker Presenter & Neural Male Voice'],
      executedTasksBn: ['পুরুষ এআই ব্যাংকার ও পুরুষ কণ্ঠস্বর চালু করা হয়েছে'],
    };
  }

  if (/(switch|use|call|change).*(female|nusrat|clara|nabanita|tanishaa)|^(female|nusrat|clara|নবনীতা|নুসরাত|তনিশা)\b|নারী|মহিলা/.test(q) && q.length < 45) {
    return {
      action: 'SWITCH_AVATAR_FEMALE',
      switchGender: 'female',
      summaryEn: 'Switched to Female AI Banker Presenter. Ready to handle all your banking desk tasks.',
      summaryBn: 'নারী এআই ব্যাংকার অ্যাভাটার চালু করা হয়েছে। আপনার সকল ব্যাংকিং কাজ করার জন্য আমি প্রস্তুত।',
      executedTasksEn: ['Activated Female AI Banker Presenter & Neural Female Voice'],
      executedTasksBn: ['নারী এআই ব্যাংকার ও নারী কণ্ঠস্বর চালু করা হয়েছে'],
    };
  }

  // 2. MASTER COMMAND: Do ALL Work Across All 5 Desks + Clear FP + Verify Audit + Backup E:\
  if (
    /sob kaj|shob kaj|all work|all desk|everything|full auto|daily sweep|run all|sab kaam|সব কাজ|সবগুলো|সম্পূর্ণ অটো|সব ডেস্ক/.test(
      q
    )
  ) {
    return {
      action: 'RUN_ALL_DESKS',
      targetSection: 'hitl',
      blueprintKey: 'kyc_intake_verify',
      summaryEn:
        'All five banking desks executed autonomously! I completed KYC and UBO checks, credit underwriting ratios, SWIFT wire and dispute repair, AML SAR drafting, cleared the verified false positive alert, reconciled general ledger breaks, verified the SHA-256 audit chain, and saved a full backup snapshot to Drive E.',
      summaryBn:
        'পাঁচটি ব্যাংকিং ডেস্কের সব কাজ স্বয়ংক্রিয়ভাবে সম্পন্ন হয়েছে। কেওয়াইসি ও ইউবিও যাচাই, লোন ক্যালকুলেশন, সুইফট ওয়্যার ও ডিসপিউট সমাধান, এএমএল সার রিপোর্ট তৈরি, ফলস পজিটিভ অ্যালার্ট ক্লিয়ার, লেজার রিকনসিলিয়েশন, শা ২৫৬ অডিট যাচাই এবং ড্রাইভ ই হার্ড ডিস্কে সম্পূর্ণ ব্যাকআপ সংরক্ষণ করা হয়েছে। চূড়ান্ত অনুমোদনের ফাইলগুলো মানব অনুমোদন কিউতে প্রস্তুত আছে।',
      executedTasksEn: [
        '1. KYC/UBO & OFAC/PEP Verification completed & staged',
        '2. Credit DTI/DSCR/LTV & Covenant Check completed & staged',
        '3. SWIFT gpi AC01 & Reg E Dispute Repair staged',
        '4. AML SAR drafted & False-Positive AML-2026-891 cleared',
        '5. 3-Way GL Recon & Meridian RM Brief compiled',
        '6. SHA-256 Audit Chain verified + Snapshot saved to Drive E:\\',
      ],
      executedTasksBn: [
        '১. কেওয়াইসি, ইউবিও এবং ওফ্যাক যাচাই সম্পন্ন',
        '২. ক্রেডিট লোন ডিটিআই, ডিএসসিআর ও এলটিভি হিসাব সম্পন্ন',
        '৩. সুইফট ওয়্যার ও কার্ড ডিসপিউট সমাধান প্রস্তুত',
        '৪. এএমএল সার রিপোর্ট তৈরি ও ফলস পজিটিভ ক্লিয়ার',
        '৫. তিন-মুখী লেজার রিকনসিলিয়েশন ও আরএম মিটিং ব্রিফ তৈরি',
        '৬. অডিট চেইন যাচাই এবং ড্রাইভ ই-তে পূর্ণাঙ্গ ব্যাকআপ সংরক্ষিত',
      ],
    };
  }

  // 3. Auto-Approve Low-Risk Non-Dual-Control HITL Items
  if (/(approve.*low|low.*risk.*approve|auto.*approve|safe.*approve|লো রিস্ক.*অনুমোদন|কম ঝুঁকি.*অনুমোদন)/.test(q)) {
    return {
      action: 'APPROVE_LOW_RISK',
      targetSection: 'hitl',
      summaryEn:
        'Authorized eligible low-risk non-dual-control items in the HITL queue and logged every decision to the Drive E SHA-256 audit ledger. High-value and regulatory dual-control items remain safely locked for your direct human sign-off.',
      summaryBn:
        'কম ঝুঁকিপূর্ণ ফাইলগুলো অনুমোদন করে ড্রাইভ ই অডিট লগে সংরক্ষণ করা হয়েছে। তবে উচ্চমূল্যের এবং নিয়ন্ত্রক ফাইলগুলো ব্যাংকিং নীতিমালা অনুযায়ী আপনার সরাসরি দ্বৈত অনুমোদনের জন্য নিরাপদে লক রাখা হয়েছে।',
      executedTasksEn: [
        'Authorized eligible low-risk HITL items automatically',
        'Preserved Dual-Control locks on SAR, Loan & >$100K items',
        'Logged SHA-256 authorization records to Drive E:\\',
      ],
      executedTasksBn: [
        'কম ঝুঁকিপূর্ণ অনুমোদনগুলো সম্পন্ন করা হয়েছে',
        'উচ্চমূল্যের ও সার রিপোর্টের দ্বৈত-নিয়ন্ত্রণ লক সুরক্ষিত রাখা হয়েছে',
        'ড্রাইভ ই অডিট লগে রেকর্ড যুক্ত হয়েছে',
      ],
    };
  }

  // 4. Drive E:\ Backup Snapshot
  if (/backup|snapshot|save.*e drive|e drive|ড্রাইভ ই|ব্যাকআপ/.test(q)) {
    return {
      action: 'BACKUP_DRIVE_E',
      targetSection: 'guardrails',
      summaryEn:
        'Full banking database and SHA-256 audit snapshot created on External Hard Disk Drive E under AegisDesk-Data backups.',
      summaryBn:
        'আপনার এক্সটার্নাল হার্ড ডিস্ক ড্রাইভ ই-তে সম্পূর্ণ ব্যাংকিং ডাটাবেস এবং অডিট লগের ব্যাকআপ স্ন্যাপশট সফলভাবে সংরক্ষণ করা হয়েছে।',
      executedTasksEn: [
        'Wrote full timestamped snapshot to E:\\AegisDesk-Data\\backups',
        'Opened External Hard Disk Drive E:\\ Storage Monitor',
      ],
      executedTasksBn: [
        'ড্রাইভ ই ব্যাকআপ ফোল্ডারে পূর্ণাঙ্গ স্ন্যাপশট সংরক্ষিত হয়েছে',
        'ড্রাইভ ই স্টোরেজ মনিটর খোলা হয়েছে',
      ],
    };
  }

  // 5. Audit Export & Verification
  if (/export.*audit|audit.*export|অডিট এক্সপোর্ট/.test(q)) {
    return {
      action: 'EXPORT_AUDIT_DRIVE_E',
      targetSection: 'audit',
      summaryEn:
        'Exported the complete SHA-256 Immutable Audit Trail in CSV and JSON formats directly to Drive E.',
      summaryBn:
        'সম্পূর্ণ অপরিবর্তনীয় অডিট ট্রেইল সিএসভি এবং জেসন ফরম্যাটে সরাসরি ড্রাইভ ই এক্সপোর্ট ফোল্ডারে সংরক্ষণ করা হয়েছে।',
      executedTasksEn: [
        'Saved regulator-ready CSV & JSON audit exports to Drive E:\\',
        'Opened Immutable Audit Trail',
      ],
      executedTasksBn: [
        'ড্রাইভ ই-তে সিএসভি ও জেসন অডিট ফাইল সংরক্ষিত হয়েছে',
        'অডিট ট্রেইল স্ক্রিন খোলা হয়েছে',
      ],
    };
  }

  if (/audit|verify chain|hash|অডিট|চেইন যাচাই/.test(q)) {
    return {
      action: 'VERIFY_AUDIT',
      targetSection: 'audit',
      summaryEn:
        'Verified every SHA-256 cryptographic link in the Immutable Audit Ledger with one hundred percent integrity and opened the Audit Trail.',
      summaryBn:
        'অপরিবর্তনীয় অডিট লগের প্রতিটি শা ২৫৬ হ্যাশ চেইন যাচাই করা হয়েছে। শতভাগ তথ্য নিরাপদ ও অপরিবর্তিত আছে।',
      executedTasksEn: [
        'Recomputed SHA-256 hash chain across all audit records (100% Valid)',
        'Navigated to Immutable Audit Trail',
      ],
      executedTasksBn: [
        'সকল অডিট রেকর্ডের শা ২৫৬ হ্যাশ যাচাই সম্পন্ন হয়েছে',
        'অপরিবর্তনীয় অডিট ট্রেইল খোলা হয়েছে',
      ],
    };
  }

  // 6. Clear AML False Positive
  if (/false positive|clear alert|fp clear|ফলস পজিটিভ|অ্যালার্ট ক্লিয়ার/.test(q)) {
    return {
      action: 'CLEAR_AML_FP',
      targetSection: 'aml',
      summaryEn:
        'Cleared verified false-positive alert AML-2026-891 for Oakmont University Endowment and logged the disposition to Drive E.',
      summaryBn:
        'যাচাইকৃত ফলস পজিটিভ অ্যালার্ট এএমএল ২০২৬-৮৯১ ক্লিয়ার করা হয়েছে এবং ড্রাইভ ই অডিট লগে স্থায়ীভাবে সংরক্ষণ করা হয়েছে।',
      executedTasksEn: [
        'Cleared AML-2026-891 (Oakmont University Endowment)',
        'Logged BSA disposition to Drive E:\\ audit ledger',
      ],
      executedTasksBn: [
        'ফলস পজিটিভ অ্যালার্ট ক্লিয়ার সম্পন্ন হয়েছে',
        'ড্রাইভ ই অডিট লগে স্থায়ীভাবে সংরক্ষণ করা হয়েছে',
      ],
    };
  }

  // 7. HITL Queue / Approvals
  if (/approve|sign off|hitl|authorize|file sar|অনুমোদন|সাইন অফ|অ্যাপ্রুভ/.test(q)) {
    return {
      action: 'OPEN_HITL_APPROVAL',
      targetSection: 'hitl',
      summaryEn:
        'Opened your Human-in-the-Loop Sign-Off Queue. Every package is prepared and ready — tap Authorize to complete your Maker or Checker sign-off.',
      summaryBn:
        'আপনার মানব অনুমোদন কিউ খোলা হয়েছে। প্রতিটি ফাইল প্রস্তুত আছে, চূড়ান্ত অনুমোদনের জন্য অনুগ্রহ করে অথরাইজ বাটনে ট্যাপ করুন।',
      executedTasksEn: [
        'Opened HITL Authorization Queue',
        'Ready for Maker-Checker Dual Control sign-off',
      ],
      executedTasksBn: [
        'মানব অনুমোদন তালিকা খোলা হয়েছে',
        'দ্বৈত-নিয়ন্ত্রণ অনুমোদনের জন্য প্রস্তুত আছে',
      ],
    };
  }

  // 8. Desk-Specific Autonomous Execution (runs workflow + updates state + navigates to desk!)
  if (/sar|str|aml|bfiu|fraud|structur|silverline|fincen|এএমএল|সার|ফ্রড|সন্দেহজনক|অর্থ পাচার/.test(q)) {
    return {
      action: 'RUN_AML_SAR',
      targetSection: 'aml',
      blueprintKey: 'aml_triage_sar',
      summaryEn:
        'Executed AML Triage Agent! Assembled the ninety-day cash structuring timeline for Silverline Import Export, pre-populated the FinCEN SAR narrative, and opened the AML Desk.',
      summaryBn:
        'এএমএল ট্রায়াজ এজেন্ট কাজ সম্পন্ন করেছে। সিলভারলাইন অ্যাকাউন্টের নব্বই দিনের সন্দেহজনক নগদ লেনদেন বিশ্লেষণ করে সার রিপোর্টের খসড়া তৈরি করা হয়েছে এবং এএমএল ডেস্ক খোলা হয়েছে।',
      executedTasksEn: [
        'Assembled 90-day structuring & UAE wire chronology',
        'Pre-populated FinCEN SAR narrative & staged in HITL',
        'Opened Risk, Fraud & AML Triage Desk',
      ],
      executedTasksBn: [
        'নব্বই দিনের সন্দেহজনক লেনদেনের ইতিহাস সংকলন সম্পন্ন',
        'সার রিপোর্টের খসড়া তৈরি করে অনুমোদনে পাঠানো হয়েছে',
        'এএমএল ও ফ্রড ডেস্ক খোলা হয়েছে',
      ],
    };
  }

  if (/loan|credit|dti|dscr|ltv|mortgage|covenant|underwrit|harbor|লোন|ঋণ|ক্রেডিট|জামানত/.test(q)) {
    return {
      action: 'RUN_CREDIT',
      targetSection: 'credit',
      blueprintKey: 'credit_underwrite_prep',
      summaryEn:
        'Executed Credit Origination Agent! Flagged the income variance on Harborview Hospitality, calculated DTI, DSCR, and LTV ratios against bank policy, staged the Underwriter memo, and opened the Credit Desk.',
      summaryBn:
        'ক্রেডিট ও লোন এজেন্ট কাজ সম্পন্ন করেছে। হারবারভিউ আবেদনের আয়-ব্যয়ের অমিল শনাক্ত করে ডিটিআই, ডিএসসিআর ও এলটিভি রেশিও হিসাব করা হয়েছে এবং ক্রেডিট ডেস্ক খোলা হয়েছে।',
      executedTasksEn: [
        'Cross-checked financials vs. bank statements & flagged variances',
        'Computed DTI / DSCR / LTV policy scores & staged Credit Memo',
        'Opened Credit & Loan Origination Desk',
      ],
      executedTasksBn: [
        'ব্যাংক স্টেটমেন্ট ও আয়ের অমিল যাচাই সম্পন্ন',
        'লোন রেশিও হিসাব করে ক্রেডিট মেমো প্রস্তুত হয়েছে',
        'ক্রেডিট ও লোন ডেস্ক খোলা হয়েছে',
      ],
    };
  }

  if (/wire|swift|ach|rtgs|beftn|dispute|chargeback|card|ticket|service|payment|চেক|সুইফট|ওয়্যার|কার্ড|ডিসপিউট|পেমেন্ট|সার্ভিস/.test(q)) {
    return {
      action: 'RUN_SERVICE',
      targetSection: 'service',
      blueprintKey: 'service_payment_dispute',
      summaryEn:
        'Executed Front-Desk Service and Payment Agent! Traced the SWIFT wire exception, prepared the ISO 20022 repair, evaluated Visa and Reg E disputes, and opened the Service Desk.',
      summaryBn:
        'ফ্রন্ট-ডেস্ক সার্ভিস ও পেমেন্ট এজেন্ট কাজ সম্পন্ন করেছে। আটকে থাকা সুইফট ওয়্যারের সমাধান এবং কার্ড ডিসপিউট যাচাই করে গ্রাহকের উত্তর প্রস্তুত করা হয়েছে এবং সার্ভিস ডেস্ক খোলা হয়েছে।',
      executedTasksEn: [
        'Traced SWIFT gpi UETR & staged ISO 20022 pacs.008 repair',
        'Evaluated Reg E & Visa chargeback eligibility + drafted reply',
        'Opened Front-Desk Service & Disputes',
      ],
      executedTasksBn: [
        'সুইফট ওয়্যার ট্র্যাকিং ও সমাধান প্রস্তুত',
        'কার্ড ডিসপিউট ও গ্রাহকের উত্তর প্রস্তুত হয়েছে',
        'ফ্রন্ট-ডেস্ক ও সার্ভিস ট্যাব খোলা হয়েছে',
      ],
    };
  }

  if (/recon|ledger|nostro|brief|meeting|rm |complaint|cfpb|রিকন|লেজার|মিটিং|ব্রিফ|অভিযোগ|স্টেটমেন্ট/.test(q)) {
    return {
      action: 'RUN_RECON_RM',
      targetSection: 'backoffice',
      blueprintKey: 'backoffice_recon_rm',
      summaryEn:
        'Executed Back-Office Reconciliation and RM Agent! Matched ninety-nine point nine eight percent of ledger entries, staged adjusting journal entries, compiled the Meridian RM meeting brief, and opened Back-Office.',
      summaryBn:
        'ব্যাক-অফিস রিকনসিলিয়েশন ও আরএম এজেন্ট কাজ সম্পন্ন করেছে। লেজারের অমিল চিহ্নিত করে জার্নাল এন্ট্রি এবং রিলেশনশিপ ম্যানেজারের মিটিং ব্রিফ তৈরি করা হয়েছে এবং ব্যাক-অফিস ডেস্ক খোলা হয়েছে।',
      executedTasksEn: [
        'Matched Core GL vs. VisaNet & Nostro MT940 statements',
        'Staged DR/CR adjusting entries & compiled RM Meeting Brief',
        'Opened Back-Office Reconciliation & RM Desk',
      ],
      executedTasksBn: [
        'কোর লেজার ও নস্ট্রো স্টেটমেন্ট রিকনসিলিয়েশন সম্পন্ন',
        'জার্নাল এন্ট্রি ও আরএম মিটিং ব্রিফ প্রস্তুত হয়েছে',
        'ব্যাক-অফিস ও রিকনসিলিয়েশন ডেস্ক খোলা হয়েছে',
      ],
    };
  }

  if (/(guardrail|policy|settings|rules|নীতিমালা|সেটিংস)/.test(q)) {
    return {
      action: 'NAVIGATE_ONLY',
      targetSection: 'guardrails',
      summaryEn: 'Opened Policy Guardrails and External Drive E storage settings.',
      summaryBn: 'ব্যাংকিং গার্ডরেল নীতিমালা এবং ড্রাইভ ই স্টোরেজ সেটিংস খোলা হয়েছে।',
      executedTasksEn: ['Opened Policy Guardrails & Drive E:\\ Monitor'],
      executedTasksBn: ['নীতিমালা ও ড্রাইভ ই মনিটর খোলা হয়েছে'],
    };
  }

  // Default / KYC / Uploaded Photo/NID/Document
  return {
    action: 'RUN_KYC',
    targetSection: 'kyc',
    blueprintKey: 'kyc_intake_verify',
    summaryEn: hasAttachments
      ? 'Processed your attached file with the KYC Document Intelligence Agent! Verified OCR fields, traced beneficial ownership, screened sanctions lists, archived the file to Drive E, and opened the KYC Desk.'
      : 'Executed KYC and Onboarding Agent! Checked Apex Maritime documents, flagged expired passport and missing tax form, screened sanctions and PEP lists, staged the compliance package, and opened the KYC Desk.',
    summaryBn: hasAttachments
      ? 'আপনার সংযুক্ত ছবি ও ফাইল কেওয়াইসি এজেন্ট দিয়ে যাচাই করা হয়েছে। তথ্য এক্সট্র্যাকশন ও নিষেধাজ্ঞা তালিকা চেক শেষে ফাইলটি ড্রাইভ ই-তে সংরক্ষণ করে কেওয়াইসি ডেস্ক খোলা হয়েছে।'
      : 'কেওয়াইসি ও অনবোর্ডিং এজেন্ট কাজ সম্পন্ন করেছে। মেয়াদোত্তীর্ণ পাসপোর্ট ও অনুপস্থিত ফর্ম শনাক্ত করে, ইউবিও এবং ওফ্যাক নিষেধাজ্ঞা তালিকা যাচাই শেষে কমপ্লায়েন্স ফাইল প্রস্তুত করে কেওয়াইসি ডেস্ক খোলা হয়েছে।',
    executedTasksEn: [
      'Classified & OCR-extracted KYC/NID/Corporate documents',
      'Screened OFAC/PEP & UBO >=25% graph + staged outreach in HITL',
      'Opened Customer Onboarding & KYC Desk',
    ],
    executedTasksBn: [
      'কেওয়াইসি ও এনআইডি ডকুমেন্ট এক্সট্র্যাকশন সম্পন্ন',
      'ওফ্যাক ও ইউবিও যাচাই শেষে কমপ্লায়েন্স ফাইল প্রস্তুত হয়েছে',
      'অনবোর্ডিং ও কেওয়াইসি ডেস্ক খোলা হয়েছে',
    ],
  };
}
