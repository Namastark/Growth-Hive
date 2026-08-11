import React, { useState } from 'react';
import { ViewMode, NavigationOptions } from '../types';
import { 
  ArrowUpRight, CheckCircle2, ShieldCheck, Wrench, Cpu, Target, 
  TrendingUp, Layers, CheckSquare, Sparkles, RefreshCw
} from 'lucide-react';

interface StudioPageProps {
  onNavigate: (view: ViewMode, options?: NavigationOptions) => void;
}

export const StudioPage: React.FC<StudioPageProps> = ({ onNavigate }) => {
  // Interactive Self-Audit state
  const [auditScores, setAuditScores] = useState<Record<string, boolean>>({
    'q1': true,
    'q2': false,
    'q3': false,
    'q4': true,
    'q5': false,
    'q6': false,
  });

  const auditQuestions = [
    { id: 'q1', text: 'Does your business have gross profit margins exceeding 35%?', category: 'Unit Economics' },
    { id: 'q2', text: 'Can you respond to inbound web/WhatsApp leads within 5 minutes?', category: 'Marketing Stack' },
    { id: 'q3', text: 'Do you have a structured outbound pipeline targeting commercial buyers?', category: 'BizDev' },
    { id: 'q4', text: 'Are field technicians or staff operating with digitized SOPs?', category: 'Operations' },
    { id: 'q5', text: 'Do you track customer acquisition cost (CAC) vs customer lifetime value (LTV)?', category: 'Analytics' },
    { id: 'q6', text: 'Are you ready to fund direct media, materials, and third-party software costs?', category: 'Commitment' },
  ];

  const totalChecked = Object.values(auditScores).filter(Boolean).length;
  const auditHealthScore = Math.round((totalChecked / auditQuestions.length) * 100);

  const toggleAudit = (id: string) => {
    setAuditScores(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-20 pb-24 font-sans text-[#1A1A1A]">
      {/* Header Banner */}
      <section className="bg-[#F7F6F2] border-b border-[#1A1A1A]/10 pt-12 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-white border border-[#1A1A1A]/10 text-[10px] font-mono tracking-[0.25em] font-bold text-[#A67C52] uppercase">
            <span>THE STUDIO PHILOSOPHY</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-heading font-black text-[#1A1A1A] uppercase tracking-tighter leading-none">
            We Don't Sell Advice. <br />
            <span className="text-[#A67C52]">We Co-Execute in the Trenches.</span>
          </h1>

          <p className="text-base sm:text-xl text-[#1A1A1A]/80 max-w-3xl leading-relaxed font-medium">
            Most consultants give you a list of things to do. Growth Hive installs the systems, executes the campaigns, builds the software, and takes responsibility for the output.
          </p>
        </div>
      </section>

      {/* Philosophy Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-[#F7F6F2] border border-[#1A1A1A]/10 p-8 space-y-4">
            <div className="w-10 h-10 bg-white border border-[#1A1A1A]/10 flex items-center justify-center text-[#A67C52]">
              <Cpu size={20} />
            </div>
            <h3 className="text-xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight">Execution Over Advice</h3>
            <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
              We write the sales scripts, code the custom quote calculators, build the WhatsApp API integrations, and manage outbound email campaigns. We do the heavy lifting.
            </p>
          </div>

          <div className="bg-[#F7F6F2] border border-[#1A1A1A]/10 p-8 space-y-4">
            <div className="w-10 h-10 bg-white border border-[#1A1A1A]/10 flex items-center justify-center text-[#A67C52]">
              <TrendingUp size={20} />
            </div>
            <h3 className="text-xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight">Aligned Incentives</h3>
            <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
              Through our Shared Hustle and Hybrid commercial models, our revenue is directly linked to your gross profit growth. If you don't scale, we don't prosper.
            </p>
          </div>

          <div className="bg-[#F7F6F2] border border-[#1A1A1A]/10 p-8 space-y-4">
            <div className="w-10 h-10 bg-white border border-[#1A1A1A]/10 flex items-center justify-center text-[#A67C52]">
              <ShieldCheck size={20} />
            </div>
            <h3 className="text-xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight">Strict South African Focus</h3>
            <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
              We understand the local operating context in South Africa: loadshedding backup costs, POPIA compliance, localized trade dynamics, and cash flow constraints.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Self-Audit Tool */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#F7F6F2] border border-[#1A1A1A]/10 p-6 md:p-10 text-[#1A1A1A] space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1A1A1A]/10 pb-6">
            <div>
              <div className="inline-flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] text-[#A67C52] uppercase font-bold mb-2">
                <CheckSquare size={14} />
                Self-Diagnostic Tool
              </div>
              <h2 className="text-2xl md:text-4xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight">
                Business Readiness Self-Audit
              </h2>
            </div>
            <div className="text-right">
              <span className="font-mono text-xs text-[#1A1A1A]/50 uppercase tracking-widest font-bold block">SYSTEM READINESS SCORE</span>
              <span className="text-2xl font-mono font-black text-emerald-700">{auditHealthScore}% Ready</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {auditQuestions.map((q) => {
              const isChecked = auditScores[q.id];
              return (
                <div
                  key={q.id}
                  onClick={() => toggleAudit(q.id)}
                  className={`p-4 border cursor-pointer transition-all flex items-start gap-3 ${
                    isChecked
                      ? 'bg-white border-[#1A1A1A] text-[#1A1A1A]'
                      : 'bg-white/50 border-[#1A1A1A]/10 text-[#1A1A1A]/60 hover:border-[#1A1A1A]/30'
                  }`}
                >
                  <div className={`w-5 h-5 border mt-0.5 flex items-center justify-center shrink-0 ${
                    isChecked ? 'bg-[#1A1A1A] border-[#1A1A1A] text-white' : 'border-[#1A1A1A]/30'
                  }`}>
                    {isChecked && <CheckCircle2 size={14} />}
                  </div>
                  <div>
                    <span className="font-mono text-[10px] text-[#A67C52] uppercase block font-bold tracking-wider">{q.category}</span>
                    <span className="text-xs text-[#1A1A1A]/80 leading-relaxed font-medium">{q.text}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white p-5 border border-[#1A1A1A]/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-[#1A1A1A]/70">
              <span className="text-[#1A1A1A] font-bold block mb-0.5">Audit Assessment:</span>
              {auditHealthScore >= 60
                ? 'Your business shows strong foundational metrics for sweat equity co-execution.'
                : 'Your business has operational bottlenecks that Growth Hive can help systematically fix.'}
            </div>

            <button
              onClick={() => onNavigate('apply', { serviceName: 'Studio Readiness Self-Audit' })}
              className="px-6 py-3 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono font-bold uppercase tracking-[0.15em] shrink-0 flex items-center gap-2"
            >
              <span>Submit Profile for Review</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <h2 className="text-3xl sm:text-4xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight">
          Ready to Execute with Growth Hive?
        </h2>
        <p className="text-sm text-[#1A1A1A]/70 max-w-xl mx-auto">
          We limit our studio cohort to 4 active partner businesses per quarter to ensure deep operational focus.
        </p>
        <button
          onClick={() => onNavigate('apply', { serviceName: 'Q3 Cohort Co-Execution Partnership' })}
          className="px-10 py-5 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono font-bold uppercase tracking-[0.2em] inline-flex items-center gap-2 shadow-lg"
        >
          <span>Apply for Q3 Cohort</span>
          <ArrowUpRight size={16} />
        </button>
      </section>
    </div>
  );
};
