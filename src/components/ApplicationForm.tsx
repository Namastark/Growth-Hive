import React, { useState, useEffect } from 'react';
import { ApplicationFormData, QualificationResult, ViewMode, NavigationOptions } from '../types';
import { submitPartnerApplication } from '../lib/submissions';
import { 
  CheckCircle2, ArrowRight, ArrowLeft, ShieldCheck, 
  Send, Sparkles, Building2, User, DollarSign, Layers, Check, Mail, AlertCircle
} from 'lucide-react';

interface ApplicationFormProps {
  serviceName?: string;
  initialModel?: 'Studio' | 'Shared Hustle' | 'Hybrid' | 'Undecided';
  onSuccess?: (applicationRef: string) => void;
  onNavigate?: (view: ViewMode, options?: NavigationOptions) => void;
}

export const ApplicationForm: React.FC<ApplicationFormProps> = ({
  serviceName = 'Sweat Equity Co-Execution',
  initialModel = 'Undecided',
  onSuccess,
  onNavigate
}) => {
  const [step, setStep] = useState<number>(1);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [honeypot, setHoneypot] = useState<string>('');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [formData, setFormData] = useState<ApplicationFormData>({
    businessName: '',
    founderName: '',
    email: '',
    phone: '',
    website: '',
    industry: 'Trades',
    location: 'Gauteng',
    operatingDuration: '1-3 years',
    teamSize: '3-10 staff',
    monthlyRevenueZAR: 0,
    grossMarginPercent: 0,
    committedMonthlyBudgetZAR: 0,
    primaryBottleneck: 'Inconsistent Lead Volume & Quoting Speed',
    requiredSupport: ['Business Development', 'Marketing Infrastructure'],
    preferredModel: initialModel,
    commitmentConfirmation: false,
    additionalNotes: ''
  });

  // Calculate live eligibility breakdown for Page 3 based on Step 2 Unit Economics
  const calculateEligibility = (revenue: number, margin: number, budget: number) => {
    const models = [
      {
        id: 'Shared Hustle' as const,
        name: 'Shared Hustle (R0 Strategy Fee + % Profit Share)',
        description: 'Zero upfront strategy fee; Growth Hive earns purely on net gross profit growth generated.',
        isEligible: revenue >= 100000 && margin >= 35 && budget >= 10000,
        criteriaText: 'Requires Revenue ≥ R100,000/mo, Gross Margin ≥ 35%, and Direct Execution Budget ≥ R10,000/mo.',
        reason: revenue === 0 && margin === 0 && budget === 0
          ? 'Ineligible: Baseline unselected. Set monthly revenue ≥ R100k, gross margin ≥ 35%, and budget ≥ R10k on Step 2.'
          : revenue < 100000 
          ? `Ineligible: Monthly revenue (R${(revenue/1000).toFixed(0)}k) is below R100k threshold.`
          : margin < 35 
          ? `Ineligible: Gross margin (${margin}%) is below the 35% margin threshold required for profit share.`
          : budget < 10000 
          ? `Ineligible: Direct budget (R${(budget/1000).toFixed(0)}k) is below the R10k threshold.`
          : `Eligible: Your Page 2 baseline (R${(revenue/1000).toFixed(0)}k/mo, ${margin}% gross margin) qualifies for R0 strategy fee.`
      },
      {
        id: 'Studio' as const,
        name: 'Studio (Fixed Retainer, 0% Profit Share)',
        description: 'Fixed monthly fee for defined infrastructure, SOPs, software, and campaign builds.',
        isEligible: budget >= 15000 || revenue >= 50000,
        criteriaText: 'Requires Committed Direct Budget ≥ R15,000/mo to fund milestone deliverables.',
        reason: budget >= 15000 
          ? `Eligible: Your committed direct budget (R${(budget/1000).toFixed(0)}k/mo) covers studio milestone execution.`
          : revenue >= 50000
          ? `Eligible with conditions: Budget is R${(budget/1000).toFixed(0)}k/mo; milestone scopes will be sized accordingly.`
          : 'Ineligible: Set budget ≥ R15,000/mo or monthly revenue ≥ R50,000 on Step 2.'
      },
      {
        id: 'Hybrid' as const,
        name: 'Hybrid (Reduced Retainer + Scaled Revenue Share)',
        description: 'Blended risk-share for established SMEs scaling into new provinces or product lines.',
        isEligible: revenue >= 200000 && margin >= 25 && budget >= 10000,
        criteriaText: 'Requires Revenue ≥ R200,000/mo, Gross Margin ≥ 25%, and Direct Execution Budget ≥ R10,000/mo.',
        reason: revenue < 200000 
          ? `Ineligible: Revenue (R${(revenue/1000).toFixed(0)}k/mo) is below the R200k scale threshold.`
          : margin < 25 
          ? `Ineligible: Gross margin (${margin}%) is below the 25% minimum.`
          : budget < 10000
          ? `Ineligible: Budget (R${(budget/1000).toFixed(0)}k/mo) is below the R10k threshold.`
          : `Eligible: Your operational scale (R${(revenue/1000).toFixed(0)}k/mo, ${margin}% margin) qualifies for Hybrid co-execution.`
      },
      {
        id: 'Undecided' as const,
        name: 'Undecided — Advise Me During Audit',
        description: 'Let a Growth Hive senior studio partner evaluate your unit economics during the 20-min audit.',
        isEligible: true,
        criteriaText: 'Available to all applicants.',
        reason: 'Eligible: Our senior partners will review your Page 2 numbers and recommend the optimal model.'
      }
    ];

    return models;
  };

  const modelEligibilityList = calculateEligibility(
    formData.monthlyRevenueZAR,
    formData.grossMarginPercent,
    formData.committedMonthlyBudgetZAR
  );

  const [qualification, setQualification] = useState<QualificationResult>({
    score: 15,
    tier: 'Low Fit / Disqualified',
    summary: '⚠️ Currently Ineligible / Under Threshold. Adjust the financial sliders in Step 2 to calculate live partnership feasibility.',
    reasons: [
      'Awaiting monthly revenue baseline (0 pts)',
      'Awaiting gross margin percentage (0 pts)',
      'Awaiting direct execution budget (0 pts)'
    ],
    recommendedModel: 'Studio'
  });

  // Calculate live fit score based on inputs
  useEffect(() => {
    let score = 15;
    const reasons: string[] = [];

    // Business Name bonus
    if (formData.businessName.trim().length > 0) {
      score += 5;
    }

    // Revenue assessment
    if (formData.monthlyRevenueZAR >= 300000) {
      score += 35;
      reasons.push('✅ Healthy operating revenue baseline R300k+ (+35 pts)');
    } else if (formData.monthlyRevenueZAR >= 100000) {
      score += 25;
      reasons.push('✅ Baseline operating revenue R100k+ (+25 pts)');
    } else if (formData.monthlyRevenueZAR > 0) {
      score += 10;
      reasons.push('⚠️ Monthly revenue under R100k threshold (+10 pts)');
    } else {
      reasons.push('⚠️ Monthly revenue baseline unselected / R0 (+0 pts)');
    }

    // Margin assessment
    if (formData.grossMarginPercent >= 40) {
      score += 25;
      reasons.push('✅ Strong gross margin 40%+ supports profit share (+25 pts)');
    } else if (formData.grossMarginPercent >= 25) {
      score += 18;
      reasons.push('✅ Qualified gross margin 25%+ (+18 pts)');
    } else if (formData.grossMarginPercent > 0) {
      score += 5;
      reasons.push('⚠️ Thin gross margin under 25% (+5 pts)');
    } else {
      reasons.push('⚠️ Gross margin unselected / 0% (+0 pts)');
    }

    // Direct budget commitment
    if (formData.committedMonthlyBudgetZAR >= 25000) {
      score += 25;
      reasons.push('✅ Strong direct execution budget R25k+ (+25 pts)');
    } else if (formData.committedMonthlyBudgetZAR >= 10000) {
      score += 18;
      reasons.push('✅ Direct execution budget R10k+ (+18 pts)');
    } else if (formData.committedMonthlyBudgetZAR > 0) {
      score += 10;
      reasons.push('⚡ Partial direct execution budget (+10 pts)');
    } else {
      reasons.push('⚠️ Direct cost budget is R0 (+0 pts)');
    }

    // Commitment confirmation
    if (formData.commitmentConfirmation) {
      score += 10;
      reasons.push('✅ Active owner-operator commitment confirmed (+10 pts)');
    }

    const finalScore = Math.min(100, Math.max(0, score));

    // Tier assignment
    let tier: 'High Fit' | 'Moderate Fit' | 'Low Fit / Disqualified' = 'Low Fit / Disqualified';
    if (finalScore >= 75) tier = 'High Fit';
    else if (finalScore >= 45) tier = 'Moderate Fit';

    // Model recommendation
    let recModel = 'Studio';
    if (formData.grossMarginPercent >= 35 && formData.monthlyRevenueZAR >= 100000) {
      recModel = 'Shared Hustle';
    } else if (formData.monthlyRevenueZAR >= 200000) {
      recModel = 'Hybrid';
    }

    setQualification({
      score: finalScore,
      tier,
      summary: tier === 'High Fit' 
        ? '✅ High Fit: Fully qualified for Growth Hive Sweat Equity & Profit Share Partnership.'
        : tier === 'Moderate Fit' 
        ? '⚡ Moderate Fit: Qualifies for Studio or Hybrid co-execution with structured milestone scope.'
        : '⚠️ Ineligible / Under Threshold: Adjust financial sliders in Step 2 to achieve feasibility qualification.',
      reasons,
      recommendedModel: recModel
    });
  }, [formData]);

  const handleSupportToggle = (pillar: string) => {
    setFormData(prev => {
      const exists = prev.requiredSupport.includes(pillar);
      if (exists) {
        return { ...prev, requiredSupport: prev.requiredSupport.filter(p => p !== pillar) };
      } else {
        return { ...prev, requiredSupport: [...prev.requiredSupport, pillar] };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const emailRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!formData.businessName.trim() || !formData.founderName.trim()) {
      setSubmitError('Please complete your business name and founder full name before submitting.');
      return;
    }
    if (!emailRegex.test(formData.email.trim())) {
      setSubmitError('Please enter a valid work email address.');
      return;
    }

    setIsSubmitting(true);
    const chosenEligibility = modelEligibilityList.find((m) => m.id === formData.preferredModel);
    const modelEligibilityReason = chosenEligibility ? chosenEligibility.reason : 'Evaluated against Page 2 baseline.';

    try {
      const result = await submitPartnerApplication({
        formData,
        qualification,
        serviceName,
        modelEligibilityReason,
        honeypot,
      });

      setSubmittedRef(result.refCode);
      if (onSuccess) onSuccess(result.refCode);
    } catch (err) {
      console.error('Failed to submit application', err);
      setSubmitError('We could not complete your submission right now. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatZAR = (val: number) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  if (submittedRef) {
    const chosenEligibility = modelEligibilityList.find(m => m.id === formData.preferredModel);

    return (
      <div className="bg-[#F7F6F2] border border-[#1A1A1A]/10 p-8 text-[#1A1A1A] space-y-6 text-center max-w-3xl mx-auto my-8 shadow-xl">
        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-700">
          <CheckCircle2 size={36} />
        </div>

        <div>
          <span className="font-mono text-[10px] text-[#A67C52] uppercase tracking-widest font-bold block mb-1">
            APPLICATION SUBMITTED & NOTIFICATION DISPATCHED
          </span>
          <h3 className="text-2xl sm:text-3xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight">
            Reference: {submittedRef}
          </h3>
          <p className="text-sm text-[#1A1A1A]/80 mt-2 max-w-lg mx-auto leading-relaxed font-medium">
            Your application for <strong className="text-[#1A1A1A]">{serviceName}</strong> has been logged and dispatched to the studio review team.
          </p>
        </div>

        {/* Email Dispatch Receipt Box */}
        <div className="bg-white border-2 border-[#1A1A1A] p-5 text-left font-mono text-xs space-y-3 shadow-md">
          <div className="flex flex-wrap justify-between items-center border-b border-[#1A1A1A]/10 pb-3 gap-2">
            <span className="text-[#A67C52] font-black uppercase tracking-wider flex items-center gap-1.5">
              <Mail size={14} /> EMAIL NOTIFICATION SENT
            </span>
            <span className="bg-emerald-800 text-white font-bold px-2.5 py-0.5 text-[10px] uppercase">
              DISPATCHED TO REVIEW QUEUE
            </span>
          </div>

          <div className="space-y-2 pt-1 text-[#1A1A1A]/90 font-medium leading-relaxed">
            <div><span className="text-[#1A1A1A]/50 font-bold uppercase text-[10px] block">DYNAMIC FORM TITLE</span> <strong className="text-sm text-[#1A1A1A]">Partner Application — {serviceName}</strong></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <div><span className="text-[#1A1A1A]/50 font-bold uppercase text-[10px] block">BUSINESS & FOUNDER</span> {formData.businessName} ({formData.founderName})</div>
              <div><span className="text-[#1A1A1A]/50 font-bold uppercase text-[10px] block">PREFERRED COMMERCIAL MODEL</span> <strong className="text-[#A67C52]">{formData.preferredModel}</strong></div>
            </div>
            
            <div className="bg-[#F7F6F2] p-3 border border-[#1A1A1A]/10 text-[11px] mt-2">
              <span className="text-[#1A1A1A]/60 font-bold uppercase text-[9px] block">PAGE 2 ELIGIBILITY AUDIT FOR {formData.preferredModel.toUpperCase()}</span>
              <span>{chosenEligibility ? chosenEligibility.reason : 'Evaluated against Page 2 unit economics.'}</span>
            </div>
          </div>
        </div>

        {/* Qualification Summary Card */}
        <div className="bg-white border border-[#1A1A1A]/10 p-5 text-left font-mono text-xs space-y-3">
          <div className="flex justify-between items-center border-b border-[#1A1A1A]/10 pb-3">
            <span className="text-[#1A1A1A]/60 font-bold">AUTOMATED FIT SCORE:</span>
            <span className={`font-bold px-2.5 py-0.5 ${
              qualification.tier === 'High Fit' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-amber-100 text-amber-800 border border-amber-300'
            }`}>
              {qualification.score}/100 — {qualification.tier}
            </span>
          </div>

          <div className="space-y-1.5 pt-1 text-[#1A1A1A]/80 font-medium">
            <div><span className="text-[#1A1A1A]/50">Monthly Revenue Baseline:</span> {formatZAR(formData.monthlyRevenueZAR)}</div>
            <div><span className="text-[#1A1A1A]/50">Gross Margin Baseline:</span> {formData.grossMarginPercent}%</div>
            <div><span className="text-[#1A1A1A]/50">Direct Cost Budget:</span> {formatZAR(formData.committedMonthlyBudgetZAR)} / mo</div>
          </div>
        </div>

        <div className="bg-white border border-[#1A1A1A]/10 p-4 text-xs text-[#1A1A1A]/70 text-left flex items-start gap-3">
          <ShieldCheck size={18} className="text-[#A67C52] shrink-0 mt-0.5" />
          <div>
            <span className="text-[#1A1A1A] font-bold block mb-0.5 uppercase tracking-wide">Next Operational Step:</span>
            Our studio partner will evaluate your application for <strong className="text-[#1A1A1A]">{serviceName}</strong>. If verified, we will contact you via WhatsApp/phone within 24–48 business hours for your 20-minute Unit Economics Audit.
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={() => {
              setSubmittedRef(null);
              setStep(1);
            }}
            className="flex-1 py-3 bg-white hover:bg-[#1A1A1A] hover:text-white text-[#1A1A1A] text-xs font-mono uppercase tracking-wider font-bold border border-[#1A1A1A]/20 transition-colors"
          >
            Submit Another Application
          </button>
          {onNavigate && (
            <button
              onClick={() => onNavigate('home')}
              className="flex-1 py-3 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono uppercase tracking-wider font-bold transition-colors"
            >
              Return to Homepage
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Form Area */}
      <div className="lg:col-span-8 bg-[#F7F6F2] border border-[#1A1A1A]/10 p-6 md:p-8 text-[#1A1A1A]">
        
        {/* Dynamic Form Title Header */}
        <div className="bg-[#1A1A1A] text-white p-4 mb-6 border-b-4 border-[#A67C52] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-mono text-[#A67C52] uppercase font-bold tracking-widest block">
              DYNAMIC CONTEXT FORM
            </span>
            <h2 className="text-lg font-heading font-black text-white uppercase tracking-tight">
              Partner Application — {serviceName}
            </h2>
          </div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/10 text-white/90 text-[10px] font-mono font-bold uppercase rounded shrink-0">
            <Mail size={12} className="text-[#A67C52]" />
            <span>Automated Queue Dispatch</span>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-5 mb-8">
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`flex items-center justify-center w-8 h-8 font-mono text-xs font-bold transition-colors ${
                  step === s
                    ? 'bg-[#1A1A1A] text-white'
                    : step > s
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white text-[#1A1A1A]/40 border border-[#1A1A1A]/10'
                }`}
              >
                {step > s ? <Check size={14} /> : s}
              </div>
            ))}
          </div>

          <span className="font-mono text-xs text-[#1A1A1A]/60 font-bold uppercase tracking-wider">
            Step {step} of 4: {
              step === 1 ? 'Business Basics' :
              step === 2 ? 'Unit Economics' :
              step === 3 ? 'Model Eligibility (Page 2 Audit)' : 'Founder Commitment'
            }
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Hidden Honeypot for Bot Filtering */}
          <input
            type="text"
            name="_honey"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
          {submitError && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 text-xs font-medium flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{submitError}</span>
            </div>
          )}
          {/* STEP 1: Business Overview */}
          {step === 1 && (
            <div className="space-y-5 animate-fadeIn">
              <div>
                <h3 className="text-xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight flex items-center gap-2">
                  <Building2 size={20} className="text-[#A67C52]" />
                  Business Profile & Operating Context
                </h3>
                <p className="text-xs text-[#1A1A1A]/70 mt-1 font-medium">
                  Applying for co-execution under <strong className="text-[#1A1A1A]">{serviceName}</strong>. Tell us about your company.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block font-mono text-xs text-[#1A1A1A]/70 font-bold mb-1.5 uppercase tracking-wider">
                    Registered Business Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Electrical Solutions (Pty) Ltd"
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs text-[#1A1A1A]/70 font-bold mb-1.5 uppercase tracking-wider">
                    Industry Category *
                  </label>
                  <select
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none cursor-pointer font-medium"
                  >
                    <option value="Trades">Trades (Solar, Electrical, HVAC, Construction)</option>
                    <option value="Manufacturing">Boutique Manufacturing & Engineering</option>
                    <option value="Logistics & Distribution">Logistics, Transport & Cold Storage</option>
                    <option value="B2B Services">Commercial B2B Services</option>
                    <option value="Niche Education">Niche Training & Education</option>
                    <option value="Other SME">Other Owner-Operated SME</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-xs text-[#1A1A1A]/70 font-bold mb-1.5 uppercase tracking-wider">
                    Primary South African Location *
                  </label>
                  <select
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none cursor-pointer font-medium"
                  >
                    <option value="Gauteng">Gauteng (Johannesburg, Pretoria, East Rand)</option>
                    <option value="Western Cape">Western Cape (Cape Town, Winelands, West Coast)</option>
                    <option value="KwaZulu-Natal">KwaZulu-Natal (Durban, Pinetown, North Coast)</option>
                    <option value="Eastern Cape">Eastern Cape (Gqeberha, East London)</option>
                    <option value="Free State">Free State (Bloemfontein & Regional)</option>
                    <option value="Nationwide / Multi-Province">Nationwide / Multi-Province</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-xs text-[#1A1A1A]/70 font-bold mb-1.5 uppercase tracking-wider">
                    Operating History
                  </label>
                  <select
                    value={formData.operatingDuration}
                    onChange={(e) => setFormData({ ...formData, operatingDuration: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none cursor-pointer font-medium"
                  >
                    <option value="Under 1 year">Under 1 Year (Early Stage)</option>
                    <option value="1-3 years">1 – 3 Years (Established)</option>
                    <option value="3-5 years">3 – 5 Years (Scaling)</option>
                    <option value="5+ years">5+ Years (Mature Operation)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs text-[#1A1A1A]/70 font-bold mb-1.5 uppercase tracking-wider">
                  Website / Social Profile (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. www.apexelectrical.co.za or LinkedIn profile"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  className="w-full bg-white border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none font-medium"
                />
              </div>
            </div>
          )}

          {/* STEP 2: Unit Economics */}
          {step === 2 && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h3 className="text-xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight flex items-center gap-2">
                  <DollarSign size={20} className="text-[#A67C52]" />
                  Financial Baseline & Unit Economics (Page 2)
                </h3>
                <p className="text-xs text-[#1A1A1A]/70 mt-1 font-medium">
                  Drag the sliders below to calculate your live feasibility score and check your eligibility for commercial options on Page 3.
                </p>
              </div>

              {/* Live Feasibility Meter Banner */}
              <div className="bg-[#1A1A1A] text-white p-4 border-l-4 border-[#A67C52] space-y-2 shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-[#A67C52] font-bold uppercase flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    REAL-TIME FEASIBILITY AUDIT GAUGE
                  </span>
                  <span className="font-mono font-black text-sm text-white bg-white/10 px-2.5 py-0.5 rounded">
                    SCORE: {qualification.score} / 100
                  </span>
                </div>

                <div className="w-full bg-white/20 h-3 rounded-full overflow-hidden p-0.5 border border-white/10">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      qualification.score >= 75 ? 'bg-emerald-400' : qualification.score >= 45 ? 'bg-amber-400' : 'bg-red-500'
                    }`}
                    style={{ width: `${qualification.score}%` }}
                  />
                </div>

                <div className="text-[11px] font-mono text-white/90 font-medium flex items-center justify-between pt-0.5">
                  <span>
                    Status: <strong className={qualification.score >= 75 ? 'text-emerald-300 font-bold' : qualification.score >= 45 ? 'text-amber-300 font-bold' : 'text-red-300 font-bold'}>{qualification.tier}</strong>
                  </span>
                  <span className="text-white/60 text-[10px]">
                    {qualification.score < 45 ? '⚠️ Currently Ineligible' : qualification.score < 75 ? '⚡ Conditional Fit' : '✅ Fully Qualified'}
                  </span>
                </div>
              </div>

              <div className="space-y-5">
                {/* Monthly Revenue Slider */}
                <div className="bg-white p-4 border-2 border-[#1A1A1A]/10 hover:border-[#1A1A1A]/30 transition-colors">
                  <div className="flex flex-wrap justify-between items-center mb-2 gap-2">
                    <label className="font-mono text-xs text-[#1A1A1A] uppercase font-bold">
                      Average Monthly Revenue (ZAR)
                    </label>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded ${
                        formData.monthlyRevenueZAR === 0 
                          ? 'bg-red-100 text-red-800 border border-red-200' 
                          : formData.monthlyRevenueZAR < 100000 
                          ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}>
                        {formData.monthlyRevenueZAR === 0 
                          ? '⚠️ UNSELECTED (0 pts)' 
                          : formData.monthlyRevenueZAR < 100000 
                          ? '⚡ BELOW R100K (+10 pts)' 
                          : formData.monthlyRevenueZAR >= 300000 
                          ? '✅ HEALTHY R300K+ (+35 pts)' 
                          : '✅ BASELINE R100K+ (+25 pts)'}
                      </span>
                      <span className="font-mono text-[#A67C52] font-black text-sm bg-[#F7F6F2] px-2 py-0.5 border border-[#1A1A1A]/10">
                        {formatZAR(formData.monthlyRevenueZAR)} / mo
                      </span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2500000}
                    step={25000}
                    value={formData.monthlyRevenueZAR}
                    onChange={(e) => setFormData({ ...formData, monthlyRevenueZAR: Number(e.target.value) })}
                    className="w-full accent-[#A67C52] bg-[#F7F6F2] h-3 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[#1A1A1A]/60 font-mono mt-1 font-bold">
                    <span>R0 (Ineligible)</span>
                    <span>R100k (Min Baseline)</span>
                    <span>R500k</span>
                    <span>R1.5M</span>
                    <span>R2.5M+</span>
                  </div>
                </div>

                {/* Gross Margin % */}
                <div className="bg-white p-4 border-2 border-[#1A1A1A]/10 hover:border-[#1A1A1A]/30 transition-colors">
                  <div className="flex flex-wrap justify-between items-center mb-2 gap-2">
                    <label className="font-mono text-xs text-[#1A1A1A] uppercase font-bold">
                      Average Gross Margin %
                    </label>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded ${
                        formData.grossMarginPercent === 0 
                          ? 'bg-red-100 text-red-800 border border-red-200' 
                          : formData.grossMarginPercent < 25 
                          ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}>
                        {formData.grossMarginPercent === 0 
                          ? '⚠️ UNSELECTED (0 pts)' 
                          : formData.grossMarginPercent < 25 
                          ? '⚡ THIN MARGIN (+5 pts)' 
                          : formData.grossMarginPercent >= 40 
                          ? '✅ STRONG MARGIN 40%+ (+25 pts)' 
                          : '✅ QUALIFIED MARGIN 25%+ (+18 pts)'}
                      </span>
                      <span className="font-mono text-[#A67C52] font-black text-sm bg-[#F7F6F2] px-2 py-0.5 border border-[#1A1A1A]/10">
                        {formData.grossMarginPercent}%
                      </span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={80}
                    step={5}
                    value={formData.grossMarginPercent}
                    onChange={(e) => setFormData({ ...formData, grossMarginPercent: Number(e.target.value) })}
                    className="w-full accent-[#A67C52] bg-[#F7F6F2] h-3 cursor-pointer"
                  />
                  <p className="text-[11px] text-[#1A1A1A]/60 mt-2 font-medium">
                    Gross Margin = (Revenue - Direct Cost of Goods / Direct Labor) / Revenue
                  </p>
                </div>

                {/* Direct Monthly Budget */}
                <div className="bg-white p-4 border-2 border-[#1A1A1A]/10 hover:border-[#1A1A1A]/30 transition-colors">
                  <div className="flex flex-wrap justify-between items-center mb-2 gap-2">
                    <label className="font-mono text-xs text-[#1A1A1A] uppercase font-bold">
                      Committed Direct Monthly Execution Budget (ZAR)
                    </label>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded ${
                        formData.committedMonthlyBudgetZAR === 0 
                          ? 'bg-red-100 text-red-800 border border-red-200' 
                          : formData.committedMonthlyBudgetZAR < 10000 
                          ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}>
                        {formData.committedMonthlyBudgetZAR === 0 
                          ? '⚠️ R0 BUDGET (+0 pts)' 
                          : formData.committedMonthlyBudgetZAR < 10000 
                          ? '⚡ PARTIAL BUDGET (+10 pts)' 
                          : formData.committedMonthlyBudgetZAR >= 25000 
                          ? '✅ STRONG BUDGET R25K+ (+25 pts)' 
                          : '✅ BUDGET QUALIFIED R10K+ (+18 pts)'}
                      </span>
                      <span className="font-mono text-emerald-700 font-black text-sm bg-[#F7F6F2] px-2 py-0.5 border border-[#1A1A1A]/10">
                        {formatZAR(formData.committedMonthlyBudgetZAR)} / mo
                      </span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={80000}
                    step={5000}
                    value={formData.committedMonthlyBudgetZAR}
                    onChange={(e) => setFormData({ ...formData, committedMonthlyBudgetZAR: Number(e.target.value) })}
                    className="w-full accent-[#A67C52] bg-[#F7F6F2] h-3 cursor-pointer"
                  />
                  <p className="text-[11px] text-[#1A1A1A]/60 mt-2 font-medium">
                    Clients cover direct third-party costs (e.g. ad spend, software licenses, domain hosting, material samples).
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Support Needed & Preferred Commercial Model with Page 2 Eligibility */}
          {step === 3 && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h3 className="text-xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight flex items-center gap-2">
                  <Layers size={20} className="text-[#A67C52]" />
                  Preferred Commercial Model & Page 2 Eligibility
                </h3>
                <p className="text-xs text-[#1A1A1A]/70 mt-1 font-medium">
                  Below, your entries from Step 2 directly calculate your eligibility for each commercial option.
                </p>
              </div>

              {/* Page 2 Baseline Banner */}
              <div className="bg-white p-4 border-l-4 border-[#1A1A1A] border-t border-b border-r border-[#1A1A1A]/10 font-mono text-xs space-y-1">
                <span className="text-[10px] text-[#A67C52] font-bold uppercase tracking-wider block">
                  STEP 2 FINANCIAL BASELINE EVALUATED
                </span>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[#1A1A1A] font-bold">
                  <span>Revenue: {formatZAR(formData.monthlyRevenueZAR)}</span>
                  <span>•</span>
                  <span>Gross Margin: {formData.grossMarginPercent}%</span>
                  <span>•</span>
                  <span>Direct Budget: {formatZAR(formData.committedMonthlyBudgetZAR)}/mo</span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block font-mono text-xs text-[#1A1A1A]/70 font-bold mb-1.5 uppercase tracking-wider">
                    Primary Business Bottleneck *
                  </label>
                  <select
                    value={formData.primaryBottleneck}
                    onChange={(e) => setFormData({ ...formData, primaryBottleneck: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none cursor-pointer font-medium"
                  >
                    <option value="Inconsistent Lead Volume & Quoting Speed">Inconsistent Lead Volume & Slow Quoting Times</option>
                    <option value="Low B2B Sales Conversion & Proposal Follow-up">Low B2B Sales Conversion & Weak Pipeline Follow-up</option>
                    <option value="Operational Chaos & Lack of Standard SOPs">Operational Chaos & Lack of Standardized SOPs</option>
                    <option value="Margin Compression & High Unbilled Hours">Margin Compression & High Unbilled Diagnostic Hours</option>
                    <option value="Reliance on 1 or 2 Legacy Clients">Dangerous Revenue Concentration in 1-2 Legacy Clients</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-xs text-[#1A1A1A]/70 font-bold mb-2 uppercase tracking-wider">
                    Select Required Growth Hive Execution Pillars
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                      { id: 'Business Development', label: 'Business Development', desc: 'B2B Outbound, Pipelines & High-Ticket Offers' },
                      { id: 'Marketing Infrastructure', label: 'Marketing Infrastructure', desc: 'Web Systems, Local Search & WhatsApp Funnels' },
                      { id: 'Operations & Systems', label: 'Operations & Systems', desc: 'SOPs, Field Dispatch & Margin Tracking' }
                    ].map((p) => {
                      const checked = formData.requiredSupport.includes(p.id);
                      return (
                        <div
                          key={p.id}
                          onClick={() => handleSupportToggle(p.id)}
                          className={`p-3.5 cursor-pointer transition-all ${
                            checked
                              ? 'bg-[#1A1A1A] text-white border border-[#1A1A1A]'
                              : 'bg-white border border-[#1A1A1A]/10 text-[#1A1A1A]/70 hover:border-[#1A1A1A]/30'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className={`font-mono text-xs font-bold ${checked ? 'text-white' : 'text-[#1A1A1A]'}`}>{p.label}</span>
                            <div className={`w-4 h-4 flex items-center justify-center ${
                              checked ? 'bg-[#A67C52] text-white' : 'border border-[#1A1A1A]/20'
                            }`}>
                              {checked && <Check size={12} />}
                            </div>
                          </div>
                          <p className={`text-[11px] ${checked ? 'text-white/70' : 'text-[#1A1A1A]/60'}`}>{p.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Preferred Commercial Model with Eligibility Cards */}
                <div className="space-y-3 pt-2">
                  <div className="flex justify-between items-center">
                    <label className="block font-mono text-xs text-[#1A1A1A] font-bold uppercase tracking-wider">
                      Preferred Commercial Model (Page 2 Eligibility Status) *
                    </label>
                  </div>

                  {/* Standard Select Dropdown */}
                  <select
                    value={formData.preferredModel}
                    onChange={(e) => setFormData({ ...formData, preferredModel: e.target.value as any })}
                    className="w-full bg-white border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none cursor-pointer font-medium mb-3"
                  >
                    <option value="Shared Hustle">Shared Hustle (R0 Strategy Fee + % Profit Share on Growth)</option>
                    <option value="Studio">Studio (Fixed Retainer, 0% Profit Share)</option>
                    <option value="Hybrid">Hybrid (Reduced Retainer + Scaled Revenue Share)</option>
                    <option value="Undecided">Undecided — Advise Me During Audit</option>
                  </select>

                  {/* Visual Option List with Page 2 Status */}
                  <div className="space-y-3">
                    {modelEligibilityList.map((m) => {
                      const isSelected = formData.preferredModel === m.id;
                      return (
                        <div
                          key={m.id}
                          onClick={() => setFormData({ ...formData, preferredModel: m.id })}
                          className={`p-4 border cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-white border-2 border-[#1A1A1A] shadow-md'
                              : 'bg-white/60 border border-[#1A1A1A]/15 hover:border-[#1A1A1A]/40'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1.5">
                            <div className="flex items-center gap-2">
                              <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                isSelected ? 'bg-[#1A1A1A] border-[#1A1A1A]' : 'border-[#1A1A1A]/30'
                              }`}>
                                {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                              </div>
                              <span className="font-heading font-black text-sm text-[#1A1A1A] uppercase tracking-tight">
                                {m.name}
                              </span>
                            </div>

                            <span className={`px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase rounded shrink-0 self-start sm:self-auto ${
                              m.isEligible
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-amber-100 text-amber-800 border border-amber-300'
                            }`}>
                              {m.isEligible ? '✅ ELIGIBLE' : '⚠️ NOT ELIGIBLE'}
                            </span>
                          </div>

                          <p className="text-xs text-[#1A1A1A]/80 font-medium pl-6 leading-relaxed">
                            {m.description}
                          </p>

                          <div className={`mt-2.5 ml-6 p-2.5 text-[11px] font-mono leading-relaxed border ${
                            m.isEligible 
                              ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900' 
                              : 'bg-amber-50/50 border-amber-200 text-amber-900'
                          }`}>
                            <strong className="block uppercase text-[9px] text-[#1A1A1A]/60">PAGE 2 ELIGIBILITY AUDIT:</strong>
                            {m.reason}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Founder Contact & Commitment */}
          {step === 4 && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h3 className="text-xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight flex items-center gap-2">
                  <User size={20} className="text-[#A67C52]" />
                  Founder Contact & Submission Details
                </h3>
                <p className="text-xs text-[#1A1A1A]/70 mt-1 font-medium">
                  Submitting application for <strong className="text-[#1A1A1A]">{serviceName}</strong>. Notifications will be dispatched to the studio review team.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-xs text-[#1A1A1A]/70 font-bold mb-1.5 uppercase tracking-wider">
                    Founder Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Francois du Plessis"
                    value={formData.founderName}
                    onChange={(e) => setFormData({ ...formData, founderName: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs text-[#1A1A1A]/70 font-bold mb-1.5 uppercase tracking-wider">
                    Direct Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +27 82 123 4567"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none font-medium"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-mono text-xs text-[#1A1A1A]/70 font-bold mb-1.5 uppercase tracking-wider">
                    Direct Work Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. francois@apexelectrical.co.za"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none font-medium"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-mono text-xs text-[#1A1A1A]/70 font-bold mb-1.5 uppercase tracking-wider">
                    Additional Context or Service Goal
                  </label>
                  <textarea
                    rows={3}
                    placeholder={`Describe your specific goal for ${serviceName}...`}
                    value={formData.additionalNotes}
                    onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none font-medium"
                  />
                </div>
              </div>

              {/* Commitment Checkbox */}
              <div className="bg-white p-4 border border-[#1A1A1A]/10 space-y-2">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={formData.commitmentConfirmation}
                    onChange={(e) => setFormData({ ...formData, commitmentConfirmation: e.target.checked })}
                    className="mt-1 accent-[#1A1A1A] w-4 h-4 cursor-pointer"
                  />
                  <span className="text-xs text-[#1A1A1A]/80 leading-relaxed font-medium">
                    <strong className="text-[#1A1A1A]">I confirm that I am an active owner-operator</strong> in this business, ready to commit full execution focus alongside Growth Hive, and capable of funding direct third-party business costs.
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* Form Navigation Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-[#1A1A1A]/10">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="px-4 py-2.5 bg-white hover:bg-[#1A1A1A] hover:text-white text-[#1A1A1A] text-xs font-mono uppercase tracking-wider font-bold border border-[#1A1A1A]/20 transition-colors flex items-center gap-2"
              >
                <ArrowLeft size={14} />
                Back
              </button>
            ) : <div />}

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="px-6 py-2.5 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-colors"
              >
                Continue to Step {step + 1}
                <ArrowRight size={14} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting || !formData.commitmentConfirmation || !formData.email || !formData.founderName}
                className="px-8 py-3 bg-[#1A1A1A] hover:bg-[#A67C52] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-colors"
              >
                <Send size={14} />
                {isSubmitting ? 'Sending Notification...' : 'Submit Application for Review'}
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Live Fit Analyzer Sidebar */}
      <div className="lg:col-span-4 bg-[#1A1A1A] text-white p-6 border-2 border-[#A67C52] space-y-6 sticky top-24 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-xs font-mono text-[#A67C52] uppercase font-bold tracking-wider">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            LIVE QUALIFICATION ENGINE
          </div>
          <span className="font-mono text-[10px] bg-white/10 text-white/90 px-2 py-0.5 font-bold uppercase rounded border border-white/10">
            REAL-TIME AUDIT
          </span>
        </div>

        {/* Score Display Card */}
        <div className="bg-white/5 border border-white/10 p-5 text-center space-y-3">
          <span className="text-[10px] font-mono tracking-widest text-[#A67C52] uppercase font-bold block">
            AUTOMATED FEASIBILITY RATING
          </span>
          
          <div className="text-5xl font-heading font-black text-white font-mono tracking-tight">
            {qualification.score}<span className="text-lg text-white/40">/100</span>
          </div>

          {/* Dynamic Score Progress Meter */}
          <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden p-0.5 border border-white/10">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                qualification.score >= 75 
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-300' 
                  : qualification.score >= 45 
                  ? 'bg-gradient-to-r from-amber-500 to-amber-300' 
                  : 'bg-gradient-to-r from-red-600 to-red-400'
              }`}
              style={{ width: `${qualification.score}%` }}
            />
          </div>

          {/* Tier Badge */}
          <div className={`inline-block px-3.5 py-1.5 text-xs font-mono uppercase font-black tracking-wider rounded ${
            qualification.score >= 75 
              ? 'bg-emerald-600 text-white shadow-lg' 
              : qualification.score >= 45 
              ? 'bg-amber-600 text-white shadow-lg' 
              : 'bg-red-700 text-white shadow-lg'
          }`}>
            {qualification.tier}
          </div>

          <p className="text-xs text-white/80 pt-1 font-medium leading-relaxed">
            {qualification.summary}
          </p>
        </div>

        {/* Interactive Hint */}
        <div className="bg-[#A67C52]/10 border border-[#A67C52]/30 p-3 text-[11px] font-mono text-[#A67C52] flex items-center gap-2 font-medium">
          <Sparkles size={16} className="shrink-0" />
          <span>Move the sliders on Step 2 to watch your feasibility score change in real-time!</span>
        </div>

        {/* Selected Context Callout */}
        <div className="bg-white/5 border border-white/10 p-3.5 text-xs font-mono space-y-1">
          <span className="text-[10px] text-[#A67C52] font-bold uppercase block">SERVICE CONTEXT</span>
          <span className="font-bold text-white">{serviceName}</span>
        </div>

        {/* Criteria Breakdown */}
        <div className="space-y-2 font-mono text-xs">
          <span className="text-white/50 text-[10px] uppercase tracking-wider block font-bold">
            EVALUATION SIGNALS
          </span>
          <ul className="space-y-2">
            {qualification.reasons.map((r, idx) => (
              <li key={idx} className="flex items-start gap-2 text-white/80 text-[11px] font-medium">
                {r.startsWith('✅') ? (
                  <CheckCircle2 size={13} className="text-emerald-400 shrink-0 mt-0.5" />
                ) : r.startsWith('⚡') ? (
                  <Sparkles size={13} className="text-amber-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle size={13} className="text-red-400 shrink-0 mt-0.5" />
                )}
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Recommended Model */}
        <div className="bg-white/5 border-l-4 border-[#A67C52] border-t border-b border-r border-white/10 p-3.5 text-xs space-y-1">
          <span className="font-mono text-[10px] text-[#A67C52] uppercase block font-bold">
            RECOMMENDED PARTNERSHIP MODEL
          </span>
          <span className="font-heading font-black text-white text-sm uppercase">
            {qualification.recommendedModel}
          </span>
        </div>

        {/* Disclaimer */}
        <div className="text-[11px] text-white/50 leading-relaxed pt-2 border-t border-white/10 font-medium">
          Applications are evaluated strictly on gross margins, operational capacity, and unit economics alignment.
        </div>
      </div>
    </div>
  );
};
