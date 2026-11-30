import React, { useState } from 'react';
import {
  Sparkles,
  Plus,
  Trash2,
  Edit3,
  MoveUp,
  MoveDown,
  Check,
  X,
  Code2,
  Layout,
  Palette,
  Video,
  Cpu,
  Boxes,
  Zap,
  Globe,
  Activity,
  Layers,
  Power,
} from 'lucide-react';
import { AdminServiceItem } from '../../types/admin';
import { getServices, saveServices } from '../../utils/portfolioManager';
import { soundManager } from '../../utils/audio';

interface AdminServicesTabProps {
  onToast: (title: string, desc?: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminServicesTab: React.FC<AdminServicesTabProps> = ({ onToast }) => {
  const [services, setServices] = useState<AdminServiceItem[]>(getServices);

  // Modal & form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<AdminServiceItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [formNum, setFormNum] = useState('01');
  const [formTitle, setFormTitle] = useState('');
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formDeliverables, setFormDeliverables] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formIconName, setFormIconName] = useState('Code2');
  const [formEnabled, setFormEnabled] = useState(true);

  const availableIcons = [
    { name: 'Code2', label: 'Code & Web', icon: Code2 },
    { name: 'Layout', label: 'UI / UX Design', icon: Layout },
    { name: 'Palette', label: 'Brand & Creative', icon: Palette },
    { name: 'Video', label: 'Video & Motion', icon: Video },
    { name: 'Cpu', label: 'AI & Systems', icon: Cpu },
    { name: 'Zap', label: 'Performance', icon: Zap },
    { name: 'Globe', label: 'Global / SEO', icon: Globe },
    { name: 'Boxes', label: 'Full Product', icon: Boxes },
  ];

  const openAddModal = () => {
    soundManager.playPop();
    setEditingService(null);
    const nextNum = (services.length + 1).toString().padStart(2, '0');
    setFormNum(nextNum);
    setFormTitle('');
    setFormSubtitle('');
    setFormDescription('');
    setFormDeliverables('High Performance, Modern UI, API Integrations, Responsive Design');
    setFormImage('https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop');
    setFormIconName('Code2');
    setFormEnabled(true);
    setIsModalOpen(true);
  };

  const openEditModal = (s: AdminServiceItem) => {
    soundManager.playPop();
    setEditingService(s);
    setFormNum(s.num);
    setFormTitle(s.title);
    setFormSubtitle(s.subtitle);
    setFormDescription(s.description);
    setFormDeliverables(s.deliverables.join(', '));
    setFormImage(s.image);
    setFormIconName(s.iconName);
    setFormEnabled(s.enabled);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playSuccess();

    const delivs = formDeliverables
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);

    if (editingService) {
      const updated = services.map((s) => {
        if (s.id === editingService.id) {
          return {
            ...s,
            num: formNum,
            title: formTitle.trim(),
            subtitle: formSubtitle.trim(),
            description: formDescription.trim(),
            deliverables: delivs,
            image: formImage.trim(),
            iconName: formIconName,
            enabled: formEnabled,
          };
        }
        return s;
      });
      setServices(updated);
      saveServices(updated);
      onToast('Service Updated', `"${formTitle}" service configuration saved.`, 'success');
    } else {
      const newService: AdminServiceItem = {
        id: `srv-${Date.now()}`,
        num: formNum,
        title: formTitle.trim() || 'New Service',
        subtitle: formSubtitle.trim(),
        description: formDescription.trim(),
        deliverables: delivs,
        image: formImage.trim() || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop',
        iconName: formIconName,
        order: services.length + 1,
        enabled: formEnabled,
      };
      const updated = [...services, newService];
      setServices(updated);
      saveServices(updated);
      onToast('Service Created', `Added "${formTitle}" to your active offerings.`, 'success');
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    soundManager.playError();
    const updated = services.filter((s) => s.id !== id);
    setServices(updated);
    saveServices(updated);
    setDeleteConfirmId(null);
    onToast('Service Deleted', 'Service was removed.', 'info');
  };

  const toggleServiceEnabled = (id: string) => {
    soundManager.playClick();
    const updated = services.map((s) => {
      if (s.id === id) {
        return { ...s, enabled: !s.enabled };
      }
      return s;
    });
    setServices(updated);
    saveServices(updated);
    onToast('Status Updated', 'Service visibility updated on portfolio.', 'info');
  };

  const moveOrder = (index: number, direction: 'up' | 'down') => {
    soundManager.playClick();
    const newServices = [...services];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newServices.length) return;

    const temp = newServices[index];
    newServices[index] = newServices[targetIndex];
    newServices[targetIndex] = temp;

