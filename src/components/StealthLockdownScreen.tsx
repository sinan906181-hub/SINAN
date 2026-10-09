import React, { useState } from 'react';
import {
  ShieldAlert,
  Lock,
  KeyRound,
  ArrowRight,
  Eye,
  Sparkles,
  Mail,
  MessageCircle,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { AppVisibilityConfig } from '../utils/useAppVisibility';
import { soundManager } from '../utils/audio';
import { PERSONAL_INFO } from '../data/portfolioData';

interface StealthLockdownScreenProps {
  config: AppVisibilityConfig;
  onUnlockPasscode: (code: string) => boolean;
  onOpenAdmin: () => void;
}

export const StealthLockdownScreen: React.FC<StealthLockdownScreenProps> = ({
  config,
  onUnlockPasscode,
  onOpenAdmin,
}) => {
  const [passcode, setPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);
  const [showPasscodeInput, setShowPasscodeInput] = useState(false);

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) return;

    const success = onUnlockPasscode(passcode);
    if (success) {
      soundManager.playSuccess();
      setPasscodeError(false);
    } else {
      soundManager.playError();
      setPasscodeError(true);
      setTimeout(() => setPasscodeError(false), 2500);
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white flex flex-col justify-between relative overflow-hidden select-none font-sans">
      {/* Background ambient neon meshes */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gradient-to-tr from-[#a3e635]/10 via-amber-500/5 to-rose-500/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-[#a3e635]/5 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Top Header */}
      <header className="w-full px-6 py-8 flex items-center justify-between max-w-6xl mx-auto z-10">
        <div
          onClick={() => {
            const now = Date.now();
            const last = (window as any).__lastAdminClick || 0;
            const count = ((window as any).__adminClicks || 0) + 1;
            (window as any).__lastAdminClick = now;
            if (now - last < 800) {
              (window as any).__adminClicks = count;
              if (count >= 3) {
                (window as any).__adminClicks = 0;
                onOpenAdmin();
              }
            } else {
              (window as any).__adminClicks = 1;
            }
          }}
          className="flex items-center gap-3 cursor-default"
        >
          <div className="w-9 h-9 rounded-2xl bg-black/60 border border-white/15 flex items-center justify-center font-display font-black text-xs text-[#a3e635] shadow-lg">
            SK
          </div>
          <div>
            <span className="font-display font-bold text-sm text-white tracking-wider block">
              HAFIZ MUHAMMED SINAN K
            </span>
            <span className="font-mono-code text-[10px] text-white/40 tracking-widest uppercase">
              CREATIVE LABS // PRIVATE
            </span>
          </div>
        </div>
      </header>

      {/* Center Shield & Content */}
      <main className="max-w-2xl mx-auto px-6 py-12 text-center flex flex-col items-center z-10 my-auto">
        {/* Glowing Shield Emblem */}
        <div className="relative mb-8 group">
          <div className="absolute -inset-4 bg-gradient-to-r from-[#a3e635]/30 to-amber-500/30 rounded-3xl blur-2xl opacity-60 group-hover:opacity-90 transition-opacity duration-700 animate-pulse" />
          <div className="relative w-24 h-24 rounded-3xl bg-[#0b0e14] border border-[#a3e635]/40 flex items-center justify-center shadow-2xl">
            <Lock className="w-10 h-10 text-[#a3e635] animate-bounce" />
          </div>
          <span className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[9px] font-mono-code font-bold uppercase tracking-wider">
            Stealth Active
          </span>
        </div>

        {/* Status Pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-xs font-mono-code text-[#a3e635] tracking-widest uppercase mb-4">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>ആപ്പ് പ്രൈവറ്റ് മോഡിൽ // ACCESS RESTRICTED</span>
        </div>

        {/* Main Headline */}
        <h1 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-white leading-tight mb-4">
          {config.headline || 'System In Stealth Mode'}
        </h1>

        {/* Subtitle / Explanation */}
        <p className="text-sm sm:text-base text-slate-300/80 leading-relaxed max-w-lg mb-8">
          {config.message ||
            'The portfolio is temporarily hidden from the public by the administrator. Scheduled updates and private curation are currently active.'}
        </p>

        {/* Passcode Unlock Form or Toggle */}
        <div className="w-full max-w-md bg-white/[0.02] border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl space-y-4">
          {!showPasscodeInput ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  soundManager.playPop();
                  setShowPasscodeInput(true);
                }}
                className="w-full py-3 px-5 rounded-2xl bg-[#a3e635] hover:bg-[#bef264] text-slate-950 font-display font-bold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#a3e635]/20 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>Enter Passcode to View</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handlePasscodeSubmit} className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono-code flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[#a3e635]" />
                  Passcode Access (പാസ്‌കോഡ്)
                </span>
                <button
                  type="button"
                  onClick={() => setShowPasscodeInput(false)}
                  className="hover:text-white transition-colors"
                >
                  Cancel
                </button>
              </div>

              <div className="relative">
                <input
                  type="password"
                  autoFocus
                  placeholder="Enter private access code..."
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    if (passcodeError) setPasscodeError(false);
                  }}
                  className={`w-full px-4 py-3 rounded-xl bg-black/60 border text-sm text-white placeholder:text-slate-500 focus:outline-none transition-colors ${
                    passcodeError
                      ? 'border-rose-500 text-rose-300'
                      : 'border-white/15 focus:border-[#a3e635]'
                  }`}
                />
                <button
                  type="submit"
                  className="absolute right-2 top-2 bottom-2 px-3 rounded-lg bg-[#a3e635] hover:bg-[#bef264] text-slate-950 font-bold text-xs flex items-center gap-1 transition-all cursor-pointer"
                >
                  <span>Unlock</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {passcodeError && (
                <div className="flex items-center justify-center gap-1.5 text-xs text-rose-400 font-mono-code animate-shake">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Invalid passcode. Please try again or use Admin Login.</span>
                </div>
              )}
            </form>
          )}

          {/* Quick Contact Options for visitors who want to reach out */}
          <div className="pt-3 border-t border-white/5 flex items-center justify-center gap-4 text-xs text-slate-400">
            <a
              href={`mailto:${PERSONAL_INFO.email}`}
              className="flex items-center gap-1.5 hover:text-[#a3e635] transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Contact via Email</span>
            </a>
            <span className="text-white/20">•</span>
            <a
              href={PERSONAL_INFO.socialLinks.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 hover:text-[#a3e635] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </main>

      {/* Bottom Footer Note */}
      <footer className="w-full px-6 py-6 border-t border-white/5 max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 z-10">
        <div>
          © {new Date().getFullYear()} Hafiz Muhammed Sinan K. All rights reserved.
        </div>
        <div className="flex items-center gap-2 font-mono-code text-[11px] text-slate-400">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          <span>Stealth Privacy Protocol Active</span>
        </div>
      </footer>
    </div>
  );
};
