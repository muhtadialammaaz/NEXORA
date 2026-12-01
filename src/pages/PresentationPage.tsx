import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Presentation } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { useUI } from '@/lib/i18n';

const SLIDES = [
  {
    titleBn: '১. সমস্যা: বাংলাদেশের এফ-কমার্সের নিত্যদিনের জটিলতা',
    titleEn: '1. Problem: Daily Chaos in Bangladeshi Social Commerce',
    bulletsBn: ['হাজারো মেসেঞ্জার/হোয়াটসঅ্যাপ ও লাইভ কমেন্টে অর্ডার হারিয়ে যায়', 'ভুলে একই পণ্য দুইজনের কাছে বিক্রি (ডাবল-সেলিং)', 'ভুয়া COD অর্ডার ও ম্যানুয়াল বিকাশ TrxID চেকিংয়ে সময় নষ্ট'],
    bulletsEn: ['Orders buried in chaotic Messenger, WhatsApp & Live comments', 'Accidental double-selling due to manual stock tracking', 'Fake COD losses and slow manual bKash TrxID checking'],
  },
  {
    titleBn: '২. আমাদের ব্যবহারকারী: হোম-বেসড নারী উদ্যোক্তা',
    titleEn: '2. Primary User: Home-Based Seller on Mid-Range Android',
    bulletsBn: ['এক হাতে ফোন চালিয়ে রান্না বা সংসারের ফাঁকে ব্যবসা সামলান', 'সহজ বাংলা ও ইংরেজি ভাষা, বড় বাটন (≥48px) ও ডেটা-সেভার মোড', 'টেকনিক্যাল জটিলতা ছাড়াই হোয়াটসঅ্যাপ-বিকাশের মতো সহজ অভিজ্ঞতা'],
    bulletsEn: ['Managing shop one-handed on a mid-range Android phone', 'Bilingual Bangla (default) + English, large ≥48px touch targets', 'Warm, familiar UX modeled after WhatsApp and bKash apps'],
  },
  {
    titleBn: '৩. সমাধান: NEXORA এআই অপারেশন কো-পাইলট',
    titleEn: '3. Solution: NEXORA AI Operations Co-Pilot',
    bulletsBn: ['চ্যাট → এআই পার্স → সেলার অনুমোদন → স্টক রিজার্ভ → পেমেন্ট → কুরিয়ার', 'এআই খসড়া বানায়, চূড়ান্ত অনুমোদন দেন সেলার', 'সব বাহ্যিক ইন্টিগ্রেশন স্পষ্টভাবে ডেমো সিমুলেটেড'],
    bulletsEn: ['Chat → AI Parse → Seller Approve → Stock Reserve → Pay → Courier', 'AI prepares drafts; Seller approves every important decision', 'Every external integration clearly labeled Simulated for demo'],
  },
  {
    titleBn: '৪. লাইভ ডেমো ফ্লো (গোল্ডেন পাথ)',
    titleEn: '4. Live Demo Flow (Golden Path)',
    bulletsBn: ['"ami 2ta red kurti nibo, size M, Mirpur, bkash"', '৯২% কনফিডেন্সসহ Approval Card তৈরি ও ১-ট্যাপ অনুমোদন', 'স্বয়ংক্রিয় স্টক রিজার্ভ, TrxID ম্যাচ, পাঠাও বুকিং ও হ্যাশ অডিট'],
    bulletsEn: ['"ami 2ta red kurti nibo, size M, Mirpur, bkash"', '92% confidence Approval Card with 1-tap Approve/Edit/Reject', 'Auto stock reservation, TrxID match, simulated Pathao booking & audit'],
  },
  {
    titleBn: '৫. মাল্টি-এজেন্ট এআই ও বাংলিশ বুদ্ধিমত্তা',
    titleEn: '5. Multi-Agent System & Banglish Intelligence',
    bulletsBn: ['Orchestrator + ৯টি বিশেষায়িত এজেন্ট (Parser, Inventory, Pay, Care, Growth, Safety)', '"ek dojon", "kal e lagbe", বাংলা ও ইংরেজি মিশ্র টেক্সট বোঝে', '/admin-এ ২০-কেস Parser Test Suite দিয়ে একিউরেসি প্রমাণিত'],
    bulletsEn: ['Orchestrator + 9 specialized sub-agents across operations', 'Understands "ek dojon", "kal e lagbe", Bangla script & mixed Banglish', '20-case live Parser Test Suite verifiable directly in /admin'],
  },
  {
    titleBn: '৬. স্মার্ট রিস্টক ও ফেয়ার COD সুরক্ষা',
    titleEn: '6. Smart Restock & Fair COD Protection',
    bulletsBn: ['বিক্রির গতি + ঈদ/বৈশাখ/বিয়ের মৌসুম ধরে রিস্টক অনুমান (Estimate)', 'সহজ বাংলায় COD ঝুঁকির কারণ ব্যাখ্যা ও কল/অ্যাডভান্স পরামর্শ', 'ধর্ম/লিঙ্গ নিরপেক্ষ স্কোরিং এবং কখনোই অটো-ব্লকিং নয়'],
    bulletsEn: ['Velocity + Eid/Boishakh/Wedding seasonal restock estimates', 'Plain-language COD risk explanation suggesting call or advance', 'Zero protected attributes used; never auto-blocks buyers'],
  },
  {
    titleBn: '৭. গ্রোথ কোচ ও লাইভ সেলিং মোড',
    titleEn: '7. Growth Coach & Live Selling FIFO Queue',
    bulletsBn: ['লাইভ কমেন্ট সিরিয়াল অনুযায়ী স্টক রিজার্ভ ও সোল্ড-আউট হ্যান্ডলিং', 'পোস্ট পারফরম্যান্স বিশ্লেষণ ও ৩-ধাপের উন্নয়ন পরিকল্পনা', 'উৎসব রাডার + A/B আইডিয়া ট্র্যাকার (সেলার মেমোরি সমৃদ্ধ করে)'],
    bulletsEn: ['FIFO live-comment stock queue with sold-out protection', 'Post performance diagnosis + 3-step Growth Plan (estimate)', 'BD Occasion Radar + A/B tracker feeding Seller Memory'],
  },
  {
    titleBn: '৮. সিস্টেম আর্কিটেকচার ও লো-ব্যান্ডউইথ ডিজাইন',
    titleEn: '8. Architecture & Low-Bandwidth Design',
    bulletsBn: ['React + Vite + TypeScript + Tailwind + Persisted DB + Deterministic AI Fallback', '১৩টি পাবলিক রুট, ৩৬০px–১৯২০px শূন্য হরিজন্টাল স্ক্রল', 'সিমুলেটেড অ্যাডাপ্টার ইন্টারফেস বদলে রিয়েল Meta/bKash/Pathao যুক্ত করা সহজ'],
    bulletsEn: ['React + Vite + TypeScript + Tailwind + Persisted Store + Deterministic AI', '13 public routes, verified zero horizontal overflow 360px–1920px', 'Clean adapter boundaries to swap simulated APIs for live webhooks'],
  },
  {
    titleBn: '৯. রেসপন্সিবল এআই, প্রাইভেসি ও হ্যাশ অডিট',
    titleEn: '9. Responsible AI, Privacy & Hash-Chained Audit',
    bulletsBn: ['প্রম্পট ইনজেকশন ব্লক (কাস্টমার মেসেজ আনট্রাস্টেড ডেটা)', 'রোল-ভিত্তিক PII মাস্কিং + ১-ক্লিক ডাটা ডিলিশন', 'টেম্পার-এভিডেন্ট হ্যাশ-চেইন অডিট (/audit-এ লাইভ যাচাই)'],
    bulletsEn: ['Prompt-injection defense treating chats strictly as untrusted data', 'Role-based PII masking + 1-click customer PII anonymization', 'Tamper-evident hash-chained audit log verified live in /audit'],
  },
  {
    titleBn: '১০. রোডম্যাপ ও সামাজিক প্রভাব',
    titleEn: '10. Roadmap & Impact for Women Entrepreneurs',
    bulletsBn: ['ফেজ ১: ওয়ার্কস্পেস + বাংলিশ পার্সার + রিসেলার (সম্পন্ন)', 'ফেজ ২: Meta Webhook, bKash IPN ও পাঠাও লাইভ কানেক্টর', 'লক্ষ্য: প্রতি সেলারের দৈনিক ২+ ঘণ্টা সাশ্রয় ও ডাবল-সেলিং শূন্যে নামানো'],
    bulletsEn: ['Phase 1: Core Workspace, Banglish AI & Resellers (Live Demo)', 'Phase 2: Live Meta, bKash IPN & Courier Webhook Adapters', 'Impact goal: save hours daily and eliminate double-selling & lost chats'],
  },
];

