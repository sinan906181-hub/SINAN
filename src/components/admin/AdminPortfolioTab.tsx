import React, { useState } from 'react';
import {
  FolderKanban,
  Plus,
  Search,
  Star,
  ExternalLink,
  Github,
  Trash2,
  Edit3,
  MoveUp,
  MoveDown,
  Image as ImageIcon,
  Video,
  Eye,
  Check,
  X,
  Sparkles,
  Tag,
  Calendar,
  Layers,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { AdminProjectItem } from '../../types/admin';
import { getProjects, saveProjects } from '../../utils/portfolioManager';
import { soundManager } from '../../utils/audio';

interface AdminPortfolioTabProps {
  onToast: (title: string, desc?: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminPortfolioTab: React.FC<AdminPortfolioTabProps> = ({ onToast }) => {
  const [projects, setProjects] = useState<AdminProjectItem[]>(getProjects);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<AdminProjectItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form states
  const [formTitle, setFormTitle] = useState('');
  const [formTagline, setFormTagline] = useState('');
  const [formCategory, setFormCategory] = useState('Web');
  const [formDescription, setFormDescription] = useState('');
  const [formTags, setFormTags] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formVideoUrl, setFormVideoUrl] = useState('');
  const [formLiveUrl, setFormLiveUrl] = useState('');
  const [formGithubUrl, setFormGithubUrl] = useState('');
  const [formFeatured, setFormFeatured] = useState(false);
  const [formYear, setFormYear] = useState('2026');
  const [formRole, setFormRole] = useState('Full Stack & UI Designer');

  const categories = ['All', 'Web', 'AI', 'Design', 'Creative', 'Mobile'];

  const filteredProjects = projects
    .filter((p) => {
      const matchesSearch =
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      return matchesSearch && matchesCat;
    })
    .sort((a, b) => a.order - b.order);

  const openAddModal = () => {
    soundManager.playPop();
    setEditingProject(null);
    setFormTitle('');
    setFormTagline('');
    setFormCategory('Web');
    setFormDescription('');
    setFormTags('React, TypeScript, Tailwind');
    setFormImage('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop');
    setFormVideoUrl('');
    setFormLiveUrl('https://muhammedsinank.vercel.app/#projects');
    setFormGithubUrl('https://github.com/sinan906181-hub');
    setFormFeatured(true);
    setFormYear('2026');
    setFormRole('Lead Developer & UI Designer');
    setIsModalOpen(true);
  };

  const openEditModal = (p: AdminProjectItem) => {
    soundManager.playPop();
    setEditingProject(p);
    setFormTitle(p.title);
    setFormTagline(p.tagline || '');
    setFormCategory(p.category);
    setFormDescription(p.description);
    setFormTags(p.tags.join(', '));
    setFormImage(p.image);
    setFormVideoUrl(p.videoUrl || '');
    setFormLiveUrl(p.liveUrl || '');
    setFormGithubUrl(p.githubUrl || '');
    setFormFeatured(p.featured);
    setFormYear(p.year || '2026');
    setFormRole(p.role || 'Full Stack & UI Designer');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playSuccess();

    const tagArray = formTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingProject) {
      // Update existing
      const updated = projects.map((p) => {
        if (p.id === editingProject.id) {
          return {
            ...p,
            title: formTitle.trim() || 'Untitled Project',
            tagline: formTagline.trim(),
            category: formCategory,
            description: formDescription.trim(),
            tags: tagArray,
            image: formImage.trim(),
            videoUrl: formVideoUrl.trim() || undefined,
            liveUrl: formLiveUrl.trim(),
            githubUrl: formGithubUrl.trim(),
            featured: formFeatured,
            year: formYear.trim(),
            role: formRole.trim(),
          };
        }
        return p;
      });
      setProjects(updated);
      saveProjects(updated);
      onToast('Project Updated', `"${formTitle}" changes were saved.`, 'success');
    } else {
      // Create new
      const newProject: AdminProjectItem = {
        id: `proj-${Date.now()}`,
        title: formTitle.trim() || 'Untitled Project',
        tagline: formTagline.trim(),
        category: formCategory,
        description: formDescription.trim(),
        tags: tagArray,
        image: formImage.trim() || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop',
        videoUrl: formVideoUrl.trim() || undefined,
        liveUrl: formLiveUrl.trim(),
        githubUrl: formGithubUrl.trim(),
        featured: formFeatured,
        year: formYear.trim(),
        role: formRole.trim(),
        order: projects.length + 1,
        metrics: [
          { label: 'Latency', value: '<50ms' },
          { label: 'Satisfaction', value: '100%' },
        ],
        highlights: ['Engineered with React 19', 'Responsive tactile UI'],
      };
      const updated = [newProject, ...projects];
      setProjects(updated);
      saveProjects(updated);
      onToast('Project Created', `Added "${formTitle}" to your portfolio.`, 'success');
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    soundManager.playError();
    const updated = projects.filter((p) => p.id !== id);
    setProjects(updated);
    saveProjects(updated);
    setDeleteConfirmId(null);
    onToast('Project Removed', 'Project was deleted from portfolio.', 'info');
  };

  const toggleFeatured = (id: string) => {
    soundManager.playClick();
    const updated = projects.map((p) => {
      if (p.id === id) {
        return { ...p, featured: !p.featured };
      }
      return p;
    });
    setProjects(updated);
    saveProjects(updated);
  };

  const moveOrder = (index: number, direction: 'up' | 'down') => {
    soundManager.playClick();
    const newProjects = [...projects];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newProjects.length) return;

    const temp = newProjects[index];
    newProjects[index] = newProjects[targetIndex];
    newProjects[targetIndex] = temp;

    // Re-index orders
    const reindexed = newProjects.map((p, idx) => ({ ...p, order: idx + 1 }));
    setProjects(reindexed);
    saveProjects(reindexed);
  };

  return (
    <div className="space-y-6 select-none">
      {/* Top Header Summary & Action Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-amber-500/10 via-white/[0.02] to-lime-500/10 border border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shadow-lg">
            <FolderKanban className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black font-display text-white">
                Portfolio Management
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-xs font-mono font-bold">
                {projects.length} Total
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400">
              Add, edit, reorder, and showcase your live client projects, images, and videos.
            </p>
          </div>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-lime-400 hover:from-amber-300 hover:to-lime-300 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-amber-400/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add New Project</span>
        </button>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects by title, description or tag..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 focus:border-amber-400 outline-none text-white text-xs placeholder:text-slate-500 transition-colors"
          />
        </div>

        {/* Categories Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                soundManager.playPop();
                setSelectedCategory(cat);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-amber-400 text-slate-950 font-bold shadow-md shadow-amber-400/20'
                  : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid / List */}
      {filteredProjects.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white/[0.02] border border-white/10">
          <FolderKanban className="w-12 h-12 text-slate-500 mx-auto mb-3 opacity-60" />
          <h3 className="text-base font-bold text-white mb-1">No Projects Found</h3>
          <p className="text-xs text-slate-400 mb-4">
            Try adjusting your search criteria or add your first project.
          </p>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Create Project</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((p, index) => (
            <div
              key={p.id}
              className="group relative rounded-3xl bg-[#0c101a] border border-white/10 hover:border-amber-400/40 transition-all duration-300 overflow-hidden flex flex-col justify-between shadow-xl"
            >
              {/* Top Image Preview Banner */}
              <div className="relative h-48 w-full overflow-hidden bg-black">
                <img
                  src={p.image}
                  alt={p.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0c101a] via-transparent to-black/60" />

                {/* Top Badges */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md border border-white/15 text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider">
                    {p.category}
                  </span>

                  <button
                    onClick={() => toggleFeatured(p.id)}
                    title={p.featured ? 'Featured on Homepage' : 'Mark as Featured'}
                    className={`p-2 rounded-xl backdrop-blur-md border transition-all cursor-pointer ${
                      p.featured
                        ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-lg shadow-amber-400/40'
                        : 'bg-black/60 text-slate-400 border-white/10 hover:text-white'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>

                {/* Order & Video Indicator */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-white/70 bg-black/60 px-2 py-0.5 rounded-md">
                    Order #{p.order}
                  </span>
                  {p.videoUrl && (
                    <span className="flex items-center gap-1 text-[10px] font-mono text-rose-400 bg-rose-500/20 border border-rose-500/30 px-2 py-0.5 rounded-md">
                      <Video className="w-3 h-3" />
                      <span>Video</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-display font-extrabold text-lg text-white group-hover:text-amber-400 transition-colors line-clamp-1">
                    {p.title}
                  </h3>
                  {p.tagline && (
                    <p className="text-xs font-mono text-slate-400 line-clamp-1 mt-0.5">
                      {p.tagline}
                    </p>
                  )}
                  <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                    {p.description}
                  </p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {p.tags.slice(0, 3).map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/5 text-[10px] font-mono text-slate-300"
                      >
                        #{tag}
                      </span>
                    ))}
                    {p.tags.length > 3 && (
                      <span className="text-[10px] font-mono text-slate-500 self-center">
                        +{p.tags.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Actions & Reorder Buttons */}
                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                  {/* Reorder Buttons */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => moveOrder(index, 'up')}
                      disabled={index === 0}
                      title="Move Up"
                      className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
                    >
                      <MoveUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => moveOrder(index, 'down')}
                      disabled={index === projects.length - 1}
                      title="Move Down"
                      className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
                    >
                      <MoveDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Edit & Delete Action Buttons */}
                  <div className="flex items-center gap-1.5">
                    {p.liveUrl && (
                      <a
                        href={p.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        title="Open Live Preview"
                        className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] text-slate-300 hover:text-white transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      onClick={() => openEditModal(p)}
                      title="Edit Project"
                      className="p-2 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 text-amber-400 border border-amber-400/20 transition-all cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(p.id)}
                      title="Delete Project"
                      className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-[#0c101a] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-400 flex items-center justify-center">
                  <FolderKanban className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-white">
                    {editingProject ? 'Edit Project' : 'Create New Project'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Fill in project details, images, and live deployment links.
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. NeuralFlow Studio"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Category *
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#080b12] border border-white/10 text-white text-xs focus:border-amber-400 outline-none"
                  >
                    <option value="Web">Web Development</option>
                    <option value="AI">AI & Machine Learning</option>
                    <option value="Design">UI/UX & Design System</option>
                    <option value="Creative">Creative & Video</option>
                    <option value="Mobile">Mobile Application</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Tagline / Subtitle
                </label>
                <input
                  type="text"
                  value={formTagline}
                  onChange={(e) => setFormTagline(e.target.value)}
                  placeholder="e.g. Next-generation workspace for multimodal AI generation"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Comprehensive description of the challenge, solution, and impact..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Technology Tags (Comma Separated)
                </label>
                <input
                  type="text"
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  placeholder="React 19, TypeScript, Gemini API, Tailwind CSS"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Image URL (Unsplash or CDN)
                  </label>
                  <input
                    type="url"
                    value={formImage}
                    onChange={(e) => setFormImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Video URL (YouTube or MP4 - Optional)
                  </label>
                  <input
                    type="url"
                    value={formVideoUrl}
                    onChange={(e) => setFormVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Live Demo Link
                  </label>
                  <input
                    type="url"
                    value={formLiveUrl}
                    onChange={(e) => setFormLiveUrl(e.target.value)}
                    placeholder="https://myproject.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    GitHub Repository
                  </label>
                  <input
                    type="url"
                    value={formGithubUrl}
                    onChange={(e) => setFormGithubUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-amber-400 outline-none"
                  />
                </div>
              </div>

              {/* Featured toggle & Year */}
              <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formFeatured}
                    onChange={(e) => setFormFeatured(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-400 focus:ring-0 accent-amber-400"
                  />
                  <span className="text-xs font-medium text-white">
                    Feature prominently on home showcase
                  </span>
                </label>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-400">Year:</span>
                  <input
                    type="text"
                    value={formYear}
                    onChange={(e) => setFormYear(e.target.value)}
                    className="w-16 px-2 py-1 rounded-lg bg-black/40 border border-white/10 text-center text-xs font-mono text-white"
                  />
                </div>
              </div>

              {/* Form buttons */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-lime-400 hover:from-amber-300 hover:to-lime-300 text-slate-950 font-bold text-xs shadow-lg shadow-amber-400/20 transition-all cursor-pointer"
                >
                  {editingProject ? 'Save Changes' : 'Create Project'}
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
              <h3 className="font-bold text-base text-white">Delete Project?</h3>
              <p className="text-xs text-slate-400 mt-1">
                Are you sure you want to remove this project from your portfolio? This action cannot be undone.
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
                className="px-5 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs shadow-lg shadow-rose-500/20"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
