import React, { useRef, useState } from 'react';
import {
  BookOpen,
  FileText,
  FileSpreadsheet,
  PenTool,
  ListChecks,
  ScanText,
  Upload,
  Camera,
  Mic,
  MicOff,
  Sparkles,
  Copy,
  Download,
  Share2,
  Printer,
  Volume2,
  VolumeX,
  HardDrive,
  Loader2,
  CheckCircle2,
  MessageCircle,
  Mail,
  Trash2,
  Globe,
  ExternalLink,
  Eye,
  Edit3,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import { UiLanguage } from '../data/bilingualText';
import {
  VoiceConfig,
  resolveDialect,
  speakText,
  startVoiceRecognition,
  stopSpeaking,
  SpeechRecognitionHandle,
} from '../engine/voiceEngine';
import {
  FREE_AI_MODEL_CATALOG,
  FreeAiApiKeys,
  FreeAiModelOption,
  stripUnwantedSymbols,
} from '../engine/freeAiModels';
import {
  MultimodalAttachment,
  readFileAsAttachment,
} from '../engine/proBankingBrain';
import {
  ExternalStorageStatus,
  saveDocumentToExternalDrive,
} from '../engine/externalStorage';
import { WebReference } from '../engine/dynamicJobExecutor';
import { SavedCompletedTask } from '../types/banking';

export type StudyFormatMode =
  | 'note'
  | 'hand-note'
  | 'summary'
  | 'doc-file'
  | 'pdf-sheet'
  | 'picture-to-text';

interface Props {
  uiLang: UiLanguage;
  voiceConfig: VoiceConfig;
  selectedAiModelId: string;
  freeAiKeys: FreeAiApiKeys;
  onRecordCompletedTask: (task: Omit<SavedCompletedTask, 'id' | 'taskNumber' | 'timestamp'>) => void;
  onSubmitBookRequest: (bookOrContentName: string, details?: string) => void;
  onStorageStatusUpdate: (st: ExternalStorageStatus) => void;
  onNotify: (msg: string) => void;
}

const STUDY_MODES: {
  id: StudyFormatMode;
  labelEn: string;
  labelBn: string;
  descEn: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'note',
    labelEn: 'Study Note',
    labelBn: 'স্টাডি নোট',
    descEn: 'Structured lecture & exam note with examples & Q&A',
    icon: BookOpen,
  },
  {
    id: 'hand-note',
    labelEn: 'Hand Note',
    labelBn: 'হ্যান্ড নোট',
    descEn: 'Crisp exam-ready notebook points & memory triggers',
    icon: PenTool,
  },
  {
    id: 'summary',
    labelEn: 'Summary',
    labelBn: 'সারসংক্ষেপ',
    descEn: 'High-density 1-page revision summary & key takeaways',
    icon: ListChecks,
  },
  {
    id: 'doc-file',
    labelEn: 'DOC File',
    labelBn: 'ডক ফাইল (.doc)',
    descEn: 'Formatted Word document / assignment / essay export',
    icon: FileText,
  },
  {
    id: 'pdf-sheet',
    labelEn: 'PDF Sheet',
    labelBn: 'পিডিএফ (.pdf)',
    descEn: 'Print-ready A4 PDF study handout & question bank',
    icon: FileSpreadsheet,
  },
  {
    id: 'picture-to-text',
    labelEn: 'Picture to Text',
    labelBn: 'ছবি থেকে লেখা',
    descEn: 'Extract book page / whiteboard photo into clean notes',
    icon: ScanText,
  },
];

const QUICK_STUDY_TOPICS: { label: string; mode: StudyFormatMode; prompt: string }[] = [
  {
    label: '📘 Deemed LC Hand Note',
    mode: 'hand-note',
    prompt: 'Deemed LC (Deemed Export Letter of Credit) in Bangladesh Banking — meaning, eligibility, Bangladesh Bank GFET rules, Deemed LC vs Ordinary LC comparison, and exam traps',
  },
  {
    label: '📘 UCP 600 Exam Hand Note',
    mode: 'hand-note',
    prompt: 'UCP 600 (Key Articles 1-39, 5-banking-day examination rule, Art. 16 refusal notice, Art. 28 110% insurance, Art. 38 transferable credits) for JAIBB / AIBB banking exam',
  },
  {
    label: '🌐 FERA 1947 & FX Summary',
    mode: 'summary',
    prompt: 'Foreign Exchange Regulation Act (FERA) 1947, Section 12 export repatriation (120 days), IMP/EXP forms, and Bangladesh Bank travel quota',
  },
  {
    label: '☪️ Islamic Banking Study Note',
    mode: 'note',
    prompt: 'Islamic Banking modes (Bai-Murabaha, Mudarabah, Musharakah, HPSM, Ijarah, Charity Fund treatment) under Bangladesh Bank IBRPD guidelines',
  },
  {
    label: '🛡️ e-KYC & AML DOC Assignment',
    mode: 'doc-file',
    prompt: 'Bangladesh Bank BFIU e-KYC Guidelines (Simplified vs Regular e-KYC, NID biometric matching, Risk Grading, STR/CTR reporting)',
  },
  {
    label: '📑 Basel III LCR & NSFR PDF Sheet',
    mode: 'pdf-sheet',
    prompt: 'Basel III Capital Adequacy, Liquidity Coverage Ratio (LCR), Net Stable Funding Ratio (NSFR), and Loan Classification rules',
  },
];

// ============================================================================
// Clean Markdown / Prose Normalizer + Rich Structured Parser (Tables, Headings,
// Bold Spans, Callouts, Bullet & Numbered Lists — ZERO raw `\n` or `**`!)
// ============================================================================

