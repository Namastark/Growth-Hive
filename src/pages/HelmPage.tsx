import React, { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { collection, doc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { DEFAULT_HELM_SETTINGS } from '../lib/submissions';
import { CrmSubmission, HelmSettings } from '../types';
import { HexagonLogo } from '../components/HexagonLogo';
import { HelmErrorBoundary } from '../components/helm/HelmErrorBoundary';
import { HelmGate } from '../components/helm/HelmGate';
import { HelmCrmView } from '../components/helm/HelmCrmView';
import { HelmEmailStudio } from '../components/helm/HelmEmailStudio';
import { HelmSettingsView } from '../components/helm/HelmSettingsView';
import { Users, Mail, Settings, Lock, ArrowLeft } from 'lucide-react';

type HelmSection = 'crm' | 'email_studio' | 'settings';

interface HelmPageProps {
  onExitToSite: () => void;
}

const HelmWorkspaceInner: React.FC<HelmPageProps> = ({ onExitToSite }) => {
  // Strictly in-memory session token (never persisted to localStorage)
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  const [activeSection, setActiveSection] = useState<HelmSection>('crm');
  const [submissions, setSubmissions] = useState<CrmSubmission[]>([]);
  const [submissionsLoading, setSubmissionsLoading] = useState<boolean>(true);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(null);
  const [settings, setSettings] = useState<HelmSettings>(DEFAULT_HELM_SETTINGS);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  const isFullyAuthorized =
    Boolean(sessionToken) &&
    Boolean(firebaseUser?.emailVerified) &&
    firebaseUser?.email === 'namastark@gmail.com';

  // Attach live Firestore listeners ONLY once both gate & admin auth are verified
  useEffect(() => {
    if (!isFullyAuthorized) {
      setSubmissions([]);
      setSubmissionsLoading(true);
      return;
    }

    const submissionsQuery = query(collection(db, 'submissions'), orderBy('createdAt', 'desc'));
    const unsubSubmissions = onSnapshot(
      submissionsQuery,
      (snapshot) => {
        const mapped: CrmSubmission[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            refCode: data.refCode || d.id,
            type: data.type === 'contact' ? 'contact' : 'application',
            status: data.status || 'New',
            createdAtMs: data.createdAt?.toMillis?.() ?? Date.now(),
            updatedAtMs: data.updatedAt?.toMillis?.() ?? Date.now(),
            formTitle: data.formTitle || '',
            serviceName: data.serviceName || '',
            contactName: data.contactName || '',
            businessName: data.businessName || '',
            email: data.email || '',
            phone: data.phone || '',
            website: data.website || '',
            industry: data.industry || '',
            location: data.location || '',
            operatingDuration: data.operatingDuration || '',
            teamSize: data.teamSize || '',
            monthlyRevenueZAR: Number(data.monthlyRevenueZAR || 0),
            grossMarginPercent: Number(data.grossMarginPercent || 0),
            committedMonthlyBudgetZAR: Number(data.committedMonthlyBudgetZAR || 0),
            primaryBottleneck: data.primaryBottleneck || '',
            requiredSupport: Array.isArray(data.requiredSupport) ? data.requiredSupport : [],
            preferredModel: data.preferredModel || '',
            modelEligibility: data.modelEligibility || '',
            commitmentConfirmation: Boolean(data.commitmentConfirmation),
            topic: data.topic || '',
            message: data.message || '',
            qualificationScore: Number(data.qualificationScore || 0),
            qualificationTier: data.qualificationTier || '',
            recommendedModel: data.recommendedModel || '',
            qualificationReasons: Array.isArray(data.qualificationReasons) ? data.qualificationReasons : [],
            utmSource: data.utmSource || 'direct',
            utmMedium: data.utmMedium || 'organic',
            utmCampaign: data.utmCampaign || '',
            referrer: data.referrer || '',
            landingPage: data.landingPage || '',
            operatorNotes: data.operatorNotes || '',
            emailHistoryCount: Number(data.emailHistoryCount || 0),
            lastEmailedAt: data.lastEmailedAt || '',
            lastEmailTemplate: data.lastEmailTemplate || '',
          };
        });
        setSubmissions(mapped);
        setSubmissionsLoading(false);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'submissions');
      }
    );

    const unsubSettings = onSnapshot(
      doc(db, 'helm_settings', 'global'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setSettings({
            accountManagerName: data.accountManagerName || DEFAULT_HELM_SETTINGS.accountManagerName,
            accountManagerRole: data.accountManagerRole || DEFAULT_HELM_SETTINGS.accountManagerRole,
            accountManagerEmail: data.accountManagerEmail || DEFAULT_HELM_SETTINGS.accountManagerEmail,
            accountManagerPhone: data.accountManagerPhone || DEFAULT_HELM_SETTINGS.accountManagerPhone,
            defaultPaymentLink: data.defaultPaymentLink || DEFAULT_HELM_SETTINGS.defaultPaymentLink,
            defaultCalendarLink: data.defaultCalendarLink || DEFAULT_HELM_SETTINGS.defaultCalendarLink,
            studioLocation: data.studioLocation || DEFAULT_HELM_SETTINGS.studioLocation,
            websiteUrl: data.websiteUrl || DEFAULT_HELM_SETTINGS.websiteUrl,
          });
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, 'helm_settings/global');
      }
    );

    return () => {
      unsubSubmissions();
      unsubSettings();
    };
  }, [isFullyAuthorized]);

  const selectedSubmission = useMemo(() => {
    if (!selectedSubmissionId) return null;
    return submissions.find((s) => s.id === selectedSubmissionId) ?? null;
  }, [submissions, selectedSubmissionId]);

  const handleLockPortal = async () => {
    if (sessionToken) {
      await fetch('/api/helm/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${sessionToken}` },
      }).catch(() => undefined);
    }
    setSessionToken(null);
    await signOut(auth).catch(() => undefined);
  };

  if (!isFullyAuthorized) {
    return (
      <HelmGate
        sessionToken={sessionToken}
        firebaseUser={firebaseUser}
        authLoading={authLoading}
        onSessionUnlocked={(token) => setSessionToken(token)}
        onLockReset={handleLockPortal}
      />
    );
  }

  const navItems: { id: HelmSection; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
    { id: 'crm', label: 'CRM Pipeline', icon: Users },
    { id: 'email_studio', label: 'Email Studio', icon: Mail },
    { id: 'settings', label: 'Studio Settings', icon: Settings },
  ];

  const sectionTitle =
    activeSection === 'crm'
      ? 'CRM Pipeline'
      : activeSection === 'email_studio'
      ? 'Email Studio'
      : 'Studio Settings';

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] flex flex-col lg:flex-row">
      {/* Left Sidebar (256px Desktop Workspace Rail) */}
      <aside className="w-full lg:w-64 shrink-0 bg-[#F7F6F2] border-b lg:border-b-0 lg:border-r border-[#1A1A1A]/10 flex flex-col justify-between">
        <div>
          <div className="px-5 py-5 border-b border-[#1A1A1A]/10 flex items-center justify-between lg:block">
            <HexagonLogo height={34} />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A67C52] font-bold block mt-1.5">
              Helm Operator Console
            </span>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`px-3.5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#1A1A1A] text-white'
                      : 'text-[#1A1A1A]/70 hover:text-[#1A1A1A] hover:bg-white'
                  }`}
                >
                  <Icon size={15} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#1A1A1A]/10 space-y-2.5 hidden lg:block">
          <div className="text-[11px] text-[#1A1A1A]/60 truncate font-mono">
            {firebaseUser?.email}
          </div>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={handleLockPortal}
              className="w-full px-3 py-2 bg-white hover:bg-[#1A1A1A] hover:text-white text-[#1A1A1A] border border-[#1A1A1A]/15 text-[11px] font-mono font-bold uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <Lock size={12} />
              <span>Lock Portal</span>
            </button>
            <button
              type="button"
              onClick={onExitToSite}
              className="w-full px-3 py-2 text-[#1A1A1A]/60 hover:text-[#1A1A1A] text-[11px] font-mono uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft size={12} />
              <span>Public Site</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Top Breadcrumb Bar */}
        <header className="h-14 px-6 bg-white border-b border-[#1A1A1A]/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-mono text-[#1A1A1A]/55 min-w-0">
            <span className="font-bold text-[#1A1A1A]">Helm</span>
            <span>/</span>
            <span className="text-[#A67C52] font-bold truncate">{sectionTitle}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeSection === 'crm' && (
              <button
                type="button"
                onClick={() => setActiveSection('email_studio')}
                className="px-3.5 py-1.5 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-[11px] font-mono font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
              >
                Open Email Studio
              </button>
            )}
            <button
              type="button"
              onClick={handleLockPortal}
              className="lg:hidden px-3 py-1.5 bg-[#F7F6F2] border border-[#1A1A1A]/15 text-[11px] font-mono font-bold uppercase inline-flex items-center gap-1"
            >
              <Lock size={12} />
              <span>Lock</span>
            </button>
          </div>
        </header>

        {/* Active View Canvas */}
        <main className="flex-1 p-5 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeSection === 'crm' && (
            <HelmCrmView
              submissions={submissions}
              loading={submissionsLoading}
              selectedId={selectedSubmissionId}
              onSelectSubmission={(id) => setSelectedSubmissionId(id)}
              onOpenEmailStudio={(sub) => {
                setSelectedSubmissionId(sub.id);
                setActiveSection('email_studio');
              }}
            />
          )}

          {activeSection === 'email_studio' && (
            <HelmEmailStudio
              submissions={submissions}
              selectedSubmission={selectedSubmission}
              onSelectSubmissionId={(id) => setSelectedSubmissionId(id)}
              settings={settings}
            />
          )}

          {activeSection === 'settings' && <HelmSettingsView settings={settings} />}
        </main>
      </div>
    </div>
  );
};

export const HelmPage: React.FC<HelmPageProps> = ({ onExitToSite }) => (
  <HelmErrorBoundary>
    <HelmWorkspaceInner onExitToSite={onExitToSite} />
  </HelmErrorBoundary>
);
