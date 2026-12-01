import React from 'react';
import { Award, CheckCircle2, Handshake, Wallet } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { SimulatedBadge } from '@/components/shared/Badges';
import { formatBDT, useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';

export const ResellersTab: React.FC = () => {
  const { t, toast, persona } = useUI();
  const { db, requestResellerPayout, approveResellerPayout } = useStore();

  const sorted = [...db.resellers].sort((a, b) => b.totalSales - a.totalSales);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-lg text-[#1B5E3F]">
          <Handshake className="h-5 w-5" />
          <h2>
            {persona === 'reseller'
              ? t('রিসেলার পোর্টাল (হোলসেল ক্যাটালগ ও কমিশন)', 'Reseller Portal (Wholesale Catalog & Payouts)')
              : t('রিসেলার ম্যানেজমেন্ট ও লিডারবোর্ড', 'Reseller Management & Leaderboard')}
          </h2>
        </div>
        <SimulatedBadge label={t('রিসেলার পে-আউট (ডেমো)', 'Reseller Payouts (Simulated)')} />
      </div>

      {/* Commission Tiers */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { tier: 'Silver (5%)', descBn: '০ – ২৫,০০০৳ মাসিক বিক্রি', descEn: '৳0 – ৳25,000 monthly sales', tone: 'gray' as const },
          { tier: 'Gold (8%)', descBn: '২৫,০০১ – ৪৫,০০০৳ বিক্রি', descEn: '৳25,001 – ৳45,000 sales', tone: 'amber' as const },
          { tier: 'Platinum (12%)', descBn: '৪৫,০০০৳+ বিক্রি', descEn: '৳45,000+ monthly sales', tone: 'green' as const },
        ].map((item) => (
          <Card key={item.tier} className="p-3.5 space-y-1">
            <Badge tone={item.tone}>{item.tier}</Badge>
            <p className="text-sm font-medium text-[#2D3831]">{t(item.descBn, item.descEn)}</p>
          </Card>
        ))}
      </div>

      {/* Reseller Leaderboard & Payout Ledger */}
      <div className="grid gap-3 md:grid-cols-2">
        {sorted.map((r, idx) => (
          <Card key={r.id} className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF5F0] font-bold text-sm text-[#1B5E3F]">
                  #{idx + 1}
                </span>
                <div>
                  <h3 className="font-bold text-[#1A241E]">{r.name}</h3>
                  <p className="text-xs text-[#526057]">{r.district} • {r.totalOrders} {t('অর্ডার', 'orders')}</p>
                </div>
              </div>
              <Badge tone={r.commissionRate === 12 ? 'green' : r.commissionRate === 8 ? 'amber' : 'gray'}>
                <Award className="h-3 w-3" />
                <span>{r.tier}</span>
              </Badge>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#FAF8F4] p-2.5 text-center text-xs">
              <div>
                <p className="text-[#526057]">{t('মোট বিক্রি', 'Sales')}</p>
                <p className="font-bold">{formatBDT(r.totalSales)}</p>
              </div>
              <div>
                <p className="text-[#526057]">{t('মোট আয়', 'Earned')}</p>
                <p className="font-bold text-[#1B5E3F]">{formatBDT(r.commissionEarned)}</p>
              </div>
              <div>
                <p className="text-[#526057]">{t('বকেয়া পে-আউট', 'Pending')}</p>
                <p className="font-bold text-[#E86A24]">{formatBDT(r.pendingPayout)}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {r.pendingPayout > 0 && !r.payoutRequested && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    requestResellerPayout(r.id);
                    toast(`${r.name} পে-আউট অনুরোধ পাঠিয়েছেন`, `Payout requested for ${r.name}`);
                  }}
                >
                  <Wallet className="h-4 w-4" />
                  <span>{t('পে-আউট অনুরোধ (ডেমো)', 'Request Payout (Sim)')}</span>
                </Button>
              )}
              {r.pendingPayout > 0 && r.payoutRequested && persona !== 'reseller' && (
                <Button
                  variant="accent"
                  size="sm"
                  onClick={() => {
                    approveResellerPayout(r.id);
                    toast(`${r.name} এর ৳${r.pendingPayout} পে-আউট অনুমোদিত!`, `Approved ৳${r.pendingPayout} payout!`);
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{t(`পে-আউট অনুমোদন (${formatBDT(r.pendingPayout)})`, `Approve Payout (${formatBDT(r.pendingPayout)})`)}</span>
                </Button>
              )}
              {r.pendingPayout === 0 && <Badge tone="green">{t('পরিশোধিত', 'Settled')}</Badge>}
            </div>
          </Card>
        ))}
      </div>

      {/* Shareable Wholesale Catalog Preview */}
      <Card className="space-y-3">
        <h3 className="font-bold text-base text-[#1B5E3F]">
          {t('শেয়ারযোগ্য রিসেলার হোলসেল ক্যাটালগ', 'Shareable Reseller Wholesale Catalog')}
        </h3>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {db.products.slice(0, 9).map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-xl border border-[#EFECE4] bg-[#FAF8F4] p-2.5 text-sm">
              <span className="truncate font-medium">
                {p.emoji} {t(p.nameBn, p.nameEn)}
              </span>
              <div className="text-right shrink-0 ml-2">
                <p className="font-bold text-[#1B5E3F]">{formatBDT(p.wholesalePrice)}</p>
                <p className="text-[11px] text-[#526057]">MRP {formatBDT(p.price)}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
