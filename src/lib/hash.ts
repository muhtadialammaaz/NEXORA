import type { AuditEntry } from '@/types/nexora';

// Deterministic tamper-evident hash chain (FNV-1a 64-bit style hex)
export function computeAuditHash(payload: {
  seq: number;
  timestamp: string;
  actor: string;
  action: string;
  entity: string;
  after: string;
  prevHash: string;
}): string {
  const raw = `${payload.seq}|${payload.timestamp}|${payload.actor}|${payload.action}|${payload.entity}|${payload.after}|${payload.prevHash}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < raw.length; i++) {
    const c = raw.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `nx-${part1}${part2}`;
}

export function verifyAuditChain(entries: AuditEntry[]): {
  valid: boolean;
  checkedCount: number;
  brokenAtSeq?: number;
} {
  if (entries.length === 0) return { valid: true, checkedCount: 0 };
  const ordered = [...entries].sort((a, b) => a.seq - b.seq);
  let expectedPrev = 'GENESIS-00000000';
  for (const entry of ordered) {
    if (entry.prevHash !== expectedPrev) {
      return { valid: false, checkedCount: ordered.length, brokenAtSeq: entry.seq };
    }
    const recomputed = computeAuditHash({
      seq: entry.seq,
      timestamp: entry.timestamp,
      actor: entry.actor,
      action: entry.action,
      entity: entry.entity,
      after: entry.after,
      prevHash: entry.prevHash,
    });
    if (entry.hash !== recomputed) {
      return { valid: false, checkedCount: ordered.length, brokenAtSeq: entry.seq };
    }
    expectedPrev = entry.hash;
  }
  return { valid: true, checkedCount: ordered.length };
}
