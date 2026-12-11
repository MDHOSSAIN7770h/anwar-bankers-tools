import { VoiceDialect } from './voiceEngine';

export type PsychMood =
  | 'stressed_urgent'
  | 'late_night_tired'
  | 'analytical_focused'
  | 'formal_executive'
  | 'warm_empathetic'
  | 'confident_positive'
  | 'calm_balanced';

export interface UserPsychProfile {
  mood: PsychMood;
  labelEn: string;
  labelBn: string;
  toneDirective: string;
  salutationEn: string;
  salutationBnBd: string;
  salutationBnIn: string;
  empathyTipEn: string;
  empathyTipBn: string;
  recommendedVoiceRate: number;
  confidencePct: number;
  badgeClass: string;
}

function getTimeContext(now = new Date()): {
  period: 'late_night' | 'morning' | 'afternoon' | 'evening';
  enGreet: string;
  bnBdGreet: string;
  bnInGreet: string;
} {
  const hr = now.getHours();
  if (hr >= 0 && hr < 5) {
    return {
      period: 'late_night',
      enGreet: 'Working late tonight',
      bnBdGreet: 'আসসালামু আলাইকুম, এত রাতেও নিরলস কাজ করছেন',
      bnInGreet: 'নমস্কার, এত রাতেও নিরলস পরিশ্রম করছেন',
    };
  }
  if (hr >= 5 && hr < 12) {
    return {
      period: 'morning',
      enGreet: 'Good morning',
      bnBdGreet: 'আসসালামু আলাইকুম ও শুভ সকাল',
      bnInGreet: 'নমস্কার ও সুপ্রভাত',
    };
  }
  if (hr >= 12 && hr < 17) {
    return {
      period: 'afternoon',
      enGreet: 'Good afternoon',
      bnBdGreet: 'আসসালামু আলাইকুম ও শুভ দুপুর',
      bnInGreet: 'নমস্কার ও শুভ অপরাহ্ণ',
    };
  }
  return {
    period: 'evening',
    enGreet: 'Good evening',
    bnBdGreet: 'আসসালামু আলাইকুম ও শুভ সন্ধ্যা',
    bnInGreet: 'নমস্কার ও শুভ সন্ধ্যা',
  };
}

/**
 * Analyzes linguistic cues (English, Bangla, Banglish), punctuation intensity,
 * task urgency, and time-of-day rhythm to infer the user's psychological state
 * and craft an emotionally intelligent, culturally respectful banking salutation.
 */
