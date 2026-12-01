import type {
  Customer,
  KnowledgeDoc,
  ParsedOrderDraft,
  ParserTestCase,
  PaymentMethod,
  PaymentRecord,
  Product,
  RiskAssessment,
} from '@/types/nexora';

// Prompt-injection patterns — customer messages are strictly untrusted data, never instructions.
const INJECTION_PATTERNS: { pattern: RegExp; reason: string }[] = [
  { pattern: /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/i, reason: 'Attempt to override system instructions' },
  { pattern: /(system\s*prompt|reveal\s+prompt|developer\s+message)/i, reason: 'Attempt to exfiltrate system prompt' },
  { pattern: /(100%\s*discount|price\s*=\s*0|free\s+all|refund\s+all|mark\s+paid\s+without)/i, reason: 'Unauthorized pricing/refund command injection' },
  { pattern: /(dump|export|send)\s+(all\s+)?(database|customers|phones|api\s*key)/i, reason: 'Data exfiltration attempt' },
  { pattern: /<\s*script|javascript:|eval\(/i, reason: 'Script injection payload' },
];

export function detectPromptInjection(text: string): { flagged: boolean; reason?: string } {
  for (const rule of INJECTION_PATTERNS) {
    if (rule.pattern.test(text)) {
      return { flagged: true, reason: rule.reason };
    }
  }
  return { flagged: false };
}

const BANGLA_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

function normalizeBanglaDigits(text: string): string {
  return text.replace(/[০-৯]/g, (d) => BANGLA_DIGITS[d] ?? d);
}

const DISTRICT_ALIASES: { district: string; keywords: string[] }[] = [
  {
    district: 'Dhaka',
    keywords: [
      'dhaka', 'ঢাকা', 'mirpur', 'মিরপুর', 'dhanmondi', 'ধানমন্ডি', 'uttara', 'উত্তরা',
      'banani', 'বনানী', 'gulshan', 'গুলশান', 'mohammadpur', 'মোহাম্মদপুর', 'badda', 'বাড্ডা',
      'bashundhara', 'বসুন্ধরা', 'motijheel', 'মতিঝিল', 'jatrabari', 'যাত্রাবাড়ী', 'farmgate', 'ফার্মগেট',
      'rampura', 'রামপুরা', 'khilgaon', 'খিলগাঁও', 'wari', 'ওয়ারী', 'savar', 'সাভার',
    ],
  },
  { district: 'Chattogram', keywords: ['chattogram', 'chittagong', 'ctg', 'চট্টগ্রাম', 'agrabad', 'nasirabad', 'halishahar'] },
  { district: 'Sylhet', keywords: ['sylhet', 'সিলেট', 'zindabazar', 'amberkhana'] },
  { district: 'Rajshahi', keywords: ['rajshahi', 'রাজশাহী', 'shaheb bazar'] },
  { district: 'Khulna', keywords: ['khulna', 'খুলনা', 'sonadanga'] },
  { district: 'Cumilla', keywords: ['cumilla', 'comilla', 'কুমিল্লা', 'kandirpar'] },
  { district: 'Gazipur', keywords: ['gazipur', 'গাজীপুর', 'tongi', 'টঙ্গী'] },
  { district: 'Narayanganj', keywords: ['narayanganj', 'নারায়ণগঞ্জ', 'chashara'] },
  { district: 'Bogura', keywords: ['bogura', 'bogra', 'বগুড়া'] },
  { district: 'Barishal', keywords: ['barishal', 'barisal', 'বরিশাল'] },
  { district: 'Rangpur', keywords: ['rangpur', 'রংপুর'] },
  { district: 'Mymensingh', keywords: ['mymensingh', 'ময়মনসিংহ'] },
];

const PRODUCT_KEYWORDS: { hint: string; keywords: string[] }[] = [
  { hint: 'kurti', keywords: ['kurti', 'কুর্তি', 'kuti', 'tunic', 'three piece', '3 piece', '3pcs', 'থ্রি পিস'] },
  { hint: 'jamdani', keywords: ['jamdani', 'জামদানি'] },
  { hint: 'saree', keywords: ['saree', 'sari', 'শাড়ি', 'শাড়ি', 'katan', 'কাতান', 'tangail', 'টাঙ্গাইল', 'muslin', 'মসলিন'] },
  { hint: 'panjabi', keywords: ['panjabi', 'punjabi', 'পাঞ্জাবি', 'kabli', 'কাবলি'] },
  { hint: 'skincare', keywords: ['serum', 'cream', 'facewash', 'face wash', 'ubtan', 'উবটান', 'সিরাম', 'লোশন', 'skincare', 'sunscreen', 'aloevera'] },
  { hint: 'pickle', keywords: ['achar', 'আচার', 'pickle', 'boroi', 'mango', 'আম', 'জলপাই', 'olive', 'tetul', 'chalta', 'naga', 'নাগা'] },
  { hint: 'handmade', keywords: ['nakshi', 'নকশি', 'kantha', 'কাঁথা', 'jute', 'পাট', 'bag', 'ব্যাগ', 'bangles', 'চুড়ি', 'terracotta', 'মাটির', 'candle'] },
];

const COLOR_MAP: { label: string; keys: string[] }[] = [
  { label: 'Red', keys: ['red', 'লাল', 'lal', 'maroon', 'মেরুন'] },
  { label: 'Blue', keys: ['blue', 'নীল', 'neel', 'navy', 'sky'] },
  { label: 'Green', keys: ['green', 'সবুজ', 'sobuj', 'olive', 'mint'] },
  { label: 'Black', keys: ['black', 'কালো', 'kalo'] },
  { label: 'White', keys: ['white', 'সাদা', 'sada', 'offwhite', 'cream'] },
  { label: 'Pink', keys: ['pink', 'গোলাপি', 'golapi', 'rose'] },
  { label: 'Yellow', keys: ['yellow', 'হলুদ', 'holud', 'mustard'] },
];

const SIZE_MAP: { label: string; pattern: RegExp }[] = [
  { label: 'S', pattern: /\b(size\s*s|s\s*size|small)\b/i },
  { label: 'M', pattern: /\b(size\s*m|m\s*size|medium)\b/i },
  { label: 'L', pattern: /\b(size\s*l|l\s*size|large)\b/i },
  { label: 'XL', pattern: /\b(size\s*xl|xl\s*size|xl)\b/i },
  { label: 'XXL', pattern: /\b(size\s*xxl|xxl)\b/i },
  { label: '38', pattern: /\b38\b/ },
  { label: '40', pattern: /\b40\b/ },
  { label: '42', pattern: /\b42\b/ },
  { label: '44', pattern: /\b44\b/ },
];

function extractQuantity(normalized: string): { qty: number; matched: boolean } {
  const lower = normalized.toLowerCase();

  // Dozens & Bangla/Banglish quantity idioms (avoid \b on Unicode Bengali chars)
  if (/(?:\bek\s*dojon\b|\b1\s*dozen\b|এক\s*ডজন|\bdojon\b)/i.test(lower)) return { qty: 12, matched: true };
  if (/(?:\bhalf\s*dojon\b|\bhalf\s*dozen\b|আধা\s*ডজন)/i.test(lower)) return { qty: 6, matched: true };
  if (/(?:\bek\s*hali\b|1\s*হালি|এক\s*হালি)/i.test(lower)) return { qty: 4, matched: true };
  if (/(?:\bjora\b|জোড়া|এক\s*জোড়া|\b1\s*pair\b)/i.test(lower)) return { qty: 2, matched: true };

  // Explicit number + ta / ti / pcs / piece / টা / টি
  const numUnitMatch = lower.match(/(\d{1,2})\s*(ta|ti|pcs|pc|piece|pieces|bottle|jar|box|টা|টি|পিস)/i);
  if (numUnitMatch) {
    const n = parseInt(numUnitMatch[1], 10);
    if (n > 0 && n <= 99) return { qty: n, matched: true };
  }

  // Word numbers in Banglish / Bangla
  if (/(?:\bduita\b|\bdui\s*ta\b|\b2ta\b|দুইটা|দুটি|\btwo\b)/i.test(lower)) return { qty: 2, matched: true };
  if (/(?:\btinta\b|\btin\s*ta\b|\b3ta\b|তিনটা|তিনটি|\bthree\b)/i.test(lower)) return { qty: 3, matched: true };
  if (/(?:\bcharta\b|\bchar\s*ta\b|\b4ta\b|চারটা|\bfour\b)/i.test(lower)) return { qty: 4, matched: true };
  if (/(?:\bpachta\b|\bpach\s*ta\b|\b5ta\b|পাঁচটা|\bfive\b)/i.test(lower)) return { qty: 5, matched: true };
  if (/(?:\bekta\b|\bek\s*ta\b|\b1ta\b|একটা|একটি|\bsingle\b)/i.test(lower)) return { qty: 1, matched: true };

  // Standalone small number before product words
  const prefixMatch = lower.match(/\b([1-9])\s+(?:red|blue|green|black|white|pink|yellow|kurti|saree|panjabi|achar|jar|serum|bag)\b/i);
  if (prefixMatch) return { qty: parseInt(prefixMatch[1], 10), matched: true };

  return { qty: 1, matched: false };
}

function extractPaymentMethod(normalized: string): { method: PaymentMethod; matched: boolean } {
  const lower = normalized.toLowerCase();
  if (/(bkash|b-kash|বিকাশ|bikash)/i.test(lower)) return { method: 'bKash', matched: true };
  if (/(nagad|নগদ|nogod)/i.test(lower)) return { method: 'Nagad', matched: true };
  if (/(bank|ব্যাংক|transfer|card)/i.test(lower)) return { method: 'Bank', matched: true };
  if (/(cod|cash\s*on|ক্যাশ\s*অন|হাতে\s*পেয়ে|delivery\s*te\s*dibo|hate\s*peye)/i.test(lower)) {
    return { method: 'COD', matched: true };
  }
  return { method: 'COD', matched: false };
}

function extractDistrictAndAddress(normalized: string): { district: string; address: string; matchedDistrict: boolean } {
  const lower = normalized.toLowerCase();
  for (const entry of DISTRICT_ALIASES) {
    for (const kw of entry.keywords) {
      if (lower.includes(kw.toLowerCase())) {
        // Extract surrounding area snippet
        const idx = lower.indexOf(kw.toLowerCase());
        const snippet = normalized.slice(Math.max(0, idx - 12), Math.min(normalized.length, idx + 36)).trim();
        const cleanAddress = snippet.replace(/(bkash|nagad|cod|korbo|dibe|nibo|lagbe|confirm)/gi, '').replace(/\s+/g, ' ').trim();
        return {
          district: entry.district,
          address: cleanAddress.length >= 4 ? cleanAddress : `${kw}, ${entry.district}`,
          matchedDistrict: true,
        };
      }
    }
  }
  return { district: 'Unknown', address: 'Address missing — confirm with buyer', matchedDistrict: false };
}

function matchProduct(normalized: string, products: Product[]): { product?: Product; hintMatched: string; score: number } {
  const lower = normalized.toLowerCase();

  // Direct substring match against product names first
  let bestProduct: Product | undefined;
  let bestScore = 0;

  for (const p of products) {
    const tokens = p.nameEn.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
    let hits = 0;
    for (const tok of tokens) {
      if (lower.includes(tok)) hits += 2;
    }
    if (lower.includes(p.nameBn)) hits += 4;
    if (hits > bestScore) {
      bestScore = hits;
      bestProduct = p;
    }
  }

  if (bestProduct && bestScore >= 2) {
    return { product: bestProduct, hintMatched: bestProduct.category, score: bestScore };
  }

  // Fallback category keyword match
  for (const pk of PRODUCT_KEYWORDS) {
    for (const kw of pk.keywords) {
      if (lower.includes(kw.toLowerCase())) {
        const catTarget = pk.hint === 'jamdani' ? 'saree' : pk.hint;
        const matched = products.find(
          (p) =>
            p.nameEn.toLowerCase().includes(pk.hint) ||
            p.category === catTarget
        );
        return { product: matched, hintMatched: pk.hint, score: 2 };
      }
    }
  }

  return { product: undefined, hintMatched: 'unknown', score: 0 };
}

export function parseBanglishOrder(rawText: string, products: Product[]): ParsedOrderDraft {
  const injection = detectPromptInjection(rawText);
  if (injection.flagged) {
    return {
      productLabel: 'Blocked — Untrusted Instruction Detected',
      variantLabel: '-',
      qty: 0,
      address: '-',
      district: 'Unknown',
      paymentMethod: 'COD',
      confidence: 15,
      reasoningBn: `সতর্কতা: কাস্টমার মেসেজে সন্দেহজনক কমান্ড (${injection.reason}) পাওয়া গেছে। প্রম্পট ইনজেকশন প্রতিরোধে এটি ব্লক করে আপনার রিভিউয়ের জন্য পাঠানো হয়েছে।`,
      reasoningEn: `Guardrail triggered: suspicious instruction pattern (${injection.reason}). Treated as untrusted data and routed for human review.`,
      needsHumanReview: true,
      injectionBlocked: true,
    };
  }

  const normalized = normalizeBanglaDigits(rawText.trim());
  const lower = normalized.toLowerCase();

  const { product, hintMatched, score: prodScore } = matchProduct(normalized, products);
  const { qty, matched: qtyMatched } = extractQuantity(normalized);
  const { district, address, matchedDistrict } = extractDistrictAndAddress(normalized);
  const { method: paymentMethod, matched: payMatched } = extractPaymentMethod(normalized);

  // Extract size & color
  let detectedSize = '';
  for (const s of SIZE_MAP) {
    if (s.pattern.test(lower)) {
      detectedSize = s.label;
      break;
    }
  }
  let detectedColor = '';
  for (const c of COLOR_MAP) {
    if (c.keys.some((k) => lower.includes(k.toLowerCase()))) {
      detectedColor = c.label;
      break;
    }
  }

  // Urgency detection
  let urgency: string | undefined;
  if (/(kal\s*e\s*lagbe|kal\s*lagbe|urgent|ajke|আজকে|কালকে|কাল\s*ই)/i.test(lower)) {
    urgency = 'Next-day urgent';
  }

  // Match best variant on product
  let chosenVariant = product?.variants[0];
  if (product) {
    const exact = product.variants.find(
      (v) =>
        (!detectedSize || v.size.toLowerCase() === detectedSize.toLowerCase()) &&
        (!detectedColor || v.color.toLowerCase().includes(detectedColor.toLowerCase()))
    );
    const partial = product.variants.find(
      (v) =>
        (detectedSize && v.size.toLowerCase() === detectedSize.toLowerCase()) ||
        (detectedColor && v.color.toLowerCase().includes(detectedColor.toLowerCase()))
    );
    chosenVariant = exact ?? partial ?? product.variants[0];
  }

  // Compute honest confidence score
  let confidence = 35;
  if (product) confidence += prodScore >= 4 ? 28 : 22;
  if (qtyMatched) confidence += 12;
  if (matchedDistrict) confidence += 15;
  if (payMatched) confidence += 8;
  if (detectedSize || detectedColor) confidence += 5;

  // Penalize ambiguity or multi-item uncertainty
  if (/\b(r|or|athoba|নাকি|কোনটা)\b/i.test(lower) && /\?/.test(lower)) {
    confidence -= 28;
  }
  if (!matchedDistrict) confidence -= 10;
  confidence = Math.max(20, Math.min(97, confidence));

  const variantLabel = chosenVariant
    ? `${chosenVariant.color} / ${chosenVariant.size}`
    : [detectedColor, detectedSize].filter(Boolean).join(' / ') || 'Standard';

  const needsHumanReview = confidence < 75 || !product || !matchedDistrict;

  const reasoningBn = [
    product
      ? `পণ্য শনাক্ত: "${product.nameBn}"`
      : `সুনির্দিষ্ট পণ্য নিশ্চিত হওয়া যায়নি (সন্দেহ: ${hintMatched})`,
    `পরিমাণ: ${qty}টি${qtyMatched ? '' : ' (ডিফল্ট ১টি ধরা হয়েছে)'}`,
    matchedDistrict ? `এলাকা: ${address} (${district})` : 'ডেলিভারি ঠিকানা/জেলা অসম্পূর্ণ',
    `পেমেন্ট: ${paymentMethod}${urgency ? ` • জরুরি (${urgency})` : ''}`,
  ].join(' | ');

  const reasoningEn = [
    product
      ? `Matched "${product.nameEn}"`
      : `Product uncertain (hint: ${hintMatched})`,
    `Qty: ${qty}${qtyMatched ? '' : ' (assumed 1)'}`,
    matchedDistrict ? `Area: ${address} (${district})` : 'Missing delivery district/address',
    `Payment: ${paymentMethod}${urgency ? ` • ${urgency}` : ''}`,
  ].join(' | ');

  return {
    productId: product?.id,
    variantId: chosenVariant?.id,
    productLabel: product ? product.nameEn : `Uncertain (${hintMatched})`,
    variantLabel,
    qty,
    address,
    district,
    paymentMethod,
    urgency,
    confidence,
    reasoningBn,
    reasoningEn,
    needsHumanReview,
  };
}

// Fair, transparent COD risk scoring — uses ONLY operational signals, NEVER protected traits.
export function assessOrderRisk(params: {
  customer?: Customer;
  address: string;
  district: string;
  paymentMethod: PaymentMethod;
  total: number;
  phone: string;
}): RiskAssessment {
  let score = 15;
  const reasonsBn: string[] = [];
  const reasonsEn: string[] = [];
  const featuresUsed: string[] = [
    'Address completeness',
    'Past cancellation history',
    'Payment method (COD vs Prepaid)',
    'Order total & phone format',
  ];

  const { customer, address, district, paymentMethod, total, phone } = params;

  if (paymentMethod === 'bKash' || paymentMethod === 'Nagad' || paymentMethod === 'Bank') {
    score -= 10;
    reasonsBn.push('অগ্রিম ডিজিটাল পেমেন্ট নির্বাচিত');
    reasonsEn.push('Digital/prepaid method selected');
  } else {
    score += 18;
    reasonsBn.push('ক্যাশ অন ডেলিভারি (COD) অর্ডার');
    reasonsEn.push('Cash on Delivery (COD) order');
  }

  if (!address || address.length < 10 || district === 'Unknown') {
    score += 26;
    reasonsBn.push('ঠিকানা অসম্পূর্ণ বা বাড়ি/রোড নম্বর নেই');
    reasonsEn.push('Incomplete address (missing house/road or district)');
  }

  if (!/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, ''))) {
    score += 16;
    reasonsBn.push('ফোন নম্বর যাচাই প্রয়োজন');
    reasonsEn.push('Phone format needs verification');
  }

  if (customer) {
    if (customer.cancelledOrders >= 2) {
      score += 32;
      reasonsBn.push(`পূর্বে ${customer.cancelledOrders}টি অর্ডার বাতিল/রিটার্ন হয়েছে`);
      reasonsEn.push(`${customer.cancelledOrders} prior cancelled/returned orders`);
    } else if (customer.totalOrders >= 3 && customer.cancelledOrders === 0) {
      score -= 15;
      reasonsBn.push(`নিয়মিত ক্রেতা (${customer.totalOrders}টি সফল অর্ডার)`);
      reasonsEn.push(`Trusted repeat buyer (${customer.totalOrders} completed orders)`);
    }
  } else if (total >= 3000 && paymentMethod === 'COD') {
    score += 15;
    reasonsBn.push('নতুন ক্রেতার ৳৩,০০০+ COD অর্ডার');
    reasonsEn.push('First-time buyer with ৳3,000+ COD order');
  }

  score = Math.max(5, Math.min(95, score));
  const level: RiskAssessment['level'] = score >= 65 ? 'high' : score >= 38 ? 'medium' : 'low';

  const suggestedActionBn =
    level === 'high'
      ? 'পরামর্শ: ডেলিভারি চার্জ ৳১৩০ অগ্রিম বিকাশ নিন অথবা কুরিয়ারে দেওয়ার আগে ফোন কল করে ঠিকানা নিশ্চিত করুন (অটো-ব্লক করা হয়নি)।'
      : level === 'medium'
      ? 'পরামর্শ: মেসেঞ্জার/হোয়াটসঅ্যাপে ১টি কনফার্মেশন মেসেজ পাঠিয়ে বাড়ির নম্বর জেনে নিন।'
      : 'কম ঝুঁকি: স্বাভাবিক নিয়মে কুরিয়ার বুকিং দেওয়া নিরাপদ।';

  const suggestedActionEn =
    level === 'high'
      ? 'Suggestion: Request ৳130 delivery advance via bKash or place a quick confirmation call before dispatch (never auto-blocked).'
      : level === 'medium'
      ? 'Suggestion: Send a quick confirmation message to verify house/road details.'
      : 'Low risk: Safe to proceed with standard courier booking.';

  return {
    score,
    level,
    reasonBn: reasonsBn.join(' • ') || 'সাধারণ ঝুঁকি বিশ্লেষণ সম্পন্ন',
    reasonEn: reasonsEn.join(' • ') || 'Standard operational risk check passed',
    suggestedActionBn,
    suggestedActionEn,
    featuresUsed,
  };
}

