import React, { useState } from 'react';
import { ExternalLink, Link2, Sparkles, Trash2, CheckCircle2 } from 'lucide-react';
import { SocialMediaButtonEntry, SocialPlatformId } from '../types/banking';

export interface SocialPlatformMeta {
  id: SocialPlatformId;
  label: string;
  placeholder: string;
  bgHex: string;
  hoverHex: string;
  badgeIcon: string;
}

export const SOCIAL_PLATFORMS: SocialPlatformMeta[] = [
  {
    id: 'facebook',
    label: 'Facebook',
    placeholder: 'https://facebook.com/yourpage',
    bgHex: '#1877F2',
    hoverHex: '#1464CC',
    badgeIcon: 'f',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    placeholder: 'https://youtube.com/@yourchannel',
    bgHex: '#DC2626',
    hoverHex: '#B91C1C',
    badgeIcon: '▶',
  },
  {
    id: 'twitter',
    label: 'Twitter',
    placeholder: 'https://twitter.com/yourhandle or https://x.com/yourhandle',
    bgHex: '#0284C7',
    hoverHex: '#0369A1',
    badgeIcon: '𝕏',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    placeholder: 'https://wa.me/88017... or phone number',
    bgHex: '#16A34A',
    hoverHex: '#15803D',
    badgeIcon: 'WA',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    placeholder: 'https://t.me/yourusername or @username',
    bgHex: '#0088CC',
    hoverHex: '#006EA6',
    badgeIcon: '✈',
  },
];

