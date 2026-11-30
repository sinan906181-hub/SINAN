import React, { useState } from 'react';
import {
  Palette,
  Sun,
  Moon,
  Monitor,
  Sparkles,
  MousePointer,
  Check,
  Save,
  RotateCcw,
  Sliders,
  Type,
  Gauge,
} from 'lucide-react';
import { AdminAppearanceSettings } from '../../types/admin';
import {
  getAppearanceSettings,
  saveAppearanceSettings,
  DEFAULT_APPEARANCE,
} from '../../utils/portfolioManager';
import { soundManager } from '../../utils/audio';
import { useTheme } from '../../context/ThemeContext';

interface AdminAppearanceTabProps {
  onToast: (title: string, desc?: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminAppearanceTab: React.FC<AdminAppearanceTabProps> = ({ onToast }) => {
  const { theme, setTheme } = useTheme();
  const [appearance, setAppearance] = useState<AdminAppearanceSettings>(getAppearanceSettings);

  const presetColors = [
    { name: 'Neon Lime', hex: '#a3e635' },
    { name: 'Cyber Cyan', hex: '#06b6d4' },
    { name: 'Emerald Pure', hex: '#10b981' },
    { name: 'Electric Violet', hex: '#8b5cf6' },
    { name: 'Amber Gold', hex: '#f59e0b' },
    { name: 'Rose Red', hex: '#f43f5e' },
  ];

  const backgroundStyles = [
    {
      id: 'void',
      title: 'Deep Void',
      desc: 'Pure deep dark palette with minimal subtle ambient blur lighting',
    },
    {
      id: 'mesh',
      title: 'Cyberpunk Mesh',
      desc: 'Dynamic blurred gradient lights shifting in the upper and lower corners',
    },
    {
      id: 'grid',
      title: 'Subtle Grid',
      desc: 'Precision architectural grid lines inspired by technical CAD blueprints',
    },
    {
      id: 'stars',
      title: 'Starfield Space',
      desc: 'Subtle celestial particles and atmospheric night-sky depth',
    },
  ];

  const typographyPresets = [
    {
      id: 'modern',
      title: 'Modern Tech',
      desc: 'Plus Jakarta Sans + Outfit Display + JetBrains Mono',
    },
    {
      id: 'high-fashion',
      title: 'Editorial Precision',
      desc: 'High contrast display headers + refined tracking',
    },
    {
      id: 'mono',
      title: 'Cyberpunk Monospace',
      desc: 'Industrial mono accent labels + bold geometric titles',
    },
  ];

  const handleSelectColor = (name: string, hex: string) => {
    soundManager.playPop();
    const updated: AdminAppearanceSettings = {
      ...appearance,
      accentColor: hex,
      accentName: name,
    };
    setAppearance(updated);
    saveAppearanceSettings(updated);
  };

  const handleCustomColor = (hex: string) => {
    const updated: AdminAppearanceSettings = {
      ...appearance,
      accentColor: hex,
      accentName: 'Custom HEX',
    };
    setAppearance(updated);
    saveAppearanceSettings(updated);
  };

  const handleBackgroundChange = (styleId: 'mesh' | 'void' | 'grid' | 'stars') => {
    soundManager.playPop();
    const updated: AdminAppearanceSettings = {
      ...appearance,
      backgroundStyle: styleId,
    };
    setAppearance(updated);
    saveAppearanceSettings(updated);
  };

  const handleTypographyChange = (typeId: 'modern' | 'high-fashion' | 'mono') => {
    soundManager.playPop();
    const updated: AdminAppearanceSettings = {
      ...appearance,
      typography: typeId,
    };
    setAppearance(updated);
    saveAppearanceSettings(updated);
  };

  const handleThemeMode = (mode: 'dark' | 'light' | 'auto') => {
    soundManager.playPop();
    setTheme(mode === 'light' ? 'light' : 'dark');
    const updated: AdminAppearanceSettings = {
      ...appearance,
      theme: mode,
    };
    setAppearance(updated);
    saveAppearanceSettings(updated);
  };

  const handleReset = () => {
    soundManager.playClick();
    setAppearance(DEFAULT_APPEARANCE);
    saveAppearanceSettings(DEFAULT_APPEARANCE);
    setTheme('dark');
    onToast('Appearance Reset', 'Reset to signature Neon Lime & Deep Void theme.', 'info');
  };

  return (
    <div className="space-y-8 select-none max-w-4xl">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-pink-500/10 via-white/[0.02] to-amber-500/10 border border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-pink-500/20 text-pink-400 border border-pink-500/30 flex items-center justify-center shadow-lg">
            <Palette className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black font-display text-white">
              Appearance & Styling
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Personalize theme accents, background aesthetics, cursor physics, and typography.
            </p>
          </div>
        </div>

        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-xs font-mono transition-all cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* 1. Theme Mode: Dark vs Light vs Auto */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-base text-white pb-3 border-b border-white/5">
          Theme Mode
        </h3>

        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => handleThemeMode('dark')}
            className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
              theme === 'dark' && appearance.theme !== 'auto'
                ? 'bg-white/10 border-amber-400 text-white shadow-lg'
                : 'bg-white/[0.02] border-white/5 text-slate-400 hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            <Moon className="w-5 h-5 text-amber-400" />
            <span className="text-xs font-bold">Dark Mode</span>
            <span className="text-[10px] font-mono text-slate-500">Default Portfolio</span>
          </button>

          <button
            onClick={() => handleThemeMode('light')}
            className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
              theme === 'light'
                ? 'bg-white/10 border-amber-400 text-white shadow-lg'
                : 'bg-white/[0.02] border-white/5 text-slate-400 hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            <Sun className="w-5 h-5 text-amber-400" />
            <span className="text-xs font-bold">Light Mode</span>
            <span className="text-[10px] font-mono text-slate-500">Daylight Contrast</span>
          </button>

          <button
            onClick={() => handleThemeMode('auto')}
            className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
              appearance.theme === 'auto'
                ? 'bg-white/10 border-amber-400 text-white shadow-lg'
                : 'bg-white/[0.02] border-white/5 text-slate-400 hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            <Monitor className="w-5 h-5 text-amber-400" />
            <span className="text-xs font-bold">System Auto</span>
            <span className="text-[10px] font-mono text-slate-500">Follow OS Preference</span>
          </button>
        </div>
      </div>

      {/* 2. Accent Color Palette */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/5">
          <div>
            <h3 className="font-display font-bold text-base text-white">
              Accent Color Palette
            </h3>
            <p className="text-xs text-slate-400">
              Active Color: <span className="font-bold text-white">{appearance.accentName}</span> ({appearance.accentColor})
            </p>
          </div>
          <div
            className="w-7 h-7 rounded-full shadow-lg border border-white/20"
            style={{ backgroundColor: appearance.accentColor }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {presetColors.map((color) => {
            const isSelected = appearance.accentColor.toLowerCase() === color.hex.toLowerCase();
            return (
              <button
                key={color.name}
                onClick={() => handleSelectColor(color.name, color.hex)}
                className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-white bg-white/10 shadow-lg scale-105'
                    : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.06]'
                }`}
              >
                <div
                  className="w-8 h-8 rounded-full shadow-md flex items-center justify-center"
                  style={{ backgroundColor: color.hex }}
                >
                  {isSelected && <Check className="w-4 h-4 text-black stroke-[3]" />}
                </div>
                <span className="text-[11px] font-mono text-slate-300 font-medium">
                  {color.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Custom HEX Picker */}
        <div className="pt-2 flex items-center gap-3">
          <span className="text-xs font-mono text-slate-400">Custom HEX:</span>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={appearance.accentColor}
              onChange={(e) => handleCustomColor(e.target.value)}
              className="w-8 h-8 rounded-lg bg-transparent cursor-pointer border border-white/20"
            />
            <input
              type="text"
              value={appearance.accentColor}
              onChange={(e) => handleCustomColor(e.target.value)}
              className="w-24 px-2 py-1 rounded-lg bg-white/[0.04] border border-white/10 font-mono text-xs text-white uppercase text-center"
            />
          </div>
        </div>
      </div>

      {/* 3. Background Style */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-base text-white pb-3 border-b border-white/5">
          Background Architecture & Ambient Light
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {backgroundStyles.map((bg) => {
            const isSelected = appearance.backgroundStyle === bg.id;
            return (
              <button
                key={bg.id}
                onClick={() => handleBackgroundChange(bg.id as any)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white/10 border-amber-400 text-white shadow-xl'
                    : 'bg-white/[0.02] border-white/5 text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-bold text-sm text-white">
                    {bg.title}
                  </h4>
                  {isSelected && <Check className="w-4 h-4 text-amber-400" />}
                </div>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {bg.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Animation & Interactive Controls */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-base text-white pb-3 border-b border-white/5">
          Interactivity & Micro-Animations
        </h3>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MousePointer className="w-5 h-5 text-amber-400" />
              <div>
                <h4 className="text-xs font-bold text-white">
                  Interactive Magnetic Custom Cursor
                </h4>
                <p className="text-[11px] text-slate-400">
                  Smooth lagging follower ring with tactile scaling over buttons and links.
                </p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={appearance.enableCustomCursor}
                onChange={(e) => {
                  const updated = {
                    ...appearance,
                    enableCustomCursor: e.target.checked,
                  };
                  setAppearance(updated);
                  saveAppearanceSettings(updated);
                }}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-400"></div>
            </label>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Gauge className="w-5 h-5 text-sky-400" />
              <div>
                <h4 className="text-xs font-bold text-white">
                  Motion Intensity & Pacing
                </h4>
                <p className="text-[11px] text-slate-400">
                  Current speed: <span className="font-mono text-white">{appearance.animationSpeed}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {(['normal', 'fast', 'reduced'] as const).map((spd) => (
                <button
                  key={spd}
                  onClick={() => {
                    const updated = { ...appearance, animationSpeed: spd };
                    setAppearance(updated);
                    saveAppearanceSettings(updated);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase transition-all ${
                    appearance.animationSpeed === spd
                      ? 'bg-amber-400 text-slate-950 font-bold'
                      : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  {spd}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Typography Presets */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-base text-white pb-3 border-b border-white/5">
          Typography Pairing
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {typographyPresets.map((tp) => {
            const isSelected = appearance.typography === tp.id;
            return (
              <button
                key={tp.id}
                onClick={() => handleTypographyChange(tp.id as any)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white/10 border-amber-400 text-white shadow-xl'
                    : 'bg-white/[0.02] border-white/5 text-slate-400 hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-white">{tp.title}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <p className="text-[10px] font-mono text-slate-400 mt-1">
                  {tp.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
