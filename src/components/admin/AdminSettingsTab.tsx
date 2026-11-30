import React, { useState } from 'react';
import {
  Save,
  Globe,
  Sliders,
  Sparkles,
  Link2,
  Mail,
  Phone,
  MapPin,
  Search,
  MessageSquare,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { soundManager } from '../../utils/audio';
import { AdminWebsiteSettings, ToastMessage } from '../../types/admin';
import {
  getWebsiteSettings,
  saveWebsiteSettings,
} from '../../utils/portfolioManager';
import { AvailabilityStatusManager } from './AvailabilityStatusManager';
import { WorkUrlManager } from './WorkUrlManager';

interface AdminSettingsTabProps {
  onSaveSettings: () => void;
  onChangePassword?: () => void;
  onChangeShortcut?: () => void;
  onConfigureSiteLock?: () => void;
  onToast?: (title: string, description?: string, type?: ToastMessage['type']) => void;
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  onSaveSettings,
  onToast,
}) => {
  const [settings, setSettings] = useState<AdminWebsiteSettings>(getWebsiteSettings);

  const [websiteName, setWebsiteName] = useState(settings.websiteName);
  const [logoText, setLogoText] = useState(settings.logoText);
  const [logoBadge, setLogoBadge] = useState(settings.logoBadge);
  const [faviconUrl, setFaviconUrl] = useState(settings.faviconUrl);
  const [heroFirstName, setHeroFirstName] = useState(settings.heroFirstName);
  const [heroLastName, setHeroLastName] = useState(settings.heroLastName);
  const [heroRoles, setHeroRoles] = useState(settings.heroRoles.join(', '));
  const [heroTagline, setHeroTagline] = useState(settings.heroTagline);
  const [email, setEmail] = useState(settings.email);
  const [phone, setPhone] = useState(settings.phone);
  const [location, setLocation] = useState(settings.location);
  const [seoTitle, setSeoTitle] = useState(settings.seoTitle);
  const [metaDescription, setMetaDescription] = useState(settings.metaDescription);

  // Social Links
  const [yt, setYt] = useState(settings.socialLinks.youtube);
  const [gh, setGh] = useState(settings.socialLinks.github);
  const [ig, setIg] = useState(settings.socialLinks.instagram);
  const [pin, setPin] = useState(settings.socialLinks.pinterest);
  const [li, setLi] = useState(settings.socialLinks.linkedin);
  const [wa, setWa] = useState(settings.socialLinks.whatsapp);

  // Google Chat Webhook
  const [googleChatWebhook, setGoogleChatWebhook] = useState(
    'https://chat.googleapis.com/v1/spaces/SPACE_ID/messages'
  );
  const [forwardContactToChat, setForwardContactToChat] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playSuccess();

    const rolesArr = heroRoles
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);

    const updated: AdminWebsiteSettings = {
      websiteName: websiteName.trim(),
      logoText: logoText.trim(),
      logoBadge: logoBadge.trim(),
      faviconUrl: faviconUrl.trim(),
      heroFirstName: heroFirstName.trim(),
      heroLastName: heroLastName.trim(),
      heroRoles: rolesArr,
      heroTagline: heroTagline.trim(),
      email: email.trim(),
      phone: phone.trim(),
      location: location.trim(),
      seoTitle: seoTitle.trim(),
      metaDescription: metaDescription.trim(),
      socialLinks: {
        youtube: yt.trim(),
        github: gh.trim(),
        instagram: ig.trim(),
        pinterest: pin.trim(),
        linkedin: li.trim(),
        whatsapp: wa.trim(),
      },
    };

    setSettings(updated);
    saveWebsiteSettings(updated);
    onSaveSettings();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 select-none max-w-4xl">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-amber-500/10 via-white/[0.02] to-sky-500/10 border border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shadow-lg">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black font-display text-white">
              Website Settings & SEO
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Manage website identity, branding logos, hero typewriter text, social media links, and SEO metadata.
            </p>
          </div>
        </div>

        <button
          type="submit"
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-lime-400 hover:from-amber-300 hover:to-lime-300 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-amber-400/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Save All Settings</span>
        </button>
      </div>

      {/* 0. Live Contact Availability Status Manager */}
      <AvailabilityStatusManager onToast={onToast} />

      {/* 0.5. Work / Project URL Manager */}
      <WorkUrlManager onToast={onToast} />

      {/* 1. Website Identity & Logo */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-base text-white pb-3 border-b border-white/5 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Website Branding & Logo</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Website Name
            </label>
            <input
              type="text"
              value={websiteName}
              onChange={(e) => setWebsiteName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Logo Text
            </label>
            <input
              type="text"
              value={logoText}
              onChange={(e) => setLogoText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-display font-bold focus:border-amber-400 outline-none uppercase"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Logo Badge Subtext
            </label>
            <input
              type="text"
              value={logoBadge}
              onChange={(e) => setLogoBadge(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-mono focus:border-amber-400 outline-none uppercase"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1">
            Favicon URL
          </label>
          <input
            type="text"
            value={faviconUrl}
            onChange={(e) => setFaviconUrl(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-mono focus:border-amber-400 outline-none"
          />
        </div>
      </div>

      {/* 2. Hero Section Typography & Roles */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-base text-white pb-3 border-b border-white/5 flex items-center gap-2">
          <Sliders className="w-4 h-4 text-sky-400" />
          <span>Hero Header & Dynamic Typewriter Text</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Hero First Name (Top Layer)
            </label>
            <input
              type="text"
              value={heroFirstName}
              onChange={(e) => setHeroFirstName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-display font-black uppercase focus:border-amber-400 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Hero Last Name (Accent Layer)
            </label>
            <input
              type="text"
              value={heroLastName}
              onChange={(e) => setHeroLastName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-amber-400 text-xs font-display font-black uppercase focus:border-amber-400 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1">
            Hero Headline Tagline
          </label>
          <input
            type="text"
            value={heroTagline}
            onChange={(e) => setHeroTagline(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1">
            Dynamic Typewriter Roles (Comma Separated)
          </label>
          <input
            type="text"
            value={heroRoles}
            onChange={(e) => setHeroRoles(e.target.value)}
            placeholder="Creative Developer, UI/UX Designer, Full-Stack Engineer"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none font-mono"
          />
        </div>
      </div>

      {/* 3. Social Media Links */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-base text-white pb-3 border-b border-white/5 flex items-center gap-2">
          <Link2 className="w-4 h-4 text-pink-400" />
          <span>Social Media Links & Handles</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              YouTube URL
            </label>
            <input
              type="url"
              value={yt}
              onChange={(e) => setYt(e.target.value)}
              placeholder="https://www.youtube.com/@mhd_sinanka"
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              GitHub URL
            </label>
            <input
              type="url"
              value={gh}
              onChange={(e) => setGh(e.target.value)}
              placeholder="https://github.com/sinan906181-hub"
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Instagram URL
            </label>
            <input
              type="url"
              value={ig}
              onChange={(e) => setIg(e.target.value)}
              placeholder="https://www.instagram.com/mhd_sinanka/"
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Pinterest URL
            </label>
            <input
              type="url"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="https://pin.it/725lpVh8P"
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              WhatsApp Link
            </label>
            <input
              type="url"
              value={wa}
              onChange={(e) => setWa(e.target.value)}
              placeholder="https://wa.me/919061814655"
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              LinkedIn URL
            </label>
            <input
              type="url"
              value={li}
              onChange={(e) => setLi(e.target.value)}
              placeholder="https://linkedin.com/in/..."
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none font-mono"
            />
          </div>
        </div>
      </div>

      {/* 4. Contact Details */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-base text-white pb-3 border-b border-white/5 flex items-center gap-2">
          <Mail className="w-4 h-4 text-emerald-400" />
          <span>Contact Details</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Phone Number
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Location / City
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none font-mono"
            />
          </div>
        </div>
      </div>

      {/* 5. SEO Title & Meta Description */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-base text-white pb-3 border-b border-white/5 flex items-center gap-2">
          <Search className="w-4 h-4 text-purple-400" />
          <span>Search Engine Optimization (SEO) Metadata</span>
        </h3>

        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1">
            SEO Title
          </label>
          <input
            type="text"
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1">
            Meta Description
          </label>
          <textarea
            rows={3}
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none resize-none leading-relaxed"
          />
        </div>
      </div>

      {/* 6. Google Chat Channel Integration */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-sky-400" />
            <h3 className="font-display font-bold text-base text-white">
              Google Chat Live Webhook
            </h3>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
            Active
          </span>
        </div>

        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1">
            Google Chat Webhook URL
          </label>
          <input
            type="url"
            value={googleChatWebhook}
            onChange={(e) => setGoogleChatWebhook(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-sky-400 outline-none font-mono"
          />
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-slate-300">
            Auto-stream visitor inquiries to Google Chat
          </span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={forwardContactToChat}
              onChange={(e) => setForwardContactToChat(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sky-500"></div>
          </label>
        </div>
      </div>
    </form>
  );
};
