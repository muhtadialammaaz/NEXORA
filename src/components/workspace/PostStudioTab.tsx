import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Send, Sparkles } from 'lucide-react';
import { Badge, Button, Card, Input, Select, Textarea } from '@/components/ui/primitives';
import { AIDraftBadge, SimulatedBadge } from '@/components/shared/Badges';
import { generateProductPost } from '@/lib/aiEngine';
import { useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';

export const PostStudioTab: React.FC<{ preselectedProductId?: string }> = ({ preselectedProductId }) => {
  const { t, toast } = useUI();
  const { db, addPostDraft, updatePostStatus } = useStore();

  const [productId, setProductId] = useState(preselectedProductId ?? db.products[0].id);
  const [tone, setTone] = useState<'friendly' | 'festive' | 'premium'>('friendly');
  const [scheduledFor, setScheduledFor] = useState('2026-12-03');
  const [draftBn, setDraftBn] = useState('');
  const [draftEn, setDraftEn] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);

  useEffect(() => {
    if (preselectedProductId) setProductId(preselectedProductId);
  }, [preselectedProductId]);

  const handleGenerate = () => {
    const product = db.products.find((p) => p.id === productId) ?? db.products[0];
    const generated = generateProductPost(product, tone);
    setDraftBn(generated.contentBn);
    setDraftEn(generated.contentEn);
    setHashtags(generated.hashtags);
    toast('এআই পোস্ট খসড়া তৈরি হয়েছে!', 'AI post draft generated!');
  };

  const handleSaveDraft = () => {
    if (!draftBn.trim() && !draftEn.trim()) return;
    addPostDraft({
      id: `post-${Date.now().toString().slice(-4)}`,
      productId,
      tone,
      contentBn: draftBn,
      contentEn: draftEn,
      hashtags,
      scheduledFor,
      status: 'ai_draft',
    });
    toast('পোস্ট খসড়া সেভ হয়েছে (অনুমোদন বাকি)', 'Saved as AI draft pending approval');
  };

  return (
    <div className="space-y-5">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-lg text-[#1B5E3F]">
            <Sparkles className="h-5 w-5" />
            <h2>{t('এআই ফেসবুক পোস্ট স্টুডিও', 'AI Facebook Post Studio')}</h2>
          </div>
          <div className="flex gap-2">
            <AIDraftBadge />
            <SimulatedBadge />
          </div>
        </div>

        <p className="text-sm text-[#4A554E]">
          {t(
            'আসল মূল্য ও স্টক অনুযায়ী ৩টি টোনে (Friendly, Festive, Premium) পোস্ট তৈরি করে — কোনো ভুয়া ডিসকাউন্ট বা কল্পিত রিভিউ যোগ করে না।',
            'Generates grounded posts from real price & stock in 3 tones — never fabricates discounts, reviews, or certifications.'
          )}
        </p>

        <div className="grid gap-3 sm:grid-cols-4">
          <Select value={productId} onChange={(e) => setProductId(e.target.value)} aria-label="Product">
            {db.products.map((p) => (
              <option key={p.id} value={p.id}>
                {t(p.nameBn, p.nameEn)} (৳{p.price})
              </option>
            ))}
          </Select>
          <Select value={tone} onChange={(e) => setTone(e.target.value as typeof tone)} aria-label="Tone">
            <option value="friendly">{t('আন্তরিক (Friendly)', 'Friendly')}</option>
            <option value="festive">{t('উৎসবমুখর (Festive)', 'Festive')}</option>
            <option value="premium">{t('প্রিমিয়াম (Premium)', 'Premium')}</option>
          </Select>
          <Input
            type="date"
            value={scheduledFor}
            onChange={(e) => setScheduledFor(e.target.value)}
            aria-label="Schedule date"
          />
          <Button variant="accent" onClick={handleGenerate}>
            <Sparkles className="h-4 w-4" />
            <span>{t('এআই খসড়া তৈরি করুন', 'Generate AI Draft')}</span>
          </Button>
        </div>

        {(draftBn || draftEn) && (
          <div className="grid gap-4 md:grid-cols-2 pt-2">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#1B5E3F]">{t('বাংলা পোস্ট (AI draft)', 'Bangla Post (AI draft)')}</label>
              <Textarea rows={6} value={draftBn} onChange={(e) => setDraftBn(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#1B5E3F]">{t('ইংরেজি পোস্ট (AI draft)', 'English Post (AI draft)')}</label>
              <Textarea rows={6} value={draftEn} onChange={(e) => setDraftEn(e.target.value)} />
            </div>
            <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {hashtags.map((h) => (
                  <Badge key={h} tone="green">{h}</Badge>
                ))}
              </div>
              <Button variant="primary" onClick={handleSaveDraft}>
                {t('খসড়া সংরক্ষণ করুন', 'Save Draft to Calendar')}
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Post Calendar & Approval Queue */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 font-bold text-base">
          <Calendar className="h-5 w-5 text-[#1B5E3F]" />
          <h3>{t('পোস্ট ক্যালেন্ডার ও অনুমোদন কিউ', 'Post Calendar & Approval Queue')}</h3>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {db.posts.map((post) => (
            <Card key={post.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {post.status === 'ai_draft' ? (
                    <AIDraftBadge />
                  ) : (
                    <Badge tone="green">{post.status === 'published_sim' ? 'Published (Sim)' : 'Approved'}</Badge>
                  )}
                  <Badge tone="gray">{post.tone}</Badge>
                </div>
                <span className="text-xs text-[#526057]">{post.scheduledFor}</span>
              </div>
              <p className="text-sm whitespace-pre-line text-[#1A241E]">{t(post.contentBn, post.contentEn)}</p>
              <div className="flex flex-wrap gap-2">
                {post.status === 'ai_draft' && (
                  <Button
                    variant="accent"
                    size="sm"
                    onClick={() => {
                      updatePostStatus(post.id, 'approved');
                      toast('পোস্ট অনুমোদিত হয়েছে', 'Post approved');
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{t('অনুমোদন করুন', 'Approve')}</span>
                  </Button>
                )}
                {post.status !== 'published_sim' && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      updatePostStatus(post.id, 'published_sim');
                      toast('ফেসবুক পেজে সিমুলেটেড পাবলিশ সম্পন্ন!', 'Simulated publish completed!');
                    }}
                  >
                    <Send className="h-4 w-4" />
                    <span>{t('পাবলিশ করুন (ডেমো)', 'Publish (Simulated)')}</span>
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
