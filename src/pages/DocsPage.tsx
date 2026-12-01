import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, Code2 } from 'lucide-react';
import { Badge, Card } from '@/components/ui/primitives';
import { useUI } from '@/lib/i18n';

const JUDGING_MAP = [
  { criterion: 'No Login Wall & Persona Switcher', route: '/', note: 'Top bar Persona Switcher (Seller / Reseller / Admin) visible on all 13 public routes.' },
  { criterion: 'Bilingual Bangla (Default) + English & ৳', route: '/app', note: 'Persisted Bangla/EN toggle with Noto Sans Bengali font and ৳ currency across all pages.' },
  { criterion: 'Golden Path End-to-End Flow', route: '/demo-user', note: 'Banglish chat → AI parse → Seller approve → Stock reserve → Payment match → Courier → Audit.' },
  { criterion: 'Banglish Intelligence + 20-Case Test Suite', route: '/admin', note: 'Live Parser Test Suite with 20 realistic Bangla/Banglish/slang cases & pass/fail.' },
  { criterion: 'Smart Restock (Seasonal + Estimate)', route: '/app?tab=inventory', note: 'Velocity + BD seasonal forecast clearly labeled Estimate; seller approves.' },
  { criterion: 'Fair Non-Blocking COD Risk', route: '/app?tab=shipping', note: 'Plain-language risk reasons, zero protected traits, never auto-blocks.' },
  { criterion: 'AI Evaluation Evidence', route: '/admin', note: 'Parser accuracy, unedited approval share, seller override rate & KB grounding check.' },
  { criterion: 'Multi-Agent, Memory, KB & 8 Workflows', route: '/app?tab=agents', note: '10 agents, 3-tier editable memory, cited KB QA, and 8 toggleable workflows.' },
  { criterion: 'Responsible AI & Tamper-Evident Audit', route: '/audit', note: 'Prompt-injection defense, PII masking (/security), and live hash-chain integrity check.' },
  { criterion: 'ERD, Architecture, Slides & Master Prompt', route: '/architecture', note: '/data, /architecture, /presentation, /pitchdeck, /prompt all live & responsive.' },
];

export const DocsPage: React.FC = () => {
  const { t } = useUI();

  return (
    <div className="space-y-6">
      <div>
        <Badge tone="green">{t('ডকুমেন্টেশন ও জাজিং ম্যাপ (/docs)', 'Documentation & Judging Map')}</Badge>
        <h1 className="mt-1 text-2xl font-bold text-[#1A241E]">
          {t('নেক্সোরা ব্যবহারকারী গাইড, জাজিং ক্রাইটেরিয়া ম্যাপ ও ইন্টিগ্রেশন নোট', 'NEXORA Docs, Judging Criteria Map & Adapter Guide')}
        </h1>
      </div>

      {/* Judging Criteria Map */}
      <Card className="border-2 border-[#1B5E3F] space-y-3">
        <div className="flex items-center gap-2 font-bold text-lg text-[#1B5E3F]">
          <CheckCircle2 className="h-5 w-5" />
          <h2>{t('জাজিং ক্রাইটেরিয়া ম্যাপ (২ ক্লিকে যাচাইযোগ্য)', 'Judging Criteria Map (Verify Every Claim in 2 Clicks)')}</h2>
        </div>
        <div className="space-y-2">
          {JUDGING_MAP.map((row) => (
            <div
              key={row.criterion}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-[#E2DDD3] bg-[#FAF8F4] p-3 text-sm"
            >
              <div>
                <p className="font-bold text-[#1A241E]">{row.criterion}</p>
                <p className="text-xs text-[#4A554E]">{row.note}</p>
              </div>
              <Link
                to={row.route}
                className="shrink-0 rounded-xl bg-[#1B5E3F] px-3 py-2 text-xs font-bold text-white hover:bg-[#13462E] text-center"
              >
                {row.route} →
              </Link>
            </div>
          ))}
        </div>
      </Card>

      {/* Bilingual User Guide & Integration Adapter Guide */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center gap-2 font-bold text-[#1B5E3F]">
            <BookOpen className="h-5 w-5" />
            <h2>{t('দ্রুত ব্যবহারকারী গাইড (বাংলা ও ইংরেজি)', 'Quick User Guide (Bangla + English)')}</h2>
          </div>
          <ol className="list-decimal pl-5 space-y-1.5 text-sm text-[#2D3831]">
            <li>{t('উপরে বাম/ডান থেকে "বাংলা | EN" বাছাই করুন এবং "Guided Demo Tour" চাপুন।', 'Pick Bangla/EN in the top bar and click Guided Demo Tour.')}</li>
            <li>{t('/app?tab=inbox-এ গিয়ে এআই খসড়া "অনুমোদন" চাপুন — স্টক রিজার্ভ হয়ে যাবে।', 'Open /app?tab=inbox and Approve any AI order draft to reserve stock.')}</li>
            <li>{t('/app?tab=payments-এ TrxID মিলিয়ে দেখুন এবং /app?tab=shipping-এ কুরিয়ার বুক করুন।', 'Reconcile TrxIDs in Payments and book simulated Pathao/Steadfast in Shipping.')}</li>
          </ol>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2 font-bold text-[#1B5E3F]">
            <Code2 className="h-5 w-5" />
            <h2>{t('সিমুলেটেড অ্যাডাপ্টার পরিবর্তনের নির্দেশিকা', 'Replacing Simulated Adapters in Production')}</h2>
          </div>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#2D3831]">
            <li><strong>WhatsApp / Messenger:</strong> Connect Meta Cloud API webhook → call <code>receiveIncomingMessage()</code>.</li>
            <li><strong>bKash / Nagad:</strong> Replace <code>matchPaymentTrxId()</code> with tokenized Checkout & IPN webhook validation.</li>
            <li><strong>Pathao / Steadfast / RedX:</strong> Replace <code>bookSimulatedCourier()</code> with server-side courier REST API + API key vault.</li>
            <li><strong>Known Limitations & Changelog v1.0:</strong> Browser-local persistence for zero-key demo; no real money movement or live SMS/WhatsApp dispatch.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
};
