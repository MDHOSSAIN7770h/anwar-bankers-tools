import React, { useState } from 'react';
import { Sliders, Shield, Lock, RotateCcw, KeyRound, CheckCircle2, HardDrive, Archive, AlertTriangle, Cpu, Zap, Loader2 } from 'lucide-react';
import { GuardrailPolicy } from '../types/banking';
import { DEFAULT_GUARDRAIL_POLICY } from '../engine/guardrails';
import { ExternalStorageStatus, formatBytes } from '../engine/externalStorage';
import {
  FREE_AI_MODEL_CATALOG,
  FreeAiApiKeys,
  FreeAiServerDiscovery,
  queryFreeAiServer,
} from '../engine/freeAiModels';

interface Props {
  policy: GuardrailPolicy;
  onChangePolicy: (next: GuardrailPolicy) => void;
  officerName: string;
  officerRole: string;
  onChangeOfficer: (name: string, role: string) => void;
  selectedAiModelId: string;
  onChangeSelectedAiModelId: (id: string) => void;
  freeAiKeys: FreeAiApiKeys;
  onChangeFreeAiKeys: (keys: FreeAiApiKeys) => void;
  serverDiscovery: FreeAiServerDiscovery;
  storageStatus: ExternalStorageStatus | null;
  onCreateBackup: () => Promise<void>;
}