function normalizeText(raw: string): string {
  return String(raw || '')
    .replace(/\\r\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '  ')
    .replace(/\\"/g, '"')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function stripMarkdownForPlainCopy(md: string): string {
  const preClean = normalizeText(md)
    .replace(/^\|[\s\-:|]+\|$/gm, '')
    .replace(/^\|(.+)\|$/gm, (_, row) =>
      row
        .split('|')
        .map((c: string) => c.trim())
        .join('   ')
    );
  return stripUnwantedSymbols(preClean, { allowSocialMediaSymbols: false });
}

type ParsedBlock =
  | { type: 'h1'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'callout'; kind: 'caution' | 'tip'; label: string; text: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: { num: string; text: string }[] }
  | { type: 'p'; text: string };

function parseStudyBlocks(rawContent: string): ParsedBlock[] {
  const clean = normalizeText(rawContent);
  const lines = clean.split('\n');
  const blocks: ParsedBlock[] = [];
  let i = 0;

  const isTableSeparator = (l: string) => /^\s*\|?[\s:\-]{3,}(\|[\s:\-]{2,})+\|?\s*$/.test(l);
  const splitRow = (l: string) =>
    l
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((c) => c.trim());

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line || /^={5,}$|^-{5,}$/.test(line)) {
      i++;
      continue;
    }

    // Markdown Table detection
    if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && !isTableSeparator(lines[i])) {
        const r = splitRow(lines[i]);
        if (r.some(Boolean)) rows.push(r);
        i++;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Headings
    if (/^#\s+/.test(line)) {
      blocks.push({ type: 'h1', text: line.replace(/^#\s+/, '').replace(/\*\*/g, '').trim() });
      i++;
      continue;
    }
    if (/^##\s+/.test(line)) {
      blocks.push({ type: 'h2', text: line.replace(/^##\s+/, '').replace(/\*\*/g, '').trim() });
      i++;
      continue;
    }
    if (/^###\s+/.test(line)) {
      blocks.push({ type: 'h3', text: line.replace(/^###\s+/, '').replace(/\*\*/g, '').trim() });
      i++;
      continue;
    }

    // Exam Caution / Tip / Memory Hook / Key Rule Callout
    const calloutMatch = line.match(
      /^(?:[-•*]\s*)?\*\*(Exam Caution|Caution|Warning|Common Exam Trap|Key Rule|Important|Memory Hook|Memory Trick|Tip|Note|TL;DR|Definition)[:\s]*\*\*\s*(.+)$/i
    );
    if (calloutMatch) {
      const label = calloutMatch[1].trim();
      const kind = /caution|warning|trap|rule|important/i.test(label) ? 'caution' : 'tip';
      blocks.push({ type: 'callout', kind, label, text: calloutMatch[2].trim() });
      i++;
      continue;
    }

    // Bullet List
    if (/^[-•*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-•*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-•*]\s+/, '').trim());
        i++;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Numbered List (preserves original numbering across blank lines: 1, 2, 3, 4...)
    if (/^\d+[.)]\s+/.test(line)) {
      const items: { num: string; text: string }[] = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        const m = cur.match(/^(\d+)[.)]\s+(.+)$/);
        if (m) {
          items.push({ num: m[1], text: m[2].trim() });
          i++;
        } else if (!cur && i + 1 < lines.length && /^\d+[.)]\s+/.test(lines[i + 1].trim())) {
          i++;
        } else {
          break;
        }
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Standard Paragraph (collect consecutive plain lines)
    const paraLines: string[] = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{1,3}\s+|^[-•*]\s+|^\d+[.)]\s+|^={5,}$|^-{5,}$/.test(lines[i].trim()) &&
      !(lines[i].includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: 'p', text: paraLines.join(' ') });
  }

  return blocks;
}

function renderInlineFormatted(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|https?:\/\/[^\s)]+)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-slate-950">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-slate-800">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-orange-50 text-orange-900 font-mono text-[0.88em] border border-orange-200/70"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sky-700 underline hover:text-sky-900 break-all"
        >
          {part}
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function inlineMdToHtml(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*([^*]+)\*\*/g, '<strong style="color:#0f172a;">$1</strong>')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code style="background:#fff7ed;color:#9a3412;padding:1px 5px;border-radius:4px;">$1</code>')
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#0369a1;">$1</a>');
}

function buildStyledDocumentHtml(
  title: string,
  modeLabel: string,
  content: string,
  isHandNote: boolean,
  references: WebReference[] = []
): string {
  const safeTitle = escapeHtml(title || 'ANWAR AI Study Material');
  const blocks = parseStudyBlocks(content);

  const bodyHtml = blocks
    .map((b) => {
      if (b.type === 'h1') {
        return `<h1 style="color:#0f172a;font-size:19pt;font-weight:800;margin:0 0 12px 0;">${escapeHtml(b.text)}</h1>`;
      }
      if (b.type === 'h2') {
        return `<h2 style="color:#c2410c;border-bottom:2px solid #fed7aa;padding-bottom:4px;margin:20px 0 10px 0;font-size:14.5pt;font-weight:800;">${escapeHtml(b.text)}</h2>`;
      }
      if (b.type === 'h3') {
        return `<h3 style="color:#0f766e;margin:14px 0 6px 0;font-size:12.5pt;font-weight:700;">${escapeHtml(b.text)}</h3>`;
      }
      if (b.type === 'callout') {
        const bg = b.kind === 'caution' ? '#fffbeb' : '#ecfdf5';
        const bd = b.kind === 'caution' ? '#f59e0b' : '#10b981';
        return `<div style="margin:12px 0;padding:10px 14px;border-left:4px solid ${bd};background:${bg};border-radius:6px;"><strong>${escapeHtml(b.label)}:</strong> ${inlineMdToHtml(b.text)}</div>`;
      }
      if (b.type === 'table') {
        const ths = b.headers
          .map((h) => `<th style="background:#fff7ed;color:#9a3412;text-align:left;padding:8px 10px;border:1px solid #fed7aa;font-weight:700;">${inlineMdToHtml(h)}</th>`)
          .join('');
        const trs = b.rows
          .map(
            (r, ri) =>
              `<tr style="background:${ri % 2 === 0 ? '#ffffff' : '#faf9f5'};">${r
                .map((c) => `<td style="padding:7px 10px;border:1px solid #e5e2d9;vertical-align:top;">${inlineMdToHtml(c)}</td>`)
                .join('')}</tr>`
          )
          .join('');
        return `<table style="width:100%;border-collapse:collapse;margin:14px 0;font-size:11pt;"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`;
      }
      if (b.type === 'ul') {
        return `<ul style="margin:8px 0 12px 0;padding-left:22px;">${b.items
          .map((it) => `<li style="margin:5px 0;line-height:1.65;">${inlineMdToHtml(it)}</li>`)
          .join('')}</ul>`;
      }
      if (b.type === 'ol') {
        return `<ol style="margin:8px 0 12px 0;padding-left:22px;">${b.items
          .map((it) => `<li value="${escapeHtml(it.num)}" style="margin:5px 0;line-height:1.65;">${inlineMdToHtml(it.text)}</li>`)
          .join('')}</ol>`;
      }
      return `<p style="margin:8px 0;line-height:1.7;">${inlineMdToHtml(b.text)}</p>`;
    })
    .join('\n');

  const refsHtml =
    references.length > 0
      ? `<div style="margin-top:22px;padding:14px 18px;border:1px solid #bae6fd;border-radius:10px;background:#f0f9ff;">
          <h3 style="margin:0 0 8px 0;color:#0c4a6e;font-size:13pt;">Verified Online References & Sources</h3>
          <ol style="margin:0;padding-left:18px;font-size:10.5pt;line-height:1.6;">
            ${references
              .map(
                (r) =>
                  `<li style="margin-bottom:4px;"><strong>${escapeHtml(r.title)}</strong> (${escapeHtml(r.domain)} • ${escapeHtml(r.sourceType)}) — <a href="${escapeHtml(r.url)}" style="color:#0369a1;">${escapeHtml(r.url)}</a></li>`
              )
              .join('')}
          </ol>
        </div>`
      : '';

  const paperBox = isHandNote
    ? 'background:#fffdf7;border:1px solid #e5e2d9;border-left:5px solid #ea580c;padding:22px 28px;'
    : 'background:#ffffff;border:1px solid #e5e2d9;padding:22px 26px;';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${safeTitle}</title>
  <style>
    @page { size: A4; margin: 16mm; }
    body {
      font-family: 'Hind Siliguri', 'Noto Sans Bengali', 'Segoe UI', Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
      font-size: 11.5pt;
      line-height: 1.65;
      max-width: 840px;
      margin: 0 auto;
      padding: 18px;
    }
    .header {
      background: linear-gradient(90deg, #ea580c, #f59e0b);
      color: #ffffff;
      padding: 16px 22px;
      border-radius: 12px;
      margin-bottom: 18px;
    }
    .badge {
      display: inline-block;
      font-size: 8.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      background: rgba(255,255,255,0.22);
      padding: 3px 10px;
      border-radius: 99px;
      margin-bottom: 6px;
    }
    .title { font-size: 18pt; font-weight: 800; margin: 2px 0 4px 0; }
    .meta { font-size: 9.5pt; opacity: 0.94; }
    .content { border-radius: 12px; ${paperBox} }
    .footer {
      margin-top: 20px;
      padding-top: 10px;
      border-top: 1px solid #cbd5e1;
      font-size: 9pt;
      color: #475569;
      display: flex;
      justify-content: space-between;
    }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="badge">ANWAR AI • STUDY CONTENT (${escapeHtml(modeLabel)})</div>
    <div class="title">${safeTitle}</div>
    <div class="meta">Prepared by ANWAR AI — BANK AI AGENT • ${new Date().toLocaleString()}</div>
  </div>
  <div class="content">${bodyHtml}</div>
  ${refsHtml}
  <div class="footer">
    <span>ANWAR AI — Study Content Studio</span>
    <span>Archived on Drive E:\\AegisDesk-Data</span>
  </div>
</body>
</html>`;
}

export function StudyContentView({
  uiLang,
  voiceConfig,
  selectedAiModelId,
  freeAiKeys,
  onRecordCompletedTask,
  onSubmitBookRequest,
  onStorageStatusUpdate,
  onNotify,
}: Props) {
  const [mode, setMode] = useState<StudyFormatMode>('hand-note');
  const [topic, setTopic] = useState('');
  const [outputLang, setOutputLang] = useState<'en' | 'bn' | 'both'>(uiLang === 'bn' ? 'bn' : 'en');
  const [studyLevel, setStudyLevel] = useState('Banking Diploma / Professional Exam');
  const [attachments, setAttachments] = useState<MultimodalAttachment[]>([]);
  const [generatedTitle, setGeneratedTitle] = useState('');
  const [generatedContent, setGeneratedContent] = useState('');
  const [studyReferences, setStudyReferences] = useState<WebReference[]>([]);
  const [webSearchEnabled, setWebSearchEnabled] = useState(true);
  const [viewMode, setViewMode] = useState<'formatted' | 'edit'>('formatted');
  const [reqBookInput, setReqBookInput] = useState('');
  const [reqDetailsInput, setReqDetailsInput] = useState('');
  const [reqSavedBanner, setReqSavedBanner] = useState(false);
  const [usedModelLabel, setUsedModelLabel] = useState('');
  const [savedDrivePath, setSavedDrivePath] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionHandle | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const activeModeMeta = STUDY_MODES.find((m) => m.id === mode) ?? STUDY_MODES[0];

  const resolveModel = (): FreeAiModelOption => {
    if (selectedAiModelId.startsWith('ollama:')) {
      return {
        id: selectedAiModelId,
        label: `Local Ollama (${selectedAiModelId.slice(7)})`,
        group: 'Zero-Key Instant Free',
        provider: 'ollama',
        modelId: selectedAiModelId.slice(7),
        requiresKey: false,
        badge: 'LOCAL FREE',
      };
    }
    return FREE_AI_MODEL_CATALOG.find((m) => m.id === selectedAiModelId) ?? FREE_AI_MODEL_CATALOG[0];
  };

  const handleAttachFiles = async (fileList: FileList | null, fromCamera = false) => {
    if (!fileList || fileList.length === 0) return;
    const added: MultimodalAttachment[] = [];
    for (const file of Array.from(fileList)) {
      const att = await readFileAsAttachment(file, fromCamera);
      const saved = await saveDocumentToExternalDrive({
        caseId: 'STUDY-CONTENT',
        fileName: att.name,
        docType: att.kind,
        mimeType: att.mimeType,
        sizeBytes: att.sizeBytes,
        base64Data: att.base64Data,
        confidence: 98,
        extractedFields: { source: 'Study Content Studio' },
      });
      if (saved?.status) onStorageStatusUpdate(saved.status);
      added.push(att);
    }
    setAttachments((prev) => [...prev, ...added]);
    if (added.some((a) => a.kind === 'image' || a.kind === 'camera')) {
      setMode('picture-to-text');
    }
    onNotify(`Attached ${added.length} study file(s) & archived to Drive E:\\!`);
  };

  const handleToggleMic = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    setListening(true);
    recognitionRef.current = startVoiceRecognition({
      dialect: resolveDialect(voiceConfig),
      onInterim: () => {},
      onFinal: (txt) => {
        setTopic((prev) => (prev ? `${prev} ${txt}` : txt));
      },
      onEnd: () => setListening(false),
      onError: (err) => {
        setListening(false);
        onNotify(err);
      },
    });
  };

  const handleGenerateStudyMaterial = async (overridePrompt?: string, overrideMode?: StudyFormatMode) => {
    const promptInput = (overridePrompt ?? topic).trim();
    const targetMode = overrideMode ?? mode;
    if (!promptInput && attachments.length === 0) {
      onNotify('Enter a topic, chapter, keywords, or upload a book photo / PDF first.');
      return;
    }

    setBusy(true);
    const modeInfo = STUDY_MODES.find((m) => m.id === targetMode) ?? activeModeMeta;
    const selectedModel = resolveModel();

    try {
      const res = await fetch('/api/study/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: promptInput,
          mode: targetMode,
          outputLang,
          studyLevel,
          webSearchEnabled,
          provider: selectedModel.provider,
          modelId: selectedModel.modelId,
          keys: freeAiKeys,
          attachments: attachments.map((a) => ({
            name: a.name,
            mimeType: a.mimeType,
            base64Data: a.base64Data,
            extractedTextSnippet: a.extractedTextSnippet,
          })),
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.content) {
        if (data.status) onStorageStatusUpdate(data.status);
        const cleanMd = stripUnwantedSymbols(normalizeText(data.content), { allowSocialMediaSymbols: false });
        const refs: WebReference[] = Array.isArray(data.webReferences) ? data.webReferences : [];

        setGeneratedTitle(stripUnwantedSymbols(data.title || `${modeInfo.labelEn}: ${promptInput.slice(0, 60)}`, { allowSocialMediaSymbols: false }));
        setGeneratedContent(cleanMd);
        setStudyReferences(refs);
        setUsedModelLabel(data.usedModel || selectedModel.label);
        setSavedDrivePath(data.savedPath || null);
        setViewMode('formatted');

        onRecordCompletedTask({
          sourceLabel: `Study Content: ${modeInfo.labelEn}`,
          sourceType: 'tool',
          title: data.title || `${modeInfo.labelEn} — ${promptInput.slice(0, 60)}`,
          entityName: studyLevel,
          aiModel: data.usedModel || selectedModel.label,
          instruction: promptInput || `Picture to Text (${modeInfo.labelEn})`,
          outputText: stripMarkdownForPlainCopy(cleanMd),
          savedDrivePath: data.savedPath,
        });
        onNotify(
          refs.length > 0
            ? `✅ Professional ${modeInfo.labelEn} generated with ${refs.length} verified references & saved to Drive E:\\!`
            : `✅ Professional ${modeInfo.labelEn} generated & saved to Drive E:\\!`
        );
      } else {
        onNotify(data.error || 'Could not generate study material.');
      }
    } catch {
      onNotify('Unable to reach Study Content backend.');
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadDoc = async () => {
    if (!generatedContent.trim()) return;
    const htmlDoc = buildStyledDocumentHtml(
      generatedTitle || 'ANWAR AI Study Material',
      activeModeMeta.labelEn,
      generatedContent,
      mode === 'hand-note',
      studyReferences
    );
    const fileName = `ANWAR_AI_${mode}_${Date.now()}.doc`;
    const blob = new Blob(['\ufeff', htmlDoc], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);

    const saved = await saveDocumentToExternalDrive({
      caseId: 'STUDY-DOC',
      fileName,
      docType: 'study-doc',
      mimeType: 'application/msword',
      sizeBytes: blob.size,
      base64Data: btoa(unescape(encodeURIComponent(htmlDoc))),
      confidence: 99,
      extractedFields: { title: generatedTitle || 'ANWAR AI Study Material', mode: activeModeMeta.labelEn },
    });
    if (saved?.status) onStorageStatusUpdate(saved.status);
    onNotify(`Downloaded ${fileName} (Word .DOC) & archived to Drive E:\\!`);
  };

  const handleDownloadPdf = () => {
    if (!generatedContent.trim()) return;
    const htmlDoc = buildStyledDocumentHtml(
      generatedTitle || 'ANWAR AI Study Material',
      activeModeMeta.labelEn,
      generatedContent,
      mode === 'hand-note',
      studyReferences
    );
    const printWin = window.open('', '_blank', 'width=920,height=800');
    if (printWin) {
      printWin.document.open();
      printWin.document.write(htmlDoc);
      printWin.document.close();
      setTimeout(() => {
        printWin.focus();
        printWin.print();
      }, 350);
      onNotify('Formatted A4 PDF Sheet opened — choose "Save as PDF" to download!');
    } else {
      const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ANWAR_AI_${mode}_Printable_PDF_${Date.now()}.html`;
      a.click();
      URL.revokeObjectURL(url);
      onNotify('Downloaded printable study sheet (open and press Ctrl+P → Save as PDF).');
    }
  };

  const handleDownloadTxt = () => {
    if (!generatedContent.trim()) return;
    const cleanText = `${generatedTitle}\n${'='.repeat(64)}\n\n${stripMarkdownForPlainCopy(generatedContent)}\n`;
    const blob = new Blob([cleanText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ANWAR_AI_${mode}_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded clean study notes (.txt)!');
  };

  const handleCopy = async () => {
    if (!generatedContent.trim()) return;
    await navigator.clipboard?.writeText(
      `${generatedTitle}\n\n${stripMarkdownForPlainCopy(generatedContent)}`
    );
    onNotify('Clean formatted study material copied to clipboard!');
  };

  const handleNativeShare = async () => {
    if (!generatedContent.trim()) return;
    const shareText = `${generatedTitle}\n\n${stripMarkdownForPlainCopy(generatedContent)}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: generatedTitle || 'ANWAR AI Study Material',
          text: shareText.slice(0, 4000),
        });
        onNotify('Shared study material successfully!');
        return;
      } catch {
        // fallback below
      }
    }
    await navigator.clipboard?.writeText(shareText);
    onNotify('Copied clean study material — ready to paste & share anywhere!');
  };

  const handleShareWhatsApp = () => {
    if (!generatedContent.trim()) return;
    const text = `*${generatedTitle || 'ANWAR AI Study Note'}*\n\n${stripMarkdownForPlainCopy(generatedContent).slice(0, 3200)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleShareEmail = () => {
    if (!generatedContent.trim()) return;
    const subj = generatedTitle || 'ANWAR AI Study Material';
    const body = stripMarkdownForPlainCopy(generatedContent).slice(0, 3200);
    window.location.href = `mailto:?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
  };

  const handleListen = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    if (!generatedContent.trim()) return;
    speakText(stripMarkdownForPlainCopy(generatedContent).slice(0, 1400), voiceConfig, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  const parsedBlocks = generatedContent ? parseStudyBlocks(generatedContent) : [];

  return (
    <div className="space-y-5 pb-20">
      {/* Top Banner */}
      <div className="rounded-3xl border border-[#DFDBD0] bg-gradient-to-r from-[#FFF7ED] via-white to-[#ECFDF5] p-4 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-800 border border-orange-200 mb-1.5">
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>
              {uiLang === 'bn'
                ? 'আনোয়ার এআই — প্রো স্টাডি কনটেন্ট ও হ্যান্ড-নোট স্টুডিও'
                : 'ANWAR AI — PRO STUDY CONTENT & HAND-NOTE STUDIO'}
            </span>
          </div>
          <h1 className={`font-bold text-slate-900 leading-tight ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
            {uiLang === 'bn'
              ? 'প্রফেশনাল স্টাডি নোট, হ্যান্ড নোট, সামারি, DOC, PDF ও ছবি থেকে লেখা (রেফারেন্সসহ)'
              : 'Publication-Grade Study Notes, Hand Notes, Summaries, DOC, PDF & OCR (with Verified References)'}
          </h1>
          <p className={`text-sm text-slate-600 mt-1 ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
            {uiLang === 'bn'
              ? 'সাজানো হেডিং, টেবিল, বুলেট পয়েন্ট, পরীক্ষার সতর্কতা ও লাইভ অনলাইন রেফারেন্সসহ সম্পূর্ণ নোট তৈরি করুন এবং ১ ক্লিকে Copy, Word (.doc), PDF, Voice ও Share করুন।'
              : 'Generates cleanly formatted headings, comparison tables, numbered exam points, caution callouts, and live online citations — with 1-click Copy, Word (.doc), PDF, Voice & Share.'}
          </p>
        </div>
      </div>

      {/* Request Book Name or Content Form (Deposits directly to Admin Panel) */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!reqBookInput.trim()) return;
          onSubmitBookRequest(reqBookInput.trim(), reqDetailsInput.trim());
          setReqBookInput('');
          setReqDetailsInput('');
          setReqSavedBanner(true);
          setTimeout(() => setReqSavedBanner(false), 4000);
        }}
        className="rounded-3xl border-2 border-emerald-300 bg-gradient-to-r from-[#ECFDF5] via-white to-[#F0F9FF] p-4 sm:p-5 shadow-sm space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 font-bangla">
            <BookOpen className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              {uiLang === 'bn'
                ? 'আপনার পছন্দের বইয়ের নাম বা কনটেন্ট লিখে জমা দিন (Admin Panel-এ জমা হবে)'
                : 'Write Your Book Name That You Want or Content That You Want'}
            </span>
          </div>
          {reqSavedBanner && (
            <span className="text-xs font-bold text-emerald-700 bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 rounded-full">
              ✓ Deposited to Admin Panel
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <input
            type="text"
            required
            value={reqBookInput}
            onChange={(e) => setReqBookInput(e.target.value)}
            placeholder={
              uiLang === 'bn'
                ? 'বইয়ের নাম বা কনটেন্টের বিষয় লিখুন...'
                : 'Write your book name or content topic...'
            }
            className="md:col-span-5 rounded-xl bg-white border border-[#D8D4C8] px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
          />
          <input
            type="text"
            value={reqDetailsInput}
            onChange={(e) => setReqDetailsInput(e.target.value)}
            placeholder={
              uiLang === 'bn'
                ? 'অতিরিক্ত বিবরণ (ঐচ্ছিক)...'
                : 'Additional details / notes (optional)...'
            }
            className="md:col-span-5 rounded-xl bg-white border border-[#D8D4C8] px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
          />
          <button
            type="submit"
            style={{ backgroundColor: '#059669', color: '#ffffff' }}
            className="md:col-span-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-4 py-2 transition shadow-xs"
          >
            Submit
          </button>
        </div>
      </form>

      {/* 6 Study Material Format Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {STUDY_MODES.map((m) => {
          const Icon = m.icon;
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              style={active ? { backgroundColor: '#ea580c', color: '#ffffff' } : undefined}
              className={`text-left rounded-2xl p-3 border transition flex flex-col justify-between gap-1.5 ${
                active
                  ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white border-orange-600 shadow-sm btn-dark-contrast'
                  : 'bg-white text-slate-800 border-[#E2DED3] hover:border-orange-300 hover:bg-orange-50/40'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-white' : 'text-orange-600'}`} />
                {active && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-1.5 py-0.5 rounded-md">
                    Active
                  </span>
                )}
              </div>
              <div>
                <div className={`text-sm font-bold leading-snug ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                  {uiLang === 'bn' ? m.labelBn : m.labelEn}
                </div>
                <div className={`text-[11px] leading-tight mt-0.5 ${active ? 'text-orange-50' : 'text-slate-500'}`}>
                  {m.descEn}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Composer Card */}
      <div className="rounded-3xl border border-[#DFDBD0] bg-white shadow-sm p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-0.5 text-xs">
              {(['en', 'bn', 'both'] as const).map((lg) => (
                <button
                  key={lg}
                  type="button"
                  onClick={() => setOutputLang(lg)}
                  style={outputLang === lg ? { backgroundColor: '#059669', color: '#ffffff' } : undefined}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                    outputLang === lg ? 'bg-emerald-600 text-white btn-dark-contrast' : 'text-slate-700'
                  }`}
                >
                  {lg === 'en' ? 'English' : lg === 'bn' ? 'বাংলা' : 'EN + বাংলা'}
                </button>
              ))}
            </div>

            <select
              value={studyLevel}
              onChange={(e) => setStudyLevel(e.target.value)}
              className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-1.5 text-xs font-semibold text-slate-900"
            >
              <option value="Banking Diploma / Professional Exam">Banking Diploma (JAIBB / AIBB)</option>
              <option value="Bangladesh Bank / Job Exam">Bangladesh Bank / Govt Job Exam</option>
              <option value="University / MBA / Honours">University / MBA / Honours</option>
              <option value="School / College (SSC / HSC)">School / College (SSC / HSC)</option>
              <option value="Quick 5-Minute Revision">Quick 5-Minute Revision</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setWebSearchEnabled((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border transition ${
                webSearchEnabled
                  ? 'bg-sky-50 text-sky-900 border-sky-300'
                  : 'bg-[#F4F2EC] text-slate-600 border-[#DFDBD0]'
              }`}
              title="Automatically search live websites & attach verified references to every study material"
            >
              <Globe className={`w-3.5 h-3.5 ${webSearchEnabled ? 'text-sky-600' : 'text-slate-400'}`} />
              <span>{webSearchEnabled ? 'Live Online Web Search + References: ON' : 'Offline Mode'}</span>
            </button>
            <span className="text-xs font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl">
              Mode: {activeModeMeta.labelEn}
            </span>
          </div>
        </div>

        {/* 1-Click Banking & Academic Study Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">
            Quick Topics:
          </span>
          {QUICK_STUDY_TOPICS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setMode(item.mode);
                setTopic(item.prompt);
              }}
              className="px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-[#F4F2EC] text-slate-800 border border-[#E2DED3] hover:border-orange-400 hover:bg-orange-50/60 transition"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Attached Files */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {attachments.map((att) => (
              <span
                key={att.id}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F4F2EC] border border-[#D8D4C8] px-2.5 py-1 text-xs text-slate-800"
              >
                {att.previewUrl && (att.kind === 'image' || att.kind === 'camera') && (
                  <img src={att.previewUrl} alt={att.name} className="w-8 h-8 rounded object-cover" />
                )}
                <span className="truncate max-w-[200px] font-medium">{att.name}</span>
                <button
                  type="button"
                  onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                  className="text-rose-700 hover:text-rose-900"
                  aria-label="Remove study file"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}

        <textarea
          rows={3}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder={
            mode === 'picture-to-text'
              ? uiLang === 'bn'
                ? 'বইয়ের পাতা, খাতা বা বোর্ডের ছবি আপলোড করুন অথবা এখানে নির্দেশ লিখুন...'
                : 'Upload or snap a photo of any book page, notebook, slide, or PDF — or write extra instructions...'
              : uiLang === 'bn'
                ? 'যেকোনো বিষয়, অধ্যায় বা প্রশ্ন লিখুন (যেমন: Deemed LC, UCP 600, FERA 1947, ইসলামী ব্যাংকিং, e-KYC, BCS)...'
                : 'Type any topic, chapter, syllabus, or question (e.g. Deemed LC, UCP 600, FERA 1947, Islamic Banking, e-KYC, Economics)...'
          }
          className={`w-full rounded-2xl bg-[#F4F2EC] border border-[#DBD7CC] p-3.5 text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-orange-500 ${
            uiLang === 'bn' ? 'font-bangla' : ''
          }`}
        />

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleMic}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                listening
                  ? 'bg-rose-600 text-white border-rose-600 btn-dark-contrast animate-pulse'
                  : 'bg-white text-emerald-800 border-[#D8D4C8] hover:border-emerald-500'
              }`}
            >
              {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              <span>{listening ? 'Stop Mic' : 'Voice Input'}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white text-slate-800 border border-[#D8D4C8] hover:border-sky-500"
            >
              <Upload className="w-3.5 h-3.5 text-sky-700" />
              <span>Upload Picture / PDF / DOC</span>
            </button>

            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white text-slate-800 border border-[#D8D4C8] hover:border-amber-500"
            >
              <Camera className="w-3.5 h-3.5 text-amber-700" />
              <span>Snap Book Page</span>
            </button>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => handleGenerateStudyMaterial()}
            style={{ backgroundColor: '#ea580c', color: '#ffffff' }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold bg-gradient-to-r from-orange-600 to-amber-500 text-white btn-dark-contrast hover:from-orange-700 hover:to-amber-600 disabled:opacity-60 shadow-sm transition"
          >
            {busy ? (
              <Loader2 className="w-4 h-4 animate-spin" style={{ color: '#ffffff' }} />
            ) : (
              <Sparkles className="w-4 h-4" style={{ color: '#ffffff' }} />
            )}
            <span style={{ color: '#ffffff' }}>
              {busy
                ? 'Researching & Writing Study Note...'
                : uiLang === 'bn'
                  ? `${activeModeMeta.labelBn} তৈরি করুন`
                  : `Generate ${activeModeMeta.labelEn}`}
            </span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf,.txt,.csv,.doc,.docx"
          multiple
          className="hidden"
          onChange={(e) => {
            handleAttachFiles(e.target.files, false);
            e.target.value = '';
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            handleAttachFiles(e.target.files, true);
            e.target.value = '';
          }}
        />
      </div>

      {/* ====================================================================
          PUBLICATION-GRADE FORMATTED STUDY MATERIAL & RULED HAND-NOTE OUTPUT
         ==================================================================== */}
      {generatedContent && (
        <div className="rounded-3xl border-2 border-emerald-500/45 bg-white shadow-md p-4 sm:p-6 space-y-4">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Study Material Ready • {activeModeMeta.labelEn}</span>
                {usedModelLabel && (
                  <span className="font-mono text-sky-800 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-full text-[11px] normal-case">
                    {usedModelLabel}
                  </span>
                )}
              </div>

              {/* Clean Formatted Reader vs Raw Editor Toggle */}
              <div className="inline-flex rounded-xl bg-[#F4F2EC] border border-[#DFDBD0] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setViewMode('formatted')}
                  style={viewMode === 'formatted' ? { backgroundColor: '#ea580c', color: '#ffffff' } : undefined}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg font-bold transition ${
                    viewMode === 'formatted' ? 'bg-orange-600 text-white btn-dark-contrast' : 'text-slate-700'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Formatted Note</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('edit')}
                  style={viewMode === 'edit' ? { backgroundColor: '#0f172a', color: '#ffffff' } : undefined}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg font-bold transition ${
                    viewMode === 'edit' ? 'bg-slate-900 text-white btn-dark-contrast' : 'text-slate-700'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Text</span>
                </button>
              </div>
            </div>

            {/* Editable Full-Width Title */}
            <input
              type="text"
              value={generatedTitle}
              onChange={(e) => setGeneratedTitle(e.target.value)}
              className={`w-full font-bold text-slate-900 bg-transparent border-b border-[#E5E2D9] pb-1.5 focus:border-orange-500 focus:outline-none ${
                uiLang === 'bn' ? 'font-bangla' : ''
              }`}
            />

            {/* Full Copy / Download (.DOC, .PDF, .TXT) / Voice / Share Toolbar */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#F4F2EC] text-slate-900 border border-[#D8D4C8] hover:bg-[#E7E3D7]"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </button>

              <button
                type="button"
                onClick={handleDownloadDoc}
                style={{ backgroundColor: '#1d4ed8', color: '#ffffff' }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-blue-700 text-white btn-dark-contrast hover:bg-blue-800"
              >
                <Download className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
                <span style={{ color: '#ffffff' }}>DOC File</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPdf}
                style={{ backgroundColor: '#dc2626', color: '#ffffff' }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-red-600 text-white btn-dark-contrast hover:bg-red-700"
              >
                <Printer className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
                <span style={{ color: '#ffffff' }}>PDF</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white text-slate-800 border border-[#D8D4C8] hover:bg-[#EFECE4]"
              >
                <Download className="w-3.5 h-3.5" />
                .TXT
              </button>

              <button
                type="button"
                onClick={handleListen}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                  speaking
                    ? 'bg-rose-600 text-white border-rose-600 btn-dark-contrast'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{speaking ? 'Stop' : 'Listen'}</span>
              </button>

              <button
                type="button"
                onClick={handleNativeShare}
                style={{ backgroundColor: '#059669', color: '#ffffff' }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white btn-dark-contrast hover:bg-emerald-700"
              >
                <Share2 className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
                <span style={{ color: '#ffffff' }}>Share</span>
              </button>

              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-900 border border-emerald-300 hover:bg-emerald-100"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
                <span>WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleShareEmail}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold bg-sky-50 text-sky-900 border border-sky-200 hover:bg-sky-100"
              >
                <Mail className="w-3.5 h-3.5 text-sky-700" />
                <span>Email</span>
              </button>
            </div>
          </div>

          {/* FORMATTED PUBLICATION / RULED HAND-NOTE VIEW (Default!) */}
          {viewMode === 'formatted' ? (
            <article
              className={`rounded-2xl border p-5 sm:p-7 space-y-4 ${
                mode === 'hand-note'
                  ? 'bg-[#FFFDF7] border-[#E3DCC9] border-l-[6px] border-l-orange-500 shadow-inner'
                  : 'bg-[#FCFBF8] border-[#E5E2D9]'
              } ${uiLang === 'bn' ? 'font-bangla' : ''}`}
            >
              {mode === 'hand-note' && (
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-dashed border-orange-200">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-900 border border-orange-200">
                    <PenTool className="w-3.5 h-3.5" />
                    EXAM-READY HAND NOTE • {studyLevel}
                  </span>
                  <span className="text-xs font-mono text-slate-500">
                    {new Date().toLocaleDateString()}
                  </span>
                </div>
              )}

              {parsedBlocks.map((block, bIdx) => {
                if (block.type === 'h1') {
                  return (
                    <h2
                      key={bIdx}
                      className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight border-b-2 border-orange-500/30 pb-2"
                    >
                      {block.text}
                    </h2>
                  );
                }
                if (block.type === 'h2') {
                  return (
                    <h3
                      key={bIdx}
                      className="text-lg sm:text-xl font-bold text-orange-800 pt-2 pb-1 border-b border-orange-200/80 flex items-center gap-2"
                    >
                      <span className="w-1.5 h-5 rounded-full bg-orange-500 shrink-0" />
                      <span>{block.text}</span>
                    </h3>
                  );
                }
                if (block.type === 'h3') {
                  return (
                    <h4 key={bIdx} className="text-base sm:text-lg font-bold text-emerald-900 pt-1">
                      {block.text}
                    </h4>
                  );
                }
                if (block.type === 'callout') {
                  return (
                    <div
                      key={bIdx}
                      className={`rounded-2xl border-l-4 p-3.5 sm:p-4 flex items-start gap-2.5 ${
                        block.kind === 'caution'
                          ? 'bg-amber-50 border-amber-500 text-amber-950'
                          : 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      }`}
                    >
                      {block.kind === 'caution' ? (
                        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      ) : (
                        <Lightbulb className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      )}
                      <div className="leading-relaxed">
                        <strong className="font-extrabold">{block.label}: </strong>
                        {renderInlineFormatted(block.text)}
                      </div>
                    </div>
                  );
                }
                if (block.type === 'table') {
                  return (
                    <div
                      key={bIdx}
                      className="overflow-x-auto rounded-2xl border border-[#DFDBD0] bg-white shadow-2xs my-2"
                    >
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-orange-50 border-b border-orange-200">
                            {block.headers.map((h, hi) => (
                              <th
                                key={hi}
                                className="px-3.5 py-2.5 text-sm font-bold text-orange-950 whitespace-nowrap"
                              >
                                {renderInlineFormatted(h)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ECE9E1]">
                          {block.rows.map((row, ri) => (
                            <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-[#FAF9F5]'}>
                              {row.map((cell, ci) => (
                                <td key={ci} className="px-3.5 py-2.5 text-slate-800 align-top">
                                  {renderInlineFormatted(cell)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                }
                if (block.type === 'ul') {
                  return (
                    <ul key={bIdx} className="space-y-2 pl-1">
                      {block.items.map((item, ii) => (
                        <li key={ii} className="flex items-start gap-2.5 text-slate-800 leading-relaxed">
                          <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0 mt-2.5" />
                          <span>{renderInlineFormatted(item)}</span>
                        </li>
                      ))}
                    </ul>
                  );
                }
                if (block.type === 'ol') {
                  return (
                    <ol key={bIdx} className="space-y-2 pl-1">
                      {block.items.map((item, ii) => (
                        <li key={ii} className="flex items-start gap-2.5 text-slate-800 leading-relaxed">
                          <span className="inline-flex items-center justify-center min-w-[26px] h-6 px-1.5 rounded-lg bg-orange-100 text-orange-900 font-mono text-xs font-bold shrink-0 mt-1">
                            {item.num}
                          </span>
                          <span>{renderInlineFormatted(item.text)}</span>
                        </li>
                      ))}
                    </ol>
                  );
                }
                return (
                  <p key={bIdx} className="text-slate-800 leading-relaxed">
                    {renderInlineFormatted(block.text)}
                  </p>
                );
              })}
            </article>
          ) : (
            <textarea
              rows={15}
              value={generatedContent}
              onChange={(e) => setGeneratedContent(e.target.value)}
              className={`w-full rounded-2xl border border-[#DFDBD0] bg-[#FAF9F5] p-4 text-slate-900 leading-relaxed focus:outline-none focus:border-orange-500 font-mono text-sm ${
                uiLang === 'bn' ? 'font-bangla' : ''
              }`}
            />
          )}

          {/* ALWAYS VISIBLE VERIFIED REFERENCES & ONLINE SOURCES PANEL */}
          {studyReferences.length > 0 && (
            <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-900">
                  <Globe className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>Verified References & Online Website Sources ({studyReferences.length})</span>
                </div>
                <span className="text-[11px] font-mono text-sky-700">
                  Included in Copy, .DOC &amp; .PDF
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {studyReferences.map((ref, idx) => (
                  <a
                    key={`${ref.url}-${idx}`}
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-xl bg-white border border-sky-200/80 hover:border-sky-500 p-3 flex flex-col justify-between gap-1.5 transition shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                          <span className="px-1.5 py-0.5 rounded font-mono text-[10px] font-bold bg-sky-600 text-white">
                            [{idx + 1}]
                          </span>
                          <span className="text-[10px] font-bold text-sky-800 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
                            {ref.sourceType}
                          </span>
                          <span className="text-[11px] font-mono text-slate-500 truncate">{ref.domain}</span>
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-sky-700 leading-snug">
                          {ref.title}
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                    </div>
                    {ref.snippet && (
                      <div className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                        {ref.snippet}
                      </div>
                    )}
                  </a>
                ))}
              </div>
            </div>
          )}

          {savedDrivePath && (
            <div className="text-[11px] font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Saved permanently on Drive E:\ → {savedDrivePath}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
