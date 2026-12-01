import React, { useState, useEffect } from 'react';
import { ViewMode, NavigationOptions } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { StudioPage } from './pages/StudioPage';
import { ServicesPage } from './pages/ServicesPage';
import { JournalPage } from './pages/JournalPage';
import { ApplyPage } from './pages/ApplyPage';
import { HelmPage } from './pages/HelmPage';
import { CommercialCalculator } from './components/CommercialCalculator';
import { X } from 'lucide-react';

function isHelmPathname(): boolean {
  if (typeof window === 'undefined') return false;
  const normalized = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return normalized === '/helm';
}

export default function App() {
  const [isHelmRoute, setIsHelmRoute] = useState<boolean>(() => isHelmPathname());
  const [currentView, setCurrentView] = useState<ViewMode>('home');
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [showCalculatorModal, setShowCalculatorModal] = useState<boolean>(false);

  const [selectedServiceName, setSelectedServiceName] = useState<string>('Sweat Equity Co-Execution');
  const [selectedInitialModel, setSelectedInitialModel] = useState<'Studio' | 'Shared Hustle' | 'Hybrid' | 'Undecided'>('Undecided');

  // Sync URL-only /helm route with browser navigation
  useEffect(() => {
    const handlePopState = () => {
      setIsHelmRoute(isHelmPathname());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Scroll to top on view change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentView, isHelmRoute]);

  // Escape key listener for calculator modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowCalculatorModal(false);
      }
    };
    if (showCalculatorModal) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showCalculatorModal]);

  const handleExitHelm = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
    }
    setIsHelmRoute(false);
    setCurrentView('home');
  };

  if (isHelmRoute) {
    return <HelmPage onExitToSite={handleExitHelm} />;
  }

  const handleNavigate = (view: ViewMode, options?: NavigationOptions) => {
    if (options?.serviceName) {
      setSelectedServiceName(options.serviceName);
    }
    if (options?.initialModel) {
      setSelectedInitialModel(options.initialModel);
    }
    setCurrentView(view);
  };

  const handleSelectArticle = (articleId: string) => {
    setSelectedArticleId(articleId);
    setCurrentView('journal');
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] flex flex-col justify-between selection:bg-[#A67C52] selection:text-white">
      {/* Navbar */}
      <Navbar
        currentView={currentView}
        onNavigate={handleNavigate}
        onOpenCalculator={() => setShowCalculatorModal(true)}
      />

      {/* Main View Router */}
      <main className="flex-grow">
        {currentView === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onSelectArticle={handleSelectArticle}
          />
        )}

        {currentView === 'studio' && (
          <StudioPage onNavigate={handleNavigate} />
        )}

        {currentView === 'services' && (
          <ServicesPage onNavigate={handleNavigate} />
        )}

        {currentView === 'journal' && (
          <JournalPage
            onNavigate={handleNavigate}
            selectedArticleId={selectedArticleId}
          />
        )}

        {currentView === 'apply' && (
          <ApplyPage
            onNavigate={handleNavigate}
            serviceName={selectedServiceName}
            initialModel={selectedInitialModel}
          />
        )}
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Floating ROI Calculator Modal */}
      {showCalculatorModal && (
        <div
          className="fixed inset-0 z-50 bg-[#1A1A1A]/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto cursor-pointer"
          onClick={() => setShowCalculatorModal(false)}
        >
          <div
            className="max-w-4xl w-full relative my-8 cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button at top right inside modal box header */}
            <button
              onClick={() => setShowCalculatorModal(false)}
              className="absolute top-4 right-4 z-20 p-2 text-[#1A1A1A] hover:text-white hover:bg-[#1A1A1A] bg-white/90 border border-[#1A1A1A]/20 rounded-full transition-colors shadow-md"
              aria-label="Close ROI Modeler"
            >
              <X size={20} />
            </button>
            <CommercialCalculator
              onClose={() => setShowCalculatorModal(false)}
              onApplyWithModel={(model) => {
                setShowCalculatorModal(false);
                handleNavigate('apply', {
                  serviceName: `Commercial Model (${model})`,
                  initialModel: model
                });
              }}
              onNavigate={(v) => {
                setShowCalculatorModal(false);
                handleNavigate(v);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