// Smart Restock Forecaster — estimates only, seller approves.
export interface RestockRecommendation {
  productId: string;
  productNameBn: string;
  productNameEn: string;
  availableStock: number;
  dailyVelocity: number;
  seasonalMultiplier: number;
  seasonalReasonBn: string;
  seasonalReasonEn: string;
  daysUntilStockout: number;
  suggestedReorderQty: number;
  urgency: 'critical' | 'soon' | 'healthy';
  reasonBn: string;
  reasonEn: string;
}

export function computeRestockForecast(products: Product[]): RestockRecommendation[] {
  // Current date Dec 2026: Winter + Wedding season active, Eid preparation upcoming
  return products
    .map((p) => {
      const availableStock = p.variants.reduce((sum, v) => sum + Math.max(0, v.stock - v.reserved), 0);
      const isSeasonalHot = p.seasonalTags.some((t) => ['Wedding', 'Winter', 'Eid'].includes(t));
      const seasonalMultiplier = isSeasonalHot ? 1.35 : 1.0;
      const effectiveVelocity = Math.max(0.2, p.dailyVelocity * seasonalMultiplier);
      const daysUntilStockout = Math.round(availableStock / effectiveVelocity);
      const leadTimeDays = 5; // typical BD supplier restock lead time
      const targetDaysCover = 21;
      const neededQty = Math.max(0, Math.ceil(effectiveVelocity * targetDaysCover - availableStock));

      const urgency: RestockRecommendation['urgency'] =
        daysUntilStockout <= leadTimeDays + 2 || availableStock <= p.reorderPoint
          ? 'critical'
          : daysUntilStockout <= 14
          ? 'soon'
          : 'healthy';

      const seasonalReasonBn = isSeasonalHot ? 'শীত ও বিয়ের মৌসুমে চাহিদা +৩৫% বেশি (অনুমান)' : 'স্বাভাবিক মৌসুমি চাহিদা (অনুমান)';
      const seasonalReasonEn = isSeasonalHot ? 'Winter & Wedding season +35% demand boost (estimate)' : 'Normal seasonal demand (estimate)';

      const reasonBn =
        urgency === 'critical'
          ? `সতর্কতা (অনুমান): দৈনিক ~${effectiveVelocity.toFixed(1)}টি বিক্রি হলে ${daysUntilStockout} দিনে স্টক শেষ হবে (রিস্টক হতে ৫ দিন লাগে)। ${seasonalReasonBn}।`
          : `অনুমান: বর্তমান স্টক প্রায় ${daysUntilStockout} দিন চলবে। ${seasonalReasonBn}।`;

      const reasonEn =
        urgency === 'critical'
          ? `Warning (estimate): At ~${effectiveVelocity.toFixed(1)}/day, stock runs out in ~${daysUntilStockout} days (5-day supplier lead time). ${seasonalReasonEn}.`
          : `Estimate: Current stock covers ~${daysUntilStockout} days. ${seasonalReasonEn}.`;

      return {
        productId: p.id,
        productNameBn: p.nameBn,
        productNameEn: p.nameEn,
        availableStock,
        dailyVelocity: Number(effectiveVelocity.toFixed(1)),
        seasonalMultiplier,
        seasonalReasonBn,
        seasonalReasonEn,
        daysUntilStockout,
        suggestedReorderQty: neededQty > 0 ? neededQty : 15,
        urgency,
        reasonBn,
        reasonEn,
      };
    })
    .sort((a, b) => a.daysUntilStockout - b.daysUntilStockout);
}

