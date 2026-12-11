export type VoiceLanguage = 'en' | 'bn';
export type VoiceDialect = 'bn-BD' | 'bn-IN' | 'en-US';
export type VoiceGender = 'female' | 'male';

export interface VoiceConfig {
  language: VoiceLanguage;
  dialect: VoiceDialect;
  gender: VoiceGender;
  rate: number; // 0.75 - 1.35
  autoSpeak: boolean;
  preferredVoiceURI?: string;
}

export const DEFAULT_VOICE_CONFIG: VoiceConfig = {
  language: 'bn',
  dialect: 'bn-BD',
  gender: 'female',
  rate: 1.0,
  autoSpeak: true,
};

export interface VoicePersonaInfo {
  id: string;
  dialect: VoiceDialect;
  language: VoiceLanguage;
  gender: VoiceGender;
  neuralVoice: string;
  nameEn: string;
  nameBn: string;
  roleLabel: string;
}

export const VOICE_PERSONAS: VoicePersonaInfo[] = [
  {
    id: 'bn-BD-female',
    dialect: 'bn-BD',
    language: 'bn',
    gender: 'female',
    neuralVoice: 'bn-BD-NabanitaNeural',
    nameEn: 'Nabanita (BD Bangla Female)',
    nameBn: 'নবনীতা (বাংলাদেশি নারী কণ্ঠ)',
    roleLabel: 'Bangladeshi Bangla Neural • bn-BD',
  },
  {
    id: 'bn-BD-male',
    dialect: 'bn-BD',
    language: 'bn',
    gender: 'male',
    neuralVoice: 'bn-BD-PradeepNeural',
    nameEn: 'Pradeep (BD Bangla Male)',
    nameBn: 'প্রদীপ (বাংলাদেশি পুরুষ কণ্ঠ)',
    roleLabel: 'Bangladeshi Bangla Neural • bn-BD',
  },
  {
    id: 'bn-IN-female',
    dialect: 'bn-IN',
    language: 'bn',
    gender: 'female',
    neuralVoice: 'bn-IN-TanishaaNeural',
    nameEn: 'Tanishaa (IN Bangla Female)',
    nameBn: 'তনিশা (ভারতীয় বাংলা নারী কণ্ঠ)',
    roleLabel: 'Indian Bangla Neural • bn-IN',
  },
  {
    id: 'bn-IN-male',
    dialect: 'bn-IN',
    language: 'bn',
    gender: 'male',
    neuralVoice: 'bn-IN-BashkarNeural',
    nameEn: 'Bashkar (IN Bangla Male)',
    nameBn: 'ভাস্কর (ভারতীয় বাংলা পুরুষ কণ্ঠ)',
    roleLabel: 'Indian Bangla Neural • bn-IN',
  },
  {
    id: 'en-US-female',
    dialect: 'en-US',
    language: 'en',
    gender: 'female',
    neuralVoice: 'en-US-AriaNeural',
    nameEn: 'Clara (English Female)',
    nameBn: 'ক্লারা (ইংরেজি নারী কণ্ঠ)',
    roleLabel: 'English Neural • en-US',
  },
  {
    id: 'en-US-male',
    dialect: 'en-US',
    language: 'en',
    gender: 'male',
    neuralVoice: 'en-US-GuyNeural',
    nameEn: 'Marcus (English Male)',
    nameBn: 'মার্কাস (ইংরেজি পুরুষ কণ্ঠ)',
    roleLabel: 'English Neural • en-US',
  },
];

export function resolveDialect(config: VoiceConfig): VoiceDialect {
  if (config.dialect === 'bn-BD' || config.dialect === 'bn-IN' || config.dialect === 'en-US') {
    if (config.language === 'en') return 'en-US';
    return config.dialect === 'en-US' ? 'bn-BD' : config.dialect;
  }
  return config.language === 'en' ? 'en-US' : 'bn-BD';
}

export function getActivePersona(config: VoiceConfig): VoicePersonaInfo {
  const dialect = resolveDialect(config);
  return (
    VOICE_PERSONAS.find((p) => p.dialect === dialect && p.gender === config.gender) ??
    VOICE_PERSONAS[0]
  );
}

let activeAudioEl: HTMLAudioElement | null = null;
let activeAudioUrl: string | null = null;
let activeAbortCtrl: AbortController | null = null;

export function listAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices();
}

