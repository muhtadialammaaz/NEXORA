import React, { useState } from 'react';
import { CheckCircle2, Radio, Send } from 'lucide-react';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';
import { AIDraftBadge, ConfidenceBadge, SimulatedBadge } from '@/components/shared/Badges';
import { useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';

export const LiveSellingTab: React.FC = () => {
  const { t, toast } = useUI();
  const { db, addLiveComment, approveLiveComment } = useStore();
  const [selectedSessionId, setSelectedSessionId] = useState(db.liveSessions[0].id);
  const [commentAuthor, setCommentAuthor] = useState('Tasnim Tabassum');
  const [commentText, setCommentText] = useState('ami nibo 1ta red kurti size M Mirpur bkash');

  const session = db.liveSessions.find((s) => s.id === selectedSessionId) ?? db.liveSessions[0];
  const approvedCount = session.comments.filter((c) => c.status === 'approved').length;
  const soldOutCount = session.comments.filter((c) => c.status === 'sold_out').length;

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addLiveComment(session.id, commentAuthor || 'Live Viewer', commentText);
    setCommentText('');
    toast('নতুন লাইভ কমেন্ট কিউতে যুক্ত হয়েছে!', 'Live comment added to FIFO queue!');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-lg text-[#1B5E3F]">
          <Radio className="h-5 w-5 text-[#DC2626]" />
          <h2>{t('লাইভ সেলিং মোড (FIFO কমেন্ট কিউ)', 'Live Selling Mode (FIFO Comment Queue)')}</h2>
        </div>
        <SimulatedBadge />
      </div>

      {/* Session Selector */}
      <div className="flex flex-wrap gap-2">
        {db.liveSessions.map((s) => (
          <Button
            key={s.id}
            size="sm"
            variant={s.id === session.id ? 'primary' : 'outline'}
            onClick={() => setSelectedSessionId(s.id)}
          >
            {s.status === 'live' ? '🔴 ' : ''}
            {t(s.titleBn, s.titleEn)}
          </Button>
        ))}
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3">
          <p className="text-xs text-[#526057]">{t('দর্শক', 'Viewers')}</p>
          <p className="text-xl font-bold">{session.viewers}</p>
        </Card>
        <Card className="p-3">
          <p className="text-xs text-[#526057]">{t('রিজার্ভ অর্ডার', 'Reserved Orders')}</p>
          <p className="text-xl font-bold text-[#1B5E3F]">{approvedCount}</p>
        </Card>
        <Card className="p-3">
          <p className="text-xs text-[#526057]">{t('সোল্ড-আউট কিউ', 'Sold-Out Handled')}</p>
          <p className="text-xl font-bold text-[#B45309]">{soldOutCount}</p>
        </Card>
      </div>

      {/* Simulate Incoming Live Comment */}
      <Card className="bg-[#FAFDFB]">
        <form onSubmit={handleAddComment} className="grid gap-2 sm:grid-cols-12">
          <Input
            className="sm:col-span-3"
            value={commentAuthor}
            onChange={(e) => setCommentAuthor(e.target.value)}
            placeholder={t('কমেন্টকারীর নাম', 'Viewer name')}
            aria-label="Viewer name"
          />
          <Input
            className="sm:col-span-7"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder={t('লাইভ কমেন্ট (যেমন: confirm 1ta black kurti L)', 'Live comment (e.g. confirm 1ta black kurti L)')}
            aria-label="Live comment text"
          />
          <Button type="submit" variant="accent" className="sm:col-span-2">
            <Send className="h-4 w-4" />
            <span>{t('কমেন্ট পাঠান', 'Post')}</span>
          </Button>
        </form>
      </Card>

      {/* FIFO Comment Stream */}
      <div className="space-y-3">
        {session.comments.map((c, idx) => (
          <Card key={c.id} className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge tone="gray">#{idx + 1} FIFO</Badge>
                <span className="font-bold text-[#1A241E]">{c.author}</span>
              </div>
              <Badge
                tone={
                  c.status === 'approved'
                    ? 'green'
                    : c.status === 'sold_out'
                    ? 'red'
                    : 'orange'
                }
              >
                {c.status}
              </Badge>
            </div>
            <p className="text-base font-medium text-[#1A241E]">"{c.text}"</p>

            {c.detectedOrder && (
              <div className="rounded-xl bg-[#FAF8F4] p-3 text-sm space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <AIDraftBadge />
                  <ConfidenceBadge confidence={c.detectedOrder.confidence} />
                </div>
                <p className="font-semibold text-[#1B5E3F]">
                  {c.detectedOrder.qty}× {c.detectedOrder.productLabel} ({c.detectedOrder.variantLabel}) • {c.detectedOrder.district} • {c.detectedOrder.paymentMethod}
                </p>
                {c.replyDraftBn && (
                  <p className="text-xs text-[#4A554E]">
                    {t('প্রস্তাবিত অটো-রিপ্লাই:', 'Draft auto-reply:')} {t(c.replyDraftBn, c.replyDraftEn ?? c.replyDraftBn)}
                  </p>
                )}
              </div>
            )}

            {c.status === 'new' && c.detectedOrder && (
              <Button
                variant="accent"
                size="sm"
                onClick={() => {
                  const res = approveLiveComment(session.id, c.id);
                  if (res.ok && res.order) {
                    toast(
                      `লাইভ অর্ডার ${res.order.orderNumber} রিজার্ভ হয়েছে!`,
                      `Live order ${res.order.orderNumber} reserved!`
                    );
                  } else if (res.soldOut) {
                    toast('দুঃখিত, এই ভ্যারিয়েন্টটি স্টক শেষ (Sold Out)!', 'Sold out! Stock insufficient.', 'warning');
                  }
                }}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{t('স্টক রিজার্ভ ও রিপ্লাই অনুমোদন', 'Reserve Stock & Approve Reply')}</span>
              </Button>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
};
