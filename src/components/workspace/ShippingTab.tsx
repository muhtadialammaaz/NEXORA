import React, { useState } from 'react';
import { CheckCircle2, ShieldAlert, Truck } from 'lucide-react';
import { Badge, Button, Card, Select } from '@/components/ui/primitives';
import { SimulatedBadge } from '@/components/shared/Badges';
import { formatBDT, maskAddress, maskPhone, useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import type { CourierName } from '@/types/nexora';

export const ShippingTab: React.FC = () => {
  const { t, toast, persona } = useUI();
  const { db, bookSimulatedCourier, markOrderDelivered } = useStore();
  const [courierChoice, setCourierChoice] = useState<Record<string, CourierName>>({});
  const canViewPII = persona === 'seller';

  const readyToShip = db.orders.filter((o) => o.status === 'confirmed' || o.status === 'packed');
  const activeShipments = db.shipments.slice(0, 12);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-lg text-[#1B5E3F]">
          <Truck className="h-5 w-5" />
          <h2>{t('কুরিয়ার সমন্বয় ও COD ভুয়া-অর্ডার ঝুঁকি', 'Shipping Coordination & Fair COD Risk')}</h2>
        </div>
        <SimulatedBadge label={t('Pathao / Steadfast / RedX (ডেমো)', 'Pathao / Steadfast / RedX (Simulated)')} />
      </div>

      {/* Fairness & Transparency Notice */}
      <Card className="bg-[#EEF5F0] border-[#C6DDD0] text-sm text-[#1B5E3F]">
        <p className="font-semibold">
          {t(
            'স্বচ্ছ ও ন্যায্য COD ঝুঁকি নিয়ম: ঝুঁকি স্কোর শুধু ঠিকানা, ফোন ফরম্যাট ও পূর্বের বাতিল ইতিহাসের ওপর নির্ভর করে — ধর্ম, লিঙ্গ বা গোষ্ঠী কখনোই ব্যবহৃত হয় না। এআই কখনোই অর্ডার অটো-ব্লক করে না; শুধু পরামর্শ দেয়।',
            'Fair COD Risk Policy: Risk uses only address completeness, phone format, payment method & prior cancellations — never religion, gender, or ethnicity. AI suggests only and never auto-blocks.'
          )}
        </p>
      </Card>

      {/* Ready to Ship Queue */}
      <div className="space-y-3">
        <h3 className="font-bold text-base text-[#1A241E]">
          {t(`কুরিয়ার বুকিংয়ের জন্য প্রস্তুত (${readyToShip.length})`, `Ready to Book Courier (${readyToShip.length})`)}
        </h3>
        <div className="grid gap-3 md:grid-cols-2">
          {readyToShip.slice(0, 8).map((ord) => {
            const chosen = courierChoice[ord.id] ?? (ord.district === 'Dhaka' ? 'Pathao' : 'Steadfast');
            const riskTone = ord.risk.level === 'high' ? 'red' : ord.risk.level === 'medium' ? 'amber' : 'green';
            return (
              <Card key={ord.id} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#1A241E]">
                      {ord.orderNumber} — {ord.customerName}
                    </p>
                    <p className="text-xs text-[#526057]">
                      {maskAddress(ord.address, canViewPII)} • {maskPhone(ord.customerPhone, canViewPII)}
                    </p>
                  </div>
                  <Badge tone={riskTone}>
                    <ShieldAlert className="h-3 w-3" />
                    <span>
                      {t(`ঝুঁকি ${ord.risk.score}/100 (${ord.risk.level})`, `Risk ${ord.risk.score}/100 (${ord.risk.level})`)}
                    </span>
                  </Badge>
                </div>

                {/* Plain-language Risk Explanation */}
                <div className="rounded-xl bg-[#FAF8F4] p-2.5 text-xs space-y-1">
                  <p className="font-semibold text-[#1A241E]">{t(ord.risk.reasonBn, ord.risk.reasonEn)}</p>
                  <p className="text-[#4A554E]">{t(ord.risk.suggestedActionBn, ord.risk.suggestedActionEn)}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span>
                    {t('ডেলিভারি চার্জ:', 'Delivery:')} <strong>{formatBDT(ord.deliveryCharge)}</strong> •{' '}
                    {t('মোট:', 'Total:')} <strong>{formatBDT(ord.total)}</strong> ({ord.paymentMethod})
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Select
                    value={chosen}
                    onChange={(e) => setCourierChoice({ ...courierChoice, [ord.id]: e.target.value as CourierName })}
                    className="flex-1 min-w-[140px]"
                    aria-label={`Select courier for ${ord.orderNumber}`}
                  >
                    <option value="Pathao">Pathao (Simulated)</option>
                    <option value="Steadfast">Steadfast (Simulated)</option>
                    <option value="RedX">RedX (Simulated)</option>
                  </Select>
                  <Button
                    variant="accent"
                    onClick={() => {
                      const res = bookSimulatedCourier(ord.id, chosen);
                      if (res) {
                        toast(
                          `${chosen} বুকড: ${res.consignmentId} (কাস্টমারকে জানানো হয়েছে)`,
                          `${chosen} booked: ${res.consignmentId} (Buyer notified)`
                        );
                      }
                    }}
                  >
                    {t('কুরিয়ার বুক করুন', 'Book Courier')}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Active Consignment Timelines */}
      <Card className="space-y-3">
        <h3 className="font-bold text-base text-[#1A241E]">
          {t('কনসাইনমেন্ট ট্র্যাকিং ও টাইমলাইন (ডেমো)', 'Consignment Tracking & Timeline (Simulated)')}
        </h3>
        <div className="grid gap-3 md:grid-cols-2">
          {activeShipments.map((s) => (
            <div key={s.id} className="rounded-xl border border-[#EFECE4] bg-[#FAF8F4] p-3 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-bold">
                  {s.orderNumber} • {s.courier} ({s.consignmentId})
                </span>
                <Badge tone={s.status === 'delivered' ? 'green' : s.status === 'returned' ? 'red' : 'blue'}>
                  {s.status}
                </Badge>
              </div>
              <div className="space-y-1 text-xs text-[#4A554E]">
                {s.timeline.map((step, i) => (
                  <p key={i}>• {t(step.labelBn, step.labelEn)}</p>
                ))}
              </div>
              {s.status !== 'delivered' && s.status !== 'returned' && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    markOrderDelivered(s.orderId);
                    toast(`${s.orderNumber} ডেলিভার্ড মার্ক হয়েছে`, `${s.orderNumber} marked Delivered`);
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{t('ডেলিভারি সম্পন্ন মার্ক করুন', 'Mark Delivered')}</span>
                </Button>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