export function stopSpeaking(): void {
  if (activeAbortCtrl) {
    activeAbortCtrl.abort();
    activeAbortCtrl = null;
  }
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  if (activeAudioUrl) {
    URL.revokeObjectURL(activeAudioUrl);
    activeAudioUrl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Primary Neural TTS Engine:
 * Streams authentic Microsoft Edge Neural MP3 audio from our local backend (/api/tts)
 * supporting Bangladeshi Bangla (bn-BD), Indian Bangla (bn-IN), and English (en-US)
 * in both Male & Female studio voices — works on Windows, Android, iOS, and macOS
 * even when local OS Bangla voices are NOT installed!
 * Falls back gracefully to Web Speech Synthesis only if offline.
 */
export function speakText(
  text: string,
  config: VoiceConfig,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (err: string) => void;
  }
): boolean {
  const clean = text.replace(/[*#`_]/g, '').replace(/\s+/g, ' ').trim();
  if (!clean) return false;

  stopSpeaking();

  const dialect = resolveDialect(config);
  const ctrl = new AbortController();
  activeAbortCtrl = ctrl;

  // Call Neural TTS endpoint (/api/tts)
  fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: ctrl.signal,
    body: JSON.stringify({
      text: clean,
      locale: dialect,
      gender: config.gender,
      rate: config.rate,
    }),
  })
    .then(async (res) => {
      if (!res.ok) throw new Error(`Neural TTS HTTP ${res.status}`);
      const blob = await res.blob();
      if (ctrl.signal.aborted) return;

      const url = URL.createObjectURL(blob);
      activeAudioUrl = url;
      const audio = new Audio(url);
      activeAudioEl = audio;

      audio.onplay = () => callbacks?.onStart?.();
      audio.onended = () => {
        if (activeAudioUrl === url) {
          URL.revokeObjectURL(url);
          activeAudioUrl = null;
        }
        if (activeAudioEl === audio) activeAudioEl = null;
        callbacks?.onEnd?.();
      };
      audio.onerror = () => {
        callbacks?.onEnd?.();
      };

      await audio.play();
    })
    .catch((err) => {
      if (ctrl.signal.aborted) return;
      // Offline fallback to browser Web Speech API
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = dialect;
        utterance.rate = Math.max(0.75, Math.min(1.35, config.rate));
        utterance.pitch = config.gender === 'female' ? 1.15 : 0.82;
        utterance.onstart = () => callbacks?.onStart?.();
        utterance.onend = () => callbacks?.onEnd?.();
        utterance.onerror = () => callbacks?.onError?.(String(err));
        window.speechSynthesis.speak(utterance);
      } else {
        callbacks?.onError?.(err instanceof Error ? err.message : 'TTS playback failed');
      }
    });

  return true;
}

export function getSampleGreeting(dialect: VoiceDialect, gender: VoiceGender): string {
  if (dialect === 'bn-BD') {
    return gender === 'female'
      ? 'আসসালামু আলাইকুম। আমি নবনীতা, আনোয়ার এআই ব্যাংক এআই এজেন্ট থেকে বলছি। কেওয়াইসি, লোন আন্ডাররাইটিং, সুইফট ওয়্যার, এএমএল সার রিপোর্ট বা রিকনসিলিয়েশন—যেকোনো কমান্ড দিন, আমি এখনই সব কাজ করে দিচ্ছি।'
      : 'আসসালামু আলাইকুম। আমি প্রদীপ, আনোয়ার এআই ব্যাংক এআই এজেন্টের সিনিয়র অফিসার। ভয়েস বা টেক্সট কমান্ড দিন, আমি পাঁচটি ডেস্কের সব কাজ স্বয়ংক্রিয়ভাবে সম্পন্ন করে ড্রাইভ ই হার্ড ডিস্কে সংরক্ষণ করব।';
  }
  if (dialect === 'bn-IN') {
    return gender === 'female'
      ? 'নমস্কার। আমি তনিশা, আনোয়ার এআই ব্যাংক এআই এজেন্ট থেকে বলছি। আপনি যেকোনো ব্যাংকিং কাজের নির্দেশ দিন—কেওয়াইসি, লোন ক্যালকুলেশন, অডিট চেক বা ব্যাকআপ—আমি সাথে সাথে সম্পন্ন করে দেব।'
      : 'নমস্কার। আমি ভাস্কর, আনোয়ার এআই ব্যাংক এআই এজেন্টের সিনিয়র অফিসার। ক্রেডিট, এএমএল, পেমেন্ট ট্রেসিং কিংবা রিকনসিলিয়েশন—নির্দেশ দিন, আমি এক্ষুনি কাজ শুরু করছি।';
  }
  return gender === 'female'
    ? 'Hello, I am Clara from ANWAR AI, your Bank AI Agent. Give me any voice or text command and I will execute workflows across all five banking desks and save every record to Drive E.'
    : 'Good day, I am Marcus from ANWAR AI, your Bank AI Agent. Issue any command and I will run credit underwriting, AML triage, SWIFT repairs, and audit verification immediately.';
}

export interface SpeechRecognitionHandle {
  stop: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startVoiceRecognition(params: {
  dialect: VoiceDialect;
  onInterim: (transcript: string) => void;
  onFinal: (transcript: string) => void;
  onEnd: () => void;
  onError: (message: string) => void;
}): SpeechRecognitionHandle | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<
    string,
    new () => {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      maxAlternatives: number;
      onresult:
        | ((ev: {
            resultIndex: number;
            results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
          }) => void)
        | null;
      onerror: ((ev: { error: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    }
  >;

  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) {
    params.onError('Speech recognition not supported in this browser. Type your command or use Voice Note.');
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = params.dialect;
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let finalTranscript = '';

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      if (res.isFinal) {
        finalTranscript += res[0].transcript + ' ';
      } else {
        interim += res[0].transcript;
      }
    }
    if (interim) params.onInterim(finalTranscript + interim);
    if (finalTranscript.trim()) params.onFinal(finalTranscript.trim());
  };

  recognition.onerror = (event) => {
    params.onError(
      event.error === 'not-allowed'
        ? 'Microphone permission denied. Please allow mic access in browser settings.'
        : `Voice recognition error: ${event.error}`
    );
  };

  recognition.onend = () => {
    params.onEnd();
  };

  try {
    recognition.start();
  } catch (err) {
    params.onError(err instanceof Error ? err.message : 'Unable to start microphone');
    return null;
  }

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // ignore
      }
    },
  };
}
