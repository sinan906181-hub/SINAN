import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useIsMobileMotion } from '../utils/useIsMobileMotion';

interface PageLoaderProps {
  onReveal: () => void;
  onComplete: () => void;
}

export const PageLoader: React.FC<PageLoaderProps> = ({ onReveal, onComplete }) => {
  const { isMobile, prefersReducedMotion } = useIsMobileMotion();
  const [phase, setPhase] = useState<'dot' | 'expand' | 'reveal'>('dot');

  useEffect(() => {
    if (prefersReducedMotion) {
      onReveal();
      onComplete();
      return;
    }

    // 1. Center neon-lime dot blooms (~320ms)
    const expandTimer = setTimeout(() => {
      setPhase('expand');
      onReveal();
    }, 320);

    // 2. Smooth cinematic circular aperture reveal (~760ms)
    const revealTimer = setTimeout(() => {
      setPhase('reveal');
    }, 760);

    // 3. Unmount completely within ~1.6s
    const doneTimer = setTimeout(() => {
      onComplete();
    }, 1580);

    return () => {
      clearTimeout(expandTimer);
      clearTimeout(revealTimer);
      clearTimeout(doneTimer);
    };
  }, [prefersReducedMotion, onReveal, onComplete]);

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 1 }}
      animate={
        phase === 'reveal'
          ? { opacity: 0, scale: isMobile ? 1 : 1.04 }
          : { opacity: 1, scale: 1 }
      }
      exit={{ opacity: 0 }}
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[999999] bg-[#050507] flex items-center justify-center pointer-events-none overflow-hidden"
    >
      {/* Expanding radial neon-lime wave across the dark canvas */}
      <motion.div
        initial={{ scale: 0.2, opacity: 0.45 }}
        animate={
          phase === 'dot'
            ? { scale: 2.4, opacity: 0.9 }
            : phase === 'expand'
            ? { scale: isMobile ? 28 : 42, opacity: 0.32 }
            : { scale: isMobile ? 42 : 64, opacity: 0 }
        }
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="absolute w-14 h-14 rounded-full bg-[radial-gradient(circle,rgba(163,230,53,0.65)_0%,rgba(163,230,53,0.18)_42%,transparent_72%)] blur-md will-change-transform"
      />

      {/* Crisp thin shockwave ring */}
      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={
          phase === 'dot'
            ? { scale: 1.5, opacity: 0.7 }
            : { scale: isMobile ? 24 : 36, opacity: 0 }
        }
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="absolute w-10 h-10 rounded-full border border-[#a3e635]/50 will-change-transform"
      />

      {/* Center crisp glowing neon-lime light */}
      <motion.div
        initial={{ scale: 0.2, opacity: 0 }}
        animate={
          phase === 'dot'
            ? { scale: 1, opacity: 1 }
            : { scale: 14, opacity: 0 }
        }
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-3 h-3 rounded-full bg-[#a3e635] shadow-[0_0_32px_rgba(163,230,53,1),0_0_64px_rgba(163,230,53,0.65)] will-change-transform"
      />
    </motion.div>
  );
};
