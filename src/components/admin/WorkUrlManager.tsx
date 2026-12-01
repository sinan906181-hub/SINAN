import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Link2,
  Plus,
  ExternalLink,
  Edit3,
  Trash2,
  Globe,
  Check,
  X,
  Save,
  RefreshCw,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { ToastMessage, WorkUrlItem } from '../../types/admin';
import {
  getWorkUrls,
  saveWorkUrls,
  isSafeHttpUrl,
  extractFallbackTitleFromUrl,
  PORTFOLIO_UPDATED_EVENT,
} from '../../utils/portfolioManager';
import { soundManager } from '../../utils/audio';

interface WorkUrlManagerProps {
  onToast?: (title: string, description?: string, type?: ToastMessage['type']) => void;
}

interface MetadataFetchResult {
  title: string;
  description: string;
  image: string;
  metadataFetched: boolean;
}

const fetchUrlMetadata = async (url: string): Promise<MetadataFetchResult> => {
  const fallbackTitle = extractFallbackTitleFromUrl(url);
  try {
    const res = await fetch('/api/work-metadata', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    if (!res.ok) {
      return { title: fallbackTitle, description: '', image: '', metadataFetched: false };
    }
    const data = await res.json();
    return {
      title: (typeof data.title === 'string' && data.title.trim()) || fallbackTitle,
      description: typeof data.description === 'string' ? data.description.trim() : '',
      image: typeof data.image === 'string' && isSafeHttpUrl(data.image) ? data.image.trim() : '',
      metadataFetched: Boolean(data.ok && !data.fallback),
    };
  } catch {
    return { title: fallbackTitle, description: '', image: '', metadataFetched: false };
  }
};

export const WorkUrlManager: React.FC<WorkUrlManagerProps> = ({ onToast }) => {
  const [items, setItems] = useState<WorkUrlItem[]>(getWorkUrls);
  const [urlInput, setUrlInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // Edit modal / inline state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editImage, setEditImage] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [isRefetching, setIsRefetching] = useState(false);
  const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const sync = () => {
      setItems(getWorkUrls());
    };
    window.addEventListener(PORTFOLIO_UPDATED_EVENT, sync);
    return () => window.removeEventListener(PORTFOLIO_UPDATED_EVENT, sync);
  }, []);

  const persist = (nextItems: WorkUrlItem[]) => {
    setItems(nextItems);
    saveWorkUrls(nextItems);
  };

  const handleAddWork = async () => {
    const raw = urlInput.trim();
    if (!raw) {
      setValidationError('Please paste a project or work URL.');
      return;
    }

    if (!isSafeHttpUrl(raw)) {
      soundManager.playPop();
      setValidationError('Enter a valid web URL starting with https:// or http:// (e.g. https://example.com).');
      onToast?.('Invalid URL', 'Please enter a valid http:// or https:// web URL.', 'error');
      return;
    }

    setValidationError(null);
    setIsAdding(true);
    soundManager.playClick();

    const meta = await fetchUrlMetadata(raw);
    const now = new Date().toISOString();

    const newItem: WorkUrlItem = {
      id: 'work-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      url: raw,
      title: meta.title,
      description: meta.description,
      image: meta.image,
      enabled: true,
      metadataFetched: meta.metadataFetched,
      createdAt: now,
      updatedAt: now,
    };

    persist([newItem, ...items]);
    setUrlInput('');
    setIsAdding(false);
    soundManager.playSuccess();
    onToast?.(
      'Work URL Added',
      `"${newItem.title}" is now live on your public Work / Projects section.`,
      'success'
    );
  };

  const handleToggleEnabled = (id: string) => {
    soundManager.playPop();
    const updated = items.map((item) =>
      item.id === id
        ? { ...item, enabled: !item.enabled, updatedAt: new Date().toISOString() }
        : item
    );
    persist(updated);
    const changed = updated.find((i) => i.id === id);
    onToast?.(
      changed?.enabled ? 'Work Enabled' : 'Work Disabled',
      changed?.enabled
        ? `"${changed.title}" is now visible on the public website.`
        : `"${changed?.title}" has been hidden from the public website.`,
      'info'
    );
  };

  const handleDelete = (id: string) => {
    soundManager.playPop();
    const target = items.find((i) => i.id === id);
    const updated = items.filter((item) => item.id !== id);
    persist(updated);
    if (editingId === id) setEditingId(null);
    onToast?.('Work Removed', `"${target?.title || 'Work link'}" deleted.`, 'info');
  };

  const startEditing = (item: WorkUrlItem) => {
    soundManager.playPop();
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditUrl(item.url);
    setEditDescription(item.description || '');
    setEditImage(item.image || '');
    setEditError(null);
  };

  const handleRefetchEditMetadata = async () => {
    const trimmedUrl = editUrl.trim();
    if (!isSafeHttpUrl(trimmedUrl)) {
      setEditError('Enter a valid public https:// or http:// URL first.');
      return;
    }
    setEditError(null);
    setIsRefetching(true);
    const meta = await fetchUrlMetadata(trimmedUrl);
    setEditTitle(meta.title);
    setEditDescription(meta.description);
    setEditImage(meta.image);
    setIsRefetching(false);
    soundManager.playPop();
  };

  const handleSaveEdit = () => {
    if (!editingId) return;
    const trimmedUrl = editUrl.trim();
    const trimmedImage = editImage.trim();

    if (!isSafeHttpUrl(trimmedUrl)) {
      setEditError('Please enter a valid web URL starting with https:// or http://.');
      return;
    }

    if (trimmedImage && !isSafeHttpUrl(trimmedImage)) {
      setEditError('Thumbnail image URL must start with https:// or http://.');
      return;
    }

    const updated = items.map((item) =>
      item.id === editingId
        ? {
            ...item,
            url: trimmedUrl,
            title: editTitle.trim() || extractFallbackTitleFromUrl(trimmedUrl),
            description: editDescription.trim(),
            image: trimmedImage,
            updatedAt: new Date().toISOString(),
          }
        : item
    );

    persist(updated);
    setFailedThumbs((prev) => {
      if (!prev[editingId]) return prev;
      const next = { ...prev };
      delete next[editingId];
      return next;
    });
    setEditingId(null);
    setEditError(null);
    soundManager.playSuccess();
    onToast?.('Work Updated', 'Changes synced live with your public portfolio.', 'success');
  };

  const enabledCount = items.filter((i) => i.enabled).length;

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-[#0c101a] border border-white/10 space-y-5 shadow-xl">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#a3e635]/15 text-[#a3e635] border border-[#a3e635]/30">
            <Link2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-white flex flex-wrap items-center gap-2">
              <span>Work / Project URL</span>
              <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full border font-semibold text-[#a3e635] bg-[#a3e635]/15 border-[#a3e635]/30">
                {enabledCount} Live / {items.length} Total
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Paste any live work or project URL to publish a dynamic card on your portfolio instantly.
            </p>
          </div>
        </div>
      </div>

      {/* Add Work URL Input Bar */}
      <div className="space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="url"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (validationError) setValidationError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddWork();
                }
              }}
              placeholder="Paste project or work URL..."
              aria-label="Work or Project URL"
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-black/40 border border-white/15 focus:border-[#a3e635] focus:ring-2 focus:ring-[#a3e635]/20 text-white placeholder:text-slate-500 text-xs sm:text-sm font-mono outline-none transition-colors"
            />
          </div>

          <button
            type="button"
            disabled={isAdding}
            onClick={handleAddWork}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#a3e635] hover:bg-[#bef264] disabled:opacity-60 text-slate-950 font-display font-black text-xs uppercase tracking-wider shadow-lg shadow-[#a3e635]/20 transition-colors cursor-pointer shrink-0"
          >
            {isAdding ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Adding...</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Add Work</span>
              </>
            )}
          </button>
        </div>

        {validationError && (
          <div className="flex items-center gap-2 text-xs font-mono text-rose-400 px-1">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}
      </div>

      {/* Saved Work URLs List */}
      {items.length === 0 ? (
        <div className="p-6 rounded-2xl bg-white/[0.02] border border-dashed border-white/10 text-center space-y-1.5">
          <div className="text-xs font-mono text-slate-300 font-semibold">
            No Work / Project URLs Added Yet
          </div>
          <p className="text-[11px] text-slate-500">
            Paste a valid web link above and click &ldquo;Add Work&rdquo; to display it in your public Work section.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {items.map((item) => {
              const isEditing = editingId === item.id;

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className={`p-4 rounded-2xl border transition-colors ${
                    item.enabled
                      ? 'bg-white/[0.02] border-white/10 hover:border-[#a3e635]/35'
                      : 'bg-white/[0.01] border-white/5 opacity-70'
                  }`}
                >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-[#a3e635] font-bold uppercase tracking-wider">
                        Edit Work / Project Link
                      </span>
                      <button
                        type="button"
                        onClick={handleRefetchEditMetadata}
                        disabled={isRefetching}
                        className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 cursor-pointer transition-colors"
                      >
                        <RefreshCw className={`w-3 h-3 ${isRefetching ? 'animate-spin' : ''}`} />
                        <span>Refresh Metadata</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">
                          Project Title
                        </label>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          placeholder="Project title"
                          className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 focus:border-[#a3e635] text-white text-xs outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">
                          Work / Project URL
                        </label>
                        <input
                          type="url"
                          value={editUrl}
                          onChange={(e) => setEditUrl(e.target.value)}
                          placeholder="https://..."
                          className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 focus:border-[#a3e635] text-white text-xs font-mono outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">
                          Thumbnail Image URL (Optional)
                        </label>
                        <input
                          type="url"
                          value={editImage}
                          onChange={(e) => setEditImage(e.target.value)}
                          placeholder="https://.../preview.jpg"
                          className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 focus:border-[#a3e635] text-white text-xs font-mono outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">
                          Description (Optional)
                        </label>
                        <input
                          type="text"
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          placeholder="Short project summary..."
                          className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 focus:border-[#a3e635] text-white text-xs outline-none"
                        />
                      </div>
                    </div>

                    {editError && (
                      <div className="flex items-center gap-1.5 text-xs font-mono text-rose-400">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{editError}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold cursor-pointer transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveEdit}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#a3e635] hover:bg-[#bef264] text-slate-950 text-xs font-bold cursor-pointer transition-colors"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Left: Preview Thumb & Info */}
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-16 h-12 rounded-xl bg-black/50 border border-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                        {item.image && isSafeHttpUrl(item.image) && !failedThumbs[item.id] ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedThumbs((prev) => ({ ...prev, [item.id]: true }))
                            }
                          />
                        ) : (
                          <Globe className="w-5 h-5 text-[#a3e635]/80" />
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-display font-bold text-sm text-white truncate">
                            {item.title}
                          </h4>
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                              item.enabled
                                ? 'bg-[#a3e635]/15 text-[#a3e635] border-[#a3e635]/30'
                                : 'bg-white/5 text-slate-400 border-white/10'
                            }`}
                          >
                            {item.enabled ? 'Enabled' : 'Disabled'}
                          </span>
                        </div>

                        <a
                          href={isSafeHttpUrl(item.url) ? item.url : '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono text-[#a3e635]/85 hover:text-[#a3e635] inline-flex items-center gap-1 max-w-full truncate"
                        >
                          <span className="truncate">{item.url}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>

                        {item.description && (
                          <p className="text-[11px] text-slate-400 line-clamp-1">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right Controls: Toggle, Edit, Delete */}
                    <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
                      {/* Enable / Disable Toggle */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={item.enabled}
                        aria-label={item.enabled ? `Disable ${item.title}` : `Enable ${item.title}`}
                        onClick={() => handleToggleEnabled(item.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors cursor-pointer ${
                          item.enabled
                            ? 'bg-[#a3e635] border-[#a3e635]'
                            : 'bg-white/10 border-white/15'
                        }`}
                        title={item.enabled ? 'Disable public visibility' : 'Enable public visibility'}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                            item.enabled
                              ? 'translate-x-6 bg-slate-950'
                              : 'translate-x-1 bg-slate-300'
                          }`}
                        />
                      </button>

                      {/* Edit Button */}
                      <button
                        type="button"
                        onClick={() => startEditing(item)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
                        title="Edit Work URL"
                        aria-label={`Edit ${item.title}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete Button */}
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/15 text-slate-300 hover:text-rose-400 border border-white/10 hover:border-rose-500/30 transition-colors cursor-pointer"
                        title="Delete Work URL"
                        aria-label={`Delete ${item.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
