import React, { useState } from 'react';
import { BookOpen, CheckCircle2, MessageCircle, Plus, ShieldAlert } from 'lucide-react';
import { Badge, Button, Card, Input, Textarea } from '@/components/ui/primitives';
import { AIDraftBadge, SimulatedBadge } from '@/components/shared/Badges';
import { useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';

export const MessagingKbTab: React.FC = () => {
  const { t, toast } = useUI();
  const { db, askKbPreview, upsertKnowledgeDoc } = useStore();

  const [faqQuery, setFaqQuery] = useState('Dhaka delivery charge koto ar return policy ki?');
  const [faqResult, setFaqResult] = useState(() => askKbPreview('Dhaka delivery charge koto ar return policy ki?', 'Nusrat'));

  const [bulkText, setBulkText] = useState(
    'আসসালামু আলাইকুম আপু, আপনার বকেয়া অর্ডারটি নিশ্চিত করতে বিকাশ TrxID পাঠাবেন কি?'
  );
  const [bulkApproved, setBulkApproved] = useState(false);

  const [newTitleBn, setNewTitleBn] = useState('');
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newContentBn, setNewContentBn] = useState('');
  const [newContentEn, setNewContentEn] = useState('');

  const handleTestKb = (e: React.FormEvent) => {
    e.preventDefault();
    setFaqResult(askKbPreview(faqQuery, 'Farhana'));
  };

  const handleAddKbDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitleEn.trim() || !newContentEn.trim()) return;
    upsertKnowledgeDoc({
      id: `kb-${Date.now().toString().slice(-4)}`,
      titleBn: newTitleBn || newTitleEn,
      titleEn: newTitleEn,
      category: 'faq',
      contentBn: newContentBn || newContentEn,
      contentEn: newContentEn,
      keywords: newTitleEn.toLowerCase().split(/\s+/),
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setNewTitleBn('');
    setNewTitleEn('');
    setNewContentBn('');
    setNewContentEn('');
    toast('নলেজ-বেস ডকুমেন্ট যোগ হয়েছে!', 'Knowledge Base document added!');
  };

  return (
    <div className="space-y-5">
      {/* Grounded Customer Care Agent QA */}
      <Card className="border-2 border-[#C6DDD0] bg-[#FAFDFB] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-lg text-[#1B5E3F]">
            <MessageCircle className="h-5 w-5" />
            <h2>{t('কাস্টমার কেয়ার এআই (শুধুমাত্র Knowledge Base ভিত্তিক)', 'Grounded Customer Care Agent (KB-Only)')}</h2>
          </div>
          <AIDraftBadge />
        </div>
        <p className="text-sm text-[#4A554E]">
          {t(
            'এজেন্ট শুধু নিচের Knowledge Base থেকে উত্তর দেয় এবং ডকুমেন্টের নাম উল্লেখ করে। তথ্য না থাকলে অনুমান না করে সেলারের কাছে এসকালেট করে।',
            'Answers strictly from the Knowledge Base with citations. Refuses to guess outside KB and escalates unknown queries.'
          )}
        </p>

        <form onSubmit={handleTestKb} className="flex flex-col sm:flex-row gap-2">
          <Input
            value={faqQuery}
            onChange={(e) => setFaqQuery(e.target.value)}
            placeholder={t('কাস্টমারের প্রশ্ন লিখুন...', 'Ask a customer FAQ...')}
            aria-label="Customer FAQ query"
          />
          <Button type="submit" variant="primary">
            {t('উত্তর পরীক্ষা করুন', 'Test Grounded Reply')}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const q = 'Do you accept international Euro wire transfer to London?';
              setFaqQuery(q);
              setFaqResult(askKbPreview(q, 'Farhana'));
            }}
          >
            {t('অজানা প্রশ্ন টেস্ট', 'Test Out-of-KB')}
          </Button>
        </form>

        <div className="rounded-xl border border-[#D4CEC2] bg-white p-4 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={faqResult.grounded ? 'green' : 'amber'}>
              {faqResult.grounded
                ? t(`গ্রাউন্ডেড উত্তর • সূত্র: ${faqResult.docTitleBn}`, `Grounded • Source: ${faqResult.docTitleEn}`)
                : t('KB-তে পাওয়া যায়নি → সেলারের কাছে এসকালেটেড', 'Not in KB → Escalated to Seller')}
            </Badge>
          </div>
          <p className="text-sm text-[#1A241E]">{t(faqResult.replyBn, faqResult.replyEn)}</p>
        </div>
      </Card>

      {/* Bulk Message Gate */}
      <Card className="space-y-3 border border-[#FED7AA]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-[#9A3412]">
            <ShieldAlert className="h-5 w-5" />
            <h3>{t('বাল্ক মেসেজ অনুমোদন গেট (সম্মতিপ্রাপ্ত ক্রেতা)', 'Bulk Messaging Approval Gate (Opted-in Only)')}</h3>
          </div>
          <SimulatedBadge />
        </div>
        <Textarea rows={2} value={bulkText} onChange={(e) => setBulkText(e.target.value)} />
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="accent"
            onClick={() => {
              setBulkApproved(true);
              toast('বাল্ক মেসেজ অনুমোদিত ও সিমুলেটেড কিউতে পাঠানো হয়েছে!', 'Bulk message approved & queued (Simulated)!');
            }}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{t('বাল্ক মেসেজ অনুমোদন করুন', 'Approve Bulk Send (Opted-in)')}</span>
          </Button>
          {bulkApproved && <Badge tone="green">{t('অনুমোদিত (ডেমো)', 'Approved (Simulated)')}</Badge>}
        </div>
      </Card>

      {/* Editable Knowledge Base */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 font-bold text-lg text-[#1B5E3F]">
          <BookOpen className="h-5 w-5" />
          <h3>{t('সেলার নলেজ বেস (Knowledge Base)', 'Seller Knowledge Base (Bilingual)')}</h3>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {db.knowledgeBase.map((doc) => (
            <div key={doc.id} className="rounded-xl border border-[#E2DDD3] bg-[#FAF8F4] p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-sm text-[#1B5E3F]">{t(doc.titleBn, doc.titleEn)}</p>
                <Badge tone="gray">{doc.category}</Badge>
              </div>
              <p className="text-xs sm:text-sm text-[#2D3831]">{t(doc.contentBn, doc.contentEn)}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddKbDoc} className="grid gap-2 sm:grid-cols-2 pt-2 border-t border-[#EFECE4]">
          <Input value={newTitleBn} onChange={(e) => setNewTitleBn(e.target.value)} placeholder={t('নতুন শিরোনাম (বাংলা)', 'New Title (BN)')} />
          <Input value={newTitleEn} onChange={(e) => setNewTitleEn(e.target.value)} placeholder={t('নতুন শিরোনাম (ইংরেজি)*', 'New Title (EN)*')} required />
          <Textarea rows={2} value={newContentBn} onChange={(e) => setNewContentBn(e.target.value)} placeholder={t('বাংলা নীতিমালা', 'Bangla content')} />
          <Textarea rows={2} value={newContentEn} onChange={(e) => setNewContentEn(e.target.value)} placeholder={t('ইংরেজি নীতিমালা*', 'English content*')} required />
          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" size="sm">
              <Plus className="h-4 w-4" />
              <span>{t('নলেজ বেস ডক যোগ করুন', 'Add KB Document')}</span>
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
