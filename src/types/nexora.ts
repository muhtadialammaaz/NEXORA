export type Lang = 'bn' | 'en';
export type Persona = 'seller' | 'reseller' | 'admin';

export interface BilingualText {
  bn: string;
  en: string;
}

export type OrderStatus =
  | 'draft_ai'
  | 'pending_approval'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'returned'
  | 'cancelled';

export type PaymentMethod = 'bKash' | 'Nagad' | 'Bank' | 'COD';
export type PaymentStatus = 'paid' | 'pending' | 'cod_pending' | 'mismatch';
export type Channel = 'whatsapp' | 'messenger' | 'fb_comment' | 'fb_live';
export type CourierName = 'Pathao' | 'Steadfast' | 'RedX';

export interface ProductVariant {
  id: string;
  size: string;
  color: string;
  sku: string;
  stock: number;
  reserved: number;
}

export interface Product {
  id: string;
  nameBn: string;
  nameEn: string;
  category: 'kurti' | 'saree' | 'panjabi' | 'skincare' | 'pickles' | 'handmade';
  price: number;
  wholesalePrice: number;
  cost: number;
  reorderPoint: number;
  dailyVelocity: number;
  seasonalTags: string[];
  descriptionBn: string;
  descriptionEn: string;
  imageBg: string;
  emoji: string;
  variants: ProductVariant[];
  active: boolean;
}

export interface StockMovement {
  id: string;
  productId: string;
  variantId: string;
  delta: number;
  type: 'reserve' | 'release' | 'restock' | 'shipped' | 'return';
  reasonBn: string;
  reasonEn: string;
  orderId?: string;
  timestamp: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  district: string;
  area: string;
  preferredLang: Lang;
  tags: ('VIP' | 'Regular' | 'Risky' | 'Repeat')[];
  totalOrders: number;
  cancelledOrders: number;
  totalSpent: number;
  dueAmount: number;
  consentMarketing: boolean;
  consentDate: string;
  notes: string;
  anonymized?: boolean;
}

export interface OrderItem {
  productId: string;
  variantId: string;
  productNameBn: string;
  productNameEn: string;
  variantLabel: string;
  qty: number;
  unitPrice: number;
}

export interface RiskAssessment {
  score: number; // 0-100 (higher = riskier)
  level: 'low' | 'medium' | 'high';
  reasonBn: string;
  reasonEn: string;
  suggestedActionBn: string;
  suggestedActionEn: string;
  featuresUsed: string[];
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  district: string;
  address: string;
  channel: Channel;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  trxId?: string;
  courier?: CourierName;
  consignmentId?: string;
  resellerId?: string;
  aiConfidence?: number;
  aiReasoningBn?: string;
  aiReasoningEn?: string;
  sourceMessage?: string;
  sellerOverridden?: boolean;
  risk: RiskAssessment;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'customer' | 'seller' | 'ai_draft';
  text: string;
  timestamp: string;
  injectionFlagged?: boolean;
  injectionReason?: string;
}

export interface ParsedOrderDraft {
  productId?: string;
  variantId?: string;
  productLabel: string;
  variantLabel: string;
  qty: number;
  address: string;
  district: string;
  paymentMethod: PaymentMethod;
  urgency?: string;
  confidence: number;
  reasoningBn: string;
  reasoningEn: string;
  needsHumanReview: boolean;
  injectionBlocked?: boolean;
}

export interface Conversation {
  id: string;
  customerId: string;
  customerName: string;
  channel: Channel;
  language: 'bn' | 'en' | 'banglish';
  status: 'needs_approval' | 'open' | 'resolved' | 'escalated';
  unread: boolean;
  messages: ChatMessage[];
  parsedDraft?: ParsedOrderDraft;
  suggestedReplyBn?: string;
  suggestedReplyEn?: string;
  kbCitation?: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  method: PaymentMethod;
  trxId: string;
  amount: number;
  expectedAmount: number;
  status: 'matched' | 'mismatch' | 'duplicate' | 'pending';
  reasonBn: string;
  reasonEn: string;
  timestamp: string;
}

export interface Shipment {
  id: string;
  orderId: string;
  orderNumber: string;
  courier: CourierName;
  consignmentId: string;
  zone: 'inside_dhaka' | 'sub_dhaka' | 'outside_dhaka';
  deliveryCharge: number;
  codAmount: number;
  codCollected: boolean;
  status: 'booked' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'returned';
  timeline: { labelBn: string; labelEn: string; time: string }[];
}

