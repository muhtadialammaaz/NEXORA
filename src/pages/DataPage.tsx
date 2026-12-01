import React from 'react';
import { Database, Download } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';

export const DataPage: React.FC = () => {
  const { t, toast } = useUI();
  const { db, exportJSON, exportCSV } = useStore();

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast(`${filename} ডাউনলোড হয়েছে`, `${filename} downloaded`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone="blue">{t('ডাটা মডেল ও এক্সপোর্ট (/data)', 'Data Model, ERD & Exports')}</Badge>
          <h1 className="mt-1 text-2xl font-bold text-[#1A241E]">
            {t('NEXORA ডাটা আর্কিটেকচার, ERD ও ডিকশনারি', 'NEXORA Data Model (ERD), Dictionary & Exports')}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => downloadFile(exportJSON(), 'nexora-full-db.json', 'application/json')}
          >
            <Download className="h-4 w-4" />
            <span>{t('সম্পূর্ণ JSON ডাউনলোড', 'Export Full JSON')}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => downloadFile(exportCSV('orders'), 'nexora-orders.csv', 'text/csv')}
          >
            <span>Orders CSV</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => downloadFile(exportCSV('products'), 'nexora-products.csv', 'text/csv')}
          >
            <span>Products CSV</span>
          </Button>
        </div>
      </div>

      {/* Responsive SVG ERD Diagram */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2 font-bold text-base text-[#1B5E3F]">
          <Database className="h-5 w-5" />
          <h2>{t('এনটিটি-রিলেশনশিপ ডায়াগ্রাম (ERD)', 'Entity-Relationship Diagram (ERD)')}</h2>
        </div>
        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 920 340"
            className="w-full min-w-[600px] h-auto rounded-xl bg-[#FAF8F4] border border-[#E2DDD3]"
            role="img"
            aria-label="NEXORA Entity Relationship Diagram"
          >
            {/* Entities */}
            {[
              { x: 30, y: 30, title: 'Customer (30)', fields: ['id (PK)', 'name, phone (PII)', 'district, area', 'consentMarketing'] },
              { x: 260, y: 30, title: 'Conversation (40)', fields: ['id (PK)', 'customerId (FK)', 'channel, language', 'parsedDraft (JSON)'] },
              { x: 500, y: 30, title: 'Order (60)', fields: ['id (PK)', 'customerId (FK)', 'status, total', 'riskScore, trxId'] },
              { x: 720, y: 30, title: 'Shipment', fields: ['id (PK)', 'orderId (FK)', 'courier, consignmentId', 'codCollected'] },
              { x: 30, y: 200, title: 'Product (25)', fields: ['id (PK)', 'nameBn, nameEn', 'price, wholesale', 'variants[]'] },
              { x: 260, y: 200, title: 'StockMovement', fields: ['id (PK)', 'productId, variantId', 'delta, type', 'orderId (FK)'] },
              { x: 500, y: 200, title: 'PaymentRecord', fields: ['id (PK)', 'orderId (FK)', 'method, trxId', 'status (match/dup)'] },
              { x: 720, y: 200, title: 'AuditEntry', fields: ['seq, id (PK)', 'actor, role, agent', 'action, entity', 'prevHash -> hash'] },
            ].map((box) => (
              <g key={box.title}>
                <rect x={box.x} y={box.y} width="175" height="112" rx="12" fill="#FFFFFF" stroke="#1B5E3F" strokeWidth="2" />
                <rect x={box.x} y={box.y} width="175" height="28" rx="10" fill="#1B5E3F" />
                <text x={box.x + 10} y={box.y + 19} fill="#FFFFFF" fontSize="12" fontWeight="bold">
                  {box.title}
                </text>
                {box.fields.map((f, i) => (
                  <text key={f} x={box.x + 10} y={box.y + 48 + i * 17} fill="#2D3831" fontSize="11">
                    {f}
                  </text>
                ))}
              </g>
            ))}
            {/* Relationship lines */}
            <line x1="205" y1="80" x2="260" y2="80" stroke="#E86A24" strokeWidth="2" />
            <line x1="435" y1="80" x2="500" y2="80" stroke="#E86A24" strokeWidth="2" />
            <line x1="675" y1="80" x2="720" y2="80" stroke="#E86A24" strokeWidth="2" />
            <line x1="205" y1="255" x2="260" y2="255" stroke="#1B5E3F" strokeWidth="2" />
            <line x1="585" y1="142" x2="585" y2="200" stroke="#E86A24" strokeWidth="2" />
            <line x1="500" y1="255" x2="435" y2="255" stroke="#1B5E3F" strokeWidth="1.5" strokeDasharray="4" />
          </svg>
        </div>
      </Card>

      {/* Data Dictionary & Retention */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="font-bold text-base text-[#1B5E3F]">{t('ডাটা ডিকশনারি (সক্রিয় সংখ্যা)', 'Live Dataset Counts')}</h2>
          <div className="space-y-1.5 text-sm">
            {[
              ['Products', `${db.products.length} SKUs (Kurti, Saree, Panjabi, Skincare, Pickles, Handmade)`],
              ['Customers', `${db.customers.length} Bangladeshi buyers across 12 districts`],
              ['Orders', `${db.orders.length} orders across all 8 lifecycle statuses`],
              ['Conversations', `${db.conversations.length} Bangla/English/Banglish threads`],
              ['Resellers', `${db.resellers.length} resellers (5%/8%/12% commission tiers)`],
              ['Live Sessions', `${db.liveSessions.length} live sessions with FIFO comment queues`],
              ['Audit Log', `${db.auditLog.length} hash-chained immutable entries`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-2 rounded-lg bg-[#FAF8F4] px-3 py-2">
                <strong>{k}</strong>
                <span className="text-right text-[#4A554E]">{v}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-bold text-base text-[#1B5E3F]">
            {t('ডাটা ফ্লো ও রিটেনশন নীতিমালা', 'Data Flow & Retention Policy')}
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-sm text-[#2D3831]">
            <li>
              {t(
                'ইন-ব্রাউজার পার্সিসটেন্স (ডেমো): বর্তমানে সব ডাটা ব্রাউজারের localStorage-এ সংরক্ষিত থাকে — কোনো বাহ্যিক সার্ভারে ক্রেতার তথ্য পাঠানো হয় না।',
                'Demo Storage: All data is persisted locally in your browser (localStorage); no external servers receive customer PII.'
              )}
            </li>
            <li>
              {t(
                'ডাটা রিটেনশন: অপ্রয়োজনীয় চ্যাট সারাংশ ৯০ দিন পর আর্কাইভ, আর্থিক অর্ডার লেজার ৭ বছর, আর ক্রেতা চাইলে ১ ক্লিকে PII অ্যানোনিমাইজ করা যায়।',
                'Retention: Raw chat threads archived after 90 days; financial ledgers retained per tax norms; customer PII erasable on request.'
              )}
            </li>
            <li>
              {t(
                'বাংলাদেশ হোস্টিং পরিকল্পনা: প্রোডাকশনে AWS ap-southeast-1 বা লোকাল বিডি টিয়ার-৩ ডেটা সেন্টারে এনক্রিপ্টেড Postgres (RLS) চালানো যাবে।',
                'BD Residency Plan: Production deployment supports Bangladesh-resident or regional Tier-3 encrypted Postgres with Row-Level Security.'
              )}
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
};
