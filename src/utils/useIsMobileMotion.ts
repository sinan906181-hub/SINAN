import { useState, useEffect } from 'react';

export const useIsMobileMotion = (): {
  isMobile: boolean;
  prefersReducedMotion: boolean;
} => {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches;
  });

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mobileQuery = window.matchMedia('(pointer: coarse)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const update = () => {
      setIsMobile(window.innerWidth < 768 || mobileQuery.matches);
      setPrefersReducedMotion(motionQuery.matches);
    };

    update();
    window.addEventListener('resize', update, { passive: true });
    mobileQuery.addEventListener?.('change', update);
    motionQuery.addEventListener?.('change', update);

    return () => {
      window.removeEventListener('resize', update);
      mobileQuery.removeEventListener?.('change', update);
      motionQuery.removeEventListener?.('change', update);
    };
  }, []);

  return { isMobile, prefersReducedMotion };
};
