import React from 'react';
import { Bot, Check, FlaskConical, Pencil, ShieldAlert, Sparkles, X } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { useUI } from '@/lib/i18n';

export const SimulatedBadge: React.FC<{ label?: string }> = ({ label }) => {
  const { t } = useUI();
  return (
    <Badge tone="amber" title={t('এটি ডেমো সিমুলেটেড ইন্টিগ্রেশন', 'Simulated adapter for demo')}>
      <FlaskConical className="h-3.5 w-3.5 shrink-0" />
      <span>{label ?? t('ডেমো (Simulated)', 'Simulated for demo')}</span>
    </Badge>
  );
};

export const AIDraftBadge: React.FC = () => {
  const { t } = useUI();
  return (
    <Badge tone="blue">
      <Sparkles className="h-3.5 w-3.5 shrink-0" />
      <span>{t('এআই খসড়া (AI draft)', 'AI draft')}</span>
    </Badge>
  );
};

export const ConfidenceBadge: React.FC<{ confidence: number }> = ({ confidence }) => {
  const { t } = useUI();
  const tone = confidence >= 80 ? 'green' : confidence >= 50 ? 'amber' : 'red';
  const label =
    confidence >= 80
      ? t(`নিশ্চয়তা ${confidence}%`, `${confidence}% High`)
      : confidence >= 50
      ? t(`মাঝারি ${confidence}%`, `${confidence}% Medium`)
      : t(`কম ${confidence}% — যাচাই করুন`, `${confidence}% Low — Review`);
  return <Badge tone={tone}>{label}</Badge>;
};

export interface ApprovalCardProps {
  title: string;
  understood: string;
  confidence: number;
  reasoning: string;
  agentName: string;
  warningText?: string;
  onApprove: () => void;
  onEdit?: () => void;
  onReject: () => void;
  approveLabel?: string;
  disabled?: boolean;
  extraContent?: React.ReactNode;
}

export const ApprovalCard: React.FC<ApprovalCardProps> = ({
  title,
  understood,
  confidence,
  reasoning,
  agentName,
  warningText,
  onApprove,
  onEdit,
  onReject,
  approveLabel,
  disabled,
  extraContent,
}) => {
  const { t } = useUI();
  return (
    <Card className="border-2 border-[#D8E5DD] bg-[#FBFDFC] animate-nexora-pop space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <AIDraftBadge />
          <ConfidenceBadge confidence={confidence} />
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#526057]">
          <Bot className="h-3.5 w-3.5" />
          {agentName}
        </span>
      </div>

      <div>
        <h3 className="text-base font-bold text-[#1A241E]">{title}</h3>
        <p className="mt-1 text-base font-medium text-[#1B5E3F]">{understood}</p>
        <p className="mt-1 text-sm text-[#4A554E]">
          <span className="font-semibold">{t('কারণ:', 'Reasoning:')}</span> {reasoning}
        </p>
      </div>

      {warningText && (
        <div className="flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm text-[#991B1B]">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{warningText}</span>
        </div>
      )}

      {extraContent}

      <div className="flex flex-wrap gap-2 pt-1">
        <Button
          variant="accent"
          onClick={onApprove}
          disabled={disabled}
          aria-label={t('অনুমোদন করুন', 'Approve AI draft')}
          className="flex-1 sm:flex-none"
        >
          <Check className="h-4 w-4" />
          <span>{approveLabel ?? t('অনুমোদন (Approve)', 'Approve')}</span>
        </Button>
        {onEdit && (
          <Button
            variant="outline"
            onClick={onEdit}
            aria-label={t('সম্পাদনা করুন', 'Edit draft')}
          >
            <Pencil className="h-4 w-4" />
            <span>{t('এডিট', 'Edit')}</span>
          </Button>
        )}
        <Button
          variant="ghost"
          onClick={onReject}
          aria-label={t('বাতিল করুন', 'Reject draft')}
          className="text-[#991B1B] hover:bg-[#FEE2E2]"
        >
          <X className="h-4 w-4" />
          <span>{t('বাতিল', 'Reject')}</span>
        </Button>
      </div>
    </Card>
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon, title, description, actionLabel, onAction }) => (
  <Card className="flex flex-col items-center justify-center py-10 text-center">
    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF5F0] text-[#1B5E3F]">
      {icon}
    </div>
    <h3 className="text-lg font-semibold text-[#1A241E]">{title}</h3>
    <p className="mt-1 max-w-md text-sm text-[#526057]">{description}</p>
    {actionLabel && onAction && (
      <Button variant="primary" className="mt-4" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </Card>
);
