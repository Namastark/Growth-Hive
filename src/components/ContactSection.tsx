import React, { useState } from 'react';
import { ContactFormData } from '../types';
import { submitContactInquiry } from '../lib/submissions';
import { Send, CheckCircle2, AlertCircle, Clock, ShieldCheck, MapPin } from 'lucide-react';

const TOPICS = [
  'General Studio Inquiry',
  'Commercial Model Question',
  'Sweat Equity Eligibility Check',
  'Media, Speaking & Partnerships',
  'Existing Partner Support',
];

export const ContactSection: React.FC = () => {
  const [formData, setFormData] = useState<ContactFormData>({
    fullName: '',
    email: '',
    phone: '',
    businessName: '',
    topic: TOPICS[0],
    message: '',
  });
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const emailRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (formData.fullName.trim().length < 2) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!emailRegex.test(formData.email.trim())) {
      setErrorMessage('Please provide a valid work email address.');
      return;
    }
    if (formData.message.trim().length < 10) {
      setErrorMessage('Please share a brief summary of your inquiry (at least 10 characters).');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitContactInquiry({ formData, honeypot });
      setSubmittedRef(result.refCode);
    } catch (err) {
      console.error('Contact form submission failed:', err);
      setErrorMessage('We could not send your message right now. Please try again in a moment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedRef(null);
    setErrorMessage(null);
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      businessName: '',
      topic: TOPICS[0],
      message: '',
    });
  };

  return (
    <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="border-t border-[#1A1A1A]/10 pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Direct Studio Context */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <span className="font-mono text-[11px] text-[#A67C52] uppercase tracking-[0.25em] font-bold block">
                07. Direct Studio Desk
              </span>
              <h2 className="text-3xl md:text-4xl font-heading font-black text-[#1A1A1A] tracking-tight uppercase leading-[1.05]">
                Have a Specific Question Before Applying?
              </h2>
              <p className="text-sm text-[#1A1A1A]/75 leading-relaxed">
                Send a direct note to our South African partner desk. Whether you want clarity on commercial structures, eligibility baselines, or operational scope, a senior studio partner replies personally.
              </p>
            </div>

            <div className="pt-4 border-t border-[#1A1A1A]/10 space-y-4 text-xs text-[#1A1A1A]/75">
              <div className="flex items-start gap-3">
                <Clock size={16} className="text-[#A67C52] shrink-0 mt-0.5" />
                <div>
                  <span className="font-heading font-bold text-[#1A1A1A] block text-xs uppercase tracking-wide">
                    Response Cadence
                  </span>
                  <span>Within 1 business day (Monday to Friday, 08:00–17:00 SAST).</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={16} className="text-[#A67C52] shrink-0 mt-0.5" />
                <div>
                  <span className="font-heading font-bold text-[#1A1A1A] block text-xs uppercase tracking-wide">
                    Operating Hubs
                  </span>
                  <span>Gauteng · Western Cape · KwaZulu-Natal · Nationwide Remote</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck size={16} className="text-[#A67C52] shrink-0 mt-0.5" />
                <div>
                  <span className="font-heading font-bold text-[#1A1A1A] block text-xs uppercase tracking-wide">
                    Operator Confidentiality
                  </span>
                  <span>All financial figures and business inquiries are treated under strict confidentiality.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Embedded Contact Form */}
          <div className="lg:col-span-7 bg-[#F7F6F2] border border-[#1A1A1A]/10 p-6 sm:p-8 text-[#1A1A1A]">
            {submittedRef ? (
              <div className="bg-white border border-[#1A1A1A]/10 p-8 text-center space-y-5">
                <div className="w-12 h-12 bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-700">
                  <CheckCircle2 size={24} />
                </div>
                <div className="space-y-2">
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#A67C52] font-bold">
                    Inquiry Dispatched · Reference {submittedRef}
                  </p>
                  <h3 className="text-xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight">
                    Message Received by the Studio Desk
                  </h3>
                  <p className="text-sm text-[#1A1A1A]/75 max-w-md mx-auto leading-relaxed">
                    Thank you, <strong className="text-[#1A1A1A]">{formData.fullName}</strong>. Your inquiry regarding <strong className="text-[#1A1A1A]">{formData.topic}</strong> has been logged for partner review.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-6 py-2.5 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono font-bold uppercase tracking-[0.15em] transition-colors"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {/* Honeypot spam field */}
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

                {errorMessage && (
                  <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 text-xs font-medium flex items-center gap-2">
                    <AlertCircle size={15} className="shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-full-name"
                      className="block font-mono text-[11px] text-[#1A1A1A]/75 font-bold mb-1.5 uppercase tracking-wider"
                    >
                      Full Name *
                    </label>
                    <input
                      id="contact-full-name"
                      type="text"
                      required
                      maxLength={120}
                      placeholder="e.g. Thabo Mokoena"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[11px] text-[#1A1A1A]/75 font-bold mb-1.5 uppercase tracking-wider"
                    >
                      Work Email *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={160}
                      placeholder="e.g. thabo@company.co.za"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block font-mono text-[11px] text-[#1A1A1A]/75 font-bold mb-1.5 uppercase tracking-wider"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      maxLength={40}
                      placeholder="e.g. +27 82 555 0194"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-business"
                      className="block font-mono text-[11px] text-[#1A1A1A]/75 font-bold mb-1.5 uppercase tracking-wider"
                    >
                      Business Name
                    </label>
                    <input
                      id="contact-business"
                      type="text"
                      maxLength={160}
                      placeholder="e.g. Karoo Precision Fabrication"
                      value={formData.businessName}
                      onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                      className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block font-mono text-[11px] text-[#1A1A1A]/75 font-bold mb-1.5 uppercase tracking-wider"
                  >
                    Inquiry Topic *
                  </label>
                  <select
                    id="contact-topic"
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none cursor-pointer transition-colors"
                  >
                    {TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[11px] text-[#1A1A1A]/75 font-bold mb-1.5 uppercase tracking-wider"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    maxLength={4000}
                    placeholder="Share your operational context, question, or what you'd like to discuss..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none transition-colors"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <span className="text-xs text-[#1A1A1A]/60">
                    No automated spam sequences. Direct studio partner review.
                  </span>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-7 py-3 bg-[#1A1A1A] hover:bg-[#A67C52] disabled:opacity-50 text-white text-xs font-mono font-bold uppercase tracking-[0.18em] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <Send size={14} />
                    <span>{isSubmitting ? 'Sending Inquiry...' : 'Send Direct Message'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
