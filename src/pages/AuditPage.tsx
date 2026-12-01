import React, { useState } from 'react';
import { CheckCircle2, Download, ShieldCheck } from 'lucide-react';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';
import { verifyAuditChain } from '@/lib/hash';
import { useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';

export const AuditPage: React.FC = () => {
  const { t, toast } = useUI();
  const { db, exportCSV } = useStore();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [integrityResult, setIntegrityResult] = useState<{ valid: boolean; checkedCount: number } | null>(null);

  const filtered = db.auditLog
    .slice()
    .reverse()
    .filter((entry) => {
      const matchRole = roleFilter === 'all' || entry.role === roleFilter;
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        entry.action.toLowerCase().includes(q) ||
        entry.agent.toLowerCase().includes(q) ||
        entry.entity.toLowerCase().includes(q) ||
        entry.after.toLowerCase().includes(q);
      return matchRole && matchSearch;
    });

  const handleCheckIntegrity = () => {
    const res = verifyAuditChain(db.auditLog);
    setIntegrityResult(res);
    toast(
      res.valid
        ? `হ্যাশ-চেইন অখণ্ডতা যাচাই সফল (${res.checkedCount}টি এন্ট্রি)!`
        : 'সতর্কতা: চেইন অসামঞ্জস্য পাওয়া গেছে!',
      res.valid
        ? `Hash-chain verified across ${res.checkedCount} entries!`
        : 'Integrity mismatch detected!',
      res.valid ? 'success' : 'error'
    );
  };

  const handleDownload = () => {
    const csv = exportCSV('audit');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nexora-audit-log.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast('অডিট লগ CSV ডাউনলোড হয়েছে', 'Audit CSV exported');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone="green">{t('হ্যাশ-চেইন অডিট লগ (/audit)', 'Tamper-Evident Audit Log')}</Badge>
          <h1 className="mt-1 text-2xl font-bold text-[#1A241E]">
            {t('অ্যাপেন্ড-অনলি হ্যাশ-চেইন অডিট ট্রেইল', 'Append-Only Hash-Chained Audit Log')}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" size="sm" onClick={handleCheckIntegrity}>
            <ShieldCheck className="h-4 w-4" />
            <span>{t('চেইন ইন্টেগ্রিটি যাচাই', 'Verify Integrity')}</span>
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="h-4 w-4" />
            <span>{t('CSV এক্সপোর্ট', 'Export CSV')}</span>
          </Button>
        </div>
      </div>

      {integrityResult && (
        <Card className={integrityResult.valid ? 'border-[#1B5E3F] bg-[#EEF5F0]' : 'border-[#DC2626] bg-[#FEF2F2]'}>
          <div className="flex items-center gap-2 font-bold text-sm">
            <CheckCircle2 className="h-5 w-5 text-[#1B5E3F]" />
            <span>
              {integrityResult.valid
                ? t(
                    `হ্যাশ-চেইন ১০০% অক্ষুণ্ণ: ${integrityResult.checkedCount}টি এন্ট্রি যাচাইকৃত।`,
                    `Hash-chain 100% intact across ${integrityResult.checkedCount} sequential entries.`
                  )
                : t('হ্যাশ চেইনে অসামঞ্জস্য পাওয়া গেছে', 'Hash-chain break detected')}
            </span>
          </div>
        </Card>
      )}

      <div className="flex flex-wrap gap-2">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('অ্যাকশন, এজেন্ট বা অর্ডার দিয়ে খুঁজুন...', 'Filter by action, agent, entity...')}
          className="max-w-sm"
          aria-label="Search audit log"
        />
        {['all', 'seller', 'admin', 'reseller', 'system'].map((r) => (
          <Button
            key={r}
            size="sm"
            variant={roleFilter === r ? 'primary' : 'outline'}
            onClick={() => setRoleFilter(r)}
          >
            {r}
          </Button>
        ))}
      </div>

      <div className="space-y-2.5">
        {filtered.map((e) => (
          <Card key={e.id} className="p-3.5 space-y-1.5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="gray">#{e.seq}</Badge>
                <span className="font-bold text-[#1B5E3F]">{e.action}</span>
                <Badge tone="blue">{e.role}</Badge>
                <span className="text-xs text-[#526057]">{e.agent}</span>
              </div>
              <span className="text-xs font-mono text-[#526057]">{e.timestamp.slice(0, 19).replace('T', ' ')}</span>
            </div>
            <p className="text-[#1A241E]">
              <strong>{e.entity}</strong>: {e.before} → <strong>{e.after}</strong> ({e.actor})
            </p>
            <p className="text-[11px] font-mono text-[#526057] break-all">
              prev: {e.prevHash} | hash: {e.hash}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
};
