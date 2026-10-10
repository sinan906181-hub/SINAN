import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { ServicesSection } from './components/ServicesSection';
import { MarqueeSection } from './components/MarqueeSection';
import { Skills } from './components/Skills';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { ResumeModal } from './components/ResumeModal';
import { CommandPalette } from './components/CommandPalette';
import { AdminPortal } from './components/admin/AdminPortal';
import { PhotoVisibilityProvider } from './utils/usePhotoVisibility';
import { soundManager } from './utils/audio';

function PortfolioApp() {
  // Modal and portal states
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isAdminPortalOpen, setIsAdminPortalOpen] = useState(false);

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

      // Admin Portal Secret Trigger: Ctrl + Shift + A OR Ctrl + Shift + ]
      if (isModifier && isShift && (keyLower === 'a' || code === 'KeyA' || isBracketRight)) {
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

  // If Admin Portal is active, show the full admin dashboard
  if (isAdminPortalOpen) {
    return (
      <AdminPortal
        onBackToPortfolio={() => {
          if ((window.location.hash || '').toLowerCase() === '#admin') {
            window.history.replaceState(null, '', window.location.pathname);
          }
          setIsAdminPortalOpen(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#050507] text-white selection:bg-[#a3e635] selection:text-black transition-colors duration-300 font-sans">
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

      {/* Main Content Flow */}
      <main className="relative">
        {/* 01: Hero Section */}
        <Hero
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

        {/* Marquee Banner */}
        <MarqueeSection />

        {/* 04: Skills Matrix */}
        <Skills />

        {/* 05: Direct Contact Section */}
        <Contact />
      </main>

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

      {/* Command Palette (Cmd + K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onOpenAdmin={() => {
          setIsCommandPaletteOpen(false);
          setIsAdminPortalOpen(true);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PhotoVisibilityProvider>
        <PortfolioApp />
      </PhotoVisibilityProvider>
    </ThemeProvider>
  );
}
