import React, { useState, useEffect, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { ExternalLink, Globe, ArrowUpRight } from 'lucide-react';
import { WorkUrlItem } from '../types/admin';
import {
  getWorkUrls,
  isSafeHttpUrl,
  PORTFOLIO_UPDATED_EVENT,
} from '../utils/portfolioManager';
import { soundManager } from '../utils/audio';
import { useIsMobileMotion } from '../utils/useIsMobileMotion';

const formatDisplayHost = (rawUrl: string): string => {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./i, '');
  } catch {
    return rawUrl;
  }
};

interface WorkProjectCardProps {
  item: WorkUrlItem;
  idx: number;
  hasFailedImage: boolean;
  onImageError: (id: string) => void;
  onLaunch: (item: WorkUrlItem) => void;
  isMobile: boolean;
  prefersReducedMotion: boolean;
}

const WorkProjectCard: React.FC<WorkProjectCardProps> = ({
  item,
  idx,
  hasFailedImage,
  onImageError,
  onLaunch,
  isMobile,
  prefersReducedMotion,
}) => {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const magX = useMotionValue(0);
  const magY = useMotionValue(0);
  const smoothX = useSpring(magX, { stiffness: 260, damping: 24, mass: 0.4 });
  const smoothY = useSpring(magY, { stiffness: 260, damping: 24, mass: 0.4 });
  const imgX = useTransform(smoothX, [-12, 12], isMobile || prefersReducedMotion ? [0, 0] : [-5, 5]);
  const imgY = useTransform(smoothY, [-12, 12], isMobile || prefersReducedMotion ? [0, 0] : [-4, 4]);

  const hasValidImage = Boolean(item.image) && isSafeHttpUrl(item.image!) && !hasFailedImage;
  const host = formatDisplayHost(item.url);

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isMobile || prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    cardRef.current.style.setProperty('--wx', `${px.toFixed(1)}%`);
    cardRef.current.style.setProperty('--wy', `${py.toFixed(1)}%`);

    // Subtle magnetic pull toward cursor
    const offsetX = (e.clientX - (rect.left + rect.width / 2)) * 0.03;
    const offsetY = (e.clientY - (rect.top + rect.height / 2)) * 0.03;
    magX.set(offsetX);
    magY.set(offsetY);
  };

  const handleMouseLeave = () => {
    magX.set(0);
    magY.set(0);
  };

  return (
    <motion.a
      ref={cardRef}
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => onLaunch(item)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 26, filter: 'blur(4px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.6,
        delay: Math.min(idx * 0.08, 0.32),
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ x: smoothX, y: smoothY }}
      whileHover={isMobile || prefersReducedMotion ? undefined : { scale: 1.018 }}
      whileTap={{ scale: 0.985 }}
      className="group relative flex flex-col justify-between rounded-3xl bg-[#0b0e14] border border-white/[0.08] hover:border-[#a3e635]/55 hover:shadow-[0_18px_42px_rgba(163,230,53,0.14)] overflow-hidden transition-[border-color,box-shadow] duration-300 cursor-pointer will-change-transform"
      data-cursor="project"
      data-cursor-text="OPEN"
    >
      {/* Internal Cursor-Following Neon Glow (Desktop Only) */}
      {!isMobile && !prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
          style={{
            background:
              'radial-gradient(360px circle at var(--wx, 50%) var(--wy, 50%), rgba(163, 230, 53, 0.14), transparent 65%)',
          }}
        />
      )}

      {/* Optional Thumbnail / Clean Default Preview with Masked Reveal */}
      <motion.div
        initial={{ clipPath: 'inset(0 0 18% 0)' }}
        whileInView={{ clipPath: 'inset(0 0 0% 0)' }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.65, delay: Math.min(idx * 0.08, 0.25), ease: [0.22, 1, 0.36, 1] }}
        className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[#0e131d] via-[#090c12] to-[#050608] border-b border-white/[0.06]"
      >
        {hasValidImage ? (
          <motion.img
            src={item.image}
            alt={item.title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => onImageError(item.id)}
            style={{ x: imgX, y: imgY }}
            className="w-full h-full object-cover scale-[1.03] transition-transform duration-700 ease-out group-hover:scale-108 will-change-transform"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(163,230,53,0.1),transparent_70%)] pointer-events-none" />
            <div className="w-12 h-12 rounded-2xl bg-[#a3e635]/10 border border-[#a3e635]/30 flex items-center justify-center text-[#a3e635] group-hover:scale-110 transition-transform duration-300">
              <Globe className="w-6 h-6" />
            </div>
            <span className="font-mono-code text-[11px] text-white/60 tracking-wider uppercase">
              {host}
            </span>
          </div>
        )}

        {/* Smooth Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14]/95 via-[#0b0e14]/20 to-transparent opacity-70 group-hover:opacity-90 transition-opacity duration-300 pointer-events-none" />

        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none">
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.45, delay: Math.min(idx * 0.08, 0.25) + 0.1 }}
            className="px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-[#a3e635] text-[11px] font-mono-code font-bold border border-white/15 group-hover:border-[#a3e635]/60 group-hover:shadow-[0_0_14px_rgba(163,230,53,0.3)] group-hover:-translate-y-0.5 transition-all duration-300 tabular-nums"
          >
            #{String(idx + 1).padStart(2, '0')}
          </motion.span>
          <span className="p-2 rounded-full bg-black/70 backdrop-blur-md text-white/80 group-hover:text-[#a3e635] group-hover:border-[#a3e635]/40 border border-white/15 transition-colors">
            <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
          </span>
        </div>
      </motion.div>

      {/* Card Details with Upward Title Slide & View Project Reveal */}
      <div className="relative z-10 p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-2.5">
          <h3 className="font-display font-black text-xl sm:text-2xl text-white group-hover:text-[#a3e635] group-hover:-translate-y-0.5 transition-all duration-300 tracking-tight line-clamp-2">
            {item.title}
          </h3>

          <div className="font-mono-code text-xs text-[#a3e635]/80 truncate">
            {item.url}
          </div>

          <p className="text-white/65 text-xs sm:text-sm leading-relaxed line-clamp-2">
            {item.description || `Explore live work and interactive build hosted at ${host}.`}
          </p>
        </div>

        {/* View Project Button Row */}
        <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#a3e635]/12 group-hover:bg-[#a3e635] text-[#a3e635] group-hover:text-slate-950 border border-[#a3e635]/35 font-display font-bold text-xs uppercase tracking-wider transition-all duration-300 group-hover:shadow-[0_0_20px_rgba(163,230,53,0.35)]">
            <span>View Project</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
          </span>

          <ExternalLink className="w-4 h-4 text-white/35 group-hover:text-[#a3e635] transition-colors" />
        </div>
      </div>
    </motion.a>
  );
};

