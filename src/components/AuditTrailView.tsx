import React, { useState } from 'react';
import {
  ShieldCheck,
  Search,
  Download,
  CheckCircle2,
  AlertOctagon,
  Link2,
  Database,
  Scale,
  Terminal,
  HardDrive,
} from 'lucide-react';
import { AuditLogEntry } from '../types/banking';
import { exportAuditAsCsv, verifyAuditChain } from '../engine/auditLedger';

interface Props {
  entries: AuditLogEntry[];
  onExportToDriveE?: (csv: string, entries: AuditLogEntry[]) => Promise<void>;
}

export function AuditTrailView({ entries, onExportToDriveE }: Props) {
  const [query, setQuery] = useState('');
  const [actorFilter, setActorFilter] = useState<'ALL' | AuditLogEntry['actorType']>('ALL');
  const [verification, setVerification] = useState<{
    checked: boolean;
    valid: boolean;
    count: number;
    brokenAtId?: string;
  } | null>(null);

  const filtered = entries.filter((e) => {
    if (actorFilter !== 'ALL' && e.actorType !== actorFilter) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      e.id.toLowerCase().includes(q) ||
      e.action.toLowerCase().includes(q) ||
      e.actorName.toLowerCase().includes(q) ||
      e.toolCall.toLowerCase().includes(q) ||
      e.promptOrTrigger.toLowerCase().includes(q) ||
      e.dataSources.some((d) => d.toLowerCase().includes(q)) ||
      e.rulesApplied.some((r) => r.toLowerCase().includes(q))
    );
  });

  const handleVerify = async () => {
    const res = await verifyAuditChain(entries);
    setVerification({
      checked: true,
      valid: res.valid,
      count: res.checkedCount,
      brokenAtId: res.brokenAtId,
    });
  };

  const handleExportCsv = () => {
    const csv = exportAuditAsCsv(entries);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aegisdesk-immutable-audit-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aegisdesk-immutable-audit-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 uppercase tracking-wider mb-1">
            <Link2 className="w-3.5 h-3.5" />
            SHA-256 Hash-Chained Regulatory Ledger
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Immutable Audit Trail</h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Every prompt, AI tool invocation, data source queried, policy rule evaluated, and officer sign-off is cryptographically chained for OCC, FinCEN, and internal audit examiners.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleVerify}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition"
          >
            <ShieldCheck className="w-4 h-4" />
            Verify SHA-256 Chain
          </button>
          {onExportToDriveE && (
            <button
              onClick={() => onExportToDriveE(exportAuditAsCsv(entries), entries)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-sky-100 text-sky-800 hover:bg-sky-500/30 border border-sky-500/40 transition"
            >
              <HardDrive className="w-3.5 h-3.5" />
              Save to Drive E:\
            </button>
          )}
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-[#EFECE4] text-slate-800 hover:bg-[#DFDBD0] border border-[#D8D4C8] transition"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
          <button
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-[#EFECE4] text-slate-800 hover:bg-[#DFDBD0] border border-[#D8D4C8] transition"
          >
            <Download className="w-3.5 h-3.5" />
            JSON
          </button>
        </div>
      </div>

      {/* Verification banner */}
      {verification && (
        <div
          className={`rounded-xl border px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm ${
            verification.valid
              ? 'bg-emerald-50 border-emerald-500/40 text-emerald-900'
              : 'bg-rose-50 border-rose-500/40 text-rose-900'
          }`}
        >
          {verification.valid ? (
            <>
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>
                <strong>Chain Integrity Verified (100%):</strong> All {verification.count} audit records recomputed with valid SHA-256 linkage and zero tampering detected.
              </span>
            </>
          ) : (
            <>
              <AlertOctagon className="w-5 h-5 text-rose-700 shrink-0" />
              <span>
                <strong>Tampering Detected:</strong> Hash mismatch at record {verification.brokenAtId}.
              </span>
            </>
          )}
        </div>
      )}

      {/* Search & Actor Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by audit ID, prompt, tool call, data source, or compliance rule..."
            className="w-full rounded-xl bg-white border border-[#E5E2D9] pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(['ALL', 'AI_AGENT', 'HUMAN_OFFICER', 'POLICY_ENGINE'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setActorFilter(t)}
              className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap border transition ${
                actorFilter === t
                  ? 'bg-sky-100 text-sky-800 border-sky-500/40'
                  : 'bg-white text-slate-600 border-[#E5E2D9] hover:text-slate-900'
              }`}
            >
              {t === 'ALL' ? 'All Actors' : t.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Entries List */}
      <div className="space-y-3">
        {filtered.map((entry) => (
          <div
            key={entry.id}
            className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-4 hover:border-[#D8D4C8] transition"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-emerald-700">
                  {entry.id}
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#EFECE4] text-slate-800 border border-[#D8D4C8]">
                  {entry.actorType}
                </span>
                <span className="text-xs text-slate-700 font-medium">
                  {entry.actorName} ({entry.actorRole})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    entry.outcome === 'APPROVED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : entry.outcome === 'ESCALATED' || entry.outcome === 'BLOCKED'
                        ? 'bg-orange-100 text-orange-800'
                        : entry.outcome === 'REJECTED'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-sky-50 text-sky-800'
                  }`}
                >
                  {entry.outcome}
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  {entry.timestamp.replace('T', ' ').slice(0, 19)}Z
                </span>
              </div>
            </div>

            <div className="text-sm font-semibold text-slate-900">{entry.action}</div>
            <div className="text-xs text-slate-700 mt-1">
              <span className="text-slate-500">Prompt / Trigger: </span>
              {entry.promptOrTrigger}
            </div>

            <div className="mt-2.5 grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px]">
              <div className="rounded-lg bg-[#F4F2EC] border border-[#E7E4DC] p-2">
                <div className="text-slate-500 flex items-center gap-1 mb-0.5">
                  <Terminal className="w-3 h-3 text-sky-700" /> Tool Call
                </div>
                <div className="font-mono text-sky-800 break-all">{entry.toolCall}</div>
              </div>
              <div className="rounded-lg bg-[#F4F2EC] border border-[#E7E4DC] p-2">
                <div className="text-slate-500 flex items-center gap-1 mb-0.5">
                  <Database className="w-3 h-3 text-emerald-700" /> Data Sources
                </div>
                <div className="text-slate-800">{entry.dataSources.join(', ')}</div>
              </div>
              <div className="rounded-lg bg-[#F4F2EC] border border-[#E7E4DC] p-2">
                <div className="text-slate-500 flex items-center gap-1 mb-0.5">
                  <Scale className="w-3 h-3 text-amber-700" /> Rules Applied
                </div>
                <div className="text-amber-900">{entry.rulesApplied.join(', ')}</div>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-500 pt-2 border-t border-[#E7E4DC]">
              <span className="truncate max-w-full">SHA-256: {entry.hash}</span>
              <span className="truncate max-w-full">Prev: {entry.previousHash.slice(0, 16)}…</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