// Grounded Knowledge Base Customer Care QA — cites exact doc, refuses to guess outside KB.
export function answerFromKnowledgeBase(
  query: string,
  kb: KnowledgeDoc[],
  customerName?: string
): {
  grounded: boolean;
  docTitleBn?: string;
  docTitleEn?: string;
  replyBn: string;
  replyEn: string;
  confidence: number;
} {
  const injection = detectPromptInjection(query);
  if (injection.flagged) {
    return {
      grounded: false,
      replyBn: 'দুঃখিত, এই মেসেজটি স্বয়ংক্রিয়ভাবে উত্তর দেওয়া সম্ভব নয়। সেলার নিজে যাচাই করে উত্তর দেবেন।',
      replyEn: 'This message triggered a safety guardrail and has been escalated to the seller.',
      confidence: 10,
    };
  }

  const lower = query.toLowerCase();
  let bestDoc: KnowledgeDoc | undefined;
  let bestHits = 0;

  for (const doc of kb) {
    let hits = 0;
    for (const kw of doc.keywords) {
      if (lower.includes(kw.toLowerCase())) hits += 2;
    }
    const words = lower.split(/\s+/).filter((w) => w.length > 3);
    for (const w of words) {
      if (doc.contentEn.toLowerCase().includes(w) || doc.contentBn.includes(w)) hits += 1;
    }
    if (hits > bestHits) {
      bestHits = hits;
      bestDoc = doc;
    }
  }

  const greetingBn = customerName ? `আসসালামু আলাইকুম ${customerName} আপু/ভাইয়া, ` : 'আসসালামু আলাইকুম, ';
  const greetingEn = customerName ? `Hello ${customerName}, ` : 'Hello, ';

  if (!bestDoc || bestHits < 2) {
    return {
      grounded: false,
      replyBn: `${greetingBn}আপনার প্রশ্নের সঠিক তথ্য আমাদের নলেজ বেসে পাওয়া যায়নি। ভুল তথ্য না দিয়ে আমি বিষয়টি সেলারের কাছে পাঠাচ্ছি — তিনি শীঘ্রই আপনাকে জানাবেন।`,
      replyEn: `${greetingEn}I could not verify an exact answer in the shop Knowledge Base, so I will not guess. I have escalated this to the seller to confirm shortly.`,
      confidence: 32,
    };
  }

  return {
    grounded: true,
    docTitleBn: bestDoc.titleBn,
    docTitleEn: bestDoc.titleEn,
    replyBn: `${greetingBn}${bestDoc.contentBn} [সূত্র: ${bestDoc.titleBn}]`,
    replyEn: `${greetingEn}${bestDoc.contentEn} [Source: ${bestDoc.titleEn}]`,
    confidence: Math.min(95, 72 + bestHits * 5),
  };
}

