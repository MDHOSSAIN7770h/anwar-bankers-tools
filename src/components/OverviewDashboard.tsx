import React, { useState } from 'react';
import {
  ShieldCheck,
  ArrowRight,
  Lock,
  Link2,
  Sliders,
  CheckCircle2,
  Copy,
  Download,
  Volume2,
  Trash2,
  HardDrive,
  ChevronDown,
  ChevronUp,
  Search,
  ClipboardCheck,
} from 'lucide-react';
import {
  AuditLogEntry,
  GuardrailPolicy,
  HitlQueueItem,
  NavSection,
  SavedCompletedTask,
  WorkflowRun,
} from '../types/banking';
import { CATEGORY_META, RiskBadge, formatUsd } from './Badges';
import { MultimodalVoiceHub } from './MultimodalVoiceHub';
import { MoreReadingHub } from './MoreReadingHub';
import { VoiceConfig, speakText } from '../engine/voiceEngine';
import { ExternalStorageStatus } from '../engine/externalStorage';
import { UI_TEXT, UiLanguage } from '../data/bilingualText';
import { ParsedAvatarCommand } from '../engine/avatarCommandExecutor';
import { FreeAiApiKeys, FreeAiServerDiscovery } from '../engine/freeAiModels';
import { CompletedJobPayload } from '../engine/dynamicJobExecutor';

interface Props {
  uiLang: UiLanguage;
  onChangeUiLang: (lang: UiLanguage) => void;
  voiceConfig: VoiceConfig;
  onChangeVoiceConfig: (cfg: VoiceConfig) => void;
  hitlQueue: HitlQueueItem[];
  auditEntries: AuditLogEntry[];
  recentRuns: WorkflowRun[];
  completedTasks: SavedCompletedTask[];
  onDeleteCompletedTask: (id: string) => void;
  policy: GuardrailPolicy;
  selectedAiModelId: string;
  onChangeSelectedAiModelId: (id: string) => void;
  freeAiKeys: FreeAiApiKeys;
  serverDiscovery: FreeAiServerDiscovery;
  onNavigate: (section: NavSection) => void;
  onRunBlueprint: (key: string, promptText?: string) => void;
  onExecuteAvatarCommand: (parsed: ParsedAvatarCommand, rawPrompt: string) => Promise<void>;
  onDynamicJobCompleted: (job: CompletedJobPayload) => void;
  onOpenRun: (run: WorkflowRun) => void;
  onStorageStatusUpdate: (status: ExternalStorageStatus) => void;
  onNotify: (msg: string) => void;
}

