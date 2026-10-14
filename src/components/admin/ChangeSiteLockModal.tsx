import React, { useState, useEffect } from 'react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  KeyRound,
  Eye,
  EyeOff,
  X,
  CheckCircle2,
  Sparkles,
  Copy,
  Check,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { soundManager } from '../../utils/audio';
import {
  SiteLockConfig,
  getSiteLockConfig,
  saveSiteLockConfig,
  unlockSiteSession,
  relockSiteSession,
} from '../../utils/siteLock';

interface ChangeSiteLockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPreviewLockScreen?: () => void;
}

export const ChangeSiteLockModal: React.FC<ChangeSiteLockModalProps> = ({
  isOpen,
  onClose,
  onPreviewLockScreen,
}) => {
  const [config, setConfig] = useState<SiteLockConfig>(getSiteLockConfig);
  const [password, setPassword] = useState(config.password);
  const [enabled, setEnabled] = useState(config.enabled);
  const [message, setMessage] = useState(config.message);
  const [hint, setHint] = useState(config.hint || '');
  const [showPassword, setShowPassword] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const current = getSiteLockConfig();
      setConfig(current);
      setPassword(current.password);
      setEnabled(current.enabled);
      setMessage(current.message);
      setHint(current.hint || '');
      setSavedSuccess(false);
      setValidationError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (enabled && !password.trim()) {
      soundManager.playError();
      setValidationError('Website password cannot be empty when protection is enabled.');
      return;
    }

    const updated = saveSiteLockConfig({
      enabled,
      password: password.trim(),
      message: message.trim() || 'This portfolio is protected. Enter the access password to view.',
      hint: hint.trim(),
    });

    setConfig(updated);
    setValidationError(null);
    setSavedSuccess(true);
    soundManager.playSuccess();

    setTimeout(() => {
      setSavedSuccess(false);
    }, 2500);
  };

  const handleCopyPassword = () => {
    soundManager.playClick();
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleLockStatus = () => {
    soundManager.playPop();
    const newStatus = !enabled;
    setEnabled(newStatus);
    saveSiteLockConfig({ enabled: newStatus });
    if (!newStatus) {
      // If disabled, unlock session too
      unlockSiteSession(true);
    } else {
      // If enabled, relock session so it takes immediate effect
      relockSiteSession();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Glow */}
        <div
          className={`h-1.5 w-full bg-gradient-to-r transition-colors ${
            enabled
              ? 'from-rose-500 via-amber-500 to-rose-400'
              : 'from-emerald-500 via-lime-400 to-teal-400'
          }`}
        />

        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center border shadow-inner ${
                enabled
                  ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                  : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
              }`}
            >
              {enabled ? (
                <ShieldAlert className="w-5 h-5" />
              ) : (
                <ShieldCheck className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white font-display">
                  Website Password Protection (വെബ്‌സൈറ്റ് ലോക്ക്)
                </h3>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold border ${
                    enabled
                      ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  }`}
                >
                  {enabled ? '🔒 LOCKED' : '🌐 PUBLIC'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Protect your portfolio so only visitors with the password can enter.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundManager.playPop();
              onClose();
            }}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Quick Toggle Banner */}
          <div
            className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
              enabled
                ? 'bg-rose-950/20 border-rose-500/30'
                : 'bg-emerald-950/20 border-emerald-500/30'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  enabled
                    ? 'bg-rose-500/20 text-rose-300'
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {enabled ? (
                  <Lock className="w-4 h-4" />
                ) : (
                  <Unlock className="w-4 h-4" />
                )}
              </div>
              <div>
                <span className="text-sm font-bold text-white block">
                  {enabled
                    ? 'Website is currently Locked with Password'
                    : 'Website is currently Public'}
                </span>
                <span className="text-xs text-slate-400 block">
                  {enabled
                    ? 'All visitors must enter password before seeing the portfolio.'
                    : 'Anyone can view the website without a password.'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleLockStatus}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 shadow-md ${
                enabled
                  ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/20'
                  : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 shadow-emerald-500/20'
              }`}
            >
              {enabled ? 'Disable Lock (ഓഫ് ചെയ്യുക)' : 'Enable Lock (ഓൺ ചെയ്യുക)'}
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            {/* Password Configuration */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                  <span>Website Access Password (സൈറ്റ് പാസ്‌വേഡ്)</span>
                </label>
                <button
                  type="button"
                  onClick={handleCopyPassword}
                  className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Enter website access password..."
                  className="w-full px-4 py-3 pr-12 rounded-xl bg-slate-950/70 border border-slate-700 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 text-white font-mono text-sm outline-none transition-all placeholder:text-slate-600"
                />
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playPop();
                    setShowPassword(!showPassword);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">
                Share this password only with people you want to allow to view the site.
              </p>
            </div>

            {/* Custom Visitor Message */}
            <div>
              <label className="block text-xs font-bold text-slate-200 mb-2">
                Lock Screen Message (സന്ദർശകർക്ക് കാണിക്കേണ്ട സന്ദേശം)
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={2}
                placeholder="e.g., This website is currently locked by Sinan. Please enter password to view."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 text-white text-xs outline-none transition-all placeholder:text-slate-600 resize-none"
              />
            </div>

            {/* Password Hint (Optional) */}
            <div>
              <label className="block text-xs font-bold text-slate-200 mb-2">
                Password Hint (ഓപ്ഷണൽ സൂചന)
              </label>
              <input
                type="text"
                value={hint}
                onChange={(e) => setHint(e.target.value)}
                placeholder="e.g. Sinan's favorite phrase or secret code"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 text-white text-xs outline-none transition-all placeholder:text-slate-600"
              />
            </div>

            {/* Validation Error */}
            {validationError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Success Notification */}
            {savedSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2 animate-in fade-in duration-200">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Website password protection updated successfully! (സേവ് ചെയ്തു)
                </span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-2 gap-3 flex-wrap">
              {onPreviewLockScreen && (
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playPop();
                    onPreviewLockScreen();
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Preview Lock Screen</span>
                </button>
              )}

              <div className="flex items-center gap-3 ml-auto">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playPop();
                    onClose();
                  }}
                  className="px-4 py-2.5 rounded-xl text-slate-400 hover:text-white text-xs font-semibold hover:bg-slate-800 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 text-xs font-bold font-display shadow-lg shadow-amber-500/20 transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Save Settings (സേവ് ചെയ്യുക)</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
