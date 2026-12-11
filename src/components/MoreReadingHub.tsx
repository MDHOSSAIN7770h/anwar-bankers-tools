import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Search,
  Volume2,
  Copy,
  Download,
  ShieldCheck,
  FileText,
  Cpu,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import {
  CPU_BANKING_OPERATIONS_POINTS,
  EKYC_GUIDELINES_POINTS,
  EUCP_2_1_ARTICLES,
  UCP_600_ARTICLES,
  UcpArticle,
} from '../data/ucpEkycKnowledge';
import { UiLanguage } from '../data/bilingualText';
import { VoiceConfig, speakText } from '../engine/voiceEngine';

interface Props {
  uiLang: UiLanguage;
  voiceConfig: VoiceConfig;
  onNotify: (msg: string) => void;
}

type ReadingTab = 'ucp600' | 'ekyc' | 'cpu_ops';

const UCP_CATEGORIES: ('All' | UcpArticle['category'])[] = [
  'All',
  'General & Definitions',
  'Obligations & Amendments',
  'Examination & Discrepancies',
  'Commercial & Transport Docs',
  'Insurance, Tolerances & Claims',
  'Disclaimers & Transfer',
];

export function MoreReadingHub({ uiLang, voiceConfig, onNotify }: Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<ReadingTab>('ucp600');
  const [ucpCat, setUcpCat] = useState<'All' | UcpArticle['category']>('All');
  const [query, setQuery] = useState('');

  const filteredUcp = useMemo(() => {
    const q = query.trim().toLowerCase();
    return UCP_600_ARTICLES.filter((art) => {
      if (ucpCat !== 'All' && art.category !== ucpCat) return false;
      if (!q) return true;
      return (
        art.number.toLowerCase().includes(q) ||
        art.title.toLowerCase().includes(q) ||
        art.titleBn.toLowerCase().includes(q) ||
        art.points.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [ucpCat, query]);

  const filteredEucp = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return EUCP_2_1_ARTICLES;
    return EUCP_2_1_ARTICLES.filter(
      (a) =>
        a.number.toLowerCase().includes(q) ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredEkyc = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return EKYC_GUIDELINES_POINTS;
    return EKYC_GUIDELINES_POINTS.filter(
      (grp) =>
        grp.title.toLowerCase().includes(q) ||
        grp.titleBn.toLowerCase().includes(q) ||
        grp.tag.toLowerCase().includes(q) ||
        grp.points.some((p) => p.toLowerCase().includes(q))
    );
  }, [query]);

  const buildFullExportText = () => {
    const lines: string[] = [];
    lines.push('====================================================================');
    lines.push('ANWAR AI — BANK AI AGENT • MORE READING REFERENCE GUIDE');
    lines.push('1) UCP 600 (ICC Publication No. 600 — Latest All 39 Articles)');
    lines.push('2) eUCP Version 2.1 (Latest Electronic Supplement — e1 to e14)');
    lines.push('3) Bangladesh Bank / BFIU e-KYC Guidelines (Point-by-Point)');
    lines.push('4) Central Payment Unit (CPU) & ICT Security Controls');
    lines.push('====================================================================\n');

    lines.push('--- PART 1: UCP 600 (ALL 39 ARTICLES) ---\n');
    for (const a of UCP_600_ARTICLES) {
      lines.push(`${a.number}: ${a.title} (${a.titleBn})`);
      for (const pt of a.points) {
        lines.push(`  • ${pt}`);
      }
      lines.push('');
    }

    lines.push('\n--- PART 2: eUCP VERSION 2.1 (ARTICLES e1–e14) ---\n');
    for (const e of EUCP_2_1_ARTICLES) {
      lines.push(`Article ${e.number}: ${e.title}`);
      lines.push(`  • ${e.summary}\n`);
    }

    lines.push('\n--- PART 3: e-KYC GUIDELINES (BANGLADESH BANK / BFIU — POINTS) ---\n');
    for (const g of EKYC_GUIDELINES_POINTS) {
      lines.push(`${g.number}. ${g.title} [${g.tag}]`);
      for (const pt of g.points) {
        lines.push(`  • ${pt}`);
      }
      lines.push('');
    }

    lines.push('\n--- PART 4: CPU (CENTRAL PAYMENT UNIT & ICT SECURITY) ---\n');
    for (const c of CPU_BANKING_OPERATIONS_POINTS) {
      lines.push(`${c.number}. ${c.title} [${c.tag}]`);
      for (const pt of c.points) {
        lines.push(`  • ${pt}`);
      }
      lines.push('');
    }

    return lines.join('\n');
  };

  const handleDownloadGuide = () => {
    const content = buildFullExportText();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ANWAR_AI_UCP600_eUCP2.1_eKYC_Complete_Guide.txt';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded complete UCP 600 (39 Articles) + eUCP v2.1 + e-KYC Guide!');
  };

  const handleCopyGuide = () => {
    navigator.clipboard?.writeText(buildFullExportText());
    onNotify('Copied complete UCP 600 (All 39 Articles) + e-KYC Points to clipboard!');
  };

  return (
    <section className="rounded-3xl border border-[#DFDBD0] bg-white shadow-sm overflow-hidden">
      {/* Primary Prominent Home Page Button: MORE READING */}
      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-[#FFF7ED] via-white to-[#FAF9F5]">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-800 border border-orange-200 mb-1">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>
              {uiLang === 'bn'
                ? 'সর্বশেষ ব্যাংকিং রেফারেন্স লাইব্রেরি'
                : 'LATEST BANKING REFERENCE LIBRARY'}
            </span>
          </div>
          <h2 className={`font-bold text-slate-900 leading-snug ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
            {uiLang === 'bn'
              ? 'সর্বশেষ UCP 600 (CPU — সকল ৩৯টি আর্টিকেল) + eUCP v2.1 + e-KYC পয়েন্ট গাইড'
              : 'Latest UCP 600 (CPU — All 39 Articles) + eUCP v2.1 + e-KYC Points'}
          </h2>
          <p className={`text-xs sm:text-sm text-slate-600 mt-0.5 ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
            {uiLang === 'bn'
              ? 'আইসিসি UCP 600 এর ১ থেকে ৩৯ নম্বর সকল আর্টিকেল, eUCP v2.1 (e1–e14), বাংলাদেশ ব্যাংক e-KYC নীতিমালা ও Central Payment Unit (CPU) পয়েন্ট আকারে পড়ুন।'
              : 'Read all 39 official ICC UCP 600 Articles (Art. 1–39), eUCP v2.1 (e1–e14), Bangladesh Bank / BFIU e-KYC Guidelines, and CPU Banking Operations in structured points.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          style={{ backgroundColor: '#ea580c', color: '#ffffff' }}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm sm:text-base font-bold bg-gradient-to-r from-orange-600 to-amber-500 text-white btn-dark-contrast hover:from-orange-700 hover:to-amber-600 shadow-sm transition shrink-0"
        >
          <BookOpen className="w-5 h-5 shrink-0" style={{ color: '#ffffff' }} />
          <span style={{ color: '#ffffff' }}>
            {open
              ? uiLang === 'bn'
                ? 'আরও পড়ুন বন্ধ করুন'
                : 'Hide More Reading'
              : uiLang === 'bn'
                ? 'আরও পড়ুন (More Reading)'
                : 'More Reading'}
          </span>
          {open ? (
            <ChevronUp className="w-5 h-5 shrink-0" style={{ color: '#ffffff' }} />
          ) : (
            <ChevronDown className="w-5 h-5 shrink-0" style={{ color: '#ffffff' }} />
          )}
        </button>
      </div>

      {/* Expandable Full Reference Reader */}
      {open && (
        <div className="border-t border-[#E5E2D9] p-4 sm:p-6 space-y-4 bg-[#FCFBF8]">
          {/* Tabs + Copy / Download Actions */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTab('ucp600')}
                style={tab === 'ucp600' ? { backgroundColor: '#ea580c', color: '#ffffff' } : undefined}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition ${
                  tab === 'ucp600'
                    ? 'bg-orange-600 text-white border-orange-600 btn-dark-contrast'
                    : 'bg-white text-slate-800 border-[#DFDBD0] hover:border-orange-300'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>UCP 600 / CPU (All 39 Articles + eUCP 2.1)</span>
              </button>

              <button
                type="button"
                onClick={() => setTab('ekyc')}
                style={tab === 'ekyc' ? { backgroundColor: '#059669', color: '#ffffff' } : undefined}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition ${
                  tab === 'ekyc'
                    ? 'bg-emerald-600 text-white border-emerald-600 btn-dark-contrast'
                    : 'bg-white text-slate-800 border-[#DFDBD0] hover:border-emerald-300'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>e-KYC Guidelines (Points)</span>
              </button>

              <button
                type="button"
                onClick={() => setTab('cpu_ops')}
                style={tab === 'cpu_ops' ? { backgroundColor: '#0f172a', color: '#ffffff' } : undefined}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition ${
                  tab === 'cpu_ops'
                    ? 'bg-slate-900 text-white border-slate-900 btn-dark-contrast'
                    : 'bg-white text-slate-800 border-[#DFDBD0] hover:border-slate-400'
                }`}
              >
                <Cpu className="w-4 h-4 shrink-0" />
                <span>CPU (Central Payment & ICT)</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyGuide}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white text-slate-800 border border-[#D8D4C8] hover:bg-[#EFECE4]"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy All
              </button>
              <button
                type="button"
                onClick={handleDownloadGuide}
                style={{ backgroundColor: '#059669', color: '#ffffff' }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white btn-dark-contrast hover:bg-emerald-700"
              >
                <Download className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
                <span style={{ color: '#ffffff' }}>Download .txt</span>
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                tab === 'ucp600'
                  ? 'Search UCP 600 / eUCP articles (e.g. Article 14, Bill of Lading, Insurance, 110%, Refusal, Transferable)...'
                  : 'Search e-KYC & CPU points (e.g. Simplified, 1,00,000, NID, Biometric, NRB, PEP, Fallback, Retention)...'
              }
              className="w-full rounded-2xl bg-white border border-[#DFDBD0] pl-10 pr-4 py-2.5 text-slate-900 focus:outline-none focus:border-orange-500"
            />
          </div>

          {/* TAB 1: UCP 600 (ALL 39 ARTICLES) + eUCP v2.1 (e1–e14) */}
          {tab === 'ucp600' && (
            <div className="space-y-4">
              {/* Category Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {UCP_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setUcpCat(cat)}
                    style={ucpCat === cat ? { backgroundColor: '#ea580c', color: '#ffffff' } : undefined}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition ${
                      ucpCat === cat
                        ? 'bg-orange-600 text-white border-orange-600 btn-dark-contrast'
                        : 'bg-white text-slate-700 border-[#DFDBD0] hover:border-orange-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Count Badge */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
                <span>
                  Showing <strong className="text-orange-700">{filteredUcp.length}</strong> of{' '}
                  <strong>39</strong> Official UCP 600 Articles (ICC Publication No. 600 — Latest Edition)
                </span>
                <span className="font-mono text-[11px] text-emerald-700">
                  + eUCP Version 2.1 (e1–e14 Electronic Supplement) below
                </span>
              </div>

              {/* All 39 UCP 600 Articles Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {filteredUcp.map((art) => (
                  <article
                    key={art.number}
                    className="rounded-2xl border border-[#E2DED3] bg-white p-4 space-y-2 shadow-2xs hover:border-orange-300 transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span
                            style={{ backgroundColor: '#ea580c', color: '#ffffff' }}
                            className="px-2 py-0.5 rounded-lg font-mono text-[11px] font-bold bg-orange-600 text-white"
                          >
                            {art.number}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F4F2EC] text-slate-700 border border-[#E5E2D9]">
                            {art.category}
                          </span>
                        </div>
                        <h3 className="font-bold text-slate-900 leading-snug">{art.title}</h3>
                        <div className="text-xs font-semibold text-orange-800 font-bangla mt-0.5">
                          {art.titleBn}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakText(`${art.number}: ${art.title}. ${art.points.join(' ')}`, voiceConfig)
                        }
                        className="p-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 shrink-0"
                        title={`Listen to ${art.number}`}
                        aria-label={`Listen to ${art.number}`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <ul className="space-y-1.5 pt-1 border-t border-[#F0EDE5]">
                      {art.points.map((pt, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-slate-800">
                          <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0 mt-1" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>

              {/* eUCP Version 2.1 Electronic Supplement (e1–e14) */}
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                      ICC Electronic Supplement • Latest Edition (MLETR-Aligned)
                    </span>
                    <h3 className="font-bold text-slate-900">
                      eUCP Version 2.1 — All 14 Electronic Presentation Articles (e1 – e14)
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {filteredEucp.map((e) => (
                    <div
                      key={e.number}
                      className="rounded-xl bg-white border border-emerald-200/80 p-3 space-y-1"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          style={{ backgroundColor: '#059669', color: '#ffffff' }}
                          className="px-2 py-0.5 rounded-md font-mono text-[11px] font-bold bg-emerald-600 text-white"
                        >
                          Article {e.number}
                        </span>
                        <span className="font-bold text-slate-900 text-sm">{e.title}</span>
                      </div>
                      <p className="text-slate-700">{e.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: BANGLADESH BANK / BFIU e-KYC GUIDELINES (WRITTEN AS POINTS) */}
          {tab === 'ekyc' && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm text-emerald-950 flex flex-wrap items-center justify-between gap-2">
                <span className={uiLang === 'bn' ? 'font-bangla font-semibold' : 'font-semibold'}>
                  {uiLang === 'bn'
                    ? 'বাংলাদেশ ব্যাংক / বিএফআইইউ e-KYC নীতিমালা — সম্পূর্ণ পয়েন্ট-বাই-পয়েন্ট গাইড (Simplified ও Regular e-KYC)'
                    : 'Bangladesh Bank / BFIU e-KYC Guidelines — Complete Point-by-Point Operational Guide'}
                </span>
                <span className="font-mono text-[11px] font-bold text-emerald-800">
                  8 Core Pillars • 27 Compliance Points
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {filteredEkyc.map((grp) => (
                  <div
                    key={grp.id}
                    className="rounded-2xl border border-[#E2DED3] bg-white p-4 space-y-2.5 shadow-2xs hover:border-emerald-300 transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span
                            style={{ backgroundColor: '#059669', color: '#ffffff' }}
                            className="px-2 py-0.5 rounded-lg font-mono text-[11px] font-bold bg-emerald-600 text-white"
                          >
                            Point {grp.number}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            {grp.tag}
                          </span>
                        </div>
                        <h3 className="font-bold text-slate-900 leading-snug">{grp.title}</h3>
                        <div className="text-xs font-semibold text-emerald-800 font-bangla mt-0.5">
                          {grp.titleBn}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakText(`${grp.title}. ${grp.points.join(' ')}`, voiceConfig)
                        }
                        className="p-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 shrink-0"
                        title={`Listen to ${grp.title}`}
                        aria-label={`Listen to ${grp.title}`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <ul className="space-y-1.5 pt-1 border-t border-[#F0EDE5]">
                      {grp.points.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2 text-slate-800">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: CPU IN BANKING OPERATIONS (CENTRAL PAYMENT UNIT & ICT SECURITY) */}
          {tab === 'cpu_ops' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {CPU_BANKING_OPERATIONS_POINTS.map((grp) => (
                <div
                  key={grp.id}
                  className="rounded-2xl border border-[#E2DED3] bg-white p-4 space-y-2.5 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-50 text-orange-800 border border-orange-200 mb-1">
                        {grp.tag}
                      </span>
                      <h3 className="font-bold text-slate-900 leading-snug">{grp.title}</h3>
                      <div className="text-xs font-semibold text-orange-800 font-bangla mt-0.5">
                        {grp.titleBn}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(`${grp.title}. ${grp.points.join(' ')}`, voiceConfig)
                      }
                      className="p-2 rounded-xl bg-orange-50 text-orange-800 border border-orange-200 hover:bg-orange-100 shrink-0"
                      title={`Listen to ${grp.title}`}
                      aria-label={`Listen to ${grp.title}`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <ul className="space-y-1.5 pt-1 border-t border-[#F0EDE5]">
                    {grp.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2 text-slate-800">
                        <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0 mt-1" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