export interface LiveComment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
  detectedOrder?: ParsedOrderDraft;
  status: 'new' | 'approved' | 'sold_out' | 'ignored';
  replyDraftBn?: string;
  replyDraftEn?: string;
}

export interface LiveSession {
  id: string;
  titleBn: string;
  titleEn: string;
  status: 'live' | 'ended';
  startedAt: string;
  viewers: number;
  featuredProductIds: string[];
  comments: LiveComment[];
}

export interface PostDraft {
  id: string;
  productId: string;
  tone: 'friendly' | 'festive' | 'premium';
  contentBn: string;
  contentEn: string;
  hashtags: string[];
  scheduledFor: string;
  status: 'ai_draft' | 'approved' | 'published_sim';
  reach?: number;
  reactions?: number;
  commentsCount?: number;
  ordersGenerated?: number;
}

export interface ABTestIdea {
  id: string;
  titleBn: string;
  titleEn: string;
  variantA: string;
  variantB: string;
  winner?: 'A' | 'B';
  noteBn: string;
  noteEn: string;
}

export interface Reseller {
  id: string;
  name: string;
  phone: string;
  district: string;
  tier: 'Silver (5%)' | 'Gold (8%)' | 'Platinum (12%)';
  commissionRate: number;
  totalOrders: number;
  totalSales: number;
  commissionEarned: number;
  commissionPaid: number;
  pendingPayout: number;
  payoutRequested?: boolean;
}

export interface KnowledgeDoc {
  id: string;
  titleBn: string;
  titleEn: string;
  category: 'delivery' | 'return' | 'sizing' | 'care' | 'payment' | 'faq';
  contentBn: string;
  contentEn: string;
  keywords: string[];
  updatedAt: string;
}

export interface MemoryItem {
  id: string;
  scope: 'seller' | 'customer' | 'conversation';
  key: string;
  labelBn: string;
  labelEn: string;
  valueBn: string;
  valueEn: string;
  entityRef?: string;
}

export interface WorkflowRule {
  id: string;
  nameBn: string;
  nameEn: string;
  triggerBn: string;
  triggerEn: string;
  conditionBn: string;
  conditionEn: string;
  stepsBn: string[];
  stepsEn: string[];
  approvalGate: boolean;
  enabled: boolean;
  runsCount: number;
  lastRunAt: string;
  lastOutcomeBn: string;
  lastOutcomeEn: string;
}

export interface ApprovalItem {
  id: string;
  type: 'order_parse' | 'customer_reply' | 'fb_post' | 'bulk_message' | 'restock' | 'refund_request';
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  confidence: number;
  reasoningBn: string;
  reasoningEn: string;
  agentName: string;
  status: 'pending' | 'approved' | 'edited' | 'rejected';
  refId?: string;
  createdAt: string;
}

export interface AgentConfig {
  id: string;
  name: string;
  roleBn: string;
  roleEn: string;
  purposeBn: string;
  purposeEn: string;
  inputs: string[];
  outputs: string[];
  allowedTools: string[];
  autonomy: 'suggest_only' | 'needs_approval' | 'auto_safe';
  guardrailsBn: string;
  guardrailsEn: string;
  enabled: boolean;
  tasksHandled: number;
  overrideCount: number;
  recentLogBn: string;
  recentLogEn: string;
}

export interface AuditEntry {
  id: string;
  seq: number;
  timestamp: string;
  actor: string;
  role: Persona | 'system';
  agent: string;
  action: string;
  entity: string;
  before: string;
  after: string;
  prevHash: string;
  hash: string;
}

export interface FeatureFlag {
  id: string;
  key: string;
  labelBn: string;
  labelEn: string;
  enabled: boolean;
}

export interface ParserTestCase {
  id: string;
  input: string;
  expectedProductHint: string;
  expectedQty: number;
  expectedDistrict: string;
  expectedPayment: PaymentMethod;
  category: 'banglish' | 'bangla' | 'english' | 'slang_typo';
}

export interface NexoraDB {
  products: Product[];
  stockMovements: StockMovement[];
  customers: Customer[];
  orders: Order[];
  conversations: Conversation[];
  payments: PaymentRecord[];
  shipments: Shipment[];
  liveSessions: LiveSession[];
  posts: PostDraft[];
  abTests: ABTestIdea[];
  resellers: Reseller[];
  knowledgeBase: KnowledgeDoc[];
  memories: MemoryItem[];
  workflows: WorkflowRule[];
  approvals: ApprovalItem[];
  agents: AgentConfig[];
  auditLog: AuditEntry[];
  featureFlags: FeatureFlag[];
  lastUpdated: string;
}
