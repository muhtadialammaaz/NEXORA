import React from 'react';
import { BarChart3, Download } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { formatBDT, useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';

export const ReportsTab: React.FC = () => {
  const { t, toast } = useUI();
  const { db, exportCSV } = useStore();

  const validOrders = db.orders.filter((o) => o.status !== 'cancelled');
  const totalRevenue = validOrders.reduce((s, o) => s + o.subtotal, 0);
  const estProfit = validOrders.reduce((s, o) => {
    const prod = db.products.find((p) => p.id === o.items[0]?.productId);
    const cost = (prod?.cost ?? o.subtotal * 0.65) * (o.items[0]?.qty ?? 1);
    return s + (o.subtotal - cost);
  }, 0);
  const returnedCount = db.orders.filter((o) => o.status === 'returned').length;
  const returnRate = db.orders.length > 0 ? ((returnedCount / db.orders.length) * 100).toFixed(1) : '0';

  // District aggregation
  const districtTotals: Record<string, { count: number; total: number }> = {};
  for (const o of validOrders) {
    if (!districtTotals[o.district]) districtTotals[o.district] = { count: 0, total: 0 };
    districtTotals[o.district].count += 1;
    districtTotals[o.district].total += o.total;
  }
  const topDistricts = Object.entries(districtTotals)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 8);

  // Top products
  const prodTotals: Record<string, { name: string; qty: number; rev: number }> = {};
  for (const o of validOrders) {
    for (const item of o.items) {
      if (!prodTotals[item.productId]) {
        prodTotals[item.productId] = {
          name: t(item.productNameBn, item.productNameEn),
          qty: 0,
          rev: 0,
        };
      }
      prodTotals[item.productId].qty += item.qty;
      prodTotals[item.productId].rev += item.qty * item.unitPrice;
    }
  }
  const topProducts = Object.values(prodTotals).sort((a, b) => b.rev - a.rev).slice(0, 6);
  const maxDistRev = topDistricts[0]?.[1].total || 1;

  const handleExportOrders = () => {
    const csv = exportCSV('orders');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nexora-orders-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast('অর্ডার রিপোর্ট CSV ডাউনলোড হয়েছে', 'Orders CSV exported');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-lg text-[#1B5E3F]">
          <BarChart3 className="h-5 w-5" />
          <h2>{t('বিক্রয় ও লাভের রিপোর্ট', 'Sales & Profit Reports')}</h2>
        </div>
        <Button variant="primary" size="sm" onClick={handleExportOrders}>
          <Download className="h-4 w-4" />
          <span>{t('অর্ডার CSV ডাউনলোড', 'Export Orders CSV')}</span>
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-3.5">
          <p className="text-xs text-[#526057]">{t('মোট বিক্রি (ডেমো)', 'Gross Merchandise Sales')}</p>
          <p className="text-xl font-bold text-[#1B5E3F]">{formatBDT(totalRevenue)}</p>
        </Card>
        <Card className="p-3.5">
          <p className="text-xs text-[#526057]">{t('আনুমানিক লাভ', 'Estimated Gross Profit')}</p>
          <p className="text-xl font-bold text-[#1A241E]">{formatBDT(estProfit)}</p>
        </Card>
        <Card className="p-3.5">
          <p className="text-xs text-[#526057]">{t('রিটার্ন হার', 'Return Rate')}</p>
          <p className="text-xl font-bold text-[#9A3412]">{returnRate}%</p>
        </Card>
        <Card className="p-3.5">
          <p className="text-xs text-[#526057]">{t('মোট অর্ডার', 'Total Orders')}</p>
          <p className="text-xl font-bold">{db.orders.length}</p>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <h3 className="font-bold text-base">{t('জেলাভিত্তিক বিক্রি', 'District-wise Sales')}</h3>
          <div className="space-y-2.5">
            {topDistricts.map(([dist, stat]) => (
              <div key={dist} className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="font-medium">{dist} ({stat.count})</span>
                  <span className="font-bold">{formatBDT(stat.total)}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#EFECE4] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1B5E3F]"
                    style={{ width: `${Math.round((stat.total / maxDistRev) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-3">
          <h3 className="font-bold text-base">{t('সেরা বিক্রিত পণ্য', 'Top Performing Products')}</h3>
          <div className="space-y-2">
            {topProducts.map((p, idx) => (
              <div key={idx} className="flex items-center justify-between rounded-xl bg-[#FAF8F4] p-2.5 text-sm">
                <span className="font-medium truncate pr-2">
                  #{idx + 1} {p.name}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge tone="green">{p.qty} pcs</Badge>
                  <span className="font-bold">{formatBDT(p.rev)}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
