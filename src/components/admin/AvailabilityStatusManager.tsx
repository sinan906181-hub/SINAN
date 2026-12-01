import React, { useState, useEffect } from 'react';
import {
  Plus,
  Check,
  Edit3,
  Trash2,
  MapPin,
  Clock,
  Radio,
  X,
  Save,
} from 'lucide-react';
import {
  AvailabilityStatusConfig,
  AvailabilityStatusItem,
  ToastMessage,
} from '../../types/admin';
import {
  getAvailabilityStatusConfig,
  saveAvailabilityStatusConfig,
  PORTFOLIO_UPDATED_EVENT,
} from '../../utils/portfolioManager';
import { soundManager } from '../../utils/audio';

interface AvailabilityStatusManagerProps {
  onToast?: (title: string, description?: string, type?: ToastMessage['type']) => void;
  compact?: boolean;
}

const COLOR_STYLES: Record<
  AvailabilityStatusItem['badgeColor'],
  {
    dot: string;
    ping: string;
    badge: string;
    borderActive: string;
    label: string;
  }
> = {
  lime: {
    dot: 'bg-[#a3e635]',
    ping: 'bg-[#a3e635]',
    badge: 'text-[#a3e635] bg-[#a3e635]/15 border-[#a3e635]/30',
    borderActive: 'border-[#a3e635]/50 bg-[#a3e635]/[0.06]',
    label: 'Lime (Available)',
  },
  amber: {
    dot: 'bg-amber-400',
    ping: 'bg-amber-400',
    badge: 'text-amber-300 bg-amber-400/15 border-amber-400/30',
    borderActive: 'border-amber-400/50 bg-amber-400/[0.06]',
    label: 'Amber (Limited)',
  },
  rose: {
    dot: 'bg-rose-400',
    ping: 'bg-rose-400',
    badge: 'text-rose-300 bg-rose-400/15 border-rose-400/30',
    borderActive: 'border-rose-400/50 bg-rose-400/[0.06]',
    label: 'Rose (Busy / Closed)',
  },
  sky: {
    dot: 'bg-sky-400',
    ping: 'bg-sky-400',
    badge: 'text-sky-300 bg-sky-400/15 border-sky-400/30',
    borderActive: 'border-sky-400/50 bg-sky-400/[0.06]',
    label: 'Sky (Custom / Info)',
  },
};

