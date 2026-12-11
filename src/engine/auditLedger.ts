import { AuditLogEntry } from '../types/banking';

/**
 * Computes a deterministic SHA-256 hex digest using Web Crypto API (with fast fallback)
 * to create a tamper-evident, hash-chained immutable audit ledger for banking examiners.
 */
export async function computeSha256(payload: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const encoder = new TextEncoder();
      const data = encoder.encode(payload);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // Fallback below if non-secure context
  }
  // Deterministic 64-hex fallback hash (FNV-1a extended) for non-HTTPS LAN testing
  let h1 = 0xdeadbeef ^ payload.length;
  let h2 = 0x41c6ce57 ^ payload.length;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const part = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return `${part(h1)}${part(h2)}${part(h1 ^ h2)}${part(h1 + h2)}${part(h2 * 3)}${part(h1 * 7)}${part(h1 ^ 0x9e3779b9)}${part(h2 ^ 0x85ebca6b)}`;
}

export function serializeForHash(
  entry: Omit<AuditLogEntry, 'hash'>
): string {
  return JSON.stringify({
    id: entry.id,
    sequence: entry.sequence,
    timestamp: entry.timestamp,
    actorType: entry.actorType,
    actorName: entry.actorName,
    category: entry.category,
    action: entry.action,
    promptOrTrigger: entry.promptOrTrigger,
    toolCall: entry.toolCall,
    dataSources: entry.dataSources,
    rulesApplied: entry.rulesApplied,
    confidence: entry.confidence,
    outcome: entry.outcome,
    previousHash: entry.previousHash,
  });
}

export async function appendAuditEntry(
  existingLog: AuditLogEntry[],
  draft: Omit<AuditLogEntry, 'id' | 'sequence' | 'timestamp' | 'previousHash' | 'hash'>
): Promise<AuditLogEntry> {
  const latest = existingLog[0]; // log stored newest-first
  const sequence = latest ? latest.sequence + 1 : 1;
  const previousHash = latest ? latest.hash : '0'.repeat(64);
  const timestamp = new Date().toISOString();
  const id = `AUD-${String(sequence).padStart(5, '0')}`;

  const unsigned: Omit<AuditLogEntry, 'hash'> = {
    id,
    sequence,
    timestamp,
    previousHash,
    ...draft,
  };

  const hash = await computeSha256(serializeForHash(unsigned));
  return { ...unsigned, hash };
}

export async function verifyAuditChain(
  logNewestFirst: AuditLogEntry[]
): Promise<{ valid: boolean; checkedCount: number; brokenAtId?: string }> {
  const chronological = [...logNewestFirst].sort((a, b) => a.sequence - b.sequence);
  let expectedPrev = '0'.repeat(64);

  for (const entry of chronological) {
    if (entry.previousHash !== expectedPrev) {
      return { valid: false, checkedCount: chronological.length, brokenAtId: entry.id };
    }
    const { hash, ...rest } = entry;
    const recomputed = await computeSha256(serializeForHash(rest));
    if (recomputed !== hash) {
      return { valid: false, checkedCount: chronological.length, brokenAtId: entry.id };
    }
    expectedPrev = hash;
  }

  return { valid: true, checkedCount: chronological.length };
}

export function exportAuditAsCsv(entries: AuditLogEntry[]): string {
  const headers = [
    'ID',
    'Seq',
    'Timestamp',
    'ActorType',
    'ActorName',
    'Category',
    'Action',
    'ToolCall',
    'DataSources',
    'RulesApplied',
    'Confidence',
    'Outcome',
    'Hash',
  ];
  const escape = (v: string | number | undefined) =>
    `"${String(v ?? '').replace(/"/g, '""')}"`;

  const rows = entries.map((e) =>
    [
      e.id,
      e.sequence,
      e.timestamp,
      e.actorType,
      e.actorName,
      e.category,
      e.action,
      e.toolCall,
      e.dataSources.join(' | '),
      e.rulesApplied.join(' | '),
      e.confidence ?? '',
      e.outcome,
      e.hash,
    ]
      .map(escape)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}