export function normalizeSocialUrl(platform: SocialPlatformId, rawInput: string): string {
  const val = rawInput.trim();
  if (!val) return '';
  if (/^https?:\/\//i.test(val)) return val;

  if (platform === 'whatsapp') {
    const digits = val.replace(/[^0-9]/g, '');
    if (digits.length >= 8 && !val.includes('.')) {
      const normalizedDigits = digits.startsWith('01') && digits.length === 11 ? `88${digits}` : digits;
      return `https://wa.me/${normalizedDigits}`;
    }
  }
  if (platform === 'telegram') {
    if (val.startsWith('@')) return `https://t.me/${val.slice(1)}`;
    if (!val.includes('.') && !val.includes('/')) return `https://t.me/${val}`;
  }
  if (platform === 'twitter' && val.startsWith('@')) {
    return `https://x.com/${val.slice(1)}`;
  }
  if (platform === 'youtube' && val.startsWith('@')) {
    return `https://youtube.com/${val}`;
  }
  return `https://${val}`;
}

interface GeneratorProps {
  buttons: SocialMediaButtonEntry[];
  onChangeButtons: (next: SocialMediaButtonEntry[]) => void;
  onNotify: (msg: string) => void;
}

export function SocialMediaGeneratorCard({ buttons, onChangeButtons, onNotify }: GeneratorProps) {
  const [drafts, setDrafts] = useState<Record<SocialPlatformId, string>>(() => {
    const map: Record<SocialPlatformId, string> = {
      facebook: '',
      youtube: '',
      twitter: '',
      whatsapp: '',
      telegram: '',
    };
    for (const b of buttons) {
      map[b.platform] = b.url;
    }
    return map;
  });

  const handleGenerate = (platform: SocialPlatformId) => {
    const raw = drafts[platform]?.trim() || '';
    const meta = SOCIAL_PLATFORMS.find((p) => p.id === platform)!;
    if (!raw) {
      onNotify(`Please enter your ${meta.label} link first, then click Generate.`);
      return;
    }
    const url = normalizeSocialUrl(platform, raw);
    setDrafts((prev) => ({ ...prev, [platform]: url }));

    const nextEntry: SocialMediaButtonEntry = {
      platform,
      url,
      generatedAt: new Date().toISOString().slice(0, 10),
    };
    const filtered = buttons.filter((b) => b.platform !== platform);
    // Keep platform order consistent
    const merged = [...filtered, nextEntry].sort(
      (a, b) =>
        SOCIAL_PLATFORMS.findIndex((p) => p.id === a.platform) -
        SOCIAL_PLATFORMS.findIndex((p) => p.id === b.platform)
    );
    onChangeButtons(merged);
    onNotify(`✅ Generated "${meta.label}" button & saved permanently to Drive E:\\!`);
  };

  const handleRemove = (platform: SocialPlatformId) => {
    const meta = SOCIAL_PLATFORMS.find((p) => p.id === platform)!;
    onChangeButtons(buttons.filter((b) => b.platform !== platform));
    setDrafts((prev) => ({ ...prev, [platform]: '' }));
    onNotify(`Removed ${meta.label} button.`);
  };

  return (
    <section className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-6 space-y-5 mb-16">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE4] pb-3.5">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-orange-700 flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5" />
            Social Media Quick-Button Generator
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
            Add Your Social Media Links
          </h3>
          <p className="text-xs text-slate-600">
            Paste any link below and click <strong>Generate</strong> to create your live clickable Facebook, YouTube, Twitter, WhatsApp, and Telegram buttons (saved to Drive E:\).
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
          {buttons.length} / 5 Generated
        </span>
      </div>

      {/* LIVE GENERATED SOCIAL MEDIA BUTTONS SHOWCASE */}
      {buttons.length > 0 && (
        <div className="rounded-2xl bg-[#FAF9F5] border-2 border-emerald-500/35 p-4 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Your Generated Social Media Buttons (Click to Open)
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {buttons.map((entry) => {
              const meta = SOCIAL_PLATFORMS.find((p) => p.id === entry.platform);
              if (!meta) return null;
              return (
                <div key={entry.platform} className="inline-flex items-center gap-1">
                  <a
                    href={entry.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ backgroundColor: meta.bgHex, color: '#ffffff' }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white btn-dark-contrast shadow-sm hover:opacity-95 transition"
                    title={entry.url}
                  >
                    <span
                      className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-white/20 text-xs font-extrabold"
                      style={{ color: '#ffffff' }}
                    >
                      {meta.badgeIcon}
                    </span>
                    <span style={{ color: '#ffffff' }}>{meta.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-90" style={{ color: '#ffffff' }} />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleRemove(entry.platform)}
                    className="p-2 rounded-xl bg-white border border-[#E5E2D9] text-rose-600 hover:bg-rose-50 hover:border-rose-300 transition"
                    title={`Remove ${meta.label} button`}
                    aria-label={`Remove ${meta.label} button`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5 PLATFORM INPUT ROWS: FACEBOOK, YOUTUBE, TWITTER, WHATSAPP, TELEGRAM */}
      <div className="space-y-3">
        {SOCIAL_PLATFORMS.map((platform) => {
          const existing = buttons.find((b) => b.platform === platform.id);
          return (
            <div
              key={platform.id}
              className="grid grid-cols-1 sm:grid-cols-[150px_1fr_auto] items-center gap-2.5 rounded-2xl bg-[#FAF9F5] border border-[#E5E2D9] p-3"
            >
              <div className="flex items-center gap-2.5">
                <span
                  style={{ backgroundColor: platform.bgHex, color: '#ffffff' }}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-extrabold shrink-0 shadow-2xs"
                >
                  {platform.badgeIcon}
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 text-sm">{platform.label}</div>
                  {existing && (
                    <span className="text-[10px] font-bold text-emerald-700">✓ Button Active</span>
                  )}
                </div>
              </div>

              <input
                type="text"
                value={drafts[platform.id] ?? ''}
                onChange={(e) => setDrafts((prev) => ({ ...prev, [platform.id]: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleGenerate(platform.id);
                  }
                }}
                placeholder={platform.placeholder}
                className="w-full rounded-xl bg-white border border-[#D8D4C8] px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
              />

              <button
                type="button"
                onClick={() => handleGenerate(platform.id)}
                style={{ backgroundColor: platform.bgHex, color: '#ffffff' }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white btn-dark-contrast hover:opacity-95 shadow-xs transition whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
                <span style={{ color: '#ffffff' }}>
                  {existing ? `Update ${platform.label}` : 'Generate'}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Compact strip rendered in the Left Sidebar or Home Page whenever the user has generated social buttons
 */
export function GeneratedSocialButtonsStrip({
  buttons,
  compact = false,
}: {
  buttons: SocialMediaButtonEntry[];
  compact?: boolean;
}) {
  if (!buttons || buttons.length === 0) return null;
  return (
    <div className={compact ? 'space-y-1.5' : 'flex flex-wrap items-center gap-2'}>
      {compact && (
        <div className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          My Social Media
        </div>
      )}
      <div className="flex flex-wrap gap-1.5">
        {buttons.map((entry) => {
          const meta = SOCIAL_PLATFORMS.find((p) => p.id === entry.platform);
          if (!meta) return null;
          return (
            <a
              key={entry.platform}
              href={entry.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{ backgroundColor: meta.bgHex, color: '#ffffff' }}
              className={`inline-flex items-center gap-1.5 rounded-xl font-bold text-white btn-dark-contrast shadow-2xs hover:opacity-95 transition ${
                compact ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm'
              }`}
              title={`Open ${meta.label}: ${entry.url}`}
            >
              <span style={{ color: '#ffffff' }}>{meta.badgeIcon}</span>
              <span style={{ color: '#ffffff' }}>{meta.label}</span>
              <ExternalLink className="w-3 h-3 opacity-90" style={{ color: '#ffffff' }} />
            </a>
          );
        })}
      </div>
    </div>
  );
}
