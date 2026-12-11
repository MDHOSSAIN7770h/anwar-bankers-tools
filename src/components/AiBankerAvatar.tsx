import React, { useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Maximize2,
  X,
  Sparkles,
  Zap,
  CheckCircle2,
  Radio,
} from 'lucide-react';
import { VoiceConfig, VoiceGender, getActivePersona } from '../engine/voiceEngine';
import { UiLanguage } from '../data/bilingualText';

export type AvatarState = 'idle' | 'listening' | 'thinking' | 'speaking';

interface Props {
  uiLang: UiLanguage;
  voiceConfig: VoiceConfig;
  state: AvatarState;
  liveCaption?: string;
  lastExecutedTasks?: string[];
  onSelectGender: (gender: VoiceGender) => void;
  onToggleLanguage: () => void;
  onToggleMicForGender: (gender: VoiceGender) => void;
  onGreetOrStop: (gender?: VoiceGender) => void;
  onRunAllDesks: () => void;
}

const SPECTRUM_DELAYS = [0, 0.14, 0.28, 0.08, 0.22, 0.36, 0.12, 0.26, 0.04, 0.18, 0.32, 0.1];

export function AiBankerAvatar({
  uiLang,
  voiceConfig,
  state,
  liveCaption,
  lastExecutedTasks,
  onSelectGender,
  onToggleLanguage,
  onToggleMicForGender,
  onGreetOrStop,
  onRunAllDesks,
}: Props) {
  const [expanded, setExpanded] = useState(false);

  const activePersona = getActivePersona(voiceConfig);

  const avatars: {
    gender: VoiceGender;
    img: string;
    nameEn: string;
    nameBn: string;
    roleEn: string;
    roleBn: string;
    accentRing: string;
  }[] = [
    {
      gender: 'female',
      img: './avatars/female-avatar-pro.jpg',
      nameEn: voiceConfig.dialect === 'bn-IN' ? 'Tanishaa' : voiceConfig.dialect === 'bn-BD' ? 'Nabanita' : 'Clara',
      nameBn: voiceConfig.dialect === 'bn-IN' ? 'তনিশা' : 'নবনীতা',
      roleEn: 'AI • KYC & Service',
      roleBn: 'AI • কেওয়াইসি ও সার্ভিস',
      accentRing: 'ring-emerald-500/40 border-emerald-600',
    },
    {
      gender: 'male',
      img: './avatars/male-avatar-pro.jpg',
      nameEn: voiceConfig.dialect === 'bn-IN' ? 'Bashkar' : voiceConfig.dialect === 'bn-BD' ? 'Pradeep' : 'Marcus',
      nameBn: voiceConfig.dialect === 'bn-IN' ? 'ভাস্কর' : 'প্রদীপ',
      roleEn: 'AI • Credit & AML',
      roleBn: 'AI • ক্রেডিট ও এএমএল',
      accentRing: 'ring-sky-500/40 border-sky-600',
    },
  ];

  const getBadgeText = (isActive: boolean) => {
    if (!isActive) return uiLang === 'bn' ? 'প্রস্তুত' : 'STANDBY';
    if (state === 'speaking') return uiLang === 'bn' ? 'কথা বলছে' : 'SPEAKING';
    if (state === 'listening') return uiLang === 'bn' ? 'শুনছে' : 'LISTENING';
    if (state === 'thinking') return uiLang === 'bn' ? 'কাজ চলছে' : 'WORKING';
    return uiLang === 'bn' ? 'লাইভ HD' : 'LIVE HD';
  };

  return (
    <>
      {/* Pro-Level Dual Cinematic Studio Presenter Panel */}
      <div className="rounded-3xl border border-[#DFDBD0] bg-gradient-to-b from-white via-[#FCFBF8] to-[#F3F1EA] p-3.5 sm:p-4 shadow-md flex flex-col gap-3">
        {/* Top Studio Header */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide bg-emerald-50 text-emerald-900 border border-emerald-200 ${
              uiLang === 'bn' ? 'font-bangla' : ''
            }`}
          >
            <Sparkles className="w-3 h-3 text-emerald-600" />
            {uiLang === 'bn' ? 'প্রো লাইভ AI অ্যাভাটার স্টুডিও' : 'PRO LIVE AI AVATAR STUDIO'}
          </span>
          <button
            onClick={() => setExpanded(true)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold text-slate-600 hover:text-slate-950 hover:bg-[#EAE7DE] border border-transparent hover:border-[#DCD8CC] transition"
            title="Open Full-Screen Live Presenter Call"
          >
            <Maximize2 className="w-3 h-3" />
            <span>HD Call</span>
          </button>
        </div>

        {/* Side-by-Side 3:4 Cinematic Studio Presenter Frames (Female + Male) */}
        <div className="grid grid-cols-2 gap-3">
          {avatars.map((av) => {
            const isActive = voiceConfig.gender === av.gender;
            const avState: AvatarState = isActive ? state : 'idle';

            return (
              <div
                key={av.gender}
                onClick={() => onSelectGender(av.gender)}
                className={`group relative rounded-2xl overflow-hidden cursor-pointer border-2 transition-all duration-300 aspect-[3/4] bg-[#EFECE4] shadow-md ${
                  isActive
                    ? avState === 'listening'
                      ? 'border-rose-500 ring-4 ring-rose-500/20 shadow-lg scale-[1.01]'
                      : avState === 'speaking'
                        ? 'border-emerald-600 ring-4 ring-emerald-500/25 shadow-lg scale-[1.01]'
                        : `${av.accentRing} ring-2 shadow-md`
                    : 'border-[#E2DED3] opacity-90 hover:opacity-100 hover:border-[#C7C2B4]'
                }`}
              >
                {/* Photorealistic 8K Studio Portrait with Lifelike Breathing / Speaking Micro-Motion */}
                <img
                  src={av.img}
                  alt={av.nameEn}
                  className={`w-full h-full object-cover object-top select-none transition-transform duration-500 ${
                    avState === 'speaking'
                      ? 'avatar-studio-speaking'
                      : isActive
                        ? 'avatar-studio-idle'
                        : 'group-hover:scale-[1.03]'
                  }`}
                />

                {/* Subtle Studio Glass Sheen Sweep on Active Presenter */}
                {isActive && (
                  <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="w-1/3 h-full bg-gradient-to-r from-transparent via-white/40 to-transparent studio-sheen-sweep" />
                  </div>
                )}

                {/* Top Glass Live Status Pill */}
                <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider backdrop-blur-md border shadow-sm ${
                      avState === 'speaking'
                        ? 'bg-emerald-600/90 text-white border-emerald-400/50'
                        : avState === 'listening'
                          ? 'bg-rose-600/90 text-white border-rose-400/50 animate-pulse'
                          : avState === 'thinking'
                            ? 'bg-sky-600/90 text-white border-sky-400/50'
                            : isActive
                              ? 'bg-slate-900/75 text-white border-white/20'
                              : 'bg-white/80 text-slate-700 border-slate-300/60'
                    } ${uiLang === 'bn' ? 'font-bangla' : ''}`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        avState === 'listening'
                          ? 'bg-white animate-ping'
                          : avState === 'speaking'
                            ? 'bg-emerald-200 animate-pulse'
                            : isActive
                              ? 'bg-emerald-400'
                              : 'bg-slate-400'
                      }`}
                    />
                    {getBadgeText(isActive)}
                  </span>

                  <span className="px-1.5 py-0.5 rounded-md text-[9px] font-mono font-bold bg-slate-900/65 text-white/95 backdrop-blur-md">
                    {av.gender === 'female' ? '♀' : '♂'}
                  </span>
                </div>

                {/* Bottom Frosted Glass Presenter HUD Overlay */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/92 via-slate-950/72 to-transparent pt-8 pb-2 px-2">
                  {/* Live 12-Bar Audio Voice Spectrum when Speaking */}
                  {avState === 'speaking' && (
                    <div className="flex items-end justify-center gap-[3px] h-4 mb-1.5">
                      {SPECTRUM_DELAYS.map((d, idx) => (
                        <span
                          key={idx}
                          style={{ animationDelay: `${d}s` }}
                          className="w-[3px] h-full rounded-full bg-emerald-400 voice-bar"
                        />
                      ))}
                    </div>
                  )}

                  <div className={`text-[11px] sm:text-xs font-bold text-white leading-tight truncate ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                    {uiLang === 'bn' ? av.nameBn : av.nameEn}
                  </div>
                  <div className={`text-[9px] text-slate-300 truncate mb-1.5 ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                    {uiLang === 'bn' ? av.roleBn : av.roleEn}
                  </div>

                  {/* Frosted Glass Action Buttons right on the Presenter Card */}
                  <div className="grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleMicForGender(av.gender);
                      }}
                      className={`inline-flex items-center justify-center gap-1 py-1.5 px-1 rounded-lg text-[11px] font-semibold backdrop-blur-md transition ${
                        avState === 'listening'
                          ? 'bg-rose-600 text-white btn-dark-contrast animate-pulse'
                          : 'bg-white/95 text-slate-900 btn-light-contrast hover:bg-white'
                      }`}
                      title="Speak voice command to this AI Avatar"
                    >
                      {avState === 'listening' ? <MicOff className="w-3 h-3 shrink-0" /> : <Mic className="w-3 h-3 text-emerald-700 shrink-0" />}
                      <span>{uiLang === 'bn' ? 'বলুন' : 'Cmd'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectGender(av.gender);
                        onGreetOrStop(av.gender);
                      }}
                      style={{ color: '#ffffff' }}
                      className={`inline-flex items-center justify-center gap-1 py-1.5 px-1 rounded-lg text-[11px] font-semibold backdrop-blur-md transition btn-dark-contrast ${
                        avState === 'speaking'
                          ? 'bg-rose-600/95 text-white'
                          : 'bg-emerald-600/95 text-white hover:bg-emerald-500'
                      }`}
                      title="Hear AI Avatar voice"
                    >
                      {avState === 'speaking' ? <VolumeX className="w-3 h-3 shrink-0" style={{ color: '#ffffff' }} /> : <Volume2 className="w-3 h-3 shrink-0" style={{ color: '#ffffff' }} />}
                      <span style={{ color: '#ffffff' }}>{avState === 'speaking' ? (uiLang === 'bn' ? 'থামুন' : 'Stop') : (uiLang === 'bn' ? 'শুনুন' : 'Voice')}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Master 1-Tap Autonomous Button: Both Avatars Do ALL 5 Desks + Drive E:\ Backup */}
        <button
          type="button"
          onClick={onRunAllDesks}
          style={{ backgroundColor: '#ea580c', color: '#ffffff' }}
          className={`w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-2xl text-[13px] sm:text-sm font-bold bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 text-white btn-dark-contrast hover:from-orange-700 hover:to-amber-600 shadow-sm transition ${
            uiLang === 'bn' ? 'font-bangla' : ''
          }`}
        >
          <Zap className="w-4 h-4 fill-current shrink-0" style={{ color: '#fef08a' }} />
          <span className="text-center leading-snug" style={{ color: '#ffffff' }}>
            {uiLang === 'bn'
              ? 'অ্যাভাটারকে সব কাজ করতে বলুন (৫ ডেস্ক + ড্রাইভ E:\\)'
              : 'Command Avatars: Do ALL 5 Desks + Drive E:\\'}
          </span>
        </button>

        {/* Live Subtitle Caption Pill */}
        {liveCaption && (
          <div
            className={`rounded-xl bg-white border border-[#E5E2D9] px-3 py-2.5 text-[13px] text-slate-700 leading-relaxed max-h-24 overflow-y-auto ${
              uiLang === 'bn' ? 'font-bangla text-[14px]' : ''
            }`}
          >
            “{liveCaption}”
          </div>
        )}

        {/* Executed Autonomous Tasks Checklist */}
        {lastExecutedTasks && lastExecutedTasks.length > 0 && (
          <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 px-3 py-2 space-y-1">
            <div className={`text-[10px] font-bold uppercase tracking-wider text-emerald-800 ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
              {uiLang === 'bn' ? 'সম্পন্নকৃত কাজসমূহ:' : 'Actions Completed by Avatar:'}
            </div>
            {lastExecutedTasks.slice(0, 3).map((task) => (
              <div
                key={task}
                className={`text-[11px] text-emerald-950 flex items-start gap-1.5 ${uiLang === 'bn' ? 'font-bangla' : ''}`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span className="truncate">{task}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Full-Screen Cinematic Live Presenter Video-Call Modal */}
      {expanded && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
          <div className="w-full max-w-2xl rounded-3xl bg-[#F7F6F2] border border-[#DDD9CE] shadow-2xl overflow-hidden">
            {/* Modal Top Bar */}
            <div className="px-5 py-3.5 bg-white border-b border-[#E5E2D9] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />
                <span className={`text-sm font-bold text-slate-900 ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                  {uiLang === 'bn'
                    ? 'প্রো লাইভ AI ব্যাংকার ভিডিও কল স্টুডিও'
                    : 'Pro Live AI Banker Studio Call'}
                </span>
              </div>
              <button
                onClick={() => setExpanded(false)}
                className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-[#EFECE4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-[290px_1fr] gap-4 items-stretch">
              {/* Large Cinematic 3:4 Live Active Presenter Canvas */}
              <div className="relative rounded-2xl overflow-hidden aspect-[3/4] bg-[#EFECE4] border-2 border-emerald-600 shadow-xl">
                <img
                  src={
                    voiceConfig.gender === 'female'
                      ? './avatars/female-avatar-pro.jpg'
                      : './avatars/male-avatar-pro.jpg'
                  }
                  alt={activePersona.nameEn}
                  className={`w-full h-full object-cover object-top ${
                    state === 'speaking' ? 'avatar-studio-speaking' : 'avatar-studio-idle'
                  }`}
                />
                <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/75 text-white text-[10px] font-bold backdrop-blur-md">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {getBadgeText(true)}
                </div>

                {/* Broadcast-style Lower-Third Live Caption & Audio Bars */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent pt-10 pb-3 px-3">
                  {state === 'speaking' && (
                    <div className="flex items-end justify-center gap-1 h-5 mb-2">
                      {SPECTRUM_DELAYS.map((d, i) => (
                        <span
                          key={i}
                          style={{ animationDelay: `${d}s` }}
                          className="w-1 h-full rounded-full bg-emerald-400 voice-bar"
                        />
                      ))}
                    </div>
                  )}
                  <div className={`text-sm font-bold text-white ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                    {uiLang === 'bn' ? activePersona.nameBn : activePersona.nameEn}
                  </div>
                  <div className="text-[11px] text-emerald-300">{activePersona.roleLabel}</div>
                </div>
              </div>

              {/* Right Controls & Presenter Switcher */}
              <div className="flex flex-col justify-between gap-3">
                <div className="space-y-3">
                  <div className={`text-xs font-bold uppercase tracking-wider text-slate-500 ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                    {uiLang === 'bn' ? 'AI প্রেজেন্টার নির্বাচন করুন' : 'Select Live AI Presenter'}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {avatars.map((av) => {
                      const active = voiceConfig.gender === av.gender;
                      return (
                        <button
                          key={av.gender}
                          onClick={() => onSelectGender(av.gender)}
                          className={`flex items-center gap-2 p-2 rounded-2xl border text-left transition ${
                            active
                              ? 'bg-white border-emerald-600 ring-2 ring-emerald-500/20 shadow-sm'
                              : 'bg-[#FAF9F5] border-[#E2DED3] hover:border-[#C5C0B2]'
                          }`}
                        >
                          <img
                            src={av.img}
                            alt={av.nameEn}
                            className="w-11 h-11 rounded-xl object-cover object-top shrink-0"
                          />
                          <div className="min-w-0">
                            <div className={`text-xs font-bold text-slate-900 truncate ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                              {uiLang === 'bn' ? (av.gender === 'female' ? 'নুসরাত' : 'আরিফ') : (av.gender === 'female' ? 'Clara' : 'Marcus')}
                            </div>
                            <div className="text-[10px] text-slate-500 truncate">
                              {av.gender === 'female' ? '♀ Female' : '♂ Male'}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {liveCaption && (
                    <div
                      className={`rounded-2xl bg-white border border-[#E5E2D9] p-3.5 text-sm text-slate-800 leading-relaxed max-h-36 overflow-y-auto ${
                        uiLang === 'bn' ? 'font-bangla' : ''
                      }`}
                    >
                      “{liveCaption}”
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => onToggleMicForGender(voiceConfig.gender)}
                      className={`inline-flex items-center justify-center gap-2 py-3 rounded-2xl text-xs sm:text-sm font-semibold transition btn-dark-contrast ${
                        state === 'listening'
                          ? 'bg-rose-600 text-white animate-pulse'
                          : 'bg-slate-900 text-white hover:bg-slate-800'
                      }`}
                    >
                      {state === 'listening' ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                      <span>{state === 'listening' ? (uiLang === 'bn' ? 'শোনা বন্ধ' : 'Stop Mic') : (uiLang === 'bn' ? 'কমান্ড বলুন' : 'Speak Command')}</span>
                    </button>
                    <button
                      onClick={() => onGreetOrStop(voiceConfig.gender)}
                      className="inline-flex items-center justify-center gap-2 py-3 rounded-2xl text-xs sm:text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition"
                    >
                      {state === 'speaking' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      <span>{state === 'speaking' ? (uiLang === 'bn' ? 'থামুন' : 'Stop') : (uiLang === 'bn' ? 'ভয়েস শুনুন' : 'Voice Greet')}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        setExpanded(false);
                        onRunAllDesks();
                      }}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-900 border border-emerald-300 hover:bg-emerald-100 transition"
                    >
                      <Zap className="w-3.5 h-3.5 text-emerald-700 fill-current" />
                      <span>{uiLang === 'bn' ? 'সব ৫টি ডেস্ক চালান' : 'Run ALL 5 Desks'}</span>
                    </button>
                    <button
                      onClick={onToggleLanguage}
                      className="py-2.5 rounded-xl bg-white border border-[#DFDBD0] text-slate-800 hover:border-emerald-500 text-xs font-semibold font-bangla"
                    >
                      {voiceConfig.language === 'bn' ? 'Switch to English' : 'বাংলায় বলুন'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
