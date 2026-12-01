export const MASTER_PROMPT_TEXT = `NEXORA — AI Social Commerce Platform PRD
Master build prompt for an AI-native web app for Bangladeshi home-based Facebook sellers.

1. Product Vision
Millions of Bangladeshi home-based sellers (many are women entrepreneurs) run their business through Facebook pages, Messenger, WhatsApp and live selling. They lose money to messy chats, double-selling, missed orders, fake COD orders, manual payment checking and no records. NEXORA is their AI operations co-pilot: it turns chaotic chat and live-comment orders into structured, tracked, delivered and paid orders, in Bangla and English. Primary user: a home-based seller with a mid-range Android phone and basic literacy. Success means a seller can run a full day of orders, stock, payments and delivery from one simple app, with AI doing the repetitive work and the seller approving every important decision.

2. Global Requirements
• Stack: React + Vite + TypeScript + Tailwind + shadcn/ui; use the builder's built-in backend (database + edge functions) where available. Use Lovable AI / the built-in AI gateway for AI calls. If AI is unavailable, fall back to deterministic rule-based logic so the app NEVER breaks and needs no API key.
• EVERYTHING is publicly reachable with NO login wall. Role simulation uses a visible "Switch persona" control (Seller / Reseller / Admin), not real authentication. In /security explain how real auth (email/phone OTP + RBAC + row-level security) would be enabled in production.
• Bilingual: Bangla (default) and English toggle on every page, persisted. Noto Sans Bengali font. Currency ৳. All key UI labels, AI replies and generated posts support both languages.
• Honesty: every external integration (WhatsApp, Facebook/Messenger, bKash, Nagad, Pathao, Steadfast, RedX) is a clearly labelled SIMULATED adapter with a "Simulated for demo / ডেমো" badge and a documented interface for real integration. Never claim real money movement or real messages were sent.
• Seed realistic data: 25 products (kurti, saree, panjabi, skincare, pickles, handmade items), 30 customers with Bangladeshi names and districts, 60 orders across all statuses, 8 resellers, 3 live sessions, 40 conversations (Bangla, English and Banglish mixed). No lorem ipsum anywhere. No dead links, no empty pages.
• Persistent top navigation and footer linking ALL routes. Home page has a "Guided Demo Tour" button that walks through the main flow in 6 steps.

2B. UI/UX Design Direction
• Audience: home-based seller, one-handed, mid-range Android phone. Mobile-first, fully responsive across three layouts:
  - PHONE (360–639px): single column, bottom tab navigation (Home, Inbox, Stock, Payments, More), cards stacked, tables become card lists.
  - TABLET (640–1023px): two-column grids, collapsible icon sidebar instead of bottom tabs, touch-friendly sizes kept.
  - LAPTOP/DESKTOP (≥1024px): full sidebar, 2–3 column dashboard, data tables, max content width ~1280px.
• No horizontal scrolling at any width from 360px to 1920px; images, diagrams (ERD, architecture) and slides scale or scroll inside their own container; /presentation and /pitchdeck slides stay readable on phone (swipe) and laptop (keyboard). One primary action per screen. Familiar patterns like WhatsApp/bKash apps.
• Visual style: trustworthy and warm, not corporate. Deep green primary, warm orange for primary action buttons, off-white background, soft rounded cards. Body text ≥16px, touch targets ≥48px, icon + text labels together, never icon-only.
• Approval Card pattern used everywhere an AI proposes something: what the AI understood, confidence badge (green ≥80%, amber 50–79%, red <50%), short reasoning, and Approve / Edit / Reject buttons. Always label AI output "AI draft / এআই খসড়া" and integrations "Simulated for demo / ডেমো।"
• Plain-language explanations for risk scores and agent decisions; never show a bare number.
• Every page has designed loading skeletons, helpful empty states with a next action, and friendly error states in both languages.
• Home page: hero with a one-line value proposition, prominent "Guided Demo Tour" button, persona switcher visible on every page.
• Microinteractions: subtle confirmation animation on approve, toast messages in the selected language, no heavy animation that hurts low-end devices.
• Accessibility: WCAG AA contrast, visible focus states, keyboard navigable, aria-labels in both languages.

2C. Quality Bar, Differentiators and Verifiable Evidence
• Depth over breadth: every page must read and write real persisted data (database), not hardcoded mock screens.
• Golden path first: Banglish message arrives → AI parses → seller approves → stock reserved → payment matched → courier booked (simulated) → customer notified → audit entry written → dashboard numbers update.
• Differentiator 1, Banglish intelligence: handle romanized Bangla, Bangla script, English and mixed text, with typos and slang + visible Parser Test Suite (20 realistic messages, pass/fail shown on /admin).
• Differentiator 2, Smart Restock: forecast demand per product from sales velocity, recent trend and Bangladeshi seasonal events (Eid, Pohela Boishakh, Puja, wedding season), suggest reorder quantity and timing with plain-language reason. Suggest only; seller approves. State clearly it is an estimate.
• Differentiator 3, COD protection: fake-order risk explained in plain words, with suggested action such as advance bKash payment or confirmation call, never auto-blocking.
• Differentiator 4, low-bandwidth friendly: lightweight pages, lazy-loaded images, usable on slow mobile data, with a visible "data saver" mode.
• Evaluation evidence: /admin shows an AI Evaluation panel (parser accuracy on test suite, share of AI drafts approved without edit, seller override rate, response-grounding check).
• Judging map: /docs includes a "Judging Criteria Map" linking each criterion to the exact route or feature.

3. Routes (all public)
/ (landing + tour), /app (seller workspace), /demo-user (pre-filled seller journey), /demo-admin (pre-filled admin journey), /admin, /data, /security, /architecture, /presentation, /pitchdeck, /audit, /docs, /prompt.

4. Core Modules (/app)
1. Dashboard | 2. Unified Order Inbox | 3. Inventory | 4. Payment Tracking | 5. Shipping Coordination | 6. AI Post Studio | 7. Live Selling Mode | 8. Customer Messaging | 9. Customer CRM | 10. Reseller Management | 11. Reports | 12. Growth Coach (Post Performance, Trend & Occasion Radar, Improvement Plan, A/B idea tracker).

5. AI-Native Design
• Multi-agent system: Orchestrator + Order Parser, Inventory Guard, Payment Reconciliation, Content, Customer Care, Logistics & Risk, Reseller, Growth Coach, Governance & Safety.
• Memory (Seller / Customer / Conversation), Knowledge Base (bilingual, cited), Workflow Automation (8+ workflows), Approval Center.

6. Responsible AI & Data Sovereignty
• Human-in-the-loop for money, refunds, blocking & bulk messaging. Fairness (no protected traits), prompt-injection defense (untrusted data), PII masking for non-owner roles, data export/delete, Bangladesh-resident hosting architecture.

7. Admin, Governance, Data, Security, Audit, Architecture, Decks & Docs
• /admin, /demo-admin, /demo-user, /data, /security, /audit (hash-chained + integrity check), /architecture (diagrams), /presentation (10 slides), /pitchdeck (10 slides), /docs (with Judging Criteria Map).`;
