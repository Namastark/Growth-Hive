import React, { useState } from 'react';
import { ViewMode, NavigationOptions, ServicePillar } from '../types';
import { SERVICE_PILLARS } from '../data/mockData';
import { 
  TrendingUp, Target, Cpu, CheckCircle2, ArrowUpRight, 
  Layers, Download, FileText, ChevronRight 
} from 'lucide-react';

interface ServicesPageProps {
  onNavigate: (view: ViewMode, options?: NavigationOptions) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ onNavigate }) => {
  const [selectedPillarId, setSelectedPillarId] = useState<'bizdev' | 'marketing' | 'operations'>('bizdev');

  const activePillar = SERVICE_PILLARS.find(p => p.id === selectedPillarId) || SERVICE_PILLARS[0];

  return (
    <div className="space-y-16 pb-24 font-sans text-[#1A1A1A]">
      {/* Header */}
      <section className="bg-[#F7F6F2] border-b border-[#1A1A1A]/10 pt-12 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-white border border-[#1A1A1A]/10 text-[10px] font-mono tracking-[0.25em] font-bold text-[#A67C52] uppercase">
            <span>INTEGRATED SYSTEM PILLARS</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-heading font-black text-[#1A1A1A] uppercase tracking-tighter leading-none">
            Three Pillars. <br />
            <span className="text-[#A67C52]">One Connected Growth Engine.</span>
          </h1>

          <p className="text-base sm:text-xl text-[#1A1A1A]/80 max-w-3xl leading-relaxed font-medium">
            We do not sell dozens of isolated marketing services. Everything we build connects sales pipelines directly to operational dispatch, job costing, and customer retention.
          </p>
        </div>
      </section>

      {/* Pillar Selection Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SERVICE_PILLARS.map((p) => {
            const isActive = p.id === selectedPillarId;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPillarId(p.id)}
                className={`p-6 text-left transition-all duration-200 border flex flex-col justify-between ${
                  isActive
                    ? 'bg-[#1A1A1A] text-white border-[#1A1A1A] shadow-md'
                    : 'bg-[#F7F6F2] text-[#1A1A1A]/70 border-[#1A1A1A]/10 hover:border-[#1A1A1A]/30 hover:text-[#1A1A1A]'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-2.5 ${isActive ? 'bg-[#A67C52] text-white' : 'bg-white text-[#A67C52] border border-[#1A1A1A]/10'}`}>
                    {p.id === 'bizdev' && <TrendingUp size={20} />}
                    {p.id === 'marketing' && <Target size={20} />}
                    {p.id === 'operations' && <Cpu size={20} />}
                  </div>
                  <span className={`font-mono text-[10px] uppercase tracking-widest font-bold ${isActive ? 'text-white/50' : 'text-[#1A1A1A]/50'}`}>
                    0{SERVICE_PILLARS.indexOf(p) + 1}
                  </span>
                </div>

                <div>
                  <h3 className={`font-heading font-black text-xl uppercase tracking-tight mb-1 ${isActive ? 'text-white' : 'text-[#1A1A1A]'}`}>
                    {p.title}
                  </h3>
                  <p className={`text-xs line-clamp-2 ${isActive ? 'text-white/70' : 'text-[#1A1A1A]/60'}`}>
                    {p.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Pillar Detailed View */}
        <div className="bg-[#F7F6F2] border border-[#1A1A1A]/10 p-6 md:p-10 space-y-8">
          <div className="border-b border-[#1A1A1A]/10 pb-6 space-y-2">
            <span className="font-mono text-[10px] text-[#A67C52] uppercase tracking-[0.2em] font-bold">
              PILLAR DETAIL & EXECUTION DELIVERABLES
            </span>
            <h2 className="text-2xl md:text-4xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight">
              {activePillar.title}
            </h2>
            <p className="text-sm text-[#1A1A1A]/80 max-w-3xl leading-relaxed">
              {activePillar.description}
            </p>
          </div>

          {/* Key Metric Impact Badge */}
          <div className="bg-white border-l-4 border-[#A67C52] p-4 border-t border-b border-r border-[#1A1A1A]/10 font-mono text-xs text-[#1A1A1A] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-[#1A1A1A]/50 block text-[9px] uppercase tracking-widest font-bold">VERIFIED SYSTEM IMPACT</span>
              <span className="text-[#1A1A1A] font-bold">{activePillar.keyMetricImpact}</span>
            </div>
            <div className="text-xs text-[#A67C52] font-sans font-bold">
              <strong>Highlight: </strong>{activePillar.caseStudyHighlight}
            </div>
          </div>

          {/* Systems Built Grid */}
          <div className="space-y-4">
            <h3 className="font-heading font-black text-lg text-[#1A1A1A] uppercase tracking-tight">
              Core Systems Built in this Pillar
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {activePillar.systemsBuilt.map((sys, idx) => (
                <div key={idx} className="bg-white border border-[#1A1A1A]/10 p-5 space-y-3">
                  <span className="font-mono text-[10px] text-[#A67C52] uppercase font-bold tracking-wider block">
                    SYSTEM 0{idx + 1}
                  </span>
                  <h4 className="font-heading font-black text-[#1A1A1A] text-base uppercase">
                    {sys.name}
                  </h4>
                  <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
                    {sys.purpose}
                  </p>
                  <div className="pt-2 border-t border-[#1A1A1A]/10 text-[10px] font-mono text-[#A67C52] font-bold">
                    Tech/Method: {sys.techOrMethod}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Deliverables Checklist */}
          <div className="space-y-4 pt-4 border-t border-[#1A1A1A]/10">
            <h3 className="font-heading font-black text-lg text-[#1A1A1A] uppercase tracking-tight">
              Complete Deliverable Checklist
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {activePillar.deliverables.map((del, idx) => (
                <div key={idx} className="flex items-start gap-3 bg-white p-3.5 border border-[#1A1A1A]/10">
                  <CheckCircle2 size={16} className="text-[#A67C52] shrink-0 mt-0.5" />
                  <span className="text-[#1A1A1A]/80 font-medium leading-normal">{del}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action CTA */}
          <div className="pt-6 border-t border-[#1A1A1A]/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-[#1A1A1A]/70 font-mono">
              Ready to install the {activePillar.title} into your business?
            </div>
            <button
              onClick={() => onNavigate('apply', {
                serviceName: `${activePillar.title} Pillar Integration`,
                initialModel: activePillar.id === 'bizdev' ? 'Shared Hustle' : activePillar.id === 'marketing' ? 'Studio' : 'Hybrid'
              })}
              className="px-8 py-4 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono font-bold uppercase tracking-[0.2em] transition-all flex items-center gap-2 shadow-md"
            >
              <span>Apply for System Integration</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
