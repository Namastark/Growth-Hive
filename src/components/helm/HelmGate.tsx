import React, { useState, useEffect, useCallback } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider } from '../../lib/firebase';
import { HexagonLogo } from '../HexagonLogo';
import { Lock, ShieldCheck, RefreshCw, AlertCircle, Check, ArrowRight, LogOut } from 'lucide-react';

interface HelmGateProps {
  sessionToken: string | null;
  firebaseUser: User | null;
  authLoading: boolean;
  onSessionUnlocked: (token: string) => void;
  onLockReset: () => void;
}

interface ChallengeData {
  prompt: string;
  challengeToken: string;
}

export const HelmGate: React.FC<HelmGateProps> = ({
  sessionToken,
  firebaseUser,
  authLoading,
  onSessionUnlocked,
  onLockReset,
}) => {
  const [statusMode, setStatusMode] = useState<'loading' | 'unclaimed' | 'configured' | 'env_required'>('loading');
  const [challenge, setChallenge] = useState<ChallengeData | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [sliderValue, setSliderValue] = useState(0);
  const [sliderVerified, setSliderVerified] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSigningInGoogle, setIsSigningInGoogle] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadGateState = useCallback(async () => {
    setError(null);
    try {
      const statusRes = await fetch('/api/helm/status');
      if (!statusRes.ok) {
        throw new Error('Status endpoint unavailable');
      }
      const statusJson = await statusRes.json();

      if (statusJson.mode === 'env_required') {
        setStatusMode('env_required');
        setChallenge(null);
        return;
      }

      setStatusMode(statusJson.configured ? 'configured' : 'unclaimed');

      const challengeRes = await fetch('/api/helm/challenge');
      const challengeJson = await challengeRes.json();
      if (!challengeRes.ok || !challengeJson.challengeToken) {
        setError(challengeJson.error || 'Unable to load human verification challenge.');
        return;
      }

      setChallenge(challengeJson);
      setChallengeAnswer('');
      setSliderValue(0);
      setSliderVerified(false);
    } catch {
      setError('Unable to reach the operator authentication service. Please refresh.');
    }
  }, []);

  const refreshChallenge = useCallback(async () => {
    try {
      const res = await fetch('/api/helm/challenge');
      const data = await res.json();
      setChallenge(data);
      setChallengeAnswer('');
      setSliderValue(0);
      setSliderVerified(false);
    } catch {
      setError('Could not load a new verification challenge.');
    }
  }, []);

  useEffect(() => {
    if (!sessionToken) {
      void loadGateState();
    }
  }, [sessionToken, loadGateState]);

  const handleSliderChange = (value: number) => {
    setSliderValue(value);
    if (value >= 96) {
      setSliderValue(100);
      setSliderVerified(true);
    } else {
      setSliderVerified(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!challenge) {
      setError('Verification challenge missing. Refresh the challenge.');
      return;
    }
    if (!sliderVerified) {
      setError('Slide the human verification bar all the way to the right.');
      return;
    }
    if (!challengeAnswer.trim()) {
      setError('Please solve the human verification prompt.');
      return;
    }

    if (statusMode === 'unclaimed') {
      if (password.trim().length < 8) {
        setError('Choose a password with at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const endpoint = statusMode === 'unclaimed' ? '/api/helm/claim' : '/api/helm/verify';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password,
          challengeToken: challenge.challengeToken,
          challengeAnswer: challengeAnswer.trim(),
          sliderVerified,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.token) {
        setError(data.error || 'Verification failed. Please try again.');
        await refreshChallenge();
        return;
      }

      setPassword('');
      setConfirmPassword('');
      onSessionUnlocked(data.token);
    } catch {
      setError('Network error while verifying credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsSigningInGoogle(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      setError(msg.includes('popup-closed') ? 'Sign-in popup was closed before completing.' : msg);
    } finally {
      setIsSigningInGoogle(false);
    }
  };

  const handleSwitchAccount = async () => {
    await signOut(auth);
  };

  const isAuthorizedAdminEmail =
    Boolean(firebaseUser?.emailVerified) && firebaseUser?.email === 'namastark@gmail.com';

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] flex flex-col justify-between">
      {/* Minimal Header */}
      <div className="border-b border-[#1A1A1A]/10 px-6 py-4 flex items-center justify-between bg-[#F7F6F2]">
        <HexagonLogo height={34} />
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#1A1A1A]/60 font-bold">
          Private Operator Console
        </span>
      </div>

      {/* Centered Gate Panel */}
      <div className="flex-grow flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-[#1A1A1A]/15 p-8 space-y-6">
          {/* Stage 1: Password & Human Verification */}
          {!sessionToken ? (
            statusMode === 'env_required' ? (
              <div className="space-y-5">
                <div className="space-y-2 border-b border-[#1A1A1A]/10 pb-5">
                  <div className="flex items-center gap-2 text-[#A67C52] font-mono text-[11px] uppercase tracking-[0.2em] font-bold">
                    <Lock size={14} />
                    <span>Netlify Configuration Required</span>
                  </div>
                  <h1 className="font-heading font-black text-2xl uppercase tracking-tight text-[#1A1A1A]">
                    Set Helm Admin Password
                  </h1>
                  <p className="text-xs text-[#1A1A1A]/70 leading-relaxed">
                    Your /helm serverless gate is live, but no password secret is configured in Netlify yet.
                  </p>
                </div>

                <div className="bg-[#F7F6F2] border border-[#1A1A1A]/10 p-4 space-y-2 text-xs text-[#1A1A1A]/80 leading-relaxed">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]">
                    Setup Steps in Netlify
                  </p>
                  <ol className="list-decimal list-inside space-y-1.5">
                    <li>Open Netlify Dashboard → Site configuration → Environment variables.</li>
                    <li>
                      Add variable <span className="font-mono font-bold text-[#1A1A1A]">HELM_ADMIN_PASSWORD</span> with your chosen operator password.
                    </li>
                    <li>Trigger a redeploy, then refresh this page to sign in.</li>
                  </ol>
                </div>

                <button
                  type="button"
                  onClick={() => void loadGateState()}
                  className="w-full py-3 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono font-bold uppercase tracking-[0.18em] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <RefreshCw size={14} />
                  <span>Check Configuration Again</span>
                </button>
              </div>
            ) : (
            <>
              <div className="space-y-2 border-b border-[#1A1A1A]/10 pb-5">
                <div className="flex items-center gap-2 text-[#A67C52] font-mono text-[11px] uppercase tracking-[0.2em] font-bold">
                  <Lock size={14} />
                  <span>{statusMode === 'unclaimed' ? 'First-Run Admin Setup' : 'Step 1 of 2 · Access Gate'}</span>
                </div>
                <h1 className="font-heading font-black text-2xl uppercase tracking-tight text-[#1A1A1A]">
                  {statusMode === 'unclaimed' ? 'Set Helm Admin Password' : 'Unlock Growth Hive Helm'}
                </h1>
                <p className="text-xs text-[#1A1A1A]/65 leading-relaxed">
                  {statusMode === 'unclaimed'
                    ? 'No server password environment secret is active yet. Claim a strong operator password and complete human verification to initialize this session.'
                    : 'Enter your studio operator password and complete the human verification check to continue.'}
                </p>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handlePasswordSubmit} className="space-y-5">
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="helm-password"
                      className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/75 mb-1.5"
                    >
                      {statusMode === 'unclaimed' ? 'Create Admin Password (8+ chars)' : 'Operator Password'}
                    </label>
                    <input
                      id="helm-password"
                      type="password"
                      required
                      autoComplete={statusMode === 'unclaimed' ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none"
                    />
                  </div>

                  {statusMode === 'unclaimed' && (
                    <div>
                      <label
                        htmlFor="helm-password-confirm"
                        className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/75 mb-1.5"
                      >
                        Confirm Admin Password
                      </label>
                      <input
                        id="helm-password-confirm"
                        type="password"
                        required
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* Basic Human Verification Box */}
                <div className="bg-[#F7F6F2] border border-[#1A1A1A]/10 p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]">
                      Human Verification
                    </span>
                    <button
                      type="button"
                      onClick={refreshChallenge}
                      className="text-[11px] font-mono text-[#A67C52] hover:text-[#1A1A1A] inline-flex items-center gap-1 font-bold"
                    >
                      <RefreshCw size={12} />
                      <span>New Prompt</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="px-3.5 py-2 bg-white border border-[#1A1A1A]/15 font-mono text-sm font-bold text-[#1A1A1A] tabular-nums select-none whitespace-nowrap shrink-0">
                      {challenge ? `${challenge.prompt} = ?` : 'Loading...'}
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      aria-label="Human verification answer"
                      placeholder="Answer"
                      value={challengeAnswer}
                      onChange={(e) => setChallengeAnswer(e.target.value)}
                      className="flex-1 bg-white border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3 py-2 text-sm font-mono tabular-nums text-[#1A1A1A] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className={sliderVerified ? 'text-emerald-700 font-bold' : 'text-[#1A1A1A]/65'}>
                        {sliderVerified ? 'Human slider confirmed' : 'Slide fully right to confirm human operator'}
                      </span>
                      {sliderVerified && <Check size={14} className="text-emerald-700" />}
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={sliderValue}
                      onChange={(e) => handleSliderChange(Number(e.target.value))}
                      aria-label="Slide to confirm human operator"
                      className="w-full accent-[#A67C52] h-2 bg-white cursor-pointer"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || statusMode === 'loading'}
                  className="w-full py-3 bg-[#1A1A1A] hover:bg-[#A67C52] disabled:opacity-50 text-white text-xs font-mono font-bold uppercase tracking-[0.18em] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>
                    {isSubmitting
                      ? 'Verifying...'
                      : statusMode === 'unclaimed'
                      ? 'Claim Password & Continue'
                      : 'Verify & Continue'}
                  </span>
                  <ArrowRight size={14} />
                </button>
              </form>
            </>
            )
          ) : (
            /* Stage 2: Firebase Admin Account Verification for Cloud CRM */
            <div className="space-y-6">
              <div className="space-y-2 border-b border-[#1A1A1A]/10 pb-5">
                <div className="flex items-center gap-2 text-emerald-700 font-mono text-[11px] uppercase tracking-[0.2em] font-bold">
                  <ShieldCheck size={14} />
                  <span>Step 2 of 2 · Cloud CRM Access</span>
                </div>
                <h1 className="font-heading font-black text-2xl uppercase tracking-tight text-[#1A1A1A]">
                  Connect Studio Account
                </h1>
                <p className="text-xs text-[#1A1A1A]/65 leading-relaxed">
                  Password and human verification passed. Sign in with your authorized Growth Hive Google account to decrypt and sync live CRM submissions and Email Studio settings.
                </p>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {firebaseUser && !isAuthorizedAdminEmail && (
                <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2">
                  <p className="font-bold">Account not authorized for CRM access</p>
                  <p>
                    Signed in as <span className="font-mono">{firebaseUser.email}</span>. Please switch to the authorized studio administrator account.
                  </p>
                  <button
                    type="button"
                    onClick={handleSwitchAccount}
                    className="mt-1 px-3 py-1.5 bg-white border border-amber-300 text-amber-950 font-mono text-[11px] font-bold uppercase hover:bg-amber-100 transition-colors inline-flex items-center gap-1.5"
                  >
                    <LogOut size={12} />
                    <span>Switch Account</span>
                  </button>
                </div>
              )}

              <div className="space-y-3">
                <button
                  type="button"
                  disabled={isSigningInGoogle || authLoading}
                  onClick={handleGoogleSignIn}
                  className="w-full py-3 bg-[#1A1A1A] hover:bg-[#A67C52] disabled:opacity-50 text-white text-xs font-mono font-bold uppercase tracking-[0.18em] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>{isSigningInGoogle ? 'Opening Google Sign-In...' : 'Sign In with Studio Google Account'}</span>
                  <ArrowRight size={14} />
                </button>

                <button
                  type="button"
                  onClick={onLockReset}
                  className="w-full py-2.5 bg-white hover:bg-[#F7F6F2] text-[#1A1A1A]/70 text-xs font-mono uppercase tracking-[0.15em] border border-[#1A1A1A]/15 transition-colors"
                >
                  Lock Gate
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quiet Footer */}
      <div className="border-t border-[#1A1A1A]/10 px-6 py-3 flex items-center justify-between text-[11px] font-mono text-[#1A1A1A]/45">
        <span>Growth Hive Internal Operations</span>
        <span>Restricted Access · Direct URL Only</span>
      </div>
    </div>
  );
};