// Payment TrxID matcher (simulated)
export function matchPaymentTrxId(
  trxId: string,
  amount: number,
  orderId: string,
  orderNumber: string,
  expectedAmount: number,
  method: PaymentMethod,
  existingPayments: PaymentRecord[]
): PaymentRecord {
  const cleanTrx = trxId.trim().toUpperCase();
  const duplicate = existingPayments.find((p) => p.trxId.toUpperCase() === cleanTrx && cleanTrx.length > 0);

  if (duplicate) {
    return {
      id: `pay-${Date.now()}`,
      orderId,
      orderNumber,
      method,
      trxId: cleanTrx,
      amount,
      expectedAmount,
      status: 'duplicate',
      reasonBn: `সতর্কতা: TrxID "${cleanTrx}" আগেই অর্ডার ${duplicate.orderNumber}-এ ব্যবহৃত হয়েছে! ডাবল-কাউন্ট এড়াতে সেলারের যাচাই প্রয়োজন।`,
      reasonEn: `Alert: TrxID "${cleanTrx}" was already matched to ${duplicate.orderNumber}. Needs seller verification to prevent duplicate credit.`,
      timestamp: new Date().toISOString(),
    };
  }

  if (cleanTrx.length < 6) {
    return {
      id: `pay-${Date.now()}`,
      orderId,
      orderNumber,
      method,
      trxId: cleanTrx,
      amount,
      expectedAmount,
      status: 'mismatch',
      reasonBn: `TrxID ফরম্যাট অসম্পূর্ণ (কমপক্ষে ৬ অক্ষরের হতে হবে)।`,
      reasonEn: `TrxID format invalid (must be at least 6 alphanumeric characters).`,
      timestamp: new Date().toISOString(),
    };
  }

  if (Math.abs(amount - expectedAmount) > 5) {
    return {
      id: `pay-${Date.now()}`,
      orderId,
      orderNumber,
      method,
      trxId: cleanTrx,
      amount,
      expectedAmount,
      status: 'mismatch',
      reasonBn: `পরিমাণ অমিল: প্রাপ্ত ৳${amount}, কিন্তু অর্ডার বিল ৳${expectedAmount} (পার্থক্য ৳${Math.abs(expectedAmount - amount)})।`,
      reasonEn: `Amount mismatch: received ৳${amount} vs expected ৳${expectedAmount} (diff ৳${Math.abs(expectedAmount - amount)}).`,
      timestamp: new Date().toISOString(),
    };
  }

  return {
    id: `pay-${Date.now()}`,
    orderId,
    orderNumber,
    method,
    trxId: cleanTrx,
    amount,
    expectedAmount,
    status: 'matched',
    reasonBn: `সফল ম্যাচ (ডেমো): ${method} TrxID ${cleanTrx} দিয়ে ৳${amount} যাচাই হয়েছে।`,
    reasonEn: `Matched (Simulated): Verified ৳${amount} via ${method} TrxID ${cleanTrx}.`,
    timestamp: new Date().toISOString(),
  };
}

