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

export interface AnalyticsAttribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  referrer?: string;
  landing_page?: string;
  user_agent?: string;
}

export interface ContactFormData {
  fullName: string;
  email: string;
  phone: string;
  businessName: string;
  topic: string;
  message: string;
}

export type PipelineStatus = 'New' | 'Reviewed' | 'Audit Scheduled' | 'Onboarding' | 'Archived';

export interface CrmSubmission {
  id: string;
  refCode: string;
  type: 'application' | 'contact';
  status: PipelineStatus;
  createdAtMs: number;
  updatedAtMs: number;
  formTitle: string;
  serviceName: string;
  contactName: string;
  businessName: string;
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
  preferredModel: string;
  modelEligibility: string;
  commitmentConfirmation: boolean;
  topic: string;
  message: string;
  qualificationScore: number;
  qualificationTier: string;
  recommendedModel: string;
  qualificationReasons: string[];
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  referrer: string;
  landingPage: string;
  operatorNotes: string;
  emailHistoryCount: number;
  lastEmailedAt: string;
  lastEmailTemplate: string;
}

export type EmailDispatchMethod = 'download_html' | 'copy_rich' | 'copy_html' | 'mailto_draft';

export interface EmailLogRecord {
  id: string;
  submissionId: string;
  templateId: string;
  templateName: string;
  recipientEmail: string;
  subject: string;
  dispatchMethod: EmailDispatchMethod;
  createdAtMs: number;
  createdByUid: string;
}

export interface HelmSettings {
  accountManagerName: string;
  accountManagerRole: string;
  accountManagerEmail: string;
  accountManagerPhone: string;
  defaultPaymentLink: string;
  defaultCalendarLink: string;
  studioLocation: string;
  websiteUrl: string;
}

export type EmailTemplateId = 'welcome' | 'onboarding' | 'booking_confirmation' | 'model_followup';

export interface EmailDraft {
  templateId: EmailTemplateId;
  recipientEmail: string;
  recipientName: string;
  subject: string;
  preheader: string;
  eyebrow: string;
  headline: string;
  greeting: string;
  introParagraph: string;
  bodyParagraph: string;
  highlightTitle: string;
  highlightItems: string[];
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  closingNote: string;
  signoffName: string;
  signoffRole: string;
  signoffContact: string;
  headerVariant: 'obsidian' | 'parchment';
  accentColor: string;
}

