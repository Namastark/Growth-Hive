import React from 'react';
import { ViewMode, NavigationOptions } from '../types';
import { ApplicationForm } from '../components/ApplicationForm';
import { ShieldCheck, HelpCircle, CheckCircle2, Layers, Tag } from 'lucide-react';

interface ApplyPageProps {
  onNavigate: (view: ViewMode, options?: NavigationOptions) => void;
  serviceName?: string;
  initialModel?: 'Studio' | 'Shared Hustle' | 'Hybrid' | 'Undecided';
}

export const ApplyPage: React.FC<ApplyPageProps> = ({
  onNavigate,
  serviceName = 'Sweat Equity Co-Execution',
  initialModel = 'Undecided'
}) => {
  return (
    <div className="space-y-16 pb-24 font-sans text-[#1A1A1A]">
      {/* Header */}
      <section className="bg-[#F7F6F2] border-b border-[#1A1A1A]/10 pt-12 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-white border border-[#1A1A1A]/10 text-[10px] font-mono tracking-[0.25em] font-bold text-[#A67C52] uppercase">
              <span>PARTNER SELECTION</span>
            </div>

            {serviceName && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#1A1A1A] text-white text-[10px] font-mono tracking-wider font-bold uppercase">
                <Tag size={12} className="text-[#A67C52]" />
                <span>Selected Focus: {serviceName}</span>
              </div>
            )}
          </div>

          <h1 className="text-4xl sm:text-6xl font-heading font-black text-[#1A1A1A] uppercase tracking-tighter leading-none">
            Partner Application. <br />
            <span className="text-[#A67C52]">
              {serviceName ? `${serviceName} Co-Execution` : 'Co-Execution Selection Process'}
            </span>
          </h1>

          <p className="text-base sm:text-xl text-[#1A1A1A]/80 max-w-3xl leading-relaxed font-medium">
            You are applying for Growth Hive co-execution for <strong className="text-[#1A1A1A]">{serviceName}</strong>. We review your unit economics, gross margins, and founder commitment before scheduling an initial 20-minute Unit Economics Audit.
          </p>
        </div>
      </section>

      {/* Main Application Form Container */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ApplicationForm
          serviceName={serviceName}
          initialModel={initialModel}
          onNavigate={onNavigate}
        />
      </section>

      {/* Qualification FAQs */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-[#1A1A1A]/10 pb-4">
          <span className="font-mono text-[10px] text-[#A67C52] uppercase font-bold tracking-[0.2em]">
            APPLICATION FREQUENTLY ASKED QUESTIONS
          </span>
          <h2 className="text-2xl sm:text-3xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight mt-1">
            What Happens After You Apply?
          </h2>
        </div>

        <div className="space-y-4">
          {[
            {
              q: 'How fast do you review applications?',
              a: 'Every application is reviewed within 24 to 48 business hours by a senior studio partner.'
            },
            {
              q: 'Does Growth Hive charge an initial application fee?',
              a: 'No. Application and initial Unit Economics Audits are 100% free of charge.'
            },
            {
              q: 'What direct costs is the business responsible for?',
              a: 'Clients fund their own direct business costs: ad spend paid directly to ad platforms, software tools, or materials. Growth Hive contributes strategy, systems, marketing infrastructure, and execution.'
            },
            {
              q: 'What if my revenue is under R100,000 per month?',
              a: 'Early-stage or pre-revenue businesses are generally not a fit for our Shared Hustle profit-share model due to baseline risk. However, we can evaluate project milestones under our Studio model.'
            }
          ].map((faq, idx) => (
            <div key={idx} className="bg-[#F7F6F2] border border-[#1A1A1A]/10 p-6 space-y-2">
              <h3 className="font-heading font-black text-[#1A1A1A] text-lg uppercase tracking-tight flex items-center gap-2">
                <HelpCircle size={16} className="text-[#A67C52] shrink-0" />
                {faq.q}
              </h3>
              <p className="text-xs text-[#1A1A1A]/70 leading-relaxed pl-6 font-medium">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
