import React, { useState, useEffect, useMemo } from 'react';
import { doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../../lib/firebase';
import {
  CrmSubmission,
  EmailDispatchMethod,
  EmailDraft,
  EmailTemplateId,
  HelmSettings,
} from '../../types';
import {
  EMAIL_TEMPLATES,
  buildDraftForSubmission,
  renderBrandedEmailHtml,
  renderPlainTextEmail,
  sanitizeUrl,
} from '../../lib/emailTemplates';
import {
  Download,
  Copy,
  Code2,
  Mail,
  Monitor,
  Smartphone,
  RotateCcw,
  CheckCircle2,
  Plus,
  Trash2,
  AlertCircle,
} from 'lucide-react';

interface HelmEmailStudioProps {
  submissions: CrmSubmission[];
  selectedSubmission: CrmSubmission | null;
  onSelectSubmissionId: (id: string | null) => void;
  settings: HelmSettings;
}

const ACCENT_PRESETS = [
  { label: 'Growth Hive Bronze', hex: '#A67C52' },
  { label: 'Obsidian Ink', hex: '#1A1A1A' },
  { label: 'Deep Copper', hex: '#7A5A3A' },
];

export const HelmEmailStudio: React.FC<HelmEmailStudioProps> = ({
  submissions,
  selectedSubmission,
  onSelectSubmissionId,
  settings,
}) => {
  const [templateId, setTemplateId] = useState<EmailTemplateId>('welcome');
  const [draft, setDraft] = useState<EmailDraft>(() =>
    buildDraftForSubmission('welcome', selectedSubmission, settings)
  );
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile' | 'code'>('desktop');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Re-hydrate template whenever selected submission or template type changes
  useEffect(() => {
    setDraft(buildDraftForSubmission(templateId, selectedSubmission, settings));
  }, [templateId, selectedSubmission?.id, settings]);

  const renderedHtml = useMemo(
    () => renderBrandedEmailHtml(draft, settings),
    [draft, settings]
  );

  const plainText = useMemo(
    () => renderPlainTextEmail(draft, settings),
    [draft, settings]
  );

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3800);
  };

  const logDispatchToFirestore = async (method: EmailDispatchMethod) => {
    if (!selectedSubmission || !auth.currentUser) return;
    const logId = `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const templateMeta = EMAIL_TEMPLATES.find((t) => t.id === draft.templateId);
    const templateName = templateMeta?.label || draft.templateId;

    const logPath = `submissions/${selectedSubmission.id}/emailLogs/${logId}`;
    try {
      await setDoc(doc(db, 'submissions', selectedSubmission.id, 'emailLogs', logId), {
        submissionId: selectedSubmission.id,
        templateId: draft.templateId,
        templateName: templateName.slice(0, 120),
        recipientEmail: (draft.recipientEmail || selectedSubmission.email).slice(0, 160),
        subject: (draft.subject || 'Growth Hive Email').slice(0, 240),
        dispatchMethod: method,
        createdAt: serverTimestamp(),
        createdByUid: auth.currentUser.uid,
      });

      await updateDoc(doc(db, 'submissions', selectedSubmission.id), {
        emailHistoryCount: Math.min(1000, (selectedSubmission.emailHistoryCount || 0) + 1),
        lastEmailedAt: new Date().toISOString().slice(0, 60),
        lastEmailTemplate: templateName.slice(0, 80),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, logPath);
    }
  };

  const handleDownloadHtml = async () => {
    const slug = (selectedSubmission?.refCode || 'custom').toLowerCase().replace(/[^a-z0-9-]/g, '');
    const fileName = `growth-hive-${draft.templateId}-${slug}.html`;
    const blob = new Blob([renderedHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('success', `Downloaded ${fileName}`);
    await logDispatchToFirestore('download_html');
  };

  const handleCopyRichEmail = async () => {
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        const htmlBlob = new Blob([renderedHtml], { type: 'text/html' });
        const textBlob = new Blob([plainText], { type: 'text/plain' });
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/html': htmlBlob,
            'text/plain': textBlob,
          }),
        ]);
        showToast('success', 'Rich formatted email copied — paste directly into Gmail or Outlook.');
      } else {
        await navigator.clipboard.writeText(renderedHtml);
        showToast('success', 'HTML copied to clipboard.');
      }
      await logDispatchToFirestore('copy_rich');
    } catch {
      showToast('error', 'Clipboard access was blocked by the browser. Use Download HTML instead.');
    }
  };

  const handleCopyRawHtml = async () => {
    try {
      await navigator.clipboard.writeText(renderedHtml);
      showToast('success', 'Raw HTML source copied to clipboard.');
      await logDispatchToFirestore('copy_html');
    } catch {
      showToast('error', 'Unable to copy HTML automatically. Switch preview to Raw HTML to select manually.');
    }
  };

  const handleOpenMailApp = async () => {
    const to = encodeURIComponent(draft.recipientEmail.trim());
    const subject = encodeURIComponent(draft.subject.trim());
    const body = encodeURIComponent(plainText.slice(0, 1800));
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    showToast('success', 'Draft opened in your mail app. Tip: use "Copy Rich Email" to paste full HTML styling.');
    await logDispatchToFirestore('mailto_draft');
  };

  const handleHighlightChange = (idx: number, val: string) => {
    setDraft((prev) => {
      const next = [...prev.highlightItems];
      next[idx] = val;
      return { ...prev, highlightItems: next };
    });
  };

  const handleAddHighlight = () => {
    setDraft((prev) => ({ ...prev, highlightItems: [...prev.highlightItems, ''] }));
  };

  const handleRemoveHighlight = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      highlightItems: prev.highlightItems.filter((_, i) => i !== idx),
    }));
  };

  const primaryUrlInvalid =
    draft.primaryCtaUrl.trim().length > 0 && !sanitizeUrl(draft.primaryCtaUrl);
  const secondaryUrlInvalid =
    draft.secondaryCtaUrl.trim().length > 0 && !sanitizeUrl(draft.secondaryCtaUrl);

  return (
    <div className="space-y-5">
      {/* Top Studio Controls Bar */}
      <div className="bg-white border border-[#1A1A1A]/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Lead Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <label
            htmlFor="studio-lead-select"
            className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/65 whitespace-nowrap shrink-0"
          >
            Pre-Fill From Lead
          </label>
          <select
            id="studio-lead-select"
            value={selectedSubmission?.id || ''}
            onChange={(e) => onSelectSubmissionId(e.target.value || null)}
            className="flex-1 max-w-md bg-[#FDFCFB] border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3 py-2 text-xs font-medium text-[#1A1A1A] focus:outline-none"
          >
            <option value="">Custom Blank Recipient (Uses Global Studio Defaults)</option>
            {submissions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.refCode} — {s.businessName || s.contactName} ({s.email})
              </option>
            ))}
          </select>
        </div>

        {/* Action Dispatch Strip */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="px-3.5 py-2 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Download size={13} />
            <span>Download HTML</span>
          </button>
          <button
            type="button"
            onClick={handleCopyRichEmail}
            className="px-3.5 py-2 bg-[#F7F6F2] hover:bg-[#1A1A1A] hover:text-white text-[#1A1A1A] border border-[#1A1A1A]/20 text-xs font-mono font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Copy size={13} />
            <span>Copy Rich Email</span>
          </button>
          <button
            type="button"
            onClick={handleCopyRawHtml}
            className="px-3 py-2 bg-white hover:bg-[#F7F6F2] text-[#1A1A1A] border border-[#1A1A1A]/15 text-xs font-mono font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Code2 size={13} />
            <span>Copy HTML</span>
          </button>
          <button
            type="button"
            onClick={handleOpenMailApp}
            className="px-3.5 py-2 bg-[#A67C52] hover:bg-[#8E6741] text-white text-xs font-mono font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Mail size={13} />
            <span>Open in Mail App</span>
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`px-4 py-3 border text-xs font-medium flex items-center gap-2 ${
            toast.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {toast.type === 'success' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Template Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F7F6F2] border border-[#1A1A1A]/10">
          {EMAIL_TEMPLATES.map((tpl) => {
            const active = templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setTemplateId(tpl.id)}
                className={`px-3.5 py-2 text-xs font-mono font-bold transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'bg-[#1A1A1A] text-white' : 'text-[#1A1A1A]/70 hover:text-[#1A1A1A]'
                }`}
              >
                {tpl.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setDraft(buildDraftForSubmission(templateId, selectedSubmission, settings))}
          className="text-xs font-mono text-[#1A1A1A]/65 hover:text-[#1A1A1A] inline-flex items-center gap-1.5 font-bold"
        >
          <RotateCcw size={13} />
          <span>Reset Template Copy</span>
        </button>
      </div>

      {/* Editor + Sandboxed Live Preview Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Personalization & Content Editor */}
        <div className="xl:col-span-5 bg-white border border-[#1A1A1A]/10 divide-y divide-[#1A1A1A]/10 max-h-[820px] overflow-y-auto">
          {/* Recipient & Envelope */}
          <div className="p-5 space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#A67C52] font-bold block">
              01. Recipient & Subject
            </span>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1">
                Recipient Email
              </label>
              <input
                type="email"
                value={draft.recipientEmail}
                onChange={(e) => setDraft({ ...draft, recipientEmail: e.target.value })}
                placeholder="founder@business.co.za"
                className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3 py-2 text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1">
                Email Subject
              </label>
              <input
                type="text"
                value={draft.subject}
                onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3 py-2 text-xs font-medium focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1">
                Inbox Preheader
              </label>
              <input
                type="text"
                value={draft.preheader}
                onChange={(e) => setDraft({ ...draft, preheader: e.target.value })}
                className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3 py-2 text-xs focus:outline-none"
              />
            </div>
          </div>

          {/* Theme Styling */}
          <div className="p-5 space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#A67C52] font-bold block">
              02. Growth Hive Theme Styling
            </span>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1.5">
                  Header Variant
                </span>
                <div className="inline-flex border border-[#1A1A1A]/15 p-0.5 bg-[#F7F6F2] w-full">
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, headerVariant: 'obsidian' })}
                    className={`flex-1 py-1.5 text-[11px] font-mono font-bold ${
                      draft.headerVariant === 'obsidian' ? 'bg-[#1A1A1A] text-white' : 'text-[#1A1A1A]/70'
                    }`}
                  >
                    Obsidian
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, headerVariant: 'parchment' })}
                    className={`flex-1 py-1.5 text-[11px] font-mono font-bold ${
                      draft.headerVariant === 'parchment' ? 'bg-[#1A1A1A] text-white' : 'text-[#1A1A1A]/70'
                    }`}
                  >
                    Parchment
                  </button>
                </div>
              </div>

              <div>
                <span className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1.5">
                  Brand Accent
                </span>
                <div className="flex items-center gap-2 pt-1">
                  {ACCENT_PRESETS.map((preset) => (
                    <button
                      key={preset.hex}
                      type="button"
                      title={preset.label}
                      onClick={() => setDraft({ ...draft, accentColor: preset.hex })}
                      className={`w-7 h-7 border transition-transform ${
                        draft.accentColor === preset.hex
                          ? 'border-[#1A1A1A] scale-110 ring-1 ring-[#1A1A1A]'
                          : 'border-[#1A1A1A]/20'
                      }`}
                      style={{ backgroundColor: preset.hex }}
                      aria-label={preset.label}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Copy & Highlights */}
          <div className="p-5 space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#A67C52] font-bold block">
              03. Editorial Copy & Highlights
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1">
                  Eyebrow Kicker
                </label>
                <input
                  type="text"
                  value={draft.eyebrow}
                  onChange={(e) => setDraft({ ...draft, eyebrow: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 px-3 py-1.5 text-xs focus:outline-none focus:border-[#1A1A1A]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1">
                  Greeting
                </label>
                <input
                  type="text"
                  value={draft.greeting}
                  onChange={(e) => setDraft({ ...draft, greeting: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 px-3 py-1.5 text-xs focus:outline-none focus:border-[#1A1A1A]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1">
                Headline
              </label>
              <input
                type="text"
                value={draft.headline}
                onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
                className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 px-3 py-2 text-xs font-bold focus:outline-none focus:border-[#1A1A1A]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1">
                Opening Paragraph
              </label>
              <textarea
                rows={3}
                value={draft.introParagraph}
                onChange={(e) => setDraft({ ...draft, introParagraph: e.target.value })}
                className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 px-3 py-2 text-xs leading-relaxed focus:outline-none focus:border-[#1A1A1A]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1">
                Execution Details Paragraph
              </label>
              <textarea
                rows={3}
                value={draft.bodyParagraph}
                onChange={(e) => setDraft({ ...draft, bodyParagraph: e.target.value })}
                className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 px-3 py-2 text-xs leading-relaxed focus:outline-none focus:border-[#1A1A1A]"
              />
            </div>

            <div className="pt-2 space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold">
                  Summary Box Title & Bullets
                </label>
                <button
                  type="button"
                  onClick={handleAddHighlight}
                  className="text-[11px] font-mono text-[#A67C52] hover:text-[#1A1A1A] font-bold inline-flex items-center gap-1"
                >
                  <Plus size={12} />
                  <span>Add Line</span>
                </button>
              </div>
              <input
                type="text"
                value={draft.highlightTitle}
                onChange={(e) => setDraft({ ...draft, highlightTitle: e.target.value })}
                className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 px-3 py-1.5 text-xs font-bold focus:outline-none focus:border-[#1A1A1A]"
              />
              <div className="space-y-1.5">
                {draft.highlightItems.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => handleHighlightChange(idx, e.target.value)}
                      className="flex-1 bg-[#FDFCFB] border border-[#1A1A1A]/15 px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#1A1A1A]"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveHighlight(idx)}
                      aria-label="Remove bullet"
                      className="p-1.5 text-[#1A1A1A]/45 hover:text-red-700"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Payment & Calendar Booking CTA Links */}
          <div className="p-5 space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#A67C52] font-bold block">
              04. Payment & Calendar Booking CTAs
            </span>
            <div className="grid grid-cols-1 gap-2.5">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1">
                  Primary Button Label
                </label>
                <input
                  type="text"
                  value={draft.primaryCtaLabel}
                  onChange={(e) => setDraft({ ...draft, primaryCtaLabel: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 px-3 py-1.5 text-xs focus:outline-none focus:border-[#1A1A1A]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1">
                  Primary Button URL (https://)
                </label>
                <input
                  type="url"
                  value={draft.primaryCtaUrl}
                  onChange={(e) => setDraft({ ...draft, primaryCtaUrl: e.target.value })}
                  placeholder="https://pay.growth-hive.co.za/onboarding"
                  className={`w-full bg-[#FDFCFB] border px-3 py-1.5 text-xs focus:outline-none ${
                    primaryUrlInvalid ? 'border-red-500' : 'border-[#1A1A1A]/15 focus:border-[#1A1A1A]'
                  }`}
                />
                {primaryUrlInvalid && (
                  <span className="text-[11px] text-red-700">Use a valid https://, http://, or mailto: URL.</span>
                )}
              </div>

              <div className="pt-2 border-t border-[#1A1A1A]/10">
                <label className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1">
                  Secondary Button Label
                </label>
                <input
                  type="text"
                  value={draft.secondaryCtaLabel}
                  onChange={(e) => setDraft({ ...draft, secondaryCtaLabel: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 px-3 py-1.5 text-xs focus:outline-none focus:border-[#1A1A1A]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1">
                  Secondary Button URL (Calendar / Site)
                </label>
                <input
                  type="url"
                  value={draft.secondaryCtaUrl}
                  onChange={(e) => setDraft({ ...draft, secondaryCtaUrl: e.target.value })}
                  placeholder="https://cal.com/growth-hive/audit"
                  className={`w-full bg-[#FDFCFB] border px-3 py-1.5 text-xs focus:outline-none ${
                    secondaryUrlInvalid ? 'border-red-500' : 'border-[#1A1A1A]/15 focus:border-[#1A1A1A]'
                  }`}
                />
                {secondaryUrlInvalid && (
                  <span className="text-[11px] text-red-700">Use a valid https://, http://, or mailto: URL.</span>
                )}
              </div>
            </div>
          </div>

          {/* Closing & Account Manager Sign-Off */}
          <div className="p-5 space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#A67C52] font-bold block">
              05. Closing & Account Manager Sign-Off
            </span>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1">
                Closing Note
              </label>
              <textarea
                rows={2}
                value={draft.closingNote}
                onChange={(e) => setDraft({ ...draft, closingNote: e.target.value })}
                className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 px-3 py-1.5 text-xs focus:outline-none focus:border-[#1A1A1A]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1">
                  Account Manager Name
                </label>
                <input
                  type="text"
                  value={draft.signoffName}
                  onChange={(e) => setDraft({ ...draft, signoffName: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 px-3 py-1.5 text-xs focus:outline-none focus:border-[#1A1A1A]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1">
                  Role / Title
                </label>
                <input
                  type="text"
                  value={draft.signoffRole}
                  onChange={(e) => setDraft({ ...draft, signoffRole: e.target.value })}
                  className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 px-3 py-1.5 text-xs focus:outline-none focus:border-[#1A1A1A]"
                />
              </div>
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#1A1A1A]/60 font-bold mb-1">
                Contact Details Line
              </label>
              <input
                type="text"
                value={draft.signoffContact}
                onChange={(e) => setDraft({ ...draft, signoffContact: e.target.value })}
                className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 px-3 py-1.5 text-xs focus:outline-none focus:border-[#1A1A1A]"
              />
            </div>
          </div>
        </div>

        {/* Right: Sandboxed Live Email Preview */}
        <div className="xl:col-span-7 bg-white border border-[#1A1A1A]/10 overflow-hidden">
          <div className="px-4 py-3 border-b border-[#1A1A1A]/10 bg-[#F7F6F2] flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 text-xs">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/50 font-bold mr-2">
                Subject:
              </span>
              <span className="font-bold text-[#1A1A1A] truncate">{draft.subject}</span>
            </div>

            <div className="inline-flex items-center p-0.5 bg-white border border-[#1A1A1A]/15">
              <button
                type="button"
                onClick={() => setPreviewMode('desktop')}
                className={`px-2.5 py-1 text-[11px] font-mono font-bold inline-flex items-center gap-1 ${
                  previewMode === 'desktop' ? 'bg-[#1A1A1A] text-white' : 'text-[#1A1A1A]/70'
                }`}
              >
                <Monitor size={12} />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('mobile')}
                className={`px-2.5 py-1 text-[11px] font-mono font-bold inline-flex items-center gap-1 ${
                  previewMode === 'mobile' ? 'bg-[#1A1A1A] text-white' : 'text-[#1A1A1A]/70'
                }`}
              >
                <Smartphone size={12} />
                <span>Mobile</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('code')}
                className={`px-2.5 py-1 text-[11px] font-mono font-bold inline-flex items-center gap-1 ${
                  previewMode === 'code' ? 'bg-[#1A1A1A] text-white' : 'text-[#1A1A1A]/70'
                }`}
              >
                <Code2 size={12} />
                <span>HTML</span>
              </button>
            </div>
          </div>

          {previewMode === 'code' ? (
            <div className="p-4 bg-[#1A1A1A] text-[#F7F6F2] max-h-[760px] overflow-auto">
              <pre className="text-[11px] font-mono whitespace-pre-wrap break-words leading-relaxed">
                {renderedHtml}
              </pre>
            </div>
          ) : (
            <div className="bg-[#ECEAE4] p-4 sm:p-6 flex justify-center min-h-[760px]">
              <iframe
                title="Growth Hive Email Preview"
                sandbox=""
                srcDoc={renderedHtml}
                className={`bg-white border border-[#1A1A1A]/15 transition-all duration-200 min-h-[720px] ${
                  previewMode === 'mobile' ? 'w-[375px]' : 'w-full max-w-[660px]'
                }`}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
