import React, { useRef, useState, useEffect } from 'react';
import { motion, useInView, animate } from 'motion/react';
import { ArrowUpRight, ArrowRight, Sparkles, CheckCircle2, Zap, Cpu, MessageSquare, Shield, Award } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { soundManager } from '../utils/audio';
import { getAboutData, PORTFOLIO_UPDATED_EVENT } from '../utils/portfolioManager';
import { AdminAboutData } from '../types/admin';
import { Magnetic } from './Magnetic';
import { useIsMobileMotion } from '../utils/useIsMobileMotion';

const AnimatedStatValue: React.FC<{ value: string }> = ({ value }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const { prefersReducedMotion } = useIsMobileMotion();

  const match = value.trim().match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/);
  const prefix = match?.[1] ?? '';
  const target = match ? Number(match[2]) : NaN;
  const suffix = match?.[3] ?? '';
  const isNumeric = Boolean(match && !Number.isNaN(target));

  const [displayNum, setDisplayNum] = useState<number>(isNumeric ? 0 : 0);

  useEffect(() => {
    if (!isNumeric) return;
    if (prefersReducedMotion) {
      setDisplayNum(target);
      return;
    }
    if (!inView) return;

    const controls = animate(0, target, {
      duration: 1.15,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplayNum(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [inView, target, isNumeric, prefersReducedMotion]);

  return (
    <div
      ref={ref}
      className="font-display font-black text-2xl sm:text-3xl md:text-4xl text-[#a3e635] tracking-tight tabular-nums"
    >
      {isNumeric ? `${prefix}${displayNum}${suffix}` : value}
    </div>
  );
};

interface AboutProps {
  onOpenResume: () => void;
  onConnect: () => void;
}

export const About: React.FC<AboutProps> = ({ onOpenResume, onConnect }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.08 });
  const [aboutData, setAboutData] = useState<AdminAboutData>(getAboutData);

  useEffect(() => {
    const handleUpdate = () => {
      setAboutData(getAboutData());
    };
    window.addEventListener(PORTFOLIO_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(PORTFOLIO_UPDATED_EVENT, handleUpdate);
  }, []);

  // Word-by-word headline statement
  const statement = aboutData.headlineStatement || 'I BUILD DIGITAL EXPERIENCES THAT PEOPLE REMEMBER.';
  const words = statement.split(' ');

  const renderWhyIcon = (iconName: string) => {
    switch (iconName) {
      case 'Zap':
        return <Zap className="w-4 h-4 text-amber-400" />;
      case 'Cpu':
        return <Cpu className="w-4 h-4 text-sky-400" />;
      case 'MessageSquare':
        return <MessageSquare className="w-4 h-4 text-emerald-400" />;
      case 'Shield':
        return <Shield className="w-4 h-4 text-indigo-400" />;
      case 'Award':
        return <Award className="w-4 h-4 text-rose-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-lime-400" />;
    }
  };

  return (
    <section
      id="about"
      ref={containerRef}
      className="py-24 sm:py-36 px-4 sm:px-6 lg:px-12 relative bg-[#07080c] text-white overflow-hidden border-t border-white/[0.08]"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-10 w-[550px] h-[550px] bg-[#a3e635]/5 rounded-full blur-[170px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-10 w-[450px] h-[450px] bg-[#bef264]/4 rounded-full blur-[150px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto">
        {/* Top Header Tag & Full Profile Link */}
        <div className="relative pb-6 mb-12 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-2.5 font-mono-code text-xs sm:text-sm text-white/50 tracking-wider">
              <span className="text-[#a3e635] font-bold">#02</span>
              <span>//</span>
              <span className="uppercase tracking-widest text-white/80">ABOUT</span>
            </div>

            <button
              id="about-full-profile-btn"
              onClick={() => {
                soundManager.playPop();
                onOpenResume();
              }}
              className="group flex items-center gap-1.5 font-mono-code text-xs sm:text-sm text-white/70 hover:text-[#a3e635] transition-colors tracking-widest uppercase cursor-pointer"
              data-cursor="button"
            >
              <span>FULL DOSSIER</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform text-[#a3e635]" />
            </button>
          </motion.div>

          {/* Animated Horizontal Hairline */}
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-0 left-0 right-0 h-px bg-white/[0.08] origin-left will-change-transform"
          />
        </div>

        {/* Section 07 Dramatic Statement: Word-by-Word Blur-to-Sharp & Clip Reveal */}
        <div className="mb-16 sm:mb-24 max-w-5xl">
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black uppercase tracking-tight leading-[1.05] text-white flex flex-wrap gap-x-3.5 sm:gap-x-5 gap-y-2">
            {words.map((word, index) => {
              const isAccent = word === 'DIGITAL' || word === 'REMEMBER.' || word === 'EXPERIENCES';
              return (
                <motion.span
                  key={`word-${index}`}
                  initial={{ opacity: 0, y: 20, filter: 'blur(7px)', clipPath: 'inset(0 0 24% 0)' }}
                  animate={
                    isInView
                      ? { opacity: 1, y: 0, filter: 'blur(0px)', clipPath: 'inset(0 0 0% 0)' }
                      : { opacity: 0, y: 20, filter: 'blur(7px)', clipPath: 'inset(0 0 24% 0)' }
                  }
                  transition={{
                    duration: 0.65,
                    delay: index * 0.075,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`inline-block select-none will-change-transform ${
                    isAccent
                      ? 'text-[#a3e635] drop-shadow-[0_0_20px_rgba(163,230,53,0.3)]'
                      : 'text-white'
                  }`}
                >
                  {word}
                </motion.span>
              );
            })}
          </h2>
        </div>

        {/* 2-Column Editorial Storyboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Personal Narrative & Philosophy */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-6 text-white/80 text-base sm:text-lg md:text-xl leading-relaxed font-normal">
              <motion.p
                initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                {aboutData.bioParagraph1 || (
                  <>
                    I am <strong className="text-white font-bold">Hafiz Muhammed Sinan K</strong>, a creative developer and digital storyteller based in <span className="text-[#a3e635] font-semibold">Malappuram, Kerala</span>.
                  </>
                )}
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="text-white/65 text-sm sm:text-base leading-relaxed"
              >
                {aboutData.bioParagraph2 ||
                  'I bridge the gap between high-concept visual aesthetics and high-performance frontend architecture. Every line of code and every micro-interaction is engineered to feel weightless, tactile, and unforgettable.'}
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.6, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="text-white/65 text-sm sm:text-base leading-relaxed"
              >
                {aboutData.bioParagraph3 ||
                  'Whether creating bespoke web platforms, crafting cinematic visual content on YouTube, or developing AI-assisted interfaces, I build experiences tailored for genuine growth.'}
              </motion.p>
            </div>

            {/* Read More / Resume Action */}
            <div className="pt-4 flex items-center gap-4">
              <Magnetic strength={0.18}>
                <button
                  id="about-read-more-btn"
                  onClick={() => {
                    soundManager.playClick();
                    onOpenResume();
                  }}
                  className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-[#a3e635] hover:bg-[#bef264] text-slate-950 font-display font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-[#a3e635]/20 hover:shadow-[0_10px_28px_rgba(163,230,53,0.35)] transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer"
                  data-cursor="button"
                >
                  <span>EXPLORE CREDENTIALS</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                </button>
              </Magnetic>

              <button
                onClick={() => {
                  soundManager.playClick();
                  onConnect();
                }}
                className="px-5 py-3 rounded-xl border border-white/15 hover:border-[#a3e635] hover:text-[#a3e635] hover:bg-[#a3e635]/5 font-mono-code text-xs sm:text-sm uppercase tracking-wider text-white/80 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer"
                data-cursor="button"
              >
                GET IN TOUCH
              </button>
            </div>
          </div>

          {/* Right Column: Key Stats & Value Guarantees ("Why Athif/Sinan?") */}
          <div className="lg:col-span-6 space-y-10 lg:pl-4">
            {/* Dynamic Metric Badges with Smooth Count-Up & Animated Horizontal Divider */}
            <div className="relative pb-10">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {aboutData.stats.map((st, sIdx) => (
                  <motion.div
                    key={sIdx}
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.08 }}
                    transition={{
                      duration: 0.55,
                      delay: sIdx * 0.07,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{ y: -4 }}
                    className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-[#a3e635]/35 transition-colors"
                  >
                    <AnimatedStatValue value={st.value} />
                    <div className="font-mono-code text-[10px] text-white/50 tracking-wider uppercase mt-1">
                      {st.label}
                    </div>
                  </motion.div>
                ))}
              </div>
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="absolute bottom-0 left-0 right-0 h-px bg-white/[0.08] origin-left will-change-transform"
              />
            </div>

            {/* Why Athif & Sinan? Value Cards */}
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono-code text-[#a3e635] uppercase tracking-widest">
                  {aboutData.whyTitle || 'WHY CHOOSE ATHIF & SINAN? //'}
                </span>
                <span className="text-[10px] font-mono-code text-white/40">
                  VALUE GUARANTEES
                </span>
              </div>

              {aboutData.whyCards && aboutData.whyCards.length > 0 ? (
                aboutData.whyCards.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.08 }}
                    transition={{
                      duration: 0.55,
                      delay: idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{ y: -3 }}
                    className="p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.06] hover:border-[#a3e635]/40 transition-colors flex items-start justify-between group"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-white/5 border border-white/10 shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                        {renderWhyIcon(item.iconName)}
                      </div>
                      <div className="space-y-1">
                        <div className="font-display font-bold text-sm sm:text-base text-white group-hover:text-[#a3e635] transition-colors flex items-center gap-2">
                          <span>{item.title}</span>
                          <span className="text-[10px] font-mono-code px-1.5 py-0.2 rounded bg-white/5 text-[#a3e635]">
                            {item.tag}
                          </span>
                        </div>
                        <div className="text-xs text-white/60 leading-relaxed">
                          {item.description}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-xs font-mono text-slate-500 py-2">
                  No value cards configured.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
