import React, { useState } from 'react';
import {
  Wrench,
  Plus,
  Trash2,
  Edit3,
  Search,
  Code2,
  FileCode,
  Layout,
  Figma,
  Video,
  Cpu,
  Palette,
  Check,
  X,
  Sparkles,
} from 'lucide-react';
import { AdminSkillItem } from '../../types/admin';
import { getSkills, saveSkills } from '../../utils/portfolioManager';
import { soundManager } from '../../utils/audio';

interface AdminSkillsTabProps {
  onToast: (title: string, desc?: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminSkillsTab: React.FC<AdminSkillsTabProps> = ({ onToast }) => {
  const [skills, setSkills] = useState<AdminSkillItem[]>(getSkills);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('All');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<AdminSkillItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<'Code' | 'Design' | 'Motion' | 'AI' | 'Backend' | 'Tools'>('Code');
  const [formExperience, setFormExperience] = useState('Core Weapon');
  const [formDesc, setFormDesc] = useState('');
  const [formTag, setFormTag] = useState('#Frontend');
  const [formLevel, setFormLevel] = useState(90);
  const [formTools, setFormTools] = useState('React, Next.js, Vite');
  const [formIconName, setFormIconName] = useState('Code2');

  const categories = ['All', 'Code', 'Design', 'Motion', 'AI', 'Backend', 'Tools'];

  const filteredSkills = skills.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.tools.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCat = selectedCat === 'All' || s.category === selectedCat;
    return matchesSearch && matchesCat;
  });

  const openAddModal = () => {
    soundManager.playPop();
    setEditingSkill(null);
    setFormName('');
    setFormCategory('Code');
    setFormExperience('Core Weapon');
    setFormDesc('');
    setFormTag('#Frontend');
    setFormLevel(90);
    setFormTools('React 19, TypeScript, Next.js');
    setFormIconName('Code2');
    setIsModalOpen(true);
  };

  const openEditModal = (s: AdminSkillItem) => {
    soundManager.playPop();
    setEditingSkill(s);
    setFormName(s.name);
    setFormCategory(s.category);
    setFormExperience(s.experience);
    setFormDesc(s.desc);
    setFormTag(s.tag);
    setFormLevel(s.level || 90);
    setFormTools(s.tools.join(', '));
    setFormIconName(s.iconName);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playSuccess();

    const toolArr = formTools
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingSkill) {
      const updated = skills.map((s) => {
        if (s.id === editingSkill.id) {
          return {
            ...s,
            name: formName.trim(),
            category: formCategory,
            experience: formExperience.trim(),
            desc: formDesc.trim(),
            tag: formTag.trim(),
            level: Number(formLevel),
            tools: toolArr,
            iconName: formIconName,
          };
        }
        return s;
      });
      setSkills(updated);
      saveSkills(updated);
      onToast('Skill Updated', `"${formName}" skill was saved.`, 'success');
    } else {
      const newSkill: AdminSkillItem = {
        id: `sk-${Date.now()}`,
        name: formName.trim() || 'New Skill',
        category: formCategory,
        experience: formExperience.trim() || 'Proficient',
        desc: formDesc.trim(),
        tag: formTag.trim() || '#Skill',
        level: Number(formLevel),
        tools: toolArr,
        iconName: formIconName,
        featured: true,
      };
      const updated = [...skills, newSkill];
      setSkills(updated);
      saveSkills(updated);
      onToast('Skill Added', `"${formName}" added to skill matrix.`, 'success');
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    soundManager.playError();
    const updated = skills.filter((s) => s.id !== id);
    setSkills(updated);
    saveSkills(updated);
    setDeleteConfirmId(null);
    onToast('Skill Removed', 'Skill removed from matrix.', 'info');
  };

  const renderIcon = (name: string) => {
    switch (name) {
      case 'FileCode':
        return <FileCode className="w-5 h-5 text-indigo-400" />;
      case 'Palette':
        return <Palette className="w-5 h-5 text-pink-400" />;
      case 'Figma':
        return <Figma className="w-5 h-5 text-purple-400" />;
      case 'Layout':
        return <Layout className="w-5 h-5 text-emerald-400" />;
      case 'Video':
        return <Video className="w-5 h-5 text-rose-400" />;
      case 'Cpu':
        return <Cpu className="w-5 h-5 text-sky-400" />;
      case 'Sparkles':
        return <Sparkles className="w-5 h-5 text-[#a3e635]" />;
      default:
        return <Code2 className="w-5 h-5 text-amber-400" />;
    }
  };

