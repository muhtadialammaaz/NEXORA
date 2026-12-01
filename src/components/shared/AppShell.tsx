import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  CreditCard,
  Globe,
  Home,
  LayoutDashboard,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Package,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wifi,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { GuidedTourModal } from '@/components/shared/GuidedTourModal';
import { useUI } from '@/lib/i18n';
import type { Persona } from '@/types/nexora';

export const ALL_PUBLIC_ROUTES = [
  { path: '/', labelBn: 'হোম ও ট্যুর', labelEn: 'Home & Tour' },
  { path: '/app', labelBn: 'সেলার ওয়ার্কস্পেস', labelEn: 'Seller Workspace' },
  { path: '/demo-user', labelBn: 'সেলার ডেমো জার্নি', labelEn: 'Seller Demo Journey' },
  { path: '/demo-admin', labelBn: 'এডমিন ডেমো জার্নি', labelEn: 'Admin Demo Journey' },
  { path: '/admin', labelBn: 'এডমিন ও ইভ্যালুয়েশন', labelEn: 'Admin & Evaluation' },
  { path: '/data', labelBn: 'ডাটা মডেল ও এক্সপোর্ট', labelEn: 'Data & ERD' },
  { path: '/security', labelBn: 'সিকিউরিটি ও প্রাইভেসি', labelEn: 'Security & RBAC' },
  { path: '/architecture', labelBn: 'সিস্টেম আর্কিটেকচার', labelEn: 'Architecture' },
  { path: '/presentation', labelBn: 'প্রেজেন্টেশন (১০ স্লাইড)', labelEn: 'Presentation (10 Slides)' },
  { path: '/pitchdeck', labelBn: 'পিচ ডেক (১০ স্লাইড)', labelEn: 'Pitch Deck (10 Slides)' },
  { path: '/audit', labelBn: 'হ্যাশ-চেইন অডিট লগ', labelEn: 'Audit Log' },
  { path: '/docs', labelBn: 'ডকুমেন্টেশন ও জাজিং ম্যাপ', labelEn: 'Docs & Judging Map' },
  { path: '/prompt', labelBn: 'মাস্টার প্রম্পট', labelEn: 'Master Prompt' },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang, toggleLang, dataSaver, setDataSaver, persona, setPersona, setTourOpen, t } = useUI();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handlePersonaChange = (next: Persona) => {
    setPersona(next);
    if (next === 'admin' && !location.pathname.startsWith('/admin') && !location.pathname.startsWith('/demo-admin')) {
      navigate('/admin');
    } else if (next === 'reseller') {
      navigate('/app?tab=resellers');
    }
  };

  return (
    <div className={`min-h-screen flex flex-col bg-[#FAF8F4] text-[#1A241E] ${dataSaver ? 'data-saver' : ''}`}>
      {/* Top Persistent Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#E2DDD3] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
          {/* Brand */}
          <div className="flex items-center gap-2 min-w-0">
            <Link
              to="/"
              className="flex items-center gap-2 rounded-xl px-2 py-1 hover:bg-[#F3F1EC]"
              aria-label="NEXORA Home"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1B5E3F] text-white font-bold text-lg">
                N
              </span>
              <span className="leading-tight">
                <span className="block text-base font-bold tracking-tight text-[#1B5E3F]">NEXORA</span>
                <span className="hidden sm:block text-[11px] font-medium text-[#526057]">
                  {t('এআই সোশ্যাল কমার্স', 'AI Social Commerce')}
                </span>
              </span>
            </Link>
          </div>

          {/* Desktop Quick Links */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {[
              { path: '/app', labelBn: 'ওয়ার্কস্পেস', labelEn: 'Workspace' },
              { path: '/demo-user', labelBn: 'লাইভ অর্ডার ডেমো', labelEn: 'Order Demo' },
              { path: '/admin', labelBn: 'এডমিন', labelEn: 'Admin' },
              { path: '/audit', labelBn: 'অডিট', labelEn: 'Audit' },
              { path: '/docs', labelBn: 'ডকস', labelEn: 'Docs' },
            ].map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`min-h-[40px] inline-flex items-center rounded-xl px-3 py-1.5 text-sm font-medium transition-colors ${
                    active ? 'bg-[#1B5E3F] text-white' : 'text-[#2D3831] hover:bg-[#F3F1EC]'
                  }`}
                >
                  {t(item.labelBn, item.labelEn)}
                </Link>
              );
            })}
          </nav>

          {/* Controls: Persona Switcher + Lang + Data Saver + Tour */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Persona Switcher (Visible on every page) */}
            <div className="flex items-center rounded-xl border border-[#D4CEC2] bg-[#FAF8F4] p-0.5">
              <UserCheck className="hidden sm:block h-4 w-4 text-[#1B5E3F] ml-2 mr-1 shrink-0" />
              <select
                aria-label={t('পার্সোনা পরিবর্তন করুন', 'Switch persona')}
                value={persona}
                onChange={(e) => handlePersonaChange(e.target.value as Persona)}
                className="min-h-[38px] max-w-[105px] sm:max-w-none rounded-lg bg-transparent px-1 sm:px-2 text-xs sm:text-sm font-semibold text-[#1A241E] cursor-pointer focus:outline-none truncate"
              >
                <option value="seller">{t('সেলার', 'Seller')}</option>
                <option value="reseller">{t('রিসেলার', 'Reseller')}</option>
                <option value="admin">{t('এডমিন', 'Admin')}</option>
              </select>
            </div>

            {/* Bilingual Toggle */}
            <button
              type="button"
              onClick={toggleLang}
              aria-label={t('ভাষা পরিবর্তন (বাংলা/ইংরেজি)', 'Switch language (Bangla/English)')}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-[#D4CEC2] bg-white px-2.5 sm:px-3 text-xs sm:text-sm font-bold text-[#1B5E3F] hover:bg-[#EEF5F0] cursor-pointer"
            >
              <Globe className="h-4 w-4 shrink-0" />
              <span>{lang === 'bn' ? 'বাংলা | EN' : 'EN | বাংলা'}</span>
            </button>

            {/* Data Saver */}
            <button
              type="button"
              onClick={() => setDataSaver(!dataSaver)}
              aria-pressed={dataSaver}
              aria-label={t('ডেটা সেভার মোড', 'Toggle Data Saver mode')}
              className={`hidden md:inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
                dataSaver
                  ? 'border-[#1B5E3F] bg-[#EEF5F0] text-[#1B5E3F]'
                  : 'border-[#D4CEC2] bg-white text-[#4A554E] hover:bg-[#F3F1EC]'
              }`}
            >
              <Wifi className="h-4 w-4" />
              <span>{t('ডেটা সেভার', 'Data Saver')}</span>
            </button>

            {/* Tour button */}
            <Button
              variant="accent"
              size="sm"
              onClick={() => setTourOpen(true)}
              className="hidden sm:inline-flex"
              aria-label={t('গাইডেড ডেমো ট্যুর শুরু করুন', 'Start Guided Demo Tour')}
            >
              <Compass className="h-4 w-4" />
              <span>{t('ডেমো ট্যুর', 'Tour')}</span>
            </Button>

            {/* More / Menu Drawer trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t('সব পেজ ও মেনু', 'Open all routes menu')}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#D4CEC2] bg-white hover:bg-[#F3F1EC] cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full mx-auto max-w-[1280px] px-3 py-4 pb-24 sm:px-5 sm:py-6 sm:pb-10">
        {children}
      </main>

      {/* Persistent Footer linking ALL 13 routes */}
      <footer className="border-t border-[#E2DDD3] bg-white pb-20 sm:pb-6">
        <div className="mx-auto max-w-[1280px] px-4 py-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-bold text-[#1B5E3F]">
                NEXORA — {t('বাংলাদেশি হোম-বেসড সেলারদের এআই কো-পাইলট', 'AI Co-pilot for Bangladeshi Home Sellers')}
              </p>
              <p className="text-sm text-[#526057]">
                {t(
                  'সব এক্সটার্নাল ইন্টিগ্রেশন (WhatsApp, Messenger, bKash, Nagad, Pathao, Steadfast, RedX) ডেমোর জন্য সিমুলেটেড। কোন লগইন ওয়াল নেই।',
                  'All external integrations (WhatsApp, Messenger, bKash, Nagad, Pathao, Steadfast, RedX) are simulated for demo. No login wall.'
                )}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setTourOpen(true)}>
                <Sparkles className="h-4 w-4" />
                <span>{t('৬-ধাপের ডেমো ট্যুর', '6-Step Tour')}</span>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 pt-2 border-t border-[#EFECE4]">
            {ALL_PUBLIC_ROUTES.map((r) => (
              <Link
                key={r.path}
                to={r.path}
                className="min-h-[40px] flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-[#2D3831] hover:bg-[#EEF5F0] hover:text-[#1B5E3F]"
              >
                <span className="text-[#E86A24]">•</span>
                <span className="truncate">{t(r.labelBn, r.labelEn)}</span>
              </Link>
            ))}
          </div>
        </div>
      </footer>

      {/* Phone Bottom Tab Navigation (360-639px only) */}
      <nav
        aria-label={t('মোবাইল ন্যাভিগেশন', 'Mobile bottom navigation')}
        className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 border-t border-[#D4CEC2] bg-white sm:hidden"
      >
        {[
          { to: '/', icon: Home, labelBn: 'হোম', labelEn: 'Home' },
          { to: '/app?tab=inbox', icon: MessageSquare, labelBn: 'ইনবক্স', labelEn: 'Inbox' },
          { to: '/app?tab=inventory', icon: Package, labelBn: 'স্টক', labelEn: 'Stock' },
          { to: '/app?tab=payments', icon: CreditCard, labelBn: 'পেমেন্ট', labelEn: 'Payments' },
        ].map((tab) => {
          const Icon = tab.icon;
          const active =
            tab.to === '/'
              ? location.pathname === '/'
              : location.pathname === '/app' && location.search.includes(tab.to.split('=')[1]);
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                active ? 'text-[#1B5E3F] bg-[#EEF5F0]' : 'text-[#4A554E]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{t(tab.labelBn, tab.labelEn)}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[#4A554E] cursor-pointer"
        >
          <MoreHorizontal className="h-5 w-5" />
          <span>{t('আরও', 'More')}</span>
        </button>
      </nav>

      {/* Slide-over Navigation Drawer for all routes & quick switches */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45"
          role="dialog"
          aria-modal="true"
          aria-label={t('সকল রুট মেনু', 'All Routes Menu')}
        >
          <div className="w-full max-w-sm bg-white h-full overflow-y-auto p-5 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2DDD3] pb-3">
              <div className="flex items-center gap-2 font-bold text-lg text-[#1B5E3F]">
                <LayoutDashboard className="h-5 w-5" />
                <span>{t('নেক্সোরা ন্যাভিগেশন', 'NEXORA Navigation')}</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t('মেনু বন্ধ করুন', 'Close menu')}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl hover:bg-[#F3F1EC] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="accent"
                size="sm"
                className="flex-1"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setTourOpen(true);
                }}
              >
                <Compass className="h-4 w-4" />
                <span>{t('গাইডেড ট্যুর', 'Guided Tour')}</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDataSaver(!dataSaver)}
              >
                <Wifi className="h-4 w-4" />
                <span>{dataSaver ? t('ডেটা সেভার: চালু', 'Data Saver: ON') : t('ডেটা সেভার', 'Data Saver')}</span>
              </Button>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#526057] px-2">
                {t('সব পাবলিক রুট (১৩টি)', 'All Public Routes (13)')}
              </p>
              {ALL_PUBLIC_ROUTES.map((r) => {
                const active = location.pathname === r.path;
                return (
                  <Link
                    key={r.path}
                    to={r.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-[46px] items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold ${
                      active ? 'bg-[#1B5E3F] text-white' : 'text-[#1A241E] hover:bg-[#F3F1EC]'
                    }`}
                  >
                    <span>{t(r.labelBn, r.labelEn)}</span>
                    <span className="text-xs opacity-75">{r.path}</span>
                  </Link>
                );
              })}
            </div>

            <div className="rounded-xl border border-[#E2DDD3] bg-[#FAF8F4] p-3 text-xs text-[#4A554E] space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-[#1B5E3F]">
                <ShieldCheck className="h-4 w-4" />
                <span>{t('ডেমো ও নিরাপত্তা নোট', 'Demo & Safety Note')}</span>
              </div>
              <p>
                {t(
                  'কোনো লগইন ছাড়াই সব ফিচার ব্যবহারযোগ্য। উপরের মেনু থেকে যেকোনো সময় Seller / Reseller / Admin পার্সোনা বদলানো যায়।',
                  'All pages are public with no login wall. Use the top Persona Switcher anytime.'
                )}
              </p>
              <Link
                to="/docs"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-1 font-bold text-[#1B5E3F] underline pt-1"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>{t('জাজিং ক্রাইটেরিয়া ম্যাপ দেখুন', 'View Judging Criteria Map')}</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      <GuidedTourModal />
    </div>
  );
};
