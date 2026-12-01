import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Package, Plus, Sparkles } from 'lucide-react';
import { Badge, Button, Card, Input, Select } from '@/components/ui/primitives';
import { AIDraftBadge } from '@/components/shared/Badges';
import { computeRestockForecast } from '@/lib/aiEngine';
import { formatBDT, useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';

export const InventoryTab: React.FC = () => {
  const { t, toast } = useUI();
  const { db, adjustVariantStock, addProduct } = useStore();
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newNameBn, setNewNameBn] = useState('');
  const [newNameEn, setNewNameEn] = useState('');
  const [newPrice, setNewPrice] = useState(950);
  const [newStock, setNewStock] = useState(20);
  const [newCat, setNewCat] = useState<'kurti' | 'saree' | 'panjabi' | 'skincare' | 'pickles' | 'handmade'>('kurti');

  const forecast = computeRestockForecast(db.products);
  const filtered = db.products.filter(
    (p) =>
      p.nameEn.toLowerCase().includes(search.toLowerCase()) ||
      p.nameBn.includes(search) ||
      p.category.includes(search.toLowerCase())
  );

  const handleApproveRestock = (productId: string, qty: number) => {
    const prod = db.products.find((p) => p.id === productId);
    if (!prod || !prod.variants[0]) return;
    adjustVariantStock(
      prod.id,
      prod.variants[0].id,
      qty,
      `স্মার্ট রিস্টক অনুমোদন (+${qty})`,
      `Smart Restock approved (+${qty})`
    );
    toast(
      `${prod.nameBn}-এ +${qty} স্টক যোগ হয়েছে!`,
      `Added +${qty} stock to ${prod.nameEn}!`
    );
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNameEn.trim()) return;
    const id = `prod-${Date.now().toString().slice(-4)}`;
    addProduct({
      id,
      nameBn: newNameBn.trim() || newNameEn.trim(),
      nameEn: newNameEn.trim(),
      category: newCat,
      price: newPrice,
      wholesalePrice: Math.round(newPrice * 0.78),
      cost: Math.round(newPrice * 0.65),
      reorderPoint: 6,
      dailyVelocity: 1.5,
      seasonalTags: ['Eid'],
      descriptionBn: 'নতুন যোগ করা পণ্য',
      descriptionEn: 'Newly added seller catalog product',
      imageBg: 'bg-emerald-50',
      emoji: '🛍️',
      active: true,
      variants: [
        { id: `${id}-std`, size: 'Standard', color: 'Default', sku: `NX-${id}`, stock: newStock, reserved: 0 },
      ],
    });
    setNewNameBn('');
    setNewNameEn('');
    setShowAdd(false);
    toast('নতুন পণ্য ক্যাটালগে যোগ হয়েছে!', 'New product added to catalog!');
  };

  return (
    <div className="space-y-5">
      {/* Smart Restock Forecast (Differentiator 2) */}
      <Card className="border-2 border-[#FDE68A] bg-[#FFFDF5] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-[#92400E]">
            <Sparkles className="h-5 w-5" />
            <h2>{t('স্মার্ট রিস্টক ফোরকাস্ট (অনুমান — সেলার অনুমোদন সাপেক্ষ)', 'Smart Restock Forecast (Estimate — Seller Approves)')}</h2>
          </div>
          <AIDraftBadge />
        </div>
        <p className="text-sm text-[#4A554E]">
          {t(
            'দৈনিক বিক্রির গতি + বাংলাদেশের মৌসুমি উৎসব (শীত, বিয়ে, ঈদ) অনুযায়ী হিসাব করা আনুমানিক রিস্টক পরামর্শ।',
            'Calculated from sales velocity + Bangladeshi seasonal events (Winter, Wedding, Eid). Clearly labeled as an estimate.'
          )}
        </p>

        <div className="grid gap-3 md:grid-cols-2">
          {forecast
            .filter((f) => f.urgency !== 'healthy')
            .slice(0, 4)
            .map((rec) => (
              <div key={rec.productId} className="rounded-xl border border-[#E2DDD3] bg-white p-3 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm text-[#1A241E]">{t(rec.productNameBn, rec.productNameEn)}</p>
                    <p className="text-xs text-[#526057]">
                      {t(
                        `উপলব্ধ: ${rec.availableStock} • দৈনিক বিক্রি ~${rec.dailyVelocity} • ${rec.daysUntilStockout} দিনে শেষ হবে`,
                        `Available: ${rec.availableStock} • ~${rec.dailyVelocity}/day • Out in ~${rec.daysUntilStockout}d`
                      )}
                    </p>
                  </div>
                  <Badge tone={rec.urgency === 'critical' ? 'red' : 'amber'}>
                    <AlertTriangle className="h-3 w-3" />
                    <span>{rec.urgency === 'critical' ? t('জরুরি', 'Critical') : t('শীঘ্রই', 'Soon')}</span>
                  </Badge>
                </div>
                <p className="text-xs text-[#4A554E]">{t(rec.reasonBn, rec.reasonEn)}</p>
                <Button
                  variant="accent"
                  size="sm"
                  onClick={() => handleApproveRestock(rec.productId, rec.suggestedReorderQty)}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{t(`রিস্টক অনুমোদন (+${rec.suggestedReorderQty} পিস)`, `Approve Restock (+${rec.suggestedReorderQty})`)}</span>
                </Button>
              </div>
            ))}
        </div>
      </Card>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('পণ্য খুঁজুন (কুর্তি, শাড়ি, আচার...)', 'Search 25+ products...')}
          className="max-w-sm"
          aria-label={t('পণ্য অনুসন্ধান', 'Search products')}
        />
        <Button variant="primary" onClick={() => setShowAdd((v) => !v)}>
          <Plus className="h-4 w-4" />
          <span>{t('নতুন পণ্য যোগ', 'Add Product')}</span>
        </Button>
      </div>

      {showAdd && (
        <Card>
          <form onSubmit={handleCreateProduct} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Input
              value={newNameBn}
              onChange={(e) => setNewNameBn(e.target.value)}
              placeholder={t('বাংলা নাম', 'Bangla Name')}
              aria-label="Bangla Name"
            />
            <Input
              value={newNameEn}
              onChange={(e) => setNewNameEn(e.target.value)}
              placeholder={t('ইংরেজি নাম *', 'English Name *')}
              required
              aria-label="English Name"
            />
            <Select value={newCat} onChange={(e) => setNewCat(e.target.value as typeof newCat)} aria-label="Category">
              <option value="kurti">Kurti</option>
              <option value="saree">Saree</option>
              <option value="panjabi">Panjabi</option>
              <option value="skincare">Skincare</option>
              <option value="pickles">Pickles</option>
              <option value="handmade">Handmade</option>
            </Select>
            <Input
              type="number"
              value={newPrice}
              onChange={(e) => setNewPrice(Number(e.target.value))}
              placeholder="Price ৳"
              aria-label="Price"
            />
            <div className="flex gap-2">
              <Input
                type="number"
                value={newStock}
                onChange={(e) => setNewStock(Number(e.target.value))}
                placeholder="Stock"
                aria-label="Stock"
              />
              <Button type="submit" variant="accent">{t('সেভ', 'Save')}</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Product Cards (Mobile-friendly, zero horizontal overflow) */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((prod) => {
          const totalStock = prod.variants.reduce((s, v) => s + v.stock, 0);
          const totalReserved = prod.variants.reduce((s, v) => s + v.reserved, 0);
          const available = Math.max(0, totalStock - totalReserved);
          return (
            <Card key={prod.id} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${prod.imageBg}`}>
                    {prod.emoji}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm text-[#1A241E] truncate">{t(prod.nameBn, prod.nameEn)}</h3>
                    <p className="text-xs text-[#526057]">
                      {formatBDT(prod.price)} • {t('পাইকারি', 'Wholesale')} {formatBDT(prod.wholesalePrice)}
                    </p>
                  </div>
                </div>
                <Badge tone={available <= prod.reorderPoint ? 'red' : 'green'}>
                  {t(`মুক্ত ${available}`, `Avail ${available}`)}
                </Badge>
              </div>

              <div className="space-y-1.5">
                {prod.variants.map((v) => {
                  const vAvail = Math.max(0, v.stock - v.reserved);
                  return (
                    <div
                      key={v.id}
                      className="flex items-center justify-between rounded-xl bg-[#FAF8F4] px-2.5 py-1.5 text-xs"
                    >
                      <span className="font-medium">
                        {v.color} / {v.size}
                      </span>
                      <div className="flex items-center gap-2">
                        <span>
                          {t(`স্টক:${v.stock} (রিজার্ভ:${v.reserved})`, `Stk:${v.stock} (Res:${v.reserved})`)}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustVariantStock(prod.id, v.id, 5, 'ম্যানুয়াল +৫ স্টক', 'Manual +5 stock')}
                          className="min-h-[32px] rounded-lg border border-[#C6DDD0] bg-white px-2 font-bold text-[#1B5E3F] hover:bg-[#EEF5F0] cursor-pointer"
                          aria-label={`Add 5 stock to ${v.sku}`}
                        >
                          +5
                        </button>
                        {vAvail === 0 && <Badge tone="red">0</Badge>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Stock Movement History */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2 font-bold text-[#1B5E3F]">
          <Package className="h-5 w-5" />
          <h3>{t('সাম্প্রতিক স্টক পরিবর্তন ইতিহাস', 'Recent Stock Movement History')}</h3>
        </div>
        <div className="space-y-2 max-h-[240px] overflow-y-auto">
          {db.stockMovements.slice(0, 10).map((m) => (
            <div key={m.id} className="flex items-center justify-between rounded-xl bg-[#FAF8F4] p-2.5 text-xs sm:text-sm">
              <span>{t(m.reasonBn, m.reasonEn)}</span>
              <Badge tone={m.delta >= 0 ? 'green' : 'amber'}>
                {m.delta >= 0 ? `+${m.delta}` : m.delta}
              </Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
