import React, { useState, useEffect } from 'react';
import {
  Keyboard,
  CheckCircle2,
  AlertCircle,
  X,
  RotateCcw,
  Sparkles,
  Command,
  HelpCircle,
} from 'lucide-react';
import { soundManager } from '../../utils/audio';
import {
  AdminShortcutConfig,
  getAdminShortcut,
  saveAdminShortcut,
  resetAdminShortcut,
  formatShortcutString,
  DEFAULT_SHORTCUT,
} from '../../utils/adminShortcut';

interface ChangeShortcutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export const ChangeShortcutModal: React.FC<ChangeShortcutModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [currentConfig, setCurrentConfig] = useState<AdminShortcutConfig>(getAdminShortcut());
  const [ctrlKey, setCtrlKey] = useState<boolean>(true);
  const [metaKey, setMetaKey] = useState<boolean>(true);
  const [altKey, setAltKey] = useState<boolean>(true);
  const [shiftKey, setShiftKey] = useState<boolean>(false);
  const [keyChar, setKeyChar] = useState<string>('w');
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Initialize values when opened
  useEffect(() => {
    if (isOpen) {
      const saved = getAdminShortcut();
      setCurrentConfig(saved);
      setCtrlKey(saved.ctrlKey);
      setMetaKey(saved.metaKey);
      setAltKey(saved.altKey);
      setShiftKey(saved.shiftKey);
      setKeyChar(saved.key);
      setIsRecording(false);
      setErrorMsg('');
      setSaveSuccess(false);
    }
  }, [isOpen]);

  // Key recording listener
  useEffect(() => {
    if (!isRecording) return;

    const handleRecordKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      // Ignore bare modifier key presses alone
      if (['Control', 'Meta', 'Alt', 'Shift', 'OS'].includes(e.key)) {
        setCtrlKey(e.ctrlKey);
        setMetaKey(e.metaKey);
        setAltKey(e.altKey);
        setShiftKey(e.shiftKey);
        return;
      }

      // If user presses Escape, cancel recording
      if (e.key === 'Escape') {
        setIsRecording(false);
        return;
      }

      // Capture modifiers and the trigger key
      const keyStr = e.key.toLowerCase();
      setCtrlKey(e.ctrlKey);
      setMetaKey(e.metaKey);
      setAltKey(e.altKey);
      setShiftKey(e.shiftKey);
      setKeyChar(keyStr);
      setIsRecording(false);
      soundManager.playClick();
    };

    window.addEventListener('keydown', handleRecordKey, { capture: true });
    return () => {
      window.removeEventListener('keydown', handleRecordKey, { capture: true });
    };
  }, [isRecording]);

  if (!isOpen) return null;

  const currentPreview: AdminShortcutConfig = {
    ctrlKey,
    metaKey,
    altKey,
    shiftKey,
    key: keyChar.trim().toLowerCase() || 'w',
    code: `Key${(keyChar.trim() || 'W').toUpperCase()}`,
  };

  const handleSave = () => {
    setErrorMsg('');

    // Safety checks: require at least one modifier key
    const modifierCount = [ctrlKey, metaKey, altKey, shiftKey].filter(Boolean).length;
    if (modifierCount === 0) {
      setErrorMsg('Please select at least one modifier key (Ctrl, Windows, Alt, or Shift) for security.');
      soundManager.playError();
      return;
    }

    if (!keyChar || keyChar.trim().length === 0) {
      setErrorMsg('Please specify a letter or key character.');
      soundManager.playError();
      return;
    }

    try {
      saveAdminShortcut(currentPreview);
      setCurrentConfig(currentPreview);
      setSaveSuccess(true);
      soundManager.playPop();
      onSuccess(`Admin portal trigger changed to: ${formatShortcutString(currentPreview)}`);

      setTimeout(() => {
        onClose();
      }, 1000);
    } catch {
      setErrorMsg('Failed to save shortcut settings.');
    }
  };

  const handleReset = () => {
    const def = resetAdminShortcut();
    setCurrentConfig(def);
    setCtrlKey(def.ctrlKey);
    setMetaKey(def.metaKey);
    setAltKey(def.altKey);
    setShiftKey(def.shiftKey);
    setKeyChar(def.key);
    setErrorMsg('');
    soundManager.playPop();
    onSuccess(`Admin portal shortcut reset to default (${formatShortcutString(def)})`);
  };

  const popularKeys = ['w', 'p', 'a', 'm', 's', 'x', 'o', 'k', '1', '9'];

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl bg-[#0b0f19] border border-amber-500/30 p-6 sm:p-7 shadow-2xl shadow-amber-500/10 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/10">
              <Keyboard className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-display text-white flex items-center gap-2">
                <span>Admin Portal Shortcut</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-mono border border-amber-500/30">
                  Secret Trigger
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                അഡ്മിൻ പോർട്ടൽ തുറക്കാനുള്ള കീബോർഡ് കോമ്പിനേഷൻ മാറ്റുക
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Currently Saved Shortcut Banner */}
        <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-400">Currently Active:</span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {formatShortcutString(currentConfig)
              .split(' + ')
              .map((badge, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-amber-300 font-mono text-xs font-semibold shadow-sm"
                >
                  {badge}
                </span>
              ))}
          </div>
        </div>

        {/* Live Key Recorder Box */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
              <Command className="w-3.5 h-3.5 text-amber-400" />
              <span>Record Key Combination</span>
            </label>
            <span className="text-[11px] text-slate-400">Direct Keyboard Capture</span>
          </div>

          <div
            onClick={() => {
              setIsRecording(true);
              soundManager.playClick();
            }}
            className={`w-full p-4 rounded-2xl border text-center transition-all cursor-pointer select-none flex flex-col items-center justify-center gap-2 ${
              isRecording
                ? 'bg-amber-500/15 border-amber-400 shadow-lg shadow-amber-500/20 ring-2 ring-amber-400/50 animate-pulse'
                : 'bg-white/[0.02] border-white/10 hover:border-amber-500/40 hover:bg-white/[0.04]'
            }`}
          >
            {isRecording ? (
              <>
                <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                  <span>Recording active! Press your shortcut now (e.g. Ctrl + Win + Alt + W)...</span>
                </div>
                <span className="text-[11px] text-slate-400">
                  Press desired combination on your keyboard (Press Esc to cancel)
                </span>
              </>
            ) : (
              <>
                <div className="flex items-center gap-1.5 flex-wrap justify-center py-1">
                  {formatShortcutString(currentPreview)
                    .split(' + ')
                    .map((b, i) => (
                      <span
                        key={i}
                        className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold shadow-sm"
                      >
                        {b}
                      </span>
                    ))}
                </div>
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <span>Click here to record a new key combination</span>
                  <Sparkles className="w-3 h-3 text-amber-400 inline" />
                </span>
              </>
            )}
          </div>
        </div>

        {/* Manual Configuration (Checkboxes & Key picker) */}
        <div className="space-y-3 pt-1 border-t border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200">
              Manual Keys & Modifiers (ഓപ്ഷനുകൾ)
            </span>
            <span className="text-[10px] text-slate-400">Select combinations</span>
          </div>

          {/* Modifiers Toggles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              {
                id: 'ctrl',
                label: 'Ctrl',
                checked: ctrlKey,
                toggle: () => setCtrlKey(!ctrlKey),
              },
              {
                id: 'meta',
                label: 'Win (⊞ / Meta)',
                checked: metaKey,
                toggle: () => setMetaKey(!metaKey),
              },
              {
                id: 'alt',
                label: 'Alt',
                checked: altKey,
                toggle: () => setAltKey(!altKey),
              },
              {
                id: 'shift',
                label: 'Shift',
                checked: shiftKey,
                toggle: () => setShiftKey(!shiftKey),
              },
            ].map((mod) => (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  soundManager.playPop();
                  mod.toggle();
                }}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-mono font-medium transition-all cursor-pointer ${
                  mod.checked
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-sm shadow-amber-500/10'
                    : 'bg-white/[0.02] border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
                }`}
              >
                <div
                  className={`w-3.5 h-3.5 rounded flex items-center justify-center border text-[9px] ${
                    mod.checked
                      ? 'bg-amber-400 border-amber-300 text-slate-950 font-bold'
                      : 'border-white/20'
                  }`}
                >
                  {mod.checked ? '✓' : ''}
                </div>
                <span>{mod.label}</span>
              </button>
            ))}
          </div>

          {/* Trigger Letter Input & Quick Select */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-300">
                Trigger Key / Letter:
              </label>
              <div className="flex items-center gap-1">
                {popularKeys.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      soundManager.playPop();
                      setKeyChar(k);
                    }}
                    className={`w-6 h-6 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer ${
                      keyChar.toLowerCase() === k
                        ? 'bg-amber-400 text-slate-950 shadow-sm'
                        : 'bg-white/5 hover:bg-white/10 text-slate-400'
                    }`}
                  >
                    {k.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                maxLength={4}
                value={keyChar.toUpperCase()}
                onChange={(e) => {
                  const val = e.target.value.toLowerCase().slice(-1);
                  setKeyChar(val);
                }}
                placeholder="W"
                className="w-20 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/15 focus:border-amber-400 focus:outline-none text-white text-center font-mono font-bold text-sm tracking-wider"
              />
              <span className="text-[11px] text-slate-400">
                You can choose any letter (e.g. W, P, M, X) or digit.
              </span>
            </div>
          </div>
        </div>

        {/* Warning / Hint */}
        <div className="p-3 rounded-2xl bg-amber-500/[0.06] border border-amber-500/20 flex items-start gap-2.5 text-xs text-amber-300/90">
          <HelpCircle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-amber-200">Note:</strong> Keeping <strong>Ctrl + Win + Alt</strong> with your letter is recommended so that everyday typing or system keys won't interfere.
          </p>
        </div>

        {/* Feedback message */}
        {errorMsg && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {saveSuccess && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Shortcut successfully updated! Saving changes...</span>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={handleReset}
            className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            title="Reset to default Ctrl + Win + Alt + W"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Default (Ctrl+Win+Alt+W)</span>
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 text-xs font-bold font-display shadow-lg shadow-amber-500/20 transition-all cursor-pointer flex items-center gap-2 active:scale-95"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Save Shortcut (സേവ് ചെയ്യുക)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
