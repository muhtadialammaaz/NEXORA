import React from 'react';
import { CalendarDays, CheckCircle2, Flame, Lightbulb, Sparkles, TrendingUp } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { AIDraftBadge, SimulatedBadge } from '@/components/shared/Badges';
import { useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';

const BD_OCCASIONS = [
  { nameBn: 'শীতকালীন ও বিয়ের মৌসুম', nameEn: 'Winter & Wedding Season', countdown: 'Active Now', themeBn: 'জামদানি, কাতান, কাবলি ও আচার বান্ডেল', themeEn: 'Jamdani, Katan, Kabli & Pickle Bundles' },
  { nameBn: 'পহেলা ফাল্গুন ও ভালোবাসা দিবস', nameEn: 'Pohela Falgun & Valentine', countdown: '74 days', themeBn: 'হলুদ/লাল লন কুর্তি ও টাঙ্গাইল শাড়ি', themeEn: 'Yellow/Red Kurtis & Tangail Sarees' },
  { nameBn: 'ঈদুল ফিতর (প্রি-অর্ডার)', nameEn: 'Eid-ul-Fitr Pre-Order', countdown: '108 days', themeBn: 'থ্রি-পিস কুর্তি, প্রিমিয়াম পাঞ্জাবি, নকশি কাঁথা', themeEn: '3-Piece Kurtis, Panjabi & Nakshi Kantha' },
  { nameBn: 'পহেলা বৈশাখ', nameEn: 'Pohela Boishakh', countdown: '134 days', themeBn: 'সাদা-লাল মসলিন শাড়ি ও মাটির ক্রাফট', themeEn: 'White-Red Muslin Sarees & Terracotta Crafts' },
];

const SIMULATED_TRENDS = [
  { id: 'tr-1', titleBn: 'শীতের খিচুড়ি ও আচার কম্বো পোস্টে বেশি এনগেজমেন্ট (ডেমো নমুনা)', titleEn: 'Winter Khichuri + Homemade Achar combo posts trending (Simulated sample data)' },
  { id: 'tr-2', titleBn: 'ব্রাইডাল হলুদের জন্য প্যাস্টেল ও হলুদ কুর্তি সার্চ বৃদ্ধি (ডেমো নমুনা)', titleEn: 'Pastel & Yellow Halud Kurti searches rising for Wedding season (Simulated sample data)' },
];

export const GrowthCoachTab: React.FC<{ onOpenPostStudio: (productId: string) => void }> = ({
  onOpenPostStudio,
}) => {
  const { t, toast } = useUI();
  const { db, recordABWinner } = useStore();

  const publishedPosts = db.posts.filter((p) => p.status === 'published_sim');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-lg text-[#1B5E3F]">
          <TrendingUp className="h-5 w-5" />
          <h2>{t('এআই গ্রোথ কোচ (পোস্ট বিশ্লেষণ ও মৌসুমি রাডার)', 'AI Growth Coach (Analytics & Occasion Radar)')}</h2>
        </div>
        <AIDraftBadge />
      </div>

      {/* (a) Post Performance + Plain-language Diagnosis */}
      <Card className="space-y-3">
        <h3 className="font-bold text-base">
          {t('(ক) পোস্ট পারফরম্যান্স ও সহজ বিশ্লেষণ', '(a) Post Performance & Plain-Language Diagnosis')}
        </h3>
        <div className="grid gap-3 md:grid-cols-3">
          {publishedPosts.map((p) => {
            const prod = db.products.find((x) => x.id === p.productId);
            return (
              <div key={p.id} className="rounded-xl border border-[#E2DDD3] bg-[#FAF8F4] p-3 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-bold truncate">{prod ? t(prod.nameBn, prod.nameEn) : p.productId}</span>
                  <Badge tone="green">{p.ordersGenerated ?? 0} {t('অর্ডার', 'orders')}</Badge>
                </div>
                <div className="grid grid-cols-3 gap-1 text-xs text-center bg-white rounded-lg p-2">
                  <div><span className="block text-[#526057]">Reach</span><strong>{p.reach ?? 0}</strong></div>
                  <div><span className="block text-[#526057]">Likes</span><strong>{p.reactions ?? 0}</strong></div>
                  <div><span className="block text-[#526057]">Comments</span><strong>{p.commentsCount ?? 0}</strong></div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="rounded-xl bg-[#EEF5F0] p-3 text-sm text-[#1B5E3F]">
          <strong>{t('এআই ডায়াগনোসিস:', 'AI Diagnosis:')}</strong>{' '}
          {t(
            'যেসব পোস্টে প্রথম ২ লাইনেই দাম (৳) ও ঘরোয়া ছবি ব্যবহার হয়েছে সেখানে কমেন্ট-টু-অর্ডার রূপান্তর স্পষ্টভাবে বেশি।',
            'Posts showing price (৳) in the opening lines converted noticeably more comments into confirmed orders.'
          )}
        </div>
      </Card>

      {/* (b) Trend & Occasion Radar */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center gap-2 font-bold text-base text-[#1B5E3F]">
            <CalendarDays className="h-5 w-5" />
            <h3>{t('(খ) বাংলাদেশের উৎসব ও মৌসুমি রাডার', '(b) Bangladeshi Occasion & Season Radar')}</h3>
          </div>
          <div className="space-y-2">
            {BD_OCCASIONS.map((occ) => (
              <div key={occ.nameEn} className="rounded-xl border border-[#EFECE4] bg-[#FAF8F4] p-3 text-sm flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-[#1A241E]">{t(occ.nameBn, occ.nameEn)}</p>
                  <p className="text-xs text-[#4A554E]">{t(occ.themeBn, occ.themeEn)}</p>
                </div>
                <Badge tone="orange">{occ.countdown}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-base text-[#9A3412]">
              <Flame className="h-5 w-5" />
              <h3>{t('ট্রেন্ড ফিড (ডেমো নমুনা)', 'Trend Feed')}</h3>
            </div>
            <SimulatedBadge label={t('সিমুলেটেড স্যাম্পল ডেটা', 'Simulated sample data')} />
          </div>
          <p className="text-xs text-[#526057]">
            {t(
              'ভবিষ্যতে রিয়েল ট্রেন্ড API অ্যাডাপ্টার যুক্ত করার ইন্টারফেস প্রস্তুত; এখানে প্রদর্শিত আইটেম শুধু ডেমো নমুনা।',
              'Adapter-ready interface for real trend feeds; items below are explicitly labeled simulated samples (never invented real stats).'
            )}
          </p>
          <div className="space-y-2">
            {SIMULATED_TRENDS.map((tr) => (
              <div key={tr.id} className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-sm">
                {t(tr.titleBn, tr.titleEn)}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* (c) 3-Step Improvement Plan */}
      <Card className="border-2 border-[#C6DDD0] bg-[#FAFDFB] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-base text-[#1B5E3F]">
            <Lightbulb className="h-5 w-5" />
            <h3>{t('(গ) ৩-ধাপের উন্নয়ন পরিকল্পনা (অনুমান — অনুমোদন সাপেক্ষ)', '(c) 3-Step Improvement Plan (Estimate)')}</h3>
          </div>
          <Badge tone="blue">{t('অনুমান (Estimate)', 'Estimate')}</Badge>
        </div>
        <ol className="list-decimal pl-5 space-y-1.5 text-sm text-[#2D3831]">
          <li>
            {t(
              'পোস্টের প্রথম লাইনে দাম (৳৪,২০০) ও স্টক সংখ্যা উল্লেখ করে হুক লিখুন।',
              'Rewrite opening hook with price (৳4,200) and real available stock.'
            )}
          </li>
          <li>
            {t(
              'পোস্টের সময় সন্ধ্যা ৭:৩০–৮:৩০ (বাংলাদেশ সময়) নির্ধারণ করুন।',
              'Schedule post between 7:30 PM – 8:30 PM BST when home shoppers are active.'
            )}
          </li>
          <li>
            {t(
              'ঢাকাই জামদানি ও হ্যান্ডমেড চুড়ি একসাথে দেখিয়ে শুক্রবার রাত ৮টায় একটি ৩০ মিনিটের লাইভ করুন।',
              'Bundle Dhakai Jamdani + Handmade Bangles in a 30-min Friday 8 PM live session.'
            )}
          </li>
        </ol>
        <p className="text-xs text-[#526057]">
          {t(
            'সম্ভাব্য প্রভাব (অনুমান): আগের কনভার্শন তুলনায় কমেন্ট থেকে অর্ডার ~১৫-২৫% বাড়তে পারে। কোন অটো-পোস্টিং নেই।',
            'Expected impact (estimate): may lift comment-to-order conversion ~15–25%. Never auto-posts without your approval.'
          )}
        </p>
        <Button
          variant="accent"
          onClick={() => {
            onOpenPostStudio('prod-02');
            toast('পোস্ট স্টুডিও খোলা হয়েছে!', 'Opened AI Post Studio with Jamdani selected!');
          }}
        >
          <Sparkles className="h-4 w-4" />
          <span>{t('এক-ট্যাপে খসড়া পোস্ট তৈরি করুন', 'Create Draft Post')}</span>
        </Button>
      </Card>

      {/* (d) A/B Idea Tracker */}
      <Card className="space-y-3">
        <h3 className="font-bold text-base">{t('(ঘ) A/B আইডিয়া ট্র্যাকার (সেলার মেমোরি আপডেট)', '(d) A/B Idea Tracker (Updates Seller Memory)')}</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {db.abTests.map((ab) => (
            <div key={ab.id} className="rounded-xl border border-[#E2DDD3] bg-[#FAF8F4] p-3 space-y-2 text-sm">
              <p className="font-bold">{t(ab.titleBn, ab.titleEn)}</p>
              <p className="text-xs text-[#4A554E]">A: {ab.variantA} | B: {ab.variantB}</p>
              <p className="text-xs text-[#1B5E3F]">{t(ab.noteBn, ab.noteEn)}</p>
              <div className="flex flex-wrap gap-2">
                {ab.winner ? (
                  <Badge tone="green">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{t(`জয়ী: ভ্যারিয়েন্ট ${ab.winner}`, `Winner: Variant ${ab.winner}`)}</span>
                  </Badge>
                ) : (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        recordABWinner(ab.id, 'A');
                        toast('ভ্যারিয়েন্ট A মেমোরিতে সেভ হয়েছে', 'Recorded Variant A in Seller Memory');
                      }}
                    >
                      {t('ভ্যারিয়েন্ট A জয়ী', 'Pick A Winner')}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        recordABWinner(ab.id, 'B');
                        toast('ভ্যারিয়েন্ট B মেমোরিতে সেভ হয়েছে', 'Recorded Variant B in Seller Memory');
                      }}
                    >
                      {t('ভ্যারিয়েন্ট B জয়ী', 'Pick B Winner')}
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
