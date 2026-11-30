import React, { useState, useEffect, useCallback } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { ThemeProvider } from './context/ThemeContext';
import { PageLoader } from './components/PageLoader';
import { CustomCursor } from './components/CustomCursor';
import { BackgroundAtmosphere } from './components/BackgroundAtmosphere';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { ServicesSection } from './components/ServicesSection';
import { WorkShowcase } from './components/WorkShowcase';
import { MarqueeSection } from './components/MarqueeSection';
import { Skills } from './components/Skills';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { ResumeModal } from './components/ResumeModal';
import { CommandPalette } from './components/CommandPalette';
import { AdminPortal } from './components/admin/AdminPortal';
import { PhotoVisibilityProvider } from './utils/usePhotoVisibility';
import { soundManager } from './utils/audio';
import {
  getAdminShortcut,
  matchesAdminShortcut,
  SHORTCUT_UPDATED_EVENT,
  AdminShortcutConfig,
} from './utils/adminShortcut';
import { SiteLockScreen } from './components/SiteLockScreen';
import {
  getSiteLockConfig,
  isSiteSessionUnlocked,
  SITE_LOCK_UPDATED_EVENT,
  subscribeToCloudSiteLock,
  SiteLockConfig,
} from './utils/siteLock';
import { initPortfolioCloudSync } from './utils/portfolioManager';