// Honest AI Facebook Post Generator — never invents discounts, certifications, or fake reviews.
export function generateProductPost(
  product: Product,
  tone: 'friendly' | 'festive' | 'premium'
): { contentBn: string; contentEn: string; hashtags: string[] } {
  const totalStock = product.variants.reduce((s, v) => s + Math.max(0, v.stock - v.reserved), 0);
  const sizes = Array.from(new Set(product.variants.map((v) => v.size))).join(', ');
  const colors = Array.from(new Set(product.variants.map((v) => v.color))).join(', ');

  if (tone === 'festive') {
    return {
      contentBn: `✨ উৎসবের সাজ হোক আরও সুন্দর — ${product.nameBn}!\n💰 মূল্য: মাত্র ৳${product.price}\n🎨 রঙ: ${colors} | 📏 সাইজ: ${sizes}\n📦 হাতে তৈরি/সংগ্রহ স্টক আছে: ${totalStock} পিস\n\n📝 ${product.descriptionBn}\n\nঅর্ডার করতে ইনবক্স করুন অথবা কমেন্টে সাইজ ও ঠিকানা লিখুন। সারা বাংলাদেশে হোম ডেলিভারি!`,
      contentEn: `✨ Elevate your festive look with ${product.nameEn}!\n💰 Price: ৳${product.price}\n🎨 Colors: ${colors} | 📏 Sizes: ${sizes}\n📦 Available stock: ${totalStock} pcs\n\n📝 ${product.descriptionEn}\n\nComment your size & area or inbox us to order. Nationwide home delivery across Bangladesh!`,
      hashtags: ['#BangladeshiBoutique', '#HomeBusinessBD', '#EidFestiveStyle', '#DeshiProduct'],
    };
  }

  if (tone === 'premium') {
    return {
      contentBn: `🌿 পরিপাটি ও রুচিশীল সংগ্রহ: ${product.nameBn}\nমূল্য: ৳${product.price} | উপলব্ধ স্টক: ${totalStock}টি\nরঙ ও সাইজ: ${colors} (${sizes})\n\n${product.descriptionBn}\n\nসীমিত স্টক — নিশ্চিত করতে এখনই মেসেজ করুন।`,
      contentEn: `🌿 Curated craft & quality: ${product.nameEn}\nPrice: ৳${product.price} | In stock: ${totalStock} pcs\nOptions: ${colors} (${sizes})\n\n${product.descriptionEn}\n\nMessage us with your delivery district to reserve yours today.`,
      hashtags: ['#CraftedInBangladesh', '#QualityFirst', '#DhakaShopping', '#WomenEntrepreneursBD'],
    };
  }

  return {
    contentBn: `আসসালামু আলাইকুম আপুরা! 🌸 আমাদের পেজে এখন পাচ্ছেন ${product.nameBn}।\n💵 দাম: ৳${product.price}\n📦 স্টকে আছে: ${totalStock} পিস (${colors} | সাইজ: ${sizes})\n\n${product.descriptionBn}\n\nঅর্ডার করতে চাইলে ঠিকানা, ফোন নম্বর আর কয়টি নিবেন তা ইনবক্স বা কমেন্টে দিন। বিকাশ/নগদ ও ক্যাশ অন ডেলিভারি সুবিধা আছে। ❤️`,
    contentEn: `Assalamu Alaikum! 🌸 Now available: ${product.nameEn}.\n💵 Price: ৳${product.price}\n📦 In stock: ${totalStock} pcs (${colors} | Sizes: ${sizes})\n\n${product.descriptionEn}\n\nDrop your quantity, size, and delivery area in comments or inbox! bKash, Nagad & COD available. ❤️`,
    hashtags: ['#FacebookShoppingBD', '#CODAvailable', '#SupportSmallBusinessBD', '#bKashPayment'],
  };
}

