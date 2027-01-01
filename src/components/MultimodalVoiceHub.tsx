import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Camera,
  Image as ImageIcon,
  Paperclip,
  Volume2,
  VolumeX,
  Send,
  Sparkles,
  X,
  Radio,
  Square,
  FileText,
  FileSpreadsheet,
  Music,
  CheckCircle2,
  HardDrive,
  Loader2,
  Languages,
  User,
  Cpu,
  Copy,
  Download,
  ArrowRight,
  FileCheck2,
  Brain,
  Globe,
  ExternalLink,
  CreditCard,
} from 'lucide-react';
import {
  VoiceConfig,
  VoiceDialect,
  VoiceGender,
  getActivePersona,
  getSampleGreeting,
  isSpeechRecognitionSupported,
  resolveDialect,
  speakText,
  startVoiceRecognition,
  stopSpeaking,
  SpeechRecognitionHandle,
} from '../engine/voiceEngine';
import {
  MultimodalAttachment,
  ProAiMessage,
  detectIntentFromMultimodal,
  readFileAsAttachment,
} from '../engine/proBankingBrain';
import {
  ParsedAvatarCommand,
  parseAvatarCommand,
} from '../engine/avatarCommandExecutor';
import {
  FREE_AI_MODEL_CATALOG,
  FreeAiApiKeys,
  FreeAiModelOption,
  FreeAiServerDiscovery,
} from '../engine/freeAiModels';
import {
  CompletedJobPayload,
  executeDynamicBankingJob,
} from '../engine/dynamicJobExecutor';
import {
  analyzeUserPsychology,
  getSalutationForDialect,
} from '../engine/userPsychologyEngine';
import { NavSection } from '../types/banking';
import {
  ExternalStorageStatus,
  formatBytes,
  saveDocumentToExternalDrive,
} from '../engine/externalStorage';
import { UI_TEXT, UiLanguage } from '../data/bilingualText';
import { AiBankerAvatar, AvatarState } from './AiBankerAvatar';

interface Props {
  uiLang: UiLanguage;
  onChangeUiLang: (lang: UiLanguage) => void;
  voiceConfig: VoiceConfig;
  onChangeVoiceConfig: (cfg: VoiceConfig) => void;
  selectedAiModelId: string;
  onChangeSelectedAiModelId: (id: string) => void;
  freeAiKeys: FreeAiApiKeys;
  serverDiscovery: FreeAiServerDiscovery;
  onExecuteAvatarCommand: (parsed: ParsedAvatarCommand, rawPrompt: string) => Promise<void>;
  onDynamicJobCompleted: (job: CompletedJobPayload) => void;
  onNavigate: (section: NavSection) => void;
  onStorageStatusUpdate: (status: ExternalStorageStatus) => void;
  onNotify: (msg: string) => void;
}

const PRO_CHIPS: Record<UiLanguage, { label: string; prompt: string }[]> = {
  en: [
    { label: '🚀 Do ALL 5 Desks + Backup E:\\', prompt: 'Do all work across all 5 banking desks and backup to Drive E' },
    { label: '🌐 FERA 1947 & FX Compliance', prompt: 'Explain FERA 1947 Section 12 120-day EXP repatriation, IMP Bill of Entry matching, and $12,000 Travel Quota compliance checklist' },
    { label: '☪️ Islamic Banking (Murabaha / HPSM)', prompt: 'Compare Bai-Murabaha, HPSM, and Mudarabah under Bangladesh Bank IBRPD Shariah rules including Charity Fund late-fee treatment and 92% ID ratio' },
    { label: '⚡ KYC, NID & UBO Check', prompt: 'Run full e-KYC, NID/Passport verification, OFAC/PEP & UBO check' },
    { label: '⚡ Credit DTI / DSCR / LTV', prompt: 'Calculate Harborview loan DTI, DSCR and LTV and flag discrepancies' },
    { label: '⚡ AML SAR + Audit Export E:\\', prompt: 'Draft FinCEN SAR for Silverline structuring alert' },
  ],
  bn: [
    { label: '🚀 সব কাজ একসাথে করো (৫ ডেস্ক + E:\\ ব্যাকআপ)', prompt: 'সব কাজ একসাথে করো ৫টি ব্যাংকিং ডেস্ক এবং ড্রাইভ ই ব্যাকআপ নাও' },
    { label: '🌐 ফেরা ১৯৪৭ ও বৈদেশিক মুদ্রা নিয়ম', prompt: 'ফেরা ১৯৪৭ ধারা ১২ অনুযায়ী ১২০ দিনে রপ্তানি আয় প্রত্যাবাসন, বিল অব এন্ট্রি এবং ট্রাভেল কোটা চেকলিস্ট দাও' },
    { label: '☪️ ইসলামী ব্যাংকিং ও শরিয়াহ নীতিমালা', prompt: 'বাংলাদেশ ব্যাংক শরিয়াহ নীতিমালা অনুযায়ী মুরাবাহা, মুদারাবা, এইচপিএসএম এবং চ্যারিটি ফান্ডের নিয়ম ব্যাখ্যা করো' },
    { label: '⚡ কেওয়াইসি, এনআইডি ও ইউবিও যাচাই', prompt: 'অ্যাপেক্স মেরিটাইম গ্রাহকের কেওয়াইসি, এনআইডি ও ইউবিও যাচাই করো' },
    { label: '⚡ লোন আন্ডাররাইটিং (DTI/DSCR)', prompt: 'হারবারভিউ লোনের ফাইল যাচাই করে DTI ও DSCR হিসাব করো' },
    { label: '⚡ এএমএল ও সার (SAR) তৈরি', prompt: 'সিলভারলাইন অ্যাকাউন্টের সন্দেহজনক লেনদেনের SAR খসড়া তৈরি করো' },
  ],
};

