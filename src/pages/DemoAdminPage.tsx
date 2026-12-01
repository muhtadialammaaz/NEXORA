import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, ShieldAlert, Trash2, CheckCircle2, FileEdit } from 'lucide-react';
import { Badge, Button, Card, Textarea } from '@/components/ui/primitives';
import { useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';

export const DemoAdminPage: React.FC = () => {
  const { t, toast, setPersona } = useUI();
  const { db, upsertKnowledgeDoc, toggleAgent, anonymizeCustomer } = useStore();

  const kbDoc = db.knowledgeBase[0];
  const [policyTextBn, setPolicyTextBn] = useState(kbDoc.contentBn);
  const [policySaved, setPolicySaved] = useState(false);

  const parserAgent = db.agents.find((a) => a.id === 'ag-parser') ?? db.agents[1];
  const targetCustomer = db.customers.find((c) => !c.anonymized) ?? db.customers[0];

  const handleSavePolicy = () => {
    setPersona('admin');
    upsertKnowledgeDoc({
      ...kbDoc,
      contentBn: policyTextBn,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setPolicySaved(true);
    toast('ডেলিভারি নীতিমালা KB আপডেট ও অডিট লগ হয়েছে!', 'KB Delivery policy updated & audited!');
  };

  const handleToggleParser = () => {
    setPersona('admin');
    toggleAgent(parserAgent.id);
    toast(
      `${parserAgent.name} অবস্থা পরিবর্তন হয়েছে।`,
      `${parserAgent.name} status toggled.`
    );
  };

  const handleEraseCustomer = () => {
    setPersona('admin');
    anonymizeCustomer(targetCustomer.id, 'admin');
    toast(
      `${targetCustomer.id} কাস্টমারের PII অ্যানোনিমাইজ করা হয়েছে।`,
      `Customer ${targetCustomer.id} PII erased & anonymized.`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone="blue">{t('এডমিন ডেমো জার্নি (/demo-admin)', 'Admin Governance Walkthrough')}</Badge>
          <h1 className="mt-1 text-2xl font-bold text-[#1A241E]">
            {t(
              'এডমিন সিনারিও: নীতিমালা আপডেট, এজেন্ট পজ ও ডাটা ডিলিশন',
              'Admin Scenarios: Policy Change, Agent Pause & Data Deletion Request'
            )}
          </h1>
        </div>
        <Link to="/admin">
          <Button variant="outline" size="sm">{t('পূর্ণ এডমিন কনসোল', 'Open Full /admin')}</Button>
        </Link>
      </div>

      {/* Scenario 1: Policy Change */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2 font-bold text-[#1B5E3F]">
          <FileEdit className="h-5 w-5" />
          <h2>{t('সিনারিও ১: নলেজ-বেস ডেলিভারি নীতিমালা পরিবর্তন', 'Scenario 1: Update Knowledge Base Delivery Policy')}</h2>
        </div>
        <p className="text-sm text-[#4A554E]">
          {t(
            'এখান থেকে ডেলিভারি নীতিমালা বদলালে Customer Care Agent সাথে সাথে নতুন উত্তর ব্যবহার করে এবং হ্যাশ-চেইন অডিট এন্ট্রি তৈরি হয়।',
            'Updating the Knowledge Base immediately updates Customer Care grounded replies and writes an audit entry.'
          )}
        </p>
        <Textarea
          rows={3}
          value={policyTextBn}
          onChange={(e) => setPolicyTextBn(e.target.value)}
          aria-label={t('নীতিমালা টেক্সট', 'Policy content')}
        />
        <div className="flex items-center gap-3">
          <Button variant="primary" onClick={handleSavePolicy}>
            {t('নীতিমালা সেভ করুন', 'Save Policy Change')}
          </Button>
          {policySaved && (
            <Badge tone="green">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{t('সেভ ও অডিটেড', 'Saved & Audited')}</span>
            </Badge>
          )}
        </div>
      </Card>

      {/* Scenario 2: Agent Pause */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2 font-bold text-[#1B5E3F]">
          <Bot className="h-5 w-5" />
          <h2>{t('সিনারিও ২: একটি এআই এজেন্ট সাময়িক পজ / চালু করা', 'Scenario 2: Pause / Resume an AI Agent')}</h2>
        </div>
        <p className="text-sm text-[#4A554E]">
          {t(
            `বর্তমানে ${parserAgent.name} স্ট্যাটাস: ${parserAgent.enabled ? 'সক্রিয় (Enabled)' : 'পজড (Paused)'}।`,
            `Current ${parserAgent.name} state: ${parserAgent.enabled ? 'Enabled' : 'Paused'}.`
          )}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant={parserAgent.enabled ? 'danger' : 'primary'} onClick={handleToggleParser}>
            {parserAgent.enabled
              ? t('Order Parser এজেন্ট পজ করুন', 'Pause Order Parser Agent')
              : t('Order Parser এজেন্ট চালু করুন', 'Resume Order Parser Agent')}
          </Button>
          <Badge tone={parserAgent.enabled ? 'green' : 'red'}>
            {parserAgent.enabled ? t('চালু', 'Enabled') : t('পজড', 'Paused')}
          </Badge>
        </div>
      </Card>

      {/* Scenario 3: Privacy Data Deletion */}
      <Card className="space-y-3 border border-[#FECACA]">
        <div className="flex items-center gap-2 font-bold text-[#991B1B]">
          <ShieldAlert className="h-5 w-5" />
          <h2>{t('সিনারিও ৩: কাস্টমার ডাটা ডিলিশন (PII অ্যানোনিমাইজেশন)', 'Scenario 3: Customer Data Deletion Request')}</h2>
        </div>
        <p className="text-sm text-[#4A554E]">
          {t(
            `টার্গেট ক্রেতা: ${targetCustomer.name} (${targetCustomer.id}) — ফোন ও ঠিকানা মুছে অ্যানোনিমাইজ করা হবে, কিন্তু অর্ডার হিসাব ঠিক থাকবে।`,
            `Target customer: ${targetCustomer.name} (${targetCustomer.id}) — masks PII while keeping financial ledger integrity.`
          )}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="danger" onClick={handleEraseCustomer} disabled={targetCustomer.anonymized}>
            <Trash2 className="h-4 w-4" />
            <span>
              {targetCustomer.anonymized
                ? t('অ্যানোনিমাইজ সম্পন্ন', 'Already Anonymized')
                : t('PII ডিলিট / অ্যানোনিমাইজ করুন', 'Execute PII Deletion')}
            </span>
          </Button>
          <Link to="/audit">
            <Button variant="outline">{t('অডিট লগে প্রমাণ দেখুন', 'Verify in Audit Log')}</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};