export function OverviewDashboard({
  uiLang,
  onChangeUiLang,
  voiceConfig,
  onChangeVoiceConfig,
  hitlQueue,
  auditEntries,
  recentRuns,
  completedTasks,
  onDeleteCompletedTask,
  policy,
  selectedAiModelId,
  onChangeSelectedAiModelId,
  freeAiKeys,
  serverDiscovery,
  onNavigate,
  onRunBlueprint,
  onExecuteAvatarCommand,
  onDynamicJobCompleted,
  onOpenRun,
  onStorageStatusUpdate,
  onNotify,
}: Props) {
  const t = UI_TEXT[uiLang];
  const [taskSearch, setTaskSearch] = useState('');
  const [taskFilter, setTaskFilter] = useState<'all' | SavedCompletedTask['sourceType']>('all');
  const [expandedTaskIds, setExpandedTaskIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) =>
    setExpandedTaskIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const filteredTasks = completedTasks.filter((task) => {
    if (taskFilter !== 'all' && task.sourceType !== taskFilter) return false;
    if (!taskSearch.trim()) return true;
    const q = taskSearch.toLowerCase();
    return (
      task.title.toLowerCase().includes(q) ||
      task.sourceLabel.toLowerCase().includes(q) ||
      (task.entityName || '').toLowerCase().includes(q) ||
      (task.outputText || '').toLowerCase().includes(q) ||
      task.instruction.toLowerCase().includes(q)
    );
  });

  const pendingHitl = hitlQueue.filter(
    (i) => i.status !== 'approved' && i.status !== 'rejected'
  );
  const criticalCount = pendingHitl.filter(
    (i) => i.riskLevel === 'critical' || i.riskLevel === 'high'
  ).length;

  return (
    <div className="space-y-6">
      {/* Pro Multimodal Input & Bilingual Voice Command Hub */}
      <MultimodalVoiceHub
        uiLang={uiLang}
        onChangeUiLang={onChangeUiLang}
        voiceConfig={voiceConfig}
        onChangeVoiceConfig={onChangeVoiceConfig}
        selectedAiModelId={selectedAiModelId}
        onChangeSelectedAiModelId={onChangeSelectedAiModelId}
        freeAiKeys={freeAiKeys}
        serverDiscovery={serverDiscovery}
        onExecuteAvatarCommand={onExecuteAvatarCommand}
        onDynamicJobCompleted={onDynamicJobCompleted}
        onNavigate={onNavigate}
        onStorageStatusUpdate={onStorageStatusUpdate}
        onNotify={onNotify}
      />

      {/* MORE READING: Latest UCP 600 (CPU — All 39 Articles) + eUCP v2.1 + e-KYC Points */}
      <MoreReadingHub
        uiLang={uiLang}
        voiceConfig={voiceConfig}
        onNotify={onNotify}
      />

      {/* Guardrails & Live Telemetry KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <button
          onClick={() => onNavigate('hitl')}
          className="text-left rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-3 sm:p-4 hover:border-emerald-500/40 transition min-w-0"
        >
          <div className="flex items-center justify-between gap-1 text-xs text-slate-600 mb-1">
            <span className={`truncate ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
              {uiLang === 'bn' ? 'মানব অনুমোদন কিউ (HITL)' : 'HITL Sign-Off Queue'}
            </span>
            <Lock className="w-4 h-4 text-amber-700 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900">{pendingHitl.length}</div>
          <div className="text-[11px] text-amber-800 mt-0.5 truncate">
            {criticalCount} High / Critical Escalated
          </div>
        </button>

        <button
          onClick={() => onNavigate('audit')}
          className="text-left rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-3 sm:p-4 hover:border-sky-500/40 transition min-w-0"
        >
          <div className="flex items-center justify-between gap-1 text-xs text-slate-600 mb-1">
            <span className={`truncate ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
              {uiLang === 'bn' ? 'অপরিবর্তনীয় অডিট চেইন' : 'Immutable Audit Chain'}
            </span>
            <Link2 className="w-4 h-4 text-sky-700 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900">{auditEntries.length}</div>
          <div className="text-[11px] text-emerald-700 mt-0.5 truncate">SHA-256 → Drive E:\</div>
        </button>

        <button
          onClick={() => onNavigate('guardrails')}
          className="text-left rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-3 sm:p-4 hover:border-violet-500/40 transition min-w-0"
        >
          <div className="flex items-center justify-between gap-1 text-xs text-slate-600 mb-1">
            <span className={`truncate ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
              {uiLang === 'bn' ? 'কনফিডেন্স সীমা' : 'Confidence Escalation'}
            </span>
            <Sliders className="w-4 h-4 text-violet-700 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-slate-900">
            &lt;{policy.minExtractionConfidence}%
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5 truncate">
            Dual Control ≥ {formatUsd(policy.dualControlThresholdUsd)}
          </div>
        </button>

        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-50/80 p-3 sm:p-4 min-w-0">
          <div className="flex items-center justify-between gap-1 text-xs text-emerald-800 mb-1">
            <span className={`truncate ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
              {uiLang === 'bn' ? 'নিয়ন্ত্রক হার্ড লক' : 'Regulatory Hard Locks'}
            </span>
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-800">3 / 3</div>
          <div className="text-[11px] text-emerald-800 mt-0.5 truncate">
            SAR • Loans • Account Closures
          </div>
        </div>
      </div>

      {/* ALL AI COMPLETED TASKS — SAVED ONE BY ONE ON HOME PAGE & PERSISTED TO DRIVE E:\ */}
      <section className="rounded-3xl border border-[#DFDBD0] bg-white shadow-sm p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-700 mb-1">
              <ClipboardCheck className="w-4 h-4" />
              {uiLang === 'bn'
                ? 'সম্পন্নকৃত সকল এআই কাজের তালিকা (একটির পর একটি সংরক্ষিত)'
                : 'All AI Completed Tasks • Saved One by One on Home Page'}
            </div>
            <h2 className={`text-xl font-bold text-slate-900 ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
              {uiLang === 'bn'
                ? `সংরক্ষিত এআই কাজসমূহ (${completedTasks.length}টি)`
                : `Saved AI Completed Work (${completedTasks.length})`}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {([
              { id: 'all', label: uiLang === 'bn' ? 'সব কাজ' : 'All' },
              { id: 'tool', label: uiLang === 'bn' ? '১৫টি টুলস' : 'Tools' },
              { id: 'desk', label: uiLang === 'bn' ? 'ব্যাংকিং ডেস্ক' : 'Banking Desks' },
              { id: 'media', label: uiLang === 'bn' ? 'ছবি ও অডিও' : 'Picture & Audio' },
            ] as const).map((flt) => (
              <button
                key={flt.id}
                onClick={() => setTaskFilter(flt.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  taskFilter === flt.id
                    ? 'bg-orange-600 text-white border-orange-600'
                    : 'bg-[#F4F2EC] text-slate-700 border-[#E2DED3] hover:border-orange-300'
                }`}
              >
                {flt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search saved tasks */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={taskSearch}
            onChange={(e) => setTaskSearch(e.target.value)}
            placeholder={
              uiLang === 'bn'
                ? 'সংরক্ষিত এআই কাজ খুঁজুন (নাম, টুল, বা বিষয়)...'
                : 'Search saved AI completed tasks by title, tool, entity, or text...'
            }
            className="w-full rounded-2xl bg-[#F4F2EC] border border-[#E2DED3] pl-10 pr-4 py-2.5 text-slate-900 focus:outline-none focus:border-orange-500"
          />
        </div>

        {filteredTasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8D4C8] bg-[#FAF9F5] p-8 text-center space-y-1.5">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
            <p className={`text-slate-700 font-semibold ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
              {uiLang === 'bn'
                ? 'যেকোনো নির্দেশ দিন বা বাম পাশের ১৫টি টুলস থেকে কাজ করুন — প্রতিটি সম্পন্ন কাজ এখানে একটির পর একটি সংরক্ষিত হবে!'
                : 'Give any command above or run any of the 15 Tools — every completed AI job will automatically save here one by one!'}
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredTasks.map((task) => {
              const isExpanded = Boolean(expandedTaskIds[task.id]);
              return (
                <div
                  key={task.id}
                  className="rounded-2xl border border-[#E2DED3] bg-[#FAF9F5] p-4 sm:p-5 space-y-3 hover:border-orange-300 transition shadow-2xs"
                >
                  {/* Header Row */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-lg font-mono text-xs font-bold bg-orange-600 text-white">
                          #{String(task.taskNumber).padStart(2, '0')}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          {task.sourceLabel}
                        </span>
                        <span className="text-xs font-mono text-slate-500">{task.timestamp}</span>
                        <span className="text-xs font-mono text-sky-800">{task.aiModel}</span>
                      </div>
                      <h3 className={`font-bold text-slate-900 leading-snug ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
                        {task.title}
                      </h3>
                      {task.instruction && (
                        <div className="text-xs text-slate-600 mt-0.5 line-clamp-1">
                          Prompt: {task.instruction}
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {task.outputText && (
                        <>
                          <button
                            onClick={() => speakText(task.outputText!, voiceConfig)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                            title="Listen in Bangla/English Neural Voice"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            Listen
                          </button>
                          <button
                            onClick={() => {
                              navigator.clipboard?.writeText(task.outputText!);
                              onNotify(`Copied Task #${task.taskNumber} to clipboard!`);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white text-slate-800 border border-[#D8D4C8] hover:bg-[#EFECE4]"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            Copy
                          </button>
                          <button
                            onClick={() => {
                              const blob = new Blob([task.outputText!], { type: 'text/plain;charset=utf-8' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `ANWAR_AI_Task_${task.taskNumber}.txt`;
                              a.click();
                              URL.revokeObjectURL(url);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white text-slate-800 border border-[#D8D4C8] hover:bg-[#EFECE4]"
                          >
                            <Download className="w-3.5 h-3.5" />
                            .txt
                          </button>
                          <button
                            onClick={() => toggleExpand(task.id)}
                            style={{ color: '#ffffff' }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 text-white btn-dark-contrast hover:bg-slate-800"
                          >
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            {isExpanded ? 'Hide' : 'Full View'}
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => onDeleteCompletedTask(task.id)}
                        className="p-1.5 rounded-xl text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200"
                        title="Remove from Home Page list (Drive E:\ files remain safe)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Generated Image Preview if Picture Tool */}
                  {task.imageDataUrl && (
                    <div className="rounded-xl overflow-hidden border border-[#E2DED3] bg-white p-2 flex flex-col sm:flex-row items-center gap-3">
                      <img
                        src={task.imageDataUrl}
                        alt={task.title}
                        className="max-h-56 rounded-lg object-contain"
                      />
                      <a
                        href={task.imageDataUrl}
                        download={`ANWAR_AI_Image_${task.taskNumber}.png`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        <Download className="w-4 h-4" />
                        Download Picture
                      </a>
                    </div>
                  )}

                  {/* Generated Audio Player if Audio Making Tool */}
                  {task.audioDataUrl && (
                    <div className="rounded-xl border border-[#E2DED3] bg-white p-3 space-y-2">
                      <audio
                        key={task.audioDataUrl}
                        controls
                        preload="metadata"
                        src={task.audioDataUrl}
                        className="w-full"
                      />
                      <a
                        href={
                          task.audioDataUrl.startsWith('/api/audio/file/')
                            ? `/api/cabinet/download?folder=exports&name=${task.audioDataUrl.slice('/api/audio/file/'.length)}`
                            : task.audioDataUrl
                        }
                        download={`ANWAR_AI_Audio_${task.taskNumber}.mp3`}
                        style={{ backgroundColor: '#059669', color: '#ffffff' }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 text-white btn-dark-contrast hover:bg-emerald-700"
                      >
                        <Download className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
                        <span style={{ color: '#ffffff' }}>Download MP3</span>
                      </a>
                    </div>
                  )}

                  {/* Completed Text Output Preview / Expanded View */}
                  {task.outputText && (
                    <div
                      className={`rounded-xl bg-white border border-[#E5E2D9] p-3.5 text-slate-900 whitespace-pre-wrap leading-relaxed ${
                        isExpanded ? '' : 'line-clamp-3'
                      } ${uiLang === 'bn' ? 'font-bangla' : ''}`}
                    >
                      {task.outputText}
                    </div>
                  )}

                  {/* Saved Drive E:\ Path Footer */}
                  {task.savedDrivePath && (
                    <div className="text-[11px] font-mono text-emerald-800 flex items-center gap-1.5 truncate">
                      <HardDrive className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">Drive E:\ → {task.savedDrivePath}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Priority HITL Queue Preview & Recent Agent Runs */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className={`text-sm font-bold text-slate-900 ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
              {uiLang === 'bn' ? 'জরুরি মানব অনুমোদন অপেক্ষমাণ' : 'Priority Sign-Offs Awaiting Banker'}
            </h3>
            <button
              onClick={() => onNavigate('hitl')}
              className="text-xs text-emerald-700 hover:underline font-medium"
            >
              View All ({pendingHitl.length}) →
            </button>
          </div>
          <div className="space-y-2.5">
            {pendingHitl.slice(0, 4).map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate('hitl')}
                className="w-full text-left rounded-xl bg-[#F5F3ED] border border-[#E5E2D9] hover:border-[#D8D4C8] p-3 flex items-center justify-between gap-3 transition"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`text-[10px] font-semibold uppercase ${CATEGORY_META[item.category].colorClass}`}>
                      {CATEGORY_META[item.category].shortLabel}
                    </span>
                    <RiskBadge risk={item.riskLevel} />
                    {item.requiresDualControl && (
                      <span className="text-[10px] text-rose-800 font-semibold">Dual Control</span>
                    )}
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-slate-900 truncate">{item.title}</div>
                  <div className="text-[11px] text-slate-600 truncate">{item.slaDeadline}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className={`text-sm font-bold text-slate-900 ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
              {uiLang === 'bn' ? 'সাম্প্রতিক স্বয়ংক্রিয় এজেন্ট কার্যক্রম' : 'Recent Autonomous Agent Executions'}
            </h3>
            <span className="text-xs text-slate-600">{recentRuns.length} session runs</span>
          </div>
          {recentRuns.length === 0 ? (
            <div className="rounded-xl bg-[#F5F3ED] border border-dashed border-[#E5E2D9] p-6 text-center text-xs text-slate-600">
              Speak, upload a photo/PDF/audio, or tap any <strong>⚡ Quick Chip</strong> above to run a live multi-step banking workflow and record it to Drive E:\.
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentRuns.slice(0, 4).map((run) => (
                <button
                  key={run.id}
                  onClick={() => onOpenRun(run)}
                  className="w-full text-left rounded-xl bg-[#F5F3ED] border border-[#E5E2D9] hover:border-emerald-500/40 p-3 flex items-center justify-between gap-3 transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-mono text-[11px] text-emerald-700">{run.id}</span>
                      <span className="text-[11px] text-slate-600">{run.startedAt}</span>
                      <RiskBadge risk={run.riskLevel} />
                    </div>
                    <div className="text-xs sm:text-sm font-medium text-slate-900 truncate">{run.title}</div>
                    <div className="text-[11px] text-slate-600 truncate">
                      {run.entityName} • {run.steps.length} tool steps executed
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
