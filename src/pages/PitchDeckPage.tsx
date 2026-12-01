import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, TrendingUp } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { useUI } from '@/lib/i18n';

const PITCH_SLIDES = [
  {
    titleBn: '১. সমস্যা: চ্যাট-কমার্সের নীরব ক্ষতি',
    titleEn: '1. Problem: Silent Revenue Leakage in Chat Commerce',
    bodyBn: 'বাংলাদেশের লক্ষ লক্ষ হোম-বেসড ও নারী উদ্যোক্তা ফেসবুক ও হোয়াটসঅ্যাপে বিক্রি করেন। ম্যানুয়াল চ্যাট ট্র্যাকিংয়ে অর্ডার মিস, ডাবল-সেলিং ও ভুয়া COD রিটার্নে লাভ কমে যায়।',
    bodyEn: 'Millions of Bangladeshi home-based entrepreneurs run shops via Messenger & WhatsApp. Manual chat handling causes missed orders, double-selling, and fake COD losses.',
  },
  {
    titleBn: '২. সমাধান: NEXORA এআই অপারেশন কো-পাইলট',
    titleEn: '2. Solution: AI Co-Pilot With Human-in-the-Loop',
    bodyBn: 'NEXORA বাংলিশ চ্যাট ও লাইভ কমেন্ট থেকে অর্ডার তৈরি করে, স্টক রিজার্ভ করে, বিকাশ TrxID মেলায় এবং কুরিয়ার বুকিং সহজ করে — প্রতিটি সিদ্ধান্ত সেলারের অনুমোদনে।',
    bodyEn: 'NEXORA parses Banglish chats & live comments, reserves stock, reconciles bKash/Nagad, and advises on COD risk — with seller approval at every step.',
  },
  {
    titleBn: '৩. প্রোডাক্ট ডেমো ও মূল সক্ষমতা',
    titleEn: '3. Product: Built for Mid-Range Android, Bangla-First',
    bodyBn: '১২টি সম্পূর্ণ ওয়ার্কস্পেস মডিউল: ইউনিফাইড ইনবক্স, স্মার্ট রিস্টক, পেমেন্ট ম্যাচিং, COD রিস্ক, লাইভ সেলিং, রিসেলার পোর্টাল ও গ্রোথ কোচ।',
    bodyEn: '12 live workspace modules: Order Inbox, Smart Restock, Payment Matching, COD Risk, Live Selling FIFO Queue, Resellers & Growth Coach.',
  },
  {
    titleBn: '৪. বাজার সুযোগ (অনুমানভিত্তিক উদাহরণ)',
    titleEn: '4. Market Opportunity (Illustrative Estimates)',
    bodyBn: 'উদাহরণস্বরূপ অনুমান (যাচাইকৃত পরিসংখ্যান নয়): বাংলাদেশে আনুমানিক ৫,০০,০০০+ সক্রিয় এফ-কমার্স ও হোয়াটসঅ্যাপ সেলার রয়েছেন, যারা গড়ে ৳৩৫০–৳৮০০/মাস সফটওয়্যার সাবস্ক্রিপশনের উপযোগী বাজার তৈরি করতে পারেন।',
    bodyEn: 'Illustrative estimates only (no invented traction): Bangladesh has hundreds of thousands of active Facebook/WhatsApp sellers addressable with affordable monthly SaaS.',
  },
  {
    titleBn: '৫. বিজনেস মডেল: সাবস্ক্রিপশন + রিসেলার কমিশন',
    titleEn: '5. Business Model: Tiered SaaS + Reseller Ecosystem',
    bodyBn: 'ফ্রি স্টার্টার (সীমিত অর্ডার) → গ্রোথ প্ল্যান (অনুমান: ৳৪৯৯/মাস) → প্রো + রিসেলার প্ল্যান (৳৯৯৯/মাস) এবং রিসেলার নেটওয়ার্কের মাধ্যমে ভ্যালু-অ্যাডেড কমিশন টুলস।',
    bodyEn: 'Freemium Starter → Growth Plan (illustrative ৳499/mo) → Pro + Reseller Network (৳999/mo) with transparent 5%/8%/12% reseller commission tooling.',
  },
  {
    titleBn: '৬. গো-টু-মার্কেট: এফ-কমার্স কমিউনিটি ও রিসেলার',
    titleEn: '6. Go-To-Market: Seller Communities & Reseller Loops',
    bodyBn: 'বাংলাদেশের নারী উদ্যোক্তা ফেসবুক গ্রুপ, লাইভ-সেলার ওয়ার্কশপ এবং রিসেলার-হোলসেল ক্যাটালগ শেয়ারিংয়ের মাধ্যমে অর্গানিক গ্রোথ।',
    bodyEn: 'Community-led adoption through Bangladeshi women entrepreneur Facebook groups, live-selling tutorials, and viral reseller catalog sharing.',
  },
  {
    titleBn: '৭. প্রতিযোগিতামূলক সুবিধা (কেন NEXORA আলাদা)',
    titleEn: '7. Competitive Advantage',
    bodyBn: 'বাংলিশ অর্ডার পার্সিং (২০/২০ টেস্ট সুইট), মৌসুমি স্মার্ট রিস্টক, ফেয়ার COD ঝুঁকি ব্যাখ্যা, এবং প্রম্পট-ইনজেকশন ও হ্যাশ-চেইন অডিট সুরক্ষা।',
    bodyEn: 'Native Banglish NLP, BD seasonal Smart Restock, explainable non-blocking COD risk, and verifiable hash-chained governance.',
  },
  {
    titleBn: '৮. রোডম্যাপ (১২ মাস)',
    titleEn: '8. 12-Month Roadmap',
    bodyBn: 'Q1: পাইলট সেলারদের সাথে লাইভ Meta ও পাঠাও/স্টেডফাস্ট ইন্টিগ্রেশন | Q2: বিকাশ/নগদ মার্চেট IPN ও বাংলা ভয়েস নোট অর্ডার পার্সিং | Q3: রিসেলার মার্কেটপ্লেস।',
    bodyEn: 'Q1: Live Meta & Pathao/Steadfast connectors with pilot sellers | Q2: bKash/Nagad IPN & Bangla voice-note parsing | Q3: Reseller network expansion.',
  },
  {
    titleBn: '৯. টিম প্লেসহোল্ডার',
    titleEn: '9. Founding Team (Placeholder)',
    bodyBn: 'প্রোডাক্ট ইঞ্জিনিয়ারিং, বাংলা NLP গবেষণা এবং বাংলাদেশি কুরিয়ার ও ডিজিটাল পেমেন্ট অপারেশন অভিজ্ঞতাসম্পন্ন টিম — পাইলট পার্টনারশিপের জন্য উন্মুক্ত।',
    bodyEn: 'Placeholder: Full-stack product engineering, Bangla NLP & Bangladeshi social-commerce operations advisors.',
  },
  {
    titleBn: '১০. আস্ক (Ask)',
    titleEn: '10. The Ask',
    bodyBn: '১০০ জন বাংলাদেশি হোম-বেসড সেলারের সাথে ৯০ দিনের পাইলট, Meta/bKash স্যান্ডবক্স পার্টনারশিপ এবং প্রোডাকশন ইনফ্রাস্ট্রাকচারের জন্য সিড সাপোর্ট।',
    bodyEn: 'Seeking pilot partnerships with 100 Bangladeshi home-based sellers, payment/courier sandbox integrations, and seed support to ship production connectors.',
  },
];

