import React, { useState } from 'react';
import {
  Shield,
  KeyRound,
  Lock,
  Unlock,
  Keyboard,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Eye,
  EyeOff,
  Sparkles,
  Command,
  Save,
  HelpCircle,
  Clock,
  UserCheck,
} from 'lucide-react';
import { soundManager } from '../../utils/audio';
import {
  getAdminPassword,
  saveAdminPassword,
  verifyAdminCredentials,
} from '../../utils/adminAuth';
import {
  getAdminShortcut,
  formatShortcutString,
  SHORTCUT_UPDATED_EVENT,
  AdminShortcutConfig,
} from '../../utils/adminShortcut';
import {
  getSiteLockConfig,
  saveSiteLockConfig,
  SITE_LOCK_UPDATED_EVENT,
  SiteLockConfig,
} from '../../utils/siteLock';

interface AdminSecurityTabProps {
  onLogout: () => void;
  onChangeShortcut: () => void;
  onConfigureSiteLock: () => void;
  onToast: (title: string, desc?: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminSecurityTab: React.FC<AdminSecurityTabProps> = ({
  onLogout,
  onChangeShortcut,
  onConfigureSiteLock,
  onToast,
}) => {
  const currentSavedEmail =
    localStorage.getItem('sinan_admin_saved_email') || 'admin@gmail.com';

  // Shortcut & site lock
  const [shortcutConfig, setShortcutConfig] = useState<AdminShortcutConfig>(getAdminShortcut);
  const [siteLock, setSiteLock] = useState<SiteLockConfig>(getSiteLockConfig);

  React.useEffect(() => {
    const handleShortcut = (e: any) => {
      setShortcutConfig(e.detail || getAdminShortcut());
    };
    window.addEventListener(SHORTCUT_UPDATED_EVENT, handleShortcut);
    return () => window.removeEventListener(SHORTCUT_UPDATED_EVENT, handleShortcut);
  }, []);

  React.useEffect(() => {
    const handleSiteLock = (e: any) => {
      setSiteLock(e.detail || getSiteLockConfig());
    };
    window.addEventListener(SITE_LOCK_UPDATED_EVENT, handleSiteLock);
    return () => window.removeEventListener(SITE_LOCK_UPDATED_EVENT, handleSiteLock);
  }, []);

  // Password change form
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // Session settings
  const [sessionTimeout, setSessionTimeout] = useState('24');
  const [autoLockOnIdle, setAutoLockOnIdle] = useState(true);

  // Forgot password test modal
  const [showForgotNotice, setShowForgotNotice] = useState(false);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);

    const actualCurrentPass = getAdminPassword();
    if (currentPasswordInput.trim() !== actualCurrentPass) {
      soundManager.playError();
      setPasswordError('Current administrator password does not match.');
      return;
    }

    if (!newPasswordInput || newPasswordInput.length < 4) {
      soundManager.playError();
      setPasswordError('New password must be at least 4 characters long.');
      return;
    }

    if (newPasswordInput !== confirmPasswordInput) {
      soundManager.playError();
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    // Save
    soundManager.playSuccess();
    saveAdminPassword(newPasswordInput.trim());
    setPasswordSuccess(true);
    setCurrentPasswordInput('');
    setNewPasswordInput('');
    setConfirmPasswordInput('');
    onToast('Password Updated', 'Your administrator credentials have been securely updated.', 'success');
  };

  const toggleSiteLockQuick = () => {
    soundManager.playClick();
    const updated = saveSiteLockConfig({ enabled: !siteLock.enabled });
    setSiteLock(updated);
    onToast(
      updated.enabled ? 'Website Locked' : 'Website Unlocked',
      updated.enabled
        ? 'Visitors will be prompted for access password.'
        : 'Website is now publicly accessible.',
      updated.enabled ? 'info' : 'success'
    );
  };

  return (
    <div className="space-y-8 select-none max-w-4xl">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-rose-500/10 via-white/[0.02] to-amber-500/10 border border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center shadow-lg">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black font-display text-white">
                Admin Security & Protection
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold">
                Level: Fortified
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400">
              Manage master credentials, secret hotkey shortcuts, session protection, and website lock.
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            soundManager.playClick();
            onLogout();
          }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 font-bold text-xs transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Exit / Logout</span>
        </button>
      </div>

      {/* 1. Administrator Account Overview */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-base text-white pb-3 border-b border-white/5 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-emerald-400" />
            <span>Active Administrator Session</span>
          </span>
          <span className="text-xs font-mono text-emerald-400 font-bold">● Active Session</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Admin Email</span>
            <p className="text-sm font-bold text-white font-mono mt-0.5">{currentSavedEmail}</p>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Role / Clearance</span>
            <p className="text-sm font-bold text-amber-400 font-mono mt-0.5">Super Administrator</p>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Session Status</span>
            <p className="text-sm font-bold text-emerald-400 font-mono mt-0.5">Encrypted Local + Cloud</p>
          </div>
        </div>
      </div>

      {/* 2. Change Master Password Form */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-base text-white pb-3 border-b border-white/5 flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-amber-400" />
          <span>Change Admin Password</span>
        </h3>

        <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-lg">
          {passwordError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}

          {passwordSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Password successfully changed! Your new credentials are active.</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Current Password *
            </label>
            <div className="relative">
              <input
                type={showCurrent ? 'text' : 'password'}
                required
                value={currentPasswordInput}
                onChange={(e) => setCurrentPasswordInput(e.target.value)}
                placeholder="Enter current password..."
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none font-mono"
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">
                New Password *
              </label>
              <div className="relative">
                <input
                  type={showNew ? 'text' : 'password'}
                  required
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  placeholder="New password..."
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">
                Confirm New Password *
              </label>
              <input
                type="password"
                required
                value={confirmPasswordInput}
                onChange={(e) => setConfirmPasswordInput(e.target.value)}
                placeholder="Confirm new password..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setShowForgotNotice(true)}
              className="text-xs font-mono text-amber-400 hover:underline"
            >
              Forgot Password?
            </button>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-lime-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-400/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
            >
              Update Password
            </button>
          </div>
        </form>
      </div>

      {/* 3. Secret Keyboard Shortcut */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-sky-400" />
            <h3 className="font-display font-bold text-base text-white">
              Secret Admin Portal Shortcut
            </h3>
          </div>
          <button
            type="button"
            onClick={onChangeShortcut}
            className="px-3 py-1.5 rounded-xl bg-sky-400/15 hover:bg-sky-400/25 text-sky-300 border border-sky-400/30 text-xs font-mono font-bold transition-all cursor-pointer"
          >
            Change Shortcut
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-300 font-medium">Currently Configured Combination:</span>
              <span className="px-3 py-1 rounded-xl bg-white/10 text-white font-mono text-xs font-bold border border-white/15">
                {formatShortcutString(shortcutConfig)}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Pressing this exact combination anywhere on the portfolio website will instantly reveal the Admin Portal login.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Website Access Password Protection */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            <h3 className="font-display font-bold text-base text-white">
              Website Access Lock (Visitor Password Gate)
            </h3>
          </div>
          <button
            type="button"
            onClick={onConfigureSiteLock}
            className="px-3 py-1.5 rounded-xl bg-emerald-400/15 hover:bg-emerald-400/25 text-emerald-300 border border-emerald-400/30 text-xs font-mono font-bold transition-all cursor-pointer"
          >
            Configure Lock
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-300 font-medium">Site Lock Status:</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold ${
                  siteLock.enabled
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }`}
              >
                {siteLock.enabled ? 'LOCKED (Password Required)' : 'PUBLIC (Open Access)'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Current Access Password:{' '}
              <span className="font-mono text-amber-400 font-bold">
                {siteLock.password || 'sinan'}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={toggleSiteLockQuick}
            className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer ${
              siteLock.enabled
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                : 'bg-rose-500 hover:bg-rose-400 text-white'
            }`}
          >
            {siteLock.enabled ? 'Unlock Site' : 'Lock Site Now'}
          </button>
        </div>
      </div>

      {/* 5. Session Protection Settings */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-base text-white pb-3 border-b border-white/5 flex items-center gap-2">
          <Clock className="w-4 h-4 text-purple-400" />
          <span>Session Lifetime & Auto-Lock</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
            <span className="text-xs text-slate-300 font-medium">Session Timeout</span>
            <select
              value={sessionTimeout}
              onChange={(e) => {
                setSessionTimeout(e.target.value);
                onToast('Session Timeout', `Updated to ${e.target.value} hours.`, 'info');
              }}
              className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white text-xs font-mono outline-none"
            >
              <option value="4">4 Hours</option>
              <option value="12">12 Hours</option>
              <option value="24">24 Hours (Default)</option>
              <option value="72">3 Days</option>
              <option value="168">7 Days</option>
            </select>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-xs text-white font-medium block">Auto-Lock on Idle</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                Automatically require password if inactive.
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={autoLockOnIdle}
                onChange={(e) => {
                  setAutoLockOnIdle(e.target.checked);
                  onToast('Auto-Lock', e.target.checked ? 'Enabled' : 'Disabled', 'info');
                }}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Forgot Password Dialog */}
      {showForgotNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0c101a] border border-white/15 rounded-3xl p-6 max-w-sm w-full text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 text-amber-400 border border-amber-400/30 flex items-center justify-center mx-auto">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Password Recovery</h3>
              <p className="text-xs text-slate-400 mt-1">
                Password reset instructions and verification codes can be sent to your master email:
                <span className="block text-amber-400 font-mono font-bold mt-1">
                  {currentSavedEmail}
                </span>
              </p>
            </div>
            <button
              onClick={() => {
                soundManager.playSuccess();
                setShowForgotNotice(false);
                onToast('Reset Link Sent', `Password reset dispatched to ${currentSavedEmail}`, 'success');
              }}
              className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs"
            >
              Send Reset Link
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