function PortfolioApp() {
  // Modal and portal states
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isAdminPortalOpen, setIsAdminPortalOpen] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  const handleIntroReveal = useCallback(() => setHeroReady(true), []);
  const handleIntroComplete = useCallback(() => {
    setHeroReady(true);
    setIntroDone(true);
  }, []);
  const [adminShortcut, setAdminShortcut] = useState<AdminShortcutConfig>(getAdminShortcut);
  const adminShortcutRef = React.useRef<AdminShortcutConfig>(adminShortcut);

  // Website Access Password Lock State
  const [siteLock, setSiteLock] = useState<SiteLockConfig>(getSiteLockConfig);
  const [isSessionUnlocked, setIsSessionUnlocked] = useState<boolean>(isSiteSessionUnlocked);

  useEffect(() => {
    adminShortcutRef.current = adminShortcut;
  }, [adminShortcut]);

  // Keep admin shortcut in sync in real-time
  useEffect(() => {
    initPortfolioCloudSync();
    const handleShortcutUpdate = (e: any) => {
      const updated = e.detail || getAdminShortcut();
      setAdminShortcut(updated);
      adminShortcutRef.current = updated;
    };
    window.addEventListener(SHORTCUT_UPDATED_EVENT, handleShortcutUpdate);
    return () => window.removeEventListener(SHORTCUT_UPDATED_EVENT, handleShortcutUpdate);
  }, []);

  // Sync site lock state across local updates and Cloud Firestore
  useEffect(() => {
    const handleSiteLockUpdate = (e: any) => {
      const updated = e.detail || getSiteLockConfig();
      setSiteLock(updated);
      setIsSessionUnlocked(isSiteSessionUnlocked());
    };
    window.addEventListener(SITE_LOCK_UPDATED_EVENT, handleSiteLockUpdate);

    const unsubscribeCloud = subscribeToCloudSiteLock((cloudConfig) => {
      setSiteLock(cloudConfig);
      setIsSessionUnlocked(isSiteSessionUnlocked());
    });

    return () => {
      window.removeEventListener(SITE_LOCK_UPDATED_EVENT, handleSiteLockUpdate);
      if (typeof unsubscribeCloud === 'function') unsubscribeCloud();
    };
  }, []);

  // Scroll Progress indicator
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        setScrollProgress((window.scrollY / totalHeight) * 100);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle direct landing, secret #admin / ?admin access & smooth anchor scrolling
  useEffect(() => {
    const checkAdminQueryOrHash = () => {
      const hash = (window.location.hash || '').toLowerCase();
      const params = new URLSearchParams(window.location.search || '');
      if (hash === '#admin' || params.get('admin') !== null) {
        setIsAdminPortalOpen(true);
        return;
      }

      if (window.location.hash) {
        const hashId = window.location.hash.replace('#', '');
        const targetElem = document.getElementById(hashId);
        if (targetElem) {
          const timer = setTimeout(() => {
            targetElem.scrollIntoView({ behavior: 'smooth' });
          }, 200);
          return () => clearTimeout(timer);
        }
      }
    };

    checkAdminQueryOrHash();
    window.addEventListener('hashchange', checkAdminQueryOrHash);
    return () => window.removeEventListener('hashchange', checkAdminQueryOrHash);
  }, []);

  // Keyboard shortcuts:
  // Secret Admin Portal: Ctrl+Shift+A (or Cmd+Shift+A) or Ctrl+Shift+]
  // Command Palette: Cmd+K or Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e) return;
      const key = e.key || '';
      const code = e.code || '';
      const keyLower = key.toLowerCase();
      const isModifier = Boolean(e.ctrlKey || e.metaKey);
      const isShift = Boolean(e.shiftKey);
      const isBracketRight =
        code === 'BracketRight' || key === ']' || key === '}';

      // Admin Portal Exclusive Trigger: Dynamically configured shortcut (Default: Ctrl + Win + Alt + W)
      // Strictly triggered ONLY when the exact configured key combination is pressed
      if (matchesAdminShortcut(e, adminShortcutRef.current)) {
        e.preventDefault();
        soundManager.playPop();
        setIsAdminPortalOpen((prev) => !prev);
        return;
      }

      // Open Command Palette with Cmd+K or Ctrl+K
      const target = e.target as HTMLElement | null;
      const isTargetInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        Boolean(target?.isContentEditable);
      if (!isTargetInput && isModifier && (keyLower === 'k' || code === 'KeyK')) {
        e.preventDefault();
        soundManager.playPop();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Listen for custom open-command-palette event
  useEffect(() => {
    const handleOpenPalette = () => setIsCommandPaletteOpen(true);
    window.addEventListener('open-command-palette', handleOpenPalette);
    return () => window.removeEventListener('open-command-palette', handleOpenPalette);
  }, []);

  const scrollToSection = (sectionId: string) => {
    soundManager.playClick();
    const elem = document.getElementById(sectionId);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const renderView = () => {
    if (isAdminPortalOpen) {
      return (
        <motion.div
          key="admin-view"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="min-h-screen bg-[#07090e]"
        >
          <AdminPortal
            onBackToPortfolio={() => {
              if ((window.location.hash || '').toLowerCase() === '#admin') {
                window.history.replaceState(null, '', window.location.pathname);
              }
              setIsAdminPortalOpen(false);
            }}
          />
        </motion.div>
      );
    }

    if (siteLock.enabled && !isSessionUnlocked) {
      return (
        <motion.div
          key="lock-view"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="min-h-screen bg-[#050507]"
        >
          <SiteLockScreen
            config={siteLock}
            onUnlocked={() => setIsSessionUnlocked(true)}
            onOpenAdmin={() => setIsAdminPortalOpen(true)}
          />
        </motion.div>
      );
    }

    return (
      <motion.div
        key="portfolio-view"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="min-h-screen bg-[#050507] text-white selection:bg-[#a3e635] selection:text-black transition-colors duration-300 font-sans relative"
      >
        {/* Global Subtle Ambient Motion Layer */}
        <BackgroundAtmosphere />

        {/* Initial Page Load Reveal (Sibling outside any transformed wrapper) */}
        <AnimatePresence>
          {!introDone && (
            <PageLoader
              onReveal={handleIntroReveal}
              onComplete={handleIntroComplete}
            />
          )}
        </AnimatePresence>

        {/* Custom Cursor */}
        <CustomCursor />

        {/* Top Neon Scroll Progress Indicator */}
        <div
          id="scroll-progress-bar"
          className="fixed top-0 left-0 h-[2.5px] bg-gradient-to-r from-[#a3e635] via-[#d4f83a] to-[#bef264] z-50 transition-all duration-75 ease-out shadow-[0_0_10px_rgba(163,230,53,0.9)]"
          style={{ width: `${scrollProgress}%` }}
        />

        {/* Main Top Navigation */}
        <Navbar
          onOpenCommandPalette={() => {
            soundManager.playPop();
            setIsCommandPaletteOpen(true);
          }}
          onOpenAdmin={() => {
            soundManager.playPop();
            setIsAdminPortalOpen(true);
          }}
        />

        {/* Main Content Flow (Cinematic center mask reveal synced with loader expansion) */}
        <motion.main
          initial={{ opacity: 0, clipPath: 'circle(14% at 50% 42%)' }}
          animate={
            heroReady
              ? { opacity: 1, clipPath: 'circle(150% at 50% 42%)' }
              : { opacity: 0, clipPath: 'circle(14% at 50% 42%)' }
          }
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10"
        >
        {/* 01: Hero Section */}
        <Hero
          revealReady={heroReady}
          onExploreWork={() => scrollToSection('services')}
          onConnect={() => scrollToSection('contact')}
        />

        {/* 02: About Section */}
        <About
          onOpenResume={() => {
            soundManager.playPop();
            setIsResumeOpen(true);
          }}
          onConnect={() => scrollToSection('contact')}
        />

        {/* 03: Services Section */}
        <ServicesSection />

        {/* 03.5: Live Work / Project URLs Showcase */}
        <WorkShowcase />

        {/* Marquee Banner */}
        <MarqueeSection />

        {/* 04: Skills Matrix */}
        <Skills />

        {/* 05: Direct Contact Section */}
        <Contact />
      </motion.main>

      {/* Footer */}
      <Footer
        onOpenAdmin={() => {
          soundManager.playPop();
          setIsAdminPortalOpen(true);
        }}
      />

      {/* Printable / Downloadable Resume Modal */}
      <ResumeModal
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
      />

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onOpenAdmin={() => {
          setIsCommandPaletteOpen(false);
          setIsAdminPortalOpen(true);
        }}
      />
    </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-[#050507]">
      <AnimatePresence mode="wait">{renderView()}</AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <PhotoVisibilityProvider>
          <PortfolioApp />
        </PhotoVisibilityProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
