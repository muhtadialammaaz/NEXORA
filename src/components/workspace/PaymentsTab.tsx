import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, CreditCard } from 'lucide-react';
import { Badge, Button, Card, Input, Select } from '@/components/ui/primitives';
import { SimulatedBadge } from '@/components/shared/Badges';
import { formatBDT, useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import type { PaymentMethod } from '@/types/nexora';

export const PaymentsTab: React.FC = () => {
  const { t, toast } = useUI();
  const { db, verifyAndMatchPayment } = useStore();

  const pendingPrepaid = db.orders.filter(
    (o) => o.paymentStatus === 'pending' || o.paymentStatus === 'mismatch'
  );
  const [selectedOrderId, setSelectedOrderId] = useState<string>(pendingPrepaid[0]?.id ?? db.orders[0]?.id ?? '');
  const selectedOrder = db.orders.find((o) => o.id === selectedOrderId) ?? db.orders[0];

  const [method, setMethod] = useState<PaymentMethod>('bKash');
  const [trxId, setTrxId] = useState('BK942180');
  const [amount, setAmount] = useState<number>(selectedOrder?.total ?? 1320);

  const handleMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    const res = verifyAndMatchPayment(selectedOrder.id, trxId, amount, method);
    toast(
      res.messageBn,
      res.messageEn,
      res.status === 'matched' ? 'success' : 'warning'
    );
  };

  const codPendingOrders = db.orders.filter(
    (o) => o.paymentMethod === 'COD' && o.paymentStatus === 'cod_pending' && o.status !== 'cancelled'
  );
  const customersWithDue = db.customers.filter((c) => c.dueAmount > 0);

  return (
    <div className="space-y-5">
      {/* TrxID Matcher */}
      <Card className="border-2 border-[#C6DDD0] bg-[#FAFDFB] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-[#1B5E3F]">
            <CreditCard className="h-5 w-5" />
            <h2>{t('bKash / Nagad TrxID পেমেন্ট ম্যাচিং', 'bKash / Nagad TrxID Reconciliation')}</h2>
          </div>
          <SimulatedBadge label={t('ডেমো — আসল টাকা নয়', 'Simulated — No real money')} />
        </div>

        <form onSubmit={handleMatch} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Select
            value={selectedOrderId}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedOrderId(id);
              const ord = db.orders.find((o) => o.id === id);
              if (ord) setAmount(ord.total);
            }}
            aria-label={t('অর্ডার নির্বাচন', 'Select order')}
          >
            {db.orders.slice(0, 20).map((o) => (
              <option key={o.id} value={o.id}>
                {o.orderNumber} — {o.customerName} ({formatBDT(o.total)}) [{o.paymentStatus}]
              </option>
            ))}
          </Select>

          <Select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} aria-label="Payment method">
            <option value="bKash">bKash</option>
            <option value="Nagad">Nagad</option>
            <option value="Bank">Bank Transfer</option>
          </Select>

          <Input
            value={trxId}
            onChange={(e) => setTrxId(e.target.value)}
            placeholder="TrxID (e.g. BK942180)"
            aria-label="Transaction ID"
          />

          <Input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            placeholder="Amount ৳"
            aria-label="Amount received"
          />

          <Button type="submit" variant="accent">
            <CheckCircle2 className="h-4 w-4" />
            <span>{t('যাচাই ও ম্যাচ করুন', 'Match Payment')}</span>
          </Button>
        </form>
      </Card>

      {/* Two-Column: Recent Reconciliation Log & Due/COD Ledgers */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <h3 className="font-bold text-base text-[#1A241E]">
            {t('সাম্প্রতিক পেমেন্ট ম্যাচ ও অমিল সতর্কতা', 'Recent Payment Matches & Mismatch Alerts')}
          </h3>
          <div className="space-y-2 max-h-[360px] overflow-y-auto">
            {db.payments.slice(0, 12).map((p) => (
              <div key={p.id} className="rounded-xl border border-[#EFECE4] bg-[#FAF8F4] p-3 text-sm space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">
                    {p.orderNumber} • {p.method} ({p.trxId})
                  </span>
                  <Badge tone={p.status === 'matched' ? 'green' : p.status === 'duplicate' ? 'red' : 'amber'}>
                    {p.status}
                  </Badge>
                </div>
                <p className="text-xs text-[#4A554E]">{t(p.reasonBn, p.reasonEn)}</p>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-[#1A241E]">
                {t(`COD কালেকশন বাকি (${codPendingOrders.length})`, `COD Pending Collection (${codPendingOrders.length})`)}
              </h3>
              <Badge tone="orange">
                {formatBDT(codPendingOrders.reduce((s, o) => s + o.total, 0))}
              </Badge>
            </div>
            <div className="space-y-2 max-h-[160px] overflow-y-auto">
              {codPendingOrders.slice(0, 6).map((o) => (
                <div key={o.id} className="flex items-center justify-between text-xs sm:text-sm rounded-lg bg-[#FAF8F4] px-3 py-2">
                  <span>{o.orderNumber} • {o.customerName} ({o.district})</span>
                  <span className="font-bold">{formatBDT(o.total)}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-3">
            <div className="flex items-center gap-2 font-bold text-base text-[#92400E]">
              <AlertCircle className="h-5 w-5" />
              <h3>{t('ক্রেতার বকেয়া লেজার (Due Ledger)', 'Customer Due Ledger')}</h3>
            </div>
            <div className="space-y-2">
              {customersWithDue.slice(0, 6).map((c) => (
                <div key={c.id} className="flex items-center justify-between text-sm rounded-lg bg-[#FFFBEB] px-3 py-2">
                  <span>{c.name} ({c.district})</span>
                  <span className="font-bold text-[#92400E]">{formatBDT(c.dueAmount)}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
