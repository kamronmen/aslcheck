import { lazy, Suspense, useEffect, useState } from 'react';
import { RefreshCw, Presentation, ArrowUpRight, Film } from 'lucide-react';
import { Navbar, PRESENTATION_URL, type NavTab } from './components/Navbar';
import { VerifyPage } from './components/VerifyPage';
import { VideoGuideModal } from './components/VideoGuideModal';
import { AslBrandMark } from './components/Icons';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { resetDemoShowcase } from './lib/api';

const AiExpertPage = lazy(() =>
  import('./components/AiExpertPage').then((m) => ({ default: m.AiExpertPage }))
);
const ProducerPage = lazy(() =>
  import('./components/ProducerPage').then((m) => ({ default: m.ProducerPage }))
);

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getInitialTabFromUrl(): NavTab {
  if (typeof window === 'undefined') return 'verify';
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash || '';

  if (
    params.get('tab') === 'producer' ||
    hash.includes('access_token=') ||
    hash.includes('type=signup') ||
    hash.includes('type=recovery') ||
    UUID_REGEX.test(params.get('code') || '')
  ) {
    return 'producer';
  }
  return 'verify';
}

const TabLoadingFallback = () => (
  <div className="flex h-80 flex-col items-center justify-center space-y-3">
    <RefreshCw className="h-5 w-5 animate-spin text-[#888888]" strokeWidth={1.75} />
    <span className="text-xs text-[#888888]">Bo‘lim yuklanmoqda...</span>
  </div>
);

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>(getInitialTabFromUrl);
  const [initialAiQuestion, setInitialAiQuestion] = useState<string>('');
  const [isVideoGuideOpen, setIsVideoGuideOpen] = useState(false);
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const [quickDemoRequest, setQuickDemoRequest] = useState<{ code: string; nonce: number } | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') {
        const hash = window.location.hash || '';
        const params = new URLSearchParams(window.location.search);
        if (
          hash.includes('access_token=') ||
          params.get('tab') === 'producer' ||
          UUID_REGEX.test(params.get('code') || '')
        ) {
          setActiveTab('producer');
        }
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleNavigateToAi = (question?: string) => {
    if (question) {
      setInitialAiQuestion(question);
    }
    setActiveTab('ai');
  };

  const handleQuickVerifyDemo = (code: string) => {
    setActiveTab('verify');
    setQuickDemoRequest({ code, nonce: Date.now() });
  };

  const handleResetDemo = () => {
    resetDemoShowcase();
    setActiveTab('verify');
    setQuickDemoRequest({ code: 'ASL-2026-001', nonce: Date.now() });
  };

  return (
    <div className="min-h-screen bg-black text-[#FAFAFA] flex flex-col font-sans selection:bg-[#333333] selection:text-white">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenVideoGuide={() => setIsVideoGuideOpen(true)}
        isPresentationMode={isPresentationMode}
        onTogglePresentationMode={() => setIsPresentationMode((v) => !v)}
        onQuickVerifyDemo={handleQuickVerifyDemo}
        onResetDemo={handleResetDemo}
      />

      <main className="flex-1">
        {activeTab === 'verify' && (
          <VerifyPage
            onNavigateToAi={handleNavigateToAi}
            onNavigateToProducer={() => setActiveTab('producer')}
            onOpenVideoGuide={() => setIsVideoGuideOpen(true)}
            externalDemoRequest={quickDemoRequest}
          />
        )}

        <Suspense fallback={<TabLoadingFallback />}>
          {activeTab === 'ai' && (
            <AiExpertPage
              initialQuestion={initialAiQuestion}
              onClearInitialQuestion={() => setInitialAiQuestion('')}
              onNavigateToVerify={() => setActiveTab('verify')}
            />
          )}

          {activeTab === 'producer' && (
            <ProducerPage onNavigateToVerify={() => setActiveTab('verify')} />
          )}
        </Suspense>
      </main>

      {/* Video Guide Modal */}
      <VideoGuideModal
        isOpen={isVideoGuideOpen}
        onClose={() => setIsVideoGuideOpen(false)}
      />

      <footer className="border-t border-[#18181B] bg-black py-8 text-xs text-[#71717A]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <AslBrandMark className="h-4 w-4 text-[#71717A]" strokeWidth={1.75} />
            <span className="font-semibold text-white">AslCheck</span>
            <span>—</span>
            <span>Milliy mahsulotlar haqiqiyligi reyestri</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-[#71717A]">
            <button
              type="button"
              onClick={() => setIsVideoGuideOpen(true)}
              className="inline-flex items-center space-x-1 text-[#71717A] hover:text-white transition-colors"
            >
              <Film className="h-3 w-3 text-zinc-400" strokeWidth={1.75} />
              <span>Ishlatish yo‘riqnomasi</span>
            </button>
            <span>•</span>
            <a
              href={PRESENTATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1 text-[#71717A] hover:text-white transition-colors"
            >
              <Presentation className="h-3 w-3 text-zinc-400" strokeWidth={1.75} />
              <span>Taqdimot</span>
              <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} />
            </a>
            <span>•</span>
            <span>2026</span>
            <span>•</span>
            <span>O‘zbekiston Respublikasi</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