export const PresentationPage: React.FC = () => {
  const { t } = useUI();
  const [idx, setIdx] = useState(0);

  const prev = useCallback(() => setIdx((i) => Math.max(0, i - 1)), []);
  const next = useCallback(() => setIdx((i) => Math.min(SLIDES.length - 1, i + 1)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev]);

  const slide = SLIDES[idx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Presentation className="h-5 w-5 text-[#1B5E3F]" />
          <h1 className="text-xl font-bold">{t('প্রেজেন্টেশন ডেক (১০ স্লাইড)', 'Presentation Deck (10 Slides)')}</h1>
        </div>
        <Badge tone="green">
          {t(`স্লাইড ${idx + 1} / ${SLIDES.length}`, `Slide ${idx + 1} of ${SLIDES.length}`)}
        </Badge>
      </div>

      <Card className="min-h-[340px] sm:min-h-[400px] flex flex-col justify-between border-2 border-[#1B5E3F] bg-white p-6 sm:p-10 space-y-6">
        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#E86A24]">NEXORA • Product & Architecture Deck</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1B5E3F]">{t(slide.titleBn, slide.titleEn)}</h2>
          <ul className="space-y-3 pt-2 text-base sm:text-lg text-[#1A241E]">
            {(t('bn', 'en') === 'bn' ? slide.bulletsBn : slide.bulletsEn).map((b, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#E86A24]" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EFECE4]">
          <span className="text-xs text-[#526057]">
            {t('কীবোর্ড ← → অথবা নিচের বাটন ব্যবহার করুন', 'Use Keyboard ← → arrows or tap buttons')}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" onClick={prev} disabled={idx === 0}>
              <ChevronLeft className="h-4 w-4" />
              <span>{t('পূর্ববর্তী', 'Prev')}</span>
            </Button>
            <Button variant="accent" onClick={next} disabled={idx === SLIDES.length - 1}>
              <span>{t('পরবর্তী', 'Next')}</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
