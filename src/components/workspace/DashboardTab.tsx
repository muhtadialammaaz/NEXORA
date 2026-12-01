import React from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  CreditCard,
  MessageSquare,
  Package,
  Radio,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { AIDraftBadge, SimulatedBadge } from '@/components/shared/Badges';
import { computeRestockForecast } from '@/lib/aiEngine';
import { formatBDT, useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';

export const DashboardTab: React.FC<{ onNavigateTab: (tab: string) => void }> = ({ onNavigateTab }) => {
  const { t } = useUI();
  const { db } = useStore();

  const nonCancelled = db.orders.filter((o) => o.status !== 'cancelled');
  const todaySales = nonCancelled.slice(0, 12).reduce((s, o) => s + o.total, 0);
  const pendingOrders = db.orders.filter((o) => o.status === 'pending_approval' || o.status === 'draft_ai').length;
  const unpaidCod = db.orders
    .filter((o) => o.paymentMethod === 'COD' && o.paymentStatus !== 'paid' && o.status !== 'cancelled')
    .reduce((s, o) => s + o.total, 0);

  const restockAlerts = computeRestockForecast(db.products).filter((r) => r.urgency === 'critical');
  const activeLive = db.liveSessions.find((l) => l.status === 'live');
  const pendingApprovals = db.approvals.filter((a) => a.status === 'pending').length;

  return (
    <div className="space-y-5">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#526057]">
            <span>{t('আজকের বিক্রি', "Today's Sales")}</span>
            <TrendingUp className="h-4 w-4 text-[#1B5E3F]" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-[#1B5E3F]">{formatBDT(todaySales)}</p>
          <p className="text-xs text-[#526057]">{t(`মোট ${nonCancelled.length} সক্রিয় অর্ডার`, `${nonCancelled.length} active orders`)}</p>
        </Card>

        <Card className="space-y-1 cursor-pointer hover:border-[#E86A24]" onClick={() => onNavigateTab('inbox')}>
          <div className="flex items-center justify-between text-xs font-semibold text-[#526057]">
            <span>{t('অপেক্ষমাণ অর্ডার', 'Pending Approval')}</span>
            <MessageSquare className="h-4 w-4 text-[#E86A24]" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-[#E86A24]">{pendingOrders}</p>
          <p className="text-xs text-[#526057]">{t(`${pendingApprovals}টি AI অনুমোদন কিউ`, `${pendingApprovals} AI cards waiting`)}</p>
        </Card>

        <Card className="space-y-1 cursor-pointer hover:border-[#1B5E3F]" onClick={() => onNavigateTab('inventory')}>
          <div className="flex items-center justify-between text-xs font-semibold text-[#526057]">
            <span>{t('কম স্টক সতর্কতা', 'Low Stock Alerts')}</span>
            <Package className="h-4 w-4 text-[#B45309]" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-[#B45309]">{restockAlerts.length}</p>
          <p className="text-xs text-[#526057]">{t('রিস্টক পরামর্শ প্রস্তুত', 'Restock estimates ready')}</p>
        </Card>

        <Card className="space-y-1 cursor-pointer hover:border-[#1B5E3F]" onClick={() => onNavigateTab('payments')}>
          <div className="flex items-center justify-between text-xs font-semibold text-[#526057]">
            <span>{t('অপরিশোধিত COD', 'Unpaid COD')}</span>
            <CreditCard className="h-4 w-4 text-[#1B5E3F]" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-[#1A241E]">{formatBDT(unpaidCod)}</p>
          <p className="text-xs text-[#526057]">{t('কুরিয়ার সেটেলমেন্ট বাকি', 'Awaiting courier collection')}</p>
        </Card>
      </div>

      {/* Live Session Banner + One Primary Action */}
      <Card className="border-2 border-[#C6DDD0] bg-[#FAFDFB]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="red">
                <Radio className="h-3.5 w-3.5" />
                <span>{t('লাইভ সেলিং সক্রিয়', 'Live Selling Active')}</span>
              </Badge>
              <SimulatedBadge />
            </div>
            <h2 className="text-lg font-bold text-[#1A241E]">
              {activeLive ? t(activeLive.titleBn, activeLive.titleEn) : t('কোনো লাইভ চলছে না', 'No active live')}
            </h2>
            {activeLive && (
              <p className="text-sm text-[#4A554E]">
                {t(
                  `${activeLive.viewers} দর্শক • ${activeLive.comments.filter((c) => c.status === 'new').length}টি নতুন অর্ডার কমেন্ট কিউতে`,
                  `${activeLive.viewers} viewers • ${activeLive.comments.filter((c) => c.status === 'new').length} new order comments in queue`
                )}
              </p>
            )}
          </div>
          <Button variant="accent" onClick={() => onNavigateTab('live')}>
            <span>{t('লাইভ কিউ খুলুন', 'Open Live Selling Queue')}</span>
          </Button>
        </div>
      </Card>

      {/* Two-Column: AI Suggestions + Agent Activity Feed */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-[#1B5E3F]">
              <Sparkles className="h-5 w-5" />
              <h3>{t('আজকের এআই পরামর্শ', 'AI Suggestions of the Day')}</h3>
            </div>
            <AIDraftBadge />
          </div>

          <div className="space-y-2.5">
            {restockAlerts.slice(0, 2).map((r) => (
              <div key={r.productId} className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-sm space-y-1">
                <div className="flex items-center justify-between font-semibold text-[#92400E]">
                  <span className="inline-flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4" />
                    {t(r.productNameBn, r.productNameEn)}
                  </span>
                  <span>{t(`${r.daysUntilStockout} দিন বাকি`, `${r.daysUntilStockout}d left`)}</span>
                </div>
                <p className="text-[#4A554E]">{t(r.reasonBn, r.reasonEn)}</p>
              </div>
            ))}

            <div className="rounded-xl border border-[#C6DDD0] bg-[#EEF5F0] p-3 text-sm space-y-1">
              <p className="font-semibold text-[#1B5E3F]">
                {t('গ্রোথ কোচ টিপ (অনুমান):', 'Growth Coach Tip (Estimate):')}
              </p>
              <p className="text-[#2D3831]">
                {t(
                  'যেসব পোস্টের প্রথম লাইনে দাম (৳) লেখা থাকে সেখানে ২.৪x বেশি অর্ডার কনভার্শন দেখা গেছে।',
                  'Posts with price (৳) in line 1 show higher comment-to-order conversion in your seeded post log.'
                )}
              </p>
            </div>
          </div>

          <div className="pt-1">
            <Button variant="secondary" size="sm" onClick={() => onNavigateTab('approvals')}>
              <CheckCircle2 className="h-4 w-4" />
              <span>{t(`অ্যাপ্রুভাল সেন্টারে যান (${pendingApprovals})`, `Open Approval Center (${pendingApprovals})`)}</span>
            </Button>
          </div>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-[#1B5E3F]">
              <Bot className="h-5 w-5" />
              <h3>{t('সাম্প্রতিক এজেন্ট কার্যক্রম', 'Recent Agent Activity Feed')}</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('agents')}
              className="text-xs font-bold text-[#1B5E3F] underline cursor-pointer"
            >
              {t('সব এজেন্ট দেখুন', 'View all agents')}
            </button>
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {db.auditLog
              .slice()
              .reverse()
              .slice(0, 6)
              .map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-start justify-between gap-2 rounded-xl border border-[#EFECE4] bg-[#FAF8F4] p-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#1A241E] truncate">
                      {entry.agent} • <span className="text-[#1B5E3F]">{entry.action}</span>
                    </p>
                    <p className="text-xs text-[#4A554E] truncate">{entry.after}</p>
                  </div>
                  <span className="text-[11px] text-[#6B756F] shrink-0">
                    {entry.timestamp.slice(11, 16)}
                  </span>
                </div>
              ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
