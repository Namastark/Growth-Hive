import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  AnalyticsAttribution,
  ApplicationFormData,
  ContactFormData,
  HelmSettings,
  QualificationResult,
} from '../types';

const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/namastark@gmail.com';

export const DEFAULT_HELM_SETTINGS: HelmSettings = {
  accountManagerName: 'Senior Studio Partner',
  accountManagerRole: 'Managing Partner · Growth Hive',
  accountManagerEmail: 'partners@growth-hive.co.za',
  accountManagerPhone: '+27 (0) 10 000 0000',
  defaultPaymentLink: 'https://pay.growth-hive.co.za/onboarding',
  defaultCalendarLink: 'https://cal.com/growth-hive/unit-economics-audit',
  studioLocation: 'Johannesburg · Cape Town · Durban, South Africa',
  websiteUrl: 'https://growth-hive.co.za',
};

function clampString(value: string | undefined | null, maxLen: number): string {
  const clean = (value ?? '').trim();
  return clean.length > maxLen ? clean.slice(0, maxLen) : clean;
}

function clampNumber(value: number | undefined | null, min: number, max: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${rand}`;
}

export function captureAnalyticsAttribution(): AnalyticsAttribution {
  const fallback: AnalyticsAttribution = {
    utm_source: 'direct',
    utm_medium: 'organic',
    utm_campaign: '',
    utm_term: '',
    utm_content: '',
    referrer: 'Direct / None',
    landing_page: '',
    user_agent: '',
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const urlParams = new URLSearchParams(window.location.search);
    const refUrl = document.referrer || '';
    let inferredSource = 'direct';
    let inferredMedium = 'direct';

    if (refUrl) {
      try {
        const parsedRef = new URL(refUrl);
        inferredSource = parsedRef.hostname;
        inferredMedium = 'referral';
      } catch {
        inferredSource = 'referrer';
        inferredMedium = 'referral';
      }
    }

    return {
      utm_source: urlParams.get('utm_source') || inferredSource,
      utm_medium: urlParams.get('utm_medium') || inferredMedium,
      utm_campaign: urlParams.get('utm_campaign') || '',
      utm_term: urlParams.get('utm_term') || '',
      utm_content: urlParams.get('utm_content') || '',
      referrer: refUrl || 'Direct / None',
      landing_page: window.location.href,
      user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    };
  } catch {
    return fallback;
  }
}

async function dispatchFormSubmit(payload: Record<string, string | number | boolean>): Promise<boolean> {
  try {
    const response = await fetch(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) return false;
    const data = await response.json().catch(() => ({}));
    return data?.success === 'true' || data?.success === true || response.ok;
  } catch (err) {
    console.warn('FormSubmit network dispatch warning:', err);
    return false;
  }
}

export interface SubmissionDispatchResult {
  refCode: string;
  formSubmitOk: boolean;
  firestoreOk: boolean;
}

export async function submitPartnerApplication(params: {
  formData: ApplicationFormData;
  qualification: QualificationResult;
  serviceName: string;
  modelEligibilityReason: string;
  honeypot?: string;
}): Promise<SubmissionDispatchResult> {
  const { formData, qualification, serviceName, modelEligibilityReason, honeypot = '' } = params;
  const refCode = `GH-ZA-${Math.floor(100000 + Math.random() * 900000)}`;
  const dynamicFormTitle = `Partner Application — ${serviceName}`;
  const attribution = captureAnalyticsAttribution();

  const formattedRevenue = new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 0,
  }).format(formData.monthlyRevenueZAR);

  const formattedBudget = new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 0,
  }).format(formData.committedMonthlyBudgetZAR);

  const formSubmitPayload: Record<string, string | number | boolean> = {
    _subject: `[Growth Hive Application] ${formData.businessName} — ${serviceName} (${formData.preferredModel})`,
    _template: 'table',
    _captcha: 'false',
    _replyto: formData.email.trim(),
    _honey: honeypot,
    'Reference Code': refCode,
    'Dynamic Form Name': dynamicFormTitle,
    'Service Context': serviceName,
    'Business Name': formData.businessName.trim(),
    'Founder / Operator': formData.founderName.trim(),
    'Work Email': formData.email.trim(),
    'Phone / WhatsApp': formData.phone.trim(),
    Website: formData.website.trim() || 'None provided',
    Industry: formData.industry,
    Location: formData.location,
    'Operating Duration': formData.operatingDuration,
    'Team Size': formData.teamSize,
    'Monthly Revenue (ZAR)': formattedRevenue,
    'Gross Margin %': `${formData.grossMarginPercent}%`,
    'Committed Direct Budget (ZAR)': formattedBudget,
    'Preferred Commercial Model': formData.preferredModel,
    'Page 2 Eligibility Audit': modelEligibilityReason,
    'Automated Fit Score': `${qualification.score}/100 (${qualification.tier})`,
    'Recommended Model': qualification.recommendedModel,
    'Primary Bottleneck': formData.primaryBottleneck,
    'Required Support Pillars': formData.requiredSupport.join(', ') || 'None specified',
    'Owner Commitment Confirmed': formData.commitmentConfirmation ? 'Yes (15-20 hrs/mo)' : 'No',
    'Additional Notes': formData.additionalNotes.trim() || 'None',
    'UTM Source': attribution.utm_source || 'direct',
    'UTM Medium': attribution.utm_medium || 'organic',
    'UTM Campaign': attribution.utm_campaign || 'None',
    Referrer: attribution.referrer || 'Direct / None',
    'Landing Page': attribution.landing_page || '',
  };

  const docId = generateDocId('app');
  const firestorePayload = {
    refCode: clampString(refCode, 40),
    type: 'application',
    status: 'New',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    formTitle: clampString(dynamicFormTitle, 160),
    serviceName: clampString(serviceName, 120),
    contactName: clampString(formData.founderName, 120),
    businessName: clampString(formData.businessName, 160),
    email: clampString(formData.email, 160),
    phone: clampString(formData.phone, 40),
    website: clampString(formData.website, 240),
    industry: clampString(formData.industry, 80),
    location: clampString(formData.location, 80),
    operatingDuration: clampString(formData.operatingDuration, 60),
    teamSize: clampString(formData.teamSize, 60),
    monthlyRevenueZAR: clampNumber(formData.monthlyRevenueZAR, 0, 100000000),
    grossMarginPercent: clampNumber(formData.grossMarginPercent, 0, 100),
    committedMonthlyBudgetZAR: clampNumber(formData.committedMonthlyBudgetZAR, 0, 10000000),
    primaryBottleneck: clampString(formData.primaryBottleneck, 240),
    requiredSupport: formData.requiredSupport.slice(0, 10).map((item) => clampString(item, 80)),
    preferredModel: clampString(formData.preferredModel, 40),
    modelEligibility: clampString(modelEligibilityReason, 400),
    commitmentConfirmation: Boolean(formData.commitmentConfirmation),
    topic: '',
    message: clampString(formData.additionalNotes, 4000),
    qualificationScore: clampNumber(qualification.score, 0, 100),
    qualificationTier: clampString(qualification.tier, 60),
    recommendedModel: clampString(qualification.recommendedModel, 60),
    qualificationReasons: qualification.reasons.slice(0, 12).map((r) => clampString(r, 200)),
    utmSource: clampString(attribution.utm_source || 'direct', 120),
    utmMedium: clampString(attribution.utm_medium || 'organic', 120),
    utmCampaign: clampString(attribution.utm_campaign || '', 120),
    referrer: clampString(attribution.referrer || 'Direct / None', 300),
    landingPage: clampString(attribution.landing_page || '', 300),
    operatorNotes: '',
    emailHistoryCount: 0,
    lastEmailedAt: '',
    lastEmailTemplate: '',
  };

  const firestorePromise = (async () => {
    try {
      await setDoc(doc(db, 'submissions', docId), firestorePayload);
      return true;
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, `submissions/${docId}`);
      } catch {
        return false;
      }
      return false;
    }
  })();

  const [formSubmitOk, firestoreOk] = await Promise.all([
    honeypot ? Promise.resolve(true) : dispatchFormSubmit(formSubmitPayload),
    honeypot ? Promise.resolve(true) : firestorePromise,
  ]);

  return { refCode, formSubmitOk, firestoreOk };
}

export async function submitContactInquiry(params: {
  formData: ContactFormData;
  honeypot?: string;
}): Promise<SubmissionDispatchResult> {
  const { formData, honeypot = '' } = params;
  const refCode = `GH-INQ-${Math.floor(100000 + Math.random() * 900000)}`;
  const attribution = captureAnalyticsAttribution();

  const formSubmitPayload: Record<string, string | number | boolean> = {
    _subject: `[Growth Hive Inquiry] ${formData.topic} — ${formData.fullName.trim()}`,
    _template: 'table',
    _captcha: 'false',
    _replyto: formData.email.trim(),
    _honey: honeypot,
    'Reference Code': refCode,
    'Form Type': 'General Contact Inquiry (Homepage)',
    'Full Name': formData.fullName.trim(),
    'Work Email': formData.email.trim(),
    'Phone / WhatsApp': formData.phone.trim() || 'Not provided',
    'Business Name': formData.businessName.trim() || 'Not provided',
    'Inquiry Topic': formData.topic,
    Message: formData.message.trim(),
    'UTM Source': attribution.utm_source || 'direct',
    'UTM Medium': attribution.utm_medium || 'organic',
    'UTM Campaign': attribution.utm_campaign || 'None',
    Referrer: attribution.referrer || 'Direct / None',
    'Landing Page': attribution.landing_page || '',
  };

  const docId = generateDocId('inq');
  const firestorePayload = {
    refCode: clampString(refCode, 40),
    type: 'contact',
    status: 'New',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    formTitle: 'Homepage Contact Form',
    serviceName: clampString(formData.topic, 120),
    contactName: clampString(formData.fullName, 120),
    businessName: clampString(formData.businessName, 160),
    email: clampString(formData.email, 160),
    phone: clampString(formData.phone, 40),
    website: '',
    industry: '',
    location: '',
    operatingDuration: '',
    teamSize: '',
    monthlyRevenueZAR: 0,
    grossMarginPercent: 0,
    committedMonthlyBudgetZAR: 0,
    primaryBottleneck: '',
    requiredSupport: [] as string[],
    preferredModel: '',
    modelEligibility: '',
    commitmentConfirmation: false,
    topic: clampString(formData.topic, 120),
    message: clampString(formData.message, 4000),
    qualificationScore: 0,
    qualificationTier: 'General Inquiry',
    recommendedModel: '',
    qualificationReasons: [] as string[],
    utmSource: clampString(attribution.utm_source || 'direct', 120),
    utmMedium: clampString(attribution.utm_medium || 'organic', 120),
    utmCampaign: clampString(attribution.utm_campaign || '', 120),
    referrer: clampString(attribution.referrer || 'Direct / None', 300),
    landingPage: clampString(attribution.landing_page || '', 300),
    operatorNotes: '',
    emailHistoryCount: 0,
    lastEmailedAt: '',
    lastEmailTemplate: '',
  };

  const firestorePromise = (async () => {
    try {
      await setDoc(doc(db, 'submissions', docId), firestorePayload);
      return true;
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, `submissions/${docId}`);
      } catch {
        return false;
      }
      return false;
    }
  })();

  const [formSubmitOk, firestoreOk] = await Promise.all([
    honeypot ? Promise.resolve(true) : dispatchFormSubmit(formSubmitPayload),
    honeypot ? Promise.resolve(true) : firestorePromise,
  ]);

  return { refCode, formSubmitOk, firestoreOk };
}