export function GuardrailsView({
  policy,
  onChangePolicy,
  officerName,
  officerRole,
  onChangeOfficer,
  selectedAiModelId,
  onChangeSelectedAiModelId,
  freeAiKeys,
  onChangeFreeAiKeys,
  serverDiscovery,
  storageStatus,
  onCreateBackup,
}: Props) {
  const [testingAi, setTestingAi] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  const activeModel =
    FREE_AI_MODEL_CATALOG.find((m) => m.id === selectedAiModelId) ?? FREE_AI_MODEL_CATALOG[0];

  const handleTestFreeAi = async () => {
    setTestingAi(true);
    setTestResult(null);
    const res = await queryFreeAiServer({
      selectedModel: activeModel,
      prompt: 'Give a 1-sentence greeting confirming you are ready as a banking assistant.',
      keys: freeAiKeys,
    });
    setTestingAi(false);
    if (res.ok) {
      setTestResult(`✅ Connected to ${res.model}: ${res.en}`);
    } else {
      setTestResult(`ℹ️ ${res.error || 'Using built-in offline banking engine'}`);
    }
  };
  const update = <K extends keyof GuardrailPolicy>(key: K, val: GuardrailPolicy[K]) => {
    onChangePolicy({ ...policy, [key]: val });
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 uppercase tracking-wider mb-1">
            <Sliders className="w-3.5 h-3.5" />
            Governance, Risk & Compliance Policy Controls
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Confidence & Risk Threshold Guardrails
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Adjust real-time escalation floors, dual-control limits, and credit underwriting caps. All policy edits are automatically recorded in the immutable audit chain.
          </p>
        </div>
        <button
          onClick={() => onChangePolicy(DEFAULT_GUARDRAIL_POLICY)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#EFECE4] text-slate-800 hover:bg-[#DFDBD0] border border-[#D8D4C8] self-start sm:self-center"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Bank Defaults
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Confidence & Monetary Escalation */}
        <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-5 space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Shield className="w-4 h-4 text-emerald-700" />
            AI Confidence & Escalation Thresholds
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-700">Minimum Extraction Confidence Floor</span>
              <span className="font-mono font-bold text-emerald-700">{policy.minExtractionConfidence}%</span>
            </div>
            <input
              type="range"
              min={70}
              max={98}
              value={policy.minExtractionConfidence}
              onChange={(e) => update('minExtractionConfidence', Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Documents or OCR fields below this score automatically escalate to a human desk officer.
            </p>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-700">High-Value Escalation Trigger</span>
              <span className="font-mono font-bold text-amber-700">
                ${policy.highValueEscalationUsd.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min={5000}
              max={100000}
              step={5000}
              value={policy.highValueEscalationUsd}
              onChange={(e) => update('highValueEscalationUsd', Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-700">Dual-Control (Maker-Checker) Threshold</span>
              <span className="font-mono font-bold text-rose-700">
                ${policy.dualControlThresholdUsd.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min={25000}
              max={500000}
              step={25000}
              value={policy.dualControlThresholdUsd}
              onChange={(e) => update('dualControlThresholdUsd', Number(e.target.value))}
              className="w-full accent-rose-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-700">AML False-Positive Auto-Clear Floor</span>
              <span className="font-mono font-bold text-sky-700">{policy.autoClearFpConfidence}%</span>
            </div>
            <input
              type="range"
              min={80}
              max={99}
              value={policy.autoClearFpConfidence}
              onChange={(e) => update('autoClearFpConfidence', Number(e.target.value))}
              className="w-full accent-sky-500"
            />
          </div>
        </div>

        {/* Credit Lending Policy & Hard Regulatory Locks */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-5 space-y-4">
            <div className="text-sm font-semibold text-slate-900">Credit Underwriting Policy Caps</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
                <span className="text-[11px] text-slate-600">Max Back-End DTI (%)</span>
                <input
                  type="number"
                  value={policy.maxDtiRatio}
                  onChange={(e) => update('maxDtiRatio', Number(e.target.value))}
                  className="mt-1 w-full bg-transparent text-lg font-mono font-bold text-slate-900 focus:outline-none"
                />
              </label>
              <label className="block rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
                <span className="text-[11px] text-slate-600">Min DSCR (x)</span>
                <input
                  type="number"
                  step={0.05}
                  value={policy.minDscrRatio}
                  onChange={(e) => update('minDscrRatio', Number(e.target.value))}
                  className="mt-1 w-full bg-transparent text-lg font-mono font-bold text-slate-900 focus:outline-none"
                />
              </label>
              <label className="block rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
                <span className="text-[11px] text-slate-600">Max Collateral LTV (%)</span>
                <input
                  type="number"
                  value={policy.maxLtvRatio}
                  onChange={(e) => update('maxLtvRatio', Number(e.target.value))}
                  className="mt-1 w-full bg-transparent text-lg font-mono font-bold text-slate-900 focus:outline-none"
                />
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-rose-500/30 bg-rose-50/90 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-rose-900">
              <Lock className="w-4 h-4 text-rose-700" />
              Hard Regulatory HITL Locks (Non-Bypassable)
            </div>
            {[
              { label: 'FinCEN SAR / Regulatory Report Filing', desc: 'AI can pre-populate Parts I–V; BSA Officer must submit.' },
              { label: 'Final Loan Approval & Credit Commitment', desc: 'AI computes DTI/DSCR/LTV; licensed Underwriter signs off.' },
              { label: 'Customer Account Closure & Freeze', desc: 'Requires Branch/Compliance Manager authorization.' },
            ].map((lock) => (
              <div
                key={lock.label}
                className="flex items-center justify-between gap-3 rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3.5 py-2.5"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-900">{lock.label}</div>
                  <div className="text-[11px] text-slate-600">{lock.desc}</div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-500/30 text-[11px] font-semibold shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" /> ENFORCED
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* External Hard Disk Storage Panel (Drive E:\) */}
      <div
        className={`rounded-2xl border p-5 space-y-4 ${
          storageStatus?.connected
            ? 'border-emerald-500/35 bg-gradient-to-br from-white via-[#FCFBF8] to-emerald-50/65'
            : 'border-orange-500/40 bg-orange-50/90'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-1">
              <HardDrive className="w-4 h-4" />
              External Hard Disk Primary Storage (Drive E:\)
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              {storageStatus?.connected
                ? `Connected: ${storageStatus.disk?.label || 'External HDD'} (${storageStatus.dataRoot})`
                : 'External Drive E:\\ Storage Offline'}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              All 5 desk databases, HITL sign-offs, uploaded documents, backups, and append-only SHA-256 audit logs auto-persist atomically to Drive E:\.
            </p>
          </div>
          <button
            disabled={!storageStatus?.connected}
            onClick={onCreateBackup}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition shrink-0"
          >
            <Archive className="w-4 h-4" />
            Create Snapshot Backup on E:\
          </button>
        </div>

        {storageStatus?.connected ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
              <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
                <div className="text-slate-600">Free Disk Space</div>
                <div className="text-sm font-mono font-bold text-emerald-700 mt-0.5">
                  {storageStatus.disk ? formatBytes(storageStatus.disk.free) : 'Mounted'}
                </div>
                <div className="text-[10px] text-slate-500">
                  {storageStatus.disk ? `of ${formatBytes(storageStatus.disk.size)} (${storageStatus.disk.fs})` : 'NTFS'}
                </div>
              </div>
              <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
                <div className="text-slate-600">State Database</div>
                <div className="text-sm font-mono font-bold text-slate-900 mt-0.5">
                  {formatBytes(storageStatus.stateSizeBytes)}
                </div>
                <div className="text-[10px] text-slate-500">Atomic JSON</div>
              </div>
              <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
                <div className="text-slate-600">Audit Ledger</div>
                <div className="text-sm font-mono font-bold text-sky-700 mt-0.5">
                  {storageStatus.auditCount ?? 0} Records
                </div>
                <div className="text-[10px] text-slate-500">Append-Only NDJSON</div>
              </div>
              <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
                <div className="text-slate-600">Stored Docs</div>
                <div className="text-sm font-mono font-bold text-slate-900 mt-0.5">
                  {storageStatus.documentCount ?? 0} Files
                </div>
                <div className="text-[10px] text-slate-500">E:\...\documents</div>
              </div>
              <div className="rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] p-3">
                <div className="text-slate-600">Backups / Exports</div>
                <div className="text-sm font-mono font-bold text-amber-700 mt-0.5">
                  {storageStatus.backupCount ?? 0} / {storageStatus.exportCount ?? 0}
                </div>
                <div className="text-[10px] text-slate-500">Snapshots & CSVs</div>
              </div>
            </div>

            {storageStatus.paths && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] font-mono text-slate-700">
                <div className="rounded-lg bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 truncate">
                  <span className="text-slate-500">DB: </span>
                  {storageStatus.paths.database}
                </div>
                <div className="rounded-lg bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 truncate">
                  <span className="text-slate-500">Audit: </span>
                  {storageStatus.paths.auditLedger}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex items-center gap-2 text-xs text-orange-900">
            <AlertTriangle className="w-4 h-4 text-orange-700 shrink-0" />
            <span>
              {storageStatus?.error ||
                'Storage service not reachable. Start with "npm run start" and ensure External Drive E:\\ is connected.'}
            </span>
          </div>
        )}
      </div>

      {/* Officer Persona & Optional Live Gemini API Key */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-5 space-y-3">
          <div className="text-sm font-semibold text-slate-900">Active Banker Session Persona</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs text-slate-600">Officer Name</span>
              <input
                type="text"
                value={officerName}
                onChange={(e) => onChangeOfficer(e.target.value, officerRole)}
                className="mt-1 w-full rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-600">Authorized Desk Role</span>
              <select
                value={officerRole}
                onChange={(e) => onChangeOfficer(officerName, e.target.value)}
                className="mt-1 w-full rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
              >
                <option value="DEVELOPER">DEVELOPER</option>
                <option value="VP Commercial Banking & Operations">VP Commercial Banking & Ops</option>
                <option value="BSA / AML Compliance Officer (MLRO)">BSA / AML Compliance Officer (MLRO)</option>
                <option value="Senior Credit Underwriter">Senior Credit Underwriter</option>
                <option value="Operations Controller (Checker)">Operations Controller (Checker)</option>
              </select>
            </label>
          </div>
        </div>

        {/* Free Multi-Model AI Server Hub */}
        <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Cpu className="w-4 h-4 text-emerald-700" />
              Free AI Server Hub (DeepSeek, Gemini, Kimi 3/K2, Qwen, Llama, Ollama)
            </div>
            <button
              onClick={handleTestFreeAi}
              disabled={testingAi}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {testingAi ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
              Test Free AI
            </button>
          </div>

          {/* Live Zero-Key Status Strip */}
          <div className="flex flex-wrap gap-2 text-[11px]">
            <span
              className={`px-2.5 py-1 rounded-lg font-semibold border ${
                serverDiscovery.ollamaOnline
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-[#F4F2EC] text-slate-600 border-[#E5E2D9]'
              }`}
            >
              🦙 Local Ollama: {serverDiscovery.ollamaOnline
                ? `ONLINE (${serverDiscovery.ollamaModels.map((m) => m.name).join(', ') || 'Ready'})`
                : 'Not detected (install ollama.com for unlimited offline AI)'}
            </span>
            <span className="px-2.5 py-1 rounded-lg font-semibold bg-sky-50 text-sky-800 border border-sky-200">
              ☁️ Pollinations Public Cloud: ZERO-KEY READY
            </span>
          </div>

          {/* Active Model Dropdown */}
          <label className="block">
            <span className="text-xs font-medium text-slate-600">Active Free AI Server Model</span>
            <select
              value={selectedAiModelId}
              onChange={(e) => onChangeSelectedAiModelId(e.target.value)}
              className="mt-1 w-full rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-2 text-xs sm:text-sm text-slate-900 font-medium focus:outline-none focus:border-emerald-600"
            >
              {(['Zero-Key Instant Free', 'DeepSeek Free', 'Google Gemini Free', 'Kimi (Moonshot) Free', 'Llama / Qwen / Mistral Free'] as const).map(
                (grp) => (
                  <optgroup key={grp} label={grp}>
                    {FREE_AI_MODEL_CATALOG.filter((m) => m.group === grp).map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label} [{m.badge}]
                      </option>
                    ))}
                  </optgroup>
                )
              )}
              {serverDiscovery.ollamaModels.length > 0 && (
                <optgroup label="Detected Local Ollama Models (Zero Key)">
                  {serverDiscovery.ollamaModels.map((om) => (
                    <option key={`ollama:${om.name}`} value={`ollama:${om.name}`}>
                      Local Ollama — {om.name} ({om.parameterSize || 'Local Free'})
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </label>

          {testResult && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-950">
              {testResult}
            </div>
          )}

          {/* Optional Free-Tier Cloud Keys (All Stored Locally — Never Required Thanks to Zero-Key Failover!) */}
          <div className="pt-2 border-t border-[#E5E2D9] space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <KeyRound className="w-3.5 h-3.5 text-sky-700" />
              Optional 100% Free-Tier Cloud Keys (1 OpenRouter Free Key unlocks DeepSeek R1 + V3 + Kimi + Qwen 3 + Llama 4 + Gemma 3!)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { field: 'openrouter' as const, label: 'OpenRouter Free Key (openrouter.ai)', ph: 'sk-or-v1-... (DeepSeek/Kimi/Qwen/Llama)' },
                { field: 'gemini' as const, label: 'Google Gemini Free Key (aistudio.google.com)', ph: 'AIza... (Gemini 2.5 / 2.0 Flash)' },
                { field: 'groq' as const, label: 'Groq Free Key (console.groq.com)', ph: 'gsk_... (Llama 3.3 / Kimi K2 / DeepSeek)' },
                { field: 'deepseek' as const, label: 'DeepSeek Direct Key (platform.deepseek.com)', ph: 'sk-... (optional)' },
                { field: 'moonshot' as const, label: 'Moonshot Kimi Key (platform.moonshot.ai)', ph: 'sk-... (optional)' },
                { field: 'github' as const, label: 'GitHub Models Free Token (github.com/marketplace/models)', ph: 'ghp_... (optional)' },
              ].map((k) => (
                <label key={k.field} className="block">
                  <span className="text-[11px] text-slate-600">{k.label}</span>
                  <input
                    type="password"
                    value={freeAiKeys[k.field]}
                    onChange={(e) =>
                      onChangeFreeAiKeys({ ...freeAiKeys, [k.field]: e.target.value })
                    }
                    placeholder={k.ph}
                    className="mt-0.5 w-full rounded-xl bg-[#F4F2EC] border border-[#E5E2D9] px-3 py-1.5 text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
