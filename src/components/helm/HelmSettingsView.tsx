import React, { useState, useEffect } from 'react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { HelmSettings } from '../../types';
import { sanitizeUrl } from '../../lib/emailTemplates';
import { Save, CheckCircle2, AlertCircle } from 'lucide-react';

interface HelmSettingsViewProps {
  settings: HelmSettings;
}

export const HelmSettingsView: React.FC<HelmSettingsViewProps> = ({ settings }) => {
  const [form, setForm] = useState<HelmSettings>(settings);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!auth.currentUser) {
      setFeedback({ type: 'error', text: 'You must be signed in as studio admin to save settings.' });
      return;
    }

    if (!form.accountManagerName.trim() || !form.accountManagerRole.trim() || !form.accountManagerEmail.trim()) {
      setFeedback({ type: 'error', text: 'Account Manager name, role, and email are required.' });
      return;
    }

    if (form.defaultPaymentLink.trim() && !sanitizeUrl(form.defaultPaymentLink)) {
      setFeedback({ type: 'error', text: 'Payment link must start with https:// or http://' });
      return;
    }
    if (form.defaultCalendarLink.trim() && !sanitizeUrl(form.defaultCalendarLink)) {
      setFeedback({ type: 'error', text: 'Calendar booking link must start with https:// or http://' });
      return;
    }
    if (form.websiteUrl.trim() && !sanitizeUrl(form.websiteUrl)) {
      setFeedback({ type: 'error', text: 'Website URL must start with https:// or http://' });
      return;
    }

    setIsSaving(true);
    const path = 'helm_settings/global';
    try {
      await setDoc(doc(db, 'helm_settings', 'global'), {
        accountManagerName: form.accountManagerName.trim().slice(0, 120),
        accountManagerRole: form.accountManagerRole.trim().slice(0, 120),
        accountManagerEmail: form.accountManagerEmail.trim().slice(0, 160),
        accountManagerPhone: form.accountManagerPhone.trim().slice(0, 40),
        defaultPaymentLink: form.defaultPaymentLink.trim().slice(0, 400),
        defaultCalendarLink: form.defaultCalendarLink.trim().slice(0, 400),
        studioLocation: form.studioLocation.trim().slice(0, 160),
        websiteUrl: form.websiteUrl.trim().slice(0, 240),
        updatedAt: serverTimestamp(),
        updatedByUid: auth.currentUser.uid,
      });

      setFeedback({
        type: 'success',
        text: 'Global Studio Settings saved. All Email Studio templates will auto-fill with these defaults.',
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl bg-white border border-[#1A1A1A]/10">
      <div className="p-6 border-b border-[#1A1A1A]/10 space-y-1">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A67C52] font-bold block">
          Global Email Studio Defaults
        </span>
        <h2 className="font-heading font-black text-xl uppercase tracking-tight text-[#1A1A1A]">
          Onboarding Links & Account Manager Profile
        </h2>
        <p className="text-xs text-[#1A1A1A]/65 leading-relaxed">
          Save your studio payment link, Account Manager calendar booking URL, and signature details once. Every template inside Email Studio automatically pulls these values.
        </p>
      </div>

      <form onSubmit={handleSave} className="p-6 space-y-6">
        {feedback && (
          <div
            className={`p-3.5 border text-xs font-medium flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {feedback.type === 'success' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="space-y-4">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/55 font-bold block">
            Default Account Manager Signature
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="set-am-name"
                className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/75 mb-1.5"
              >
                Account Manager Name *
              </label>
              <input
                id="set-am-name"
                type="text"
                required
                maxLength={120}
                value={form.accountManagerName}
                onChange={(e) => setForm({ ...form, accountManagerName: e.target.value })}
                className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="set-am-role"
                className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/75 mb-1.5"
              >
                Role / Title *
              </label>
              <input
                id="set-am-role"
                type="text"
                required
                maxLength={120}
                value={form.accountManagerRole}
                onChange={(e) => setForm({ ...form, accountManagerRole: e.target.value })}
                className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="set-am-email"
                className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/75 mb-1.5"
              >
                Reply / Display Email *
              </label>
              <input
                id="set-am-email"
                type="email"
                required
                maxLength={160}
                value={form.accountManagerEmail}
                onChange={(e) => setForm({ ...form, accountManagerEmail: e.target.value })}
                className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="set-am-phone"
                className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/75 mb-1.5"
              >
                Direct Phone / WhatsApp
              </label>
              <input
                id="set-am-phone"
                type="text"
                maxLength={40}
                value={form.accountManagerPhone}
                onChange={(e) => setForm({ ...form, accountManagerPhone: e.target.value })}
                className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-[#1A1A1A]/10 space-y-4">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/55 font-bold block">
            Onboarding Payment & Calendar Links
          </span>
          <div>
            <label
              htmlFor="set-pay-link"
              className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/75 mb-1.5"
            >
              Default Onboarding Payment Link (Paystack / Yoco / Stripe)
            </label>
            <input
              id="set-pay-link"
              type="url"
              maxLength={400}
              placeholder="https://pay.growth-hive.co.za/onboarding"
              value={form.defaultPaymentLink}
              onChange={(e) => setForm({ ...form, defaultPaymentLink: e.target.value })}
              className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="set-cal-link"
              className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/75 mb-1.5"
            >
              Default Account Manager Calendar Booking URL (Cal.com / Calendly)
            </label>
            <input
              id="set-cal-link"
              type="url"
              maxLength={400}
              placeholder="https://cal.com/growth-hive/unit-economics-audit"
              value={form.defaultCalendarLink}
              onChange={(e) => setForm({ ...form, defaultCalendarLink: e.target.value })}
              className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-5 border-t border-[#1A1A1A]/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="set-location"
              className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/75 mb-1.5"
            >
              Studio Footer Location Line
            </label>
            <input
              id="set-location"
              type="text"
              maxLength={160}
              value={form.studioLocation}
              onChange={(e) => setForm({ ...form, studioLocation: e.target.value })}
              className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="set-web"
              className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/75 mb-1.5"
            >
              Public Website URL
            </label>
            <input
              id="set-web"
              type="url"
              maxLength={240}
              value={form.websiteUrl}
              onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
              className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#1A1A1A]/10 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 bg-[#1A1A1A] hover:bg-[#A67C52] disabled:opacity-50 text-white text-xs font-mono font-bold uppercase tracking-[0.16em] transition-colors inline-flex items-center gap-2"
          >
            <Save size={14} />
            <span>{isSaving ? 'Saving Settings...' : 'Save Studio Defaults'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
