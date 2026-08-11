import React, { useState } from 'react';
import { Calculator, CheckCircle2, ArrowRight, Info, ShieldCheck, X } from 'lucide-react';
import { ViewMode, NavigationOptions } from '../types';

interface CommercialCalculatorProps {
  onApplyWithModel?: (modelName: 'Studio' | 'Shared Hustle' | 'Hybrid', details: any) => void;
  onNavigate?: (view: ViewMode, options?: NavigationOptions) => void;
  onClose?: () => void;
}

export const CommercialCalculator: React.FC<CommercialCalculatorProps> = ({
  onApplyWithModel,
  onNavigate,
  onClose,
}) => {
  const [monthlyRevenue, setMonthlyRevenue] = useState<number>(500000);
  const [grossMargin, setGrossMargin] = useState<number>(40);
  const [targetGrowth, setTargetGrowth] = useState<number>(75);
  const [directBudget, setDirectBudget] = useState<number>(25000);

  // Calculations
  const currentGrossProfit = monthlyRevenue * (grossMargin / 100);
  const projectedRevenue = monthlyRevenue * (1 + targetGrowth / 100);
  const projectedGrossProfit = projectedRevenue * (grossMargin / 100);
  const newGrossProfitGenerated = projectedGrossProfit - currentGrossProfit;

  // Model Financial Scenarios
  // 1. Studio Model: Fixed R35,000 retainer/mo, 0% profit share
  const studioFee = 35000;
  const studioNetGainToClient = newGrossProfitGenerated - studioFee - directBudget;

  // 2. Shared Hustle: R0 strategy fee, 25% profit share on gross profit generated above current baseline
  const sharedHustleFee = newGrossProfitGenerated * 0.25;
  const sharedHustleNetGainToClient = newGrossProfitGenerated - sharedHustleFee - directBudget;

  // 3. Hybrid: R18,000 reduced retainer, 12.5% profit share
  const hybridFee = 18000 + (newGrossProfitGenerated * 0.125);
  const hybridNetGainToClient = newGrossProfitGenerated - hybridFee - directBudget;

  const formatZAR = (val: number) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div id="calculator" className="bg-[#F7F6F2] border border-[#1A1A1A]/10 p-6 md:p-8 text-[#1A1A1A] relative overflow-hidden">
      {/* Background Grid Subtle Accent */}
      <div className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none" />
      
      <div className="relative z-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1A1A1A]/10 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-[#1A1A1A]/10 text-[10px] font-mono tracking-[0.2em] font-bold text-[#A67C52] uppercase mb-3">
              <Calculator size={14} />
              Interactive Financial Modeler
            </div>
            <h3 className="text-2xl md:text-4xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight">
              Commercial Model Estimator
            </h3>
            <p className="text-[#1A1A1A]/70 text-sm mt-1 max-w-xl">
              Compare cashflow impact and net profit retention across Growth Hive’s three execution models based on your current operations.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden md:block">
              <span className="font-mono text-xs text-[#1A1A1A]/50 uppercase tracking-widest font-bold block">TRANSPARENT UNIT ECONOMICS</span>
              <span className="text-xs text-[#A67C52] font-mono font-bold">All figures in ZAR (South African Rand)</span>
            </div>
            {onClose && (
              <button
                onClick={onClose}
                className="px-3.5 py-1.5 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono font-bold uppercase tracking-wider rounded transition-colors flex items-center gap-1.5 shadow-sm shrink-0"
                aria-label="Close modal"
              >
                <X size={16} />
                <span>Close Modeler</span>
              </button>
            )}
          </div>
        </div>

        {/* Inputs & Controls Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 bg-white p-6 border border-[#1A1A1A]/10">
          {/* Input 1: Current Monthly Revenue */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-mono">
              <label className="text-[#1A1A1A]/70 uppercase tracking-wider font-bold text-[10px]">Current Revenue / Mo</label>
              <span className="text-[#A67C52] font-bold">{formatZAR(monthlyRevenue)}</span>
            </div>
            <input
              type="range"
              min={100000}
              max={3000000}
              step={50000}
              value={monthlyRevenue}
              onChange={(e) => setMonthlyRevenue(Number(e.target.value))}
              className="w-full accent-[#A67C52] bg-[#F7F6F2] h-2 rounded cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#1A1A1A]/40 font-mono">
              <span>R100k</span>
              <span>R1.5M</span>
              <span>R3.0M+</span>
            </div>
          </div>

          {/* Input 2: Gross Margin % */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-mono">
              <label className="text-[#1A1A1A]/70 uppercase tracking-wider font-bold text-[10px]">Gross Margin %</label>
              <span className="text-[#A67C52] font-bold">{grossMargin}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={80}
              step={5}
              value={grossMargin}
              onChange={(e) => setGrossMargin(Number(e.target.value))}
              className="w-full accent-[#A67C52] bg-[#F7F6F2] h-2 rounded cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#1A1A1A]/40 font-mono">
              <span>20% (Low)</span>
              <span>50% (Standard)</span>
              <span>80% (High)</span>
            </div>
          </div>

          {/* Input 3: Direct Cost Budget */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-mono">
              <label className="text-[#1A1A1A]/70 uppercase tracking-wider font-bold text-[10px]">Direct Execution Budget / Mo</label>
              <span className="text-[#A67C52] font-bold">{formatZAR(directBudget)}</span>
            </div>
            <input
              type="range"
              min={10000}
              max={100000}
              step={5000}
              value={directBudget}
              onChange={(e) => setDirectBudget(Number(e.target.value))}
              className="w-full accent-[#A67C52] bg-[#F7F6F2] h-2 rounded cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#1A1A1A]/40 font-mono">
              <span>R10k (Media/Tools)</span>
              <span>R50k</span>
              <span>R100k</span>
            </div>
          </div>

          {/* Input 4: Target Growth % */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-mono">
              <label className="text-[#1A1A1A]/70 uppercase tracking-wider font-bold text-[10px]">Growth Target</label>
              <span className="text-[#A67C52] font-bold">+{targetGrowth}% Revenue</span>
            </div>
            <input
              type="range"
              min={25}
              max={200}
              step={25}
              value={targetGrowth}
              onChange={(e) => setTargetGrowth(Number(e.target.value))}
              className="w-full accent-[#A67C52] bg-[#F7F6F2] h-2 rounded cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#1A1A1A]/40 font-mono">
              <span>+25%</span>
              <span>+100%</span>
              <span>+200%</span>
            </div>
          </div>
        </div>

        {/* Dynamic Context Summary */}
        <div className="bg-white border-l-4 border-[#A67C52] p-4 border-t border-b border-r border-[#1A1A1A]/10 text-xs md:text-sm text-[#1A1A1A]/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="font-bold text-[#1A1A1A]">Baseline Gross Profit: </span>
            <span className="font-mono text-[#A67C52] font-bold">{formatZAR(currentGrossProfit)}/mo</span>
            <span className="mx-2 text-[#1A1A1A]/20">|</span>
            <span className="font-bold text-[#1A1A1A]">Projected Monthly Revenue: </span>
            <span className="font-mono text-[#1A1A1A] font-bold">{formatZAR(projectedRevenue)}/mo</span>
            <span className="mx-2 text-[#1A1A1A]/20">|</span>
            <span className="font-bold text-[#1A1A1A]">New Gross Profit Created: </span>
            <span className="font-mono text-emerald-700 font-black">{formatZAR(newGrossProfitGenerated)}/mo</span>
          </div>
          <div className="shrink-0 flex items-center gap-1.5 text-[11px] font-mono text-[#1A1A1A]/60 font-medium">
            <ShieldCheck size={14} className="text-[#A67C52]" />
            Growth Hive invests execution to deliver this uplift.
          </div>
        </div>

        {/* 3 Commercial Model Outcome Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: Studio */}
          <div className="bg-white border border-[#1A1A1A]/10 p-6 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-[#1A1A1A]/50 uppercase font-bold block">
                    MODEL 01
                  </span>
                  <h4 className="text-xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight">Studio</h4>
                </div>
                <span className="px-2.5 py-1 bg-[#F7F6F2] text-[#1A1A1A] border border-[#1A1A1A]/10 text-[10px] font-mono font-bold uppercase">
                  Fixed Fee
                </span>
              </div>
              <p className="text-xs text-[#1A1A1A]/70 mb-5 leading-relaxed">
                Fixed monthly retainer for execution milestones. You retain 100% of upside without profit share.
              </p>

              <div className="space-y-3 font-mono text-xs border-t border-b border-[#1A1A1A]/10 py-4 my-4">
                <div className="flex justify-between text-[#1A1A1A]/70">
                  <span>Est. Growth Hive Fee:</span>
                  <span className="text-[#1A1A1A] font-bold">{formatZAR(studioFee)}/mo</span>
                </div>
                <div className="flex justify-between text-[#1A1A1A]/70">
                  <span>Direct Client Costs:</span>
                  <span className="text-[#1A1A1A] font-bold">{formatZAR(directBudget)}/mo</span>
                </div>
                <div className="flex justify-between text-[#1A1A1A]/70">
                  <span>Profit Share:</span>
                  <span className="text-emerald-700 font-bold">0%</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#1A1A1A]/10 text-sm">
                  <span className="font-sans font-bold text-[#1A1A1A]">Your Net Monthly Gain:</span>
                  <span className="text-emerald-700 font-black">{formatZAR(studioNetGainToClient)}</span>
                </div>
              </div>

              <ul className="space-y-2 text-xs text-[#1A1A1A]/70 mb-6">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-[#A67C52] shrink-0" />
                  Max capital predictability for established cashflows
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-[#A67C52] shrink-0" />
                  0% equity or profit dilution
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                if (onApplyWithModel) onApplyWithModel('Studio', { monthlyRevenue, grossMargin, directBudget });
                else if (onNavigate) onNavigate('apply');
              }}
              className="w-full py-3 px-4 bg-[#F7F6F2] hover:bg-[#1A1A1A] hover:text-white border border-[#1A1A1A]/20 text-[#1A1A1A] text-xs font-mono uppercase tracking-[0.15em] font-bold transition-colors flex items-center justify-center gap-2"
            >
              Apply via Studio Model
              <ArrowRight size={14} />
            </button>
          </div>

          {/* Card 2: Shared Hustle (Featured) */}
          <div className="bg-white border-2 border-[#1A1A1A] p-6 relative flex flex-col justify-between shadow-xl space-y-6">
            <div className="absolute -top-3 left-6 bg-[#1A1A1A] text-white font-mono text-[9px] tracking-[0.2em] uppercase px-3 py-0.5 font-bold">
              MOST POPULAR FOR HIGH-MARGIN SMES
            </div>

            <div>
              <div className="flex justify-between items-start mb-4 mt-1">
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-[#A67C52] uppercase font-bold block">
                    MODEL 02
                  </span>
                  <h4 className="text-xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight">Shared Hustle</h4>
                </div>
                <span className="px-2.5 py-1 bg-[#A67C52] text-white text-[10px] font-mono uppercase font-bold">
                  R0 Strategy Fee
                </span>
              </div>
              <p className="text-xs text-[#1A1A1A]/80 mb-5 leading-relaxed">
                R0 upfront strategy fee. We invest execution in exchange for 25% profit share strictly on growth ABOVE baseline.
              </p>

              <div className="space-y-3 font-mono text-xs border-t border-b border-[#1A1A1A]/10 py-4 my-4">
                <div className="flex justify-between text-[#1A1A1A]/70">
                  <span>Upfront Strategy Fee:</span>
                  <span className="text-emerald-700 font-extrabold">R0</span>
                </div>
                <div className="flex justify-between text-[#1A1A1A]/70">
                  <span>Performance Profit Share:</span>
                  <span className="text-[#A67C52] font-bold">{formatZAR(sharedHustleFee)}/mo</span>
                </div>
                <div className="flex justify-between text-[#1A1A1A]/70">
                  <span>Direct Client Costs:</span>
                  <span className="text-[#1A1A1A] font-bold">{formatZAR(directBudget)}/mo</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#1A1A1A]/10 text-sm">
                  <span className="font-sans font-bold text-[#1A1A1A]">Your Net Monthly Gain:</span>
                  <span className="text-emerald-700 font-black">{formatZAR(sharedHustleNetGainToClient)}</span>
                </div>
              </div>

              <ul className="space-y-2 text-xs text-[#1A1A1A]/80 mb-6">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-[#A67C52] shrink-0" />
                  Zero upfront strategy fees or advisory retainers
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-[#A67C52] shrink-0" />
                  Growth Hive only earns when you generate net new profit
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                if (onApplyWithModel) onApplyWithModel('Shared Hustle', { monthlyRevenue, grossMargin, directBudget });
                else if (onNavigate) onNavigate('apply');
              }}
              className="w-full py-3.5 px-4 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono font-bold uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2 shadow-lg"
            >
              Apply via Shared Hustle
              <ArrowRight size={14} />
            </button>
          </div>

          {/* Card 3: Hybrid */}
          <div className="bg-white border border-[#1A1A1A]/10 p-6 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-[#1A1A1A]/50 uppercase font-bold block">
                    MODEL 03
                  </span>
                  <h4 className="text-xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight">Hybrid</h4>
                </div>
                <span className="px-2.5 py-1 bg-[#F7F6F2] text-[#1A1A1A] border border-[#1A1A1A]/10 text-[10px] font-mono font-bold uppercase">
                  Balanced Risk
                </span>
              </div>
              <p className="text-xs text-[#1A1A1A]/70 mb-5 leading-relaxed">
                Reduced operational retainer coupled with a modest 12.5% revenue/profit share for multi-year scaling.
              </p>

              <div className="space-y-3 font-mono text-xs border-t border-b border-[#1A1A1A]/10 py-4 my-4">
                <div className="flex justify-between text-[#1A1A1A]/70">
                  <span>Reduced Retainer + Share:</span>
                  <span className="text-[#1A1A1A] font-bold">{formatZAR(hybridFee)}/mo</span>
                </div>
                <div className="flex justify-between text-[#1A1A1A]/70">
                  <span>Direct Client Costs:</span>
                  <span className="text-[#1A1A1A] font-bold">{formatZAR(directBudget)}/mo</span>
                </div>
                <div className="flex justify-between text-[#1A1A1A]/70">
                  <span>Profit Share Rate:</span>
                  <span className="text-[#A67C52] font-bold">12.5%</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#1A1A1A]/10 text-sm">
                  <span className="font-sans font-bold text-[#1A1A1A]">Your Net Monthly Gain:</span>
                  <span className="text-emerald-700 font-black">{formatZAR(hybridNetGainToClient)}</span>
                </div>
              </div>

              <ul className="space-y-2 text-xs text-[#1A1A1A]/70 mb-6">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-[#A67C52] shrink-0" />
                  Balances execution retainer with performance alignment
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-[#A67C52] shrink-0" />
                  Ideal for businesses entering new product or geographic markets
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                if (onApplyWithModel) onApplyWithModel('Hybrid', { monthlyRevenue, grossMargin, directBudget });
                else if (onNavigate) onNavigate('apply');
              }}
              className="w-full py-3 px-4 bg-[#F7F6F2] hover:bg-[#1A1A1A] hover:text-white border border-[#1A1A1A]/20 text-[#1A1A1A] text-xs font-mono uppercase tracking-[0.15em] font-bold transition-colors flex items-center justify-center gap-2"
            >
              Apply via Hybrid Model
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Footer Note */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#1A1A1A]/60 font-mono bg-white p-3 border border-[#1A1A1A]/10">
          <div className="flex items-center gap-2">
            <Info size={14} className="text-[#A67C52] shrink-0" />
            <span>Note: All client direct costs (ad spend, materials, software licenses) are funded directly by the business. Growth Hive contributes senior strategy, engineering, marketing, and operational execution.</span>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono font-bold uppercase tracking-wider shrink-0 rounded transition-colors flex items-center gap-1.5"
            >
              <X size={14} />
              <span>Close Modeler</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