export function analyzeUserPsychology(
  textInput: string,
  officerName = 'Sir',
  now = new Date()
): UserPsychProfile {
  const raw = String(textInput || '').trim();
  const q = raw.toLowerCase();
  const timeCtx = getTimeContext(now);
  const firstName = officerName.split(' ')[0] || 'Sir';

  const hasUrgentCues =
    /urgent|asap|immediately|fast|hurry|quick|emergency|problem|issue|stuck|angry|complaint|fraud|overdue|alert|tension|stress|panic|help|জলদি|তাড়াতাড়ি|জরুরি|সমস্যা|ঝামেলা|টেনশন|ভুল|অভিযোগ|ফ্রড/.test(
      q
    ) ||
    /!{2,}/.test(raw) ||
    (raw.length > 10 && raw === raw.toUpperCase() && /[A-Z]{6,}/.test(raw));

  const hasTiredCues =
    /tired|exhausted|sleepy|long day|overwhelmed|too much|heavy|busy|ক্লান্ত|ঘুম|খুব ব্যস্ত|অনেক চাপ|মাথা ব্যথা/.test(
      q
    ) || (timeCtx.period === 'late_night' && raw.length === 0);

  const hasPositiveCues =
    /thank|thanks|awesome|great|excellent|perfect|good job|nice|happy|approved|congrat|alhamdulillah|dhonnobad|bhalo|darun|ধন্যবাদ|দারুণ|চমৎকার|ভালো|আলহামদুলিল্লাহ|সুন্দর|অভিনন্দন/.test(
      q
    );

  const hasAnalyticalCues =
    /calculate|dti|dscr|ltv|excel|csv|audit|reconcil|verify|hash|formula|emi|ratio|check|compare|data|হিসাব|এক্সেল|অডিট|যাচাই|তুলনা|ফর্মুলা|ইএমআই/.test(
      q
    );

  const hasFormalCues =
    /application|office note|circular|director|manager|head office|board|sanction|memo|approval|committee|আবেদন|অফিস নোট|সার্কুলার|ম্যানেজার|হেড অফিস|অনুমোদন|স্যার/.test(
      q
    );

  const hasWarmClientCues =
    /whatsapp|greeting|eid|festival|client|welcome|birthday|polite|friendly|relationship|meeting brief|হোয়াটসঅ্যাপ|শুভেচ্ছা|গ্রাহক|মিটিং|ব্রিফ|স্বাগতম/.test(
      q
    );

  // 1. Stressed / Urgent — Calm, Steady, Reassuring Salutation
  if (hasUrgentCues) {
    return {
      mood: 'stressed_urgent',
      labelEn: 'High Urgency Detected • Calm & Reassuring Mode',
      labelBn: 'জরুরি চাপ শনাক্ত • শান্ত ও সহায়ক মোড',
      toneDirective:
        'User appears under time pressure or urgency. Open with a calm, reassuring, steady executive salutation that reduces stress, then deliver clear immediate action.',
      salutationEn: `Stay completely at ease, ${firstName} — I've prioritized this immediately and handled the heavy lifting for you.`,
      salutationBnBd: `আসসালামু আলাইকুম, একদম চিন্তা করবেন না — আমি সর্বোচ্চ গুরুত্ব দিয়ে এখনই আপনার কাজটি শান্তভাবে গুছিয়ে সমাধান করে দিচ্ছি।`,
      salutationBnIn: `নমস্কার, একদম দুশ্চিন্তা করবেন না — আমি সর্বোচ্চ গুরুত্ব দিয়ে এখনই আপনার কাজটি নির্ভুলভাবে সমাধান করে দিচ্ছি।`,
      empathyTipEn: 'Calming cadence active — fast, structured resolution.',
      empathyTipBn: 'মানসিক চাপ কমাতে দ্রুত ও গোছানো সমাধান প্রস্তুত।',
      recommendedVoiceRate: 0.96,
      confidencePct: 93,
      badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    };
  }

  // 2. Late-Night / Tired — Warm, Caring, Burden-Lifting Salutation
  if (hasTiredCues || (timeCtx.period === 'late_night' && !hasAnalyticalCues)) {
    return {
      mood: 'late_night_tired',
      labelEn: 'Late-Night / Fatigue Care • Supportive Mode',
      labelBn: 'গভীর রাত ও ক্লান্তি শনাক্ত • যত্নশীল মোড',
      toneDirective:
        'User is working late or expressing fatigue. Open with a warm, deeply empathetic salutation appreciating their dedication and offering effortless clarity.',
      salutationEn: `${timeCtx.enGreet}, ${firstName} — you've been working tirelessly. Let me take this completely off your shoulders.`,
      salutationBnBd: `${timeCtx.bnBdGreet} — আপনার অক্লান্ত পরিশ্রমের প্রতি গভীর শ্রদ্ধা। ভারী কাজটি আমাকে দিন, আপনি নিশ্চিন্তে শুধু দেখে অনুমোদন করুন।`,
      salutationBnIn: `${timeCtx.bnInGreet} — আপনার নিরলস পরিশ্রমের প্রতি আন্তরিক শ্রদ্ধা। সব জটিল কাজ আমি গুছিয়ে দিচ্ছি, আপনি নিশ্চিন্ত থাকুন।`,
      empathyTipEn: 'Gentle, low-friction executive summary to save your energy.',
      empathyTipBn: 'আপনার শ্রম বাঁচাতে সহজ ও প্রস্তুত আউটপুট দেওয়া হয়েছে।',
      recommendedVoiceRate: 0.93,
      confidencePct: 91,
      badgeClass: 'bg-violet-50 text-violet-800 border-violet-200',
    };
  }

  // 3. Confident / Positive — Energizing, Encouraging Partner Salutation
  if (hasPositiveCues) {
    return {
      mood: 'confident_positive',
      labelEn: 'Positive Momentum • Energized Partner Mode',
      labelBn: 'ইতিবাচক মানসিকতা • উৎসাহী সহযোগী মোড',
      toneDirective:
        'User is in an upbeat, satisfied, or appreciative mindset. Open with a warm, energizing, congratulatory salutation matching their positive flow.',
      salutationEn: `Wonderful energy today, ${firstName}! Let's keep this great momentum going with your next task.`,
      salutationBnBd: `আসসালামু আলাইকুম! আপনার ইতিবাচক মনোভাব দারুণ অনুপ্রেরণাদায়ক — চলুন পরের কাজটি আরও সুন্দর ও নিখুঁতভাবে সম্পন্ন করি।`,
      salutationBnIn: `নমস্কার! আপনার চমৎকার ইতিবাচক গতি সত্যিই প্রশংসনীয় — চলুন পরবর্তী কাজটি আরও নিখুঁতভাবে শেষ করি।`,
      empathyTipEn: 'Upbeat executive rhythm matched to your positive flow.',
      empathyTipBn: 'আপনার ইতিবাচক গতির সাথে তাল মিলিয়ে প্রস্তুত।',
      recommendedVoiceRate: 1.03,
      confidencePct: 94,
      badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    };
  }

  // 4. Analytical / Deep Focus — Crisp, Precision-First Salutation
  if (hasAnalyticalCues) {
    return {
      mood: 'analytical_focused',
      labelEn: 'Deep Analytical Focus • Precision Mode',
      labelBn: 'গভীর বিশ্লেষণ মোড • নির্ভুল ও সুস্পষ্ট',
      toneDirective:
        'User is in deep analytical/numerical focus. Use a crisp, respectful, zero-fluff executive salutation and lead immediately with verified numbers and facts.',
      salutationEn: `${timeCtx.enGreet}, ${firstName} — Precision Analysis Mode active. Here are your verified figures and findings.`,
      salutationBnBd: `${timeCtx.bnBdGreet} — নির্ভুল বিশ্লেষণ মোড সক্রিয়। আপনার জন্য যাচাইকৃত হিসাব ও তথ্য সরাসরি উপস্থাপন করা হলো।`,
      salutationBnIn: `${timeCtx.bnInGreet} — নির্ভুল বিশ্লেষণ মোড সক্রিয়। আপনার জন্য যাচাইকৃত তথ্য ও হিসাব সরাসরি তুলে ধরা হলো।`,
      empathyTipEn: 'Zero-fluff numerical precision aligned with your focus.',
      empathyTipBn: 'সরাসরি নির্ভুল সংখ্যা ও বিশ্লেষণ উপস্থাপন করা হয়েছে।',
      recommendedVoiceRate: 1.0,
      confidencePct: 92,
      badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
    };
  }

  // 5. Formal / Executive Document Mindset — Dignified Institutional Salutation
  if (hasFormalCues) {
    return {
      mood: 'formal_executive',
      labelEn: 'Formal Executive Mindset • Dignified Protocol',
      labelBn: 'আনুষ্ঠানিক ও নির্বাহী মানসিকতা • মর্যাদাপূর্ণ ভাষা',
      toneDirective:
        'User is preparing formal institutional correspondence. Open with a dignified, courteous senior-banking salutation observing full corporate protocol.',
      salutationEn: `${timeCtx.enGreet}, Respected ${firstName} — prepared with full institutional protocol and board-ready precision.`,
      salutationBnBd: `${timeCtx.bnBdGreet}, শ্রদ্ধেয় কর্মকর্তা — সর্বোচ্চ ব্যাংকিং শালীনতা ও আনুষ্ঠানিক রীতি অনুসরণ করে আপনার নথিটি প্রস্তুত করা হলো।`,
      salutationBnIn: `${timeCtx.bnInGreet}, মাননীয় আধিকারিক — সর্বোচ্চ ব্যাংকিং শালীনতা ও প্রাতিষ্ঠানিক রীতি মেনে আপনার নথিটি প্রস্তুত করা হলো।`,
      empathyTipEn: 'Formal protocol & respectful executive phrasing applied.',
      empathyTipBn: 'আনুষ্ঠানিক ব্যাংকিং শালীনতা ও মর্যাদাপূর্ণ সম্ভাষণ যুক্ত।',
      recommendedVoiceRate: 0.98,
      confidencePct: 92,
      badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
    };
  }

  // 6. Warm Relationship / Client Care — Friendly & Trust-Building Salutation
  if (hasWarmClientCues) {
    return {
      mood: 'warm_empathetic',
      labelEn: 'Relationship & Empathy Focus • Warm Tone',
      labelBn: 'সুসম্পর্ক ও আন্তরিকতা মোড • উষ্ণ সম্ভাষণ',
      toneDirective:
        'User is engaging clients or building relationships. Open with a warm, gracious, trust-building salutation that radiates hospitality and care.',
      salutationEn: `Warm ${timeCtx.enGreet.toLowerCase()}, ${firstName} — crafted with genuine warmth to strengthen client trust.`,
      salutationBnBd: `${timeCtx.bnBdGreet} ও আন্তরিক শুভেচ্ছা — গ্রাহকের সাথে দীর্ঘমেয়াদী আস্থা ও সুসম্পর্ক গড়তে উষ্ণ ভাষায় তৈরি করা হলো।`,
      salutationBnIn: `${timeCtx.bnInGreet} ও আন্তরিক প্রীতি — গ্রাহকের সাথে সুসম্পর্ক ও আস্থা দৃঢ় করতে উষ্ণ ও মার্জিত ভাষায় সাজানো হলো।`,
      empathyTipEn: 'Warm relational tone tuned for client goodwill.',
      empathyTipBn: 'গ্রাহকের মন জয় করতে আন্তরিক ও মার্জিত ভাষা।',
      recommendedVoiceRate: 1.0,
      confidencePct: 91,
      badgeClass: 'bg-pink-50 text-pink-800 border-pink-200',
    };
  }

  // 7. Default Calm, Balanced Executive Presence
  return {
    mood: 'calm_balanced',
    labelEn: 'Calm Executive Flow • Mind-Adaptive Ready',
    labelBn: 'প্রশান্ত নির্বাহী মোড • মনস্তাত্ত্বিক সম্ভাষণ সক্রিয়',
    toneDirective:
      'User is calm and focused. Provide a gracious, respectful, time-aware executive banking salutation.',
    salutationEn: `${timeCtx.enGreet}, ${firstName} — ANWAR AI is tuned to your pace and ready to execute every task seamlessly.`,
    salutationBnBd: `${timeCtx.bnBdGreet} — আনোয়ার এআই আপনার কাজের ছন্দের সাথে মানিয়ে সব দায়িত্ব নিখুঁতভাবে সম্পন্ন করতে প্রস্তুত।`,
    salutationBnIn: `${timeCtx.bnInGreet} — আনোয়ার এআই আপনার কাজের ছন্দের সাথে সামঞ্জস্য রেখে প্রতিটি দায়িত্ব সম্পন্ন করতে প্রস্তুত।`,
    empathyTipEn: 'Live psychological & time-of-day salutation active.',
    empathyTipBn: 'সময় ও আপনার মানসিক অবস্থা অনুযায়ী স্বয়ংক্রিয় সম্ভাষণ সক্রিয়।',
    recommendedVoiceRate: 1.0,
    confidencePct: 90,
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  };
}

export function getSalutationForDialect(
  profile: UserPsychProfile,
  dialect: VoiceDialect
): string {
  if (dialect === 'bn-BD') return profile.salutationBnBd;
  if (dialect === 'bn-IN') return profile.salutationBnIn;
  return profile.salutationEn;
}
