import React, { useState } from 'react';
import {
  Lock,
  Unlock,
  KeyRound,
  Eye,
  EyeOff,
  ShieldAlert,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { soundManager } from '../utils/audio';
import {
  SiteLockConfig,
  verifySitePassword,
  unlockSiteSession,
} from '../utils/siteLock';

interface SiteLockScreenProps {
  config: SiteLockConfig;
  onUnlocked: () => void;
  onOpenAdmin?: () => void;
}

export const SiteLockScreen: React.FC<SiteLockScreenProps> = ({
  config,
  onUnlocked,
}) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('ദയവായി പാസ്‌വേഡ് നൽകുക (Please enter the access password)');
      soundManager.playError();
      return;
    }

    if (verifySitePassword(password)) {
      setError(null);
      setIsSuccess(true);
      soundManager.playSuccess();
      setTimeout(() => {
        unlockSiteSession(rememberDevice);
        onUnlocked();
      }, 500);
    } else {
      soundManager.playError();
      setError('തെറ്റായ പാസ്‌വേഡ്! (Incorrect password. Please try again.)');
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 600);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-[#050507] text-white flex items-center justify-center p-4 selection:bg-[#a3e635] selection:text-black overflow-y-auto">
      {/* Background Ambient Glow Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-gradient-to-tr from-lime-500/15 via-emerald-500/10 to-transparent rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-amber-500/10 rounded-full blur-[100px]" />
        <div className="absolute inset-0 bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:24px_24px] opacity-25" />
      </div>

      <div
        className={`relative w-full max-w-md mx-auto transition-transform duration-300 ${
          isShaking ? 'animate-[shake_0.5s_ease-in-out]' : ''
        }`}
      >
        <div className="p-8 sm:p-10 rounded-3xl bg-[#0d0e12]/90 border border-white/10 backdrop-blur-2xl shadow-[0_20px_70px_rgba(0,0,0,0.8)] relative overflow-hidden">
          {/* Subtle Top Glow Line */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#a3e635] to-transparent opacity-80" />

          {/* Lock Icon Emblem */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#a3e635]/20 to-emerald-500/10 border border-[#a3e635]/30 flex items-center justify-center text-[#a3e635] shadow-[0_0_35px_rgba(163,230,53,0.25)]">
                {isSuccess ? (
                  <Unlock className="w-10 h-10 animate-bounce text-[#a3e635]" />
                ) : (
                  <Lock className="w-10 h-10 transition-transform hover:scale-110" />
                )}
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#a3e635] text-slate-950 flex items-center justify-center shadow-md">
                <KeyRound className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>

          {/* Badge & Title */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#a3e635]/10 border border-[#a3e635]/20 text-[#a3e635] text-xs font-mono mb-3">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Private Access Only</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display tracking-tight text-white mb-2">
              Website Protected
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">
              {config.message ||
                "This portfolio is locked with a password by Sinan. Please enter the password to view."}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="site-password-input"
                className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center justify-between"
              >
                <span>Enter Password (പാസ്‌വേഡ് നൽകുക)</span>
                {config.hint && (
                  <span className="text-[10px] text-amber-400 font-mono">
                    Hint: {config.hint}
                  </span>
                )}
              </label>

              <div className="relative">
                <input
                  id="site-password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  autoFocus
                  placeholder="Enter website password..."
                  className="w-full px-4 py-3.5 pr-12 rounded-xl bg-white/[0.04] border border-white/10 focus:border-[#a3e635] focus:bg-white/[0.08] focus:ring-2 focus:ring-[#a3e635]/20 outline-none text-white text-sm placeholder:text-slate-500 font-mono transition-all"
                />
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playPop();
                    setShowPassword(!showPassword);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2 animate-in fade-in duration-200">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Remember device checkbox */}
            <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="w-4 h-4 rounded bg-white/10 border-white/20 text-[#a3e635] focus:ring-0 focus:ring-offset-0 cursor-pointer accent-[#a3e635]"
                />
                <span>Remember this device for 24h</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSuccess}
              className={`w-full py-3.5 px-4 rounded-xl font-display font-bold text-sm tracking-wide transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg active:scale-95 ${
                isSuccess
                  ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/30'
                  : 'bg-gradient-to-r from-[#a3e635] to-[#bef264] hover:from-[#b5f340] hover:to-[#cefa7a] text-slate-950 shadow-[0_4px_25px_rgba(163,230,53,0.35)]'
              }`}
            >
              {isSuccess ? (
                <>
                  <Unlock className="w-4 h-4 animate-spin" />
                  <span>Access Granted! Unlocking...</span>
                </>
              ) : (
                <>
                  <span>Unlock Website (പ്രവേശിക്കുക)</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
