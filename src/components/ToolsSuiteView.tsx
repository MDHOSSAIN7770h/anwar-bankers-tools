import React, { useEffect, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  Sparkles,
  Copy,
  Download,
  Upload,
  Camera,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  HardDrive,
  FileSpreadsheet,
  Image as ImageIcon,
  FolderOpen,
  Trash2,
  RefreshCw,
  Plus,
  KeyRound,
  Mail,
  MessageCircle,
  Users,
  Lock,
  Loader2,
  CheckCircle2,
  Printer,
  Send,
  FileText,
  Music,
  Brain,
  Globe,
  ExternalLink,
  BookOpen,
  Play,
  Pause,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import {
  BankerToolId,
  ClientRecord,
  LockerRecord,
  SavedCompletedTask,
} from '../types/banking';
import { BANKER_TOOLS_CATALOG } from '../data/toolsCatalog';
import { UiLanguage } from '../data/bilingualText';
import {
  VoiceConfig,
  VoiceDialect,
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
  isSocialMediaContentRequest,
  stripUnwantedSymbols,
} from '../engine/freeAiModels';
import {
  MultimodalAttachment,
  readFileAsAttachment,
} from '../engine/proBankingBrain';
import {
  ExternalStorageStatus,
  formatBytes,
  saveDocumentToExternalDrive,
} from '../engine/externalStorage';
import { executeDynamicBankingJob } from '../engine/dynamicJobExecutor';
import {
  analyzeUserPsychology,
  getSalutationForDialect,
} from '../engine/userPsychologyEngine';
import {
  LiveBbCircular,
  TRAINED_KNOWLEDGE_MODULES,
} from '../data/feraIslamicKnowledge';
import { formatUsd } from './Badges';

interface CabinetFile {
  id: string;
  name: string;
  folder: string;
  fullPath: string;
  sizeBytes: number;
  modifiedAt: string;
  ext: string;
  protected: boolean;
}

interface ExcelSummary {
  fileName: string;
  sheetNames: string[];
  activeSheet: string;
  headers: string[];
  rows: string[][];
  blankCells: number;
  duplicateRows: number;
  numericSum: number;
  highValueCount: number;
  sub10kCount: number;
}

interface Props {
  activeTool: BankerToolId;
  onSelectTool: (id: BankerToolId) => void;
  uiLang: UiLanguage;
  voiceConfig: VoiceConfig;
  selectedAiModelId: string;
  freeAiKeys: FreeAiApiKeys;
  onChangeFreeAiKeys?: (next: FreeAiApiKeys) => void;
  clients: ClientRecord[];
  onChangeClients: (next: ClientRecord[]) => void;
  lockers: LockerRecord[];
  onChangeLockers: (next: LockerRecord[]) => void;
  onRecordCompletedTask: (task: Omit<SavedCompletedTask, 'id' | 'taskNumber' | 'timestamp'>) => void;
  onStorageStatusUpdate: (st: ExternalStorageStatus) => void;
  onNotify: (msg: string) => void;
}

export function ToolsSuiteView({
  activeTool,
  onSelectTool,
  uiLang,
  voiceConfig,
  selectedAiModelId,
  freeAiKeys,
  onChangeFreeAiKeys,
  clients,
  onChangeClients,
  lockers,
  onChangeLockers,
  onRecordCompletedTask,
  onStorageStatusUpdate,
  onNotify,
}: Props) {
  const meta =
    BANKER_TOOLS_CATALOG.find((t) => t.id === activeTool) ?? BANKER_TOOLS_CATALOG[0];

  // Shared smart tool composer state
  const [keywords, setKeywords] = useState('');
  const [outputLang, setOutputLang] = useState<'en' | 'bn' | 'both'>(uiLang === 'bn' ? 'bn' : 'en');
  const [tone, setTone] = useState('Formal Institutional Banking');
  const [attachments, setAttachments] = useState<MultimodalAttachment[]>([]);
  const [generatedText, setGeneratedText] = useState('');
  const [savedPath, setSavedPath] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  // Image generation state (Tools 5 & 8)
  const [imageStyle, setImageStyle] = useState('Photorealistic Studio Photography');
  const [imageRatio, setImageRatio] = useState<'1:1' | '16:9' | '3:4'>('1:1');
  const [imageEngine, setImageEngine] = useState<'auto' | 'flux' | 'zimage' | 'sd35' | 'photo'>('auto');
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [rawGeneratedImageUrl, setRawGeneratedImageUrl] = useState<string | null>(null);
  const [imageSourceLabel, setImageSourceLabel] = useState('');
  const [enhancedPromptUsed, setEnhancedPromptUsed] = useState('');
  const [posterOverlayEnabled, setPosterOverlayEnabled] = useState(false);
  const [posterHeadline, setPosterHeadline] = useState('');
  const [posterSubline, setPosterSubline] = useState('');
  const [imageQuotaNotice, setImageQuotaNotice] = useState('');
  const [showImageKeyBox, setShowImageKeyBox] = useState(false);

  // Audio generation state (Tool 6 — Multi-Agent Collaborative Audio Studio v2.0)
  const [audioDialect, setAudioDialect] = useState<'auto' | VoiceDialect>('auto');
  const [audioGender, setAudioGender] = useState<'female' | 'male' | 'dual'>(voiceConfig.gender);
  const [audioSpeed, setAudioSpeed] = useState<number>(1.0);
  const [generatedAudioUrl, setGeneratedAudioUrl] = useState<string | null>(null);
  const [generatedAudioDownloadUrl, setGeneratedAudioDownloadUrl] = useState<string | null>(null);
  const [generatedAudioFileName, setGeneratedAudioFileName] = useState<string>('ANWAR_AI_Audio.mp3');
  const [generatedAudioVoice, setGeneratedAudioVoice] = useState('');
  const [audioDurationSec, setAudioDurationSec] = useState<number | null>(null);
  const [audioAgentTrace, setAudioAgentTrace] = useState<string[]>([]);
  const [audioSegmentPlan, setAudioSegmentPlan] = useState<
    Array<{ index: number; gender: string; locale: string; voiceName: string; preview: string }>
  >([]);
  const [audioStatusBanner, setAudioStatusBanner] = useState<{
    type: 'working' | 'success' | 'error';
    message: string;
  } | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const audioCardRef = useRef<HTMLDivElement | null>(null);

  // Excel state (Tools 4 & 9)
  const [excelSummary, setExcelSummary] = useState<ExcelSummary | null>(null);
  const [emiPrincipal, setEmiPrincipal] = useState(500000);
  const [emiRate, setEmiRate] = useState(9.5);
  const [emiMonths, setEmiMonths] = useState(24);

  // Client CRM quick form (Tool 12)
  const [clientSearch, setClientSearch] = useState('');
  const [newClientName, setNewClientName] = useState('');
  const [newClientAcc, setNewClientAcc] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientBal, setNewClientBal] = useState('150000');
  const [newClientSeg, setNewClientSeg] = useState<ClientRecord['segment']>('SME');

  // File Cabinet state (Tool 13)
  const [cabinetFiles, setCabinetFiles] = useState<CabinetFile[]>([]);
  const [cabinetFolder, setCabinetFolder] = useState<'all' | 'documents' | 'exports' | 'backups' | 'database' | 'audit'>('all');
  const [cabinetSearch, setCabinetSearch] = useState('');
  const [loadingCabinet, setLoadingCabinet] = useState(false);

  // Locker form state (Tool 14)
  const [lockerFilter, setLockerFilter] = useState<'All' | LockerRecord['status']>('All');
  const [newLockerNo, setNewLockerNo] = useState('');
  const [newLockerSize, setNewLockerSize] = useState<LockerRecord['size']>('Medium');
  const [newLockerHolder, setNewLockerHolder] = useState('');
  const [newLockerPhone, setNewLockerPhone] = useState('');

  // Live Bangladesh Bank Website Circular Checker state (Tool 3)
  const [bbCirculars, setBbCirculars] = useState<LiveBbCircular[]>([]);
  const [bbLoading, setBbLoading] = useState(false);
  const [bbSource, setBbSource] = useState('');
  const [bbFetchedAt, setBbFetchedAt] = useState('');
  const [bbFilter, setBbFilter] = useState<'All' | LiveBbCircular['domainTag']>('All');
  const [bbSearch, setBbSearch] = useState('');

  // Content Writing Studio options (Tool 16)
  const [contentTitle, setContentTitle] = useState('');
  const [contentDocType, setContentDocType] = useState('Article / Blog Post');
  const [contentAudience, setContentAudience] = useState('');
  const [contentLength, setContentLength] = useState('Medium (~600 words)');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const excelInputRef = useRef<HTMLInputElement | null>(null);
  const cabinetUploadRef = useRef<HTMLInputElement | null>(null);
  const audioUploadRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionHandle | null>(null);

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

  const loadCabinetFiles = async () => {
    setLoadingCabinet(true);
    try {
      const res = await fetch('/api/cabinet/files');
      const data = await res.json();
      if (data.ok && Array.isArray(data.files)) {
        setCabinetFiles(data.files);
      }
    } catch {
      onNotify('Unable to reach Drive E:\\ File Cabinet');
    } finally {
      setLoadingCabinet(false);
    }
  };

  const loadBbCirculars = async () => {
    setBbLoading(true);
    try {
      const res = await fetch('/api/bb/circulars?limit=50');
      const data = await res.json();
      if (data.ok && Array.isArray(data.circulars)) {
        setBbCirculars(data.circulars);
        setBbSource(data.source || 'bb.org.bd');
        setBbFetchedAt(data.fetchedAt || '');
        onNotify(`Synced ${data.circulars.length} live circulars from Bangladesh Bank (bb.org.bd) & cached on Drive E:\\`);
      } else {
        onNotify(data.error || 'Could not fetch Bangladesh Bank circulars');
      }
    } catch {
      onNotify('Unable to reach Bangladesh Bank Circular Checker endpoint');
    } finally {
      setBbLoading(false);
    }
  };

  useEffect(() => {
    if (activeTool === 'file-cabinet') {
      loadCabinetFiles();
    }
    if (activeTool === 'circular-reading' && bbCirculars.length === 0) {
      loadBbCirculars();
    }
    setSavedPath(null);
  }, [activeTool]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      stopSpeaking();
    };
  }, []);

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
        if (activeTool === 'audio-to-text') {
          setGeneratedText((prev) => (prev ? `${prev}\n${txt}` : txt));
        } else {
          setKeywords((prev) => (prev ? `${prev} ${txt}` : txt));
        }
      },
      onEnd: () => setListening(false),
      onError: (msg) => {
        setListening(false);
        onNotify(msg);
      },
    });
  };

  const handleAttachFiles = async (fileList: FileList | null, fromCamera = false) => {
    if (!fileList || fileList.length === 0) return;
    const list: MultimodalAttachment[] = [];
    for (const f of Array.from(fileList)) {
      list.push(await readFileAsAttachment(f, fromCamera));
    }
    setAttachments((prev) => [...prev, ...list]);
    onNotify(`Attached ${list.length} file(s) ready for ${meta.labelEn}`);
  };

  // REAL SheetJS Excel Workbook Parser (.xlsx / .xls / .csv)
  const handleExcelFileUpload = async (file: File) => {
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const firstSheet = wb.SheetNames[0];
      const sheet = wb.Sheets[firstSheet];
      const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' });

      const headers = (matrix[0] || []).map((h, i) => String(h || `Col ${i + 1}`));
      const dataRows = matrix.slice(1).map((row) =>
        headers.map((_, idx) => String((row as unknown[])[idx] ?? '').trim())
      );

      let blankCells = 0;
      let numericSum = 0;
      let highValueCount = 0;
      let sub10kCount = 0;
      const seen = new Set<string>();
      let duplicateRows = 0;

      for (const r of dataRows) {
        const sig = r.join('|');
        if (sig.replace(/\|/g, '').trim() === '') continue;
        if (seen.has(sig)) duplicateRows++;
        else seen.add(sig);

        let rowHasAmount = false;
        for (const cell of r) {
          if (cell === '') blankCells++;
          const numStr = cell.replace(/[$,€£৳\s]/g, '');
          if (!rowHasAmount && /^-?\d+(\.\d{1,2})?$/.test(numStr)) {
            const val = Math.abs(parseFloat(numStr));
            if (val >= 1 && val <= 1e10) {
              numericSum += val;
              if (val >= 10000) highValueCount++;
              else if (val >= 9000 && val < 10000) sub10kCount++;
              rowHasAmount = true;
            }
          }
        }
      }

      const summary: ExcelSummary = {
        fileName: file.name,
        sheetNames: wb.SheetNames,
        activeSheet: firstSheet,
        headers,
        rows: dataRows,
        blankCells,
        duplicateRows,
        numericSum: Math.round(numericSum * 100) / 100,
        highValueCount,
        sub10kCount,
      };
      setExcelSummary(summary);

      // Archive original Excel file directly to Drive E:\AegisDesk-Data\documents\
      const att = await readFileAsAttachment(file, false);
      const saved = await saveDocumentToExternalDrive({
        caseId: 'EXCEL-TOOL',
        fileName: file.name,
        docType: 'EXCEL',
        mimeType: file.type,
        sizeBytes: file.size,
        base64Data: att.base64Data,
        confidence: 99,
        extractedFields: {
          sheets: wb.SheetNames.join(', '),
          rows: dataRows.length,
          duplicateRows,
          blankCells,
          numericSum: summary.numericSum,
        },
      });
      if (saved?.status) onStorageStatusUpdate(saved.status);
      if (saved?.path) setSavedPath(saved.path);

      const excelReportText =
        `EXCEL DATA AUDIT REPORT — ${file.name}\nSheet: ${firstSheet} (${wb.SheetNames.length} sheet(s))\n• Total Data Rows: ${dataRows.length}\n• Blank / Missing Cells: ${blankCells}\n• Duplicate Rows Detected: ${duplicateRows}\n• Summed Numeric Volume: $${summary.numericSum.toLocaleString()}\n• High-Value Rows (>=$10,000): ${highValueCount}\n• Sub-$10K Structuring Watch ($9,000–$9,999): ${sub10kCount}\n\nRecommendation: ${
          duplicateRows > 0 || blankCells > 0
            ? 'Click "Export Cleaned .xlsx" below to remove duplicate rows and save a clean workbook.'
            : 'Dataset passed integrity checks with zero duplicate rows and zero blank cells.'
        }`;
      setGeneratedText(excelReportText);
      onRecordCompletedTask({
        sourceLabel: `Tool #${meta.number}: ${meta.labelEn}`,
        sourceType: 'tool',
        title: `Excel Audit — ${file.name} (${dataRows.length} rows)`,
        entityName: file.name,
        aiModel: 'SheetJS Excel Engine',
        instruction: `Uploaded & checked Excel file: ${file.name}`,
        outputText: excelReportText,
        savedDrivePath: saved?.path,
      });
      onNotify(`Checked "${file.name}" (${dataRows.length} rows) & saved to Home Page + Drive E:\\`);
    } catch {
      onNotify('Could not read Excel file — ensure valid .xlsx, .xls, or .csv format');
    }
  };

  // Export Cleaned Excel .xlsx (removes exact duplicate rows!)
  const handleExportCleanedExcel = () => {
    if (!excelSummary) return;
    const seen = new Set<string>();
    const cleanRows = excelSummary.rows.filter((r) => {
      const sig = r.join('|');
      if (seen.has(sig)) return false;
      seen.add(sig);
      return true;
    });
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([excelSummary.headers, ...cleanRows]);
    XLSX.utils.book_append_sheet(wb, ws, 'Cleaned_Data');
    XLSX.writeFile(wb, `CLEANED_${excelSummary.fileName.replace(/\.[^.]+$/, '')}.xlsx`);
    onNotify('Downloaded cleaned Excel (.xlsx) with duplicates removed!');
  };

  // Tool 9: Real Loan EMI Amortization Excel Generator (.xlsx)
  const handleGenerateLoanEmiExcel = () => {
    const monthlyRate = emiRate / 12 / 100;
    const emi =
      monthlyRate > 0
        ? (emiPrincipal * monthlyRate * Math.pow(1 + monthlyRate, emiMonths)) /
          (Math.pow(1 + monthlyRate, emiMonths) - 1)
        : emiPrincipal / emiMonths;

    const headers = ['Month', 'Opening Balance', 'EMI Payment', 'Principal', 'Interest', 'Closing Balance'];
    const rows: string[][] = [];
    let bal = emiPrincipal;
    let totalInterest = 0;

    for (let m = 1; m <= emiMonths; m++) {
      const interest = bal * monthlyRate;
      const principalPart = Math.min(bal, emi - interest);
      const closing = Math.max(0, bal - principalPart);
      totalInterest += interest;
      rows.push([
        String(m),
        bal.toFixed(2),
        emi.toFixed(2),
        principalPart.toFixed(2),
        interest.toFixed(2),
        closing.toFixed(2),
      ]);
      bal = closing;
    }

    setExcelSummary({
      fileName: `Loan_EMI_${emiPrincipal}_${emiMonths}m.xlsx`,
      sheetNames: ['EMI_Schedule'],
      activeSheet: 'EMI_Schedule',
      headers,
      rows,
      blankCells: 0,
      duplicateRows: 0,
      numericSum: Math.round((emiPrincipal + totalInterest) * 100) / 100,
      highValueCount: 0,
      sub10kCount: 0,
    });

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    XLSX.utils.book_append_sheet(wb, ws, 'EMI_Schedule');
    XLSX.writeFile(wb, `ANWAR_AI_Loan_EMI_${emiPrincipal}_${emiMonths}m.xlsx`);

    const emiText = `EXCEL LOAN EMI SCHEDULE GENERATED\n• Principal: ${formatUsd(emiPrincipal)}\n• Interest Rate: ${emiRate}% p.a.\n• Tenure: ${emiMonths} Months\n• Monthly EMI: ${formatUsd(Number(emi.toFixed(2)))}\n• Total Interest Payable: ${formatUsd(Number(totalInterest.toFixed(2)))}\n• Total Repayment: ${formatUsd(Number((emiPrincipal + totalInterest).toFixed(2)))}\n\nExcel Formula Used:\n=PMT(${emiRate}%/12, ${emiMonths}, -${emiPrincipal})`;
    setGeneratedText(emiText);
    onRecordCompletedTask({
      sourceLabel: `Tool #9: All Tasks of Excel`,
      sourceType: 'tool',
      title: `Loan EMI Schedule — ${formatUsd(emiPrincipal)} @ ${emiRate}% (${emiMonths}m)`,
      aiModel: 'SheetJS Banking Calculator',
      instruction: `Generate ${emiMonths}-month Loan EMI Excel workbook for ${formatUsd(emiPrincipal)} at ${emiRate}%`,
      outputText: emiText,
    });
    onNotify('Generated Excel (.xlsx) & saved summary to Home Page!');
  };

  // AI Runner for Text/Writing/OCR/Excel-Formula/Transcript-Formatting Tools
  const handleRunAiTool = async (customToolInstruction?: string) => {
    const promptInput = (customToolInstruction ?? keywords).trim();
    if (!promptInput && attachments.length === 0 && !generatedText.trim() && !(activeTool === 'content-writing' && contentTitle.trim())) {
      onNotify('Enter content details/keywords or upload a Picture/PDF first.');
      return;
    }

    setBusy(true);
    const langInstruction =
      outputLang === 'bn'
        ? 'Write the ENTIRE final document in clean, formal, natural Bengali (বাংলা) script.'
        : outputLang === 'both'
          ? 'Provide BOTH a formal English version AND a fluent Bengali (বাংলা) version.'
          : 'Write the ENTIRE final document in polished institutional banking English.';

    const toolInstructions: Record<BankerToolId, string> = {
      'application-writing': `TOOL: APPLICATION WRITING. Turn these banker keywords into a complete, formal, ready-to-print banking application (Date, To, Subject, Respectful Salutation, Complete Body Paragraphs, Yours Faithfully, Signature & Enclosures). Tone: ${tone}. ${langInstruction}`,
      'office-note': `TOOL: BANK OFFICE NOTE MAKING. Turn these keywords and/or uploaded photo/document into a formal Inter-Office Bank Note (Reference No, Date, Subject, Background, Policy & Financial Analysis, Clear Recommendation, Prepared By / Checked By / Approved By approval matrix). Tone: ${tone}. ${langInstruction}`,
      'circular-reading': `TOOL: CENTRAL BANK / HEAD OFFICE CIRCULAR READING. Analyze the uploaded circular or keywords and produce: 1) Circular Title & Effective Date, 2) Key Mandatory Directives, 3) Impact on Branch Operations, 4) Deadlines & Compliance Checklist, 5) Risk/Penalty Warnings. ${langInstruction}`,
      'excel-checking': `TOOL: EXCEL DATA CHECKING & MANAGEMENT. Based on the uploaded Excel/CSV audit metrics and banker keywords, write an executive Data Quality Audit Report with specific cleanup steps and Excel formulas (COUNTIF duplicates, TRIM/CLEAN, SUMIFS). ${langInstruction}`,
      'picture-making': `TOOL: PICTURE PROMPT ENHANCER. ${langInstruction}`,
      'audio-making': `TOOL: AUDIO SCRIPT WRITER. Expand these keywords into a natural, crisp spoken voiceover script (60-120 words, zero markdown symbols or slashes) ideal for studio narration. ${langInstruction}`,
      'picture-to-text': `TOOL: PICTURE TO TEXT (OCR). Extract all visible text, numbers, names, dates, and fields cleanly from the uploaded image/document, preserving structure cleanly for copying. ${langInstruction}`,
      'text-to-picture': `TOOL: TEXT TO PICTURE PROMPT. ${langInstruction}`,
      'excel-all-tasks': `TOOL: ALL TASKS OF EXCEL. Provide exact, copy-paste-ready Excel formulas (XLOOKUP, SUMIFS, PMT, INDEX/MATCH, IFERROR), step-by-step spreadsheet instructions, and a structured Markdown/text data table fulfilling the banker's request. ${langInstruction}`,
      'email-writing': `TOOL: BANKING EMAIL WRITING. Write a complete professional email with Subject Line, Greeting, Crisp Body, Action Items, and Executive Sign-off. Tone: ${tone}. ${langInstruction}`,
      'whatsapp-writing': `TOOL: WHATSAPP MESSAGE WRITING. Write a warm, polite, concise WhatsApp message ready for mobile delivery with clean spacing and zero corporate stiffness. Tone: ${tone}. ${langInstruction}`,
      'client-data': `TOOL: CLIENT DATA MANAGEMENT. Summarize and organize the client portfolio and draft an executive CRM relationship note. ${langInstruction}`,
      'file-cabinet': `TOOL: FILE CABINET ORGANIZATION. Produce a structured filing index and document retention plan for the files stored on Drive E:\\AegisDesk-Data. ${langInstruction}`,
      'locker-management': `TOOL: SAFE-DEPOSIT LOCKER MANAGEMENT. Draft the requested formal Bank Locker Allotment Agreement, Overdue Rent Reminder Notice, or Vault Compliance Memo. ${langInstruction}`,
      'audio-to-text': `TOOL: AUDIO TRANSCRIPT FORMATTER. Clean up the transcribed speech and format it into structured Banking Meeting Minutes, Key Decisions, and Action Items. ${langInstruction}`,
      'content-writing': `TOOL: PROFESSIONAL CONTENT WRITING & DOCUMENT GENERATOR. Write a complete, publication-ready ${contentDocType} document based on the user's title, detailed instructions, voice input, and/or uploaded Picture/PDF/file. Target Length: ${contentLength}. ${contentAudience.trim() ? `Target Audience: ${contentAudience.trim()}. ` : ''}Structure cleanly with Title, Engaging Introduction/Executive Summary, Well-Organized Headings & Body Sections, Actionable Takeaways, and Clear Conclusion. Tone: ${tone}. ${langInstruction}`,
    };

    const excelContext = excelSummary
      ? `\nLoaded Excel File: ${excelSummary.fileName}, Rows: ${excelSummary.rows.length}, Blanks: ${excelSummary.blankCells}, Duplicates: ${excelSummary.duplicateRows}, Sum: $${excelSummary.numericSum}.`
      : '';

    const contentMetaBlock =
      activeTool === 'content-writing'
        ? `${contentTitle.trim() ? `DOCUMENT TITLE / TOPIC: ${contentTitle.trim()}\n` : ''}DOCUMENT TYPE: ${contentDocType}\nTARGET LENGTH: ${contentLength}\n${contentAudience.trim() ? `TARGET AUDIENCE: ${contentAudience.trim()}\n` : ''}`
        : '';

    const isExcelTool = activeTool === 'excel-all-tasks' || activeTool === 'excel-checking';
    const isSocialMediaContent =
      activeTool === 'content-writing'
        ? contentDocType === 'Social Media / Promotional Copy' ||
          isSocialMediaContentRequest(`${promptInput} ${contentTitle}`)
        : false;
    const plainTextRule = isSocialMediaContent
      ? 'SOCIAL MEDIA FORMAT RULE: Symbols, hashtags (#), and expressive emojis are ALLOWED because this is Social Media content.'
      : isExcelTool
        ? 'OFFICIAL DOCUMENT FORMAT RULE: Write clean official plain text ONLY. NEVER include emojis or Markdown symbols like #, ##, *, **, -, _, ~, |, bullet symbols, ---, or backticks (only use * or = inside Excel formula strings).'
        : 'OFFICIAL DOCUMENT FORMAT RULE: All generated content is for OFFICIAL usage. Write pure, clean, formal plain text ONLY. NEVER add ANY symbols, Markdown, or emojis (#, ##, *, **, -, _, ~, |, bullet symbols, arrows, stars, checkmarks, ---, backticks, or emojis).';

    const fullInstruction = `${toolInstructions[activeTool]}\n${plainTextRule}\n\n${contentMetaBlock}USER KEYWORDS / CONTENT DETAILS:\n${
      promptInput || generatedText || contentTitle
    }${excelContext}`;

    const toolPsych = analyzeUserPsychology(promptInput || generatedText, 'Sir');
    const res = await executeDynamicBankingJob({
      instruction: fullInstruction,
      attachments,
      selectedModel: resolveModel(),
      keys: freeAiKeys,
      uiLang: outputLang === 'bn' ? 'bn' : 'en',
      psychProfile: toolPsych,
      allowSocialMediaSymbols: isSocialMediaContent,
    });

    setBusy(false);

    if (res.ok && res.result) {
      const cleanOpts = {
        preserveExcelFormulas: isExcelTool,
        allowSocialMediaSymbols: isSocialMediaContent,
      };
      const cleanOutput = stripUnwantedSymbols(res.result.deliverableContent, cleanOpts);
      const cleanTitle = stripUnwantedSymbols(
        res.result.deliverableTitle || `${meta.labelEn}: ${res.result.entityName}`,
        { allowSocialMediaSymbols: isSocialMediaContent },
      );
      if (res.status) onStorageStatusUpdate(res.status);
      setGeneratedText(cleanOutput);
      setSavedPath(res.result.deliverablePath ?? null);
      onRecordCompletedTask({
        sourceLabel: `Tool #${meta.number}: ${meta.labelEn}`,
        sourceType: 'tool',
        title: cleanTitle,
        entityName: res.result.entityName,
        aiModel: res.result.usedModel,
        instruction: promptInput || meta.labelEn,
        outputText: cleanOutput,
        savedDrivePath: res.result.deliverablePath,
      });
      onNotify(`✅ ${meta.labelEn} completed & saved to Home Page + Drive E:\\`);
    } else {
      onNotify(res.error || 'Could not complete tool task');
    }
  };

  // Helper: Bake crisp typo-free promotional banner text onto real AI photo via HTML5 Canvas
  const composePosterWithText = (baseUrl: string, headline: string, subline: string): Promise<string> =>
    new Promise((resolve) => {
      if (!headline.trim() && !subline.trim()) {
        resolve(baseUrl);
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const w = img.naturalWidth || 1024;
        const h = img.naturalHeight || 1024;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(baseUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);

        // Rich bottom editorial gradient scrim so white/gold headline is ultra-readable over any photo
        const grad = ctx.createLinearGradient(0, h * 0.56, 0, h);
        grad.addColorStop(0, 'rgba(15, 23, 42, 0)');
        grad.addColorStop(0.45, 'rgba(15, 23, 42, 0.72)');
        grad.addColorStop(1, 'rgba(15, 23, 42, 0.94)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, h * 0.56, w, h * 0.44);

        // Executive Orange top-left brand pill
        const pad = Math.round(w * 0.045);
        const pillH = Math.round(h * 0.052);
        const pillW = Math.round(w * 0.34);
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.roundRect(pad, pad, pillW, pillH, pillH / 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = `800 ${Math.round(w * 0.02)}px "Segoe UI", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ANWAR AI • BANK PROMO', pad + pillW / 2, pad + pillH / 2 + 1);

        // Accent bar above headline
        ctx.textAlign = 'left';
        const headY = h - Math.round(h * 0.165);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(pad, headY - Math.round(h * 0.055), Math.round(w * 0.14), Math.max(6, Math.round(h * 0.008)));

        // Crisp Headline
        ctx.fillStyle = '#ffffff';
        ctx.font = `800 ${Math.round(w * 0.048)}px "Segoe UI", "Hind Siliguri", sans-serif`;
        ctx.fillText(headline.trim().slice(0, 46), pad, headY, w - pad * 2);

        // Crisp Sub-headline / CTA
        if (subline.trim()) {
          ctx.fillStyle = '#fde68a';
          ctx.font = `700 ${Math.round(w * 0.027)}px "Segoe UI", "Hind Siliguri", sans-serif`;
          ctx.fillText(subline.trim().slice(0, 76), pad, headY + Math.round(h * 0.058), w - pad * 2);
        }

        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => resolve(baseUrl);
      img.src = baseUrl;
    });

  // Tools 5 & 8: Real AI Picture Making / Text-to-Picture (Male, Female, Animals, Promotional Posters, Anything!)
  const handleGeneratePicture = async () => {
    const prompt = keywords.trim();
    if (!prompt) {
      onNotify('Enter keywords describing any person (male/female), animal, scene, or banking poster.');
      return;
    }
    setBusy(true);
    setImageQuotaNotice('');
    const dims =
      imageRatio === '16:9'
        ? { width: 1280, height: 720 }
        : imageRatio === '3:4'
          ? { width: 768, height: 1024 }
          : { width: 1024, height: 1024 };

    try {
      const res = await fetch('/api/tools/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          style: imageStyle,
          engine: imageEngine,
          keys: freeAiKeys,
          ...dims,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.ok && data.dataUrl) {
        setRawGeneratedImageUrl(data.dataUrl);
        setEnhancedPromptUsed(data.enhancedPrompt || '');
        setImageSourceLabel(data.source || 'AI Image Studio');
        setSavedPath(data.savedPath || null);

        const autoHead = data.posterHeadline || '';
        const autoSub = data.posterSubline || '';
        setPosterHeadline(autoHead);
        setPosterSubline(autoSub);

        const shouldOverlay = Boolean(data.isPromo && (autoHead || autoSub));
        setPosterOverlayEnabled(shouldOverlay);

        const finalDisplayUrl = shouldOverlay
          ? await composePosterWithText(data.dataUrl, autoHead, autoSub)
          : data.dataUrl;

        setGeneratedImageUrl(finalDisplayUrl);
        if (data.status) onStorageStatusUpdate(data.status);
        onRecordCompletedTask({
          sourceLabel: `Tool #${meta.number}: ${meta.labelEn}`,
          sourceType: 'media',
          title: `Generated Picture — ${prompt.slice(0, 60)}`,
          aiModel: data.source || 'AI Image Studio',
          instruction: prompt,
          imageDataUrl: finalDisplayUrl,
          savedDrivePath: data.savedPath,
        });
        onNotify(`Real AI picture created via ${data.source} & saved to Home Page + Drive E:\\!`);
        return;
      }
      throw new Error(data.error || 'Backend image GPU unavailable');
    } catch {
      // Client-side Multi-AI Failover Picture Chain (GitHub Pages / Mobile / Direct Browser)
      const enrichedPrompt = `${prompt}, ${imageStyle}, crisp high resolution, ultra detailed`;
      setEnhancedPromptUsed(enrichedPrompt);

      const loadImageAsDataUrl = (imgUrl: string): Promise<string> =>
        new Promise((resolve, reject) => {
          const im = new Image();
          im.crossOrigin = 'anonymous';
          const timer = setTimeout(() => reject(new Error('timeout')), 14000);
          im.onload = () => {
            clearTimeout(timer);
            try {
              const cv = document.createElement('canvas');
              cv.width = im.naturalWidth || dims.width;
              cv.height = im.naturalHeight || dims.height;
              const cx = cv.getContext('2d');
              if (cx) {
                cx.drawImage(im, 0, 0, cv.width, cv.height);
                resolve(cv.toDataURL('image/jpeg', 0.92));
                return;
              }
            } catch {
              // CORS canvas tainted fallback -> return direct image URL cleanly
            }
            resolve(imgUrl);
          };
          im.onerror = () => {
            clearTimeout(timer);
            reject(new Error('load failed'));
          };
          im.src = imgUrl;
        });

      const pollEngines = ['flux', 'turbo', 'flux-realism'];
      let finalUrl = '';
      let usedEngine = '';
      for (const mName of pollEngines) {
        try {
          const seed = Math.floor(Math.random() * 999999);
          const candidateUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
            enrichedPrompt
          )}?model=${encodeURIComponent(mName)}&width=${dims.width}&height=${dims.height}&nologo=true&seed=${seed}`;
          finalUrl = await loadImageAsDataUrl(candidateUrl);
          usedEngine = `Pollinations AI (${mName.toUpperCase()})`;
          break;
        } catch {
          // try next image engine seamlessly
        }
      }

      if (!finalUrl) {
        // Offline / throttled fallback: generate sleek Canvas Visual Card with prompt
        const cv = document.createElement('canvas');
        cv.width = dims.width;
        cv.height = dims.height;
        const ctx = cv.getContext('2d');
        if (ctx) {
          const grad = ctx.createLinearGradient(0, 0, cv.width, cv.height);
          grad.addColorStop(0, '#0f172a');
          grad.addColorStop(0.5, '#1e3a8a');
          grad.addColorStop(1, '#c2410c');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.fillStyle = '#ffffff';
          ctx.font = `800 ${Math.round(cv.width * 0.04)}px "Segoe UI", sans-serif`;
          ctx.fillText('ANWAR AI VISUAL STUDIO', Math.round(cv.width * 0.06), Math.round(cv.height * 0.16));
          ctx.fillStyle = '#fde68a';
          ctx.font = `700 ${Math.round(cv.width * 0.032)}px "Segoe UI", "Hind Siliguri", sans-serif`;
          ctx.fillText(prompt.slice(0, 60), Math.round(cv.width * 0.06), Math.round(cv.height * 0.48), Math.round(cv.width * 0.88));
          finalUrl = cv.toDataURL('image/png');
          usedEngine = 'Visual Card Fallback (Click External AI links below for Photorealistic GPU)';
        }
      }

      if (finalUrl) {
        setRawGeneratedImageUrl(finalUrl);
        setGeneratedImageUrl(finalUrl);
        setImageSourceLabel(usedEngine);
        onRecordCompletedTask({
          sourceLabel: `Tool #${meta.number}: ${meta.labelEn}`,
          sourceType: 'media',
          title: `Generated Picture — ${prompt.slice(0, 60)}`,
          aiModel: usedEngine,
          instruction: prompt,
          imageDataUrl: finalUrl,
        });
        onNotify(`✅ Picture ready via ${usedEngine}!`);
      } else {
        setImageQuotaNotice('Public GPU busy — click Gemini or PicLumen below (prompt auto-copied!).');
      }
    } finally {
      setBusy(false);
    }
  };

  // Helper: Auto-copy user's exact prompt & open external AI studios in 1 click!
  const handleLaunchExternalImageStudio = async (platform: 'gemini' | 'piclumen' | 'bing' | 'ideogram') => {
    const promptToCopy = (enhancedPromptUsed || keywords).trim();
    if (promptToCopy) {
      try {
        await navigator.clipboard?.writeText(promptToCopy);
      } catch {
        // ignore clipboard permission errors
      }
    }
    const targetUrl =
      platform === 'gemini'
        ? 'https://gemini.google.com/app'
        : platform === 'bing'
          ? 'https://www.bing.com/images/create'
          : platform === 'ideogram'
            ? 'https://ideogram.ai/'
            : 'https://www.piclumen.com/app/image-generator/create';
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
    onNotify(
      promptToCopy
        ? `✅ Exact prompt copied! Press Ctrl+V in ${platform.toUpperCase()} to generate immediately.`
        : `Opened ${platform.toUpperCase()} AI Studio!`
    );
  };

  // Tool 6: Multi-Agent Collaborative Text-to-Audio Studio v2.0 (Fast Parallel Neural TTS + True Dual Voice + HTTP Range Streaming)
  const handleMakeAudioMp3 = async (polishWithAi = false) => {
    const attachmentText = attachments
      .map((a) => a.extractedTextSnippet || '')
      .filter(Boolean)
      .join('\n')
      .trim();
    const textToSpeak = (keywords.trim() || generatedText.trim() || attachmentText).trim();
    if (!textToSpeak) {
      setAudioStatusBanner({
        type: 'error',
        message: 'Please type/paste Bangla or English text (or upload a text/CSV file) first to generate Studio MP3 audio.',
      });
      onNotify('Enter Bangla or English text/script first to generate Studio MP3 audio.');
      return;
    }

    // Stop any currently playing audio cleanly before starting new synthesis
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
    }
    setAudioPlaying(false);
    setBusy(true);
    setAudioAgentTrace([]);
    setAudioSegmentPlan([]);
    setAudioStatusBanner({
      type: 'working',
      message: polishWithAi
        ? 'All AI Agents working together: polishing script + synthesizing parallel studio neural voices...'
        : 'Synthesizing crystal-clear Neural MP3 audio & archiving to Drive E:\\...',
    });

    try {
      const res = await fetch('/api/tools/make-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToSpeak,
          locale: audioDialect,
          gender: audioGender === 'dual' ? 'female' : audioGender,
          dualVoiceMode: audioGender === 'dual',
          polishWithAi,
          rate: audioSpeed,
          keys: freeAiKeys,
          title: textToSpeak.slice(0, 24),
        }),
      });
      const data = await res.json();
      const streamUrl = data.audioUrl || data.dataUrl;
      if (res.ok && data.ok && streamUrl) {
        setGeneratedAudioUrl(streamUrl);
        setGeneratedAudioDownloadUrl(data.downloadUrl || streamUrl);
        setGeneratedAudioFileName(data.fileName || `ANWAR_AI_Audio_${Date.now()}.mp3`);
        setGeneratedAudioVoice(`${data.voiceName}${data.engineUsed ? ` • ${data.engineUsed}` : ''}`);
        setAudioDurationSec(typeof data.durationEstimateSec === 'number' ? data.durationEstimateSec : null);
        setAudioAgentTrace(Array.isArray(data.agentTrace) ? data.agentTrace : []);
        setAudioSegmentPlan(Array.isArray(data.segmentPlan) ? data.segmentPlan : []);
        if (data.polishedScript) setGeneratedText(data.polishedScript);
        setSavedPath(data.savedPath || null);
        if (data.status) onStorageStatusUpdate(data.status);

        const secLabel = data.elapsedMs ? `${(data.elapsedMs / 1000).toFixed(1)}s` : '';
        const successMsg = data.dualVoiceActive
          ? `✅ Dual AI Voices Ready (${data.voiceName}) in ${secLabel} — saved to Home Page + Drive E:\\!`
          : data.autoSwitchedLanguage
            ? `✅ Auto-detected script language (${data.detectedLocale})! Studio MP3 (${data.voiceName}) ready in ${secLabel}!`
            : `✅ Studio MP3 Ready (${data.voiceName}) in ${secLabel} — saved to Home Page + Drive E:\\!`;

        setAudioStatusBanner({ type: 'success', message: successMsg });

        onRecordCompletedTask({
          sourceLabel: `Tool #6: Audio Making (Multi-Agent Studio)`,
          sourceType: 'media',
          title: `Studio MP3 (${data.voiceName}) — ${textToSpeak.slice(0, 50)}`,
          aiModel: data.engineUsed || data.voiceName,
          instruction: textToSpeak.slice(0, 140),
          outputText: data.polishedScript || textToSpeak,
          audioDataUrl: streamUrl,
          savedDrivePath: data.savedPath,
        });
        onNotify(successMsg);

        // Reload & scroll smoothly to the audio player
        setTimeout(() => {
          audioPlayerRef.current?.load();
          audioCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 80);
      } else {
        const errMsg = data.error || 'Audio generation failed — please check text and try again.';
        setAudioStatusBanner({ type: 'error', message: `⚠️ ${errMsg}` });
        onNotify(errMsg);
      }
    } catch {
      // GitHub Pages / Static Browser SpeechSynthesis Fallback
      const fbDialect: VoiceDialect =
        audioDialect === 'auto'
          ? /[\u0980-\u09FF]/.test(textToSpeak)
            ? 'bn-BD'
            : 'en-US'
          : audioDialect;
      const started = speakText(textToSpeak, {
        language: fbDialect === 'en-US' ? 'en' : 'bn',
        dialect: fbDialect,
        gender: audioGender === 'male' ? 'male' : 'female',
        rate: audioSpeed,
        autoSpeak: true,
      });
      if (started) {
        setGeneratedAudioVoice(`Browser Voice (${fbDialect})`);
        setAudioStatusBanner({
          type: 'success',
          message: `🔊 Playing via Browser Voice Engine (${fbDialect}) — direct speech output active!`,
        });
        onNotify(`Playing audio directly via Browser Voice (${fbDialect})`);
      } else {
        setAudioStatusBanner({ type: 'error', message: '⚠️ Browser audio playback unavailable.' });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleToggleGeneratedAudioPlay = async () => {
    const el = audioPlayerRef.current;
    if (!el) return;
    if (!el.paused) {
      el.pause();
      setAudioPlaying(false);
    } else {
      try {
        await el.play();
        setAudioPlaying(true);
      } catch (err) {
        setAudioStatusBanner({
          type: 'error',
          message: `Playback blocked by browser (${err instanceof Error ? err.message : 'click Play on the audio bar below'}).`,
        });
      }
    }
  };

  // Tool 12: Add Client (Manual OR Smart Keyword Parse)
  const handleAddClientFromKeywords = () => {
    const raw = keywords.trim();
    if (!raw) return;
    const parts = raw.split(/[,;\n]+/).map((p) => p.trim()).filter(Boolean);
    const phoneMatch = raw.match(/(?:\+?\d[\d\-\s]{8,15})/);
    const accMatch = raw.match(/(?:ac|account|a\/c)[:\s#\-]*([0-9\-]{5,20})/i);
    const balMatch = raw.match(/(?:bal|balance|tk|usd|\$)[:\s]*(\d[\d,]*)/i);
    const seg: ClientRecord['segment'] = /corp/i.test(raw)
      ? 'Corporate'
      : /vip|priority/i.test(raw)
        ? 'VIP / Priority'
        : /friend|বন্ধু/i.test(raw)
          ? 'Friends'
          : /relative|family|আত্মীয়|পরিবার/i.test(raw)
            ? 'Relative'
            : /other|অন্যান্য/i.test(raw)
              ? 'Others'
              : /retail/i.test(raw)
                ? 'Retail'
                : 'SME';

    const rec: ClientRecord = {
      id: `CL-${Date.now().toString().slice(-4)}`,
      cifId: `CIF-${Date.now().toString().slice(-6)}`,
      fullName: parts[0] || 'New Bank Client',
      accountNo: accMatch ? accMatch[1] : `0104-${Date.now().toString().slice(-8)}`,
      phone: phoneMatch ? phoneMatch[0].trim() : '+8801700-000000',
      email: 'client@bankmail.com',
      nidOrTin: 'Pending Verification',
      segment: seg,
      balanceUsd: balMatch ? Number(balMatch[1].replace(/,/g, '')) : 50000,
      kycStatus: 'Verified',
      notes: raw,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    onChangeClients([rec, ...clients]);
    setKeywords('');
    onNotify(`Added client "${rec.fullName}" & saved permanently to Drive E:\\!`);
  };

  const handleAddClientManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim()) return;
    const rec: ClientRecord = {
      id: `CL-${Date.now().toString().slice(-4)}`,
      cifId: `CIF-${Date.now().toString().slice(-6)}`,
      fullName: newClientName.trim(),
      accountNo: newClientAcc.trim() || `0104-${Date.now().toString().slice(-8)}`,
      phone: newClientPhone.trim() || '—',
      email: '—',
      nidOrTin: 'Verified',
      segment: newClientSeg,
      balanceUsd: Number(newClientBal) || 0,
      kycStatus: 'Verified',
      notes: 'Added via Client Data Management Tool',
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    onChangeClients([rec, ...clients]);
    setNewClientName('');
    setNewClientAcc('');
    setNewClientPhone('');
    onNotify(`Client "${rec.fullName}" saved to Drive E:\\!`);
  };

  const handleExportClientsExcel = () => {
    const ws = XLSX.utils.json_to_sheet(clients);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Clients');
    XLSX.writeFile(wb, `ANWAR_AI_Clients_${new Date().toISOString().slice(0, 10)}.xlsx`);
    onNotify('Exported all Client Data to Excel (.xlsx)!');
  };

  // Tool 14: Locker Operations
  const handleAddLocker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLockerNo.trim()) return;
    const rec: LockerRecord = {
      id: `LCK-${Date.now().toString().slice(-4)}`,
      lockerNo: newLockerNo.trim().toUpperCase(),
      size: newLockerSize,
      status: newLockerHolder.trim() ? 'Occupied' : 'Available',
      holderName: newLockerHolder.trim() || '— Vacant —',
      accountNo: newLockerHolder.trim() ? `0104-${Date.now().toString().slice(-8)}` : '—',
      phone: newLockerPhone.trim() || '—',
      nomineeName: 'On File',
      annualRentUsd: newLockerSize === 'Large' ? 240 : newLockerSize === 'Medium' ? 140 : 85,
      rentDueDate: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
      lastAccessLog: 'Allotted & Verified Today',
      keyCustodian: 'Vault Officer #1',
    };
    onChangeLockers([rec, ...lockers]);
    setNewLockerNo('');
    setNewLockerHolder('');
    setNewLockerPhone('');
    onNotify(`Locker ${rec.lockerNo} saved to Drive E:\\!`);
  };

  const handleLogLockerVisit = (id: string) => {
    const stamp = `${new Date().toISOString().slice(0, 10)} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (Dual-Key Verified)`;
    onChangeLockers(lockers.map((l) => (l.id === id ? { ...l, lastAccessLog: stamp } : l)));
    onNotify('Logged verified vault locker visit & persisted to Drive E:\\!');
  };

  const handleExportLockersExcel = () => {
    const ws = XLSX.utils.json_to_sheet(lockers);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Lockers');
    XLSX.writeFile(wb, `ANWAR_AI_Locker_Register_${new Date().toISOString().slice(0, 10)}.xlsx`);
    onNotify('Exported Locker Register to Excel (.xlsx)!');
  };

  // Tool 13: Upload / Delete directly in Drive E:\ File Cabinet
  const handleCabinetUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    for (const f of Array.from(files)) {
      const att = await readFileAsAttachment(f, false);
      const saved = await saveDocumentToExternalDrive({
        caseId: 'FILE-CABINET',
        fileName: f.name,
        docType: att.kind.toUpperCase(),
        mimeType: f.type,
        sizeBytes: f.size,
        base64Data: att.base64Data,
        confidence: 100,
        extractedFields: { uploadedVia: 'ANWAR AI File Cabinet' },
      });
      if (saved?.status) onStorageStatusUpdate(saved.status);
    }
    await loadCabinetFiles();
    onNotify(`Uploaded ${files.length} file(s) permanently into Drive E:\\ File Cabinet!`);
  };

  const handleDeleteCabinetFile = async (f: CabinetFile) => {
    if (f.protected) {
      onNotify('Protected regulatory audit/database files cannot be deleted.');
      return;
    }
    const res = await fetch(
      `/api/cabinet/files?folder=${encodeURIComponent(f.folder)}&name=${encodeURIComponent(f.name)}`,
      { method: 'DELETE' }
    );
    if (res.ok) {
      await loadCabinetFiles();
      onNotify(`Removed "${f.name}" from Drive E:\\${f.folder}`);
    }
  };

  const handleSpeakOutput = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const txt = (generatedText || keywords).trim();
    if (!txt) return;
    speakText(txt, voiceConfig, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  const filteredClients = clients.filter((c) => {
    if (!clientSearch.trim()) return true;
    const q = clientSearch.toLowerCase();
    return (
      c.fullName.toLowerCase().includes(q) ||
      c.accountNo.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.cifId.toLowerCase().includes(q)
    );
  });

  const filteredCabinet = cabinetFiles.filter((f) => {
    if (cabinetFolder !== 'all' && f.folder !== cabinetFolder) return false;
    if (cabinetSearch.trim() && !f.name.toLowerCase().includes(cabinetSearch.toLowerCase())) return false;
    return true;
  });

  const filteredLockers = lockers.filter(
    (l) => lockerFilter === 'All' || l.status === lockerFilter
  );

  const filteredBbCirculars = bbCirculars.filter((c) => {
    if (bbFilter !== 'All' && c.domainTag !== bbFilter) return false;
    if (bbSearch.trim()) {
      const q = bbSearch.toLowerCase();
      return (
        c.title.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q) ||
        c.date.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const isPictureTool = activeTool === 'picture-making' || activeTool === 'text-to-picture';
  const isExcelTool = activeTool === 'excel-checking' || activeTool === 'excel-all-tasks';

  return (
    <div className="space-y-5">
      {/* Tool Header Card + Quick Switch Bar */}
      <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              ANWAR AI TOOLS • #{meta.number} of 15
            </div>
            <h1 className={`text-xl sm:text-2xl font-bold text-slate-900 ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
              {uiLang === 'bn' ? meta.labelBn : `${meta.number}. ${meta.labelEn}`}
            </h1>
            <p className={`text-xs sm:text-sm text-slate-600 mt-0.5 ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
              {uiLang === 'bn' ? meta.shortDescBn : meta.shortDescEn}
            </p>
          </div>

          <select
            value={activeTool}
            onChange={(e) => onSelectTool(e.target.value as BankerToolId)}
            className="rounded-xl bg-[#F4F2EC] border border-[#D8D4C8] px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-emerald-600"
          >
            {BANKER_TOOLS_CATALOG.map((item) => (
              <option key={item.id} value={item.id}>
                {item.number}&gt; {item.labelEn}
              </option>
            ))}
          </select>
        </div>

        {/* Psychology-Aware Adaptive Salutation Preview inside Every Tool */}
        {(() => {
          const p = analyzeUserPsychology(keywords, 'Sir');
          const sal = getSalutationForDialect(p, resolveDialect(voiceConfig));
          return (
            <div className="pt-2 border-t border-[#ECE9E0] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${p.badgeClass}`}>
                  <Brain className="w-3 h-3" />
                  {uiLang === 'bn' ? p.labelBn : p.labelEn}
                </span>
                <span className={`text-slate-700 truncate ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                  “{sal}”
                </span>
              </div>
            </div>
          );
        })()}
      </div>

      {/* ============================================================
          SECTION 0: LIVE BANGLADESH BANK WEBSITE CIRCULAR CHECKER + FERA & ISLAMIC TRAINING (Tool 3)
         ============================================================ */}
      {activeTool === 'circular-reading' && (
        <div className="space-y-4">
          {/* Trained FERA 1947 & Islamic Banking Quick-Consult Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {TRAINED_KNOWLEDGE_MODULES.map((mod) => (
              <div
                key={mod.id}
                className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        mod.domain === 'FERA'
                          ? 'bg-sky-50 text-sky-800 border-sky-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      <BookOpen className="w-3 h-3" />
                      TRAINED KNOWLEDGE BASE • {mod.domain}
                    </span>
                    <h3 className={`text-sm font-bold text-slate-900 mt-1 ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                      {uiLang === 'bn' ? mod.titleBn : mod.titleEn}
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      const q = uiLang === 'bn' ? mod.samplePromptBn : mod.samplePromptEn;
                      setKeywords(q);
                      handleRunAiTool(q);
                    }}
                    className="px-3 py-1.5 rounded-xl text-[11px] font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shrink-0"
                  >
                    Ask AI Expert
                  </button>
                </div>
                <ul className="space-y-1 text-xs text-slate-700">
                  {mod.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* LIVE Official Bangladesh Bank Website (bb.org.bd) Circular Feed */}
          <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Globe className="w-5 h-5 text-emerald-700" />
                  Live Bangladesh Bank Website Circulars (bb.org.bd)
                </h2>
                <p className="text-xs text-slate-600">
                  {bbSource || 'Official Bangladesh Bank Media Room'}
                  {bbFetchedAt ? ` • Synced ${bbFetchedAt.replace('T', ' ').slice(0, 19)} UTC` : ''}
                  {` • ${bbCirculars.length} circulars cached on Drive E:\\`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="https://www.bb.org.bd/en/index.php/mediaroom/circular"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  BB CIRCULAR
                </a>
                <button
                  disabled={bbLoading}
                  onClick={loadBbCirculars}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${bbLoading ? 'animate-spin' : ''}`} />
                  {bbLoading ? 'Checking bb.org.bd...' : 'Check Latest Updates (bb.org.bd)'}
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={bbSearch}
                onChange={(e) => setBbSearch(e.target.value)}
                placeholder="Search Bangladesh Bank circulars (e.g. FEPD, IBRPD, locker, remittance, Islamic, SME)..."
                className="flex-1 rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 text-slate-900"
              />
              <div className="flex items-center gap-1 overflow-x-auto">
                {(['All', 'FERA / FX', 'Islamic Banking', 'BRPD', 'SME / Agri', 'BFIU / AML'] as const).map(
                  (tag) => (
                    <button
                      key={tag}
                      onClick={() => setBbFilter(tag)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition ${
                        bbFilter === tag
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-[#F4F2EC] text-slate-700 border-[#E5E2D9]'
                      }`}
                    >
                      {tag}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="divide-y divide-[#ECE9E0] border border-[#E5E2D9] rounded-2xl max-h-96 overflow-y-auto">
              {bbLoading && bbCirculars.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-600 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                  Fetching live circulars from official Bangladesh Bank website (bb.org.bd)...
                </div>
              ) : filteredBbCirculars.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No circulars match this filter. Click "Check Latest Updates" or clear the filter.
                </div>
              ) : (
                filteredBbCirculars.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 sm:px-4 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 bg-white hover:bg-[#FAF9F5]"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <span className="font-mono text-[11px] font-bold text-slate-600">{c.date}</span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#F4F2EC] text-slate-800 border border-[#D8D4C8]">
                          {c.department}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            c.domainTag === 'FERA / FX'
                              ? 'bg-sky-50 text-sky-800 border-sky-200'
                              : c.domainTag === 'Islamic Banking'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : c.domainTag === 'BFIU / AML'
                                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                                  : 'bg-amber-50 text-amber-900 border-amber-200'
                          }`}
                        >
                          {c.domainTag}
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 leading-snug">
                        {c.title}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {c.englishPdfUrl && (
                        <a
                          href={c.englishPdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#F4F2EC] text-slate-800 border border-[#D8D4C8] hover:bg-[#EAE6DC]"
                        >
                          <ExternalLink className="w-3 h-3" /> EN PDF
                        </a>
                      )}
                      {c.banglaPdfUrl && (
                        <a
                          href={c.banglaPdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold font-bangla bg-[#F4F2EC] text-slate-800 border border-[#D8D4C8] hover:bg-[#EAE6DC]"
                        >
                          <ExternalLink className="w-3 h-3" /> বাংলা PDF
                        </a>
                      )}
                      <button
                        onClick={() => {
                          const prompt = `Analyze official Bangladesh Bank Circular dated ${c.date} (${c.department} — ${c.domainTag}): "${c.title}". Apply FERA 1947 / Islamic Banking Shariah rules where applicable and provide: 1) Core Regulatory Directive, 2) Mandatory Branch Action Checklist, 3) Reporting & Compliance Deadlines, 4) Risk/Penalty Notes.`;
                          setKeywords(prompt);
                          handleRunAiTool(prompt);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        <Sparkles className="w-3 h-3" /> AI Analyze
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          SECTION A: SPECIALIZED FILE CABINET (Tool 13)
         ============================================================ */}
      {activeTool === 'file-cabinet' && (
        <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-emerald-700" />
                Live Drive E:\ File Cabinet Explorer ({cabinetFiles.length} Files)
              </h2>
              <p className="text-xs text-slate-600">
                Direct live listing of every document, export, backup, audit ledger, and database file under <span className="font-mono">E:\AegisDesk-Data\</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => cabinetUploadRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <Upload className="w-4 h-4" />
                Upload File to Drive E:\
              </button>
              <button
                onClick={loadCabinetFiles}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#F4F2EC] text-slate-800 border border-[#D8D4C8] hover:bg-[#EAE6DC]"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingCabinet ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <input
                ref={cabinetUploadRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => {
                  handleCabinetUpload(e.target.files);
                  e.target.value = '';
                }}
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={cabinetSearch}
              onChange={(e) => setCabinetSearch(e.target.value)}
              placeholder="Search files in Drive E:\..."
              className="flex-1 rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 text-slate-900"
            />
            <div className="flex items-center gap-1 overflow-x-auto">
              {(['all', 'documents', 'exports', 'backups', 'database', 'audit'] as const).map((fld) => (
                <button
                  key={fld}
                  onClick={() => setCabinetFolder(fld)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize border transition ${
                    cabinetFolder === fld
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-[#F4F2EC] text-slate-700 border-[#E5E2D9]'
                  }`}
                >
                  {fld}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#ECE9E0] border border-[#E5E2D9] rounded-2xl overflow-hidden">
            {filteredCabinet.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">No files in this folder yet.</div>
            ) : (
              filteredCabinet.map((f) => (
                <div
                  key={f.id}
                  className="p-3 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white hover:bg-[#FAF9F5]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {f.folder}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                        {f.name}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                      {formatBytes(f.sizeBytes)} • {f.modifiedAt.replace('T', ' ').slice(0, 19)} UTC
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={`/api/cabinet/download?folder=${encodeURIComponent(f.folder)}&name=${encodeURIComponent(f.name)}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#F4F2EC] text-slate-800 border border-[#D8D4C8] hover:bg-[#E7E3D7]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </a>
                    {!f.protected ? (
                      <button
                        onClick={() => handleDeleteCabinetFile(f)}
                        className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200"
                        title="Delete file"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <span className="px-2 py-1 rounded-lg text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                        Locked
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ============================================================
          SECTION B: CLIENT DATA MANAGEMENT CRM (Tool 12)
         ============================================================ */}
      {activeTool === 'client-data' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-700" />
                Client Data Directory ({clients.length} Records • Synced to Drive E:\)
              </h2>
              <button
                onClick={handleExportClientsExcel}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Export All Clients (.xlsx)
              </button>
            </div>

            <form onSubmit={handleAddClientManual} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2">
              <input
                type="text"
                value={newClientName}
                onChange={(e) => setNewClientName(e.target.value)}
                placeholder="Client Full Name"
                className="lg:col-span-2 rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 text-slate-900"
              />
              <input
                type="text"
                value={newClientAcc}
                onChange={(e) => setNewClientAcc(e.target.value)}
                placeholder="Account No"
                className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 text-slate-900"
              />
              <input
                type="text"
                value={newClientPhone}
                onChange={(e) => setNewClientPhone(e.target.value)}
                placeholder="Phone"
                className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 text-slate-900"
              />
              <select
                value={newClientSeg}
                onChange={(e) => setNewClientSeg(e.target.value as ClientRecord['segment'])}
                className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 text-xs font-semibold text-slate-900"
              >
                <option value="Retail">Retail</option>
                <option value="SME">SME</option>
                <option value="Corporate">Corporate</option>
                <option value="VIP / Priority">VIP / Priority</option>
                <option value="Friends">Friends</option>
                <option value="Relative">Relative</option>
                <option value="Others">Others</option>
              </select>
              <button
                type="submit"
                style={{ color: '#ffffff' }}
                className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white btn-dark-contrast hover:bg-emerald-700"
              >
                <Plus className="w-4 h-4" />
                Add Client
              </button>
            </form>

            <input
              type="text"
              value={clientSearch}
              onChange={(e) => setClientSearch(e.target.value)}
              placeholder="Search client by name, CIF, account number, or phone..."
              className="w-full rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 text-slate-900"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredClients.map((c) => (
                <div key={c.id} className="rounded-2xl border border-[#E5E2D9] bg-[#FAF9F5] p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-slate-900">{c.fullName}</div>
                      <div className="text-xs font-mono text-slate-600">
                        {c.cifId} • AC {c.accountNo} • {c.phone}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {c.segment}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600">{c.nidOrTin}</span>
                    <span className="font-mono font-bold text-slate-900">{formatUsd(c.balanceUsd)}</span>
                  </div>
                  <div className="text-xs text-slate-600">{c.notes}</div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      onClick={() => {
                        setKeywords(`Formal email to ${c.fullName} (Account ${c.accountNo}) regarding ${c.notes}`);
                        onSelectTool('email-writing');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white border border-[#D8D4C8] text-slate-800 hover:border-emerald-500"
                    >
                      <Mail className="w-3 h-3 text-sky-700" /> Write Email
                    </button>
                    <button
                      onClick={() => {
                        setKeywords(`Polite WhatsApp message to ${c.fullName} (${c.phone}): ${c.notes}`);
                        onSelectTool('whatsapp-writing');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white border border-[#D8D4C8] text-slate-800 hover:border-emerald-500"
                    >
                      <MessageCircle className="w-3 h-3 text-emerald-700" /> WhatsApp
                    </button>
                    <button
                      onClick={() => onChangeClients(clients.filter((x) => x.id !== c.id))}
                      className="ml-auto p-1 text-rose-700 hover:bg-rose-50 rounded-lg"
                      title="Delete client"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          SECTION C: SAFE-DEPOSIT LOCKER MANAGEMENT (Tool 14)
         ============================================================ */}
      {activeTool === 'locker-management' && (
        <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Lock className="w-5 h-5 text-emerald-700" />
              Safe-Deposit Locker Vault Register ({lockers.length} Lockers • Drive E:\)
            </h2>
            <button
              onClick={handleExportLockersExcel}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Export Locker Register (.xlsx)
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            {(['All', 'Occupied', 'Available', 'Rent Overdue'] as const).map((st) => {
              const cnt = st === 'All' ? lockers.length : lockers.filter((l) => l.status === st).length;
              return (
                <button
                  key={st}
                  onClick={() => setLockerFilter(st)}
                  className={`rounded-xl border p-3 text-left transition ${
                    lockerFilter === st
                      ? 'bg-emerald-50 border-emerald-500'
                      : 'bg-[#FAF9F5] border-[#E5E2D9]'
                  }`}
                >
                  <div className="text-slate-600">{st}</div>
                  <div className="text-lg font-mono font-bold text-slate-900">{cnt}</div>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleAddLocker} className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            <input
              type="text"
              value={newLockerNo}
              onChange={(e) => setNewLockerNo(e.target.value)}
              placeholder="Locker # (e.g. L-205)"
              className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 text-slate-900"
            />
            <select
              value={newLockerSize}
              onChange={(e) => setNewLockerSize(e.target.value as LockerRecord['size'])}
              className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 text-xs font-semibold text-slate-900"
            >
              <option value="Small">Small ($85/yr)</option>
              <option value="Medium">Medium ($140/yr)</option>
              <option value="Large">Large ($240/yr)</option>
            </select>
            <input
              type="text"
              value={newLockerHolder}
              onChange={(e) => setNewLockerHolder(e.target.value)}
              placeholder="Holder Name (or blank=Vacant)"
              className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 text-slate-900"
            />
            <input
              type="text"
              value={newLockerPhone}
              onChange={(e) => setNewLockerPhone(e.target.value)}
              placeholder="Phone"
              className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 text-slate-900"
            />
            <button
              type="submit"
              style={{ color: '#ffffff' }}
              className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white btn-dark-contrast hover:bg-emerald-700"
            >
              <Plus className="w-4 h-4" />
              Add / Allot
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredLockers.map((l) => (
              <div key={l.id} className="rounded-2xl border border-[#E5E2D9] bg-[#FAF9F5] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <KeyRound className="w-4 h-4 text-emerald-700" />
                    {l.lockerNo} ({l.size})
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      l.status === 'Occupied'
                        ? 'bg-sky-50 text-sky-800 border-sky-200'
                        : l.status === 'Available'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border-rose-300'
                    }`}
                  >
                    {l.status}
                  </span>
                </div>
                <div className="text-sm font-semibold text-slate-900">{l.holderName}</div>
                <div className="text-xs text-slate-600">
                  AC: {l.accountNo} • Rent: ${l.annualRentUsd}/yr • Due: {l.rentDueDate}
                </div>
                <div className="text-[11px] font-mono text-slate-500">Last Visit: {l.lastAccessLog}</div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <button
                    onClick={() => handleLogLockerVisit(l.id)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white border border-[#D8D4C8] text-slate-800 hover:border-emerald-500"
                  >
                    Log Visit
                  </button>
                  <button
                    onClick={() => {
                      const prompt = `Draft formal bank notice for Locker ${l.lockerNo} (${l.size}), Holder: ${l.holderName}, Status: ${l.status}, Rent Due: $${l.annualRentUsd} by ${l.rentDueDate}.`;
                      setKeywords(prompt);
                      handleRunAiTool(prompt);
                    }}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                  >
                    AI Draft Notice
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================
          SECTION D: EXCEL CHECKER & ALL EXCEL TASKS WORKSPACE (Tools 4 & 9)
         ============================================================ */}
      {isExcelTool && (
        <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900">
              <FileSpreadsheet className="w-5 h-5 text-emerald-700" />
              Real Excel Engine (.xlsx / .xls / .csv)
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => excelInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <Upload className="w-4 h-4" />
                Upload Excel / CSV File
              </button>
              {excelSummary && (
                <button
                  onClick={handleExportCleanedExcel}
                  style={{ color: '#ffffff' }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white btn-dark-contrast hover:bg-slate-800"
                >
                  <Download className="w-4 h-4" />
                  Export Cleaned .xlsx
                </button>
              )}
              <input
                ref={excelInputRef}
                type="file"
                accept=".xlsx,.xls,.csv,.tsv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleExcelFileUpload(f);
                  e.target.value = '';
                }}
              />
            </div>
          </div>

          {/* Tool 9 Quick Banking Excel Generator (Loan EMI Amortization Table -> Real .xlsx!) */}
          {activeTool === 'excel-all-tasks' && (
            <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3.5 space-y-2.5">
              <div className="text-xs font-bold text-slate-900">
                1-Click Banking Excel Generator — Loan EMI Amortization Workbook (.xlsx)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                <label className="bg-white rounded-xl border border-[#E5E2D9] p-2">
                  <span className="text-slate-500 block text-[10px]">Loan Amount ($)</span>
                  <input
                    type="number"
                    value={emiPrincipal}
                    onChange={(e) => setEmiPrincipal(Number(e.target.value))}
                    className="w-full font-mono font-bold text-slate-900 focus:outline-none"
                  />
                </label>
                <label className="bg-white rounded-xl border border-[#E5E2D9] p-2">
                  <span className="text-slate-500 block text-[10px]">Annual Rate (%)</span>
                  <input
                    type="number"
                    step={0.1}
                    value={emiRate}
                    onChange={(e) => setEmiRate(Number(e.target.value))}
                    className="w-full font-mono font-bold text-slate-900 focus:outline-none"
                  />
                </label>
                <label className="bg-white rounded-xl border border-[#E5E2D9] p-2">
                  <span className="text-slate-500 block text-[10px]">Months</span>
                  <input
                    type="number"
                    value={emiMonths}
                    onChange={(e) => setEmiMonths(Number(e.target.value))}
                    className="w-full font-mono font-bold text-slate-900 focus:outline-none"
                  />
                </label>
                <button
                  onClick={handleGenerateLoanEmiExcel}
                  className="rounded-xl bg-emerald-600 text-white font-semibold text-xs px-3 py-2 hover:bg-emerald-700"
                >
                  Generate & Download .xlsx
                </button>
              </div>
            </div>
          )}

          {excelSummary && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-2.5">
                  <div className="text-[10px] text-slate-500">Rows Checked</div>
                  <div className="font-mono font-bold text-slate-900">{excelSummary.rows.length}</div>
                </div>
                <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-2.5">
                  <div className="text-[10px] text-slate-500">Blank Cells</div>
                  <div className="font-mono font-bold text-amber-800">{excelSummary.blankCells}</div>
                </div>
                <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-2.5">
                  <div className="text-[10px] text-slate-500">Duplicate Rows</div>
                  <div className="font-mono font-bold text-rose-700">{excelSummary.duplicateRows}</div>
                </div>
                <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-2.5">
                  <div className="text-[10px] text-slate-500">Total Volume</div>
                  <div className="font-mono font-bold text-emerald-800">
                    ${excelSummary.numericSum.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-2.5">
                  <div className="text-[10px] text-slate-500">Alerts (&gt;=$10K / Sub-$10K)</div>
                  <div className="font-mono font-bold text-slate-900">
                    {excelSummary.highValueCount} / {excelSummary.sub10kCount}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto border border-[#E5E2D9] rounded-xl max-h-64">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F4F2EC] text-slate-700 sticky top-0">
                    <tr>
                      {excelSummary.headers.map((h, i) => (
                        <th key={i} className="px-3 py-2 font-semibold whitespace-nowrap border-b border-[#E5E2D9]">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECE9E0]">
                    {excelSummary.rows.slice(0, 30).map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-[#FAF9F5]">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-3 py-1.5 whitespace-nowrap font-mono text-[11px] text-slate-800">
                            {cell || <span className="text-rose-500 italic">blank</span>}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          SECTION E: UNIFIED AI KEYWORD / UPLOAD / MEDIA STUDIO (Works for ALL 15 Tools!)
         ============================================================ */}
      <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
            {isPictureTool ? (
              <ImageIcon className="w-4 h-4 text-emerald-700" />
            ) : activeTool === 'audio-making' || activeTool === 'audio-to-text' ? (
              <Music className="w-4 h-4 text-emerald-700" />
            ) : (
              <FileText className="w-4 h-4 text-emerald-700" />
            )}
            <span>
              {activeTool === 'content-writing'
                ? uiLang === 'bn'
                  ? 'কনটেন্ট রাইটিং বক্স — বিস্তারিত লিখুন, ছবি/PDF আপলোড বা ভয়েস ইনপুট দিন'
                  : 'Content Writing Box — Enter Details, Upload Picture / PDF, or Use Voice Input'
                : uiLang === 'bn'
                  ? 'মূল শব্দ, নির্দেশনা বা ছবি/ফাইল দিন (২০px টেক্সট বক্স)'
                  : 'Enter Keywords, Instructions, or Upload Picture / File'}
            </span>
          </div>

          {/* Language / Style / Audio Options per Tool */}
          <div className="flex flex-wrap items-center gap-2">
            {isPictureTool ? (
              <>
                <select
                  value={imageEngine}
                  onChange={(e) => setImageEngine(e.target.value as typeof imageEngine)}
                  className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                  title="Select Free Real AI Image GPU Engine"
                >
                  <option value="auto">⚡ Auto-Best Exact AI (Gemini Key / HF Key / Pollinations / FLUX)</option>
                  <option value="flux">🎨 FLUX.1-schnell AI GPU</option>
                  <option value="zimage">🖼️ Z-Image Turbo AI GPU</option>
                  <option value="sd35">✨ SD 3.5 Large Turbo AI GPU</option>
                  <option value="photo">📸 Stock HD Photo Search (Wikimedia 1280px)</option>
                </select>
                <select
                  value={imageStyle}
                  onChange={(e) => setImageStyle(e.target.value)}
                  className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                >
                  <option value="Photorealistic Studio Photography">Photorealistic HD</option>
                  <option value="Commercial Banking Promotional Poster">Promotional Poster</option>
                  <option value="National Geographic Wildlife Photography">Wildlife / Animal Photo</option>
                  <option value="Cinematic 8K Portrait Photography">Human Portrait (Male/Female)</option>
                  <option value="3D Pixar-Style Vibrant Illustration">3D Illustration</option>
                  <option value="Corporate Architectural Luxury">Architectural Luxury</option>
                </select>
                <select
                  value={imageRatio}
                  onChange={(e) => setImageRatio(e.target.value as typeof imageRatio)}
                  className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                >
                  <option value="1:1">1:1 Square</option>
                  <option value="16:9">16:9 Banner</option>
                  <option value="3:4">3:4 Portrait</option>
                </select>
              </>
            ) : activeTool === 'audio-making' ? (
              <>
                <select
                  value={audioDialect}
                  onChange={(e) => setAudioDialect(e.target.value as 'auto' | VoiceDialect)}
                  className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-2.5 py-1.5 text-xs font-semibold text-slate-900 font-bangla"
                  title="Auto-detects Bangla vs English per sentence automatically!"
                >
                  <option value="auto">⚡ Auto-Detect (বাংলা + EN Bilingual)</option>
                  <option value="bn-BD">🇧🇩 বাংলাদেশি বাংলা (BD)</option>
                  <option value="bn-IN">🇮🇳 ভারতীয় বাংলা (IN)</option>
                  <option value="en-US">🇺🇸 English (US)</option>
                </select>
                <select
                  value={audioGender}
                  onChange={(e) => setAudioGender(e.target.value as 'female' | 'male' | 'dual')}
                  className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                >
                  <option value="female">♀ Female Neural Voice</option>
                  <option value="male">♂ Male Neural Voice</option>
                  <option value="dual">🎭 Dual AI Agents (Female + Male)</option>
                </select>
                <select
                  value={String(audioSpeed)}
                  onChange={(e) => setAudioSpeed(Number(e.target.value))}
                  className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                  title="Voice Narration Speed"
                >
                  <option value="0.85">🐢 0.85x Slow & Clear</option>
                  <option value="1">🎙️ 1.0x Normal Studio</option>
                  <option value="1.15">⚡ 1.15x Crisp</option>
                  <option value="1.25">🚀 1.25x Fast</option>
                </select>
              </>
            ) : (
              <>
                <div className="inline-flex rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-0.5 text-xs">
                  {(['en', 'bn', 'both'] as const).map((lg) => (
                    <button
                      key={lg}
                      onClick={() => setOutputLang(lg)}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                        outputLang === lg ? 'bg-emerald-600 text-white' : 'text-slate-600'
                      }`}
                    >
                      {lg === 'en' ? 'English' : lg === 'bn' ? 'বাংলা' : 'EN + বাংলা'}
                    </button>
                  ))}
                </div>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                >
                  <option value="Formal Institutional Banking">Formal Banking</option>
                  <option value="Executive Concise">Executive Concise</option>
                  <option value="Polite Client-Friendly">Polite Client</option>
                  <option value="Strict Regulatory Compliance">Compliance Notice</option>
                </select>
              </>
            )}
          </div>
        </div>

        {/* Attached Files Preview */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {attachments.map((att) => (
              <span
                key={att.id}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F4F2EC] border border-[#D8D4C8] px-2.5 py-1 text-xs text-slate-800"
              >
                {att.previewUrl && (att.kind === 'image' || att.kind === 'camera') && (
                  <img src={att.previewUrl} alt={att.name} className="w-7 h-7 rounded object-cover" />
                )}
                <span className="truncate max-w-[180px] font-medium">{att.name}</span>
                <button
                  onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                  className="text-rose-700 font-bold"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        {/* PRO AI IMAGE LAUNCHPAD: Direct 1-Click Gemini & PicLumen.com + Inline Free Built-In Key Setup */}
        {isPictureTool && (
          <div className="rounded-2xl border border-orange-200 bg-gradient-to-r from-[#FFF7ED] via-white to-[#F0F9FF] p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-orange-600 shrink-0" />
                <span>Exact-Prompt Pro AI Image Studios (1-Click Auto-Copy Prompt + Launch)</span>
              </div>
              <button
                type="button"
                onClick={() => setShowImageKeyBox((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white text-slate-800 border border-[#D8D4C8] hover:border-emerald-500"
              >
                <KeyRound className="w-3.5 h-3.5 text-emerald-700" />
                <span>
                  {freeAiKeys.gemini || freeAiKeys.huggingface
                    ? '✓ Built-In Free Key Active'
                    : '+ Add Free Gemini / HF Key (Built-In Unlimited)'}
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleLaunchExternalImageStudio('gemini')}
                style={{ backgroundColor: '#1d4ed8', color: '#ffffff' }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-700 text-white btn-dark-contrast hover:bg-blue-800 shadow-xs transition"
              >
                <Sparkles className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
                <span style={{ color: '#ffffff' }}>Open in Google Gemini (Auto-Copy Prompt)</span>
                <ExternalLink className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
              </button>

              <button
                type="button"
                onClick={() => handleLaunchExternalImageStudio('piclumen')}
                style={{ backgroundColor: '#7c3aed', color: '#ffffff' }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-violet-600 text-white btn-dark-contrast hover:bg-violet-700 shadow-xs transition"
              >
                <ImageIcon className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
                <span style={{ color: '#ffffff' }}>Open in PicLumen.com (Free Unlimited FLUX)</span>
                <ExternalLink className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
              </button>

              <button
                type="button"
                onClick={() => handleLaunchExternalImageStudio('bing')}
                style={{ backgroundColor: '#0f766e', color: '#ffffff' }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-teal-700 text-white btn-dark-contrast hover:bg-teal-800 shadow-xs transition"
              >
                <ImageIcon className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
                <span style={{ color: '#ffffff' }}>Open in Bing Image Creator (Free)</span>
                <ExternalLink className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
              </button>

              <button
                type="button"
                onClick={() => handleLaunchExternalImageStudio('ideogram')}
                style={{ backgroundColor: '#b45309', color: '#ffffff' }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-700 text-white btn-dark-contrast hover:bg-amber-800 shadow-xs transition"
              >
                <Sparkles className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
                <span style={{ color: '#ffffff' }}>Open in Ideogram AI (Free)</span>
                <ExternalLink className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
              </button>

              {keywords.trim() && (
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard?.writeText(enhancedPromptUsed || keywords.trim());
                    onNotify('Prompt copied — paste into Gemini or PicLumen.com!');
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-white text-slate-800 border border-[#D8D4C8] hover:bg-[#F4F2EC]"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Prompt</span>
                </button>
              )}
            </div>

            {/* Inline Free API Key Box (Google Gemini & HuggingFace FLUX.1) for Built-In Unlimited Exact-Prompt AI */}
            {showImageKeyBox && onChangeFreeAiKeys && (
              <div className="pt-2 border-t border-orange-200/80 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                    <span>Free Google Gemini API Key (Exact AI Images)</span>
                    <a
                      href="https://aistudio.google.com/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-700 hover:underline inline-flex items-center gap-0.5"
                    >
                      Get Free Key <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <input
                    type="password"
                    value={freeAiKeys.gemini || ''}
                    onChange={(e) => onChangeFreeAiKeys({ ...freeAiKeys, gemini: e.target.value.trim() })}
                    placeholder="Paste AIza... Gemini key (saved locally)"
                    className="w-full rounded-xl bg-white border border-[#D8D4C8] px-3 py-1.5 text-xs text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                    <span>Free HuggingFace Token (FLUX.1-schnell)</span>
                    <a
                      href="https://huggingface.co/settings/tokens"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-violet-700 hover:underline inline-flex items-center gap-0.5"
                    >
                      Get Free Token <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <input
                    type="password"
                    value={freeAiKeys.huggingface || ''}
                    onChange={(e) => onChangeFreeAiKeys({ ...freeAiKeys, huggingface: e.target.value.trim() })}
                    placeholder="Paste hf_... HuggingFace token (saved locally)"
                    className="w-full rounded-xl bg-white border border-[#D8D4C8] px-3 py-1.5 text-xs text-slate-900"
                  />
                </div>
              </div>
            )}

            {/* Clear Notice when Anonymous Public GPUs are Momentarily Busy */}
            {imageQuotaNotice && (
              <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-xs text-amber-950 space-y-1">
                <div className="font-bold">{imageQuotaNotice}</div>
                {enhancedPromptUsed && (
                  <div className="text-[11px] text-amber-900 font-mono truncate">
                    Ready Prompt: {enhancedPromptUsed}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 1-Click Subject Builder Chips for Picture Tools (Male, Female, Animals, Posters) */}
        {isPictureTool && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">
              Quick Add:
            </span>
            {[
              { label: '👩 Female Student Abroad', text: 'EXIM SCHOLAR ||| GET YOUR FUND TO GO ABROAD ||| STUDY SUPPORT + smiling female university student holding passport and airplane in background, promotional banking poster' },
              { label: '👨 Male Executive Banker', text: 'Photorealistic confident male banking executive in tailored suit smiling in a modern luxury glass bank office, warm golden lighting' },
              { label: '👥 Male & Female Family', text: 'Happy South Asian male and female couple smiling together in front of their new modern dream home, home loan promotional photography' },
              { label: '🐯 Royal Bengal Tiger', text: 'Majestic Royal Bengal Tiger walking through sunlit Sundarbans forest, National Geographic 8K wildlife photography' },
              { label: '🦁 Lion Portrait', text: 'Powerful African Lion with golden mane in dramatic sunset savanna light, ultra-sharp 8K wildlife photography' },
              { label: '🐱 Cute Cat', text: 'Adorable fluffy tabby cat sitting by a sunny window with warm natural lighting, 8K photorealistic' },
              { label: '🐴 Galloping Horse', text: 'Majestic brown stallion horse galloping across a green meadow at golden hour, dramatic motion photography' },
              { label: '🦅 Flying Eagle', text: 'Golden eagle soaring high above mountain peaks with spread wings, crisp 8K wildlife photo' },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setKeywords(preset.text)}
                className="px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-[#F4F2EC] text-slate-800 border border-[#E2DED3] hover:border-orange-400 hover:bg-orange-50/60 transition"
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}

        {/* 1-Click Quick Audio Samples & Inline Status Banner for Tool 6 */}
        {activeTool === 'audio-making' && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">
                Quick Test Script:
              </span>
              {[
                {
                  label: '🇧🇩 Bangla NOC',
                  text: 'বিনীত নিবেদন এই যে, আমি আপনার শাখার একজন সম্মানিত গ্রাহক। ব্যক্তিগত প্রয়োজনে ভারত ভ্রমণের উদ্দেশ্যে আমার অনুকূলে একটি অনাপত্তি সনদ বা এনওসি প্রদান করার অনুরোধ জানাচ্ছি।',
                },
                {
                  label: '🎭 Dual Male + Female Bangla',
                  text: 'আসসালামু আলাইকুম, আমি নবনীতা আনোয়ার এআই ব্যাংকিং ডেস্ক থেকে বলছি। ধন্যবাদ নবনীতা, আমি প্রদীপ বলছি এবং আপনার কেওয়াইসি ও ক্রেডিট ফাইল ইতিমধ্যেই যাচাই সম্পন্ন হয়েছে। অনুগ্রহ করে মানব অনুমোদন কিউ থেকে চূড়ান্ত স্বাক্ষর প্রদান করুন।',
                },
                {
                  label: '🇺🇸 English Executive',
                  text: 'Good evening sir. Your credit underwriting summary and AML compliance check are complete. Every verified record has been archived safely to Drive E.',
                },
                {
                  label: '🌐 Bilingual (বাংলা + EN)',
                  text: 'আসসালামু আলাইকুম, আপনার এলসি নথিপত্র যাচাই সম্পন্ন হয়েছে। Your UCP 600 compliance checklist is ready for final authorization on Drive E.',
                },
              ].map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => {
                    setKeywords(sample.text);
                    if (sample.label.includes('Dual')) setAudioGender('dual');
                    if (sample.label.includes('Bilingual')) setAudioDialect('auto');
                  }}
                  className="px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-[#F4F2EC] text-slate-800 border border-[#E2DED3] hover:border-orange-400 hover:bg-orange-50/60 transition"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            {audioStatusBanner && (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2 border ${
                  audioStatusBanner.type === 'working'
                    ? 'bg-orange-50 text-orange-950 border-orange-300'
                    : audioStatusBanner.type === 'success'
                      ? 'bg-emerald-50 text-emerald-950 border-emerald-300'
                      : 'bg-rose-50 text-rose-950 border-rose-300'
                }`}
              >
                {audioStatusBanner.type === 'working' ? (
                  <Loader2 className="w-4 h-4 text-orange-600 animate-spin shrink-0" />
                ) : audioStatusBanner.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{audioStatusBanner.message}</span>
              </div>
            )}
          </div>
        )}

        {/* Content Writing Details Box (Tool 16) */}
        {activeTool === 'content-writing' && (
          <div className="rounded-2xl border border-teal-200 bg-teal-50/40 p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {uiLang === 'bn' ? 'ডকুমেন্টের ধরন (Type)' : 'Document Type'}
              </label>
              <select
                value={contentDocType}
                onChange={(e) => setContentDocType(e.target.value)}
                className="w-full rounded-xl bg-white border border-[#D8D4C8] px-2.5 py-2 text-xs font-semibold text-slate-900"
              >
                <option value="Article / Blog Post">Article / Blog Post</option>
                <option value="Executive Business / Banking Report">Business / Banking Report</option>
                <option value="Project Proposal / Concept Note">Proposal / Concept Note</option>
                <option value="Official Letter / Circular Notice">Official Letter / Circular</option>
                <option value="Keynote Speech / Presentation Script">Speech / Presentation</option>
                <option value="Social Media / Promotional Copy">Social Media / Marketing</option>
                <option value="Research / Analytical Essay">Research / Essay</option>
                <option value="Comprehensive Policy / Custom Document">Comprehensive Document</option>
              </select>
              <div className="mt-1 text-[10px] font-bold">
                {contentDocType === 'Social Media / Promotional Copy' ? (
                  <span className="text-sky-700">Social Media Mode: Symbols &amp; Hashtags Allowed</span>
                ) : (
                  <span className="text-emerald-700">Official Mode: Clean Plain Text (No Symbols)</span>
                )}
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {uiLang === 'bn' ? 'শিরোনাম / মূল বিষয় (Title)' : 'Title / Topic'}
              </label>
              <input
                type="text"
                value={contentTitle}
                onChange={(e) => setContentTitle(e.target.value)}
                placeholder={uiLang === 'bn' ? 'যেমন: AI in Banking...' : 'e.g. Digital Banking Transformation'}
                className="w-full rounded-xl bg-white border border-[#D8D4C8] px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {uiLang === 'bn' ? 'কাদের জন্য লেখা (Audience)' : 'Target Audience'}
              </label>
              <input
                type="text"
                value={contentAudience}
                onChange={(e) => setContentAudience(e.target.value)}
                placeholder={uiLang === 'bn' ? 'যেমন: ব্যাংক কর্মকর্তা / গ্রাহক' : 'e.g. Executives / Customers'}
                className="w-full rounded-xl bg-white border border-[#D8D4C8] px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {uiLang === 'bn' ? 'দৈর্ঘ্য (Length)' : 'Document Length'}
              </label>
              <select
                value={contentLength}
                onChange={(e) => setContentLength(e.target.value)}
                className="w-full rounded-xl bg-white border border-[#D8D4C8] px-2.5 py-2 text-xs font-semibold text-slate-900"
              >
                <option value="Short (~300 words)">Short (~300 words)</option>
                <option value="Medium (~600 words)">Medium (~600 words)</option>
                <option value="Detailed (~1200 words)">Detailed (~1200 words)</option>
              </select>
            </div>
          </div>
        )}

        {/* 20px Keyword / Instruction Textarea */}
        <textarea
          rows={3}
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          placeholder={uiLang === 'bn' ? meta.placeholderBn : meta.placeholderEn}
          className={`w-full rounded-2xl bg-[#F4F2EC] border border-[#DBD7CC] p-3.5 text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-emerald-600 ${
            uiLang === 'bn' ? 'font-bangla' : ''
          }`}
        />

        {/* Input & Execution Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleMic}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                listening
                  ? 'bg-rose-600 text-white border-rose-600 animate-pulse'
                  : 'bg-white text-emerald-800 border-[#D8D4C8] hover:border-emerald-500'
              }`}
            >
              {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              <span>{listening ? 'Stop Mic' : activeTool === 'audio-to-text' ? 'Start Live Dictation' : 'Voice Input'}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white text-slate-800 border border-[#D8D4C8] hover:border-sky-500"
            >
              <Upload className="w-3.5 h-3.5 text-sky-700" />
              <span>Upload Picture / PDF / File</span>
            </button>

            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white text-slate-800 border border-[#D8D4C8] hover:border-amber-500"
            >
              <Camera className="w-3.5 h-3.5 text-amber-700" />
              <span>Camera Snap</span>
            </button>

            {activeTool === 'audio-to-text' && (
              <button
                type="button"
                onClick={() => audioUploadRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white text-slate-800 border border-[#D8D4C8] hover:border-pink-500"
              >
                <Music className="w-3.5 h-3.5 text-pink-700" />
                <span>Upload Audio</span>
              </button>
            )}
          </div>

          {/* Primary Execute Buttons tailored per Tool */}
          <div className="flex flex-wrap items-center gap-2">
            {activeTool === 'client-data' && (
              <button
                disabled={busy || !keywords.trim()}
                onClick={handleAddClientFromKeywords}
                style={{ color: '#ffffff' }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900 text-white btn-dark-contrast hover:bg-emerald-700 disabled:opacity-45"
              >
                <Plus className="w-4 h-4" />
                Quick-Add Client from Keywords
              </button>
            )}

            {isPictureTool ? (
              <button
                type="button"
                disabled={busy}
                onClick={handleGeneratePicture}
                style={{ backgroundColor: '#ea580c', color: '#ffffff' }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-orange-600 to-amber-500 text-white btn-dark-contrast hover:from-orange-700 hover:to-amber-600 disabled:opacity-60 shadow-xs"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" style={{ color: '#ffffff' }} /> : <ImageIcon className="w-4 h-4" style={{ color: '#ffffff' }} />}
                <span style={{ color: '#ffffff' }}>
                  {busy ? 'Generating Picture...' : 'Generate Picture & Save to E:\\'}
                </span>
              </button>
            ) : activeTool === 'audio-making' ? (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleMakeAudioMp3(true)}
                  style={{ backgroundColor: '#ea580c', color: '#ffffff' }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-orange-600 to-amber-500 text-white btn-dark-contrast hover:from-orange-700 hover:to-amber-600 disabled:opacity-50"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" style={{ color: '#ffffff' }} /> : <Sparkles className="w-4 h-4" style={{ color: '#ffffff' }} />}
                  <span style={{ color: '#ffffff' }}>1. All AI Agents: Polish + Make MP3</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleMakeAudioMp3(false)}
                  style={{ backgroundColor: '#059669', color: '#ffffff' }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 text-white btn-dark-contrast hover:bg-emerald-700 disabled:opacity-50"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" style={{ color: '#ffffff' }} /> : <Volume2 className="w-4 h-4" style={{ color: '#ffffff' }} />}
                  <span style={{ color: '#ffffff' }}>2. Make Studio MP3 & Save to E:\</span>
                </button>
              </>
            ) : (
              <button
                disabled={busy}
                onClick={() => handleRunAiTool()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>
                  {activeTool === 'content-writing'
                    ? uiLang === 'bn'
                      ? 'ডকুমেন্ট জেনারেট করুন (Generate)'
                      : 'Generate Document'
                    : uiLang === 'bn'
                      ? 'ANWAR AI দিয়ে তৈরি করুন'
                      : 'Generate with ANWAR AI'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Hidden native inputs */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,.pdf,.csv,.xlsx,.xls,.txt,.doc,.docx,.json"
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
        <input
          ref={audioUploadRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={(e) => {
            handleAttachFiles(e.target.files, false);
            e.target.value = '';
          }}
        />
      </div>

      {/* ============================================================
          SECTION F: GENERATED PICTURE OUTPUT (Tools 5 & 8)
         ============================================================ */}
      {isPictureTool && generatedImageUrl && (
        <div className="rounded-2xl border-2 border-emerald-500/40 bg-white shadow-md p-4 sm:p-5 space-y-3 mb-20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Generated Picture ({imageSourceLabel})</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {rawGeneratedImageUrl && (
                <button
                  type="button"
                  onClick={async () => {
                    const nextEnabled = !posterOverlayEnabled;
                    setPosterOverlayEnabled(nextEnabled);
                    if (nextEnabled) {
                      const h = posterHeadline || keywords.split('|||')[0]?.trim().slice(0, 40) || 'ANWAR AI BANKING';
                      const s = posterSubline || 'Trusted Financial & Study Support';
                      setPosterHeadline(h);
                      setPosterSubline(s);
                      const baked = await composePosterWithText(rawGeneratedImageUrl, h, s);
                      setGeneratedImageUrl(baked);
                    } else {
                      setGeneratedImageUrl(rawGeneratedImageUrl);
                    }
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                    posterOverlayEnabled
                      ? 'bg-orange-50 text-orange-900 border-orange-300'
                      : 'bg-[#F4F2EC] text-slate-800 border-[#D8D4C8] hover:border-orange-400'
                  }`}
                >
                  {posterOverlayEnabled ? '✓ Promo Text Overlay ON' : '+ Add Promo Text Overlay'}
                </button>
              )}
              <a
                href={generatedImageUrl}
                download={`ANWAR_AI_Picture_${Date.now()}.${
                  generatedImageUrl.startsWith('data:image/jpeg')
                    ? 'jpg'
                    : generatedImageUrl.startsWith('data:image/webp')
                      ? 'webp'
                      : 'png'
                }`}
                style={{ backgroundColor: '#059669', color: '#ffffff' }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white btn-dark-contrast hover:bg-emerald-700"
              >
                <Download className="w-4 h-4" style={{ color: '#ffffff' }} />
                <span style={{ color: '#ffffff' }}>Download Picture</span>
              </a>
            </div>
          </div>

          {/* Live Editable Poster Headline & Subline Controls when Overlay is Enabled */}
          {posterOverlayEnabled && rawGeneratedImageUrl && (
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl p-3">
              <input
                type="text"
                value={posterHeadline}
                onChange={(e) => setPosterHeadline(e.target.value)}
                placeholder="Poster Headline (e.g. EXIM SCHOLAR)"
                className="rounded-xl bg-white border border-[#D8D4C8] px-3 py-1.5 text-slate-900"
              />
              <input
                type="text"
                value={posterSubline}
                onChange={(e) => setPosterSubline(e.target.value)}
                placeholder="Sub-headline (e.g. GET YOUR FUND TO GO ABROAD • STUDY SUPPORT)"
                className="rounded-xl bg-white border border-[#D8D4C8] px-3 py-1.5 text-slate-900"
              />
              <button
                type="button"
                onClick={async () => {
                  const baked = await composePosterWithText(rawGeneratedImageUrl, posterHeadline, posterSubline);
                  setGeneratedImageUrl(baked);
                  onNotify('Updated promotional poster text overlay!');
                }}
                style={{ backgroundColor: '#ea580c', color: '#ffffff' }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-orange-600 text-white btn-dark-contrast hover:bg-orange-700"
              >
                Apply Text
              </button>
            </div>
          )}

          <div className="rounded-2xl overflow-hidden border border-[#E5E2D9] bg-[#F7F6F2] flex justify-center">
            <img src={generatedImageUrl} alt="Generated AI Visual" className="max-h-[540px] object-contain" />
          </div>

          {enhancedPromptUsed && (
            <div className="text-[11px] text-slate-600 bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl px-3 py-2">
              <strong className="text-slate-800">AI Visual Director Prompt:</strong> {enhancedPromptUsed}
            </div>
          )}

          {savedPath && (
            <div className="text-[11px] font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 shrink-0" />
              Saved to Drive E:\ → {savedPath}
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          SECTION G: GENERATED STUDIO MP3 AUDIO PLAYER (Tool 6 — HTTP Range Streaming + Dual-Voice Controls)
         ============================================================ */}
      {activeTool === 'audio-making' && generatedAudioUrl && (
        <div
          ref={audioCardRef}
          className="rounded-2xl border-2 border-emerald-500/45 bg-white shadow-md p-4 sm:p-5 space-y-3.5 mb-14"
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Studio Neural Audio Ready ({generatedAudioVoice}
                {audioDurationSec ? ` • ~${audioDurationSec}s` : ''})
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleGeneratedAudioPlay}
                style={{ backgroundColor: '#ea580c', color: '#ffffff' }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-orange-600 text-white btn-dark-contrast hover:bg-orange-700 shadow-xs"
              >
                {audioPlaying ? (
                  <Pause className="w-4 h-4" style={{ color: '#ffffff' }} />
                ) : (
                  <Play className="w-4 h-4" style={{ color: '#ffffff' }} />
                )}
                <span style={{ color: '#ffffff' }}>{audioPlaying ? 'Pause Audio' : 'Play Audio Now'}</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  const el = audioPlayerRef.current;
                  if (!el) return;
                  el.currentTime = 0;
                  try {
                    await el.play();
                    setAudioPlaying(true);
                  } catch {
                    // ignore
                  }
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-[#F4F2EC] text-slate-800 border border-[#D8D4C8] hover:border-orange-400"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay</span>
              </button>
              <a
                href={generatedAudioDownloadUrl || generatedAudioUrl}
                download={generatedAudioFileName}
                style={{ backgroundColor: '#059669', color: '#ffffff' }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white btn-dark-contrast hover:bg-emerald-700 shadow-xs"
              >
                <Download className="w-4 h-4" style={{ color: '#ffffff' }} />
                <span style={{ color: '#ffffff' }}>Download MP3</span>
              </a>
            </div>
          </div>

          <audio
            key={generatedAudioUrl}
            ref={audioPlayerRef}
            controls
            preload="auto"
            src={generatedAudioUrl}
            onPlay={() => setAudioPlaying(true)}
            onPause={() => setAudioPlaying(false)}
            onEnded={() => setAudioPlaying(false)}
            onLoadedMetadata={(e) => {
              const dur = e.currentTarget.duration;
              if (Number.isFinite(dur) && dur > 0) setAudioDurationSec(Math.round(dur));
            }}
            onError={() => {
              setAudioPlaying(false);
              setAudioStatusBanner({
                type: 'error',
                message: '⚠️ Audio player could not load stream — click "Download MP3" or regenerate.',
              });
            }}
            className="w-full"
          />

          {/* Dual-Voice / Segment Breakdown */}
          {audioSegmentPlan.length > 1 && (
            <div className="rounded-xl bg-orange-50/60 border border-orange-200 p-3 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-orange-800">
                Voice Dialogue Breakdown ({audioSegmentPlan.length} Segments)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {audioSegmentPlan.map((seg) => (
                  <div
                    key={seg.index}
                    className="text-xs bg-white border border-orange-100 rounded-lg px-2.5 py-1.5 flex items-start gap-2"
                  >
                    <span
                      className={`px-1.5 py-0.5 rounded font-bold text-[10px] shrink-0 ${
                        seg.gender === 'female'
                          ? 'bg-pink-100 text-pink-800'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      #{seg.index} {seg.gender === 'female' ? '♀ Female' : '♂ Male'}
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] text-slate-500">{seg.voiceName}</div>
                      <div className="text-slate-800 truncate">{seg.preview}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {audioAgentTrace.length > 0 && (
            <div className="rounded-xl bg-[#FAF9F5] border border-[#E5E2D9] p-3 space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-orange-700">
                Multi-Agent Collaborative Pipeline Trace
              </div>
              {audioAgentTrace.map((step, idx) => (
                <div key={idx} className="text-xs text-slate-700 flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{step}</span>
                </div>
              ))}
            </div>
          )}
          {savedPath && (
            <div className="text-[11px] font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 shrink-0" />
              <span className="break-all">Saved to Drive E:\ → {savedPath}</span>
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          SECTION H: COMPLETED EDITABLE WORK OUTPUT (All Writing, OCR, Excel, Email, WhatsApp, Transcript Tools)
         ============================================================ */}
      {generatedText && (
        <div className="rounded-2xl border-2 border-emerald-500/45 bg-white shadow-md p-4 sm:p-5 space-y-3 mb-20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold text-emerald-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Completed Output — {meta.labelEn}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={handleSpeakOutput}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
              >
                {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                {speaking ? 'Stop' : 'Listen'}
              </button>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(generatedText);
                  onNotify('Copied to clipboard!');
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F4F2EC] text-slate-800 border border-[#D8D4C8] hover:bg-[#EAE6DC]"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </button>
              <button
                onClick={() => {
                  const blob = new Blob([generatedText], { type: 'text/plain;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `ANWAR_AI_${activeTool}_${Date.now()}.txt`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F4F2EC] text-slate-800 border border-[#D8D4C8] hover:bg-[#EAE6DC]"
              >
                <Download className="w-3.5 h-3.5" />
                Download .txt
              </button>
              <button
                onClick={() => {
                  const docHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${meta.labelEn}</title></head><body style="font-family:Calibri,Arial,sans-serif;line-height:1.6;padding:24px;white-space:pre-wrap;">${generatedText.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</body></html>`;
                  const blob = new Blob(['\ufeff', docHtml], { type: 'application/msword;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `ANWAR_AI_${activeTool}_${Date.now()}.doc`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100"
              >
                <Download className="w-3.5 h-3.5" />
                Download .doc
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F4F2EC] text-slate-800 border border-[#D8D4C8] hover:bg-[#EAE6DC]"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
              {activeTool === 'email-writing' && (
                <a
                  href={`mailto:?subject=${encodeURIComponent('Banking Communication — ANWAR AI')}&body=${encodeURIComponent(generatedText)}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Open Email App
                </a>
              )}
              {activeTool === 'whatsapp-writing' && (
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(generatedText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Send via WhatsApp
                </a>
              )}
            </div>
          </div>

          <textarea
            rows={10}
            value={generatedText}
            onChange={(e) => setGeneratedText(e.target.value)}
            className={`w-full rounded-xl bg-[#F7F6F2] border border-[#DFDBD0] p-4 text-slate-900 leading-relaxed focus:outline-none focus:border-emerald-600 ${
              outputLang !== 'en' ? 'font-bangla-formal' : ''
            }`}
          />

          {savedPath && (
            <div className="text-[11px] font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 shrink-0" />
              Saved permanently on Drive E:\ → {savedPath}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
