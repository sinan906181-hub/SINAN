import React, { useState, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  Code2,
  Layout,
  Palette,
  Cpu,
  Boxes,
  Zap,
  Globe,
  Video,
  Activity,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { soundManager } from '../utils/audio';
import { getServices, PORTFOLIO_UPDATED_EVENT } from '../utils/portfolioManager';
import { AdminServiceItem } from '../types/admin';
import { useIsMobileMotion } from '../utils/useIsMobileMotion';

interface ServiceItem {
  num: string;
  id: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  image: string;
  icon: React.FC<{ className?: string }>;
}

const getIconComponent = (iconName: string): React.FC<{ className?: string }> => {
  switch (iconName) {
    case 'Layout':
      return Layout;
    case 'Palette':
      return Palette;
    case 'Video':
      return Video;
    case 'Cpu':
      return Cpu;
    case 'Zap':
      return Zap;
    case 'Globe':
      return Globe;
    case 'Boxes':
      return Boxes;
    case 'Activity':
      return Activity;
    default:
      return Code2;
  }
};

interface ServiceRowProps {
  service: ServiceItem;
  index: number;
  isHovered: boolean;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  onActivate: () => void;
}

const ServiceRowCard: React.FC<ServiceRowProps> = ({
  service,
  index,
  isHovered,
  isMobile,
  prefersReducedMotion,
  onActivate,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const Icon = service.icon;

  // GPU Motion Values for subtle 3D tilt (zero React state re-renders on mousemove)
  const relX = useMotionValue(0);
  const relY = useMotionValue(0);
  const smoothX = useSpring(relX, { stiffness: 220, damping: 24 });
  const smoothY = useSpring(relY, { stiffness: 220, damping: 24 });
  const rotateX = useTransform(smoothY, [-0.5, 0.5], isMobile || prefersReducedMotion ? [0, 0] : [2.4, -2.4]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], isMobile || prefersReducedMotion ? [0, 0] : [-2.4, 2.4]);
  const imgX = useTransform(smoothX, [-0.5, 0.5], isMobile || prefersReducedMotion ? [0, 0] : [-7, 7]);
  const imgY = useTransform(smoothY, [-0.5, 0.5], isMobile || prefersReducedMotion ? [0, 0] : [-5, 5]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile || prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    relX.set(px - 0.5);
    relY.set(py - 0.5);
    cardRef.current.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  };

  const handleMouseLeave = () => {
    relX.set(0);
    relY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      id={`service-row-${service.id}`}
      initial={{ opacity: 0, y: 26, filter: 'blur(4px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.58,
        delay: Math.min(index * 0.07, 0.28),
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{
        perspective: 1100,
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
      }}
      whileHover={isMobile || prefersReducedMotion ? undefined : { y: -3 }}
      onMouseEnter={() => {
        soundManager.playPop();
        onActivate();
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => {
        soundManager.playClick();
        onActivate();
      }}
      className={`group relative py-8 sm:py-12 transition-[border-color,background-color,box-shadow,padding] duration-300 cursor-pointer rounded-2xl border overflow-hidden will-change-transform ${
        isHovered
          ? 'bg-white/[0.025] px-4 sm:px-8 border-[#a3e635]/45 shadow-[0_0_34px_rgba(163,230,53,0.12)]'
          : 'px-2 border-transparent hover:border-[#a3e635]/30'
      }`}
      data-cursor="project"
      data-cursor-text="SERVICE"
    >
      {/* Subtle Cursor-Following Radial Glow (CSS Custom Props, 60 FPS GPU) */}
      {!isMobile && !prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(480px circle at var(--mx, 50%) var(--my, 50%), rgba(163, 230, 53, 0.13), transparent 65%)',
          }}
        />
      )}

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left: Number + Icon + Title */}
        <div className="flex items-start sm:items-center gap-5 sm:gap-8">
          <span
            className={`font-mono-code text-base sm:text-xl md:text-2xl font-black transition-all duration-300 ${
              isHovered
                ? 'text-[#a3e635] -translate-y-1'
                : 'text-white/30 group-hover:text-white/60'
            }`}
          >
            {service.num}
          </span>

          {/* Subtle Moving Service Icon */}
          <div
            className={`hidden sm:flex w-11 h-11 rounded-xl border items-center justify-center shrink-0 transition-all duration-300 ${
              isHovered
                ? 'bg-[#a3e635]/15 border-[#a3e635]/50 text-[#a3e635] -translate-y-0.5 scale-105'
                : 'bg-white/[0.03] border-white/10 text-white/45 group-hover:text-[#a3e635] group-hover:border-[#a3e635]/35'
            }`}
          >
            <Icon className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>

          <div>
            <h3
              className={`font-display text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight transition-all duration-300 ${
                isHovered
                  ? 'text-white translate-x-2 drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]'
                  : 'text-white/75 group-hover:text-white'
              }`}
            >
              {service.title}
            </h3>
            <div className="font-mono-code text-xs sm:text-sm text-[#a3e635] mt-1 opacity-90 hidden sm:block">
              {service.subtitle}
            </div>
          </div>
        </div>

        {/* Right: Deliverables Chips + Animated Arrow */}
        <div className="flex items-center gap-4 sm:gap-8 self-end lg:self-center">
          <div className="hidden md:flex flex-wrap gap-2 max-w-xs justify-end">
            {service.deliverables.slice(0, 2).map((deliv, i) => (
              <span
                key={i}
                className="text-[10px] font-mono-code px-2.5 py-1 rounded-md bg-white/[0.04] text-white/70 border border-white/[0.06]"
              >
                {deliv}
              </span>
            ))}
          </div>

          <div
            className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all duration-300 ${
              isHovered
                ? 'bg-[#a3e635] border-[#a3e635] text-black scale-110 shadow-[0_0_22px_rgba(163,230,53,0.48)]'
                : 'border-white/15 text-white/40 group-hover:border-white/40 group-hover:text-white'
            }`}
          >
            <ArrowRight
              className={`w-5 h-5 transition-transform duration-300 ${
                isHovered ? 'translate-x-0.5 scale-110' : ''
              }`}
            />
          </div>
        </div>
      </div>

      {/* Expanded Details on Hover / Active */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 overflow-hidden mt-6 pt-6 border-t border-white/[0.06]"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-8 space-y-4">
                <p className="text-white/80 text-sm sm:text-base leading-relaxed max-w-2xl">
                  {service.description}
                </p>

                <div className="flex flex-wrap gap-2 pt-2">
                  {service.deliverables.map((deliv, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/[0.04] border border-[#a3e635]/30 text-xs font-mono-code text-white/90"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#a3e635]" />
                      <span>{deliv}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="md:col-span-4 flex justify-end">
                <motion.div
                  initial={{ opacity: 0, clipPath: 'inset(0 100% 0 0 round 12px)' }}
                  animate={{ opacity: 1, clipPath: 'inset(0 0% 0 0 round 12px)' }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="relative w-full max-w-[240px] aspect-[16/10] rounded-xl overflow-hidden border border-[#a3e635]/40 shadow-lg shadow-[#a3e635]/10"
                >
                  <motion.img
                    src={service.image}
                    alt={`${service.title} - Hafiz Muhammed Sinan K | Sinan Creative Portfolio`}
                    loading="lazy"
                    decoding="async"
                    width={240}
                    height={150}
                    style={{ x: imgX, y: imgY }}
                    className="w-full h-full object-cover filter contrast-[1.1] scale-105 transition-transform duration-700 group-hover:scale-110 will-change-transform"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2 text-[10px] font-mono-code text-[#a3e635] flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Verified Capability</span>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const ServicesSection: React.FC = () => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(0);
  const [adminServices, setAdminServices] = useState<AdminServiceItem[]>(getServices);
  const { isMobile, prefersReducedMotion } = useIsMobileMotion();

  React.useEffect(() => {
    const handleUpdate = () => {
      setAdminServices(getServices());
    };
    window.addEventListener(PORTFOLIO_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(PORTFOLIO_UPDATED_EVENT, handleUpdate);
  }, []);

  const services: ServiceItem[] = adminServices
    .filter((s) => s.enabled !== false)
    .sort((a, b) => a.order - b.order)
    .map((s) => ({
      num: s.num,
      id: s.id,
      title: s.title,
      subtitle: s.subtitle,
      description: s.description,
      deliverables: s.deliverables,
      image: s.image,
      icon: getIconComponent(s.iconName),
    }));

  return (
    <section
      id="services"
      className="py-24 sm:py-36 relative bg-[#050507] text-white overflow-hidden border-t border-white/[0.08]"
    >
      {/* Ambient background glow */}
      <div className="absolute top-1/2 right-1/4 w-[600px] h-[600px] bg-[#a3e635]/4 rounded-full blur-[180px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        {/* Section Header with Word-by-Word Blur-to-Sharp & Animated Hairline */}
        <div className="relative mb-16 sm:mb-20 pb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-2 font-mono-code text-xs sm:text-sm text-[#a3e635] tracking-widest uppercase mb-3"
              >
                <span>#03</span>
                <span className="text-white/40">//</span>
                <span>SERVICES &amp; DISCIPLINE</span>
              </motion.div>
              <h2 className="font-display text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight text-white leading-none flex flex-wrap gap-x-3.5 sm:gap-x-5">
                {['WHAT', 'I', 'CREATE.'].map((word, wIdx) => (
                  <motion.span
                    key={word}
                    initial={{ opacity: 0, y: 24, filter: 'blur(7px)' }}
                    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.6, delay: wIdx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className={`inline-block will-change-transform ${
                      word === 'CREATE.' ? 'text-[#a3e635]' : 'text-white'
                    }`}
                  >
                    {word}
                  </motion.span>
                ))}
              </h2>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.6, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="text-white/60 text-xs sm:text-sm font-mono-code max-w-sm"
            >
              Tailored creative engineering for ambitious products, modern founders, and content creators.
            </motion.p>
          </div>

          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-0 left-0 right-0 h-px bg-white/[0.08] origin-left will-change-transform"
          />
        </div>

        {/* Interactive Services List */}
        <div className="divide-y divide-white/[0.08]">
          {services.map((service, index) => (
            <ServiceRowCard
              key={service.id}
              service={service}
              index={index}
              isHovered={hoveredIndex === index}
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
              onActivate={() => setHoveredIndex(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
