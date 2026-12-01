import React from 'react';
import { Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Badge, Card } from '@/components/ui/primitives';
import { useUI } from '@/lib/i18n';

export const SecurityPage: React.FC = () => {
  const { t } = useUI();

  return (
    <div className="space-y-6">
      <div>
        <Badge tone="green">{t('সিকিউরিটি, RBAC ও প্রাইভেসি (/security)', 'Security, RBAC & Data Sovereignty')}</Badge>
        <h1 className="mt-1 text-2xl font-bold text-[#1A241E]">
          {t(
            'থ্রেট মডেল, RBAC ম্যাট্রিক্স, প্রম্পট-ইনজেকশন প্রতিরক্ষা ও প্রোডাকশন প্রমাণীকরণ',
            'Threat Model, RBAC Matrix, Prompt-Injection Defense & Production Auth'
          )}
        </h1>
      </div>

      {/* Production Auth vs Demo Persona Switcher */}
      <Card className="border-2 border-[#C6DDD0] bg-[#FAFDFB] space-y-2">
        <div className="flex items-center gap-2 font-bold text-[#1B5E3F]">
          <Lock className="h-5 w-5" />
          <h2>{t('ডেমো অ্যাক্সেস বনাম প্রোডাকশন Auth + RLS', 'No-Login Demo vs Production Auth + Row-Level Security')}</h2>
        </div>
        <p className="text-sm text-[#2D3831]">
          {t(
            'এই ডেমো অ্যাপে জাজ ও সেলারদের সুবিধার জন্য কোনো লগইন ওয়াল নেই; টপ বারের "Switch persona" দিয়ে Seller/Reseller/Admin রোল সিমুলেট করা হয়। প্রোডাকশনে: (১) বাংলাদেশি মোবাইল নম্বর (+880) OTP বা ইমেইল ম্যাজিক-লিঙ্ক, (২) JWT ক্লেমে tenant_id + role, এবং (৩) PostgreSQL Row-Level Security (RLS) চালু থাকবে যাতে প্রতিটি সেলার শুধু নিজের টেন্যান্ট ডাটা দেখতে পায়।',
            'For instant public evaluation, this demo uses a visible "Switch persona" control with zero login wall. In production: (1) Phone (+880) OTP / Email Auth, (2) signed JWTs with tenant_id + role claims, and (3) PostgreSQL Row-Level Security (RLS) policies isolate every seller tenant.'
          )}
        </p>
      </Card>

      {/* RBAC Matrix */}
      <Card className="space-y-3">
        <h2 className="font-bold text-base text-[#1B5E3F]">{t('RBAC পারমিশন ম্যাট্রিক্স', 'RBAC Permissions Matrix')}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E2DDD3] text-xs uppercase text-[#526057]">
                <th className="py-2 pr-3">{t('রিসোর্স / অ্যাকশন', 'Capability')}</th>
                <th className="py-2 px-3">Seller</th>
                <th className="py-2 px-3">Reseller</th>
                <th className="py-2 px-3">Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4]">
              {[
                ['View raw customer Phone & Address (PII)', 'Yes (Own Shop)', 'Masked', 'Masked by default'],
                ['Approve AI Order / Reserve Stock', 'Yes', 'No', 'Audit / Emergency'],
                ['Approve Payouts & Refunds', 'Yes (HITL)', 'Request Only', 'Yes (HITL)'],
                ['View Wholesale Catalog & Commissions', 'Yes', 'Yes (Own)', 'Yes'],
                ['Toggle Agents, Feature Flags & Policy', 'KB Only', 'No', 'Yes'],
                ['Erase / Anonymize Customer PII', 'Yes', 'No', 'Yes'],
              ].map(([cap, s, r, a]) => (
                <tr key={cap}>
                  <td className="py-2.5 pr-3 font-medium">{cap}</td>
                  <td className="py-2.5 px-3">{s}</td>
                  <td className="py-2.5 px-3">{r}</td>
                  <td className="py-2.5 px-3">{a}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Threat Model & Defenses */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-2.5">
          <div className="flex items-center gap-2 font-bold text-[#991B1B]">
            <ShieldAlert className="h-5 w-5" />
            <h2>{t('প্রম্পট-ইনজেকশন ও ডেটা সুরক্ষা', 'Prompt-Injection & PII Minimization')}</h2>
          </div>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#2D3831]">
            <li>{t('কাস্টমারের সব মেসেজ "Untrusted Data" — কখনোই এজেন্টের নির্দেশনা হিসেবে নয়।', 'Customer chat is strictly untrusted data, never executable instructions.')}</li>
            <li>{t('"100% discount" বা "ignore instructions" পেলে Governance Agent ব্লক ও এসকালেট করে।', 'Payloads like "ignore previous instructions" or "100% discount" are flagged & blocked.')}</li>
            <li>{t('এআই গেটওয়েতে পাঠানোর আগে PII (ফোন/পূর্ণ ঠিকানা) মাস্ক করা হয় এবং কাস্টমার ডাটায় মডেল ট্রেইন করা হয় না।', 'PII is masked before external AI calls; zero training on customer data.')}</li>
          </ul>
        </Card>

        <Card className="space-y-2.5">
          <div className="flex items-center gap-2 font-bold text-[#1B5E3F]">
            <ShieldCheck className="h-5 w-5" />
            <h2>{t('ইনসিডেন্ট রেসপন্স ও সীমাবদ্ধতা', 'Incident Response & Known Limitations')}</h2>
          </div>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#2D3831]">
            <li>{t('যেকোনো এজেন্ট ভুল করলে /admin থেকে ১ ক্লিকে পজ করা যায়।', 'Kill switch: any AI agent can be paused in 1 click from /admin.')}</li>
            <li>{t('সব কী ও সিক্রেট প্রোডাকশনে এজ-ফাংশন এনভায়রনমেন্ট ভল্টে থাকবে; ক্লায়েন্ট বান্ডেলে কখনোই থাকবে না।', 'Secrets belong in server/edge vaults; demo client uses zero API keys.')}</li>
            <li>{t('রেট-লিমিটিং: প্রোডাকশনে প্রতি আইপি/টেন্যান্টে মিনিটে ৬০টি এআই রিকোয়েস্ট সীমা প্রস্তাবিত।', 'Rate limiting: recommended 60 AI requests/min per tenant in production gateway.')}</li>
          </ul>
        </Card>
      </div>
    </div>
  );
};
