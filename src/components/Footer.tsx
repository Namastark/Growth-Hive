import React from 'react';
import { HexagonLogo } from './HexagonLogo';
import { ViewMode, NavigationOptions } from '../types';
import { ArrowUpRight, ShieldCheck, MapPin, Mail, Lock } from 'lucide-react';

interface FooterProps {
  onNavigate: (view: ViewMode, options?: NavigationOptions) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#1A1A1A] border-t border-[#1A1A1A] text-white/70 pt-16 pb-0 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 pb-10">
        {/* Top Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-12 border-b border-white/10">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="inline-block py-1">
              <HexagonLogo height={44} variant="light" />
            </div>
            <p className="text-xs text-white/60 max-w-sm leading-relaxed">
              Growth Hive is a South African sweat equity studio. We invest business development systems, marketing infrastructure, and operational support into ambitious SME operators. We do not invest cash; we invest execution.
            </p>
            <div className="flex items-center gap-2 text-xs font-mono text-[#A67C52]">
              <ShieldCheck size={14} />
              <span>Strict Qualification Protocol & Confidentiality</span>
            </div>
          </div>

          {/* Nav Col */}
          <div className="space-y-3">
            <h4 className="font-mono text-xs text-white uppercase tracking-[0.2em] font-bold">
              Studio Operations
            </h4>
            <ul className="space-y-2 text-xs font-mono">
              <li>
                <button onClick={() => onNavigate('home')} className="hover:text-white transition-colors">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('studio')} className="hover:text-white transition-colors">
                  The Studio Model
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-white transition-colors">
                  3 Pillar Systems
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('journal')} className="hover:text-white transition-colors">
                  Operational Playbooks
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('apply')} className="text-[#A67C52] hover:underline font-bold">
                  Submit Application →
                </button>
              </li>
            </ul>
          </div>

          {/* Pillars Col */}
          <div className="space-y-3">
            <h4 className="font-mono text-xs text-white uppercase tracking-[0.2em] font-bold">
              Execution Capabilities
            </h4>
            <ul className="space-y-2 text-xs text-white/70">
              <li>Business Development Systems</li>
              <li>High-Ticket B2B Acquisition</li>
              <li>Marketing Infrastructure & Web Apps</li>
              <li>Google Intent & Local Search</li>
              <li>Operational SOP Digitization</li>
              <li>Job Dispatch & Margin Controls</li>
            </ul>
          </div>

          {/* Regions & Contact */}
          <div className="space-y-3">
            <h4 className="font-mono text-xs text-white uppercase tracking-[0.2em] font-bold">
              South Africa Hubs
            </h4>
            <div className="space-y-2 text-xs text-white/60">
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-[#A67C52] shrink-0 mt-0.5" />
                <span>Gauteng (Johannesburg & Pretoria)</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-[#A67C52] shrink-0 mt-0.5" />
                <span>Western Cape (Cape Town & Winelands)</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-[#A67C52] shrink-0 mt-0.5" />
                <span>KwaZulu-Natal (Durban & Pinetown)</span>
              </div>
              <div className="flex items-start gap-2 pt-2">
                <Mail size={14} className="text-[#A67C52] shrink-0 mt-0.5" />
                <span className="font-mono text-white/80">applications@growthhive.co.za</span>
              </div>
            </div>
          </div>
        </div>

        {/* SEO Natural Focus Tag Cloud */}
        <div className="py-4 border-b border-white/10">
          <h5 className="font-mono text-[10px] text-white/40 uppercase tracking-[0.2em] mb-2 font-bold">
            South African SME Growth Expertise
          </h5>
          <p className="text-[11px] text-white/50 leading-relaxed font-sans">
            Specialized in Business Development, Small Business Consulting, Marketing Strategy, Operational Support, Website Development, Lead Generation, Business Systems, Growth Strategy, and Business Process Improvement for South African SMEs. Operating across Johannesburg, Cape Town, Durban, and nationwide owner-operated businesses.
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-white/40">
          <div>
            © {new Date().getFullYear()} Growth Hive Studio (Pty) Ltd. All Rights Reserved.
          </div>
          <div className="flex items-center gap-6">
            <span className="hover:text-white transition-colors cursor-pointer">Terms of Commercial Engagement</span>
            <span className="hover:text-white transition-colors cursor-pointer">POPIA Data Protection Notice</span>
            <button
              onClick={() => onNavigate('apply')}
              className="text-[#A67C52] hover:text-white transition-colors flex items-center gap-1 font-bold"
            >
              Partner Application <ArrowUpRight size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom-left screen & footer attribution */}
      <div className="w-full px-3 pb-1.5 pt-1 text-left">
        <a
          href="https://gowebrocket.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] font-mono text-white/40 hover:text-[#A67C52] transition-colors inline-block"
        >
          Launched By Web Rocket 🪐
        </a>
      </div>
    </footer>
  );
};
