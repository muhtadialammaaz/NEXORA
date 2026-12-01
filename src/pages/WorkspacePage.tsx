import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  Bot,
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Handshake,
  LayoutDashboard,
  MessageCircle,
  MessageSquare,
  Package,
  Radio,
  Sparkles,
  TrendingUp,
  Truck,
  Users,
  Workflow,
} from 'lucide-react';
import { Badge, Skeleton } from '@/components/ui/primitives';
import { DashboardTab } from '@/components/workspace/DashboardTab';
import { InboxTab } from '@/components/workspace/InboxTab';
import { InventoryTab } from '@/components/workspace/InventoryTab';
import { PaymentsTab } from '@/components/workspace/PaymentsTab';
import { ShippingTab } from '@/components/workspace/ShippingTab';
import { PostStudioTab } from '@/components/workspace/PostStudioTab';
import { LiveSellingTab } from '@/components/workspace/LiveSellingTab';
import { MessagingKbTab } from '@/components/workspace/MessagingKbTab';
import { CustomersTab } from '@/components/workspace/CustomersTab';
import { ResellersTab } from '@/components/workspace/ResellersTab';
import { ReportsTab } from '@/components/workspace/ReportsTab';
import { GrowthCoachTab } from '@/components/workspace/GrowthCoachTab';
import { AgentsMemoryTab } from '@/components/workspace/AgentsMemoryTab';
import { useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';

const TABS = [
  { id: 'dashboard', icon: LayoutDashboard, labelBn: 'ড্যাশবোর্ড', labelEn: 'Dashboard' },
  { id: 'inbox', icon: MessageSquare, labelBn: 'অর্ডার ইনবক্স', labelEn: 'Order Inbox' },
  { id: 'approvals', icon: CheckCircle2, labelBn: 'অ্যাপ্রুভাল সেন্টার', labelEn: 'Approvals' },
  { id: 'inventory', icon: Package, labelBn: 'ইনভেন্টরি ও স্টক', labelEn: 'Inventory' },
  { id: 'payments', icon: CreditCard, labelBn: 'পেমেন্ট ট্র্যাকিং', labelEn: 'Payments' },
  { id: 'shipping', icon: Truck, labelBn: 'শিপিং ও COD ঝুঁকি', labelEn: 'Shipping & Risk' },
  { id: 'live', icon: Radio, labelBn: 'লাইভ সেলিং', labelEn: 'Live Selling' },
  { id: 'posts', icon: Sparkles, labelBn: 'এআই পোস্ট স্টুডিও', labelEn: 'Post Studio' },
  { id: 'growth', icon: TrendingUp, labelBn: 'গ্রোথ কোচ', labelEn: 'Growth Coach' },
  { id: 'messaging', icon: MessageCircle, labelBn: 'কাস্টমার কেয়ার ও KB', labelEn: 'Care & KB' },
  { id: 'customers', icon: Users, labelBn: 'ক্রেতা CRM', labelEn: 'Customers' },
  { id: 'resellers', icon: Handshake, labelBn: 'রিসেলার', labelEn: 'Resellers' },
  { id: 'reports', icon: BarChart3, labelBn: 'রিপোর্ট', labelEn: 'Reports' },
  { id: 'agents', icon: Bot, labelBn: 'এআই এজেন্ট', labelEn: 'AI Agents' },
  { id: 'memory', icon: Brain, labelBn: 'মেমোরি', labelEn: 'Memory' },
  { id: 'workflows', icon: Workflow, labelBn: 'অটোমেশন', labelEn: 'Workflows' },
] as const;

export const WorkspacePage: React.FC = () => {
  const { t, persona } = useUI();
  const { db } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || (persona === 'reseller' ? 'resellers' : 'dashboard');
  const [tabletCollapsed, setTabletCollapsed] = useState(true);
  const [postStudioProdId, setPostStudioProdId] = useState<string | undefined>(undefined);
  const [loadingBrief, setLoadingBrief] = useState(false);

  const setTab = (tabId: string) => {
    setSearchParams({ tab: tabId });
  };

  useEffect(() => {
    setLoadingBrief(true);
    const id = setTimeout(() => setLoadingBrief(false), 60);
    return () => clearTimeout(id);
  }, [activeTab]);

  const pendingApprovals = db.approvals.filter((a) => a.status === 'pending').length;

  return (
    <div className="flex flex-col sm:flex-row gap-4 lg:gap-6 items-start">
      {/* Tablet (640-1023px) & Desktop (>=1024px) Sidebar */}
      <aside
        aria-label={t('ওয়ার্কস্পেস মেনু', 'Workspace sidebar')}
        className={`hidden sm:flex flex-col shrink-0 rounded-2xl border border-[#E2DDD3] bg-white p-2.5 sticky top-[74px] transition-all ${
          tabletCollapsed ? 'sm:w-[74px] lg:w-[235px]' : 'sm:w-[225px] lg:w-[235px]'
        }`}
      >
        <div className="flex items-center justify-between px-2 pb-2 mb-1 border-b border-[#EFECE4] lg:hidden">
          {!tabletCollapsed && <span className="text-xs font-bold text-[#1B5E3F]">MENU</span>}
          <button
            type="button"
            onClick={() => setTabletCollapsed((c) => !c)}
            aria-label={t('সাইডবার ছোট/বড় করুন', 'Toggle sidebar')}
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl hover:bg-[#F3F1EC] cursor-pointer"
          >
            {tabletCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="space-y-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTab(tab.id)}
                title={t(tab.labelBn, tab.labelEn)}
                className={`w-full min-h-[44px] flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#1B5E3F] text-white'
                    : 'text-[#2D3831] hover:bg-[#EEF5F0] hover:text-[#1B5E3F]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span
                  className={`truncate ${
                    tabletCollapsed ? 'hidden lg:inline' : 'inline'
                  }`}
                >
                  {t(tab.labelBn, tab.labelEn)}
                </span>
                {tab.id === 'approvals' && pendingApprovals > 0 && (
                  <span
                    className={`ml-auto rounded-full bg-[#E86A24] px-1.5 py-0.5 text-[10px] font-bold text-white ${
                      tabletCollapsed ? 'hidden lg:inline-block' : 'inline-block'
                    }`}
                  >
                    {pendingApprovals}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Phone (360-639px) Module Selector */}
      <div className="w-full sm:hidden">
        <label htmlFor="mobile-module-select" className="sr-only">
          {t('মডিউল বাছাই করুন', 'Choose module')}
        </label>
        <select
          id="mobile-module-select"
          value={activeTab}
          onChange={(e) => setTab(e.target.value)}
          className="w-full min-h-[48px] rounded-xl border-2 border-[#1B5E3F] bg-white px-3 text-base font-bold text-[#1B5E3F]"
        >
          {TABS.map((tab) => (
            <option key={tab.id} value={tab.id}>
              {t(tab.labelBn, tab.labelEn)}
            </option>
          ))}
        </select>
      </div>

      {/* Active Workspace Content */}
      <section className="flex-1 min-w-0 w-full space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1A241E]">
              {t(
                TABS.find((x) => x.id === activeTab)?.labelBn ?? 'ওয়ার্কস্পেস',
                TABS.find((x) => x.id === activeTab)?.labelEn ?? 'Workspace'
              )}
            </h1>
            <p className="text-xs sm:text-sm text-[#526057]">
              {t('আপন বুটিক বিডি • সক্রিয় পার্সোনা:', 'Apon Boutique BD • Active Persona:')}{' '}
              <strong className="text-[#1B5E3F] uppercase">{persona}</strong>
            </p>
          </div>
          <Badge tone="green">
            {t(`এআই অনুমোদন বাকি: ${pendingApprovals}`, `Pending AI Approvals: ${pendingApprovals}`)}
          </Badge>
        </div>

        {loadingBrief ? (
          <div className="space-y-3">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-44 w-full" />
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && <DashboardTab onNavigateTab={setTab} />}
            {activeTab === 'inbox' && <InboxTab />}
            {activeTab === 'inventory' && <InventoryTab />}
            {activeTab === 'payments' && <PaymentsTab />}
            {activeTab === 'shipping' && <ShippingTab />}
            {activeTab === 'posts' && <PostStudioTab preselectedProductId={postStudioProdId} />}
            {activeTab === 'live' && <LiveSellingTab />}
            {activeTab === 'messaging' && <MessagingKbTab />}
            {activeTab === 'customers' && <CustomersTab />}
            {activeTab === 'resellers' && <ResellersTab />}
            {activeTab === 'reports' && <ReportsTab />}
            {activeTab === 'growth' && (
              <GrowthCoachTab
                onOpenPostStudio={(prodId) => {
                  setPostStudioProdId(prodId);
                  setTab('posts');
                }}
              />
            )}
            {activeTab === 'approvals' && <AgentsMemoryTab key="approvals" initialSection="approvals" />}
            {activeTab === 'agents' && <AgentsMemoryTab key="agents" initialSection="agents" />}
            {activeTab === 'memory' && <AgentsMemoryTab key="memory" initialSection="memory" />}
            {activeTab === 'workflows' && <AgentsMemoryTab key="workflows" initialSection="workflows" />}
          </>
        )}
      </section>
    </div>
  );
};