  return (
    <div className="space-y-6 select-none">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-purple-500/10 via-white/[0.02] to-amber-500/10 border border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center shadow-lg">
            <Wrench className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black font-display text-white">
                Skills Management
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-purple-400/20 text-purple-300 text-xs font-mono font-bold">
                {skills.length} Total Skills
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400">
              Manage your engineering tools, software proficiency levels, categories, and tags.
            </p>
          </div>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-400 to-amber-400 hover:from-purple-300 hover:to-amber-300 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-purple-400/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add New Skill</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search skills by name, desc, or tool..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 focus:border-purple-400 outline-none text-white text-xs placeholder:text-slate-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                soundManager.playPop();
                setSelectedCat(cat);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                selectedCat === cat
                  ? 'bg-purple-400 text-slate-950 font-bold shadow-md shadow-purple-400/20'
                  : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Skills Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredSkills.map((sk) => (
          <div
            key={sk.id}
            className="p-5 rounded-3xl bg-[#0c101a] border border-white/10 hover:border-purple-400/40 transition-all duration-300 flex flex-col justify-between space-y-4 shadow-xl group"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0">
                    {renderIcon(sk.iconName)}
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-white group-hover:text-purple-300 transition-colors">
                      {sk.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-300 border border-purple-500/20">
                        {sk.category}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {sk.experience}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditModal(sk)}
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirmId(sk.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-white/5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-400 mt-3 line-clamp-2 leading-relaxed">
                {sk.desc}
              </p>

              {/* Tools Tags */}
              <div className="flex flex-wrap gap-1 mt-3">
                {sk.tools.map((tl, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md bg-white/[0.03] text-[10px] font-mono text-slate-300 border border-white/5"
                  >
                    {tl}
                  </span>
                ))}
              </div>
            </div>

            {/* Proficiency Level Progress Bar */}
            <div className="pt-3 border-t border-white/5 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-400">Proficiency</span>
                <span className="text-purple-400 font-bold">{sk.level}%</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-400 to-amber-400 rounded-full"
                  style={{ width: `${sk.level}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-lg bg-[#0c101a] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-display font-bold text-lg text-white">
                {editingSkill ? 'Edit Skill' : 'Add New Skill'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Skill Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. React 19 & Next.js"
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-purple-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Category *
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-[#080b12] border border-white/10 text-white text-xs focus:border-purple-400 outline-none"
                  >
                    <option value="Code">Code & Frontend</option>
                    <option value="Design">UI/UX & Design</option>
                    <option value="Motion">Motion & Video</option>
                    <option value="AI">AI & Machine Learning</option>
                    <option value="Backend">Backend & Cloud</option>
                    <option value="Tools">Tools & Software</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Experience / Badge
                  </label>
                  <input
                    type="text"
                    value={formExperience}
                    onChange={(e) => setFormExperience(e.target.value)}
                    placeholder="e.g. Core Weapon, Lead"
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-purple-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">
                    Tag / Pill
                  </label>
                  <input
                    type="text"
                    value={formTag}
                    onChange={(e) => setFormTag(e.target.value)}
                    placeholder="#Frontend"
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-purple-400 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Explain your practical competency and real-world results..."
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-purple-400 outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Tools & Software (Comma Separated)
                </label>
                <input
                  type="text"
                  value={formTools}
                  onChange={(e) => setFormTools(e.target.value)}
                  placeholder="React 19, TypeScript, Next.js, Tailwind"
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:border-purple-400 outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-mono text-slate-300 mb-1">
                  <span>Proficiency Level</span>
                  <span className="text-purple-400 font-bold">{formLevel}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  step={5}
                  value={formLevel}
                  onChange={(e) => setFormLevel(Number(e.target.value))}
                  className="w-full accent-purple-400 cursor-pointer"
                />
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-400 to-amber-400 hover:from-purple-300 hover:to-amber-300 text-slate-950 font-bold text-xs"
                >
                  {editingSkill ? 'Save Skill' : 'Create Skill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE DIALOG */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0c101a] border border-rose-500/30 rounded-3xl p-6 max-w-sm w-full text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Delete Skill?</h3>
              <p className="text-xs text-slate-400 mt-1">
                Are you sure you want to remove this skill from your matrix?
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
                className="px-5 py-2 rounded-xl bg-rose-500 text-white font-bold text-xs"
              >
                Delete Skill
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
