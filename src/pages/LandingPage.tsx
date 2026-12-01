import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Compass,
  CreditCard,
  MessageSquare,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { SimulatedBadge } from '@/components/shared/Badges';
import { formatBDT, useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';

export const LandingPage: React.FC = () => {
  const { t, setTourOpen } = useUI();
  const { db } = useStore();

  const pendingApprovals = db.approvals.filter((a) => a.status === 'pending').length;
  const totalSales = db.orders.reduce((s, o) => s + (o.status !== 'cancelled' ? o.total : 0), 0);

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="rounded-3xl border border-[#D4CEC2] bg-white p-5 sm:p-8 lg:p-10 shadow-xs">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="green">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t('বাংলাদেশি এফ-কমার্স সেলারদের জন্য', 'Built for Bangladeshi Home Sellers')}</span>
              </Badge>
              <SimulatedBadge />
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold leading-tight text-[#1A241E]">
              {t(
                'এলোমেলো মেসেঞ্জার-হোয়াটসঅ্যাপ চ্যাট থেকে এক ট্যাপে নিশ্চিত অর্ডার, স্টক ও ডেলিভারি',
                'Turn messy Facebook, Messenger & WhatsApp chats into tracked, paid and delivered orders.'
              )}
            </h1>

            <p className="text-base sm:text-lg text-[#4A554E] leading-relaxed">
              {t(
                'NEXORA আপনার এআই অপারেশন কো-পাইলট। এআই বাংলিশ অর্ডার পড়ে, স্টক আটকে রাখে, বিকাশ/নগদ TrxID মেলায় এবং ভুয়া COD ঝুঁকি জানায় — কিন্তু চূড়ান্ত সিদ্ধান্ত নেন আপনি।',
                'NEXORA is your bilingual AI operations co-pilot: AI parses Banglish chats, reserves stock, reconciles bKash/Nagad, and flags COD risk — while you approve every key decision.'
              )}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button variant="accent" size="lg" onClick={() => setTourOpen(true)}>
                <Compass className="h-5 w-5" />
                <span>{t('গাইডেড ডেমো ট্যুর (৬ ধাপ)', 'Guided Demo Tour')}</span>
              </Button>
              <Link to="/app">
                <Button variant="primary" size="lg">
                  <span>{t('সেলার ওয়ার্কস্পেস খুলুন', 'Open Seller Workspace')}</span>
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link to="/demo-user">
                <Button variant="outline" size="lg">
                  <span>{t('লাইভ অর্ডার ফ্লো টেস্ট করুন', 'Try End-to-End Order Flow')}</span>
                </Button>
              </Link>
            </div>
          </div>

          {/* Live Persisted Snapshot Card */}
          <div className="lg:col-span-5">
            <Card className="border-2 border-[#C6DDD0] bg-[#FAFDFB] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#1B5E3F]">
                  {t('লাইভ ডেমো স্টোর: আপন বুটিক বিডি', 'Live Seeded Store: Apon Boutique BD')}
                </span>
                <Badge tone="orange">{t(`${pendingApprovals}টি অনুমোদন বাকি`, `${pendingApprovals} pending`)}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#E2DDD3] bg-white p-3">
                  <p className="text-xs text-[#526057]">{t('মোট অর্ডার', 'Seeded Orders')}</p>
                  <p className="text-xl font-bold text-[#1A241E]">{db.orders.length}</p>
                </div>
                <div className="rounded-xl border border-[#E2DDD3] bg-white p-3">
                  <p className="text-xs text-[#526057]">{t('মোট বিক্রি (ডেমো)', 'Gross Sales')}</p>
                  <p className="text-xl font-bold text-[#1B5E3F]">{formatBDT(totalSales)}</p>
                </div>
                <div className="rounded-xl border border-[#E2DDD3] bg-white p-3">
                  <p className="text-xs text-[#526057]">{t('পণ্য ও ক্রেতা', 'Catalog & Buyers')}</p>
                  <p className="text-xl font-bold text-[#1A241E]">
                    {db.products.length} / {db.customers.length}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2DDD3] bg-white p-3">
                  <p className="text-xs text-[#526057]">{t('এআই এজেন্ট', 'Active Agents')}</p>
                  <p className="text-xl font-bold text-[#1A241E]">
                    {db.agents.filter((a) => a.enabled).length}/{db.agents.length}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#EEF5F0] p-3 text-sm text-[#1B5E3F]">
                <p className="font-semibold">{t('বাংলিশ উদাহরণ:', 'Sample Banglish message:')}</p>
                <p className="mt-0.5 font-mono text-xs sm:text-sm text-[#1A241E]">
                  "ami 2ta red kurti nibo, size M, Mirpur e dibe, bkash korbo"
                </p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 6 Golden Path Value Pillars */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl sm:text-2xl font-bold text-[#1A241E]">
            {t('হোম-বেসড সেলারের পুরো দিনের সমাধান', 'Everything a home-based seller needs in one place')}
          </h2>
          <Link to="/docs" className="text-sm font-bold text-[#1B5E3F] underline">
            {t('জাজিং ক্রাইটেরিয়া ম্যাপ দেখুন →', 'View Judging Criteria Map →')}
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: MessageSquare,
              titleBn: 'বাংলিশ অর্ডার ইনবক্স',
              titleEn: 'Banglish Order Inbox',
              descBn: 'বাংলা, ইংরেজি ও বাংলিশ চ্যাট ("ek dojon", "kal e lagbe") থেকে স্বয়ংক্রিয় অর্ডার খসড়া ও কনফিডেন্স স্কোর।',
              descEn: 'Parses Bangla, English & Banglish slang ("ek dojon", "kal e lagbe") into structured order drafts.',
              to: '/app?tab=inbox',
            },
            {
              icon: PackageCheck,
              titleBn: 'ডাবল-সেলিং রোধ ও স্মার্ট রিস্টক',
              titleEn: 'Stock Reservation & Smart Restock',
              descBn: 'অর্ডার অনুমোদনেই স্টক রিজার্ভ হয়; ঈদ/বৈশাখ/বিয়ের মৌসুম অনুযায়ী রিস্টক অনুমান দেখায়।',
              descEn: 'Reserves stock on approval to stop overselling and suggests seasonal restock quantities.',
              to: '/app?tab=inventory',
            },
            {
              icon: CreditCard,
              titleBn: 'বিকাশ/নগদ TrxID মিলানো',
              titleEn: 'bKash/Nagad TrxID Matching',
              descBn: 'TrxID পেস্ট করলেই অর্ডারের সাথে ম্যাচ করে, ডুপ্লিকেট বা কম টাকা পাঠালে সাথে সাথে ধরে।',
              descEn: 'Paste a TrxID to match against orders and flag duplicates or partial amounts (Simulated).',
              to: '/app?tab=payments',
            },
            {
              icon: Truck,
              titleBn: 'COD ঝুঁকি ব্যাখ্যা ও কুরিয়ার',
              titleEn: 'Fair COD Risk & Courier',
              descBn: 'সহজ বাংলায় ভুয়া COD ঝুঁকির কারণ ব্যাখ্যা করে ও কল/অগ্রিম পরামর্শ দেয় (অটো-ব্লক নয়)।',
              descEn: 'Plain-language COD risk explanation and Pathao/Steadfast/RedX booking (Simulated).',
              to: '/app?tab=shipping',
            },
            {
              icon: TrendingUp,
              titleBn: 'গ্রোথ কোচ ও লাইভ সেলিং',
              titleEn: 'Growth Coach & Live Selling',
              descBn: 'লাইভ কমেন্ট থেকে সিরিয়াল অনুযায়ী স্টক রিজার্ভ এবং উৎসব অনুযায়ী ৩-ধাপের গ্রোথ প্ল্যান।',
              descEn: 'FIFO live-comment order queue plus Bangladeshi occasion radar and 3-step Growth Plans.',
              to: '/app?tab=growth',
            },
            {
              icon: ShieldCheck,
              titleBn: 'হ্যাশ-চেইন অডিট ও নিরাপত্তা',
              titleEn: 'Responsible AI & Hash Audit',
              descBn: 'প্রম্পট ইনজেকশন ব্লক, রোল অনুযায়ী PII মাস্কিং ও টেম্পার-এভিডেন্ট অডিট লগ।',
              descEn: 'Prompt-injection defense, role-based PII masking, and hash-chained audit trail.',
              to: '/audit',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to} className="block group">
                <Card className="h-full transition-colors group-hover:border-[#1B5E3F]">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF5F0] text-[#1B5E3F]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-[#1A241E] group-hover:text-[#1B5E3F]">
                        {t(item.titleBn, item.titleEn)}
                      </h3>
                      <p className="text-sm text-[#4A554E] leading-relaxed">{t(item.descBn, item.descEn)}</p>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Quick Verification Links for Judges */}
      <section className="rounded-2xl border border-[#D4CEC2] bg-[#EEF5F0] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Bot className="h-6 w-6 text-[#1B5E3F] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-bold text-[#1B5E3F]">
                {t('রিভিউয়ার ও জাজদের জন্য দ্রুত যাচাই পথ', 'Quick Verification Links for Reviewers')}
              </h2>
              <p className="text-sm text-[#2D3831]">
                {t(
                  'কোনো লগইন ছাড়াই ২০টি বাংলিশ টেস্ট কেস, ইভ্যালুয়েশন মেট্রিক্স, ERD, সিকিউরিটি, ১০-স্লাইড ডেক এবং হ্যাশ-চেইন অডিট যাচাই করুন।',
                  'Inspect the 20-message Banglish Parser Test Suite, AI Evaluation metrics, ERD, Security, 10-slide decks, and Hash Audit without login.'
                )}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/admin">
              <Button variant="primary" size="sm">
                <CheckCircle2 className="h-4 w-4" />
                <span>{t('/admin ইভ্যালুয়েশন', '/admin Evaluation')}</span>
              </Button>
            </Link>
            <Link to="/presentation">
              <Button variant="outline" size="sm">
                <span>{t('১০-স্লাইড প্রেজেন্টেশন', 'Presentation Deck')}</span>
              </Button>
            </Link>
            <Link to="/pitchdeck">
              <Button variant="outline" size="sm">
                <span>{t('পিচ ডেক', 'Pitch Deck')}</span>
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
