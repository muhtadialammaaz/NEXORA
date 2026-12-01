# NEXORA — AI Social Commerce Operations Co-Pilot

Bilingual (**Bangla default + English**) AI-native operations web application built for Bangladeshi home-based Facebook, Messenger, and WhatsApp sellers.

## Key Capabilities
- **No Login Wall & Persona Switcher**: Publicly reachable across all 13 routes with instant `Seller / Reseller / Admin` simulation.
- **Banglish Order Intelligence (`/app?tab=inbox` & `/admin`)**: Deterministic NLP parser supporting Bangla script, romanized Banglish (`"ami 2ta red kurti nibo"`, `"ek dojon"`, `"kal e lagbe"`), English, and typos — verified live by a **20-case Parser Test Suite** in `/admin`.
- **Golden Path End-to-End (`/demo-user`)**: Incoming chat → AI parse → Seller approval → Variant stock reservation → Simulated bKash/Nagad TrxID matching → Fair COD risk check & simulated Pathao/Steadfast/RedX booking → Hash-chained audit entry.
- **12 Workspace Modules (`/app`)**: Dashboard, Unified Order Inbox, Approval Center, Inventory & Smart Restock (seasonal estimates), Payment Tracking, Shipping & Fair COD Risk, Live Selling FIFO Queue, AI Post Studio, Growth Coach, Customer Care (KB-grounded with citations), Customer CRM (with role-based PII masking), Reseller Portal (5%/8%/12% tiers), Reports, AI Agents, Memory, and 8 Workflow Automations.
- **Responsible AI & Governance**: Prompt-injection defense (customer messages treated as untrusted data), human-in-the-loop gates on money/refunds/bulk messaging, tamper-evident hash-chained audit log (`/audit`), ERD & data exports (`/data`), security/RBAC plan (`/security`), architecture diagrams (`/architecture`), 10-slide presentation (`/presentation`), 10-slide pitch deck (`/pitchdeck`), and Judging Criteria Map (`/docs`).

## Seeded Demo Dataset
- **25** Bangladeshi social-commerce products (kurti, saree, panjabi, skincare, pickles, handmade items)
- **30** customers across Bangladeshi districts
- **60** orders across all lifecycle statuses
- **8** resellers, **3** live selling sessions, **40** Bangla/English/Banglish conversations

> **Honesty Notice**: WhatsApp, Messenger, Facebook Comments/Live, bKash, Nagad, Pathao, Steadfast, and RedX integrations are clearly labeled **Simulated for demo / ডেমো**. No real money movement or external messages occur.

## Local Development
```bash
npm install
npm run dev
npm run build
```
