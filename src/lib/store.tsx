import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  answerFromKnowledgeBase,
  assessOrderRisk,
  matchPaymentTrxId,
  parseBanglishOrder,
} from '@/lib/aiEngine';
import { computeAuditHash } from '@/lib/hash';
import { createSeedDatabase } from '@/data/seed';
import type {
  AgentConfig,
  AuditEntry,
  Channel,
  Conversation,
  CourierName,
  Customer,
  KnowledgeDoc,
  Lang,
  MemoryItem,
  NexoraDB,
  Order,
  ParsedOrderDraft,
  PaymentMethod,
  Persona,
  PostDraft,
  Product,
} from '@/types/nexora';

const STORAGE_KEY = 'nexora_db_v1';

function loadInitialDB(): NexoraDB {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as NexoraDB;
      if (parsed && Array.isArray(parsed.products) && parsed.products.length >= 25 && Array.isArray(parsed.orders)) {
        return parsed;
      }
    }
  } catch {
    // fallback to clean seed
  }
  const seed = createSeedDatabase();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  } catch {
    // ignore quota issues
  }
  return seed;
}

function appendAuditEntry(
  prevLog: AuditEntry[],
  params: {
    actor: string;
    role: Persona | 'system';
    agent: string;
    action: string;
    entity: string;
    before: string;
    after: string;
  }
): AuditEntry[] {
  const ordered = [...prevLog].sort((a, b) => a.seq - b.seq);
  const last = ordered[ordered.length - 1];
  const seq = last ? last.seq + 1 : 1;
  const prevHash = last ? last.hash : 'GENESIS-00000000';
  const timestamp = new Date().toISOString();
  const hash = computeAuditHash({
    seq,
    timestamp,
    actor: params.actor,
    action: params.action,
    entity: params.entity,
    after: params.after,
    prevHash,
  });
  return [
    ...ordered,
    {
      id: `aud-${String(seq).padStart(4, '0')}`,
      seq,
      timestamp,
      ...params,
      prevHash,
      hash,
    },
  ];
}

