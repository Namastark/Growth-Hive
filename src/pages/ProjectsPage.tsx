import React, { useState } from 'react';
import { ViewMode, NavigationOptions, Project } from '../types';
import { PROJECTS } from '../data/mockData';
import { 
  Building2, ArrowUpRight, CheckCircle2, Filter, MapPin, 
  TrendingUp, Clock, DollarSign, X
} from 'lucide-react';

interface ProjectsPageProps {
  onNavigate: (view: ViewMode, options?: NavigationOptions) => void;
  selectedProjectId?: string | null;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ onNavigate, selectedProjectId }) => {
  const [industryFilter, setIndustryFilter] = useState<string>('All');
  const [modelFilter, setModelFilter] = useState<string>('All');
  const [activeModalProject, setActiveModalProject] = useState<Project | null>(
    selectedProjectId ? PROJECTS.find(p => p.id === selectedProjectId) || null : null
  );

  const industries = ['All', 'Trades', 'Manufacturing', 'Logistics & Distribution', 'B2B Services'];
  const models = ['All', 'Shared Hustle', 'Studio', 'Hybrid'];

  const filteredProjects = PROJECTS.filter((p) => {
    const matchIndustry = industryFilter === 'All' || p.industry === industryFilter;
    const matchModel = modelFilter === 'All' || p.modelUsed === modelFilter;
    return matchIndustry && matchModel;
  });

  return (
    <div className="space-y-16 pb-24 font-sans text-[#1A1A1A]">
      {/* Header */}
      <section className="bg-[#F7F6F2] border-b border-[#1A1A1A]/10 pt-12 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-white border border-[#1A1A1A]/10 text-[10px] font-mono tracking-[0.25em] font-bold text-[#A67C52] uppercase">
            <span>VERIFIED PORTFOLIO</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-heading font-black text-[#1A1A1A] uppercase tracking-tighter leading-none">
            Built Ventures. <br />
            <span className="text-[#A67C52]">Real South African SME Outcomes.</span>
          </h1>

          <p className="text-base sm:text-xl text-[#1A1A1A]/80 max-w-3xl leading-relaxed font-medium">
            Examine how Growth Hive’s sweat equity execution transformed trade contractors, boutique manufacturers, and cold-chain logistics providers.
          </p>
        </div>
      </section>

      {/* Filter Controls */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-[#F7F6F2] border border-[#1A1A1A]/10 p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          {/* Industry Filters */}
          <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
            <span className="text-[#1A1A1A]/50 uppercase tracking-widest font-bold flex items-center gap-1 mr-2 text-[10px]">
              <Filter size={14} /> Industry:
            </span>
            {industries.map((ind) => (
              <button
                key={ind}
                onClick={() => setIndustryFilter(ind)}
                className={`px-3 py-1.5 transition-all font-bold ${
                  industryFilter === ind
                    ? 'bg-[#1A1A1A] text-white'
                    : 'bg-white text-[#1A1A1A]/70 hover:text-[#1A1A1A] border border-[#1A1A1A]/10'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>

          {/* Model Filters */}
          <div className="flex items-center gap-2 flex-wrap text-xs font-mono border-t md:border-t-0 md:border-l border-[#1A1A1A]/10 pt-3 md:pt-0 md:pl-4">
            <span className="text-[#1A1A1A]/50 uppercase tracking-widest font-bold mr-2 text-[10px]">Model:</span>
            {models.map((m) => (
              <button
                key={m}
                onClick={() => setModelFilter(m)}
                className={`px-3 py-1.5 transition-all font-bold ${
                  modelFilter === m
                    ? 'bg-[#A67C52] text-white'
                    : 'bg-white text-[#1A1A1A]/70 hover:text-[#1A1A1A] border border-[#1A1A1A]/10'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredProjects.map((p) => (
            <div
              key={p.id}
              className="bg-[#F7F6F2] border border-[#1A1A1A]/10 p-6 md:p-8 space-y-6 transition-all duration-200 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1A1A1A]/10 pb-4">
                  <div>
                    <h3 className="font-heading font-black text-[#1A1A1A] text-2xl uppercase tracking-tight">
                      {p.clientName}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-[#1A1A1A]/60 font-mono mt-0.5 font-medium">
                      <MapPin size={12} className="text-[#A67C52]" />
                      <span>{p.location}</span>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 bg-[#A67C52] text-white text-[10px] font-mono font-bold uppercase tracking-wider">
                    {p.modelUsed}
                  </span>
                </div>

                <p className="text-base font-heading font-black text-[#1A1A1A] uppercase tracking-tight leading-snug">
                  {p.headline}
                </p>

                <p className="text-xs text-[#1A1A1A]/70 leading-relaxed font-normal">
                  {p.summary}
                </p>

                {/* Metrics Box */}
                <div className="grid grid-cols-3 gap-2 bg-white p-3 border border-[#1A1A1A]/10 font-mono text-center">
                  <div>
                    <span className="text-[9px] text-[#1A1A1A]/50 uppercase tracking-widest font-bold block">REVENUE</span>
                    <span className="text-xs text-[#1A1A1A] font-black">{p.metrics.revenueGrowth}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-[#1A1A1A]/50 uppercase tracking-widest font-bold block">MARGIN GAIN</span>
                    <span className="text-xs text-emerald-700 font-black">{p.metrics.marginImprovement}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-[#1A1A1A]/50 uppercase tracking-widest font-bold block">TIMEFRAME</span>
                    <span className="text-xs text-[#A67C52] font-black">{p.metrics.timeframe}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  onClick={() => setActiveModalProject(p)}
                  className="w-full py-3 px-4 bg-white hover:bg-[#1A1A1A] hover:text-white text-[#1A1A1A] text-xs font-mono uppercase tracking-[0.15em] font-bold border border-[#1A1A1A]/20 transition-colors flex items-center justify-center gap-2"
                >
                  <span>Examine Execution Breakdown</span>
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Detailed Modal for Execution Breakdown */}
      {activeModalProject && (
        <div className="fixed inset-0 z-50 bg-[#1A1A1A]/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#F7F6F2] border-2 border-[#1A1A1A] max-w-3xl w-full p-6 md:p-8 text-[#1A1A1A] space-y-6 relative my-8 shadow-2xl">
            <button
              onClick={() => setActiveModalProject(null)}
              className="absolute top-4 right-4 p-2 text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white bg-white border border-[#1A1A1A]/20 transition-colors"
            >
              <X size={20} />
            </button>

            <div className="border-b border-[#1A1A1A]/10 pb-4 space-y-2">
              <span className="font-mono text-[10px] text-[#A67C52] uppercase font-bold tracking-widest">
                {activeModalProject.industry} / {activeModalProject.location}
              </span>
              <h2 className="text-2xl md:text-4xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight">
                {activeModalProject.clientName}
              </h2>
              <p className="text-xs font-mono text-[#A67C52] font-bold">
                Model: {activeModalProject.modelUsed} | Timeframe: {activeModalProject.metrics.timeframe}
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-white p-4 border border-[#1A1A1A]/10 space-y-1 border-l-4 border-l-rose-700">
                <span className="font-mono text-[10px] text-rose-700 uppercase font-bold tracking-widest block">
                  INITIAL OPERATIONAL BOTTLENECK
                </span>
                <p className="text-xs text-[#1A1A1A]/80 leading-relaxed font-medium">
                  {activeModalProject.initialBottleneck}
                </p>
              </div>

              <div className="space-y-2">
                <span className="font-mono text-xs text-[#1A1A1A] uppercase font-bold tracking-wider block">
                  GROWTH HIVE EXECUTION BREAKDOWN
                </span>
                <ul className="space-y-2 text-xs text-[#1A1A1A]/80">
                  {activeModalProject.growthHiveExecution.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 bg-white p-3 border border-[#1A1A1A]/10 font-medium">
                      <CheckCircle2 size={16} className="text-[#A67C52] shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {activeModalProject.quote && (
                <div className="border-l-4 border-[#A67C52] pl-4 py-2 bg-white p-4 border border-[#1A1A1A]/10 text-xs text-[#1A1A1A]/90 italic font-medium">
                  "{activeModalProject.quote.text}"
                  <span className="block font-mono text-[10px] text-[#A67C52] not-italic mt-2 font-bold uppercase tracking-wider">
                    — {activeModalProject.quote.author}, {activeModalProject.quote.role}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#1A1A1A]/10 flex justify-between items-center gap-4">
              <button
                onClick={() => setActiveModalProject(null)}
                className="px-4 py-3 bg-white text-xs font-mono text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white border border-[#1A1A1A]/20 transition-colors uppercase tracking-wider font-bold"
              >
                Close Case Study
              </button>
              <button
                onClick={() => {
                  const pName = activeModalProject.clientName;
                  const pModel = activeModalProject.modelUsed;
                  setActiveModalProject(null);
                  onNavigate('apply', {
                    serviceName: `${pName} Case Study Co-Execution`,
                    initialModel: pModel
                  });
                }}
                className="px-6 py-3 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono font-bold uppercase tracking-[0.15em] flex items-center gap-2"
              >
                <span>Submit Application for Similar Results</span>
                <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
