import React from 'react';
import { useIsMobileMotion } from '../utils/useIsMobileMotion';

/**
 * Global ambient dark cinematic background motion layer.
 * Uses GPU-only transforms and CSS keyframes; simplified on mobile and disabled for reduced motion.
 */
export const BackgroundAtmosphere: React.FC = () => {
  const { isMobile, prefersReducedMotion } = useIsMobileMotion();

  if (prefersReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
    >
      {/* Ultra-subtle global film grain texture */}
      <div className="absolute inset-0 bg-noise opacity-45" />

      {/* Slow drifting neon-lime gradient orb (Top-Right) */}
      <div
        className={`absolute -top-32 right-[10%] rounded-full bg-[radial-gradient(circle,rgba(163,230,53,0.08)_0%,rgba(163,230,53,0.015)_48%,transparent_72%)] blur-3xl ${
          isMobile
            ? 'w-[280px] h-[280px] opacity-60'
            : 'w-[540px] h-[540px] animate-orb-float'
        }`}
      />

      {/* Slow drifting deep slate/lime secondary orb (Bottom-Left) */}
      {!isMobile && (
        <div
          className="absolute -bottom-40 left-[6%] w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(163,230,53,0.06)_0%,rgba(190,242,100,0.01)_50%,transparent_72%)] blur-3xl animate-orb-float"
          style={{ animationDelay: '-11s' }}
        />
      )}

      {/* Glacial abstract curved vector lines (Desktop only) */}
      {!isMobile && (
        <svg
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full opacity-[0.14] animate-curve-drift"
        >
          <path
            d="M-120 220 C 320 110, 820 340, 1560 120"
            stroke="url(#bgCurveLime)"
            strokeWidth="1"
          />
          <path
            d="M-100 680 C 440 540, 980 790, 1540 580"
            stroke="url(#bgCurveSoft)"
            strokeWidth="1"
          />
          <defs>
            <linearGradient id="bgCurveLime" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(163,230,53,0)" />
              <stop offset="45%" stopColor="rgba(163,230,53,0.45)" />
              <stop offset="100%" stopColor="rgba(163,230,53,0)" />
            </linearGradient>
            <linearGradient id="bgCurveSoft" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,255,255,0)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.22)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
          </defs>
        </svg>
      )}
    </div>
  );
};
