import React, { useState, useEffect } from 'react';
import {
  Menu,
  X,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Search,
  ArrowUpRight,
  Sparkles,
  MessageSquare,
  MessageCircle,
  ChevronRight,
  Instagram,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTheme } from '../context/ThemeContext';
import { soundManager } from '../utils/audio';
import { usePhotoVisibility } from '../utils/usePhotoVisibility';
import { PERSONAL_INFO } from '../data/portfolioData';
import { getWebsiteSettings, PORTFOLIO_UPDATED_EVENT } from '../utils/portfolioManager';
import { Magnetic } from './Magnetic';
import sinanPortraitImage from '../assets/images/regenerated_image_1789091925380.png';

interface NavbarProps {
  onOpenCommandPalette: () => void;
  onOpenAdmin?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenCommandPalette,
  onOpenAdmin,
}) => {
  const { theme, toggleTheme, soundMuted, toggleSound } = useTheme();
  const { hidePhoto } = usePhotoVisibility();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [websiteSettings, setWebsiteSettings] = useState(getWebsiteSettings);

  useEffect(() => {
    const syncSettings = () => setWebsiteSettings(getWebsiteSettings());
    window.addEventListener(PORTFOLIO_UPDATED_EVENT, syncSettings);
    return () => window.removeEventListener(PORTFOLIO_UPDATED_EVENT, syncSettings);
  }, []);

  const navLinks = [
    { id: 'hero', num: '01', label: 'HOME' },
    { id: 'about', num: '02', label: 'ABOUT' },
    { id: 'services', num: '03', label: 'SERVICES' },
    { id: 'projects', num: '04', label: 'PROJECTS' },
    { id: 'skills', num: '05', label: 'SKILLS' },
    { id: 'contact', num: '06', label: 'CONTACT' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      // Section spy (with reliable bottom-of-page detection for Contact)
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60) {
        setActiveSection('contact');
        return;
      }

      const sections = navLinks.map((link) => document.getElementById(link.id));
      const scrollPosition = window.scrollY + 250;

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(navLinks[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDrawerOpen]);

  const scrollTo = (id: string) => {
    soundManager.playClick();
    setIsDrawerOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else if (id === 'projects') {
      document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <motion.header
        id="main-navbar"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 right-0 z-40 transition-[padding,background-color,border-color,box-shadow] duration-300 ${
          isScrolled
            ? 'py-3 bg-black/85 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
            : 'py-5 bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Left: Hamburger Menu Trigger + Logo */}
          <div className="flex items-center gap-4">
            <button
              id="drawer-toggle-btn"
              onClick={() => {
                soundManager.playPop();
                setIsDrawerOpen(true);
              }}
              className="p-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-[#a3e635]/40 text-slate-200 hover:text-lime-400 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.96] cursor-pointer flex items-center gap-2 group"
              title="Open Navigation Menu"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
            </button>

            {/* Brand Logo */}
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('hero');
              }}
              id="nav-logo"
              className="flex items-center gap-2.5 group cursor-pointer focus:outline-none"
            >
              <div className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden bg-black border border-white/20 text-white shadow-sm group-hover:border-lime-400/60 transition-all">
                {hidePhoto ? (
                  <div className="w-full h-full bg-gradient-to-br from-[#a3e635]/25 via-[#0e1320] to-black flex items-center justify-center font-display font-black text-xs text-[#a3e635] tracking-tighter">
                    SK
                  </div>
                ) : (
                  <img
                    src={sinanPortraitImage}
                    alt="Hafiz Muhammed Sinan K"
                    width={36}
                    height={36}
                    className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                )}
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-lime-400 border-2 border-black z-10" />
              </div>
              <span className="relative font-display font-extrabold text-base sm:text-lg tracking-wider text-slate-100 group-hover:text-lime-400 transition-colors after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:w-full after:h-[1.5px] after:bg-[#a3e635] after:scale-x-0 group-hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-300">
                SINAN
              </span>
            </a>
          </div>

          {/* Right Actions: Sound, CTA */}
          <div className="flex items-center gap-2">
            {/* Sound FX Toggle */}
            <button
              id="nav-sound-toggle-btn"
              onClick={toggleSound}
              className="p-2 rounded-xl bg-white/[0.04] border border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/10 transition-all duration-200 active:scale-[0.96] cursor-pointer"
              title={soundMuted ? 'Unmute sound clicks' : 'Mute sound clicks'}
              aria-label="Toggle sound effects"
            >
              {soundMuted ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4 text-lime-400" />}
            </button>

            {/* Hire Me / Let's Talk CTA */}
            <Magnetic strength={0.22}>
              <button
                id="nav-cta-btn"
                onClick={() => scrollTo('contact')}
                className="group inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-black text-xs font-bold font-display shadow-md shadow-lime-400/20 hover:shadow-[0_0_24px_rgba(163,230,53,0.42)] transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] cursor-pointer"
              >
                <span>Hire Me</span>
                <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
              </button>
            </Magnetic>
          </div>
        </div>
      </motion.header>

      {/* REBUILT FULL-SCREEN MOBILE MENU MODAL */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div
            className="fixed inset-0 z-[99995] flex"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Menu"
          >
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-black/85 backdrop-blur-xl"
            />

            {/* Full-Screen Mobile Menu Container with Cinematic Reveal */}
            <motion.div
              id="mobile-menu-modal"
              initial={{ x: '-100%', opacity: 0.5 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '-100%', opacity: 0 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full sm:w-[400px] h-[100dvh] max-h-[100dvh] bg-[#050608] sm:border-r sm:border-white/10 overflow-hidden flex flex-col justify-between px-6 py-5 sm:px-8 sm:py-7 select-none shadow-2xl will-change-transform"
            >
              {/* Atmospheric Corner Glows & Subtle Arcs */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#a3e635]/20 blur-[90px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-20 w-72 h-72 rounded-full bg-[#a3e635]/20 blur-[95px]"
              />
              <svg
                aria-hidden="true"
                viewBox="0 0 400 800"
                fill="none"
                className="pointer-events-none absolute inset-0 w-full h-full opacity-25"
                preserveAspectRatio="none"
              >
                <path
                  d="M-40 180 C 120 120, 260 60, 380 -20"
                  stroke="rgba(163,230,53,0.35)"
                  strokeWidth="1"
                />
                <path
                  d="M420 580 C 310 690, 220 750, 140 820"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="1"
                />
              </svg>

              {/* 1. Top Header: X Close Button (Left) & MENU Label (Right) */}
              <div className="relative z-10 flex items-center justify-between">
                <motion.button
                  id="drawer-close-btn"
                  type="button"
                  initial={{ opacity: 0, rotate: -90, scale: 0.8 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 90, scale: 0.8 }}
                  transition={{ duration: 0.35, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ rotate: 90, scale: 1.05 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    soundManager.playClick();
                    setIsDrawerOpen(false);
                  }}
                  className="w-11 h-11 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 hover:border-[#a3e635]/50 text-white flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Close Menu"
                >
                  <X className="w-5 h-5" />
                </motion.button>

                <motion.div
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-center gap-3"
                >
                  <span className="font-mono-code text-[11px] font-semibold tracking-[0.3em] text-white/80 uppercase">
                    MENU
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-7 h-[2px] rounded-full bg-[#a3e635] shadow-[0_0_8px_#a3e635]"
                  />
                </motion.div>
              </div>

              {/* 2. Main Navigation: Vertical Numbered Links (01 HOME - 06 CONTACT) */}
              <nav
                aria-label="Main Mobile Navigation"
                className="relative z-10 my-auto flex flex-col gap-1 sm:gap-2 py-1"
              >
                {navLinks.map((link, idx) => {
                  const isActive = activeSection === link.id;
                  return (
                    <motion.button
                      key={link.id}
                      type="button"
                      id={`drawer-link-${link.id}`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.38,
                        delay: 0.1 + idx * 0.055,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => scrollTo(link.id)}
                      className="relative w-full px-5 py-2 sm:py-3 rounded-full flex items-center gap-4 text-left transition-colors duration-200 cursor-pointer group overflow-hidden"
                    >
                      {isActive && (
                        <motion.span
                          layoutId="mobileMenuActivePill"
                          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-[#a3e635]/[0.02] via-[#a3e635]/[0.1] to-[#a3e635]/[0.2] border border-[#a3e635]/40 shadow-[0_0_26px_rgba(163,230,53,0.14)] pointer-events-none"
                        />
                      )}

                      <span
                        className={`relative z-10 font-mono-code text-sm sm:text-base font-semibold tabular-nums w-6 shrink-0 transition-colors ${
                          isActive
                            ? 'text-[#b4f82e]'
                            : 'text-white/65 group-hover:text-white'
                        }`}
                      >
                        {link.num}
                      </span>

                      <span
                        aria-hidden="true"
                        className="relative z-10 w-px h-5 bg-white/15 shrink-0"
                      />

                      <div className="relative z-10 flex items-center gap-3 min-w-0">
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="w-2 h-2 rounded-full bg-[#b4f82e] shadow-[0_0_12px_#a3e635] shrink-0"
                          />
                        )}
                        <span
                          className={`font-display font-black uppercase tracking-wide text-[22px] sm:text-[26px] leading-none transition-transform duration-200 group-hover:translate-x-1 ${
                            isActive
                              ? 'text-[#b4f82e] drop-shadow-[0_0_14px_rgba(163,230,53,0.35)]'
                              : 'text-white group-hover:text-[#b4f82e]'
                          }`}
                        >
                          {link.label}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </nav>

              {/* 3. Bottom Area: Thin Divider, LET'S CONNECT & Connect Options Rising Smoothly */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 pt-2 pb-1"
              >
                <div className="relative h-px w-full bg-white/15 mb-3.5 sm:mb-4">
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 -translate-x-1/2 -top-[0.5px] w-12 h-[2px] rounded-full bg-[#a3e635] shadow-[0_0_10px_#a3e635]"
                  />
                </div>

                <p className="text-center font-mono-code text-[11px] tracking-[0.3em] text-white/60 uppercase mb-3">
                  LET&apos;S CONNECT
                </p>

                <div className="grid grid-cols-2 gap-2.5 max-w-[330px] mx-auto">
                  {/* WhatsApp */}
                  <a
                    href={websiteSettings.socialLinks?.whatsapp || PERSONAL_INFO.socialLinks.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    id="drawer-whatsapp-btn"
                    onClick={() => soundManager.playSuccess()}
                    className="group inline-flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-full bg-[#080d07]/95 border border-[#a3e635]/80 hover:border-[#b4f82e] hover:bg-[#a3e635]/12 text-white font-semibold text-xs animate-whatsapp-breathe transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] cursor-pointer whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <MessageCircle className="w-4 h-4 text-[#a3e635] shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6" />
                      <span className="truncate">WhatsApp</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-white/75 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </a>

                  {/* Google Chat */}
                  <a
                    href={PERSONAL_INFO.socialLinks.googleChat}
                    target="_blank"
                    rel="noopener noreferrer"
                    id="drawer-googlechat-btn"
                    onClick={() => soundManager.playClick()}
                    className="group inline-flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-full bg-white/[0.04] hover:bg-sky-500/10 border border-white/15 hover:border-sky-400/60 text-white font-semibold text-xs transition-all duration-200 hover:scale-[1.02] active:scale-[0.97] cursor-pointer whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <MessageSquare className="w-4 h-4 text-sky-400 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                      <span className="truncate">Google Chat</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-white/60 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </a>

                  {/* Instagram */}
                  <a
                    href={websiteSettings.socialLinks?.instagram || PERSONAL_INFO.socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    id="drawer-instagram-btn"
                    onClick={() => soundManager.playClick()}
                    className="group inline-flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-full bg-white/[0.04] hover:bg-pink-500/10 border border-white/15 hover:border-pink-400/60 text-white font-semibold text-xs transition-all duration-200 hover:scale-[1.02] active:scale-[0.97] cursor-pointer whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <Instagram className="w-4 h-4 text-pink-400 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                      <span className="truncate">Instagram</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-white/60 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </a>

                  {/* Pinterest */}
                  <a
                    href={websiteSettings.socialLinks?.pinterest || PERSONAL_INFO.socialLinks.pinterest}
                    target="_blank"
                    rel="noopener noreferrer"
                    id="drawer-pinterest-btn"
                    onClick={() => soundManager.playClick()}
                    className="group inline-flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-full bg-white/[0.04] hover:bg-rose-500/10 border border-white/15 hover:border-rose-400/60 text-white font-semibold text-xs transition-all duration-200 hover:scale-[1.02] active:scale-[0.97] cursor-pointer whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <svg
                        className="w-4 h-4 text-rose-400 fill-current shrink-0 transition-transform duration-200 group-hover:scale-110"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
                      </svg>
                      <span className="truncate">Pinterest</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-white/60 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </a>
                </div>
              </motion.div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
