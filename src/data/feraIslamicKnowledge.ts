export interface KnowledgeModuleCard {
  id: string;
  domain: 'FERA' | 'ISLAMIC' | 'BB_CIRCULAR';
  titleEn: string;
  titleBn: string;
  highlights: string[];
  samplePromptEn: string;
  samplePromptBn: string;
}

export const TRAINED_KNOWLEDGE_MODULES: KnowledgeModuleCard[] = [
  {
    id: 'fera-1947',
    domain: 'FERA',
    titleEn: 'FERA 1947 & GFET Foreign Exchange Law',
    titleBn: 'ফেরা ১৯৪৭ ও বৈদেশিক মুদ্রা বিনিময় নীতিমালা (GFET)',
    highlights: [
      'Sec 3, 4, 5, 8, 12, 18A/18B & 23 AD Bank Compliance',
      'EXP Form & Mandatory 120-Day Export Repatriation',
      'IMP Form, LCAF & 120-Day Customs Bill of Entry Matching',
      '$12,000 Annual Travel Quota, Student/Medical File, RFCD/NITA & TBML Checks',
    ],
    samplePromptEn: 'Explain FERA 1947 Section 12 export proceeds repatriation rules, overdue EXP handling, and Bill of Entry 120-day compliance checklist for an AD branch.',
    samplePromptBn: 'ফেরা ১৯৪৭ ধারা ১২ অনুযায়ী রপ্তানি আয় ১২০ দিনের মধ্যে প্রত্যাবাসন, বকেয়া ইএক্সপি ও বিল অব এন্ট্রি ম্যাচিংয়ের নিয়ম ব্যাখ্যা করো।',
  },
  {
    id: 'islamic-banking',
    domain: 'ISLAMIC',
    titleEn: 'Islamic Banking & Shariah Governance (IBRPD / AAOIFI)',
    titleBn: 'ইসলামী ব্যাংকিং ও শরিয়াহ গভর্ন্যান্স (IBRPD / AAOIFI)',
    highlights: [
      'Deposit Modes: Al-Wadiah (Current) & Mudarabah (PSR / Weightage / PER / IRR)',
      'Investment Modes: Bai-Murabaha, Bai-Muajjal, HPSM, Ijarah, Salam, Istisna’a, Musharakah',
      'Strict Shariah Rule: Late Payment Compensation goes to Charity Fund (Not P&L)',
      'BB Prudential Ratios: 5.5% SLR, 4% CRR, 92% ID Ratio, BGISB & Sukuk',
    ],
    samplePromptEn: 'Compare Bai-Murabaha vs HPSM financing under Bangladesh Bank IBRPD Shariah rules, including constructive possession, late-payment charity fund treatment, and 92% ID ratio.',
    samplePromptBn: 'বাংলাদেশ ব্যাংক শরিয়াহ নীতিমালা অনুযায়ী বাই-মুরাবাহা ও এইচপিএসএম (HPSM) বিনিয়োগের পার্থক্য এবং বিলম্ব ক্ষতিপূরণ চ্যারিটি ফান্ডের নিয়ম ব্যাখ্যা করো।',
  },
];

export interface LiveBbCircular {
  id: string;
  date: string;
  department: string;
  domainTag: 'FERA / FX' | 'Islamic Banking' | 'BRPD' | 'SME / Agri' | 'BFIU / AML' | 'General BB';
  title: string;
  englishPdfUrl?: string;
  banglaPdfUrl?: string;
}
