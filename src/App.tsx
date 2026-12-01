import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { AppShell } from '@/components/shared/AppShell';
import { Button, Card } from '@/components/ui/primitives';
import { UIContext } from '@/lib/i18n';
import { StoreProvider } from '@/lib/store';
import { LandingPage } from '@/pages/LandingPage';
import { WorkspacePage } from '@/pages/WorkspacePage';
import { DemoUserPage } from '@/pages/DemoUserPage';
import { DemoAdminPage } from '@/pages/DemoAdminPage';
import { AdminPage } from '@/pages/AdminPage';
import { DataPage } from '@/pages/DataPage';
import { SecurityPage } from '@/pages/SecurityPage';
import { ArchitecturePage } from '@/pages/ArchitecturePage';
import { PresentationPage } from '@/pages/PresentationPage';
import { PitchDeckPage } from '@/pages/PitchDeckPage';
import { AuditPage } from '@/pages/AuditPage';
import { DocsPage } from '@/pages/DocsPage';
import { PromptPage } from '@/pages/PromptPage';
import type { Lang, Persona } from '@/types/nexora';

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'warning' | 'error';
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-[#FAF8F4]">
          <Card className="max-w-md space-y-3 text-center">
            <AlertTriangle className="h-8 w-8 text-[#B91C1C] mx-auto" />
            <h1 className="text-lg font-bold">কিছু একটা সমস্যা হয়েছে / Something went wrong</h1>
            <p className="text-sm text-[#526057]">{this.state.message}</p>
            <Button variant="primary" onClick={() => window.location.assign('/')}>
              হোমে ফিরে যান / Return Home
            </Button>
          </Card>
        </div>
      );
    }
    return this.props.children;
  }
}

function NotFoundView({ t }: { t: (bn: string, en: string) => string }) {
  return (
    <Card className="max-w-lg mx-auto my-8 text-center space-y-3">
      <h1 className="text-2xl font-bold text-[#1B5E3F]">{t('পেজটি পাওয়া যায়নি', 'Page Not Found')}</h1>
      <p className="text-sm text-[#4A554E]">
        {t('অনুগ্রহ করে হোম পেজ বা সেলার ওয়ার্কস্পেসে ফিরে যান।', 'Please return to the Home page or Seller Workspace.')}
      </p>
      <Link to="/">
        <Button variant="primary">{t('হোমে যান', 'Go Home')}</Button>
      </Link>
    </Card>
  );
}

export function App() {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('nexora_lang');
      return saved === 'en' ? 'en' : 'bn';
    } catch {
      return 'bn';
    }
  });
  const [dataSaver, setDataSaver] = useState(false);
  const [persona, setPersona] = useState<Persona>('seller');
  const [tourOpen, setTourOpen] = useState(false);
  const [toastItem, setToastItem] = useState<ToastState | null>(null);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem('nexora_lang', next);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLang = useCallback(() => {
    setLang(lang === 'bn' ? 'en' : 'bn');
  }, [lang, setLang]);

  const t = useCallback((bn: string, en: string) => (lang === 'bn' ? bn : en), [lang]);

  const toast = useCallback(
    (msgBn: string, msgEn: string, tone: 'success' | 'warning' | 'error' = 'success') => {
      const id = Date.now();
      setToastItem({ id, message: lang === 'bn' ? msgBn : msgEn, tone });
      setTimeout(() => {
        setToastItem((curr) => (curr?.id === id ? null : curr));
      }, 3600);
    },
    [lang]
  );

  return (
    <ErrorBoundary>
      <UIContext.Provider
        value={{
          lang,
          setLang,
          toggleLang,
          t,
          dataSaver,
          setDataSaver,
          persona,
          setPersona,
          tourOpen,
          setTourOpen,
          toast,
        }}
      >
        <StoreProvider>
          <BrowserRouter>
            <AppShell>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/app" element={<WorkspacePage />} />
                <Route path="/demo-user" element={<DemoUserPage />} />
                <Route path="/demo-admin" element={<DemoAdminPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/data" element={<DataPage />} />
                <Route path="/security" element={<SecurityPage />} />
                <Route path="/architecture" element={<ArchitecturePage />} />
                <Route path="/presentation" element={<PresentationPage />} />
                <Route path="/pitchdeck" element={<PitchDeckPage />} />
                <Route path="/audit" element={<AuditPage />} />
                <Route path="/docs" element={<DocsPage />} />
                <Route path="/prompt" element={<PromptPage />} />
                <Route path="*" element={<NotFoundView t={t} />} />
              </Routes>
            </AppShell>

            {toastItem && (
              <div
                role="status"
                aria-live="polite"
                className={`fixed bottom-20 sm:bottom-6 right-4 z-50 flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-lg animate-nexora-pop ${
                  toastItem.tone === 'error'
                    ? 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
                    : toastItem.tone === 'warning'
                    ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                    : 'border-[#BBE2CA] bg-[#1B5E3F] text-white'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{toastItem.message}</span>
              </div>
            )}
          </BrowserRouter>
        </StoreProvider>
      </UIContext.Provider>
    </ErrorBoundary>
  );
}

export default App;