export const AvailabilityStatusManager: React.FC<AvailabilityStatusManagerProps> = ({
  onToast,
  compact = false,
}) => {
  const [config, setConfig] = useState<AvailabilityStatusConfig>(getAvailabilityStatusConfig);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [setActiveOnAdd, setSetActiveOnAdd] = useState(true);

  const [formState, setFormState] = useState<{
    headerLabel: string;
    badgeText: string;
    badgeColor: AvailabilityStatusItem['badgeColor'];
    locationText: string;
    responseTimeText: string;
    note: string;
  }>({
    headerLabel: 'AVAILABILITY STATUS // 2026',
    badgeText: '',
    badgeColor: 'lime',
    locationText: 'Malappuram District, Kerala, India',
    responseTimeText: 'Response Time: Within 2-4 hours (IST)',
    note: '',
  });

  useEffect(() => {
    const sync = () => {
      setConfig(getAvailabilityStatusConfig());
    };
    window.addEventListener(PORTFOLIO_UPDATED_EVENT, sync);
    return () => window.removeEventListener(PORTFOLIO_UPDATED_EVENT, sync);
  }, []);

  const activeStatus =
    config.statuses.find((s) => s.id === config.activeStatusId) || config.statuses[0];

  const handleSelectActive = (statusId: string) => {
    soundManager.playSuccess();
    const updated: AvailabilityStatusConfig = {
      ...config,
      activeStatusId: statusId,
    };
    setConfig(updated);
    saveAvailabilityStatusConfig(updated);
    const selected = updated.statuses.find((s) => s.id === statusId);
    onToast?.(
      'Contact Status Updated',
      `Live website status changed to "${selected?.badgeText || 'Updated'}".`,
      'success'
    );
  };

  const openAddForm = () => {
    soundManager.playPop();
    setEditingId(null);
    setSetActiveOnAdd(true);
    setFormState({
      headerLabel: activeStatus?.headerLabel || 'AVAILABILITY STATUS // 2026',
      badgeText: '',
      badgeColor: 'lime',
      locationText: activeStatus?.locationText || 'Malappuram District, Kerala, India',
      responseTimeText: activeStatus?.responseTimeText || 'Response Time: Within 2-4 hours (IST)',
      note: '',
    });
    setIsFormOpen(true);
  };

  const openEditForm = (item: AvailabilityStatusItem, e: React.MouseEvent) => {
    e.stopPropagation();
    soundManager.playPop();
    setEditingId(item.id);
    setFormState({
      headerLabel: item.headerLabel,
      badgeText: item.badgeText,
      badgeColor: item.badgeColor,
      locationText: item.locationText,
      responseTimeText: item.responseTimeText,
      note: item.note || '',
    });
    setIsFormOpen(true);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (config.statuses.length <= 1) {
      onToast?.('Cannot Delete', 'At least one availability status must remain.', 'warning');
      return;
    }
    soundManager.playPop();
    const remaining = config.statuses.filter((s) => s.id !== id);
    const updated: AvailabilityStatusConfig = {
      activeStatusId: config.activeStatusId === id ? remaining[0].id : config.activeStatusId,
      statuses: remaining,
    };
    setConfig(updated);
    saveAvailabilityStatusConfig(updated);
    onToast?.('Status Deleted', 'Availability status preset removed.', 'info');
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.badgeText.trim()) return;
    soundManager.playSuccess();

    if (editingId) {
      const updatedStatuses = config.statuses.map((s) =>
        s.id === editingId
          ? {
              ...s,
              headerLabel: formState.headerLabel.trim() || 'AVAILABILITY STATUS // 2026',
              badgeText: formState.badgeText.trim().toUpperCase(),
              badgeColor: formState.badgeColor,
              locationText: formState.locationText.trim(),
              responseTimeText: formState.responseTimeText.trim(),
              note: formState.note.trim(),
            }
          : s
      );
      const updated: AvailabilityStatusConfig = {
        ...config,
        statuses: updatedStatuses,
      };
      setConfig(updated);
      saveAvailabilityStatusConfig(updated);
      onToast?.('Status Updated', `"${formState.badgeText.trim()}" updated live.`, 'success');
    } else {
      const newId = 'status-' + Date.now();
      const newItem: AvailabilityStatusItem = {
        id: newId,
        headerLabel: formState.headerLabel.trim() || 'AVAILABILITY STATUS // 2026',
        badgeText: formState.badgeText.trim().toUpperCase(),
        badgeColor: formState.badgeColor,
        locationText: formState.locationText.trim() || 'Malappuram District, Kerala, India',
        responseTimeText:
          formState.responseTimeText.trim() || 'Response Time: Within 2-4 hours (IST)',
        note: formState.note.trim(),
      };
      const updated: AvailabilityStatusConfig = {
        activeStatusId: setActiveOnAdd ? newId : config.activeStatusId,
        statuses: [newItem, ...config.statuses],
      };
      setConfig(updated);
      saveAvailabilityStatusConfig(updated);
      onToast?.(
        'New Status Added',
        `"${newItem.badgeText}" ${setActiveOnAdd ? 'is now live on your Contact page' : 'saved to presets'}.`,
        'success'
      );
    }

    setIsFormOpen(false);
    setEditingId(null);
  };

  const activeStyle = COLOR_STYLES[activeStatus?.badgeColor || 'lime'];

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-5 shadow-xl">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#a3e635]/15 text-[#a3e635] border border-[#a3e635]/30">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <span>Live Contact Availability Status</span>
              <span
                className={`text-[10px] font-mono-code px-2 py-0.5 rounded-full border font-semibold transition-colors duration-200 ${activeStyle.badge}`}
              >
                {activeStatus?.badgeText}
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Add custom availability statuses or switch what visitors see on your Contact section.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={isFormOpen ? () => setIsFormOpen(false) : openAddForm}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#a3e635] hover:bg-[#bef264] text-slate-950 font-bold text-xs shadow-lg shadow-[#a3e635]/20 transition-all cursor-pointer shrink-0"
        >
          {isFormOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{isFormOpen ? 'Cancel' : 'Add New Status'}</span>
        </button>
      </div>

      {/* Add / Edit Status Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSaveForm}
          className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-[#a3e635]/30 space-y-4"
        >
          <div className="text-xs font-mono-code uppercase tracking-wider text-[#a3e635] font-bold">
            {editingId ? 'Edit Availability Status' : 'Create New Availability Status'}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">
                Status Badge Text *
              </label>
              <input
                type="text"
                required
                value={formState.badgeText}
                onChange={(e) => setFormState({ ...formState, badgeText: e.target.value })}
                placeholder="e.g. OPEN FOR WORK, AVAILABLE NOW, BUSY"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-white text-xs font-mono focus:border-[#a3e635] outline-none uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">
                Status Indicator Color
              </label>
              <select
                value={formState.badgeColor}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    badgeColor: e.target.value as AvailabilityStatusItem['badgeColor'],
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-xs font-mono focus:border-[#a3e635] outline-none"
              >
                <option value="lime">Lime Green (Available)</option>
                <option value="amber">Amber Yellow (Limited)</option>
                <option value="rose">Rose Red (Booked / Busy)</option>
                <option value="sky">Sky Blue (Info / Custom)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">
                Card Header Label
              </label>
              <input
                type="text"
                value={formState.headerLabel}
                onChange={(e) => setFormState({ ...formState, headerLabel: e.target.value })}
                placeholder="AVAILABILITY STATUS // 2026"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-white text-xs font-mono focus:border-[#a3e635] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">
                Location Text
              </label>
              <input
                type="text"
                value={formState.locationText}
                onChange={(e) => setFormState({ ...formState, locationText: e.target.value })}
                placeholder="Malappuram District, Kerala, India"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-white text-xs font-mono focus:border-[#a3e635] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">
                Response Time Text
              </label>
              <input
                type="text"
                value={formState.responseTimeText}
                onChange={(e) =>
                  setFormState({ ...formState, responseTimeText: e.target.value })
                }
                placeholder="Response Time: Within 2-4 hours (IST)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-white text-xs font-mono focus:border-[#a3e635] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">
                Custom Note (Optional)
              </label>
              <input
                type="text"
                value={formState.note}
                onChange={(e) => setFormState({ ...formState, note: e.target.value })}
                placeholder="e.g. Booking projects for next month"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 text-white text-xs font-mono focus:border-[#a3e635] outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            {!editingId && (
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={setActiveOnAdd}
                  onChange={(e) => setSetActiveOnAdd(e.target.checked)}
                  className="rounded border-white/20 accent-[#a3e635]"
                />
                <span>Make this status live immediately</span>
              </label>
            )}

            <button
              type="submit"
              className="ml-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#a3e635] hover:bg-[#bef264] text-slate-950 font-bold text-xs cursor-pointer transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{editingId ? 'Save Changes' : 'Save New Status'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Status Cards Grid */}
      <div
        className={`grid grid-cols-1 ${
          compact ? 'md:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-3'
        } gap-3`}
      >
        {config.statuses.map((item) => {
          const isActive = item.id === config.activeStatusId;
          const style = COLOR_STYLES[item.badgeColor || 'lime'];

          return (
            <div
              key={item.id}
              onClick={() => handleSelectActive(item.id)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer relative group flex flex-col justify-between gap-3 ${
                isActive
                  ? style.borderActive
                  : 'bg-white/[0.02] border-white/10 hover:border-white/25'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    {isActive && (
                      <span
                        className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${style.ping}`}
                      />
                    )}
                    <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${style.dot}`} />
                  </span>
                  <span
                    className={`text-[11px] font-mono-code px-2.5 py-0.5 rounded-full border font-semibold ${style.badge}`}
                  >
                    {item.badgeText}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => openEditForm(item, e)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    title="Edit status"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  {config.statuses.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => handleDelete(item.id, e)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      title="Delete status"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 text-[11px] font-mono-code text-slate-300">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider truncate">
                  {item.headerLabel}
                </div>
                <div className="flex items-center gap-1.5 truncate">
                  <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="truncate">{item.locationText}</span>
                </div>
                <div className="flex items-center gap-1.5 truncate text-slate-400">
                  <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="truncate">{item.responseTimeText}</span>
                </div>
                {item.note && (
                  <div className="text-[10px] text-slate-400 italic truncate pt-0.5">
                    "{item.note}"
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] font-mono-code">
                {isActive ? (
                  <span className="text-[#a3e635] font-bold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>Live on Contact Card</span>
                  </span>
                ) : (
                  <span className="text-slate-400 group-hover:text-white transition-colors">
                    Click to activate
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
