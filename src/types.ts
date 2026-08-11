export type ViewMode = 'home' | 'studio' | 'services' | 'journal' | 'apply';

export interface NavigationOptions {
  serviceName?: string;
  initialModel?: 'Studio' | 'Shared Hustle' | 'Hybrid' | 'Undecided';
}

export interface Project {
  id: string;
  title: string;
  clientName: string;
  location: string;
  industry: 'Trades' | 'Manufacturing' | 'Logistics & Distribution' | 'B2B Services' | 'Niche Education';
  modelUsed: 'Studio' | 'Shared Hustle' | 'Hybrid';
  headline: string;
  summary: string;
  initialBottleneck: string;
  growthHiveExecution: string[];
  metrics: {
    revenueGrowth: string;
    marginImprovement: string;
    timeframe: string;
    keyMetricLabel: string;
    keyMetricValue: string;
  };
  quote?: {
    text: string;
    author: string;
    role: string;
  };
}

export interface ServicePillar {
  id: 'bizdev' | 'marketing' | 'operations';
  title: string;
  subtitle: string;
  description: string;
  iconName: string;
  deliverables: string[];
  caseStudyHighlight: string;
  keyMetricImpact: string;
  systemsBuilt: {
    name: string;
    purpose: string;
    techOrMethod: string;
  }[];
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: 'Operations' | 'Growth Mechanics' | 'Commercial Models' | 'Unit Economics';
  readTime: string;
  publishedDate: string;
  author: string;
  content: string[];
  keyTakeaways: string[];
}

export interface CommercialModelInfo {
  id: 'studio' | 'shared-hustle' | 'hybrid';
  name: string;
  tagline: string;
  upfrontFee: string;
  executionModel: string;
  upsideShare: string;
  bestFor: string;
  riskProfile: string;
  keyRequirements: string[];
}

export interface ApplicationFormData {
  businessName: string;
  founderName: string;
  email: string;
  phone: string;
  website: string;
  industry: string;
  location: string;
  operatingDuration: string;
  teamSize: string;
  monthlyRevenueZAR: number;
  grossMarginPercent: number;
  committedMonthlyBudgetZAR: number;
  primaryBottleneck: string;
  requiredSupport: string[];
  preferredModel: 'Studio' | 'Shared Hustle' | 'Hybrid' | 'Undecided';
  commitmentConfirmation: boolean;
  additionalNotes: string;
}

export interface QualificationResult {
  score: number; // 0 - 100
  tier: 'High Fit' | 'Moderate Fit' | 'Low Fit / Disqualified';
  summary: string;
  reasons: string[];
  recommendedModel: string;
}