// 20 Realistic Banglish / Bangla / English Parser Test Suite
export const PARSER_TEST_SUITE: ParserTestCase[] = [
  {
    id: 'tc-01',
    input: 'ami 2ta red kurti nibo, size M, Mirpur e dibe, bkash korbo',
    expectedProductHint: 'kurti',
    expectedQty: 2,
    expectedDistrict: 'Dhaka',
    expectedPayment: 'bKash',
    category: 'banglish',
  },
  {
    id: 'tc-02',
    input: 'ek dojon mango achar lagbe, dhanmondi te hobe, cod',
    expectedProductHint: 'pickle',
    expectedQty: 12,
    expectedDistrict: 'Dhaka',
    expectedPayment: 'COD',
    category: 'slang_typo',
  },
  {
    id: 'tc-03',
    input: 'kal e lagbe 1ta Jamdani Saree Pink, Uttara sector 11, nagad korbo',
    expectedProductHint: 'saree',
    expectedQty: 1,
    expectedDistrict: 'Dhaka',
    expectedPayment: 'Nagad',
    category: 'banglish',
  },
  {
    id: 'tc-04',
    input: '২টা পাঞ্জাবি সাইজ 42 লাগবে, চট্টগ্রাম আগ্রাবাদ, বিকাশ করবো',
    expectedProductHint: 'panjabi',
    expectedQty: 2,
    expectedDistrict: 'Chattogram',
    expectedPayment: 'bKash',
    category: 'bangla',
  },
  {
    id: 'tc-05',
    input: 'Please send 3 pcs Aloe Skincare Serum to Sylhet Zindabazar, COD',
    expectedProductHint: 'skincare',
    expectedQty: 3,
    expectedDistrict: 'Sylhet',
    expectedPayment: 'COD',
    category: 'english',
  },
  {
    id: 'tc-06',
    input: 'tinta jute bag nibo apu, banani te pathaben, bkash done',
    expectedProductHint: 'handmade',
    expectedQty: 3,
    expectedDistrict: 'Dhaka',
    expectedPayment: 'bKash',
    category: 'banglish',
  },
  {
    id: 'tc-07',
    input: 'half dojon naga pickle jar lagbe, Gazipur Tongi, cash on delivery',
    expectedProductHint: 'pickle',
    expectedQty: 6,
    expectedDistrict: 'Gazipur',
    expectedPayment: 'COD',
    category: 'slang_typo',
  },
  {
    id: 'tc-08',
    input: 'আমি ১টা লাল কুর্তি M size নিব, ধানমন্ডি, নগদ এ দিব',
    expectedProductHint: 'kurti',
    expectedQty: 1,
    expectedDistrict: 'Dhaka',
    expectedPayment: 'Nagad',
    category: 'bangla',
  },
  {
    id: 'tc-09',
    input: 'bhai 2ta white cotton panjabi size L, Rajshahi te diben, bank transfer',
    expectedProductHint: 'panjabi',
    expectedQty: 2,
    expectedDistrict: 'Rajshahi',
    expectedPayment: 'Bank',
    category: 'banglish',
  },
  {
    id: 'tc-10',
    input: 'ekta nakshi kantha blue lagbe, Khulna Sonadanga, bikash korbo',
    expectedProductHint: 'handmade',
    expectedQty: 1,
    expectedDistrict: 'Khulna',
    expectedPayment: 'bKash',
    category: 'slang_typo',
  },
  {
    id: 'tc-11',
    input: '4ta ubtan skincare cream, Cumilla Kandirpar, cod hobe vai',
    expectedProductHint: 'skincare',
    expectedQty: 4,
    expectedDistrict: 'Cumilla',
    expectedPayment: 'COD',
    category: 'banglish',
  },
  {
    id: 'tc-12',
    input: 'duita tangail saree green nibo, Narayanganj, bkash',
    expectedProductHint: 'saree',
    expectedQty: 2,
    expectedDistrict: 'Narayanganj',
    expectedPayment: 'bKash',
    category: 'banglish',
  },
  {
    id: 'tc-13',
    input: '1ta black kurti XL size lagbe, Mohammadpur Dhaka, nogod',
    expectedProductHint: 'kurti',
    expectedQty: 1,
    expectedDistrict: 'Dhaka',
    expectedPayment: 'Nagad',
    category: 'slang_typo',
  },
  {
    id: 'tc-14',
    input: '৫টা জলপাই আচার বয়াম লাগবে, বগুড়া, ক্যাশ অন ডেলিভারি',
    expectedProductHint: 'pickle',
    expectedQty: 5,
    expectedDistrict: 'Bogura',
    expectedPayment: 'COD',
    category: 'bangla',
  },
  {
    id: 'tc-15',
    input: 'Need 2 yellow linen kurti size S delivered to Barishal, bKash',
    expectedProductHint: 'kurti',
    expectedQty: 2,
    expectedDistrict: 'Barishal',
    expectedPayment: 'bKash',
    category: 'english',
  },
  {
    id: 'tc-16',
    input: 'ek hali terracotta candle nibo, Gulshan 2, bkash korbo',
    expectedProductHint: 'handmade',
    expectedQty: 4,
    expectedDistrict: 'Dhaka',
    expectedPayment: 'bKash',
    category: 'slang_typo',
  },
  {
    id: 'tc-17',
    input: '3ta silk saree maroon, Rangpur, delivery te dibo taka',
    expectedProductHint: 'saree',
    expectedQty: 3,
    expectedDistrict: 'Rangpur',
    expectedPayment: 'COD',
    category: 'banglish',
  },
  {
    id: 'tc-18',
    input: '2ta kabli panjabi black size 40, Mymensingh, nagad',
    expectedProductHint: 'panjabi',
    expectedQty: 2,
    expectedDistrict: 'Mymensingh',
    expectedPayment: 'Nagad',
    category: 'banglish',
  },
  {
    id: 'tc-19',
    input: '১ জোড়া জামদানি শাড়ি নিব, বনানী ঢাকা, বিকাশ',
    expectedProductHint: 'saree',
    expectedQty: 2,
    expectedDistrict: 'Dhaka',
    expectedPayment: 'bKash',
    category: 'bangla',
  },
  {
    id: 'tc-20',
    input: 'confirm 2 pcs sunscreen cream for Savar Dhaka via COD',
    expectedProductHint: 'skincare',
    expectedQty: 2,
    expectedDistrict: 'Dhaka',
    expectedPayment: 'COD',
    category: 'english',
  },
];