export const PitchDeckPage: React.FC = () => {
  const { t } = useUI();
  const [idx, setIdx] = useState(0);

  const prev = useCallback(() => setIdx((i) => Math.max(0, i - 1)), []);
  const next = useCallback(() => setIdx((i) => Math.min(PITCH_SLIDES.length - 1, i + 1)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev]);

  const slide = PITCH_SLIDES[idx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-[#E86A24]" />
          <h1 className="text-xl font-bold">{t('ইনভেস্টর পিচ ডেক (১০ স্লাইড)', 'Investor Pitch Deck (10 Slides)')}</h1>
        </div>
        <Badge tone="amber">{t(`স্লাইড ${idx + 1} / 10 • অনুমানভিত্তিক`, `Slide ${idx + 1}/10 • Illustrative`)}</Badge>
      </div>

      <Card className="min-h-[340px] sm:min-h-[390px] flex flex-col justify-between border-2 border-[#E86A24] bg-white p-6 sm:p-10 space-y-6">
        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1B5E3F]">NEXORA • Investor Pitch</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1A241E]">{t(slide.titleBn, slide.titleEn)}</h2>
          <p className="text-base sm:text-xl leading-relaxed text-[#2D3831]">{t(slide.bodyBn, slide.bodyEn)}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EFECE4]">
          <span className="text-xs text-[#526057]">
            {t('বাজারের সংখ্যাগুলো শুধু উদাহরণমূলক অনুমান', 'Market figures are illustrative estimates; no fabricated traction')}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" onClick={prev} disabled={idx === 0}>
              <ChevronLeft className="h-4 w-4" />
              <span>{t('পূর্ববর্তী', 'Prev')}</span>
            </Button>
            <Button variant="accent" onClick={next} disabled={idx === PITCH_SLIDES.length - 1}>
              <span>{t('পরবর্তী', 'Next')}</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
