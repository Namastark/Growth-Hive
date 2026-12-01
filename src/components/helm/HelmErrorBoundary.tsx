import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface HelmErrorBoundaryProps {
  children: React.ReactNode;
}

interface HelmErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class HelmErrorBoundary extends React.Component<
  HelmErrorBoundaryProps,
  HelmErrorBoundaryState
> {
  declare props: HelmErrorBoundaryProps;
  declare setState: (state: Partial<HelmErrorBoundaryState>) => void;
  state: HelmErrorBoundaryState = { hasError: false, errorMessage: '' };

  constructor(props: HelmErrorBoundaryProps) {
    super(props);
  }

  static getDerivedStateFromError(error: Error): HelmErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred in the operator portal.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Helm ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#1A1A1A]/15 p-8 space-y-5">
            <div className="flex items-center gap-3 text-red-700">
              <AlertCircle size={22} className="shrink-0" />
              <h2 className="font-heading font-black text-lg uppercase tracking-tight">
                Helm Workspace Notice
              </h2>
            </div>
            <p className="text-sm text-[#1A1A1A]/75 leading-relaxed">
              The operator portal encountered a data or permission error. Verify you are signed in with your authorized Growth Hive studio account and reload.
            </p>
            <div className="p-3 bg-[#F7F6F2] border border-[#1A1A1A]/10 text-xs font-mono text-[#1A1A1A]/70 break-words max-h-32 overflow-y-auto">
              {this.state.errorMessage}
            </div>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
              }}
              className="px-5 py-2.5 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono font-bold uppercase tracking-[0.15em] transition-colors inline-flex items-center gap-2"
            >
              <RefreshCw size={14} />
              <span>Retry Workspace</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