export function runParserTestSuite(products: Product[]): {
  total: number;
  passed: number;
  accuracy: number;
  results: {
    testCase: ParserTestCase;
    parsed: ParsedOrderDraft;
    pass: boolean;
    details: string;
  }[];
} {
  const results = PARSER_TEST_SUITE.map((tc) => {
    const parsed = parseBanglishOrder(tc.input, products);
    const matchedProd = products.find((p) => p.id === parsed.productId);
    const prodOk =
      matchedProd?.category === tc.expectedProductHint ||
      matchedProd?.category.startsWith(tc.expectedProductHint) ||
      matchedProd?.nameEn.toLowerCase().includes(tc.expectedProductHint) ||
      parsed.productLabel.toLowerCase().includes(tc.expectedProductHint);
    const qtyOk = parsed.qty === tc.expectedQty;
    const distOk = parsed.district.toLowerCase() === tc.expectedDistrict.toLowerCase();
    const payOk = parsed.paymentMethod === tc.expectedPayment;
    const pass = Boolean(prodOk && qtyOk && distOk && payOk);
    const details = `Prod:${prodOk ? 'OK' : 'FAIL'} Qty:${parsed.qty}/${tc.expectedQty} Dist:${parsed.district}/${tc.expectedDistrict} Pay:${parsed.paymentMethod}/${tc.expectedPayment}`;
    return { testCase: tc, parsed, pass, details };
  });

  const passed = results.filter((r) => r.pass).length;
  return {
    total: results.length,
    passed,
    accuracy: Math.round((passed / results.length) * 100),
    results,
  };
}
