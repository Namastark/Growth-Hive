import React, { useState, useEffect, useMemo } from 'react';
import {
  collection,
  doc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { CrmSubmission, EmailLogRecord, PipelineStatus } from '../../types';
import {
  Search,
  Mail,
  Save,
  Trash2,
  ExternalLink,
  CheckCircle2,
  Inbox,
  FileText,
  Clock,
  Globe,
} from 'lucide-react';

interface HelmCrmViewProps {
  submissions: CrmSubmission[];
  loading: boolean;
  selectedId: string | null;
  onSelectSubmission: (id: string) => void;
  onOpenEmailStudio: (submission: CrmSubmission) => void;
}

const PIPELINE_STAGES: PipelineStatus[] = [
  'New',
  'Reviewed',
  'Audit Scheduled',
  'Onboarding',
  'Archived',
];

function formatZAR(amount: number): string {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function formatShortDate(ms: number): string {
  if (!ms) return 'Just now';
  return new Intl.DateTimeFormat('en-ZA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ms));
}

function statusTextColor(status: PipelineStatus): string {
  switch (status) {
    case 'Onboarding':
      return 'text-emerald-700';
    case 'Audit Scheduled':
      return 'text-[#A67C52]';
    case 'Reviewed':
      return 'text-[#1A1A1A]';
    case 'Archived':
      return 'text-[#1A1A1A]/45';
    default:
      return 'text-amber-700';
  }
}

export const HelmCrmView: React.FC<HelmCrmViewProps> = ({
  submissions,
  loading,
  selectedId,
  onSelectSubmission,
  onOpenEmailStudio,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'application' | 'contact'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | PipelineStatus>('all');
  const [notesDraft, setNotesDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<PipelineStatus>('New');
  const [isSaving, setIsSaving] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [emailLogs, setEmailLogs] = useState<EmailLogRecord[]>([]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return submissions.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.contactName.toLowerCase().includes(q) ||
        item.businessName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.refCode.toLowerCase().includes(q) ||
        item.serviceName.toLowerCase().includes(q)
      );
    });
  }, [submissions, searchQuery, typeFilter, statusFilter]);

  const activeSubmission = useMemo(() => {
    if (selectedId) {
      const found = submissions.find((s) => s.id === selectedId);
      if (found) return found;
    }
    return filtered[0] ?? null;
  }, [submissions, filtered, selectedId]);

  useEffect(() => {
    if (activeSubmission) {
      setNotesDraft(activeSubmission.operatorNotes || '');
      setStatusDraft(activeSubmission.status || 'New');
      setConfirmDelete(false);
    }
  }, [activeSubmission?.id, activeSubmission?.operatorNotes, activeSubmission?.status]);

  // Listen to append-only emailLogs for the active submission
  useEffect(() => {
    if (!activeSubmission?.id) {
      setEmailLogs([]);
      return;
    }

    const logPath = `submissions/${activeSubmission.id}/emailLogs`;
    const logsQuery = query(collection(db, 'submissions', activeSubmission.id, 'emailLogs'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      logsQuery,
      (snap) => {
        const items: EmailLogRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            submissionId: data.submissionId || activeSubmission.id,
            templateId: data.templateId || '',
            templateName: data.templateName || 'Email',
            recipientEmail: data.recipientEmail || '',
            subject: data.subject || '',
            dispatchMethod: data.dispatchMethod || 'copy_html',
            createdAtMs: data.createdAt?.toMillis?.() ?? Date.now(),
            createdByUid: data.createdByUid || '',
          };
        });
        setEmailLogs(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, logPath);
      }
    );

    return () => unsub();
  }, [activeSubmission?.id]);

  const metrics = useMemo(() => {
    const apps = submissions.filter((s) => s.type === 'application');
    const contacts = submissions.filter((s) => s.type === 'contact');
    const highFit = apps.filter((s) => s.qualificationScore >= 75);
    return {
      total: submissions.length,
      applications: apps.length,
      contacts: contacts.length,
      highFit: highFit.length,
    };
  }, [submissions]);

  const handleSaveTriage = async () => {
    if (!activeSubmission) return;
    setIsSaving(true);
    setSaveToast(null);
    const docPath = `submissions/${activeSubmission.id}`;
    try {
      await updateDoc(doc(db, 'submissions', activeSubmission.id), {
        status: statusDraft,
        operatorNotes: notesDraft.trim().slice(0, 4000),
        updatedAt: serverTimestamp(),
      });
      setSaveToast('Pipeline status and notes saved.');
      setTimeout(() => setSaveToast(null), 3000);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, docPath);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSubmission = async () => {
    if (!activeSubmission) return;
    const docPath = `submissions/${activeSubmission.id}`;
    try {
      await deleteDoc(doc(db, 'submissions', activeSubmission.id));
      setConfirmDelete(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, docPath);
    }
  };

  return (
    <div className="space-y-6">
      {/* Unboxed KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#1A1A1A]/10 bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#1A1A1A]/10">
        <div className="p-5 space-y-1">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#1A1A1A]/55 font-bold block">
            Total Submissions
          </span>
          <span className="font-heading font-black text-2xl text-[#1A1A1A] tabular-nums">
            {metrics.total}
          </span>
        </div>
        <div className="p-5 space-y-1">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#1A1A1A]/55 font-bold block">
            Partner Applications
          </span>
          <span className="font-heading font-black text-2xl text-[#1A1A1A] tabular-nums">
            {metrics.applications}
          </span>
        </div>
        <div className="p-5 space-y-1">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#1A1A1A]/55 font-bold block">
            Contact Inquiries
          </span>
          <span className="font-heading font-black text-2xl text-[#1A1A1A] tabular-nums">
            {metrics.contacts}
          </span>
        </div>
        <div className="p-5 space-y-1">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#A67C52] font-bold block">
            High-Fit Partners (75+)
          </span>
          <span className="font-heading font-black text-2xl text-[#A67C52] tabular-nums">
            {metrics.highFit}
          </span>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#1A1A1A]/45" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by business, founder, email, or ref..."
            className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] pl-10 pr-3.5 py-2 text-xs text-[#1A1A1A] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Interactive Type Segmented Control */}
          <div className="inline-flex items-center p-0.5 bg-[#F7F6F2] border border-[#1A1A1A]/10">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'application', label: 'Applications' },
                { id: 'contact', label: 'Contacts' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-mono font-bold transition-colors whitespace-nowrap shrink-0 ${
                  typeFilter === tab.id
                    ? 'bg-[#1A1A1A] text-white'
                    : 'text-[#1A1A1A]/65 hover:text-[#1A1A1A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | PipelineStatus)}
            aria-label="Filter by pipeline stage"
            className="bg-white border border-[#1A1A1A]/15 px-3 py-2 text-xs font-mono text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A]"
          >
            <option value="all">All Stages</option>
            {PIPELINE_STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Master-Detail CRM Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Compact Submission Table */}
        <div className="xl:col-span-5 bg-white border border-[#1A1A1A]/10 overflow-hidden">
          <div className="px-4 py-3 border-b border-[#1A1A1A]/10 bg-[#F7F6F2] flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-wider text-[#1A1A1A]/65">
            <span>Lead Queue</span>
            <span className="tabular-nums">{filtered.length} shown</span>
          </div>

          {loading ? (
            <div className="divide-y divide-[#1A1A1A]/10">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="p-4 space-y-2 animate-pulse">
                  <div className="h-4 bg-[#F7F6F2] w-2/3" />
                  <div className="h-3 bg-[#F7F6F2] w-1/2" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Inbox size={26} className="mx-auto text-[#1A1A1A]/30" />
              <p className="font-heading font-bold text-sm text-[#1A1A1A]">No Matching Submissions</p>
              <p className="text-xs text-[#1A1A1A]/60 max-w-xs mx-auto">
                New partner applications and homepage contact inquiries automatically appear here in real time.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#1A1A1A]/10 max-h-[680px] overflow-y-auto">
              {filtered.map((item) => {
                const isSelected = activeSubmission?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectSubmission(item.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors block ${
                      isSelected ? 'bg-[#F7F6F2]' : 'bg-white hover:bg-[#FDFCFB]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-heading font-bold text-sm text-[#1A1A1A] truncate">
                          {item.businessName || item.contactName}
                        </div>
                        <div className="text-xs text-[#1A1A1A]/65 truncate">
                          {item.contactName} · {item.email}
                        </div>
                      </div>
                      <span className={`font-mono text-[11px] font-bold whitespace-nowrap shrink-0 ${statusTextColor(item.status)}`}>
                        {item.status}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-mono text-[#1A1A1A]/50 tabular-nums">
                      <span className="truncate">
                        {item.refCode} · {item.type === 'application' ? `Application (${item.qualificationScore}/100)` : 'Contact Inquiry'}
                      </span>
                      <span className="whitespace-nowrap shrink-0">{formatShortDate(item.createdAtMs)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Detailed Lead Inspector */}
        <div className="xl:col-span-7 bg-white border border-[#1A1A1A]/10">
          {!activeSubmission ? (
            <div className="p-12 text-center space-y-2 text-[#1A1A1A]/55">
              <FileText size={28} className="mx-auto text-[#1A1A1A]/25" />
              <p className="text-sm font-medium">Select a submission from the queue to inspect all captured fields.</p>
            </div>
          ) : (
            <div className="divide-y divide-[#1A1A1A]/10">
              {/* Inspector Header */}
              <div className="p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-[11px] font-mono text-[#A67C52] font-bold uppercase tracking-wider">
                    {activeSubmission.refCode} · {activeSubmission.type === 'application' ? 'Partner Application' : 'Contact Inquiry'}
                  </div>
                  <h2 className="font-heading font-black text-xl text-[#1A1A1A] uppercase tracking-tight">
                    {activeSubmission.businessName || activeSubmission.contactName}
                  </h2>
                  <p className="text-xs text-[#1A1A1A]/65">
                    {activeSubmission.formTitle} · Submitted {formatShortDate(activeSubmission.createdAtMs)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenEmailStudio(activeSubmission)}
                  className="px-4 py-2.5 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono font-bold uppercase tracking-[0.14em] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Mail size={14} />
                  <span>Open in Email Studio</span>
                </button>
              </div>

              {/* Contact & Profile Metadata */}
              <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/50 font-bold block">
                    Contact / Founder
                  </span>
                  <span className="font-medium text-[#1A1A1A]">{activeSubmission.contactName}</span>
                </div>
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/50 font-bold block">
                    Work Email
                  </span>
                  <a
                    href={`mailto:${activeSubmission.email}`}
                    className="font-medium text-[#A67C52] hover:underline break-all"
                  >
                    {activeSubmission.email}
                  </a>
                </div>
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/50 font-bold block">
                    Phone / WhatsApp
                  </span>
                  <span className="font-medium text-[#1A1A1A] tabular-nums">
                    {activeSubmission.phone || 'Not provided'}
                  </span>
                </div>
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/50 font-bold block">
                    {activeSubmission.type === 'application' ? 'Industry & Location' : 'Inquiry Topic'}
                  </span>
                  <span className="font-medium text-[#1A1A1A]">
                    {activeSubmission.type === 'application'
                      ? `${activeSubmission.industry || '—'} · ${activeSubmission.location || '—'}`
                      : activeSubmission.topic || activeSubmission.serviceName}
                  </span>
                </div>
                {activeSubmission.website && (
                  <div className="sm:col-span-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/50 font-bold block">
                      Website / Profile
                    </span>
                    <span className="font-medium text-[#1A1A1A] inline-flex items-center gap-1">
                      <Globe size={12} className="text-[#A67C52]" />
                      <span>{activeSubmission.website}</span>
                    </span>
                  </div>
                )}
              </div>

              {/* Application-Specific Unit Economics & Commercial Model Audit */}
              {activeSubmission.type === 'application' && (
                <div className="p-6 space-y-5 bg-[#FDFCFB]">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/50 font-bold block">
                        Monthly Revenue
                      </span>
                      <span className="font-heading font-bold text-sm text-[#1A1A1A]">
                        {formatZAR(activeSubmission.monthlyRevenueZAR)}
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/50 font-bold block">
                        Gross Margin
                      </span>
                      <span className="font-heading font-bold text-sm text-emerald-700">
                        {activeSubmission.grossMarginPercent}%
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/50 font-bold block">
                        Direct Budget
                      </span>
                      <span className="font-heading font-bold text-sm text-[#A67C52]">
                        {formatZAR(activeSubmission.committedMonthlyBudgetZAR)}
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/50 font-bold block">
                        Feasibility Score
                      </span>
                      <span className="font-heading font-bold text-sm text-[#1A1A1A]">
                        {activeSubmission.qualificationScore}/100
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2 border-t border-[#1A1A1A]/10">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/50 font-bold block">
                        Preferred Commercial Model
                      </span>
                      <span className="font-bold text-[#1A1A1A]">{activeSubmission.preferredModel}</span>
                      <span className="text-[#1A1A1A]/60 block mt-0.5">{activeSubmission.modelEligibility}</span>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/50 font-bold block">
                        Primary Bottleneck & Pillars
                      </span>
                      <span className="font-medium text-[#1A1A1A] block">{activeSubmission.primaryBottleneck}</span>
                      <span className="text-[#1A1A1A]/60 block mt-0.5">
                        {activeSubmission.requiredSupport.join(' · ') || 'No pillars selected'}
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/50 font-bold block">
                        Operating Profile
                      </span>
                      <span className="text-[#1A1A1A]/80">
                        {activeSubmission.operatingDuration} · {activeSubmission.teamSize} · Commitment:{' '}
                        {activeSubmission.commitmentConfirmation ? 'Confirmed' : 'Unconfirmed'}
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/50 font-bold block">
                        Automated Recommendation
                      </span>
                      <span className="text-[#A67C52] font-bold">
                        {activeSubmission.recommendedModel} ({activeSubmission.qualificationTier})
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Message / Additional Notes */}
              {activeSubmission.message && (
                <div className="p-6 space-y-1.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/50 font-bold block">
                    {activeSubmission.type === 'application' ? 'Founder Additional Notes' : 'Inquiry Message'}
                  </span>
                  <p className="text-sm text-[#1A1A1A]/85 leading-relaxed whitespace-pre-wrap">
                    {activeSubmission.message}
                  </p>
                </div>
              )}

              {/* Acquisition Attribution */}
              <div className="px-6 py-4 bg-[#F7F6F2] text-[11px] font-mono text-[#1A1A1A]/65 flex flex-wrap gap-x-4 gap-y-1">
                <span>
                  <strong className="text-[#1A1A1A]">Source:</strong> {activeSubmission.utmSource || 'direct'}
                </span>
                <span>·</span>
                <span>
                  <strong className="text-[#1A1A1A]">Medium:</strong> {activeSubmission.utmMedium || 'organic'}
                </span>
                {activeSubmission.utmCampaign && (
                  <>
                    <span>·</span>
                    <span>
                      <strong className="text-[#1A1A1A]">Campaign:</strong> {activeSubmission.utmCampaign}
                    </span>
                  </>
                )}
                <span>·</span>
                <span className="truncate max-w-xs">
                  <strong className="text-[#1A1A1A]">Referrer:</strong> {activeSubmission.referrer || 'Direct'}
                </span>
              </div>

              {/* Pipeline Triage & Internal Operator Notes */}
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label
                      htmlFor="crm-status-select"
                      className="block font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/60 font-bold mb-1.5"
                    >
                      Pipeline Stage
                    </label>
                    <select
                      id="crm-status-select"
                      value={statusDraft}
                      onChange={(e) => setStatusDraft(e.target.value as PipelineStatus)}
                      className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3 py-2 text-xs font-mono font-bold text-[#1A1A1A] focus:outline-none"
                    >
                      {PIPELINE_STAGES.map((stage) => (
                        <option key={stage} value={stage}>
                          {stage}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={handleSaveTriage}
                      className="px-4 py-2 bg-[#1A1A1A] hover:bg-[#A67C52] disabled:opacity-50 text-white text-xs font-mono font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-1.5"
                    >
                      <Save size={13} />
                      <span>{isSaving ? 'Saving...' : 'Save Triage'}</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="crm-operator-notes"
                    className="block font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/60 font-bold mb-1.5"
                  >
                    Internal Operator Notes
                  </label>
                  <textarea
                    id="crm-operator-notes"
                    rows={3}
                    maxLength={4000}
                    placeholder="Log audit call takeaways, margin verification notes, or next follow-up steps..."
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/15 focus:border-[#1A1A1A] px-3.5 py-2.5 text-xs text-[#1A1A1A] focus:outline-none"
                  />
                </div>

                {saveToast && (
                  <div className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
                    <CheckCircle2 size={14} />
                    <span>{saveToast}</span>
                  </div>
                )}
              </div>

              {/* Email Studio Activity History */}
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#1A1A1A]/55 font-bold">
                    Email Studio Touchpoints ({emailLogs.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenEmailStudio(activeSubmission)}
                    className="text-[11px] font-mono font-bold text-[#A67C52] hover:text-[#1A1A1A] inline-flex items-center gap-1"
                  >
                    <span>Compose New Email</span>
                    <ExternalLink size={11} />
                  </button>
                </div>

                {emailLogs.length === 0 ? (
                  <p className="text-xs text-[#1A1A1A]/55">
                    No Email Studio touchpoints logged yet for this lead.
                  </p>
                ) : (
                  <div className="divide-y divide-[#1A1A1A]/10 border-t border-[#1A1A1A]/10">
                    {emailLogs.slice(0, 6).map((log) => (
                      <div key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <span className="font-medium text-[#1A1A1A] block truncate">{log.subject}</span>
                          <span className="font-mono text-[10px] text-[#1A1A1A]/55">
                            {log.templateName} · {log.dispatchMethod.replace('_', ' ')}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-[#1A1A1A]/50 tabular-nums whitespace-nowrap shrink-0 inline-flex items-center gap-1">
                          <Clock size={11} />
                          {formatShortDate(log.createdAtMs)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer Record Deletion */}
              <div className="px-6 py-3.5 bg-[#FDFCFB] flex items-center justify-between">
                <span className="text-[11px] font-mono text-[#1A1A1A]/45">
                  Record ID: {activeSubmission.id}
                </span>
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="text-[11px] font-mono text-red-700 hover:underline inline-flex items-center gap-1 font-bold"
                  >
                    <Trash2 size={12} />
                    <span>Delete Record</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-red-700 font-medium">Permanently remove?</span>
                    <button
                      type="button"
                      onClick={handleDeleteSubmission}
                      className="px-2.5 py-1 bg-red-700 text-white font-mono text-[10px] font-bold uppercase"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-2.5 py-1 bg-white border border-[#1A1A1A]/15 font-mono text-[10px] uppercase"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
