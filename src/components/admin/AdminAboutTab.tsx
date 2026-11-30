import React, { useState } from 'react';
import {
  User,
  Image as ImageIcon,
  Eye,
  EyeOff,
  Save,
  Plus,
  Trash2,
  Edit3,
  Sparkles,
  Zap,
  MessageSquare,
  Cpu,
  Shield,
  Award,
  CheckCircle2,
  Layers,
  HelpCircle,
  X,
} from 'lucide-react';
import { AdminAboutData, WhyAthifCard } from '../../types/admin';
import { getAboutData, saveAboutData } from '../../utils/portfolioManager';
import { soundManager } from '../../utils/audio';
import { usePhotoVisibility } from '../../utils/usePhotoVisibility';

interface AdminAboutTabProps {
  onToast: (title: string, desc?: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminAboutTab: React.FC<AdminAboutTabProps> = ({ onToast }) => {
  const { hidePhoto, toggleHidePhoto } = usePhotoVisibility();
  const [aboutData, setAboutData] = useState<AdminAboutData>(getAboutData);

  // Form states
  const [photoUrl, setPhotoUrl] = useState(aboutData.photoUrl);
  const [headlineStatement, setHeadlineStatement] = useState(aboutData.headlineStatement);
  const [bio1, setBio1] = useState(aboutData.bioParagraph1);
  const [bio2, setBio2] = useState(aboutData.bioParagraph2);
  const [bio3, setBio3] = useState(aboutData.bioParagraph3);
  const [stats, setStats] = useState(aboutData.stats);
  const [whyTitle, setWhyTitle] = useState(aboutData.whyTitle || 'Why Choose Athif & Sinan?');
  const [whyCards, setWhyCards] = useState<WhyAthifCard[]>(aboutData.whyCards || []);

  // Modal for Why Card
  const [isWhyModalOpen, setIsWhyModalOpen] = useState(false);
  const [editingWhyCard, setEditingWhyCard] = useState<WhyAthifCard | null>(null);
  const [whyCardTitle, setWhyCardTitle] = useState('');
  const [whyCardDesc, setWhyCardDesc] = useState('');
  const [whyCardTag, setWhyCardTag] = useState('');
  const [whyCardIcon, setWhyCardIcon] = useState('Sparkles');

  const availableIcons = [
    { name: 'Sparkles', label: 'Craftsmanship', icon: Sparkles },
    { name: 'Zap', label: 'Performance', icon: Zap },
    { name: 'Cpu', label: 'Modern AI / Tech', icon: Cpu },
    { name: 'MessageSquare', label: 'Direct Communication', icon: MessageSquare },
    { name: 'Shield', label: 'Security & Integrity', icon: Shield },
    { name: 'Award', label: 'Guaranteed Quality', icon: Award },
  ];

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playSuccess();

    const updated: AdminAboutData = {
      ...aboutData,
      photoUrl: photoUrl.trim(),
      hidePhoto,
      headlineStatement: headlineStatement.trim(),
      bioParagraph1: bio1.trim(),
      bioParagraph2: bio2.trim(),
      bioParagraph3: bio3.trim(),
      stats,
      whyTitle: whyTitle.trim(),
      whyCards,
    };

    setAboutData(updated);
    saveAboutData(updated);
    onToast('About Section Updated', 'Biography, statistics, and value cards saved successfully.', 'success');
  };

  const handleStatChange = (index: number, field: 'label' | 'value', val: string) => {
    const newStats = [...stats];
    newStats[index] = { ...newStats[index], [field]: val };
    setStats(newStats);
  };

  const addStat = () => {
    soundManager.playPop();
    setStats([...stats, { label: 'NEW METRIC', value: '100%' }]);
  };

  const removeStat = (index: number) => {
    soundManager.playClick();
    setStats(stats.filter((_, idx) => idx !== index));
  };

  const openAddWhyCard = () => {
    soundManager.playPop();
    setEditingWhyCard(null);
    setWhyCardTitle('');
    setWhyCardDesc('');
    setWhyCardTag('#Guaranteed');
    setWhyCardIcon('Sparkles');
    setIsWhyModalOpen(true);
  };

  const openEditWhyCard = (card: WhyAthifCard) => {
    soundManager.playPop();
    setEditingWhyCard(card);
    setWhyCardTitle(card.title);
    setWhyCardDesc(card.description);
    setWhyCardTag(card.tag);
    setWhyCardIcon(card.iconName);
    setIsWhyModalOpen(true);
  };

  const saveWhyCard = (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playSuccess();

    if (editingWhyCard) {
      const updated = whyCards.map((c) =>
        c.id === editingWhyCard.id
          ? {
              ...c,
              title: whyCardTitle.trim(),
              description: whyCardDesc.trim(),
              tag: whyCardTag.trim(),
              iconName: whyCardIcon,
            }
          : c
      );
      setWhyCards(updated);
    } else {
      const newCard: WhyAthifCard = {
        id: `why-${Date.now()}`,
        title: whyCardTitle.trim() || 'Value Feature',
        description: whyCardDesc.trim(),
        tag: whyCardTag.trim() || '#Value',
        iconName: whyCardIcon,
      };
      setWhyCards([...whyCards, newCard]);
    }

    setIsWhyModalOpen(false);
  };

  const deleteWhyCard = (id: string) => {
    soundManager.playError();
    setWhyCards(whyCards.filter((c) => c.id !== id));
  };

  const renderWhyIcon = (name: string) => {
    switch (name) {
      case 'Zap':
        return <Zap className="w-5 h-5 text-amber-400" />;
      case 'Cpu':
        return <Cpu className="w-5 h-5 text-sky-400" />;
      case 'MessageSquare':
        return <MessageSquare className="w-5 h-5 text-emerald-400" />;
      case 'Shield':
        return <Shield className="w-5 h-5 text-indigo-400" />;
      case 'Award':
        return <Award className="w-5 h-5 text-rose-400" />;
      default:
        return <Sparkles className="w-5 h-5 text-lime-400" />;
    }
  };

  return (
    <form onSubmit={handleSaveAll} className="space-y-8 select-none">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-emerald-500/10 via-white/[0.02] to-amber-500/10 border border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shadow-lg">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black font-display text-white">
              About & Value Management
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Update your portrait, editorial narrative, statistics, and “Why Athif / Sinan?” benefit cards.
            </p>
          </div>
        </div>

        <button
          type="submit"
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-lime-400 hover:from-emerald-300 hover:to-lime-300 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-emerald-400/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Save All Changes</span>
        </button>
      </div>

      {/* 1. Profile Photo & Privacy */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <ImageIcon className="w-4 h-4 text-emerald-400" />
            <h3 className="font-display font-bold text-base text-white">
              Profile Photo & Privacy
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              toggleHidePhoto();
              soundManager.playPop();
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              hidePhoto
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
            }`}
          >
            {hidePhoto ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{hidePhoto ? 'Photo Hidden' : 'Photo Visible'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
          <div className="sm:col-span-3 flex justify-center">
            <div className="relative w-28 h-28 rounded-2xl overflow-hidden border-2 border-white/20 bg-black shadow-xl">
              {hidePhoto ? (
                <div className="w-full h-full bg-gradient-to-br from-emerald-500/20 to-black flex items-center justify-center font-black text-xl text-emerald-400 font-display">
                  SK
                </div>
              ) : (
                <img
                  src={photoUrl}
                  alt="Portrait preview"
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          </div>

          <div className="sm:col-span-9 space-y-3">
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">
                Portrait Image URL
              </label>
              <input
                type="text"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="Enter image URL or asset path..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-emerald-400 outline-none font-mono"
              />
            </div>
            <p className="text-xs text-slate-400">
              When hidden, your public avatar smoothly switches to your signature monogram logo across all hero cards and navbar badges.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Headline Statement & Bio Story */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <h3 className="font-display font-bold text-base text-white pb-3 border-b border-white/5">
          Narrative & Storyboard
        </h3>

        <div>
          <label className="block text-xs font-mono text-slate-300 mb-1">
            Word-by-Word Hero Statement (Upper Section)
          </label>
          <input
            type="text"
            value={headlineStatement}
            onChange={(e) => setHeadlineStatement(e.target.value)}
            placeholder="I BUILD DIGITAL EXPERIENCES THAT PEOPLE REMEMBER."
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-display font-bold uppercase focus:border-emerald-400 outline-none"
          />
        </div>

        <div className="space-y-3 pt-2">
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Bio Paragraph 1 (Introduction & Location)
            </label>
            <textarea
              rows={2}
              value={bio1}
              onChange={(e) => setBio1(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-emerald-400 outline-none resize-none leading-relaxed"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Bio Paragraph 2 (Core Philosophy & Craft)
            </label>
            <textarea
              rows={2}
              value={bio2}
              onChange={(e) => setBio2(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-emerald-400 outline-none resize-none leading-relaxed"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Bio Paragraph 3 (Specialties & Growth)
            </label>
            <textarea
              rows={2}
              value={bio3}
              onChange={(e) => setBio3(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-emerald-400 outline-none resize-none leading-relaxed"
            />
          </div>
        </div>
      </div>

      {/* 3. Key Statistics Numbers */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/5">
          <h3 className="font-display font-bold text-base text-white">
            Performance Statistics Numbers
          </h3>
          <button
            type="button"
            onClick={addStat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-mono text-emerald-400 border border-white/10"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Stat</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((st, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2 relative group"
            >
              <button
                type="button"
                onClick={() => removeStat(idx)}
                className="absolute top-2 right-2 p-1 text-slate-500 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              <div>
                <label className="block text-[10px] font-mono text-slate-400">
                  Value
                </label>
                <input
                  type="text"
                  value={st.value}
                  onChange={(e) => handleStatChange(idx, 'value', e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 font-display font-black text-xl text-emerald-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400">
                  Label
                </label>
                <input
                  type="text"
                  value={st.label}
                  onChange={(e) => handleStatChange(idx, 'label', e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 font-mono text-xs text-white outline-none uppercase"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. “Why Athif?” / “Why Sinan?” Cards */}
      <div className="p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-white/5">
          <div className="flex-1 max-w-md">
            <label className="block text-[10px] font-mono text-slate-400 mb-1">
              Section Title (e.g. Why Athif? or Why Sinan?)
            </label>
            <input
              type="text"
              value={whyTitle}
              onChange={(e) => setWhyTitle(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 font-display font-bold text-sm text-white focus:border-emerald-400 outline-none"
            />
          </div>

          <button
            type="button"
            onClick={openAddWhyCard}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400/20 hover:bg-emerald-400/30 text-emerald-300 font-bold text-xs border border-emerald-400/30 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Value Card</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {whyCards.map((card) => (
            <div
              key={card.id}
              className="p-5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-emerald-400/30 transition-all flex flex-col justify-between space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                    {renderWhyIcon(card.iconName)}
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-white">
                      {card.title}
                    </h4>
                    <span className="text-[10px] font-mono text-emerald-400">
                      {card.tag}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditWhyCard(card)}
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteWhyCard(card.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-white/5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-300/80 leading-relaxed">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* WHY CARD MODAL */}
      {isWhyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-[#0c101a] border border-white/15 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-display font-bold text-base text-white">
                {editingWhyCard ? 'Edit Value Card' : 'Add Value Card'}
              </h3>
              <button
                type="button"
                onClick={() => setIsWhyModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Card Title *
                </label>
                <input
                  type="text"
                  required
                  value={whyCardTitle}
                  onChange={(e) => setWhyCardTitle(e.target.value)}
                  placeholder="e.g. Obsessive Craftsmanship"
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-emerald-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Tag / Pill
                </label>
                <input
                  type="text"
                  value={whyCardTag}
                  onChange={(e) => setWhyCardTag(e.target.value)}
                  placeholder="#QualityFirst"
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-emerald-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Icon
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {availableIcons.map((ic) => (
                    <button
                      key={ic.name}
                      type="button"
                      onClick={() => setWhyCardIcon(ic.name)}
                      className={`p-2 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-mono transition-all ${
                        whyCardIcon === ic.name
                          ? 'bg-emerald-400/20 border-emerald-400 text-emerald-300'
                          : 'bg-white/5 border-white/5 text-slate-400'
                      }`}
                    >
                      <ic.icon className="w-3.5 h-3.5" />
                      <span>{ic.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={whyCardDesc}
                  onChange={(e) => setWhyCardDesc(e.target.value)}
                  placeholder="Explain why clients prefer working with you..."
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-emerald-400 outline-none resize-none"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsWhyModalOpen(false)}
                className="px-4 py-2 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveWhyCard}
                className="px-5 py-2 rounded-xl bg-emerald-400 text-slate-950 font-bold text-xs"
              >
                Save Card
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
};
