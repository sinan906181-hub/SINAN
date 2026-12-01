import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Code2,
  FileCode,
  Layout,
  Figma,
  Video,
  Sparkles,
  Terminal,
  Cpu,
  Boxes,
  Palette,
} from 'lucide-react';
import { soundManager } from '../utils/audio';
import { getSkills, PORTFOLIO_UPDATED_EVENT } from '../utils/portfolioManager';
import { AdminSkillItem } from '../types/admin';
import { useIsMobileMotion } from '../utils/useIsMobileMotion';

interface SkillNode {
  name: string;
  category: string;
  experience: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
  tag: string;
  level?: number;
}

const getSkillIcon = (iconName: string): React.FC<{ className?: string }> => {
  switch (iconName) {
    case 'FileCode':
      return FileCode;
    case 'Palette':
      return Palette;
    case 'Figma':
      return Figma;
    case 'Layout':
      return Layout;
    case 'Video':
      return Video;
    case 'Cpu':
      return Cpu;
    case 'Terminal':
      return Terminal;
    case 'Boxes':
      return Boxes;
    case 'Sparkles':
      return Sparkles;
    default:
      return Code2;
  }
};

export const Skills: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [adminSkills, setAdminSkills] = useState<AdminSkillItem[]>(getSkills);
  const { isMobile, prefersReducedMotion } = useIsMobileMotion();

  React.useEffect(() => {
    const handleUpdate = () => {
      setAdminSkills(getSkills());
    };
    window.addEventListener(PORTFOLIO_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(PORTFOLIO_UPDATED_EVENT, handleUpdate);
  }, []);

  const skillsList: SkillNode[] = adminSkills.map((s) => ({
    name: s.name,
    category: s.category,
    experience: s.experience,
    desc: s.desc,
    icon: getSkillIcon(s.iconName),
    tag: s.tag,
    level: s.level,
  }));

  const categories = ['All', 'Code', 'Design', 'Motion', 'AI'];

  const filtered = skillsList.filter(
    (s) => activeCategory === 'All' || s.category === activeCategory
  );

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile || prefersReducedMotion) return;
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    target.style.setProperty('--sx', `${x.toFixed(1)}%`);
    target.style.setProperty('--sy', `${y.toFixed(1)}%`);
  };

  return (
    <section
      id="skills"
      className="py-24 sm:py-36 px-4 sm:px-6 lg:px-12 relative bg-[#050507] text-white overflow-hidden border-t border-white/[0.08]"
    >
      {/* Ambient background glow */}
      <div className="absolute bottom-1/4 left-1/4 w-[500px] h-[500px] bg-[#a3e635]/4 rounded-full blur-[170px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto">
        {/* Section Header with Word-by-Word Reveal & Animated Hairline */}
        <div className="relative pb-10 mb-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-2 font-mono-code text-xs sm:text-sm text-[#a3e635] tracking-widest uppercase mb-3"
              >
                <span>#04</span>
                <span className="text-white/40">//</span>
                <span>TECHNICAL &amp; CREATIVE MATRIX</span>
              </motion.div>
              <h2 className="font-display text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight text-white leading-none flex flex-wrap gap-x-3.5 sm:gap-x-5">
                {['SKILLS', '&', 'ARSENAL.'].map((word, wIdx) => (
                  <motion.span
                    key={word}
                    initial={{ opacity: 0, y: 24, filter: 'blur(7px)' }}
                    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.6, delay: wIdx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className={`inline-block will-change-transform ${
                      word === 'ARSENAL.' ? 'text-[#a3e635]' : 'text-white'
                    }`}
                  >
                    {word}
                  </motion.span>
                ))}
              </h2>
            </div>

            {/* Category Filter Tabs */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="flex flex-wrap items-center gap-2"
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    soundManager.playClick();
                    setActiveCategory(cat);
                  }}
                  className={`px-4 py-2 rounded-full font-mono-code text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer active:scale-[0.97] ${
                    activeCategory === cat
                      ? 'bg-[#a3e635] text-slate-950 font-bold shadow-md shadow-[#a3e635]/25 scale-105'
                      : 'bg-white/[0.04] text-white/70 hover:text-white hover:bg-white/10 border border-white/[0.06]'
                  }`}
                  data-cursor="button"
                >
                  {cat}
                </button>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-0 left-0 right-0 h-px bg-white/[0.08] origin-left will-change-transform"
          />
        </div>

        {/* Staggered Skills Grid with Animated Proficiency Trackers */}
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((skill, index) => {
              const Icon = skill.icon;
              const proficiency = Math.min(100, Math.max(0, skill.level ?? 90));

              return (
                <motion.div
                  layout="position"
                  key={skill.name}
                  id={`skill-card-${index}`}
                  initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{
                    duration: 0.5,
                    delay: Math.min(index * 0.06, 0.28),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onMouseEnter={() => soundManager.playPop()}
                  onMouseMove={handleCardMouseMove}
                  whileHover={isMobile || prefersReducedMotion ? undefined : { y: -5 }}
                  className="group relative p-6 sm:p-7 rounded-2xl sm:rounded-3xl bg-[#0a0c10] border border-white/[0.08] hover:border-[#a3e635]/55 hover:shadow-[0_14px_36px_rgba(163,230,53,0.14)] transition-[border-color,box-shadow] duration-300 flex flex-col justify-between cursor-default overflow-hidden will-change-transform"
                  data-cursor="text"
                >
                  {/* Cursor-Following Soft Glow (Desktop Only) */}
                  {!isMobile && !prefersReducedMotion && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{
                        background:
                          'radial-gradient(320px circle at var(--sx, 80%) var(--sy, 20%), rgba(163, 230, 53, 0.12), transparent 62%)',
                      }}
                    />
                  )}

                  {/* Top Row: Icon + Category Badge */}
                  <div className="flex items-center justify-between mb-6 relative z-10">
                    <motion.div
                      initial={{ scale: 0.86, opacity: 0.4 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.2) }}
                      className="w-12 h-12 rounded-2xl bg-white/[0.04] group-hover:bg-[#a3e635] text-white/80 group-hover:text-slate-950 flex items-center justify-center border border-white/10 group-hover:border-[#a3e635] transition-all duration-300 shadow-md group-hover:shadow-[0_0_20px_rgba(163,230,53,0.4)]"
                    >
                      <Icon className="w-6 h-6 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105" />
                    </motion.div>

                    <span className="font-mono-code text-[11px] px-3 py-1 rounded-full bg-white/[0.04] text-[#a3e635] border border-[#a3e635]/20">
                      {skill.experience}
                    </span>
                  </div>

                  {/* Skill Name & Description */}
                  <div className="space-y-2 mb-5 relative z-10">
                    <h3 className="font-display font-black text-xl sm:text-2xl text-white group-hover:text-[#a3e635] transition-colors uppercase tracking-tight">
                      {skill.name}
                    </h3>
                    <p className="text-white/65 text-xs sm:text-sm leading-relaxed">
                      {skill.desc}
                    </p>
                  </div>

                  {/* Skill Level Indicator (Animates smoothly from 0 on viewport entry) */}
                  <div className="relative z-10 mb-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-mono-code text-white/45">
                      <span>PROFICIENCY</span>
                      <span className="text-[#a3e635] tabular-nums">{proficiency}%</span>
                    </div>
                    <div className="h-1 w-full rounded-full bg-white/[0.07] overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: proficiency / 100 }}
                        viewport={{ once: true, amount: 0.1 }}
                        transition={{
                          duration: 0.95,
                          delay: Math.min(index * 0.06, 0.25) + 0.12,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#a3e635] to-[#d4f83a] shadow-[0_0_8px_rgba(163,230,53,0.45)] will-change-transform"
                      />
                    </div>
                  </div>

                  {/* Bottom Tag */}
                  <div className="flex items-center justify-between pt-4 border-t border-white/[0.06] text-xs font-mono-code text-white/40 relative z-10">
                    <span>{skill.tag}</span>
                    <Sparkles className="w-3.5 h-3.5 text-[#a3e635] opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};
