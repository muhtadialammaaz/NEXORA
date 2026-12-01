import React, { useState } from 'react';
import { Download, ShieldCheck, Trash2, Users } from 'lucide-react';
import { Badge, Button, Card, Input, Switch } from '@/components/ui/primitives';
import { formatBDT, maskAddress, maskPhone, useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';

export const CustomersTab: React.FC = () => {
  const { t, toast, persona } = useUI();
  const { db, toggleCustomerConsent, anonymizeCustomer, exportCSV } = useStore();
  const [search, setSearch] = useState('');
  const canViewPII = persona === 'seller';

  const filtered = db.customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.district.toLowerCase().includes(search.toLowerCase())
  );

  const handleDownloadCSV = () => {
    const csv = exportCSV('customers');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nexora-customers.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast('ক্রেতা তালিকা CSV ডাউনলোড হয়েছে', 'Customers CSV exported');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-lg text-[#1B5E3F]">
          <Users className="h-5 w-5" />
          <h2>{t(`ক্রেতা CRM (${db.customers.length} জন)`, `Customer CRM (${db.customers.length})`)}</h2>
        </div>
        <Button variant="outline" size="sm" onClick={handleDownloadCSV}>
          <Download className="h-4 w-4" />
          <span>{t('CSV এক্সপোর্ট', 'Export CSV')}</span>
        </Button>
      </div>

      {!canViewPII && (
        <Card className="bg-[#FFFBEB] border-[#FDE68A] text-sm text-[#92400E] flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 shrink-0" />
          <span>
            {t(
              `বর্তমান রোল "${persona}" — গোপনীয়তা রক্ষায় ক্রেতার ফোন নম্বর ও পূর্ণ ঠিকানা মাস্ক করা হয়েছে।`,
              `Current persona "${persona}" — phone numbers and street addresses are masked by default for privacy.`
            )}
          </span>
        </Card>
      )}

      <Input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={t('নাম বা জেলা দিয়ে খুঁজুন...', 'Search by name or district...')}
        className="max-w-sm"
        aria-label="Search customers"
      />

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c) => (
          <Card key={c.id} className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-bold text-[#1A241E]">{c.name}</h3>
                <p className="text-xs text-[#526057]">
                  {maskPhone(c.phone, canViewPII)} • {c.district}
                </p>
              </div>
              <div className="flex flex-wrap gap-1">
                {c.tags.map((tag) => (
                  <Badge key={tag} tone={tag === 'VIP' ? 'green' : tag === 'Risky' ? 'red' : 'gray'}>
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            <p className="text-xs text-[#4A554E]">{maskAddress(c.area, canViewPII)}</p>

            <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#FAF8F4] p-2 text-center text-xs">
              <div>
                <p className="text-[#526057]">{t('অর্ডার', 'Orders')}</p>
                <p className="font-bold">{c.totalOrders}</p>
              </div>
              <div>
                <p className="text-[#526057]">{t('মোট কেনা', 'Spent')}</p>
                <p className="font-bold text-[#1B5E3F]">{formatBDT(c.totalSpent)}</p>
              </div>
              <div>
                <p className="text-[#526057]">{t('বকেয়া', 'Due')}</p>
                <p className="font-bold text-[#9A3412]">{formatBDT(c.dueAmount)}</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 text-xs">
              <div className="flex items-center gap-2">
                <Switch
                  checked={c.consentMarketing}
                  onCheckedChange={() => toggleCustomerConsent(c.id)}
                  ariaLabel={`Toggle marketing consent for ${c.name}`}
                />
                <span>{t('মেসেজ সম্মতি', 'Opt-in')}</span>
              </div>
              <button
                type="button"
                disabled={c.anonymized}
                onClick={() => {
                  anonymizeCustomer(c.id, persona);
                  toast(`${c.name} PII অ্যানোনিমাইজ করা হয়েছে`, `${c.name} PII anonymized`);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#991B1B] hover:underline disabled:opacity-40 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{c.anonymized ? t('মুছে ফেলা', 'Erased') : t('ডাটা ডিলিট', 'Erase PII')}</span>
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