    const reindexed = newServices.map((s, idx) => ({
      ...s,
      order: idx + 1,
      num: (idx + 1).toString().padStart(2, '0'),
    }));
    setServices(reindexed);
    saveServices(reindexed);
  };

  const renderIcon = (name: string) => {
    switch (name) {
      case 'Layout':
        return <Layout className="w-5 h-5" />;
      case 'Palette':
        return <Palette className="w-5 h-5" />;
      case 'Video':
        return <Video className="w-5 h-5" />;
      case 'Cpu':
        return <Cpu className="w-5 h-5" />;
      case 'Zap':
        return <Zap className="w-5 h-5" />;
      case 'Globe':
        return <Globe className="w-5 h-5" />;
      case 'Boxes':
        return <Boxes className="w-5 h-5" />;
      default:
        return <Code2 className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6 select-none">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-sky-500/10 via-white/[0.02] to-amber-500/10 border border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center shadow-lg">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black font-display text-white">
                Services Management
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-sky-400/20 text-sky-300 text-xs font-mono font-bold">
                {services.filter((s) => s.enabled).length} Active / {services.length} Total
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400">
              Configure and reorder service cards, descriptions, deliverables, and icons.
            </p>
          </div>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-sky-400 to-amber-400 hover:from-sky-300 hover:to-amber-300 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-sky-400/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add New Service</span>
        </button>
      </div>

      {/* Services List */}
      <div className="space-y-4">
        {services.map((s, index) => (
          <div
            key={s.id}
            className={`p-5 sm:p-6 rounded-3xl border transition-all duration-300 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 ${
              s.enabled
                ? 'bg-[#0c101a] border-white/10 hover:border-sky-400/30 shadow-xl'
                : 'bg-[#0c101a]/50 border-white/5 opacity-60'
            }`}
          >
            {/* Left Image & Number */}
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-black shrink-0 border border-white/15">
                <img
                  src={s.image}
                  alt={s.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop';
                  }}
                />
                <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/80 font-mono text-[10px] font-bold text-amber-400">
                  {s.num}
                </span>
              </div>

              <div>
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
                    {renderIcon(s.iconName)}
                  </div>
                  <h3 className="font-display font-extrabold text-base sm:text-lg text-white">
                    {s.title}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      s.enabled
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    {s.enabled ? 'ACTIVE' : 'DISABLED'}
                  </span>
                </div>
                <p className="text-xs font-mono text-sky-300/80 mt-1">
                  {s.subtitle}
                </p>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl line-clamp-2 leading-relaxed">
                  {s.description}
                </p>

                {/* Deliverables tags */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {s.deliverables.map((d, dIdx) => (
                    <span
                      key={dIdx}
                      className="px-2 py-0.5 rounded-md bg-white/[0.04] text-[10px] font-mono text-slate-300 border border-white/5"
                    >
                      • {d}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Action Controls */}
            <div className="flex items-center gap-2 self-end lg:self-center">
              {/* Order buttons */}
              <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
                <button
                  onClick={() => moveOrder(index, 'up')}
                  disabled={index === 0}
                  title="Move Up"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                >
                  <MoveUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => moveOrder(index, 'down')}
                  disabled={index === services.length - 1}
                  title="Move Down"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                >
                  <MoveDown className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Enable / Disable toggle button */}
              <button
                onClick={() => toggleServiceEnabled(s.id)}
                title={s.enabled ? 'Disable Service' : 'Enable Service'}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                  s.enabled
                    ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                    : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border-rose-500/30'
                }`}
              >
                <Power className="w-4 h-4" />
              </button>

              {/* Edit button */}
              <button
                onClick={() => openEditModal(s)}
                title="Edit Service"
                className="p-2.5 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 text-amber-400 border border-amber-400/30 transition-all cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
              </button>

              {/* Delete button */}
              <button
                onClick={() => setDeleteConfirmId(s.id)}
                title="Delete Service"
                className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-all cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-xl bg-[#0c101a] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-400/20 text-sky-400 flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-white">
                    {editingService ? 'Edit Service' : 'Add New Service'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Customize the service card, deliverables, and display order.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Number
                  </label>
                  <input
                    type="text"
                    required
                    value={formNum}
                    onChange={(e) => setFormNum(e.target.value)}
                    placeholder="01"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs text-center font-mono focus:border-sky-400 outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Service Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. FULL-STACK WEB DEVELOPMENT"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-sky-400 outline-none uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Subtitle / Specialization
                </label>
                <input
                  type="text"
                  value={formSubtitle}
                  onChange={(e) => setFormSubtitle(e.target.value)}
                  placeholder="e.g. Production SPAs, Next.js Platforms & Performance Architecture"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-sky-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Detailed Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Explain the workflow, deliverables, and competitive advantages..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-sky-400 outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Deliverables (Comma-Separated Bullets)
                </label>
                <input
                  type="text"
                  value={formDeliverables}
                  onChange={(e) => setFormDeliverables(e.target.value)}
                  placeholder="Custom Web Apps, Next.js & React 19, E-Commerce, SEO Dominance"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-sky-400 outline-none"
                />
              </div>

              {/* Icon selector */}
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-2">
                  Service Icon Badge
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {availableIcons.map((ic) => {
                    const IconComp = ic.icon;
                    const isSelected = formIconName === ic.name;
                    return (
                      <button
                        key={ic.name}
                        type="button"
                        onClick={() => setFormIconName(ic.name)}
                        className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-sky-400/20 border-sky-400 text-sky-300 shadow-md'
                            : 'bg-white/[0.03] border-white/5 text-slate-400 hover:text-white hover:bg-white/[0.06]'
                        }`}
                      >
                        <IconComp className="w-4 h-4" />
                        <span className="text-[10px] font-mono">{ic.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  value={formImage}
                  onChange={(e) => setFormImage(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-sky-400 outline-none"
                />
              </div>

              {/* Enabled toggle */}
              <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                <span className="text-xs text-white font-medium">
                  Service Status on Website
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formEnabled}
                    onChange={(e) => setFormEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                </label>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-amber-400 hover:from-sky-300 hover:to-amber-300 text-slate-950 font-bold text-xs shadow-lg shadow-sky-400/20 transition-all cursor-pointer"
                >
                  {editingService ? 'Save Changes' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM DIALOG */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0c101a] border border-rose-500/30 rounded-3xl p-6 max-w-sm w-full text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Delete Service?</h3>
              <p className="text-xs text-slate-400 mt-1">
                Are you sure you want to delete this service? It will be removed from your website offerings.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-5 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs"
              >
                Delete Service
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
