import React, { useState } from 'react';
import { Bot, Brain, CheckCircle2, Play, Plus, Trash2, Workflow } from 'lucide-react';
import { Badge, Button, Card, Input, Select, Switch } from '@/components/ui/primitives';
import { ApprovalCard, EmptyState } from '@/components/shared/Badges';
import { useUI } from '@/lib/i18n';
import { useStore } from '@/lib/store';

export const AgentsMemoryTab: React.FC<{ initialSection?: 'approvals' | 'agents' | 'memory' | 'workflows' }> = ({
  initialSection = 'approvals',
}) => {
  const { t, toast } = useUI();
  const {
    db,
    resolveApproval,
    upsertMemoryItem,
    deleteMemoryItem,
    toggleWorkflow,
    runWorkflowNow,
  } = useStore();

  const [section, setSection] = useState<'approvals' | 'agents' | 'memory' | 'workflows'>(initialSection);
  const [memScope, setMemScope] = useState<'seller' | 'customer' | 'conversation'>('seller');
  const [memLabel, setMemLabel] = useState('');
  const [memVal, setMemVal] = useState('');

  const pendingApprovals = db.approvals.filter((a) => a.status === 'pending');

  const handleAddMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memLabel.trim() || !memVal.trim()) return;
    upsertMemoryItem({
      id: `mem-${Date.now().toString().slice(-4)}`,
      scope: memScope,
      key: memLabel.toLowerCase().replace(/\s+/g, '_'),
      labelBn: memLabel,
      labelEn: memLabel,
      valueBn: memVal,
      valueEn: memVal,
    });
    setMemLabel('');
    setMemVal('');
    toast('মেমোরি আইটেম যুক্ত হয়েছে', 'Memory item saved');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'approvals', icon: CheckCircle2, labelBn: `অ্যাপ্রুভাল সেন্টার (${pendingApprovals.length})`, labelEn: `Approval Center (${pendingApprovals.length})` },
          { id: 'agents', icon: Bot, labelBn: `এআই এজেন্ট (${db.agents.length})`, labelEn: `AI Agents (${db.agents.length})` },
          { id: 'memory', icon: Brain, labelBn: `মেমোরি (${db.memories.length})`, labelEn: `Memory (${db.memories.length})` },
          { id: 'workflows', icon: Workflow, labelBn: `অটোমেশন (${db.workflows.length})`, labelEn: `Workflows (${db.workflows.length})` },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.id}
              size="sm"
              variant={section === item.id ? 'primary' : 'outline'}
              onClick={() => setSection(item.id as typeof section)}
            >
              <Icon className="h-4 w-4" />
              <span>{t(item.labelBn, item.labelEn)}</span>
            </Button>
          );
        })}
      </div>

      {/* 1. Approval Center */}
      {section === 'approvals' && (
        <div className="space-y-3">
          {pendingApprovals.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="h-6 w-6" />}
              title={t('সব অনুমোদন সম্পন্ন!', 'All pending approvals cleared!')}
              description={t('নতুন ইনকামিং মেসেজ বা পোস্ট তৈরি করলে এখানে অনুমোদন কার্ড আসবে।', 'Incoming chats or generated drafts will appear here.')}
            />
          ) : (
            pendingApprovals.map((item) => (
              <ApprovalCard
                key={item.id}
                title={t(item.titleBn, item.titleEn)}
                understood={t(item.summaryBn, item.summaryEn)}
                confidence={item.confidence}
                reasoning={t(item.reasoningBn, item.reasoningEn)}
                agentName={item.agentName}
                onApprove={() => {
                  resolveApproval(item.id, 'approved');
                  toast('অনুমোদিত ও কার্যকর হয়েছে!', 'Approved and executed!');
                }}
                onEdit={() => {
                  resolveApproval(item.id, 'edited');
                  toast('এডিটসহ অনুমোদিত (ওভাররাইড লগড)', 'Approved with edits (override logged)');
                }}
                onReject={() => {
                  resolveApproval(item.id, 'rejected');
                  toast('বাতিল করা হয়েছে', 'Rejected');
                }}
              />
            ))
          )}
        </div>
      )}

      {/* 2. Multi-Agent System Overview (All 10 Agents) */}
      {section === 'agents' && (
        <div className="grid gap-3 md:grid-cols-2">
          {db.agents.map((ag) => (
            <Card key={ag.id} className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-base text-[#1A241E]">{ag.name}</h3>
                  <p className="text-xs font-semibold text-[#1B5E3F]">{t(ag.roleBn, ag.roleEn)}</p>
                </div>
                <div className="flex gap-1.5">
                  <Badge tone={ag.enabled ? 'green' : 'red'}>
                    {ag.enabled ? t('চালু', 'Active') : t('পজড', 'Paused')}
                  </Badge>
                  <Badge tone="blue">{ag.autonomy}</Badge>
                </div>
              </div>
              <p className="text-sm text-[#2D3831]">{t(ag.purposeBn, ag.purposeEn)}</p>
              <div className="rounded-xl bg-[#FAF8F4] p-2.5 text-xs space-y-1">
                <p><strong>Inputs:</strong> {ag.inputs.join(', ')}</p>
                <p><strong>Outputs:</strong> {ag.outputs.join(', ')}</p>
                <p><strong>Tools:</strong> {ag.allowedTools.join(', ')}</p>
                <p className="text-[#991B1B]"><strong>{t('গার্ডরেইল:', 'Guardrail:')}</strong> {t(ag.guardrailsBn, ag.guardrailsEn)}</p>
              </div>
              <div className="flex items-center justify-between text-xs text-[#526057]">
                <span>{t(`কাজ: ${ag.tasksHandled} • ওভাররাইড: ${ag.overrideCount}`, `Tasks: ${ag.tasksHandled} • Overrides: ${ag.overrideCount}`)}</span>
                <span className="truncate max-w-[200px]">{t(ag.recentLogBn, ag.recentLogEn)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* 3. Seller / Customer / Conversation Memory */}
      {section === 'memory' && (
        <div className="space-y-4">
          <Card>
            <form onSubmit={handleAddMemory} className="grid gap-2 sm:grid-cols-4">
              <Select value={memScope} onChange={(e) => setMemScope(e.target.value as typeof memScope)} aria-label="Memory scope">
                <option value="seller">{t('সেলার মেমোরি', 'Seller Memory')}</option>
                <option value="customer">{t('কাস্টমার মেমোরি', 'Customer Memory')}</option>
                <option value="conversation">{t('কথোপকথন মেমোরি', 'Conversation Memory')}</option>
              </Select>
              <Input value={memLabel} onChange={(e) => setMemLabel(e.target.value)} placeholder={t('শিরোনাম', 'Label')} />
              <Input value={memVal} onChange={(e) => setMemVal(e.target.value)} placeholder={t('মান / নিয়ম', 'Value / Rule')} />
              <Button type="submit" variant="primary">
                <Plus className="h-4 w-4" />
                <span>{t('মেমোরি যোগ', 'Add Memory')}</span>
              </Button>
            </form>
          </Card>

          <div className="grid gap-3 md:grid-cols-2">
            {db.memories.map((m) => (
              <Card key={m.id} className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <Badge tone={m.scope === 'seller' ? 'green' : m.scope === 'customer' ? 'blue' : 'amber'}>
                    {m.scope}
                  </Badge>
                  <p className="font-bold text-sm">{t(m.labelBn, m.labelEn)}</p>
                  <p className="text-sm text-[#4A554E]">{t(m.valueBn, m.valueEn)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    deleteMemoryItem(m.id);
                    toast('মেমোরি মুছে ফেলা হয়েছে', 'Memory deleted');
                  }}
                  aria-label="Delete memory"
                  className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 4. 8+ Workflow Automations */}
      {section === 'workflows' && (
        <div className="grid gap-3 md:grid-cols-2">
          {db.workflows.map((wf) => (
            <Card key={wf.id} className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-[#1A241E]">{t(wf.nameBn, wf.nameEn)}</h3>
                  <p className="text-xs text-[#526057]">{t(wf.triggerBn, wf.triggerEn)}</p>
                </div>
                <Switch
                  checked={wf.enabled}
                  onCheckedChange={() => toggleWorkflow(wf.id)}
                  ariaLabel={wf.nameEn}
                />
              </div>
              <p className="text-xs text-[#4A554E]">
                <strong>{t('শর্ত:', 'Condition:')}</strong> {t(wf.conditionBn, wf.conditionEn)}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(t('bn', 'en') === 'bn' ? wf.stepsBn : wf.stepsEn).map((st, idx) => (
                  <Badge key={idx} tone="gray">{idx + 1}. {st}</Badge>
                ))}
                {wf.approvalGate && <Badge tone="orange">{t('সেলার অনুমোদন গেট', 'Approval Gate')}</Badge>}
              </div>
              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="text-[#526057]">
                  {t(`রান: ${wf.runsCount} • ${wf.lastOutcomeBn}`, `Runs: ${wf.runsCount} • ${wf.lastOutcomeEn}`)}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!wf.enabled}
                  onClick={() => {
                    runWorkflowNow(wf.id);
                    toast('ওয়ার্কফ্লো টেস্ট রান সম্পন্ন!', 'Workflow test run executed!');
                  }}
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{t('টেস্ট রান', 'Run')}</span>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
