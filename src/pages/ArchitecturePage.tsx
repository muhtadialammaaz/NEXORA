import React from 'react';
import { Cpu, Layers, Server } from 'lucide-react';
import { Badge, Card } from '@/components/ui/primitives';
import { useUI } from '@/lib/i18n';

export const ArchitecturePage: React.FC = () => {
  const { t } = useUI();

  return (
    <div className="space-y-6">
      <div>
        <Badge tone="blue">{t('সিস্টেম আর্কিটেকচার (/architecture)', 'System Architecture')}</Badge>
        <h1 className="mt-1 text-2xl font-bold text-[#1A241E]">
          {t('নেক্সোরা আর্কিটেকচার, এজেন্ট ইন্টারঅ্যাকশন ও অর্ডার সিকোয়েন্স', 'NEXORA System Architecture, Agent Mesh & Order Sequence')}
        </h1>
      </div>

      {/* 1. System Diagram */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2 font-bold text-[#1B5E3F]">
          <Layers className="h-5 w-5" />
          <h2>{t('১. সিস্টেম ও অ্যাডাপ্টার আর্কিটেকচার', '1. System & Simulated Adapter Architecture')}</h2>
        </div>
        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 900 280"
            className="w-full min-w-[580px] h-auto rounded-xl border border-[#E2DDD3] bg-[#FAF8F4]"
            role="img"
            aria-label="System Architecture Diagram"
          >
            <rect x="20" y="30" width="190" height="210" rx="14" fill="#FFFFFF" stroke="#1B5E3F" strokeWidth="2" />
            <text x="35" y="58" fill="#1B5E3F" fontWeight="bold" fontSize="13">Frontend (React + Vite)</text>
            <text x="35" y="84" fill="#2D3831" fontSize="11">• Mobile-first (360px–1920px)</text>
            <text x="35" y="106" fill="#2D3831" fontSize="11">• Bilingual (Noto Sans Bengali)</text>
            <text x="35" y="128" fill="#2D3831" fontSize="11">• Data Saver Mode</text>
            <text x="35" y="150" fill="#2D3831" fontSize="11">• Approval Card UX</text>
            <text x="35" y="172" fill="#2D3831" fontSize="11">• Persona Switcher (No login)</text>

            <rect x="255" y="30" width="210" height="210" rx="14" fill="#EEF5F0" stroke="#1B5E3F" strokeWidth="2" />
            <text x="270" y="58" fill="#1B5E3F" fontWeight="bold" fontSize="13">AI Agent Layer (10 Agents)</text>
            <text x="270" y="84" fill="#2D3831" fontSize="11">• Orchestrator Router</text>
            <text x="270" y="106" fill="#2D3831" fontSize="11">• Banglish Order Parser</text>
            <text x="270" y="128" fill="#2D3831" fontSize="11">• Inventory Guard & Restock</text>
            <text x="270" y="150" fill="#2D3831" fontSize="11">• Payment, Logistics & Risk</text>
            <text x="270" y="172" fill="#2D3831" fontSize="11">• Care (KB), Growth & Safety</text>
            <text x="270" y="200" fill="#E86A24" fontWeight="bold" fontSize="11">Deterministic Fallback Ready</text>

            <rect x="510" y="30" width="175" height="210" rx="14" fill="#FFFFFF" stroke="#1B5E3F" strokeWidth="2" />
            <text x="525" y="58" fill="#1B5E3F" fontWeight="bold" fontSize="13">Persisted Data Store</text>
            <text x="525" y="84" fill="#2D3831" fontSize="11">• 25 Products + Variants</text>
            <text x="525" y="106" fill="#2D3831" fontSize="11">• 30 Customers + Consent</text>
            <text x="525" y="128" fill="#2D3831" fontSize="11">• 60 Orders + Shipments</text>
            <text x="525" y="150" fill="#2D3831" fontSize="11">• KB + 3-Tier Memory</text>
            <text x="525" y="172" fill="#2D3831" fontSize="11">• Hash-Chained Audit Log</text>

            <rect x="720" y="30" width="160" height="210" rx="14" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
            <text x="733" y="58" fill="#92400E" fontWeight="bold" fontSize="13">Integration Adapters</text>
            <text x="733" y="84" fill="#2D3831" fontSize="11">• WhatsApp (Simulated)</text>
            <text x="733" y="106" fill="#2D3831" fontSize="11">• Messenger/FB (Sim)</text>
            <text x="733" y="128" fill="#2D3831" fontSize="11">• bKash / Nagad (Sim)</text>
            <text x="733" y="150" fill="#2D3831" fontSize="11">• Pathao / Steadfast (Sim)</text>
            <text x="733" y="172" fill="#2D3831" fontSize="11">• RedX Courier (Sim)</text>
            <text x="733" y="200" fill="#92400E" fontWeight="bold" fontSize="11">Swappable Interfaces</text>

            <line x1="210" y1="135" x2="255" y2="135" stroke="#E86A24" strokeWidth="2.5" />
            <line x1="465" y1="135" x2="510" y2="135" stroke="#1B5E3F" strokeWidth="2.5" />
            <line x1="685" y1="135" x2="720" y2="135" stroke="#D97706" strokeWidth="2.5" strokeDasharray="4" />
          </svg>
        </div>
      </Card>

      {/* 2. Golden Path Order Flow Sequence Diagram */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2 font-bold text-[#1B5E3F]">
          <Cpu className="h-5 w-5" />
          <h2>{t('২. গোল্ডেন পাথ অর্ডার-ফ্লো সিকোয়েন্স', '2. End-to-End Golden Path Order Sequence')}</h2>
        </div>
        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 900 220"
            className="w-full min-w-[580px] h-auto rounded-xl border border-[#E2DDD3] bg-[#FAF8F4]"
            role="img"
            aria-label="Order Flow Sequence Diagram"
          >
            {[
              { x: 20, label: '1. Buyer Chat', sub: 'Banglish / BN / EN' },
              { x: 170, label: '2. Order Parser', sub: 'Confidence + Safety' },
              { x: 320, label: '3. Seller Approve', sub: 'Human-in-the-loop' },
              { x: 470, label: '4. Stock Reserve', sub: 'No Overselling' },
              { x: 620, label: '5. Pay & Courier', sub: 'bKash + Pathao (Sim)' },
              { x: 760, label: '6. Audit Hash', sub: 'Chain Appended' },
            ].map((node, i) => (
              <g key={node.label}>
                <rect x={node.x} y="65" width="125" height="80" rx="12" fill={i === 2 ? '#FFF7F2' : '#FFFFFF'} stroke={i === 2 ? '#E86A24' : '#1B5E3F'} strokeWidth="2" />
                <text x={node.x + 10} y="98" fill="#1A241E" fontWeight="bold" fontSize="12">{node.label}</text>
                <text x={node.x + 10} y="120" fill="#526057" fontSize="11">{node.sub}</text>
                {i < 5 && <line x1={node.x + 125} y1="105" x2={node.x + 150} y2="105" stroke="#1B5E3F" strokeWidth="2" />}
              </g>
            ))}
          </svg>
        </div>
      </Card>

      {/* 3. Deployment & Scaling Notes */}
      <Card className="space-y-2.5">
        <div className="flex items-center gap-2 font-bold text-[#1B5E3F]">
          <Server className="h-5 w-5" />
          <h2>{t('৩. ডিপ্লয়মেন্ট ও স্কেলিং পরিকল্পনা', '3. Deployment & Scaling Notes')}</h2>
        </div>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#2D3831]">
          <li>{t('স্ট্যাটিক এজ সিডিএন + লাইটওয়েট বান্ডেল: কম গতির ৩জি/৪জি মোবাইল ডেটাতেও দ্রুত লোড হয়।', 'Edge CDN static build + lightweight bundle optimized for mid-range Android devices over 3G/4G.')}</li>
          <li>{t('প্রোডাকশন ব্যাকএন্ড: Postgres (RLS) + Edge Functions (Webhook ingestion for Meta/WhatsApp, bKash IPN, Pathao webhooks)।', 'Production backend: Postgres with Row-Level Security + Edge Functions for Meta/WhatsApp webhooks, bKash IPN, and courier APIs.')}</li>
          <li>{t('এআই গেটওয়ে ফলব্যাক: বাহ্যিক LLM গেটওয়ে না থাকলে বা টাইমআউট হলে ডিটারমিনিস্টিক বাংলিশ রুল ইঞ্জিন শূন্য-ডাউনটাইম নিশ্চিত করে।', 'Zero-downtime AI fallback: deterministic Banglish NLP runs seamlessly when external LLM gateway is unavailable.')}</li>
        </ul>
      </Card>
    </div>
  );
};
