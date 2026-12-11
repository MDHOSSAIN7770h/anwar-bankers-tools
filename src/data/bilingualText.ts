export type UiLanguage = 'en' | 'bn';

export interface BilingualStrings {
  appSubtitle: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  multimodalTitle: string;
  inputPlaceholder: string;
  launchWorkflow: string;
  voiceListening: string;
  voiceReady: string;
  aiSpeaking: string;
  stopVoice: string;
  autoSpeak: string;
  maleVoice: string;
  femaleVoice: string;
  uploadPicture: string;
  openCamera: string;
  uploadAnyFile: string;
  recordAudio: string;
  navDesksGroup: string;
  navGovGroup: string;
  navLabels: {
    overview: string;
    kyc: string;
    credit: string;
    service: string;
    aml: string;
    backoffice: string;
    hitl: string;
    audit: string;
    guardrails: string;
  };
  driveSynced: string;
  driveOffline: string;
  hitlSignOffs: string;
  fiveDesksHeading: string;
  tapAnyDesk: string;
}

export const UI_TEXT: Record<UiLanguage, BilingualStrings> = {
  en: {
    appSubtitle: 'BANK AI AGENT',
    heroBadge: 'ANWAR AI — BANK AI AGENT • Multimodal Bilingual Banking AI (EN / বাংলা)',
    heroTitle: 'Speak, Snap, Upload or Type — Autonomous Banking with Full Control.',
    heroSubtitle:
      'Pro-level multi-step agents process voice commands, ID/cheque photos, PDFs, spreadsheets, and audio across all 5 banking desks — talking back in Bangla & English (Male/Female voices) while storing every record to Drive E:\\.',
    multimodalTitle: 'Pro Multimodal AI Input & Voice Command Hub',
    inputPlaceholder:
      'Type in English or বাংলা, click Mic to speak, or attach Picture / Camera / PDF / CSV / Audio...',
    launchWorkflow: 'Execute Pro Agent',
    voiceListening: 'Listening... Speak in English or বাংলা',
    voiceReady: 'Voice Input',
    aiSpeaking: 'AI Speaking...',
    stopVoice: 'Stop Voice',
    autoSpeak: 'Auto-Speak',
    maleVoice: 'Male',
    femaleVoice: 'Female',
    uploadPicture: 'Picture / ID',
    openCamera: 'Live Camera',
    uploadAnyFile: 'PDF / CSV / Any File',
    recordAudio: 'Voice Note',
    navDesksGroup: 'Banking Desk Workflows',
    navGovGroup: 'Core Regulatory Guardrails',
    navLabels: {
      overview: 'Command Desk',
      kyc: '1. Onboarding & KYC',
      credit: '2. Credit & Loans',
      service: '3. Service & Disputes',
      aml: '4. Risk, Fraud & AML',
      backoffice: '5. Recon & RM Prep',
      hitl: 'HITL Sign-Off Queue',
      audit: 'Immutable Audit Trail',
      guardrails: 'Policy & Drive E:\\',
    },
    driveSynced: 'Drive E:\\ Synced',
    driveOffline: 'Drive E:\\ Offline',
    hitlSignOffs: 'HITL Sign-Offs',
    fiveDesksHeading: 'Five Automated Banking Desk Operations',
    tapAnyDesk: 'Tap any desk to inspect or run agents',
  },
  bn: {
    appSubtitle: 'ব্যাংক এআই এজেন্ট • BANK AI AGENT',
    heroBadge: 'ANWAR AI — ব্যাংক এআই এজেন্ট • বাংলা ও ইংরেজি মাল্টিমোডাল ব্যাংকিং এআই',
    heroTitle: 'কথা বলুন, ছবি তুলুন বা ফাইল দিন — সম্পূর্ণ নিরাপদ স্বয়ংক্রিয় ব্যাংকিং।',
    heroSubtitle:
      'ভয়েস কমান্ড, এনআইডি/পাসপোর্ট/চেকের ছবি, পিডিএফ, এক্সেল ও অডিও ইনপুট দিয়ে ৫টি ব্যাংকিং ডেস্ক স্বয়ংক্রিয়ভাবে পরিচালনা করুন। এআই বাংলা ও ইংরেজিতে (পুরুষ ও নারী কণ্ঠে) উত্তর দেবে এবং সকল তথ্য ড্রাইভ E:\\ হার্ড ডিস্কে সংরক্ষণ করবে।',
    multimodalTitle: 'প্রো মাল্টিমোডাল এআই ইনপুট ও ভয়েস কমান্ড হাব',
    inputPlaceholder:
      'বাংলা বা ইংরেজিতে লিখুন, মাইকে কথা বলুন, অথবা ছবি / ক্যামেরা / পিডিএফ / ফাইল যুক্ত করুন...',
    launchWorkflow: 'এআই এজেন্ট চালান',
    voiceListening: 'শুনছি... বাংলা বা ইংরেজিতে বলুন',
    voiceReady: 'ভয়েস ইনপুট',
    aiSpeaking: 'এআই কথা বলছে...',
    stopVoice: 'কণ্ঠ থামান',
    autoSpeak: 'অটো ভয়েস',
    maleVoice: 'পুরুষ কণ্ঠ',
    femaleVoice: 'নারী কণ্ঠ',
    uploadPicture: 'ছবি / এনআইডি',
    openCamera: 'লাইভ ক্যামেরা',
    uploadAnyFile: 'পিডিএফ / ফাইল',
    recordAudio: 'ভয়েস নোট',
    navDesksGroup: '৫টি ব্যাংকিং ডেস্ক ওয়ার্কফ্লো',
    navGovGroup: 'নিয়ন্ত্রক গার্ডরেল ও নিরাপত্তা',
    navLabels: {
      overview: 'কমান্ড ডেস্ক',
      kyc: '১. অনবোর্ডিং ও কেওয়াইসি',
      credit: '২. ক্রেডিট ও লোন',
      service: '৩. সার্ভিস ও ডিসপিউট',
      aml: '৪. রিস্ক, ফ্রড ও এএমএল',
      backoffice: '৫. রিকনসিলিয়েশন ও আরএম',
      hitl: 'মানব অনুমোদন (HITL)',
      audit: 'অপরিবর্তনীয় অডিট লগ',
      guardrails: 'নীতিমালা ও ড্রাইভ E:\\',
    },
    driveSynced: 'ড্রাইভ E:\\ সংযুক্ত',
    driveOffline: 'ড্রাইভ E:\\ বিচ্ছিন্ন',
    hitlSignOffs: 'অনুমোদন বাকি',
    fiveDesksHeading: 'পাঁচটি স্বয়ংক্রিয় ব্যাংকিং ডেস্ক কার্যক্রম',
    tapAnyDesk: 'যেকোনো ডেস্ক খুলুন বা এআই এজেন্ট চালান',
  },
};
