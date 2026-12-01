import React, { useState } from 'react';
import { Check, Copy, FileText } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/primitives';
import { MASTER_PROMPT_TEXT } from '@/data/masterPrompt';
import { useUI } from '@/lib/i18n';

export const PromptPage: React.FC = () => {
  const { t, toast } = useUI();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(MASTER_PROMPT_TEXT);
      setCopied(true);
      toast('মাস্টার প্রম্পট কপি করা হয়েছে!', 'Master prompt copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast('ক্লিপবোর্ডে কপি করা যায়নি', 'Could not copy automatically', 'warning');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-[#1B5E3F]" />
          <h1 className="text-xl sm:text-2xl font-bold">{t('মাস্টার প্রম্পট (/prompt)', 'Master PRD Prompt (/prompt)')}</h1>
        </div>
        <Button variant="accent" size="sm" onClick={handleCopy}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span>{copied ? t('কপি সম্পন্ন', 'Copied') : t('সম্পূর্ণ প্রম্পট কপি করুন', 'Copy Full Prompt')}</span>
        </Button>
      </div>

      <Card className="bg-[#FAF8F4]">
        <Badge tone="green" className="mb-3">NEXORA PRD v1.0</Badge>
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#1A241E]">
          {MASTER_PROMPT_TEXT}
        </pre>
      </Card>
    </div>
  );
};
