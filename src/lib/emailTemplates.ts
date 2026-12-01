import { CrmSubmission, EmailDraft, EmailTemplateId, HelmSettings } from '../types';

export interface EmailTemplateMeta {
  id: EmailTemplateId;
  label: string;
  shortDesc: string;
}

export const EMAIL_TEMPLATES: EmailTemplateMeta[] = [
  {
    id: 'welcome',
    label: 'Welcome & Received',
    shortDesc: 'Immediate partner acknowledgement & 24–48h review expectation',
  },
  {
    id: 'onboarding',
    label: 'Onboarding & Links',
    shortDesc: 'Kickoff welcome with payment link & account manager booking link',
  },
  {
    id: 'booking_confirmation',
    label: 'Booking Confirmation',
    shortDesc: 'Confirmed 20-minute Unit Economics Audit & preparation list',
  },
  {
    id: 'model_followup',
    label: 'Commercial Model Fit',
    shortDesc: 'Page 2 baseline recap & recommended partnership structure',
  },
];

export function escapeHtml(input: string): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeUrl(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|mailto:)/i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

function formatZAR(amount: number): string {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function getFirstName(fullName: string): string {
  const trimmed = (fullName || '').trim();
  if (!trimmed) return 'there';
  return trimmed.split(/\s+/)[0];
}

export function buildDraftForSubmission(
  templateId: EmailTemplateId,
  submission: CrmSubmission | null,
  settings: HelmSettings
): EmailDraft {
  const recipientName = submission?.contactName || 'Founder';
  const firstName = getFirstName(recipientName);
  const businessName = submission?.businessName || 'your business';
  const refCode = submission?.refCode || 'GH-STUDIO';
  const serviceName = submission?.serviceName || 'Sweat Equity Co-Execution';
  const preferredModel = submission?.preferredModel || 'Shared Hustle';
  const recommendedModel = submission?.recommendedModel || preferredModel || 'Shared Hustle';
  const revenueStr = submission?.monthlyRevenueZAR ? formatZAR(submission.monthlyRevenueZAR) : 'Baseline pending';
  const marginStr = submission?.grossMarginPercent ? `${submission.grossMarginPercent}%` : 'Pending';
  const budgetStr = submission?.committedMonthlyBudgetZAR ? formatZAR(submission.committedMonthlyBudgetZAR) : 'Pending';
  const signoffContact = [settings.accountManagerEmail, settings.accountManagerPhone].filter(Boolean).join(' · ');

  const base = {
    templateId,
    recipientEmail: submission?.email || '',
    recipientName,
    signoffName: settings.accountManagerName,
    signoffRole: settings.accountManagerRole,
    signoffContact,
    headerVariant: 'obsidian' as const,
    accentColor: '#A67C52',
  };

  if (templateId === 'onboarding') {
    return {
      ...base,
      subject: `Welcome to Growth Hive — Onboarding & Sprint Kickoff (${businessName})`,
      preheader: `Your payment setup link and Account Manager kickoff calendar for ${businessName}.`,
      eyebrow: `PARTNER ONBOARDING · REF ${refCode}`,
      headline: `Let's Build the Growth Engine for ${businessName}.`,
      greeting: `Hi ${firstName},`,
      introParagraph: `We are ready to move from evaluation into execution. Following our review of ${businessName} under the ${preferredModel || serviceName} track, we have prepared your onboarding steps so our studio team can begin Sprint 1 immediately.`,
      bodyParagraph: `We do not waste weeks on slide decks. Complete your direct onboarding setup using the payment link below, then lock in your 45-minute Kickoff Architecture Session with ${settings.accountManagerName} so we can align on Week 1 deliverables, margin tracking, and operational access.`,
      highlightTitle: 'Sprint 1 Onboarding Checklist',
      highlightItems: [
        `Commercial Track: ${preferredModel || serviceName} (${refCode})`,
        `Assigned Account Lead: ${settings.accountManagerName} (${settings.accountManagerRole})`,
        'Step 1: Complete direct setup / milestone activation via the payment link below',
        'Step 2: Book your Kickoff Architecture Session on your Account Manager calendar',
        'Step 3: Prepare existing quoting sheets, CRM/WhatsApp access, and current baseline figures',
      ],
      primaryCtaLabel: 'Complete Onboarding Payment',
      primaryCtaUrl: settings.defaultPaymentLink,
      secondaryCtaLabel: `Book Kickoff with ${settings.accountManagerName}`,
      secondaryCtaUrl: settings.defaultCalendarLink,
      closingNote: `Once both steps are completed, your dedicated execution workspace and Week 1–2 Unit Economics Baseline tracker will be activated immediately.`,
    };
  }

  if (templateId === 'booking_confirmation') {
    return {
      ...base,
      subject: `Confirmed: 20-Minute Unit Economics Audit — ${businessName} (${refCode})`,
      preheader: `Your session with ${settings.accountManagerName} is confirmed. Here is what to prepare.`,
      eyebrow: `BOOKING CONFIRMATION · REF ${refCode}`,
      headline: `Your Unit Economics Audit Is Confirmed.`,
      greeting: `Hi ${firstName},`,
      introParagraph: `Your 20-minute Unit Economics Audit with ${settings.accountManagerName} is locked in. This is a focused working session—no sales pitch, no fluff—designed to stress-test the growth bottlenecks inside ${businessName} and confirm whether our execution capacity fits your numbers.`,
      bodyParagraph: `To make every minute count, please keep your rough operating figures handy. We will walk through your current lead-to-close bottlenecks, margin structure, and the exact infrastructure required to unlock profitable scale over the next 90 days.`,
      highlightTitle: 'Audit Session Summary & Preparation',
      highlightItems: [
        `Account Manager: ${settings.accountManagerName} — ${settings.accountManagerRole}`,
        `Reference & Track: ${refCode} · ${serviceName}`,
        `Submitted Baseline: Revenue ${revenueStr}/mo · Margin ${marginStr} · Direct Budget ${budgetStr}/mo`,
        'Please bring: Last 3 months rough revenue, average job value, and current quoting bottleneck',
        'Date / Time Slot: [Insert Confirmed Date & SAST Time Here]',
      ],
      primaryCtaLabel: 'Manage or Reschedule Booking',
      primaryCtaUrl: settings.defaultCalendarLink,
      secondaryCtaLabel: 'Review Growth Hive Studio Model',
      secondaryCtaUrl: settings.websiteUrl,
      closingNote: `If anything changes ahead of our slot, use the link above or reply directly to this email so we can reallocate the partner calendar.`,
    };
  }

  if (templateId === 'model_followup') {
    return {
      ...base,
      subject: `Commercial Model Alignment for ${businessName} — ${recommendedModel} Track`,
      preheader: `Based on your Page 2 baseline, here is the commercial model we recommend for ${businessName}.`,
      eyebrow: `COMMERCIAL EVALUATION · REF ${refCode}`,
      headline: `Recommended Structure: ${recommendedModel}.`,
      greeting: `Hi ${firstName},`,
      introParagraph: `We reviewed the financial baseline you submitted for ${businessName} (${revenueStr}/mo revenue, ${marginStr} gross margin, and ${budgetStr}/mo committed direct execution budget).`,
      bodyParagraph: `Based on those unit economics, our studio recommends moving forward under the ${recommendedModel} model. This structure aligns our execution output directly with your real gross profit capacity while keeping your capital focused on third-party growth costs rather than bloated agency retainers.`,
      highlightTitle: 'Baseline Evaluation Summary',
      highlightItems: [
        `Selected Model: ${preferredModel || 'Undecided'} · Studio Recommendation: ${recommendedModel}`,
        `Automated Feasibility Score: ${submission?.qualificationScore ?? 0}/100 (${submission?.qualificationTier || 'Under Review'})`,
        `Primary Bottleneck Flagged: ${submission?.primaryBottleneck || 'Lead volume & operational conversion'}`,
        `Next Step: 20-minute alignment call with ${settings.accountManagerName}`,
      ],
      primaryCtaLabel: 'Book 20-Min Alignment Call',
      primaryCtaUrl: settings.defaultCalendarLink,
      secondaryCtaLabel: 'Proceed to Onboarding Setup',
      secondaryCtaUrl: settings.defaultPaymentLink,
      closingNote: `Reply with any questions on the structure, or grab a 20-minute slot directly on ${settings.accountManagerName}'s calendar so we can finalize scope.`,
    };
  }

  // Default: welcome
  const isContact = submission?.type === 'contact';
  return {
    ...base,
    subject: isContact
      ? `Growth Hive Studio — We Received Your Inquiry (${refCode})`
      : `Application Received: ${businessName} — Ref ${refCode}`,
    preheader: `Thank you for reaching out to Growth Hive. A senior studio partner is reviewing your submission.`,
    eyebrow: isContact ? `DIRECT STUDIO DESK · REF ${refCode}` : `PARTNER APPLICATION · REF ${refCode}`,
    headline: isContact
      ? `We've Received Your Note, ${firstName}.`
      : `Your Partner Application Is Under Review.`,
    greeting: `Hi ${firstName},`,
    introParagraph: isContact
      ? `Thank you for contacting Growth Hive regarding ${submission?.topic || 'your inquiry'}. Your note has been routed directly to ${settings.accountManagerName}—no automated ticketing queues or junior sales reps.`
      : `Thank you for submitting ${businessName} for ${serviceName}. We review every partner profile strictly on unit economics, gross margin resilience, and owner-operator readiness—never vanity metrics.`,
    bodyParagraph: isContact
      ? `We respond personally within 1 business day (Monday to Friday, 08:00–17:00 SAST). If you would like to accelerate the conversation and talk through your numbers directly, you are welcome to reserve a quick slot below.`
      : `Our studio team is auditing your submitted baseline (${revenueStr}/mo revenue, ${marginStr} gross margin) and will come back to you within 24–48 business hours. If your operating metrics qualify, we will invite you to a focused 20-minute Unit Economics Audit.`,
    highlightTitle: isContact ? 'Your Inquiry Summary' : 'Application Receipt Summary',
    highlightItems: isContact
      ? [
          `Reference Code: ${refCode}`,
          `Topic: ${submission?.topic || 'General Studio Inquiry'}`,
          `Studio Contact: ${settings.accountManagerName} (${settings.accountManagerRole})`,
          'Expected Response: Within 1 business day (SAST)',
        ]
      : [
          `Reference Code: ${refCode}`,
          `Business & Context: ${businessName} · ${serviceName}`,
          `Preferred Model: ${preferredModel} (Score: ${submission?.qualificationScore ?? 0}/100)`,
          `Assigned Reviewer: ${settings.accountManagerName}`,
        ],
    primaryCtaLabel: 'Book an Early Audit Slot',
    primaryCtaUrl: settings.defaultCalendarLink,
    secondaryCtaLabel: 'Visit Growth Hive',
    secondaryCtaUrl: settings.websiteUrl,
    closingNote: `We don't spend money—we invest execution. Talk soon.`,
  };
}

export function renderBrandedEmailHtml(draft: EmailDraft, settings: HelmSettings): string {
  const isObsidian = draft.headerVariant === 'obsidian';
  const accent = /^#[0-9A-Fa-f]{6}$/.test(draft.accentColor) ? draft.accentColor : '#A67C52';
  const headerBg = isObsidian ? '#1A1A1A' : '#FDFCFB';
  const headerText = isObsidian ? '#FFFFFF' : '#1A1A1A';
  const headerSubText = isObsidian ? '#D5D3CC' : '#555555';
  const logoStroke = isObsidian ? '#FFFFFF' : '#1A1A1A';
  const logoMask = isObsidian ? '#1A1A1A' : '#FDFCFB';

  const safePrimaryUrl = sanitizeUrl(draft.primaryCtaUrl);
  const safeSecondaryUrl = sanitizeUrl(draft.secondaryCtaUrl);
  const safeWebsiteUrl = sanitizeUrl(settings.websiteUrl) || 'https://growth-hive.co.za';

  const highlightListHtml = draft.highlightItems
    .filter((item) => item.trim().length > 0)
    .map(
      (item) => `
      <tr>
        <td style="padding: 6px 0; vertical-align: top; width: 16px; color: ${accent}; font-family: 'Montserrat', Arial, sans-serif; font-weight: 700; font-size: 13px;">&#9670;</td>
        <td style="padding: 6px 0; font-family: 'Poppins', Arial, Helvetica, sans-serif; font-size: 13px; line-height: 1.55; color: #1A1A1A;">${escapeHtml(item)}</td>
      </tr>`
    )
    .join('');

  const primaryCtaHtml =
    draft.primaryCtaLabel.trim() && safePrimaryUrl
      ? `<td style="padding-right: 12px; padding-bottom: 10px;">
          <a href="${escapeHtml(safePrimaryUrl)}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background-color: #1A1A1A; color: #FFFFFF; font-family: 'Montserrat', Arial, sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 1.8px; text-transform: uppercase; text-decoration: none; padding: 14px 24px; border: 1px solid #1A1A1A;">${escapeHtml(draft.primaryCtaLabel)}</a>
        </td>`
      : '';

  const secondaryCtaHtml =
    draft.secondaryCtaLabel.trim() && safeSecondaryUrl
      ? `<td style="padding-bottom: 10px;">
          <a href="${escapeHtml(safeSecondaryUrl)}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background-color: #F7F6F2; color: #1A1A1A; font-family: 'Montserrat', Arial, sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 1.6px; text-transform: uppercase; text-decoration: none; padding: 14px 22px; border: 1px solid #1A1A1A;">${escapeHtml(draft.secondaryCtaLabel)}</a>
        </td>`
      : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(draft.subject)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;600;700;900&family=Poppins:wght@400;500;600&display=swap" rel="stylesheet" />
</head>
<body style="margin: 0; padding: 0; background-color: #F7F6F2; color: #1A1A1A; font-family: 'Poppins', Arial, Helvetica, sans-serif; -webkit-font-smoothing: antialiased;">
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">${escapeHtml(draft.preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F7F6F2; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; width: 100%; background-color: #FDFCFB; border: 1px solid #E5E2DC;">
          <!-- Brand Header -->
          <tr>
            <td style="background-color: ${headerBg}; padding: 28px 36px; border-bottom: 4px solid ${accent};">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <svg viewBox="0 0 320 100" height="40" width="128" xmlns="http://www.w3.org/2000/svg" style="display: block;">
                      <polygon points="30,15.36 70,15.36 90,50 70,84.64 30,84.64 10,50" stroke="${logoStroke}" stroke-width="3.2" stroke-linejoin="round" fill="none" />
                      <rect x="34" y="46" width="122" height="36" fill="${logoMask}" />
                      <text x="36" y="71" fill="${logoStroke}" font-family="Montserrat, Arial, sans-serif" font-weight="900" font-size="26" letter-spacing="-0.5">GROWTH</text>
                      <text x="162" y="71" fill="${logoStroke}" font-family="Montserrat, Arial, sans-serif" font-weight="300" font-size="26" letter-spacing="0.5">HIVE</text>
                      <text x="132" y="86" fill="${logoStroke}" font-family="Poppins, Arial, sans-serif" font-weight="500" font-size="9.5" letter-spacing="1.4">SWEAT EQUITY STUDIO</text>
                    </svg>
                  </td>
                  <td align="right" valign="middle" style="font-family: 'Montserrat', Arial, sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 1.8px; text-transform: uppercase; color: ${headerSubText};">
                    SOUTH AFRICA
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Hero Heading Block -->
          <tr>
            <td style="padding: 36px 36px 20px 36px;">
              <div style="font-family: 'Montserrat', Arial, sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 2.2px; text-transform: uppercase; color: ${accent}; margin-bottom: 10px;">
                ${escapeHtml(draft.eyebrow)}
              </div>
              <h1 style="margin: 0; font-family: 'Montserrat', Arial, sans-serif; font-size: 26px; font-weight: 900; line-height: 1.15; letter-spacing: -0.6px; text-transform: uppercase; color: #1A1A1A;">
                ${escapeHtml(draft.headline)}
              </h1>
            </td>
          </tr>

          <!-- Main Editorial Copy -->
          <tr>
            <td style="padding: 8px 36px 24px 36px;">
              <p style="margin: 0 0 14px 0; font-family: 'Poppins', Arial, Helvetica, sans-serif; font-size: 15px; font-weight: 600; color: #1A1A1A;">
                ${escapeHtml(draft.greeting)}
              </p>
              <p style="margin: 0 0 16px 0; font-family: 'Poppins', Arial, Helvetica, sans-serif; font-size: 14px; line-height: 1.7; color: #333333;">
                ${escapeHtml(draft.introParagraph)}
              </p>
              <p style="margin: 0; font-family: 'Poppins', Arial, Helvetica, sans-serif; font-size: 14px; line-height: 1.7; color: #333333;">
                ${escapeHtml(draft.bodyParagraph)}
              </p>
            </td>
          </tr>

          ${
            highlightListHtml
              ? `<!-- Structured Highlights Block -->
          <tr>
            <td style="padding: 0 36px 28px 36px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F7F6F2; border: 1px solid #E5E2DC;">
                <tr>
                  <td style="padding: 20px 24px;">
                    <div style="font-family: 'Montserrat', Arial, sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: ${accent}; margin-bottom: 10px;">
                      ${escapeHtml(draft.highlightTitle)}
                    </div>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      ${highlightListHtml}
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>`
              : ''
          }

          ${
            primaryCtaHtml || secondaryCtaHtml
              ? `<!-- Action CTAs -->
          <tr>
            <td style="padding: 0 36px 26px 36px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  ${primaryCtaHtml}
                  ${secondaryCtaHtml}
                </tr>
              </table>
            </td>
          </tr>`
              : ''
          }

          <!-- Closing & Signoff -->
          <tr>
            <td style="padding: 0 36px 34px 36px;">
              ${
                draft.closingNote.trim()
                  ? `<p style="margin: 0 0 22px 0; font-family: 'Poppins', Arial, Helvetica, sans-serif; font-size: 13px; line-height: 1.65; color: #4A4A4A;">${escapeHtml(draft.closingNote)}</p>`
                  : ''
              }
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-top: 1px solid #E5E2DC; padding-top: 18px;">
                <tr>
                  <td style="padding-top: 18px;">
                    <div style="font-family: 'Montserrat', Arial, sans-serif; font-size: 14px; font-weight: 800; color: #1A1A1A; text-transform: uppercase; letter-spacing: 0.4px;">
                      ${escapeHtml(draft.signoffName)}
                    </div>
                    <div style="font-family: 'Poppins', Arial, Helvetica, sans-serif; font-size: 12px; color: ${accent}; font-weight: 500; margin-top: 2px;">
                      ${escapeHtml(draft.signoffRole)}
                    </div>
                    ${
                      draft.signoffContact.trim()
                        ? `<div style="font-family: 'Poppins', Arial, Helvetica, sans-serif; font-size: 12px; color: #666666; margin-top: 4px;">${escapeHtml(draft.signoffContact)}</div>`
                        : ''
                    }
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #1A1A1A; padding: 22px 36px; color: #A8A6A1; font-family: 'Poppins', Arial, Helvetica, sans-serif; font-size: 11px; line-height: 1.6;">
              <div style="font-family: 'Montserrat', Arial, sans-serif; font-weight: 700; color: #FFFFFF; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 4px;">
                Growth Hive Sweat Equity Studio
              </div>
              <div>${escapeHtml(settings.studioLocation)}</div>
              <div style="margin-top: 4px;">
                <a href="${escapeHtml(safeWebsiteUrl)}" target="_blank" rel="noopener noreferrer" style="color: ${accent}; text-decoration: none; font-weight: 600;">${escapeHtml(safeWebsiteUrl)}</a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderPlainTextEmail(draft: EmailDraft, settings: HelmSettings): string {
  const lines: string[] = [
    draft.greeting,
    '',
    draft.introParagraph,
    '',
    draft.bodyParagraph,
    '',
  ];

  const items = draft.highlightItems.filter((i) => i.trim().length > 0);
  if (items.length > 0) {
    lines.push(`${draft.highlightTitle.toUpperCase()}:`);
    items.forEach((item) => lines.push(`- ${item}`));
    lines.push('');
  }

  const safePrimary = sanitizeUrl(draft.primaryCtaUrl);
  const safeSecondary = sanitizeUrl(draft.secondaryCtaUrl);

  if (draft.primaryCtaLabel.trim() && safePrimary) {
    lines.push(`${draft.primaryCtaLabel}: ${safePrimary}`);
  }
  if (draft.secondaryCtaLabel.trim() && safeSecondary) {
    lines.push(`${draft.secondaryCtaLabel}: ${safeSecondary}`);
  }
  if ((draft.primaryCtaLabel.trim() && safePrimary) || (draft.secondaryCtaLabel.trim() && safeSecondary)) {
    lines.push('');
  }

  if (draft.closingNote.trim()) {
    lines.push(draft.closingNote, '');
  }

  lines.push(draft.signoffName);
  lines.push(draft.signoffRole);
  if (draft.signoffContact.trim()) {
    lines.push(draft.signoffContact);
  }
  lines.push(`Growth Hive Sweat Equity Studio · ${settings.websiteUrl}`);

  return lines.join('\n');
}