export const WorkShowcase: React.FC = () => {
  const [workItems, setWorkItems] = useState<WorkUrlItem[]>(getWorkUrls);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [launchingTitle, setLaunchingTitle] = useState<string | null>(null);
  const { isMobile, prefersReducedMotion } = useIsMobileMotion();

  useEffect(() => {
    const sync = () => {
      setWorkItems(getWorkUrls());
    };
    window.addEventListener(PORTFOLIO_UPDATED_EVENT, sync);
    return () => window.removeEventListener(PORTFOLIO_UPDATED_EVENT, sync);
  }, []);

  const enabledWorks = workItems.filter((item) => item.enabled && isSafeHttpUrl(item.url));

  if (enabledWorks.length === 0) {
    return null;
  }

  const handleLaunch = (item: WorkUrlItem) => {
    soundManager.playClick();
    setLaunchingTitle(item.title);
    setTimeout(() => setLaunchingTitle(null), 900);
  };

  return (
    <section
      id="projects"
      className="py-24 sm:py-32 px-4 sm:px-6 lg:px-12 relative bg-[#07080d] text-white overflow-hidden border-t border-white/[0.08]"
    >
      {/* Subtle Non-Blocking Launch Feedback Veil */}
      <AnimatePresence>
        {launchingTitle && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9990] pointer-events-none px-4 py-2 rounded-full bg-[#090c12]/95 border border-[#a3e635]/45 shadow-[0_0_24px_rgba(163,230,53,0.25)] backdrop-blur-md flex items-center gap-2 text-xs font-mono-code text-white"
          >
            <span className="w-2 h-2 rounded-full bg-[#a3e635] animate-pulse" />
            <span>Opening {launchingTitle}...</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ambient background glow */}
      <div className="absolute top-1/3 left-1/3 w-[560px] h-[560px] bg-[#a3e635]/5 rounded-full blur-[180px] pointer-events-none -z-10" />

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
                <span>#WORK</span>
                <span className="text-white/40">//</span>
                <span>FEATURED PROJECTS &amp; LINKS</span>
              </motion.div>
              <h2 className="font-display text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight text-white leading-none flex flex-wrap gap-x-3.5 sm:gap-x-5">
                <motion.span
                  initial={{ opacity: 0, y: 24, filter: 'blur(7px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-block will-change-transform text-white"
                >
                  PROJECTS<span className="text-[#a3e635]">.</span>
                </motion.span>
              </h2>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.5, delay: 0.18 }}
              className="font-mono-code text-xs text-white/50 tracking-wider tabular-nums"
            >
              LIVE RELEASES ({enabledWorks.length})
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

        {/* Responsive Interactive Work Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {enabledWorks.map((item, idx) => (
            <WorkProjectCard
              key={item.id}
              item={item}
              idx={idx}
              hasFailedImage={Boolean(failedImages[item.id])}
              onImageError={(id) => setFailedImages((prev) => ({ ...prev, [id]: true }))}
              onLaunch={handleLaunch}
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