export function MultimodalVoiceHub({
  uiLang,
  onChangeUiLang,
  voiceConfig,
  onChangeVoiceConfig,
  selectedAiModelId,
  onChangeSelectedAiModelId,
  freeAiKeys,
  serverDiscovery,
  onExecuteAvatarCommand,
  onDynamicJobCompleted,
  onNavigate,
  onStorageStatusUpdate,
  onNotify,
}: Props) {
  const t = UI_TEXT[uiLang];

  const [inputText, setInputText] = useState('');
  const [attachments, setAttachments] = useState<MultimodalAttachment[]>([]);
  const [messages, setMessages] = useState<ProAiMessage[]>([
    {
      id: 'WELCOME-1',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      role: 'ai',
      textEn:
        'ANWAR AI — BANK AI AGENT is active. Speak in English or বাংলা, snap a live camera photo of an ID/cheque, drop PDFs/CSV/audio, or type any banking command. Every file & audit step saves automatically to Drive E:\\.',
      textBn:
        'আনোয়ার এআই — ব্যাংক এআই এজেন্ট সক্রিয় আছে। বাংলা বা ইংরেজিতে কথা বলুন, ক্যামেরা দিয়ে এনআইডি বা চেকের ছবি তুলুন, পিডিএফ/এক্সেল/অডিও দিন অথবা লিখুন। প্রতিটি ডকুমেন্ট ও অডিট লগ স্বয়ংক্রিয়ভাবে ড্রাইভ E:\\ হার্ড ডিস্কে সংরক্ষিত হবে।',
      proChecks: [
        'Bangla (bn-BD) & English (en-US) Voice I/O • Male & Female Voices',
        'Text + Vocal + Live Camera + Image OCR + PDF/CSV/Audio Input',
      ],
    },
  ]);

  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [lastExecutedTasks, setLastExecutedTasks] = useState<string[]>([]);
  const [latestDeliverable, setLatestDeliverable] = useState<CompletedJobPayload | null>(null);

  // Live Camera modal state
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);

  // Refs for voice & media capture
  const recognitionRef = useRef<SpeechRecognitionHandle | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const cameraFallbackInputRef = useRef<HTMLInputElement | null>(null);
  const anyFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.stop();
    };
  }, []);

  const triggerSpeak = (
    text: string,
    overrideDialect?: VoiceDialect,
    overrideGender?: VoiceGender,
    overrideRate?: number
  ) => {
    const dialect = overrideDialect ?? resolveDialect(voiceConfig);
    const cfg: VoiceConfig = {
      ...voiceConfig,
      dialect,
      language: dialect === 'en-US' ? 'en' : 'bn',
      gender: overrideGender ?? voiceConfig.gender,
      rate: overrideRate ?? voiceConfig.rate,
    };
    speakText(text, cfg, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handleToggleSpeechInput = (forceGender?: VoiceGender) => {
    if (forceGender && forceGender !== voiceConfig.gender) {
      onChangeVoiceConfig({ ...voiceConfig, gender: forceGender, preferredVoiceURI: undefined });
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setInterimTranscript('');
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      onNotify('Live Speech-to-Text unavailable in this browser — type your command or use Voice Note.');
      return;
    }

    setIsListening(true);
    setInterimTranscript('');
    let capturedVoiceText = '';

    recognitionRef.current = startVoiceRecognition({
      dialect: resolveDialect(voiceConfig),
      onInterim: (txt) => setInterimTranscript(txt),
      onFinal: (txt) => {
        capturedVoiceText = txt;
        setInputText(txt);
        setInterimTranscript('');
      },
      onEnd: () => {
        setIsListening(false);
        setInterimTranscript('');
        // Automatically execute voice command the moment the banker finishes speaking!
        if (capturedVoiceText.trim()) {
          handleExecuteMultimodal(capturedVoiceText.trim(), 'voice');
        }
      },
      onError: (msg) => {
        setIsListening(false);
        setInterimTranscript('');
        onNotify(msg);
      },
    });
  };

  // Real Audio Voice Note Recorder (saves .webm directly to Drive E:\)
  const handleToggleAudioRecorder = async () => {
    if (isRecordingAudio) {
      mediaRecorderRef.current?.stop();
      setIsRecordingAudio(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const file = new File([blob], `banker-voice-note-${Date.now()}.webm`, {
          type: 'audio/webm',
        });
        const att = await readFileAsAttachment(file, false);
        setAttachments((prev) => [...prev, att]);
        onNotify('Voice note captured — ready to analyze & store on Drive E:\\');
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecordingAudio(true);
    } catch {
      onNotify('Microphone access denied or unavailable for audio recording.');
    }
  };

  // Live Camera capture (Desktop/Tablet WebRTC webcam OR Mobile fallback)
  const openLiveCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      cameraFallbackInputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      cameraStreamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      // Fallback to native mobile camera picker if WebRTC camera blocked/missing
      cameraFallbackInputRef.current?.click();
    }
  };

  const closeLiveCamera = () => {
    cameraStreamRef.current?.getTracks().forEach((tr) => tr.stop());
    cameraStreamRef.current = null;
    setCameraOpen(false);
  };

  const captureCameraFrame = async () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], `camera-capture-${Date.now()}.jpg`, {
        type: 'image/jpeg',
      });
      const att = await readFileAsAttachment(file, true);
      setAttachments((prev) => [...prev, att]);
      closeLiveCamera();
      onNotify('Live camera photo captured — ready for OCR & Drive E:\\ archival');
    }, 'image/jpeg', 0.92);
  };

  const handleFilesSelected = async (fileList: FileList | null, fromCamera = false) => {
    if (!fileList || fileList.length === 0) return;
    const parsed: MultimodalAttachment[] = [];
    for (const file of Array.from(fileList)) {
      parsed.push(await readFileAsAttachment(file, fromCamera));
    }
    setAttachments((prev) => [...prev, ...parsed]);
  };

  const handleExecuteMultimodal = async (
    overridePrompt?: string,
    mode: 'text' | 'voice' | 'multimodal' = 'text'
  ) => {
    const prompt = (overridePrompt ?? inputText).trim();
    if (!prompt && attachments.length === 0) return;

    setIsProcessing(true);
    const currentAttachments = [...attachments];
    setInputText('');
    setAttachments([]);

    const { desk, confidence } = detectIntentFromMultimodal(
      prompt || currentAttachments.map((a) => a.name).join(' '),
      currentAttachments
    );

    const parsedCmd = parseAvatarCommand(
      prompt || currentAttachments.map((a) => a.name).join(' '),
      currentAttachments.length > 0
    );

    // Save every attached photo / camera shot / PDF / CSV / audio note directly to Drive E:\AegisDesk-Data\documents\
    const archivedRefs: { name: string; kind: MultimodalAttachment['kind']; storedPath?: string }[] = [];
    for (const att of currentAttachments) {
      const saved = await saveDocumentToExternalDrive({
        caseId: `DESK-${desk.toUpperCase()}`,
        fileName: att.name,
        docType: att.kind.toUpperCase(),
        mimeType: att.mimeType,
        sizeBytes: att.sizeBytes,
        base64Data: att.base64Data,
        confidence,
        extractedFields: {
          inputChannel: att.kind,
          snippet: att.extractedTextSnippet ?? 'Binary media/document stored on Drive E:\\',
        },
      });
      if (saved?.status) onStorageStatusUpdate(saved.status);
      archivedRefs.push({
        name: att.name,
        kind: att.kind,
        storedPath: saved?.path,
      });
    }

    const bankerMsg: ProAiMessage = {
      id: `USR-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      role: 'banker',
      inputMode: currentAttachments.length > 0 ? 'multimodal' : mode,
      textEn: prompt || `Uploaded ${currentAttachments.length} file(s) for AI Avatar execution`,
      textBn: prompt || `এআই অ্যাভাটারের কাজের জন্য ${currentAttachments.length}টি ফাইল যুক্ত করা হয়েছে`,
      attachments: archivedRefs,
    };

    // Determine whether this is a direct System Control command vs a REAL User Job / File Upload!
    const isSystemControlCommand =
      currentAttachments.length === 0 &&
      [
        'SWITCH_AVATAR_MALE',
        'SWITCH_AVATAR_FEMALE',
        'SWITCH_DIALECT_BN_BD',
        'SWITCH_DIALECT_BN_IN',
        'SWITCH_LANG_EN',
        'RUN_ALL_DESKS',
        'APPROVE_LOW_RISK',
        'BACKUP_DRIVE_E',
        'EXPORT_AUDIT_DRIVE_E',
        'VERIFY_AUDIT',
        'CLEAR_AML_FP',
        'OPEN_HITL_APPROVAL',
        'NAVIGATE_ONLY',
      ].includes(parsedCmd.action);

    let finalEn = parsedCmd.summaryEn;
    let finalBn = parsedCmd.summaryBn;
    let answeredModelLabel = 'ANWAR AI System Controller';
    let finalChecks = parsedCmd.executedTasksEn;

    // Resolve chosen Free AI Server Model
    const resolvedModelOption: FreeAiModelOption = selectedAiModelId.startsWith('ollama:')
      ? {
          id: selectedAiModelId,
          label: `Local Ollama (${selectedAiModelId.slice(7)})`,
          group: 'Zero-Key Instant Free',
          provider: 'ollama',
          modelId: selectedAiModelId.slice(7),
          requiresKey: false,
          badge: 'LOCAL FREE',
        }
      : FREE_AI_MODEL_CATALOG.find((m) => m.id === selectedAiModelId) ?? FREE_AI_MODEL_CATALOG[0];

    const currentPsych = analyzeUserPsychology(prompt || inputText, 'Sir');

    if (isSystemControlCommand) {
      // Execute system/navigation/5-desk-sweep/backup/audit control command immediately with psychology-aware salutation!
      const tasksDisplay = uiLang === 'bn' ? parsedCmd.executedTasksBn : parsedCmd.executedTasksEn;
      setLastExecutedTasks(tasksDisplay);
      await onExecuteAvatarCommand(parsedCmd, prompt);
      const effDialect = parsedCmd.switchDialect ?? resolveDialect(voiceConfig);
      if (
        parsedCmd.action !== 'SWITCH_DIALECT_BN_BD' &&
        parsedCmd.action !== 'SWITCH_DIALECT_BN_IN' &&
        parsedCmd.action !== 'SWITCH_LANG_EN'
      ) {
        const sal = getSalutationForDialect(currentPsych, effDialect);
        finalEn = `${currentPsych.salutationEn} ${parsedCmd.summaryEn}`;
        finalBn = `${effDialect === 'bn-IN' ? currentPsych.salutationBnIn : currentPsych.salutationBnBd} ${parsedCmd.summaryBn}`;
        void sal;
      }
    } else {
      // REAL DYNAMIC USER JOB EXECUTOR with Mind & Psychology Salutation Adaptation!
      const jobExec = await executeDynamicBankingJob({
        instruction: prompt || `Analyze and complete banking desk work for uploaded file(s): ${currentAttachments.map((a) => a.name).join(', ')}`,
        attachments: currentAttachments,
        selectedModel: resolvedModelOption,
        keys: freeAiKeys,
        uiLang,
        psychProfile: currentPsych,
      });

      if (jobExec.ok && jobExec.result) {
        const job = jobExec.result;
        if (jobExec.status) onStorageStatusUpdate(jobExec.status);
        setLatestDeliverable(job);
        onDynamicJobCompleted(job);
        finalEn = job.summaryEn;
        finalBn = job.summaryBn;
        answeredModelLabel = job.usedModel;
        finalChecks = [
          `Model: ${job.usedModel}`,
          `Desk: ${job.desk.toUpperCase()}`,
          ...job.stepsExecuted,
        ];
        setLastExecutedTasks(job.stepsExecuted.length > 0 ? job.stepsExecuted : [job.jobTitle]);
      } else {
        // Safe fallback to built-in workflow engine if backend unreachable
        setLastExecutedTasks(uiLang === 'bn' ? parsedCmd.executedTasksBn : parsedCmd.executedTasksEn);
        await onExecuteAvatarCommand(parsedCmd, prompt || currentAttachments.map((a) => a.name).join(', '));
      }
    }

    const aiMsg: ProAiMessage = {
      id: `AI-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      role: 'ai',
      textEn: finalEn,
      textBn: finalBn,
      routedDesk: desk,
      blueprintKey: parsedCmd.blueprintKey,
      confidence,
      proChecks: [`AI: ${answeredModelLabel}`, ...finalChecks.slice(0, 4)],
    };

    setMessages((prev) => [aiMsg, bankerMsg, ...prev].slice(0, 12));
    setIsProcessing(false);

    // Speak aloud immediately using authentic Neural Bangladeshi Bangla / Indian Bangla / English voice
    // with emotionally calibrated speaking pace!
    const effectiveDialect = parsedCmd.switchDialect ?? resolveDialect(voiceConfig);
    const effectiveGender = parsedCmd.switchGender ?? voiceConfig.gender;
    if (voiceConfig.autoSpeak || parsedCmd.switchGender || parsedCmd.switchLang || parsedCmd.switchDialect) {
      const spoken = effectiveDialect === 'en-US' ? finalEn : finalBn;
      triggerSpeak(spoken, effectiveDialect, effectiveGender, currentPsych.recommendedVoiceRate);
    }
  };

  const activePersona = getActivePersona(voiceConfig);
  const currentDialect = resolveDialect(voiceConfig);
  const livePsych = analyzeUserPsychology(
    isListening && interimTranscript ? interimTranscript : inputText,
    'Sir'
  );
  const liveAdaptiveSalutation = getSalutationForDialect(livePsych, currentDialect);

  const avatarState: AvatarState = isListening
    ? 'listening'
    : isProcessing
      ? 'thinking'
      : isSpeaking
        ? 'speaking'
        : 'idle';

  const latestAiMsg = messages.find((m) => m.role === 'ai');
  const liveCaption =
    isListening && interimTranscript
      ? interimTranscript
      : latestAiMsg
        ? uiLang === 'bn'
          ? latestAiMsg.textBn
          : latestAiMsg.textEn
        : undefined;

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFilesSelected(e.dataTransfer.files);
      }}
      className={`rounded-3xl border transition shadow-2xl p-4 sm:p-6 ${
        dragOver
          ? 'border-emerald-400 bg-emerald-50 ring-2 ring-emerald-400/40'
          : 'border-[#E5E2D9] bg-gradient-to-br from-white via-[#FCFBF8] to-emerald-50/75'
      }`}
    >
      {/* Top Row: Pro Badge + Language + Male/Female Voice Switcher */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-500/35 text-emerald-800 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.heroBadge}</span>
          </div>
          {isSpeaking && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-100 border border-sky-500/40 text-sky-800 text-xs font-semibold">
              <span className="flex items-end gap-0.5 h-3">
                <span className="w-0.5 h-full bg-sky-400 voice-bar" />
                <span className="w-0.5 h-full bg-sky-400 voice-bar [animation-delay:0.15s]" />
                <span className="w-0.5 h-full bg-sky-400 voice-bar [animation-delay:0.3s]" />
              </span>
              <span>{t.aiSpeaking}</span>
              <button
                onClick={() => {
                  stopSpeaking();
                  setIsSpeaking(false);
                }}
                className="ml-1 text-rose-800 hover:text-rose-900 underline"
              >
                {t.stopVoice}
              </button>
            </div>
          )}
        </div>

        {/* Voice & Language Control Bar: Bangladeshi Bangla (bn-BD) | Indian Bangla (bn-IN) | English (en-US) */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 max-w-full">
          <div className="inline-flex flex-wrap items-center rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-0.5 max-w-full">
            <button
              onClick={() => {
                onChangeUiLang('bn');
                onChangeVoiceConfig({ ...voiceConfig, language: 'bn', dialect: 'bn-BD' });
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold font-bangla transition ${
                currentDialect === 'bn-BD'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
              title="Bangladeshi Bangla Neural Voice (Nabanita / Pradeep)"
            >
              🇧🇩 বাংলা (BD)
            </button>
            <button
              onClick={() => {
                onChangeUiLang('bn');
                onChangeVoiceConfig({ ...voiceConfig, language: 'bn', dialect: 'bn-IN' });
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold font-bangla transition ${
                currentDialect === 'bn-IN'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
              title="Indian Bangla Neural Voice (Tanishaa / Bashkar)"
            >
              🇮🇳 বাংলা (IN)
            </button>
            <button
              onClick={() => {
                onChangeUiLang('en');
                onChangeVoiceConfig({ ...voiceConfig, language: 'en', dialect: 'en-US' });
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                currentDialect === 'en-US'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
              title="English Neural Voice (Clara / Marcus)"
            >
              🇺🇸 English
            </button>
          </div>

          {/* Male / Female Voice Selector */}
          <div className="inline-flex items-center rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-0.5">
            <button
              onClick={() =>
                onChangeVoiceConfig({ ...voiceConfig, gender: 'female', preferredVoiceURI: undefined })
              }
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                voiceConfig.gender === 'female'
                  ? 'bg-pink-100 text-pink-800 border border-pink-500/40'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              ♀ {t.femaleVoice}
            </button>
            <button
              onClick={() =>
                onChangeVoiceConfig({ ...voiceConfig, gender: 'male', preferredVoiceURI: undefined })
              }
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                voiceConfig.gender === 'male'
                  ? 'bg-sky-500/25 text-sky-900 border border-sky-500/40'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              ♂ {t.maleVoice}
            </button>
          </div>

          {/* Auto-Speak Toggle */}
          <button
            onClick={() =>
              onChangeVoiceConfig({ ...voiceConfig, autoSpeak: !voiceConfig.autoSpeak })
            }
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition ${
              voiceConfig.autoSpeak
                ? 'bg-emerald-50 text-emerald-800 border-emerald-500/35'
                : 'bg-[#F4F2EC] text-slate-600 border-[#E5E2D9]'
            }`}
            title="Toggle automatic AI voice responses"
          >
            {voiceConfig.autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{t.autoSpeak}</span>
          </button>

          {/* Test Active Neural Voice Button */}
          <button
            onClick={() =>
              triggerSpeak(getSampleGreeting(currentDialect, voiceConfig.gender), currentDialect, voiceConfig.gender)
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[#EFECE4] text-slate-800 hover:bg-[#DFDBD0] border border-[#D8D4C8] transition"
            title={`Play HD Neural Voice (${activePersona.neuralVoice})`}
          >
            <User className="w-3.5 h-3.5 text-emerald-700" />
            <span>{uiLang === 'bn' ? activePersona.nameBn : activePersona.nameEn}</span>
          </button>
        </div>
      </div>

      {/* Headline + Live Dual Male & Female AI Avatar Command Studio */}
      <div className="grid grid-cols-1 xl:grid-cols-[380px_1fr] gap-4 sm:gap-5 items-start">
        <AiBankerAvatar
          uiLang={uiLang}
          voiceConfig={voiceConfig}
          state={avatarState}
          liveCaption={liveCaption}
          lastExecutedTasks={lastExecutedTasks}
          onSelectGender={(gender) =>
            onChangeVoiceConfig({
              ...voiceConfig,
              gender,
              preferredVoiceURI: undefined,
            })
          }
          onToggleLanguage={() => {
            const nextDialect: VoiceDialect =
              currentDialect === 'bn-BD' ? 'bn-IN' : currentDialect === 'bn-IN' ? 'en-US' : 'bn-BD';
            const nextLang: UiLanguage = nextDialect === 'en-US' ? 'en' : 'bn';
            onChangeUiLang(nextLang);
            onChangeVoiceConfig({
              ...voiceConfig,
              language: nextLang,
              dialect: nextDialect,
            });
          }}
          onToggleMicForGender={(gender) => handleToggleSpeechInput(gender)}
          onGreetOrStop={(gender) => {
            const g = gender ?? voiceConfig.gender;
            if (isSpeaking) {
              stopSpeaking();
              setIsSpeaking(false);
            } else {
              const sal = getSalutationForDialect(livePsych, currentDialect);
              triggerSpeak(
                `${sal} ${getSampleGreeting(currentDialect, g)}`,
                currentDialect,
                g,
                livePsych.recommendedVoiceRate
              );
            }
          }}
          onRunAllDesks={() =>
            handleExecuteMultimodal(
              uiLang === 'bn'
                ? 'সব কাজ একসাথে করো ৫টি ব্যাংকিং ডেস্ক এবং ড্রাইভ ই ব্যাকআপ নাও'
                : 'Do all work across all 5 banking desks and backup to Drive E'
            )
          }
        />

        <div className="flex flex-col justify-between min-w-0">
          <div>
            {/* Live Mind & Psychology Adaptive Salutation Strip */}
            <div className="mb-2.5 rounded-2xl border border-[#E2DED3] bg-white/95 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${livePsych.badgeClass} ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                    <Brain className="w-3 h-3 shrink-0" />
                    {uiLang === 'bn' ? livePsych.labelBn : livePsych.labelEn}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    EQ {livePsych.confidencePct}%
                  </span>
                </div>
                <p className={`text-[15px] sm:text-[17px] lg:text-[18px] font-medium text-slate-800 leading-snug ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                  “{liveAdaptiveSalutation}”
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  triggerSpeak(
                    liveAdaptiveSalutation,
                    currentDialect,
                    voiceConfig.gender,
                    livePsych.recommendedVoiceRate
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 shrink-0 self-start sm:self-center"
                title="Hear psychology-matched salutation"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{uiLang === 'bn' ? 'সম্ভাষণ শুনুন' : 'Greet Me'}</span>
              </button>
            </div>

            <h1 className={`text-xl sm:text-3xl font-bold text-slate-900 ${uiLang === 'bn' ? 'font-bangla' : 'tracking-tight'}`}>
              {t.heroTitle}
            </h1>
            <p className={`text-xs sm:text-sm text-slate-700 mt-1.5 max-w-4xl ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
              {t.heroSubtitle}
            </p>
          </div>

          {/* Multimodal Input Composer */}
          <div className="mt-4 rounded-2xl bg-[#F4F2EC]/95 border border-[#DBD7CC] p-3 space-y-3">
        {/* Attached Files / Pictures / Camera / Audio Preview Strip */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-2 border-b border-[#E5E2D9]">
            {attachments.map((att) => (
              <div
                key={att.id}
                className="relative flex items-center gap-2 rounded-xl bg-white border border-[#D8D4C8] px-2.5 py-1.5 text-xs max-w-[260px]"
              >
                {att.previewUrl && (att.kind === 'image' || att.kind === 'camera') ? (
                  <img
                    src={att.previewUrl}
                    alt={att.name}
                    className="w-9 h-9 rounded-lg object-cover border border-[#D8D4C8] shrink-0"
                  />
                ) : att.kind === 'audio' ? (
                  <Music className="w-4 h-4 text-pink-700 shrink-0" />
                ) : att.kind === 'spreadsheet' ? (
                  <FileSpreadsheet className="w-4 h-4 text-emerald-700 shrink-0" />
                ) : (
                  <FileText className="w-4 h-4 text-sky-700 shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="text-slate-900 font-medium truncate">{att.name}</div>
                  <div className="text-[10px] text-slate-600 uppercase">
                    {att.kind} • {formatBytes(att.sizeBytes)}
                  </div>
                </div>
                <button
                  onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                  className="p-1 rounded-md text-slate-600 hover:text-rose-700"
                  aria-label="Remove attachment"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Text + Live Interim Voice Transcript */}
        <div className="flex flex-col sm:flex-row gap-2">
          <textarea
            rows={2}
            value={isListening && interimTranscript ? `${inputText} ${interimTranscript}`.trim() : inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleExecuteMultimodal();
              }
            }}
            placeholder={isListening ? t.voiceListening : t.inputPlaceholder}
            className={`flex-1 resize-none bg-transparent text-[20px] leading-[1.55] text-slate-900 placeholder:text-slate-500 focus:outline-none px-1 ${
              uiLang === 'bn' ? 'font-bangla' : ''
            }`}
          />

          <button
            disabled={isProcessing || (!inputText.trim() && attachments.length === 0)}
            onClick={() => handleExecuteMultimodal()}
            style={{ backgroundColor: '#059669', color: '#ffffff' }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-emerald-600 text-white btn-dark-contrast hover:bg-emerald-700 disabled:opacity-75 transition shrink-0 sm:self-stretch"
          >
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" style={{ color: '#ffffff' }} /> : <Send className="w-4 h-4" style={{ color: '#ffffff' }} />}
            <span style={{ color: '#ffffff' }}>{t.launchWorkflow}</span>
          </button>
        </div>

        {/* All-Modalities Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E7E4DC]">
          <div className="flex flex-wrap items-center gap-1.5">
            {/* 1. Vocal Speech-to-Text Mic */}
            <button
              type="button"
              onClick={() => handleToggleSpeechInput()}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                isListening
                  ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                  : 'bg-white text-emerald-800 border-[#D8D4C8] hover:border-emerald-500/50'
              }`}
            >
              {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              <span>{isListening ? t.voiceListening : `${t.voiceReady} (${voiceConfig.language === 'bn' ? 'বাংলা' : 'EN'})`}</span>
            </button>

            {/* 2. Audio Voice Note Recorder */}
            <button
              type="button"
              onClick={handleToggleAudioRecorder}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                isRecordingAudio
                  ? 'bg-rose-100 text-rose-800 border-rose-500 animate-pulse'
                  : 'bg-white text-slate-800 border-[#D8D4C8] hover:border-pink-500/50'
              }`}
            >
              {isRecordingAudio ? <Square className="w-3.5 h-3.5 fill-current" /> : <Radio className="w-3.5 h-3.5 text-pink-700" />}
              <span>{isRecordingAudio ? 'Stop Recording' : t.recordAudio}</span>
            </button>

            {/* 3. Picture / ID / Cheque Upload */}
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white text-slate-800 border border-[#D8D4C8] hover:border-sky-500/50 transition"
            >
              <ImageIcon className="w-3.5 h-3.5 text-sky-700" />
              <span>{t.uploadPicture}</span>
            </button>

            {/* 4. Live Camera Capture */}
            <button
              type="button"
              onClick={openLiveCamera}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white text-slate-800 border border-[#D8D4C8] hover:border-amber-500/50 transition"
            >
              <Camera className="w-3.5 h-3.5 text-amber-700" />
              <span>{t.openCamera}</span>
            </button>

            {/* 5. Any File (PDF / CSV / Excel / Word / Audio / Video) */}
            <button
              type="button"
              onClick={() => anyFileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white text-slate-800 border border-[#D8D4C8] hover:border-violet-500/50 transition"
            >
              <Paperclip className="w-3.5 h-3.5 text-violet-700" />
              <span>{t.uploadAnyFile}</span>
            </button>
          </div>

          {/* Free AI Server Model Picker (DeepSeek, Gemini, Kimi 3/K2, Qwen, Llama, Ollama, Pollinations) */}
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#D8D4C8] px-2.5 py-1.5 text-xs text-slate-800 max-w-full flex-1 sm:flex-initial">
              <Cpu className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <select
                value={selectedAiModelId}
                onChange={(e) => onChangeSelectedAiModelId(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-900 focus:outline-none w-full sm:max-w-[215px] truncate"
                title="Switch Free AI Server Model (DeepSeek, Gemini, Kimi, Llama, Qwen, Ollama)"
              >
                {(['Zero-Key Instant Free', 'DeepSeek Free', 'Google Gemini Free', 'Kimi (Moonshot) Free', 'Llama / Qwen / Mistral Free'] as const).map(
                  (grp) => (
                    <optgroup key={grp} label={grp}>
                      {FREE_AI_MODEL_CATALOG.filter((m) => m.group === grp).map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </optgroup>
                  )
                )}
                {serverDiscovery.ollamaModels.length > 0 && (
                  <optgroup label="Local Ollama (100% Free Unlimited)">
                    {serverDiscovery.ollamaModels.map((om) => (
                      <option key={`ollama:${om.name}`} value={`ollama:${om.name}`}>
                        🦙 Ollama: {om.name}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>
            <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[10px] font-mono text-emerald-900">
              <Volume2 className="w-3 h-3 text-emerald-700" />
              {activePersona.neuralVoice}
            </span>
          </div>
        </div>

        {/* Hidden Native File Inputs */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            handleFilesSelected(e.target.files, false);
            e.target.value = '';
          }}
        />
        <input
          ref={cameraFallbackInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            handleFilesSelected(e.target.files, true);
            e.target.value = '';
          }}
        />
        <input
          ref={anyFileInputRef}
          type="file"
          accept=".pdf,.csv,.xlsx,.xls,.doc,.docx,.txt,.json,image/*,audio/*,video/*"
          multiple
          className="hidden"
          onChange={(e) => {
            handleFilesSelected(e.target.files, false);
            e.target.value = '';
          }}
        />
      </div>

      {/* Quick 1-Tap Bilingual Banking Command Chips */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {PRO_CHIPS[uiLang].map((chip) => (
          <button
            key={chip.label}
            onClick={() => handleExecuteMultimodal(chip.prompt)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-medium bg-[#F4F2EC] text-slate-700 border border-[#E5E2D9] hover:border-emerald-500/45 hover:text-emerald-800 transition ${
              uiLang === 'bn' ? 'font-bangla' : ''
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Business, Trading, Software & AI Automation Hub Buttons on Home Page */}
      <div className="mt-3.5 pt-3.5 border-t border-[#E5E2D9]">
        <div className="text-[11px] font-bold uppercase tracking-wider text-orange-800 mb-2">
          {uiLang === 'bn' ? 'বিজনেস, ট্রেডিং, সফটওয়্যার ও কোম্পানি AI অটোমেশন' : 'Business, Trading, Software & AI Automation'}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {[
            {
              label: 'COMMODITY TRADING',
              style: 'bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-300',
              prompt: 'Act as a Senior Commodity Trading Strategist. Create a practical execution & risk-management guide for COMMODITY TRADING (Gold, Silver, Crude Oil, Copper, and Agro commodities): entry/exit structure, position sizing, margin rules, macro drivers, and daily checklist.',
            },
            {
              label: 'ZERO TK BUSINESS',
              style: 'bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border-emerald-300',
              prompt: 'Act as an Online Business Mentor. Build a complete step-by-step ZERO TK BUSINESS blueprint (zero initial capital startup): top 5 profitable zero-investment services/digital businesses, client acquisition script, free AI workflow tools, and 30-day revenue roadmap.',
            },
            {
              label: 'EXPORT & IMPORT BUSINESS',
              style: 'bg-sky-50 hover:bg-sky-100 text-sky-950 border-sky-300',
              prompt: 'Act as an International Trade & Exim Specialist. Draft a complete EXPORT & IMPORT BUSINESS operational guide covering IRC/ERC licensing, HS Code lookup, Supplier/Buyer verification, LC vs TT/DP/DA payment terms, UCP 600 document checklist, customs clearance, and costing calculation.',
            },
            {
              label: 'TECH BUSINESS',
              style: 'bg-indigo-50 hover:bg-indigo-100 text-indigo-950 border-indigo-300',
              prompt: 'Act as a Tech Startup Architect. Prepare a scalable TECH BUSINESS launch plan covering problem-solution validation, MVP tech stack, pricing tiers, B2B/B2C go-to-market strategy, AI integration advantage, and unit economics.',
            },
            {
              label: 'SOFTWARE DEVELOPMENT & SELLING',
              style: 'bg-purple-50 hover:bg-purple-100 text-purple-950 border-purple-300',
              prompt: 'Act as a SaaS Product & Software Sales Director. Create a complete SOFTWARE DEVELOPMENT & SELLING playbook: high-demand niche software ideas for local & global clients, development lifecycle, licensing/subscription pricing models, demo pitch script, and recurring sales funnel.',
            },
            {
              label: 'COMPANY AI & AUTOMATION',
              style: 'bg-orange-50 hover:bg-orange-100 text-orange-950 border-orange-300',
              prompt: 'Act as an Enterprise AI Automation Consultant. Design a full COMPANY AI & AUTOMATION transformation roadmap covering Sales/CRM bots, automated Accounting & MIS reporting, HR onboarding, Customer Support AI agents, and no-code workflow automation to cut operational costs by 50%.',
            },
          ].map((biz) => (
            <button
              key={biz.label}
              type="button"
              onClick={() => handleExecuteMultimodal(biz.prompt)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold border shadow-2xs text-left flex items-center justify-between gap-2 transition ${biz.style}`}
            >
              <span>{biz.label}</span>
              <Send className="w-3.5 h-3.5 shrink-0 opacity-75" />
            </button>
          ))}
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
          <a
            href="https://sites.google.com/view/massbd-payment/payment?authuser=1"
            target="_blank"
            rel="noopener noreferrer"
            style={{ backgroundColor: '#059669', color: '#ffffff' }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white btn-dark-contrast shadow-sm transition"
          >
            <CreditCard className="w-4 h-4 shrink-0" style={{ color: '#d1fae5' }} />
            <span style={{ color: '#ffffff' }}>PAYMENT</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-90" style={{ color: '#ffffff' }} />
          </a>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold bg-[#F7F5EF] border border-[#DFDBD0] rounded-xl px-3.5 py-2 text-slate-900">
            <span className="text-pink-700">PAY TO BKASH: +8801955375501</span>
            <span className="text-slate-400">•</span>
            <span className="text-orange-700">NAGAD: +8801854550184</span>
            <span className="text-slate-400">•</span>
            <a
              href="https://wa.me/8801758871568"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-700 hover:underline font-extrabold"
            >
              FOR BANK A/C PLS WHATSAPP: +8801758871568
            </a>
          </div>
        </div>
      </div>
        </div>
      </div>

      {/* REAL COMPLETED WORK DELIVERABLE CARD (Appears whenever user uploads files or gives custom job instructions!) */}
      {latestDeliverable && (
        <div className="mt-4 rounded-2xl border-2 border-emerald-500/50 bg-white shadow-md p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                <FileCheck2 className="w-4 h-4" />
                {uiLang === 'bn' ? 'সম্পন্নকৃত কাজের আউটপুট (ANWAR AI)' : 'Completed Work Deliverable (ANWAR AI)'}
                <span className="font-mono text-slate-500">• {latestDeliverable.id}</span>
              </div>
              <h3 className={`text-base sm:text-lg font-bold text-slate-900 mt-0.5 ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                {latestDeliverable.deliverableTitle}
              </h3>
              <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2 mt-0.5">
                <span>
                  Entity: <strong className="text-slate-900">{latestDeliverable.entityName}</strong>
                </span>
                <span>•</span>
                <span>
                  Desk: <strong className="uppercase text-emerald-800">{latestDeliverable.desk}</strong>
                </span>
                <span>•</span>
                <span className="font-mono text-[11px] text-sky-800">{latestDeliverable.usedModel}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(latestDeliverable.deliverableContent);
                  onNotify('Completed work copied to clipboard!');
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F4F2EC] text-slate-800 hover:bg-[#E7E3D7] border border-[#DBD7CC]"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </button>
              <button
                onClick={() => {
                  const blob = new Blob([latestDeliverable.deliverableContent], { type: 'text/plain;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${latestDeliverable.id}_${latestDeliverable.entityName.replace(/[^a-zA-Z0-9_-]/g, '_')}.txt`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F4F2EC] text-slate-800 hover:bg-[#E7E3D7] border border-[#DBD7CC]"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
              <button
                onClick={() => onNavigate(latestDeliverable.desk)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
              >
                Open {latestDeliverable.desk.toUpperCase()} Desk
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onNavigate('hitl')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100"
              >
                HITL Sign-Off
              </button>
              <button
                onClick={() => setLatestDeliverable(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900"
                aria-label="Dismiss deliverable card"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Real CSV Financial Metrics Strip if a spreadsheet was uploaded */}
          {latestDeliverable.csvMetrics && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
              <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-2.5">
                <div className="text-[10px] text-slate-500">Rows Parsed</div>
                <div className="font-mono font-bold text-slate-900">{latestDeliverable.csvMetrics.rows}</div>
              </div>
              <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-2.5">
                <div className="text-[10px] text-slate-500">Total Summed</div>
                <div className="font-mono font-bold text-emerald-800">
                  ${latestDeliverable.csvMetrics.totalAmountUsd.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-2.5">
                <div className="text-[10px] text-slate-500">High-Value (&gt;=$10K)</div>
                <div className="font-mono font-bold text-amber-800">{latestDeliverable.csvMetrics.highValueCount}</div>
              </div>
              <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-2.5">
                <div className="text-[10px] text-slate-500">Sub-$10K Alerts</div>
                <div className="font-mono font-bold text-rose-700">{latestDeliverable.csvMetrics.structuringCount}</div>
              </div>
              <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-2.5">
                <div className="text-[10px] text-slate-500">Duplicates</div>
                <div className="font-mono font-bold text-orange-800">{latestDeliverable.csvMetrics.duplicateCount}</div>
              </div>
            </div>
          )}

          {/* Full Editable / Readable Completed Deliverable Output */}
          <textarea
            rows={7}
            value={latestDeliverable.deliverableContent}
            onChange={(e) =>
              setLatestDeliverable({ ...latestDeliverable, deliverableContent: e.target.value })
            }
            className={`w-full rounded-xl bg-[#F7F6F2] border border-[#DFDBD0] p-3.5 text-slate-900 leading-relaxed focus:outline-none focus:border-emerald-600 ${
              uiLang === 'bn' ? 'font-bangla' : ''
            }`}
          />

          {/* Verified Online Web Search References (when AI searched internet for questions outside local records) */}
          {latestDeliverable.webReferences && latestDeliverable.webReferences.length > 0 && (
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-bold uppercase tracking-wider text-sky-900">
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-sky-600" />
                  Live Internet Search Used • {latestDeliverable.webReferences.length} Verified Website References
                </span>
                {latestDeliverable.webQuery && (
                  <span className="font-mono text-[10px] text-sky-700 normal-case">
                    Query: “{latestDeliverable.webQuery}”
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {latestDeliverable.webReferences.map((ref, idx) => (
                  <a
                    key={`${ref.url}-${idx}`}
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-sky-200 hover:border-sky-500 text-xs font-semibold text-sky-900 transition"
                    title={ref.snippet}
                  >
                    <span className="font-mono text-[10px] font-bold text-sky-700">[{idx + 1}]</span>
                    <span className="truncate max-w-[240px]">{ref.title}</span>
                    <ExternalLink className="w-3 h-3 text-sky-600 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Saved to Drive E:\ confirmation footer */}
          {latestDeliverable.deliverablePath && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 font-mono">
              <span className="inline-flex items-center gap-1.5 truncate">
                <HardDrive className="w-3.5 h-3.5 shrink-0" />
                Saved permanently on Drive E:\ → {latestDeliverable.deliverablePath}
              </span>
              <span className="font-sans font-semibold text-emerald-900">Staged in HITL Queue ✓</span>
            </div>
          )}
        </div>
      )}

      {/* Bilingual Pro AI Response & Conversation Log */}
      <div className="mt-4 space-y-2.5 max-h-80 overflow-y-auto pr-1">
        {messages.slice(0, 4).map((msg) => (
          <div
            key={msg.id}
            className={`rounded-2xl border p-3.5 text-xs sm:text-sm ${
              msg.role === 'ai'
                ? 'bg-[#F5F3ED] border-emerald-500/25'
                : 'bg-[#FAF9F5] border-[#E5E2D9]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span
                className={`text-[11px] font-semibold uppercase tracking-wider ${
                  msg.role === 'ai' ? 'text-emerald-700' : 'text-sky-700'
                }`}
              >
                {msg.role === 'ai'
                  ? `ANWAR AI — BANK AI AGENT • ${activePersona.nameEn}`
                  : `Banker Input (${msg.inputMode || 'text'})`}
              </span>
              <div className="flex items-center gap-1.5">
                {msg.role === 'ai' && (
                  <>
                    <button
                      onClick={() => triggerSpeak(msg.textBn, currentDialect === 'bn-IN' ? 'bn-IN' : 'bn-BD')}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bangla bg-emerald-50 text-emerald-800 hover:bg-emerald-500/25 border border-emerald-500/30"
                    >
                      <Volume2 className="w-3 h-3" /> {currentDialect === 'bn-IN' ? 'ভারতীয় বাংলা' : 'বাংলায় শুনুন'}
                    </button>
                    <button
                      onClick={() => triggerSpeak(msg.textEn, 'en-US')}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] bg-sky-50 text-sky-800 hover:bg-sky-500/25 border border-sky-500/30"
                    >
                      <Languages className="w-3 h-3" /> Speak EN
                    </button>
                  </>
                )}
                <span className="text-[10px] font-mono text-slate-500">{msg.timestamp}</span>
              </div>
            </div>

            {/* Primary Language Output */}
            <p
              className={`text-slate-900 leading-[1.6] ${
                msg.role === 'banker'
                  ? 'text-[20px] font-medium'
                  : uiLang === 'bn'
                    ? 'text-[16px]'
                    : 'text-[15px]'
              } ${uiLang === 'bn' ? 'font-bangla' : ''}`}
            >
              {uiLang === 'bn' ? msg.textBn : msg.textEn}
            </p>

            {/* Secondary Bilingual Translation Line for Clarity */}
            {msg.role === 'ai' && (
              <p
                className={`mt-1.5 pt-1.5 border-t border-[#E7E4DC] text-slate-600 text-xs leading-relaxed ${
                  uiLang === 'bn' ? '' : 'font-bangla text-[13px]'
                }`}
              >
                {uiLang === 'bn' ? msg.textEn : msg.textBn}
              </p>
            )}

            {/* Stored Attachments on Drive E:\ */}
            {msg.attachments && msg.attachments.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {msg.attachments.map((att, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] bg-[#F4F2EC] border border-[#D8D4C8] text-emerald-800 font-mono"
                  >
                    <HardDrive className="w-3 h-3" />
                    {att.name} {att.storedPath ? '→ E:\\' : ''}
                  </span>
                ))}
              </div>
            )}

            {/* Pro Checks */}
            {msg.proChecks && msg.proChecks.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {msg.proChecks.map((chk) => (
                  <span
                    key={chk}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] bg-emerald-50/80 text-emerald-800 border border-emerald-500/25"
                  >
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    {chk}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Live Camera Capture Modal */}
      {cameraOpen && (
        <div className="fixed inset-0 z-50 bg-[#FAF9F5] backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white border border-[#D8D4C8] overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 border-b border-[#E5E2D9] flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Camera className="w-4 h-4 text-amber-700" />
                Live Document / ID / Cheque Camera
              </div>
              <button
                onClick={closeLiveCamera}
                className="p-1.5 rounded-lg text-slate-600 hover:text-slate-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black aspect-video relative flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {cameraError && (
                <div className="absolute inset-0 flex items-center justify-center p-4 text-xs text-rose-800">
                  {cameraError}
                </div>
              )}
            </div>
            <div className="p-4 flex items-center justify-end gap-2 bg-[#F4F2EC]">
              <button
                onClick={closeLiveCamera}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-[#EFECE4] text-slate-800 hover:bg-[#DFDBD0]"
              >
                Cancel
              </button>
              <button
                onClick={captureCameraFrame}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <Camera className="w-4 h-4" />
                Capture & Attach Photo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
