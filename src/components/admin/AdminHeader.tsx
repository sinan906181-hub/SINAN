import React, { useState } from 'react';
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  MessageSquare,
  Globe,
  Plus,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
  ChevronDown,
  Sparkles,
  Zap,
  Eye,
  EyeOff,
  KeyRound,
  Keyboard,
  Lock,
  Unlock,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { AdminTab, NotificationItem } from '../../types/admin';
import { useTheme } from '../../context/ThemeContext';
import { soundManager } from '../../utils/audio';
import { usePhotoVisibility } from '../../utils/usePhotoVisibility';
import {
  getSiteLockConfig,
  SITE_LOCK_UPDATED_EVENT,
  SiteLockConfig,
} from '../../utils/siteLock';

interface AdminHeaderProps {
  currentTab: AdminTab;
  onMobileMenuToggle: () => void;
  onBackToPortfolio: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  notifications: NotificationItem[];
  onMarkNotificationRead: (id: string) => void;
  onQuickAction: (actionType: string) => void;
  onChangePassword?: () => void;
  onChangeShortcut?: () => void;
  onConfigureSiteLock?: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  currentTab,
  onMobileMenuToggle,
  onBackToPortfolio,
  searchQuery,
  onSearchChange,
  notifications,
  onMarkNotificationRead,
  onQuickAction,
  onChangePassword,
  onChangeShortcut,
  onConfigureSiteLock,
}) => {
  const { theme, toggleTheme } = useTheme();
  const { hidePhoto, toggleHidePhoto } = usePhotoVisibility();
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [siteLock, setSiteLock] = useState<SiteLockConfig>(getSiteLockConfig);

  React.useEffect(() => {
    const handleUpdate = (e: any) => {
      setSiteLock(e.detail || getSiteLockConfig());
    };
    window.addEventListener(SITE_LOCK_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(SITE_LOCK_UPDATED_EVENT, handleUpdate);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const tabTitles: Record<AdminTab, { title: string; subtitle: string }> = {
    dashboard: {
      title: 'Operational Dashboard',
      subtitle: 'Real-time telemetry, API metrics & system infrastructure overview.',
    },
    portfolio: {
      title: 'Portfolio & Project Management',
      subtitle: 'Create, edit, reorder projects, media galleries, categories & live URLs.',
    },
    services: {
      title: 'Services & Offerings',
      subtitle: 'Configure creative services, deliverables, icons and feature toggles.',
    },
    about: {
      title: 'About & Profile Customization',
      subtitle: 'Manage profile photos, bio paragraphs, stats counters and value cards.',
    },
    skills: {
      title: 'Technical & Creative Matrix',
      subtitle: 'Manage skills, tools, proficiency levels and category groupings.',
    },
    messages: {
      title: 'Contact Inquiries & Messages',
      subtitle: 'Incoming portfolio notes, client inquiries & direct communication dispatch.',
    },
    overview: {
      title: 'Infrastructure Overview',
      subtitle: 'Cloud Run nodes, cluster utilization and regional response maps.',
    },
    activity: {
      title: 'Security & Audit Logs',
      subtitle: 'Complete forensic audit stream with IP and payload traces.',
    },
    notifications: {
      title: 'System Notifications',
      subtitle: 'Operational alerts, webhook queues and messaging events.',
    },
    settings: {
      title: 'Website & Brand Settings',
      subtitle: 'Branding, logo, hero copy, social links, SEO metadata and webhooks.',
    },
    appearance: {
      title: 'Appearance & Visual Theme',
      subtitle: 'Dark/light modes, neon accent colors, typography & background styles.',
    },
    security: {
      title: 'Admin Security & Access Controls',
      subtitle: 'Admin password, emergency trigger shortcut, website lock & session protection.',
    },
  };

  return (
    <header className="sticky top-0 z-20 bg-[#090c15]/90 dark:bg-[#090c15]/90 light:bg-white/90 backdrop-blur-xl border-b border-white/10 dark:border-white/10 light:border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4 select-none">
      {/* Left: Mobile Toggle & Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileMenuToggle}
          className="sm:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white"
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2 text-xs font-mono-code text-slate-400">
            <span>Admin</span>
            <span>/</span>
            <span className="text-amber-400 font-semibold capitalize">{currentTab}</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold font-display text-white dark:text-white light:text-slate-900 leading-tight">
            {tabTitles[currentTab].title}
          </h2>
        </div>
      </div>

      {/* Center: Quick Search Bar */}
      <div className="hidden md:flex items-center flex-1 max-w-xs relative">
        <Search className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={`Search ${currentTab}...`}
          className="w-full pl-9 pr-8 py-1.5 rounded-xl bg-white/[0.04] dark:bg-white/[0.04] light:bg-slate-100 border border-white/10 dark:border-white/10 light:border-slate-200 text-xs text-white dark:text-white light:text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-amber-400/50"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-2.5 text-xs text-slate-400 hover:text-white"
          >
            ×
          </button>
        )}
      </div>

      {/* Right: Actions, Google Chat, Status, Notifications, Theme */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Photo Privacy Quick Button */}
        <button
          onClick={() => {
            soundManager.playPop();
            toggleHidePhoto();
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
            hidePhoto
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20'
              : 'bg-lime-500/10 border-lime-500/30 text-lime-300 hover:bg-lime-500/20'
          }`}
          title={
            hidePhoto
              ? 'Photo is currently HIDDEN on public portfolio. Click to make visible.'
              : 'Photo is currently VISIBLE on public portfolio. Click to hide.'
          }
        >
          {hidePhoto ? (
            <EyeOff className="w-3.5 h-3.5 text-rose-400" />
          ) : (
            <Eye className="w-3.5 h-3.5 text-lime-400" />
          )}
          <span className="hidden sm:inline">
            {hidePhoto ? 'Photo: Hidden' : 'Photo: Visible'}
          </span>
        </button>

        {/* Live Status Pill */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono-code">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Operational (99.99%)</span>
        </div>

        {/* Google Chat Direct Launcher */}
        <a
          href="https://chat.google.com/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 text-sky-300 text-xs font-medium transition-colors"
          title="Open Google Chat (https://chat.google.com/)"
        >
          <MessageSquare className="w-3.5 h-3.5 text-sky-400" />
          <span className="hidden sm:inline">Google Chat</span>
          <ExternalLink className="w-3 h-3 opacity-60" />
        </a>

        {/* Change Admin Password Button */}
        <button
          onClick={() => {
            soundManager.playPop();
            if (onChangePassword) {
              onChangePassword();
            } else {
              onQuickAction('change_password');
            }
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-medium transition-all cursor-pointer shadow-sm"
          title="Change Admin Master Password & Email"
        >
          <KeyRound className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden md:inline">Change Password</span>
        </button>

        {/* Change Admin Secret Shortcut Button */}
        <button
          onClick={() => {
            soundManager.playPop();
            if (onChangeShortcut) {
              onChangeShortcut();
            } else {
              onQuickAction('change_shortcut');
            }
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-300 text-xs font-medium transition-all cursor-pointer shadow-sm"
          title="Change Secret Admin Portal Shortcut (ഷോർട്ട്കട്ട് മാറ്റുക)"
        >
          <Keyboard className="w-3.5 h-3.5 text-sky-400" />
          <span className="hidden lg:inline">Shortcut</span>
        </button>

        {/* Website Access Password Lock Button */}
        <button
          onClick={() => {
            soundManager.playPop();
            if (onConfigureSiteLock) {
              onConfigureSiteLock();
            } else {
              onQuickAction('configure_site_lock');
            }
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer shadow-sm ${
            siteLock.enabled
              ? 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-500/40 text-rose-300 shadow-rose-500/10'
              : 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/40 text-emerald-300 shadow-emerald-500/10'
          }`}
          title={
            siteLock.enabled
              ? 'Website is Locked with Password (ക്ലിക്ക് ചെയ്ത് മാറ്റുക)'
              : 'Website is Public (ക്ലിക്ക് ചെയ്ത് ലോക്ക് ചെയ്യുക)'
          }
        >
          {siteLock.enabled ? (
            <Lock className="w-3.5 h-3.5 text-rose-400" />
          ) : (
            <Unlock className="w-3.5 h-3.5 text-emerald-400" />
          )}
          <span className="hidden sm:inline font-bold">
            {siteLock.enabled ? 'Site Locked' : 'Site Public'}
          </span>
        </button>

        {/* Quick Action Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              soundManager.playPop();
              setShowQuickMenu(!showQuickMenu);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 text-xs font-bold font-display shadow-md shadow-amber-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Quick Action</span>
            <ChevronDown className="w-3 h-3" />
          </button>
          {showQuickMenu && (
            <div
              className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#0f1422] border border-white/10 shadow-2xl p-1.5 space-y-1 text-xs text-slate-200 z-50 animate-in fade-in zoom-in-95 duration-150"
              onClick={() => setShowQuickMenu(false)}
            >
              <button
                onClick={() => {
                  if (onConfigureSiteLock) onConfigureSiteLock();
                  else onQuickAction('configure_site_lock');
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/10 text-left transition-colors ${
                  siteLock.enabled ? 'text-rose-300 font-semibold' : 'text-emerald-300'
                }`}
              >
                {siteLock.enabled ? (
                  <Lock className="w-4 h-4 text-rose-400" />
                ) : (
                  <Unlock className="w-4 h-4 text-emerald-400" />
                )}
                <span>
                  {siteLock.enabled
                    ? 'Website Lock (Currently Locked 🔒)'
                    : 'Website Lock (Currently Public 🌐)'}
                </span>
              </button>
              <button
                onClick={() => {
                  if (onChangeShortcut) onChangeShortcut();
                  else onQuickAction('change_shortcut');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/10 text-left transition-colors text-sky-300"
              >
                <Keyboard className="w-4 h-4 text-sky-400" />
                <span>Change Portal Shortcut</span>
              </button>
              <button
                onClick={() => {
                  if (onChangePassword) onChangePassword();
                  else onQuickAction('change_password');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/10 text-left transition-colors text-amber-300"
              >
                <KeyRound className="w-4 h-4 text-amber-400" />
                <span>Change Admin Password</span>
              </button>
              <button
                onClick={() => onQuickAction('flush_cdn')}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/10 text-left transition-colors"
              >
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Flush CDN Cache</span>
              </button>
              <button
                onClick={() => onQuickAction('create_backup')}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/10 text-left transition-colors"
              >
                <RefreshCw className="w-4 h-4 text-emerald-400" />
                <span>Create Cloud Snapshot</span>
              </button>
              <button
                onClick={() => onQuickAction('send_alert')}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/10 text-left transition-colors"
              >
                <Bell className="w-4 h-4 text-sky-400" />
                <span>Broadcast System Alert</span>
              </button>
            </div>
          )}
        </div>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => {
              soundManager.playPop();
              setShowNotifDropdown(!showNotifDropdown);
            }}
            className="relative p-2 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-[#090c15]" />
            )}
          </button>

          {showNotifDropdown && (
            <div
              className="absolute right-0 mt-2 w-80 rounded-2xl bg-[#0f1422] border border-white/10 shadow-2xl p-3 space-y-3 text-xs text-slate-200 z-50 animate-in fade-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <span className="font-bold text-sm text-white">System Alerts</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 font-mono-code text-[10px]">
                  {unreadCount} unread
                </span>
              </div>

              <div className="max-h-60 overflow-y-auto space-y-2">
                {notifications.slice(0, 4).map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => onMarkNotificationRead(notif.id)}
                    className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                      notif.read
                        ? 'bg-white/[0.02] border-white/5 opacity-70'
                        : 'bg-amber-500/10 border-amber-500/20 text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span>{notif.title}</span>
                      <span className="text-[10px] text-slate-400">{notif.time}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                      {notif.message}
                    </p>
                  </div>
                ))}
              </div>

              <a
                href="https://chat.google.com/"
                target="_blank"
                rel="noreferrer"
                className="block text-center py-1.5 text-xs text-sky-400 hover:underline"
              >
                Forward logs to Google Chat →
              </a>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
        </button>

        {/* Back to Public Site */}
        <button
          onClick={onBackToPortfolio}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 hover:text-white transition-colors"
          title="Return to Public Portfolio"
        >
          <Globe className="w-3.5 h-3.5 text-emerald-400" />
          <span>Exit Portal</span>
        </button>
      </div>
    </header>
  );
};