export interface StoreContextValue {
  db: NexoraDB;
  resetDatabase: () => void;
  receiveIncomingMessage: (text: string, channel: Channel, customerName: string, phone?: string) => Conversation;
  approveConversationOrder: (
    convId: string,
    overrides?: Partial<ParsedOrderDraft> & { sellerOverridden?: boolean },
    actorRole?: Persona
  ) => { ok: boolean; order?: Order; errorBn?: string; errorEn?: string };
  rejectConversationOrder: (convId: string, actorRole?: Persona) => void;
  sendCustomerReply: (convId: string, text: string, actorRole?: Persona) => void;
  verifyAndMatchPayment: (
    orderId: string,
    trxId: string,
    amount: number,
    method: PaymentMethod,
    actorRole?: Persona
  ) => { status: 'matched' | 'mismatch' | 'duplicate'; messageBn: string; messageEn: string };
  bookSimulatedCourier: (orderId: string, courier: CourierName, actorRole?: Persona) => Order | undefined;
  markOrderDelivered: (orderId: string, actorRole?: Persona) => void;
  adjustVariantStock: (productId: string, variantId: string, delta: number, reasonBn: string, reasonEn: string) => void;
  addProduct: (product: Product) => void;
  approveLiveComment: (sessionId: string, commentId: string) => { ok: boolean; order?: Order; soldOut?: boolean };
  addLiveComment: (sessionId: string, author: string, text: string) => void;
  addPostDraft: (draft: PostDraft) => void;
  updatePostStatus: (postId: string, status: PostDraft['status']) => void;
  recordABWinner: (testId: string, winner: 'A' | 'B') => void;
  requestResellerPayout: (resellerId: string) => void;
  approveResellerPayout: (resellerId: string) => void;
  upsertKnowledgeDoc: (doc: KnowledgeDoc) => void;
  deleteKnowledgeDoc: (docId: string) => void;
  upsertMemoryItem: (item: MemoryItem) => void;
  deleteMemoryItem: (memId: string) => void;
  toggleWorkflow: (wfId: string) => void;
  runWorkflowNow: (wfId: string) => void;
  resolveApproval: (approvalId: string, decision: 'approved' | 'edited' | 'rejected') => void;
  toggleAgent: (agentId: string) => void;
  setAgentAutonomy: (agentId: string, autonomy: AgentConfig['autonomy']) => void;
  toggleFeatureFlag: (flagId: string) => void;
  anonymizeCustomer: (customerId: string, actorRole?: Persona) => void;
  toggleCustomerConsent: (customerId: string) => void;
  askKbPreview: (query: string, customerName?: string) => ReturnType<typeof answerFromKnowledgeBase>;
  exportJSON: () => string;
  exportCSV: (table: 'orders' | 'products' | 'customers' | 'audit') => string;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<NexoraDB>(loadInitialDB);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // ignore storage quota errors
    }
  }, [db]);

  const resetDatabase = useCallback(() => {
    const seed = createSeedDatabase();
    setDb(seed);
  }, []);

  const receiveIncomingMessage = useCallback(
    (text: string, channel: Channel, customerName: string, phone = '01799887766'): Conversation => {
      const id = `conv-${Date.now().toString().slice(-6)}`;
      const parsed = parseBanglishOrder(text, db.products);
      const ts = new Date().toISOString();

      const existingCust = db.customers.find(
        (c) => c.name.toLowerCase() === customerName.trim().toLowerCase()
      );
      const custId = existingCust?.id ?? `cust-${Date.now().toString().slice(-5)}`;

      const newConv: Conversation = {
        id,
        customerId: custId,
        customerName: customerName.trim() || 'Guest Buyer',
        channel,
        language: /[\u0980-\u09FF]/.test(text) ? 'bn' : 'banglish',
        status: parsed.injectionBlocked ? 'escalated' : 'needs_approval',
        unread: true,
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: 'customer',
            text,
            timestamp: ts,
            injectionFlagged: parsed.injectionBlocked,
            injectionReason: parsed.injectionBlocked ? parsed.reasoningEn : undefined,
          },
        ],
        parsedDraft: parsed,
        suggestedReplyBn: parsed.injectionBlocked
          ? 'নিরাপত্তা যাচাইয়ের জন্য মেসেজটি সেলারের কাছে পাঠানো হয়েছে।'
          : `ধন্যবাদ ${customerName}! আপনার ${parsed.qty}টি ${parsed.productLabel} (${parsed.district}) অর্ডারটি কনফার্ম করতে অনুগ্রহ করে অপেক্ষা করুন।`,
        suggestedReplyEn: parsed.injectionBlocked
          ? 'Flagged by safety guardrail; escalated to seller.'
          : `Thanks ${customerName}! Reviewing your order for ${parsed.qty}x ${parsed.productLabel} (${parsed.district}).`,
        updatedAt: ts,
      };

      setDb((prev) => {
        const customers = existingCust
          ? prev.customers
          : [
              {
                id: custId,
                name: customerName.trim() || 'Guest Buyer',
                phone,
                district: parsed.district === 'Unknown' ? 'Dhaka' : parsed.district,
                area: parsed.address,
                preferredLang: 'bn' as Lang,
                tags: ['Regular'] as Customer['tags'],
                totalOrders: 0,
                cancelledOrders: 0,
                totalSpent: 0,
                dueAmount: 0,
                consentMarketing: true,
                consentDate: ts.slice(0, 10),
                notes: 'Created from incoming chat',
              },
              ...prev.customers,
            ];

        const approvals = parsed.injectionBlocked
          ? prev.approvals
          : [
              {
                id: `appr-${Date.now()}`,
                type: 'order_parse' as const,
                titleBn: `নতুন অর্ডার খসড়া: ${newConv.customerName}`,
                titleEn: `New Order Draft: ${newConv.customerName}`,
                summaryBn: `${parsed.qty}x ${parsed.productLabel} (${parsed.variantLabel}) • ${parsed.district} • ${parsed.paymentMethod}`,
                summaryEn: `${parsed.qty}x ${parsed.productLabel} (${parsed.variantLabel}) • ${parsed.district} • ${parsed.paymentMethod}`,
                confidence: parsed.confidence,
                reasoningBn: parsed.reasoningBn,
                reasoningEn: parsed.reasoningEn,
                agentName: 'Order Parser Agent',
                status: 'pending' as const,
                refId: id,
                createdAt: ts,
              },
              ...prev.approvals,
            ];

        const auditLog = appendAuditEntry(prev.auditLog, {
          actor: 'Orchestrator Agent',
          role: 'system',
          agent: parsed.injectionBlocked ? 'Governance & Safety Agent' : 'Order Parser Agent',
          action: parsed.injectionBlocked ? 'PROMPT_INJECTION_BLOCKED' : 'INCOMING_MSG_PARSED',
          entity: id,
          before: 'new_message',
          after: parsed.injectionBlocked
            ? `Blocked suspicious payload from ${newConv.customerName}`
            : `Draft ${parsed.qty}x ${parsed.productLabel} (${parsed.confidence}% conf)`,
        });

        return {
          ...prev,
          customers,
          conversations: [newConv, ...prev.conversations],
          approvals,
          agents: prev.agents.map((a) =>
            a.id === 'ag-parser' || a.id === 'ag-orch' ? { ...a, tasksHandled: a.tasksHandled + 1 } : a
          ),
          auditLog,
          lastUpdated: ts,
        };
      });

      return newConv;
    },
    [db.customers, db.products]
  );

  const approveConversationOrder = useCallback(
    (
      convId: string,
      overrides?: Partial<ParsedOrderDraft> & { sellerOverridden?: boolean },
      actorRole: Persona = 'seller'
    ) => {
      const conv = db.conversations.find((c) => c.id === convId);
      if (!conv || !conv.parsedDraft) {
        return { ok: false, errorBn: 'কথোপকথন পাওয়া যায়নি', errorEn: 'Conversation not found' };
      }
      if (conv.parsedDraft.injectionBlocked && !overrides?.sellerOverridden) {
        return {
          ok: false,
          errorBn: 'নিরাপত্তা গার্ডরেইল ট্রিগার হয়েছে — সরাসরি অনুমোদন সম্ভব নয়।',
          errorEn: 'Blocked by safety guardrail — cannot approve injected payload.',
        };
      }

      const merged: ParsedOrderDraft = { ...conv.parsedDraft, ...overrides };
      const product =
        db.products.find((p) => p.id === merged.productId) ??
        db.products.find((p) => p.nameEn.toLowerCase().includes(merged.productLabel.toLowerCase())) ??
        db.products[0];
      const variant = product.variants.find((v) => v.id === merged.variantId) ?? product.variants[0];
      const available = Math.max(0, variant.stock - variant.reserved);

      if (available < merged.qty) {
        return {
          ok: false,
          errorBn: `পর্যাপ্ত স্টক নেই! "${product.nameBn} (${variant.size})" এর মাত্র ${available}টি স্টক আছে।`,
          errorEn: `Insufficient stock! Only ${available} pcs left for "${product.nameEn} (${variant.size})".`,
        };
      }

      const customer = db.customers.find((c) => c.id === conv.customerId);
      const deliveryCharge = merged.district === 'Dhaka' ? 70 : 130;
      const subtotal = product.price * merged.qty;
      const total = subtotal + deliveryCharge;
      const ts = new Date().toISOString();
      const orderNum = `NX-${1061 + db.orders.length}`;
      const orderId = `ord-${Date.now().toString().slice(-6)}`;

      const risk = assessOrderRisk({
        customer,
        address: merged.address,
        district: merged.district,
        paymentMethod: merged.paymentMethod,
        total,
        phone: customer?.phone ?? '01700000000',
      });

      const newOrder: Order = {
        id: orderId,
        orderNumber: orderNum,
        customerId: conv.customerId,
        customerName: conv.customerName,
        customerPhone: customer?.phone ?? '01799887766',
        district: merged.district === 'Unknown' ? 'Dhaka' : merged.district,
        address: merged.address,
        channel: conv.channel,
        items: [
          {
            productId: product.id,
            variantId: variant.id,
            productNameBn: product.nameBn,
            productNameEn: product.nameEn,
            variantLabel: `${variant.color} / ${variant.size}`,
            qty: merged.qty,
            unitPrice: product.price,
          },
        ],
        subtotal,
        deliveryCharge,
        total,
        status: 'confirmed',
        paymentMethod: merged.paymentMethod,
        paymentStatus: merged.paymentMethod === 'COD' ? 'cod_pending' : 'pending',
        aiConfidence: merged.confidence,
        aiReasoningBn: merged.reasoningBn,
        aiReasoningEn: merged.reasoningEn,
        sourceMessage: conv.messages[0]?.text,
        sellerOverridden: overrides?.sellerOverridden,
        risk,
        createdAt: ts,
        updatedAt: ts,
      };

      setDb((prev) => {
        const products = prev.products.map((p) => {
          if (p.id !== product.id) return p;
          return {
            ...p,
            variants: p.variants.map((v) =>
              v.id === variant.id ? { ...v, reserved: v.reserved + merged.qty } : v
            ),
          };
        });

        const confirmTextBn = `ধন্যবাদ ${conv.customerName}! আপনার অর্ডার ${orderNum} (${merged.qty}x ${product.nameBn}, মোট ৳${total}) কনফার্ম ও স্টক রিজার্ভ হয়েছে।`;

        const conversations = prev.conversations.map((c) =>
          c.id === convId
            ? {
                ...c,
                status: 'resolved' as const,
                unread: false,
                parsedDraft: merged,
                messages: [
                  ...c.messages,
                  {
                    id: `msg-${Date.now()}`,
                    sender: 'seller' as const,
                    text: `[Simulated ${c.channel}] ${confirmTextBn}`,
                    timestamp: ts,
                  },
                ],
                updatedAt: ts,
              }
            : c
        );

        const approvals = prev.approvals.map((a) =>
          a.refId === convId && a.status === 'pending'
            ? { ...a, status: overrides?.sellerOverridden ? ('edited' as const) : ('approved' as const) }
            : a
        );

        const stockMovements = [
          {
            id: `stk-${Date.now()}`,
            productId: product.id,
            variantId: variant.id,
            delta: -merged.qty,
            type: 'reserve' as const,
            reasonBn: `${orderNum} অনুমোদনে স্টক সংরক্ষিত`,
            reasonEn: `Stock reserved on approval of ${orderNum}`,
            orderId,
            timestamp: ts,
          },
          ...prev.stockMovements,
        ];

        const customers = prev.customers.map((cu) =>
          cu.id === conv.customerId
            ? {
                ...cu,
                totalOrders: cu.totalOrders + 1,
                totalSpent: cu.totalSpent + total,
                dueAmount: merged.paymentMethod === 'COD' ? cu.dueAmount : cu.dueAmount + total,
              }
            : cu
        );

        let auditLog = appendAuditEntry(prev.auditLog, {
          actor: actorRole === 'admin' ? 'Admin Reviewer' : 'Apon Boutique (Seller)',
          role: actorRole,
          agent: 'Order Parser Agent',
          action: overrides?.sellerOverridden ? 'ORDER_EDITED_AND_APPROVED' : 'ORDER_APPROVED',
          entity: orderNum,
          before: 'draft_ai',
          after: `confirmed ${merged.qty}x ${product.nameEn} (৳${total})`,
        });

        auditLog = appendAuditEntry(auditLog, {
          actor: 'Inventory Guard Agent',
          role: 'system',
          agent: 'Inventory Guard Agent',
          action: 'STOCK_RESERVED',
          entity: `${product.id}:${variant.id}`,
          before: `reserved:${variant.reserved}`,
          after: `reserved:${variant.reserved + merged.qty} for ${orderNum}`,
        });

        return {
          ...prev,
          products,
          orders: [newOrder, ...prev.orders],
          customers,
          conversations,
          approvals,
          stockMovements,
          agents: prev.agents.map((a) =>
            a.id === 'ag-parser'
              ? {
                  ...a,
                  tasksHandled: a.tasksHandled + 1,
                  overrideCount: overrides?.sellerOverridden ? a.overrideCount + 1 : a.overrideCount,
                }
              : a.id === 'ag-inv'
              ? { ...a, tasksHandled: a.tasksHandled + 1 }
              : a
          ),
          auditLog,
          lastUpdated: ts,
        };
      });

      return { ok: true, order: newOrder };
    },
    [db.conversations, db.customers, db.orders.length, db.products]
  );

  const rejectConversationOrder = useCallback((convId: string, actorRole: Persona = 'seller') => {
    const ts = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === convId ? { ...c, status: 'resolved', unread: false, updatedAt: ts } : c
      ),
      approvals: prev.approvals.map((a) =>
        a.refId === convId && a.status === 'pending' ? { ...a, status: 'rejected' } : a
      ),
      agents: prev.agents.map((a) =>
        a.id === 'ag-parser' ? { ...a, overrideCount: a.overrideCount + 1 } : a
      ),
      auditLog: appendAuditEntry(prev.auditLog, {
        actor: actorRole === 'admin' ? 'Admin' : 'Apon Boutique (Seller)',
        role: actorRole,
        agent: 'Order Parser Agent',
        action: 'AI_DRAFT_REJECTED',
        entity: convId,
        before: 'needs_approval',
        after: 'rejected by seller',
      }),
      lastUpdated: ts,
    }));
  }, []);

  const sendCustomerReply = useCallback((convId: string, text: string, actorRole: Persona = 'seller') => {
    const ts = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === convId
          ? {
              ...c,
              unread: false,
              messages: [
                ...c.messages,
                { id: `msg-${Date.now()}`, sender: 'seller', text: `[Simulated] ${text}`, timestamp: ts },
              ],
              updatedAt: ts,
            }
          : c
      ),
      auditLog: appendAuditEntry(prev.auditLog, {
        actor: actorRole === 'admin' ? 'Admin' : 'Apon Boutique (Seller)',
        role: actorRole,
        agent: 'Customer Care Agent',
        action: 'CUSTOMER_NOTIFIED_SIM',
        entity: convId,
        before: 'draft',
        after: text.slice(0, 80),
      }),
      lastUpdated: ts,
    }));
  }, []);

  const verifyAndMatchPayment = useCallback(
    (orderId: string, trxId: string, amount: number, method: PaymentMethod, actorRole: Persona = 'seller') => {
      const order = db.orders.find((o) => o.id === orderId);
      if (!order) {
        return { status: 'mismatch' as const, messageBn: 'অর্ডার পাওয়া যায়নি', messageEn: 'Order not found' };
      }

      const rec = matchPaymentTrxId(
        trxId,
        amount,
        order.id,
        order.orderNumber,
        order.total,
        method,
        db.payments
      );

      const ts = new Date().toISOString();
      setDb((prev) => {
        const matched = rec.status === 'matched';
        const orders = prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                paymentMethod: method,
                paymentStatus: matched ? ('paid' as const) : ('mismatch' as const),
                trxId: rec.trxId,
                updatedAt: ts,
              }
            : o
        );

        const customers = matched
          ? prev.customers.map((c) =>
              c.id === order.customerId ? { ...c, dueAmount: Math.max(0, c.dueAmount - amount) } : c
            )
          : prev.customers;

        const auditLog = appendAuditEntry(prev.auditLog, {
          actor: actorRole === 'admin' ? 'Admin' : 'Apon Boutique (Seller)',
          role: actorRole,
          agent: 'Payment Reconciliation Agent',
          action: matched ? 'PAYMENT_MATCHED_SIM' : 'PAYMENT_MISMATCH_FLAGGED',
          entity: order.orderNumber,
          before: order.paymentStatus,
          after: `${rec.status} (${method} ${rec.trxId} ৳${amount})`,
        });

        return {
          ...prev,
          orders,
          customers,
          payments: [rec, ...prev.payments],
          agents: prev.agents.map((a) => (a.id === 'ag-pay' ? { ...a, tasksHandled: a.tasksHandled + 1 } : a)),
          auditLog,
          lastUpdated: ts,
        };
      });

      return {
        status: rec.status === 'matched' ? ('matched' as const) : rec.status === 'duplicate' ? ('duplicate' as const) : ('mismatch' as const),
        messageBn: rec.reasonBn,
        messageEn: rec.reasonEn,
      };
    },
    [db.orders, db.payments]
  );

  const bookSimulatedCourier = useCallback(
    (orderId: string, courier: CourierName, actorRole: Persona = 'seller') => {
      const order = db.orders.find((o) => o.id === orderId);
      if (!order) return undefined;
      const ts = new Date().toISOString();
      const prefix = courier === 'Pathao' ? 'PA' : courier === 'Steadfast' ? 'SF' : 'RX';
      const consignmentId = `${prefix}-${Math.floor(500000 + Math.random() * 499999)}`;

      const updatedOrder: Order = {
        ...order,
        status: 'shipped',
        courier,
        consignmentId,
        updatedAt: ts,
      };

      setDb((prev) => {
        const orders = prev.orders.map((o) => (o.id === orderId ? updatedOrder : o));
        const shipment = {
          id: `ship-${Date.now()}`,
          orderId: order.id,
          orderNumber: order.orderNumber,
          courier,
          consignmentId,
          zone: (order.district === 'Dhaka' ? 'inside_dhaka' : 'outside_dhaka') as 'inside_dhaka' | 'outside_dhaka',
          deliveryCharge: order.deliveryCharge,
          codAmount: order.paymentMethod === 'COD' && order.paymentStatus !== 'paid' ? order.total : 0,
          codCollected: false,
          status: 'booked' as const,
          timeline: [
            {
              labelBn: `${courier} কুরিয়ার বুকড (ডেমো) — ${consignmentId}`,
              labelEn: `${courier} booked (Simulated) — ${consignmentId}`,
              time: ts,
            },
          ],
        };

        // Also notify customer in matching thread if present
        const conversations = prev.conversations.map((c) =>
          c.customerId === order.customerId
            ? {
                ...c,
                messages: [
                  ...c.messages,
                  {
                    id: `msg-${Date.now()}`,
                    sender: 'seller' as const,
                    text: `[Simulated ${c.channel}] আপনার অর্ডার ${order.orderNumber} ${courier}-এ বুক করা হয়েছে। ট্র্যাকিং: ${consignmentId}`,
                    timestamp: ts,
                  },
                ],
                updatedAt: ts,
              }
            : c
        );

        const auditLog = appendAuditEntry(prev.auditLog, {
          actor: actorRole === 'admin' ? 'Admin' : 'Apon Boutique (Seller)',
          role: actorRole,
          agent: 'Logistics & Risk Agent',
          action: 'COURIER_BOOKED_SIM',
          entity: order.orderNumber,
          before: order.status,
          after: `shipped via ${courier} (${consignmentId}) [Simulated]`,
        });

        return {
          ...prev,
          orders,
          shipments: [shipment, ...prev.shipments],
          conversations,
          agents: prev.agents.map((a) => (a.id === 'ag-log' ? { ...a, tasksHandled: a.tasksHandled + 1 } : a)),
          auditLog,
          lastUpdated: ts,
        };
      });

      return updatedOrder;
    },
    [db.orders]
  );

  const markOrderDelivered = useCallback((orderId: string, actorRole: Persona = 'seller') => {
    const ts = new Date().toISOString();
    setDb((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;
      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: 'delivered', paymentStatus: 'paid', updatedAt: ts }
            : o
        ),
        shipments: prev.shipments.map((s) =>
          s.orderId === orderId
            ? {
                ...s,
                status: 'delivered',
                codCollected: true,
                timeline: [
                  ...s.timeline,
                  { labelBn: 'ডেলিভারি সম্পন্ন (ডেমো)', labelEn: 'Delivered (Simulated)', time: ts },
                ],
              }
            : s
        ),
        products: prev.products.map((p) => {
          const item = target.items.find((i) => i.productId === p.id);
          if (!item) return p;
          return {
            ...p,
            variants: p.variants.map((v) =>
              v.id === item.variantId
                ? {
                    ...v,
                    stock: Math.max(0, v.stock - item.qty),
                    reserved: Math.max(0, v.reserved - item.qty),
                  }
                : v
            ),
          };
        }),
        auditLog: appendAuditEntry(prev.auditLog, {
          actor: actorRole === 'admin' ? 'Admin' : 'Apon Boutique (Seller)',
          role: actorRole,
          agent: 'Logistics & Risk Agent',
          action: 'ORDER_DELIVERED_SIM',
          entity: target.orderNumber,
          before: target.status,
          after: 'delivered & payment settled (Simulated)',
        }),
        lastUpdated: ts,
      };
    });
  }, []);

  const adjustVariantStock = useCallback(
    (productId: string, variantId: string, delta: number, reasonBn: string, reasonEn: string) => {
      const ts = new Date().toISOString();
      setDb((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId
            ? {
                ...p,
                variants: p.variants.map((v) =>
                  v.id === variantId ? { ...v, stock: Math.max(0, v.stock + delta) } : v
                ),
              }
            : p
        ),
        stockMovements: [
          {
            id: `stk-${Date.now()}`,
            productId,
            variantId,
            delta,
            type: delta >= 0 ? 'restock' : 'release',
            reasonBn,
            reasonEn,
            timestamp: ts,
          },
          ...prev.stockMovements,
        ],
        auditLog: appendAuditEntry(prev.auditLog, {
          actor: 'Apon Boutique (Seller)',
          role: 'seller',
          agent: 'Inventory Guard Agent',
          action: 'STOCK_ADJUSTED',
          entity: `${productId}:${variantId}`,
          before: 'prev_stock',
          after: `delta ${delta >= 0 ? '+' : ''}${delta} (${reasonEn})`,
        }),
        lastUpdated: ts,
      }));
    },
    []
  );

  const addProduct = useCallback((product: Product) => {
    const ts = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      products: [product, ...prev.products],
      auditLog: appendAuditEntry(prev.auditLog, {
        actor: 'Apon Boutique (Seller)',
        role: 'seller',
        agent: 'Inventory Guard Agent',
        action: 'PRODUCT_CREATED',
        entity: product.id,
        before: 'none',
        after: `${product.nameEn} (৳${product.price})`,
      }),
      lastUpdated: ts,
    }));
  }, []);

  const approveLiveComment = useCallback(
    (sessionId: string, commentId: string) => {
      const session = db.liveSessions.find((s) => s.id === sessionId);
      const comment = session?.comments.find((c) => c.id === commentId);
      if (!session || !comment || !comment.detectedOrder) return { ok: false };

      const draft = comment.detectedOrder;
      const product = db.products.find((p) => p.id === draft.productId) ?? db.products[0];
      const variant = product.variants.find((v) => v.id === draft.variantId) ?? product.variants[0];
      const available = Math.max(0, variant.stock - variant.reserved);
      const ts = new Date().toISOString();

      if (available < draft.qty) {
        setDb((prev) => ({
          ...prev,
          liveSessions: prev.liveSessions.map((s) =>
            s.id === sessionId
              ? {
                  ...s,
                  comments: s.comments.map((c) =>
                    c.id === commentId ? { ...c, status: 'sold_out' } : c
                  ),
                }
              : s
          ),
        }));
        return { ok: false, soldOut: true };
      }

      const orderNumber = `NX-${1061 + db.orders.length}`;
      const orderId = `ord-${Date.now().toString().slice(-6)}`;
      const deliveryCharge = draft.district === 'Dhaka' ? 70 : 130;
      const subtotal = product.price * draft.qty;
      const total = subtotal + deliveryCharge;

      const newOrder: Order = {
        id: orderId,
        orderNumber,
        customerId: 'cust-02',
        customerName: comment.author,
        customerPhone: '01712345678',
        district: draft.district === 'Unknown' ? 'Dhaka' : draft.district,
        address: draft.address,
        channel: 'fb_live',
        items: [
          {
            productId: product.id,
            variantId: variant.id,
            productNameBn: product.nameBn,
            productNameEn: product.nameEn,
            variantLabel: `${variant.color} / ${variant.size}`,
            qty: draft.qty,
            unitPrice: product.price,
          },
        ],
        subtotal,
        deliveryCharge,
        total,
        status: 'confirmed',
        paymentMethod: draft.paymentMethod,
        paymentStatus: draft.paymentMethod === 'COD' ? 'cod_pending' : 'pending',
        aiConfidence: draft.confidence,
        aiReasoningBn: draft.reasoningBn,
        aiReasoningEn: draft.reasoningEn,
        sourceMessage: comment.text,
        risk: assessOrderRisk({
          address: draft.address,
          district: draft.district,
          paymentMethod: draft.paymentMethod,
          total,
          phone: '01712345678',
        }),
        createdAt: ts,
        updatedAt: ts,
      };

      setDb((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        products: prev.products.map((p) =>
          p.id === product.id
            ? {
                ...p,
                variants: p.variants.map((v) =>
                  v.id === variant.id ? { ...v, reserved: v.reserved + draft.qty } : v
                ),
              }
            : p
        ),
        liveSessions: prev.liveSessions.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                comments: s.comments.map((c) =>
                  c.id === commentId ? { ...c, status: 'approved' } : c
                ),
              }
            : s
        ),
        auditLog: appendAuditEntry(prev.auditLog, {
          actor: 'Apon Boutique (Seller)',
          role: 'seller',
          agent: 'Inventory Guard Agent',
          action: 'LIVE_COMMENT_ORDER_RESERVED',
          entity: orderNumber,
          before: 'live_comment',
          after: `${comment.author} • ${draft.qty}x ${product.nameEn}`,
        }),
        lastUpdated: ts,
      }));

      return { ok: true, order: newOrder };
    },
    [db.liveSessions, db.orders.length, db.products]
  );

  const addLiveComment = useCallback(
    (sessionId: string, author: string, text: string) => {
      const detected = parseBanglishOrder(text, db.products);
      const ts = new Date().toISOString();
      setDb((prev) => ({
        ...prev,
        liveSessions: prev.liveSessions.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                comments: [
                  ...s.comments,
                  {
                    id: `lc-${Date.now()}`,
                    author,
                    text,
                    timestamp: ts,
                    detectedOrder: detected.injectionBlocked ? undefined : detected,
                    status: 'new',
                    replyDraftBn: `${author} আপু/ভাইয়া, আপনার কমেন্ট পাওয়া গেছে! স্টক রিজার্ভের জন্য কিউতে আছে।`,
                    replyDraftEn: `${author}, comment received! Queued for FIFO stock reservation.`,
                  },
                ],
              }
            : s
        ),
        lastUpdated: ts,
      }));
    },
    [db.products]
  );

  const addPostDraft = useCallback((draft: PostDraft) => {
    const ts = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      posts: [draft, ...prev.posts],
      agents: prev.agents.map((a) => (a.id === 'ag-content' ? { ...a, tasksHandled: a.tasksHandled + 1 } : a)),
      auditLog: appendAuditEntry(prev.auditLog, {
        actor: 'Content Agent',
        role: 'system',
        agent: 'Content Agent',
        action: 'AI_POST_DRAFTED',
        entity: draft.id,
        before: 'none',
        after: `Tone ${draft.tone} for ${draft.productId}`,
      }),
      lastUpdated: ts,
    }));
  }, []);

  const updatePostStatus = useCallback((postId: string, status: PostDraft['status']) => {
    const ts = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              status,
              reach: status === 'published_sim' ? p.reach ?? 1240 : p.reach,
              reactions: status === 'published_sim' ? p.reactions ?? 86 : p.reactions,
              commentsCount: status === 'published_sim' ? p.commentsCount ?? 14 : p.commentsCount,
              ordersGenerated: status === 'published_sim' ? p.ordersGenerated ?? 3 : p.ordersGenerated,
            }
          : p
      ),
      auditLog: appendAuditEntry(prev.auditLog, {
        actor: 'Apon Boutique (Seller)',
        role: 'seller',
        agent: 'Content Agent',
        action: status === 'published_sim' ? 'POST_PUBLISHED_SIM' : 'POST_APPROVED',
        entity: postId,
        before: 'ai_draft',
        after: status,
      }),
      lastUpdated: ts,
    }));
  }, []);

  const recordABWinner = useCallback((testId: string, winner: 'A' | 'B') => {
    const ts = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      abTests: prev.abTests.map((t) => (t.id === testId ? { ...t, winner } : t)),
      memories: [
        {
          id: `mem-ab-${Date.now()}`,
          scope: 'seller',
          key: `ab_winner_${testId}`,
          labelBn: 'A/B পরীক্ষা জয়ী',
          labelEn: 'A/B Test Winner',
          valueBn: `পরীক্ষা ${testId}-এ ভ্যারিয়েন্ট ${winner} জয়ী হয়েছে`,
          valueEn: `Variant ${winner} won test ${testId}`,
        },
        ...prev.memories,
      ],
      lastUpdated: ts,
    }));
  }, []);

  const requestResellerPayout = useCallback((resellerId: string) => {
    const ts = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      resellers: prev.resellers.map((r) => (r.id === resellerId ? { ...r, payoutRequested: true } : r)),
      auditLog: appendAuditEntry(prev.auditLog, {
        actor: 'Reseller Portal',
        role: 'reseller',
        agent: 'Reseller Agent',
        action: 'PAYOUT_REQUESTED_SIM',
        entity: resellerId,
        before: 'pending',
        after: 'payout_requested (Simulated)',
      }),
      lastUpdated: ts,
    }));
  }, []);

  const approveResellerPayout = useCallback((resellerId: string) => {
    const ts = new Date().toISOString();
    setDb((prev) => {
      const r = prev.resellers.find((x) => x.id === resellerId);
      if (!r) return prev;
      return {
        ...prev,
        resellers: prev.resellers.map((x) =>
          x.id === resellerId
            ? {
                ...x,
                commissionPaid: x.commissionPaid + x.pendingPayout,
                pendingPayout: 0,
                payoutRequested: false,
              }
            : x
        ),
        auditLog: appendAuditEntry(prev.auditLog, {
          actor: 'Apon Boutique (Seller)',
          role: 'seller',
          agent: 'Reseller Agent',
          action: 'PAYOUT_APPROVED_SIM',
          entity: resellerId,
          before: `pending:৳${r.pendingPayout}`,
          after: 'settled (Simulated)',
        }),
        lastUpdated: ts,
      };
    });
  }, []);

  const upsertKnowledgeDoc = useCallback((doc: KnowledgeDoc) => {
    const ts = new Date().toISOString();
    setDb((prev) => {
      const exists = prev.knowledgeBase.some((d) => d.id === doc.id);
      return {
        ...prev,
        knowledgeBase: exists
          ? prev.knowledgeBase.map((d) => (d.id === doc.id ? doc : d))
          : [doc, ...prev.knowledgeBase],
        auditLog: appendAuditEntry(prev.auditLog, {
          actor: 'Apon Boutique (Seller)',
          role: 'seller',
          agent: 'Customer Care Agent',
          action: exists ? 'KB_DOC_UPDATED' : 'KB_DOC_CREATED',
          entity: doc.id,
          before: exists ? 'previous' : 'none',
          after: doc.titleEn,
        }),
        lastUpdated: ts,
      };
    });
  }, []);

  const deleteKnowledgeDoc = useCallback((docId: string) => {
    setDb((prev) => ({
      ...prev,
      knowledgeBase: prev.knowledgeBase.filter((d) => d.id !== docId),
    }));
  }, []);

  const upsertMemoryItem = useCallback((item: MemoryItem) => {
    setDb((prev) => {
      const exists = prev.memories.some((m) => m.id === item.id);
      return {
        ...prev,
        memories: exists ? prev.memories.map((m) => (m.id === item.id ? item : m)) : [item, ...prev.memories],
      };
    });
  }, []);

  const deleteMemoryItem = useCallback((memId: string) => {
    setDb((prev) => ({
      ...prev,
      memories: prev.memories.filter((m) => m.id !== memId),
    }));
  }, []);

  const toggleWorkflow = useCallback((wfId: string) => {
    const ts = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      workflows: prev.workflows.map((w) => (w.id === wfId ? { ...w, enabled: !w.enabled } : w)),
      auditLog: appendAuditEntry(prev.auditLog, {
        actor: 'Seller / Admin',
        role: 'seller',
        agent: 'Orchestrator Agent',
        action: 'WORKFLOW_TOGGLED',
        entity: wfId,
        before: 'toggled',
        after: 'updated',
      }),
      lastUpdated: ts,
    }));
  }, []);

  const runWorkflowNow = useCallback((wfId: string) => {
    const ts = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      workflows: prev.workflows.map((w) =>
        w.id === wfId
          ? {
              ...w,
              runsCount: w.runsCount + 1,
              lastRunAt: ts,
              lastOutcomeBn: 'ম্যানুয়াল টেস্ট রান সম্পন্ন',
              lastOutcomeEn: 'Manual test run completed',
            }
          : w
      ),
      auditLog: appendAuditEntry(prev.auditLog, {
        actor: 'Seller / Admin',
        role: 'seller',
        agent: 'Orchestrator Agent',
        action: 'WORKFLOW_EXECUTED',
        entity: wfId,
        before: 'idle',
        after: 'manual test run succeeded',
      }),
      lastUpdated: ts,
    }));
  }, []);

  const resolveApproval = useCallback(
    (approvalId: string, decision: 'approved' | 'edited' | 'rejected') => {
      const item = db.approvals.find((a) => a.id === approvalId);
      if (!item) return;

      if (item.type === 'order_parse' && item.refId) {
        if (decision === 'rejected') {
          rejectConversationOrder(item.refId);
          return;
        }
        if (decision === 'approved') {
          approveConversationOrder(item.refId);
          return;
        }
      }

      if (item.type === 'fb_post' && item.refId) {
        updatePostStatus(item.refId, decision === 'rejected' ? 'ai_draft' : 'approved');
      }

      const ts = new Date().toISOString();
      setDb((prev) => ({
        ...prev,
        approvals: prev.approvals.map((a) => (a.id === approvalId ? { ...a, status: decision } : a)),
        auditLog: appendAuditEntry(prev.auditLog, {
          actor: 'Apon Boutique (Seller)',
          role: 'seller',
          agent: item.agentName,
          action: `APPROVAL_${decision.toUpperCase()}`,
          entity: item.id,
          before: 'pending',
          after: decision,
        }),
        lastUpdated: ts,
      }));
    },
    [approveConversationOrder, db.approvals, rejectConversationOrder, updatePostStatus]
  );

  const toggleAgent = useCallback((agentId: string) => {
    const ts = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      agents: prev.agents.map((a) => (a.id === agentId ? { ...a, enabled: !a.enabled } : a)),
      auditLog: appendAuditEntry(prev.auditLog, {
        actor: 'Platform Admin',
        role: 'admin',
        agent: 'Governance & Safety Agent',
        action: 'AGENT_TOGGLED',
        entity: agentId,
        before: 'toggled',
        after: 'enabled state changed',
      }),
      lastUpdated: ts,
    }));
  }, []);

  const setAgentAutonomy = useCallback((agentId: string, autonomy: AgentConfig['autonomy']) => {
    const ts = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      agents: prev.agents.map((a) => (a.id === agentId ? { ...a, autonomy } : a)),
      auditLog: appendAuditEntry(prev.auditLog, {
        actor: 'Platform Admin',
        role: 'admin',
        agent: 'Governance & Safety Agent',
        action: 'AGENT_AUTONOMY_CHANGED',
        entity: agentId,
        before: 'previous',
        after: autonomy,
      }),
      lastUpdated: ts,
    }));
  }, []);

  const toggleFeatureFlag = useCallback((flagId: string) => {
    const ts = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      featureFlags: prev.featureFlags.map((f) => (f.id === flagId ? { ...f, enabled: !f.enabled } : f)),
      auditLog: appendAuditEntry(prev.auditLog, {
        actor: 'Platform Admin',
        role: 'admin',
        agent: 'Governance & Safety Agent',
        action: 'FEATURE_FLAG_TOGGLED',
        entity: flagId,
        before: 'toggled',
        after: 'flag updated',
      }),
      lastUpdated: ts,
    }));
  }, []);

  const anonymizeCustomer = useCallback((customerId: string, actorRole: Persona = 'admin') => {
    const ts = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId
          ? {
              ...c,
              name: `Anonymized Buyer (${c.id})`,
              phone: '017****00',
              area: 'Redacted per privacy request',
              notes: 'PII erased',
              consentMarketing: false,
              anonymized: true,
            }
          : c
      ),
      auditLog: appendAuditEntry(prev.auditLog, {
        actor: actorRole === 'admin' ? 'Platform Admin' : 'Apon Boutique (Seller)',
        role: actorRole,
        agent: 'Governance & Safety Agent',
        action: 'CUSTOMER_PII_ANONYMIZED',
        entity: customerId,
        before: 'active_pii',
        after: 'erased_and_anonymized',
      }),
      lastUpdated: ts,
    }));
  }, []);

  const toggleCustomerConsent = useCallback((customerId: string) => {
    const ts = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId ? { ...c, consentMarketing: !c.consentMarketing } : c
      ),
      lastUpdated: ts,
    }));
  }, []);

  const askKbPreview = useCallback(
    (query: string, customerName?: string) => answerFromKnowledgeBase(query, db.knowledgeBase, customerName),
    [db.knowledgeBase]
  );

  const exportJSON = useCallback(() => JSON.stringify(db, null, 2), [db]);

  const exportCSV = useCallback(
    (table: 'orders' | 'products' | 'customers' | 'audit') => {
      const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      if (table === 'orders') {
        const header = 'OrderNumber,Customer,District,Channel,PaymentMethod,PaymentStatus,Status,TotalBDT,RiskScore,CreatedAt';
        const rows = db.orders.map((o) =>
          [o.orderNumber, o.customerName, o.district, o.channel, o.paymentMethod, o.paymentStatus, o.status, o.total, o.risk.score, o.createdAt].map(esc).join(',')
        );
        return [header, ...rows].join('\n');
      }
      if (table === 'products') {
        const header = 'ID,NameEn,NameBn,Category,PriceBDT,WholesaleBDT,TotalStock,Reserved';
        const rows = db.products.map((p) => {
          const stk = p.variants.reduce((s, v) => s + v.stock, 0);
          const res = p.variants.reduce((s, v) => s + v.reserved, 0);
          return [p.id, p.nameEn, p.nameBn, p.category, p.price, p.wholesalePrice, stk, res].map(esc).join(',');
        });
        return [header, ...rows].join('\n');
      }
      if (table === 'customers') {
        const header = 'ID,Name,District,TotalOrders,TotalSpentBDT,DueBDT,ConsentMarketing';
        const rows = db.customers.map((c) =>
          [c.id, c.name, c.district, c.totalOrders, c.totalSpent, c.dueAmount, c.consentMarketing].map(esc).join(',')
        );
        return [header, ...rows].join('\n');
      }
      const header = 'Seq,Timestamp,Actor,Role,Agent,Action,Entity,After,PrevHash,Hash';
      const rows = db.auditLog.map((a) =>
        [a.seq, a.timestamp, a.actor, a.role, a.agent, a.action, a.entity, a.after, a.prevHash, a.hash].map(esc).join(',')
      );
      return [header, ...rows].join('\n');
    },
    [db]
  );

  return (
    <StoreContext.Provider
      value={{
        db,
        resetDatabase,
        receiveIncomingMessage,
        approveConversationOrder,
        rejectConversationOrder,
        sendCustomerReply,
        verifyAndMatchPayment,
        bookSimulatedCourier,
        markOrderDelivered,
        adjustVariantStock,
        addProduct,
        approveLiveComment,
        addLiveComment,
        addPostDraft,
        updatePostStatus,
        recordABWinner,
        requestResellerPayout,
        approveResellerPayout,
        upsertKnowledgeDoc,
        deleteKnowledgeDoc,
        upsertMemoryItem,
        deleteMemoryItem,
        toggleWorkflow,
        runWorkflowNow,
        resolveApproval,
        toggleAgent,
        setAgentAutonomy,
        toggleFeatureFlag,
        anonymizeCustomer,
        toggleCustomerConsent,
        askKbPreview,
        exportJSON,
        exportCSV,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
