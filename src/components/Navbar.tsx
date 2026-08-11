import React, { useState } from 'react';
import { HexagonLogo } from './HexagonLogo';
import { ViewMode, NavigationOptions } from '../types';
import { ArrowUpRight, Menu, X, Calculator } from 'lucide-react';

interface NavbarProps {
  currentView: ViewMode;
  onNavigate: (view: ViewMode, options?: NavigationOptions) => void;
  onOpenCalculator?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, onOpenCalculator }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; value: ViewMode }[] = [
    { label: 'Home', value: 'home' },
    { label: 'Studio', value: 'studio' },
    { label: 'Services', value: 'services' },
    { label: 'Journal', value: 'journal' },
  ];

  const handleNavClick = (view: ViewMode) => {
    onNavigate(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 bg-[#FDFCFB]/90 backdrop-blur-md border-b border-[#1A1A1A]/10">
      {/* Top Utility Status Bar */}
      <div className="bg-[#F7F6F2] border-b border-[#1A1A1A]/10 px-4 py-1.5 text-[11px] font-mono text-[#1A1A1A]/70 hidden sm:flex justify-between items-center">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[#A67C52]">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span className="font-bold">STATUS:</span> Accepting Q3 Partner Applications
          </span>
          <span className="text-[#1A1A1A]/20">|</span>
          <span>LOCATION: South Africa (Gauteng, WC, KZN & Remote)</span>
        </div>
        <div className="flex items-center gap-4">
          {onOpenCalculator && (
            <button
              onClick={onOpenCalculator}
              className="text-[#A67C52] hover:text-[#1A1A1A] font-bold transition-colors inline-flex items-center gap-1"
            >
              <Calculator size={12} />
              ROI Modeler
            </button>
          )}
          <span className="text-[#1A1A1A]/20">|</span>
          <span className="text-[#1A1A1A]/50">Sweat Equity & Execution Studio</span>
        </div>
      </div>

      {/* Main Nav Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <button
          onClick={() => handleNavClick('home')}
          className="text-left focus:outline-none focus:ring-1 focus:ring-[#A67C52] p-1 rounded"
        >
          <HexagonLogo height={44} />
        </button>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1 bg-[#F7F6F2] border border-[#1A1A1A]/10 p-1.5 rounded-lg">
          {navItems.map((item) => {
            const isActive = currentView === item.value;
            return (
              <button
                key={item.value}
                onClick={() => handleNavClick(item.value)}
                className={`px-4 py-1.5 text-[11px] font-mono uppercase tracking-[0.15em] rounded transition-all duration-200 ${
                  isActive
                    ? 'bg-[#1A1A1A] text-white font-bold'
                    : 'text-[#1A1A1A]/70 hover:text-[#1A1A1A] hover:bg-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right CTA */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={() => handleNavClick('apply')}
            className={`px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-[0.2em] rounded transition-all duration-200 flex items-center gap-2 ${
              currentView === 'apply'
                ? 'bg-[#A67C52] text-white shadow'
                : 'bg-[#1A1A1A] hover:bg-[#A67C52] text-white shadow-sm'
            }`}
          >
            <span>Apply Now</span>
            <ArrowUpRight size={14} />
          </button>
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-[#1A1A1A] hover:text-[#A67C52] focus:outline-none"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#F7F6F2] border-b border-[#1A1A1A]/10 px-4 pt-3 pb-6 space-y-3">
          <div className="flex flex-col space-y-1">
            {navItems.map((item) => {
              const isActive = currentView === item.value;
              return (
                <button
                  key={item.value}
                  onClick={() => handleNavClick(item.value)}
                  className={`w-full text-left px-4 py-2.5 text-xs font-mono uppercase tracking-[0.15em] rounded ${
                    isActive
                      ? 'bg-[#1A1A1A] text-white font-bold border-l-2 border-[#A67C52]'
                      : 'text-[#1A1A1A]/80 hover:bg-white hover:text-[#1A1A1A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#1A1A1A]/10 space-y-2">
            <button
              onClick={() => handleNavClick('apply')}
              className="w-full py-3 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono font-bold uppercase tracking-[0.2em] rounded flex items-center justify-center gap-2"
            >
              <span>Submit Partner Application</span>
              <ArrowUpRight size={14} />
            </button>
            {onOpenCalculator && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCalculator();
                }}
                className="w-full py-2.5 bg-white text-[#A67C52] text-xs font-mono uppercase tracking-[0.15em] font-bold rounded flex items-center justify-center gap-2 border border-[#1A1A1A]/10"
              >
                <Calculator size={14} />
                <span>Launch Financial Calculator</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
