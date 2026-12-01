import React, { useState } from 'react';
import { ViewMode, NavigationOptions, ServicePillar } from '../types';
import { SERVICE_PILLARS, ARTICLES, QUALIFICATION_MATRIX, COMMERCIAL_MODELS } from '../data/mockData';
import { CommercialCalculator } from '../components/CommercialCalculator';
import { ContactSection } from '../components/ContactSection';
import { 
  ArrowRight, ArrowUpRight, CheckCircle2, XCircle, ShieldCheck, 
  TrendingUp, Target, Cpu, Layers, Building2, Wrench, Factory, Truck, Briefcase, GraduationCap,
  ChevronRight, ArrowDown
} from 'lucide-react';

interface HomePageProps {
  onNavigate: (view: ViewMode, options?: NavigationOptions) => void;
  onSelectArticle?: (articleId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onSelectArticle
}) => {
  const [activeAudienceFilter, setActiveAudienceFilter] = useState<string>('All');

  const audienceTypes = [
    { id: 'All', label: 'All SMEs', icon: Building2 },
    { id: 'Trades', label: 'Trades & Contractors', icon: Wrench },
    { id: 'Manufacturing', label: 'Boutique Manufacturers', icon: Factory },
    { id: 'Logistics', label: 'Logistics & Transport', icon: Truck },
    { id: 'Services', label: 'B2B Service Operators', icon: Briefcase },
  ];

  return (
    <div className="space-y-24 md:space-y-32 pb-24 font-sans text-[#e5e4df]">
      {/* ===================================================
          1. HERO SECTION
          =================================================== */}
      <section className="relative pt-12 md:pt-20 pb-16 overflow-hidden border-b border-[#1A1A1A]/10 bg-[#FDFCFB]">
        {/* Subtle Background Pattern */}
        <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
          {/* Eyebrow Status Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#F7F6F2] border border-[#1A1A1A]/10 rounded-full text-[10px] font-mono tracking-[0.25em] font-bold text-[#A67C52] uppercase">
            <span className="w-2 h-2 rounded-full bg-[#A67C52]" />
            <span className="text-[#1A1A1A] font-bold">GROWTH HIVE</span>
            <span className="text-[#1A1A1A]/30">/</span>
            <span>A SWEAT EQUITY STUDIO</span>
          </div>

          {/* Strong Headline */}
          <div className="max-w-4xl space-y-6">
            <h1 className="text-5xl sm:text-6xl lg:text-8xl font-heading font-black text-[#1A1A1A] tracking-tighter uppercase leading-[0.92]">
              We Don't Spend Money. <br />
              <span className="text-[#A67C52]">We Invest Execution.</span>
            </h1>

            <p className="text-xl md:text-2xl text-[#1A1A1A]/80 max-w-2xl font-medium leading-snug">
              Growth Hive is a South African sweat equity studio. We build marketing systems, operational infrastructure, and business development engines for committed SME operators.
            </p>
          </div>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
            <button
              onClick={() => onNavigate('apply', { serviceName: 'Sweat Equity Co-Execution Partnership' })}
              className="px-10 py-5 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono font-bold uppercase tracking-[0.2em] transition-all duration-200 flex items-center justify-center gap-3 shadow-md"
            >
              <span>Submit Application</span>
              <ArrowUpRight size={16} />
            </button>

            <a
              href="#commercial-models"
              className="px-10 py-5 bg-[#F7F6F2] hover:bg-white text-[#1A1A1A] text-xs font-mono uppercase tracking-[0.2em] font-bold border border-[#1A1A1A] transition-colors flex items-center justify-center gap-2"
            >
              <span>Explore Commercial Models</span>
              <ArrowDown size={14} className="text-[#1A1A1A]/60" />
            </a>
          </div>

          {/* Key Facts Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-12 border-t border-[#1A1A1A]/10 text-xs font-mono">
            <div className="space-y-1">
              <span className="text-[#1A1A1A]/50 block text-[10px] tracking-[0.2em] uppercase font-bold">CASH INVESTED BY US</span>
              <span className="text-[#1A1A1A] font-bold text-base">R0 Cash</span>
            </div>
            <div className="space-y-1">
              <span className="text-[#1A1A1A]/50 block text-[10px] tracking-[0.2em] uppercase font-bold">OUR CONTRIBUTION</span>
              <span className="text-[#A67C52] font-bold text-base">100% Execution</span>
            </div>
            <div className="space-y-1">
              <span className="text-[#1A1A1A]/50 block text-[10px] tracking-[0.2em] uppercase font-bold">CLIENT CONTRIBUTION</span>
              <span className="text-[#1A1A1A] font-bold text-base">Direct Business Costs</span>
            </div>
            <div className="space-y-1">
              <span className="text-[#1A1A1A]/50 block text-[10px] tracking-[0.2em] uppercase font-bold">COMMERCIAL MODELS</span>
              <span className="text-[#A67C52] font-bold text-base">Studio / Shared / Hybrid</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================
          2. WHAT WE BUILD
          =================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1A1A1A]/10 pb-6">
          <div>
            <span className="font-mono text-[10px] text-[#A67C52] uppercase tracking-[0.3em] font-bold block mb-2">
              01 / SYSTEMIC CAPABILITIES
            </span>
            <h2 className="text-3xl md:text-5xl font-heading font-black text-[#1A1A1A] tracking-tighter uppercase">
              What We Build
            </h2>
          </div>
          <p className="text-xs text-[#1A1A1A]/70 max-w-md font-mono leading-relaxed">
            We don't sell marketing packages. We construct integrated business engines that link lead acquisition directly to operational delivery and profit.
          </p>
        </div>

        {/* 3 Pillars Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {SERVICE_PILLARS.map((pillar) => (
            <div
              key={pillar.id}
              className="bg-[#F7F6F2] border border-[#1A1A1A]/10 hover:border-[#1A1A1A]/30 p-8 transition-all duration-200 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 bg-white border border-[#1A1A1A]/10 flex items-center justify-center text-[#A67C52]">
                    {pillar.id === 'bizdev' && <TrendingUp size={20} />}
                    {pillar.id === 'marketing' && <Target size={20} />}
                    {pillar.id === 'operations' && <Cpu size={20} />}
                  </div>
                  <span className="font-mono text-[10px] text-[#1A1A1A]/50 uppercase tracking-[0.2em] font-bold">
                    PILLAR 0{SERVICE_PILLARS.indexOf(pillar) + 1}
                  </span>
                </div>

                <h3 className="text-xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight">
                  {pillar.title}
                </h3>

                <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
                  {pillar.description}
                </p>

                <div className="pt-2 border-t border-[#1A1A1A]/10 space-y-2">
                  <span className="font-mono text-[10px] text-[#A67C52] uppercase tracking-[0.2em] block font-bold">
                    CORE SYSTEMS BUILT
                  </span>
                  <ul className="space-y-2 text-xs text-[#1A1A1A]/80">
                    {pillar.deliverables.slice(0, 3).map((d, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 size={13} className="text-[#A67C52] shrink-0 mt-0.5" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                onClick={() => onNavigate('services')}
                className="w-full py-3 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-[11px] font-mono uppercase tracking-[0.15em] font-bold transition-colors flex items-center justify-center gap-2"
              >
                <span>View Full {pillar.title} Stack</span>
                <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ===================================================
          3. WHO WE SUPPORT
          =================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1A1A1A]/10 pb-6">
          <div>
            <span className="font-mono text-[10px] text-[#A67C52] uppercase tracking-[0.3em] font-bold block mb-2">
              02 / TARGET OPERATORS
            </span>
            <h2 className="text-3xl md:text-5xl font-heading font-black text-[#1A1A1A] tracking-tighter uppercase">
              Who We Support
            </h2>
          </div>
          <p className="text-xs text-[#1A1A1A]/70 max-w-md font-mono leading-relaxed">
            We work exclusively with committed owner-operators who possess proven delivery capabilities and real gross margins.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {audienceTypes.map((t) => {
            const Icon = t.icon;
            const isActive = activeAudienceFilter === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveAudienceFilter(t.id)}
                className={`px-4 py-2 rounded text-xs font-mono transition-all flex items-center gap-2 ${
                  isActive
                    ? 'bg-[#1A1A1A] text-white font-bold'
                    : 'bg-[#F7F6F2] text-[#1A1A1A]/70 hover:text-[#1A1A1A] border border-[#1A1A1A]/10'
                }`}
              >
                <Icon size={14} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Audience Grid Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              title: 'Trades & Contractors',
              sector: 'Solar, Electrical, Plumbing, HVAC, Construction',
              bottleneck: 'High technical skill; manual quoting delays and inconsistent project pipeline.',
              solution: 'Automated job costing calculator, instant WhatsApp dispatch, B2B property manager outreach.',
              icon: Wrench
            },
            {
              title: 'Boutique Manufacturers',
              sector: 'Precision Engineering, Metalwork, Woodwork, Artisan Crafts',
              bottleneck: 'High product quality; thin local retail margins and reliance on word-of-mouth.',
              solution: 'Direct B2B corporate catalog, international e-commerce logistics, digital RFQ pipeline.',
              icon: Factory
            },
            {
              title: 'Logistics & Distribution',
              sector: 'Refrigerated Transport, Local Courier, Warehousing',
              bottleneck: 'Fleet sitting idle mid-week; fixed vehicle lease costs.',
              solution: 'Targeted B2B food supplier acquisition, live driver dispatch portal, automated SLA billing.',
              icon: Truck
            },
            {
              title: 'B2B Commercial Services',
              sector: 'Security, Facilities Management, Equipment Rental',
              bottleneck: 'Revenue concentration in 1-2 legacy accounts; slow sales cycles.',
              solution: 'Outbound cold prospecting engine, contract SLA frameworks, CRM automation.',
              icon: Briefcase
            },
            {
              title: 'Niche Education & Training',
              sector: 'Vocational Academies, Operator Certification',
              bottleneck: 'High drop-off between inquiry and paid enrollment.',
              solution: 'High-converting student enrollment portal, automated WhatsApp lead nurture, payment plan integration.',
              icon: GraduationCap
            },
            {
              title: 'Owner-Operated SMEs',
              sector: 'ZAR 1M – ZAR 30M Annual Turnover',
              bottleneck: 'Owner trapped in daily firefighting with no systematic growth engine.',
              solution: 'Full 3-pillar integration (BizDev + Marketing + Operations) under Shared Hustle equity model.',
              icon: Building2
            }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white border border-[#1A1A1A]/10 p-6 space-y-4 hover:border-[#1A1A1A]/30 transition-colors"
              >
                <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-[#F7F6F2] text-[#A67C52]">
                      <Icon size={18} />
                    </div>
                    <div>
                      <h4 className="font-heading font-black text-[#1A1A1A] text-base uppercase">
                        {item.title}
                      </h4>
                      <span className="font-mono text-[10px] text-[#1A1A1A]/50">{item.sector}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="font-mono text-[10px] text-[#1A1A1A]/50 uppercase tracking-[0.2em] block font-bold">
                      TYPICAL BOTTLENECK
                    </span>
                    <p className="text-[#1A1A1A]/70 mt-0.5">{item.bottleneck}</p>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] text-[#A67C52] uppercase tracking-[0.2em] block font-bold">
                      WHAT GROWTH HIVE BUILDS
                    </span>
                    <p className="text-[#1A1A1A] font-medium mt-0.5">{item.solution}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ===================================================
          4. HOW WE SUPPORT (THE EXECUTION PROCESS)
          =================================================== */}
      <section className="bg-[#F7F6F2] border-y border-[#1A1A1A]/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1A1A1A]/10 pb-6">
            <div>
              <span className="font-mono text-[10px] text-[#A67C52] uppercase tracking-[0.3em] font-bold block mb-2">
                03 / EXECUTION MECHANICS
              </span>
              <h2 className="text-3xl md:text-5xl font-heading font-black text-[#1A1A1A] tracking-tighter uppercase">
                How We Support
              </h2>
            </div>
            <p className="text-xs text-[#1A1A1A]/70 max-w-md font-mono leading-relaxed">
              We execute in disciplined 90-day sprints. No endless advisory meetings. Pure implementation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Unit Economics Audit',
                timeline: 'Week 1 – 2',
                desc: 'We analyze your current gross margins, diagnostic costs, capacity limits, and pricing strategy. We establish the financial baseline.'
              },
              {
                step: '02',
                title: 'Infrastructure Setup',
                timeline: 'Week 3 – 6',
                desc: 'We construct your digital assets: conversion-optimized web engine, automated quote calculator, CRM lead routing, and B2B prospecting stack.'
              },
              {
                step: '03',
                title: 'Co-Execution Sprint',
                timeline: 'Month 2 – 6',
                desc: 'We launch paid intent capture, execute outbound account campaigns, train field staff on dispatch tools, and manage the sales pipeline daily.'
              },
              {
                step: '04',
                title: 'Profit-Share Scale',
                timeline: 'Ongoing',
                desc: 'We optimize gross profit margins, review cash flow, and realize sweat equity profit-share strictly on growth generated above baseline.'
              }
            ].map((s, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#1A1A1A]/10 p-6 space-y-3 relative"
              >
                <div className="flex justify-between items-center font-mono">
                  <span className="text-2xl font-black text-[#A67C52]">{s.step}</span>
                  <span className="text-[10px] text-[#1A1A1A] bg-[#F7F6F2] px-2 py-0.5 font-bold uppercase tracking-wider">{s.timeline}</span>
                </div>
                <h3 className="text-lg font-heading font-black text-[#1A1A1A] uppercase tracking-tight">
                  {s.title}
                </h3>
                <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================
          5. COMMERCIAL MODELS & CALCULATOR
          =================================================== */}
      <section id="commercial-models" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1A1A1A]/10 pb-6">
          <div>
            <span className="font-mono text-[10px] text-[#A67C52] uppercase tracking-[0.3em] font-bold block mb-2">
              04 / FINANCIAL ALIGNMENT
            </span>
            <h2 className="text-3xl md:text-5xl font-heading font-black text-[#1A1A1A] tracking-tighter uppercase">
              Commercial Models
            </h2>
          </div>
          <p className="text-xs text-[#1A1A1A]/70 max-w-md font-mono leading-relaxed">
            Choose the model that matches your capital structure and risk appetite.
          </p>
        </div>

        {/* Embedded Interactive Calculator */}
        <CommercialCalculator
          onApplyWithModel={(model) => onNavigate('apply', {
            serviceName: `Commercial Model (${model})`,
            initialModel: model
          })}
          onNavigate={onNavigate}
        />
      </section>

      {/* ===================================================
          5. JOURNAL / OPERATIONAL PLAYBOOKS
          =================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1A1A1A]/10 pb-6">
          <div>
            <span className="font-mono text-[10px] text-[#A67C52] uppercase tracking-[0.3em] font-bold block mb-2">
              05 / OPERATIONAL INSIGHTS
            </span>
            <h2 className="text-3xl md:text-5xl font-heading font-black text-[#1A1A1A] tracking-tighter uppercase">
              Journal & Playbooks
            </h2>
          </div>
          <button
            onClick={() => onNavigate('journal')}
            className="text-xs font-mono text-[#A67C52] hover:underline flex items-center gap-1 font-bold tracking-wider uppercase"
          >
            Explore All Playbooks →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ARTICLES.map((article) => (
            <div
              key={article.id}
              onClick={() => {
                if (onSelectArticle) onSelectArticle(article.id);
                onNavigate('journal');
              }}
              className="bg-[#F7F6F2] border border-[#1A1A1A]/10 hover:border-[#1A1A1A]/30 p-6 space-y-4 cursor-pointer transition-all duration-200 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center text-[10px] font-mono text-[#1A1A1A]/50">
                  <span className="text-[#A67C52] font-bold uppercase tracking-wider">{article.category}</span>
                  <span>{article.readTime}</span>
                </div>

                <h3 className="text-lg font-heading font-black text-[#1A1A1A] hover:text-[#A67C52] uppercase tracking-tight transition-colors leading-snug">
                  {article.title}
                </h3>

                <p className="text-xs text-[#1A1A1A]/70 leading-relaxed line-clamp-3">
                  {article.excerpt}
                </p>
              </div>

              <div className="pt-3 border-t border-[#1A1A1A]/10 flex items-center justify-between text-xs font-mono text-[#A67C52] font-bold uppercase tracking-wider">
                <span>Read Playbook</span>
                <ArrowRight size={14} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===================================================
          6. WHO WE DON'T SUPPORT (INTENTIONAL FILTER)
          =================================================== */}
      <section className="bg-[#F7F6F2] border-y border-[#1A1A1A]/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="font-mono text-[10px] text-[#A67C52] uppercase tracking-[0.3em] font-bold block">
              06 / INTENTIONAL QUALIFICATION
            </span>
            <h2 className="text-3xl md:text-5xl font-heading font-black text-[#1A1A1A] tracking-tighter uppercase">
              Who We Don't Support
            </h2>
            <p className="text-xs text-[#1A1A1A]/70 font-mono leading-relaxed">
              We intentionally repel window shoppers and time-wasters so we can focus 100% of our execution energy on committed operators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Column 1: REPEL */}
            <div className="bg-white border border-red-200 p-6 md:p-8 space-y-6">
              <div className="flex items-center gap-3 border-b border-red-200 pb-4">
                <XCircle size={24} className="text-red-600 shrink-0" />
                <div>
                  <h3 className="text-lg font-heading font-black text-[#1A1A1A] uppercase tracking-wider">
                    DO NOT APPLY IF YOU ARE:
                  </h3>
                  <span className="font-mono text-[10px] text-red-600 font-bold uppercase tracking-wider">AUTOMATIC DISQUALIFICATION</span>
                </div>
              </div>

              <div className="space-y-4">
                {QUALIFICATION_MATRIX.repels.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs">
                    <XCircle size={16} className="text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#1A1A1A] block font-heading text-sm uppercase font-bold">{item.title}</strong>
                      <span className="text-[#1A1A1A]/70">{item.description}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 2: ATTRACT */}
            <div className="bg-white border border-emerald-200 p-6 md:p-8 space-y-6">
              <div className="flex items-center gap-3 border-b border-emerald-200 pb-4">
                <CheckCircle2 size={24} className="text-emerald-600 shrink-0" />
                <div>
                  <h3 className="text-lg font-heading font-black text-[#1A1A1A] uppercase tracking-wider">
                    APPLY IMMEDIATELY IF YOU ARE:
                  </h3>
                  <span className="font-mono text-[10px] text-emerald-600 font-bold uppercase tracking-wider">HIGH FIT PARTNER ALIGNMENT</span>
                </div>
              </div>

              <div className="space-y-4">
                {QUALIFICATION_MATRIX.attracts.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs">
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#1A1A1A] block font-heading text-sm uppercase font-bold">{item.title}</strong>
                      <span className="text-[#1A1A1A]/70">{item.description}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================
          7. EMBEDDED DIRECT CONTACT SECTION
          =================================================== */}
      <ContactSection />

      {/* ===================================================
          8. APPLICATION CTA BANNER
          =================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#1A1A1A] text-white p-8 md:p-14 text-center space-y-6 relative overflow-hidden">
          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            <span className="font-mono text-[10px] text-[#A67C52] uppercase tracking-[0.3em] font-bold block">
              READY TO BUILD YOUR BUSINESS ENGINE?
            </span>

            <h2 className="text-3xl sm:text-4xl md:text-6xl font-heading font-black text-white tracking-tighter uppercase leading-tight">
              Stop Paying Retainers for Impressions. Demand Execution.
            </h2>

            <p className="text-sm md:text-base text-white/80 leading-relaxed max-w-xl mx-auto">
              Submit your business profile in 4 minutes. If your unit economics and gross margins qualify, we schedule a 20-minute Unit Economics Audit with a senior studio partner.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => onNavigate('apply', { serviceName: 'Partner Co-Execution Application' })}
                className="w-full sm:w-auto px-10 py-5 bg-[#A67C52] hover:bg-white hover:text-[#1A1A1A] text-white text-xs font-mono font-bold uppercase tracking-[0.2em] transition-all duration-200 flex items-center justify-center gap-3 shadow-xl"
              >
                <span>Submit Partner Application</span>
                <ArrowUpRight size={16} />
              </button>

              <button
                onClick={() => onNavigate('studio')}
                className="w-full sm:w-auto px-8 py-5 bg-transparent hover:bg-white/10 text-white text-xs font-mono uppercase tracking-[0.2em] font-bold border border-white/30 transition-colors"
              >
                Review Studio Philosophy
              </button>
            </div>

            <div className="pt-6 flex items-center justify-center gap-2 text-xs font-mono text-white/50">
              <ShieldCheck size={14} className="text-[#A67C52]" />
              <span>Strictly confidential. No spam. No pushy sales calls.</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
