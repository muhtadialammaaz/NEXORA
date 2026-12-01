import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass, X } from 'lucide-react';
import { Button, Card } from '@/components/ui/primitives';
import { useUI } from '@/lib/i18n';

const TOUR_STEPS = [
  {
    titleBn: 'ধাপ ১/৬: বাংলিশ চ্যাট → এআই অর্ডার পার্সিং',
    titleEn: 'Step 1/6: Banglish Chat → AI Order Parsing',
    descBn: 'মেসেঞ্জার বা হোয়াটসঅ্যাপে "ami 2ta red kurti nibo, size M, Mirpur e dibe, bkash korbo" এলে Order Parser সাথে সাথে পণ্য, সংখ্যা, সাইজ, জেলা ও পেমেন্ট আলাদা করে।',
    descEn: 'When a buyer sends "ami 2ta red kurti nibo, size M, Mirpur e dibe, bkash korbo", the Order Parser extracts product, qty, size, district & payment.',
    route: '/app?tab=inbox',
    ctaBn: 'ইউনিফাইড ইনবক্স দেখুন',
    ctaEn: 'Open Order Inbox',
  },
  {
    titleBn: 'ধাপ ২/৬: সেলারের অনুমোদন ও স্টক রিজার্ভ',
    titleEn: 'Step 2/6: Seller Approval & Stock Reservation',
    descBn: 'এআই কখনো নিজে অর্ডার ফাইনাল করে না। আপনি "অনুমোদন" চাপলেই স্বয়ংক্রিয়ভাবে স্টক রিজার্ভ হয় — ডাবল-সেলিং বন্ধ হয়।',
    descEn: 'AI never finalizes without you. One tap on Approve reserves variant stock automatically — stopping double-selling.',
    route: '/app?tab=inventory',
    ctaBn: 'ইনভেন্টরি ও স্মার্ট রিস্টক দেখুন',
    ctaEn: 'Open Inventory',
  },
  {
    titleBn: 'ধাপ ৩/৬: বিকাশ/নগদ TrxID মিলানো (ডেমো)',
    titleEn: 'Step 3/6: bKash/Nagad TrxID Matching (Simulated)',
    descBn: 'কাস্টমার TrxID দিলে Payment Agent অর্ডার বিলের সাথে মিলিয়ে দেয়, ডুপ্লিকেট বা কম টাকা পাঠালে সাথে সাথে সতর্ক করে।',
    descEn: 'Paste a TrxID and Payment Agent matches it against the order total, flagging duplicates or amount mismatches.',
    route: '/app?tab=payments',
    ctaBn: 'পেমেন্ট ট্র্যাকিং দেখুন',
    ctaEn: 'Open Payments',
  },
  {
    titleBn: 'ধাপ ৪/৬: COD ঝুঁকি ব্যাখ্যা ও কুরিয়ার বুকিং',
    titleEn: 'Step 4/6: COD Risk Explanation & Courier Booking',
    descBn: 'ভুয়া COD অর্ডার চিনতে সহজ বাংলায় কারণ দেখায় ও অগ্রিম চার্জ বা কল করার পরামর্শ দেয় — কখনোই অটো-ব্লক করে না। এরপর Pathao/Steadfast/RedX বুকিং (ডেমো)।',
    descEn: 'Plain-language COD risk advisor suggests confirmation calls or delivery advance (never auto-blocks), then books Pathao/Steadfast/RedX (Simulated).',
    route: '/app?tab=shipping',
    ctaBn: 'শিপিং ও COD ঝুঁকি দেখুন',
    ctaEn: 'Open Shipping',
  },
  {
    titleBn: 'ধাপ ৫/৬: এআই এজেন্ট, মেমোরি ও গ্রোথ কোচ',
    titleEn: 'Step 5/6: AI Agents, Knowledge Base & Growth Coach',
    descBn: '১০টি এআই এজেন্ট, সেলার/কাস্টমার মেমোরি, নলেজ-বেস উত্তর ও বাংলাদেশের ঈদ/পহেলা বৈশাখ মৌসুম অনুযায়ী গ্রোথ পরিকল্পনা।',
    descEn: 'Inspect 10 specialized AI agents, editable Seller/Customer memory, grounded KB replies, and Bangladeshi seasonal Growth Coach plans.',
    route: '/app?tab=growth',
    ctaBn: 'গ্রোথ কোচ ও এজেন্ট দেখুন',
    ctaEn: 'Open Growth Coach',
  },
  {
    titleBn: 'ধাপ ৬/৬: হ্যাশ-চেইন অডিট ও এডমিন যাচাই',
    titleEn: 'Step 6/6: Tamper-Evident Audit & Admin Evaluation',
    descBn: 'প্রতিটি কাজ হ্যাশ-চেইন অডিট লগে সংরক্ষিত হয়। /admin-এ ২০টি বাংলিশ টেস্ট কেসের লাইভ একিউরেসি ও সব রুটের রেডিনেস দেখুন।',
    descEn: 'Every action writes a hash-chained audit entry. Check /admin for the live 20-message Banglish Parser Test Suite and Readiness Checklist.',
    route: '/admin',
    ctaBn: 'এডমিন ও ইভ্যালুয়েশন দেখুন',
    ctaEn: 'Open /admin',
  },
];

export const GuidedTourModal: React.FC = () => {
  const { tourOpen, setTourOpen, t } = useUI();
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  if (!tourOpen) return null;

  const current = TOUR_STEPS[step];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t('গাইডেড ডেমো ট্যুর', 'Guided Demo Tour')}
    >
      <Card className="w-full max-w-lg border-2 border-[#1B5E3F] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-[#1B5E3F]">
            <Compass className="h-5 w-5 shrink-0" />
            <span className="text-sm font-bold uppercase tracking-wide">
              {t('নেক্সোরা গাইডেড ডেমো ট্যুর', 'NEXORA Guided Demo Tour')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setTourOpen(false)}
            aria-label={t('বন্ধ করুন', 'Close tour')}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl hover:bg-[#F3F1EC] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-1.5">
          {TOUR_STEPS.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStep(idx)}
              aria-label={`Step ${idx + 1}`}
              className={`h-2 flex-1 rounded-full cursor-pointer transition-colors ${
                idx === step ? 'bg-[#E86A24]' : idx < step ? 'bg-[#1B5E3F]' : 'bg-[#E2DDD3]'
              }`}
            />
          ))}
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-[#1A241E]">{t(current.titleBn, current.titleEn)}</h2>
          <p className="text-base leading-relaxed text-[#3F4842]">{t(current.descBn, current.descEn)}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={() => {
              setTourOpen(false);
              navigate(current.route);
            }}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{t(current.ctaBn, current.ctaEn)}</span>
          </Button>

          <div className="flex items-center gap-2 ml-auto">
            {step > 0 && (
              <Button variant="outline" onClick={() => setStep((s) => s - 1)}>
                {t('পিছনে', 'Back')}
              </Button>
            )}
            {step < TOUR_STEPS.length - 1 ? (
              <Button variant="accent" onClick={() => setStep((s) => s + 1)}>
                <span>{t('পরবর্তী', 'Next')}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={() => {
                  setTourOpen(false);
                  navigate('/demo-user');
                }}
              >
                <span>{t('লাইভ অর্ডার ডেমো শুরু করুন', 'Try End-to-End Demo')}</span>
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};
