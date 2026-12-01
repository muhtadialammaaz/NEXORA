import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  MessageSquare,
  PackageCheck,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { Badge, Button, Card, Input, Select } from '@/components/ui/primitives';
import { AIDraftBadge, ConfidenceBadge, SimulatedBadge } from '@/components/shared/Badges';
import { formatBDT, useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import type { CourierName, Order } from '@/types/nexora';

export const DemoUserPage: React.FC = () => {
  const { t, toast } = useUI();
  const {
    db,
    receiveIncomingMessage,
    approveConversationOrder,
    verifyAndMatchPayment,
    bookSimulatedCourier,
    markOrderDelivered,
  } = useStore();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [sampleMsg, setSampleMsg] = useState('ami 2ta red kurti nibo, size M, Mirpur e dibe, bkash korbo');
  const [convId, setConvId] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [trxId, setTrxId] = useState('BK992841');
  const [courier, setCourier] = useState<CourierName>('Pathao');
  const [paymentDone, setPaymentDone] = useState(false);
  const [shippedOrder, setShippedOrder] = useState<Order | null>(null);
  const [deliveredDone, setDeliveredDone] = useState(false);

  const activeConv = db.conversations.find((c) => c.id === convId);
  const liveOrder = db.orders.find((o) => o.id === (shippedOrder?.id ?? createdOrder?.id));

  const handleStep1Receive = () => {
    const conv = receiveIncomingMessage(sampleMsg, 'whatsapp', 'Nusrat Jahan', '01712000000');
    setConvId(conv.id);
    setStep(2);
    toast('নতুন বাংলিশ মেসেজ এআই পার্স করেছে!', 'Incoming Banglish message parsed by AI!');
  };

  const handleStep2Approve = () => {
    if (!convId) return;
    const res = approveConversationOrder(convId);
    if (res.ok && res.order) {
      setCreatedOrder(res.order);
      setStep(3);
      toast(
        `অর্ডার ${res.order.orderNumber} অনুমোদিত ও স্টক রিজার্ভ হয়েছে!`,
        `Order ${res.order.orderNumber} approved & stock reserved!`
      );
    } else {
      toast(res.errorBn ?? 'ত্রুটি', res.errorEn ?? 'Error', 'error');
    }
  };

  const handleStep3Payment = () => {
    if (!createdOrder) return;
    const res = verifyAndMatchPayment(createdOrder.id, trxId, createdOrder.total, 'bKash');
    if (res.status === 'matched') {
      setPaymentDone(true);
      setStep(4);
      toast(res.messageBn, res.messageEn);
    } else {
      toast(res.messageBn, res.messageEn, 'warning');
    }
  };

  const handleStep4Ship = () => {
    if (!createdOrder) return;
    const updated = bookSimulatedCourier(createdOrder.id, courier);
    if (updated) {
      setShippedOrder(updated);
      setStep(5);
      toast(
        `${courier} কুরিয়ার বুকড (ডেমো): ${updated.consignmentId}`,
        `${courier} booked (Simulated): ${updated.consignmentId}`
      );
    }
  };

  const handleStep5Deliver = () => {
    if (!createdOrder) return;
    markOrderDelivered(createdOrder.id);
    setDeliveredDone(true);
    toast(
      'অর্ডার ডেলিভার্ড ও অডিট লগ আপডেট সম্পন্ন!',
      'Order marked Delivered & Audit Log updated!'
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge tone="green">{t('সেলার ডেমো জার্নি (/demo-user)', 'Seller End-to-End Journey')}</Badge>
            <SimulatedBadge />
          </div>
          <h1 className="text-2xl font-bold text-[#1A241E]">
            {t(
              'গোল্ডেন পাথ: মেসেজ → এআই পার্স → অনুমোদন → স্টক → পেমেন্ট → কুরিয়ার → অডিট',
              'Golden Path: Chat → AI Parse → Approve → Reserve Stock → Match Payment → Ship → Audit'
            )}
          </h1>
        </div>
        <Link to="/app">
          <Button variant="outline" size="sm">
            {t('পূর্ণ সেলার ওয়ার্কস্পেসে যান', 'Open Full Workspace')}
          </Button>
        </Link>
      </div>

      {/* Progress Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {[
          { num: 1, labelBn: '১. চ্যাট রিসিভ', labelEn: '1. Receive Chat' },
          { num: 2, labelBn: '২. এআই পার্স ও অনুমোদন', labelEn: '2. Approve & Stock' },
          { num: 3, labelBn: '৩. বিকাশ ম্যাচ', labelEn: '3. Match Payment' },
          { num: 4, labelBn: '৪. কুরিয়ার বুকিং', labelEn: '4. Book Courier' },
          { num: 5, labelBn: '৫. ডেলিভারি ও অডিট', labelEn: '5. Deliver & Audit' },
        ].map((s) => (
          <div
            key={s.num}
            className={`rounded-xl border p-3 text-sm font-semibold ${
              step === s.num
                ? 'border-[#E86A24] bg-[#FFF7F2] text-[#9A3412]'
                : step > s.num
                ? 'border-[#1B5E3F] bg-[#EEF5F0] text-[#1B5E3F]'
                : 'border-[#E2DDD3] bg-white text-[#526057]'
            }`}
          >
            {t(s.labelBn, s.labelEn)}
          </div>
        ))}
      </div>

      {/* Step 1 */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 text-[#1B5E3F] font-bold">
          <MessageSquare className="h-5 w-5" />
          <h2>{t('ধাপ ১: কাস্টমারের বাংলিশ মেসেজ রিসিভ করুন', 'Step 1: Receive Customer Banglish Message')}</h2>
        </div>
        <Input
          value={sampleMsg}
          onChange={(e) => setSampleMsg(e.target.value)}
          aria-label={t('কাস্টমার মেসেজ', 'Customer message')}
        />
        <div className="flex flex-wrap gap-2">
          <Button variant="accent" onClick={handleStep1Receive}>
            <span>{t('হোয়াটসঅ্যাপ মেসেজ পাঠান (ডেমো)', 'Simulate Incoming WhatsApp')}</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSampleMsg('kal e lagbe 1ta Jamdani Saree Pink, Uttara sector 11, nagad korbo')}
          >
            {t('অন্য উদাহরণ বসান', 'Load Jamdani Example')}
          </Button>
        </div>
      </Card>

      {/* Step 2 */}
      {activeConv?.parsedDraft && (
        <Card className="space-y-4 border-2 border-[#1B5E3F]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PackageCheck className="h-5 w-5 text-[#1B5E3F]" />
              <h2 className="font-bold text-lg">
                {t('ধাপ ২: এআই পার্স ফলাফল ও সেলার অনুমোদন', 'Step 2: AI Parsed Draft & Seller Approval')}
              </h2>
            </div>
            <div className="flex gap-2">
              <AIDraftBadge />
              <ConfidenceBadge confidence={activeConv.parsedDraft.confidence} />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 rounded-xl bg-[#FAF8F4] p-3 text-sm">
            <div>
              <span className="text-[#526057]">{t('পণ্য:', 'Product:')}</span>
              <p className="font-bold">{activeConv.parsedDraft.productLabel}</p>
            </div>
            <div>
              <span className="text-[#526057]">{t('ভ্যারিয়েন্ট ও সংখ্যা:', 'Variant & Qty:')}</span>
              <p className="font-bold">
                {activeConv.parsedDraft.variantLabel} × {activeConv.parsedDraft.qty}
              </p>
            </div>
            <div>
              <span className="text-[#526057]">{t('জেলা ও ঠিকানা:', 'District & Address:')}</span>
              <p className="font-bold">
                {activeConv.parsedDraft.district} ({activeConv.parsedDraft.address})
              </p>
            </div>
            <div>
              <span className="text-[#526057]">{t('পেমেন্ট মেথড:', 'Payment:')}</span>
              <p className="font-bold">{activeConv.parsedDraft.paymentMethod}</p>
            </div>
          </div>

          <p className="text-sm text-[#4A554E]">
            {t(activeConv.parsedDraft.reasoningBn, activeConv.parsedDraft.reasoningEn)}
          </p>

          {!createdOrder ? (
            <Button variant="accent" onClick={handleStep2Approve}>
              <CheckCircle2 className="h-4 w-4" />
              <span>{t('অনুমোদন করুন ও স্টক রিজার্ভ করুন', 'Approve Order & Reserve Stock')}</span>
            </Button>
          ) : (
            <Badge tone="green">
              {t(`অনুমোদিত অর্ডার: ${createdOrder.orderNumber}`, `Approved: ${createdOrder.orderNumber}`)}
            </Badge>
          )}
        </Card>
      )}

      {/* Step 3 */}
      {createdOrder && (
        <Card className="space-y-4">
          <div className="flex items-center gap-2 text-[#1B5E3F] font-bold">
            <CreditCard className="h-5 w-5" />
            <h2>
              {t('ধাপ ৩: বিকাশ TrxID ম্যাচিং (সিমুলেটেড)', 'Step 3: bKash TrxID Matching (Simulated)')}
            </h2>
          </div>
          <p className="text-sm text-[#4A554E]">
            {t(
              `অর্ডার ${createdOrder.orderNumber} এর মোট বিল ${formatBDT(createdOrder.total)}। নিচের TrxID দিয়ে ম্যাচ করুন:`,
              `Order ${createdOrder.orderNumber} total is ${formatBDT(createdOrder.total)}. Match using the simulated TrxID:`
            )}
          </p>
          <div className="flex flex-wrap gap-2 items-center">
            <Input
              value={trxId}
              onChange={(e) => setTrxId(e.target.value)}
              className="max-w-xs"
              aria-label="bKash TrxID"
            />
            {!paymentDone ? (
              <Button variant="primary" onClick={handleStep3Payment}>
                {t('TrxID যাচাই ও ম্যাচ করুন', 'Match TrxID (Simulated)')}
              </Button>
            ) : (
              <Badge tone="green">{t('পেমেন্ট Paid মার্ক হয়েছে', 'Payment Matched & Paid')}</Badge>
            )}
          </div>
        </Card>
      )}

      {/* Step 4 */}
      {paymentDone && createdOrder && (
        <Card className="space-y-4">
          <div className="flex items-center gap-2 text-[#1B5E3F] font-bold">
            <Truck className="h-5 w-5" />
            <h2>{t('ধাপ ৪: COD ঝুঁকি দেখা ও কুরিয়ার বুকিং (ডেমো)', 'Step 4: Risk Check & Book Courier (Simulated)')}</h2>
          </div>
          <div className="rounded-xl bg-[#FAF8F4] p-3 text-sm space-y-1">
            <p className="font-semibold">
              {t(`ঝুঁকি স্কোর: ${createdOrder.risk.score}/100 (${createdOrder.risk.level})`, `Risk Score: ${createdOrder.risk.score}/100 (${createdOrder.risk.level})`)}
            </p>
            <p className="text-[#4A554E]">{t(createdOrder.risk.reasonBn, createdOrder.risk.reasonEn)}</p>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <Select
              value={courier}
              onChange={(e) => setCourier(e.target.value as CourierName)}
              className="max-w-xs"
              aria-label={t('কুরিয়ার বাছাই', 'Select courier')}
            >
              <option value="Pathao">Pathao Courier (Simulated)</option>
              <option value="Steadfast">Steadfast Courier (Simulated)</option>
              <option value="RedX">RedX Courier (Simulated)</option>
            </Select>
            {!shippedOrder ? (
              <Button variant="accent" onClick={handleStep4Ship}>
                {t('কুরিয়ার বুক ও কাস্টমারকে জানান', 'Book Courier & Notify Buyer')}
              </Button>
            ) : (
              <Badge tone="blue">
                {t(`কনসাইনমেন্ট: ${shippedOrder.consignmentId}`, `Consignment: ${shippedOrder.consignmentId}`)}
              </Badge>
            )}
          </div>
        </Card>
      )}

      {/* Step 5 */}
      {shippedOrder && liveOrder && (
        <Card className="space-y-4 border-2 border-[#1B5E3F] bg-[#F7FBF9]">
          <div className="flex items-center gap-2 text-[#1B5E3F] font-bold">
            <ShieldCheck className="h-5 w-5" />
            <h2>{t('ধাপ ৫: ডেলিভারি সম্পন্ন ও হ্যাশ-চেইন অডিট যাচাই', 'Step 5: Complete Delivery & Verify Audit Log')}</h2>
          </div>
          <p className="text-sm text-[#3F4842]">
            {t(
              `অর্ডার ${liveOrder.orderNumber} এখন ${liveOrder.status} অবস্থায় আছে এবং মোট অডিট এন্ট্রি সংখ্যা ${db.auditLog.length}টি।`,
              `Order ${liveOrder.orderNumber} is currently "${liveOrder.status}" with ${db.auditLog.length} hash-chained audit entries recorded.`
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            {!deliveredDone ? (
              <Button variant="primary" onClick={handleStep5Deliver}>
                <CheckCircle2 className="h-4 w-4" />
                <span>{t('ডেলিভারি সম্পন্ন মার্ক করুন', 'Mark Order Delivered')}</span>
              </Button>
            ) : (
              <Badge tone="green">{t('সম্পূর্ণ গোল্ডেন পাথ সফল!', 'Full Golden Path Complete!')}</Badge>
            )}
            <Link to="/audit">
              <Button variant="outline">{t('অডিট লগ দেখুন', 'Inspect Audit Log')}</Button>
            </Link>
            <Link to="/app">
              <Button variant="secondary">{t('ড্যাশবোর্ড আপডেট দেখুন', 'See Updated Dashboard')}</Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
};
