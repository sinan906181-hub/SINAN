import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowUp,
  Github,
  Youtube,
  Instagram,
  Linkedin,
  MessageSquare,
  Sparkles,
  Shield,
} from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import { soundManager } from '../utils/audio';
import { getWebsiteSettings, PORTFOLIO_UPDATED_EVENT } from '../utils/portfolioManager';
import { Magnetic } from './Magnetic';

interface FooterProps {
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin }) => {
  const [settings, setSettings] = React.useState(getWebsiteSettings);

  React.useEffect(() => {
    const handleUpdate = () => {
      setSettings(getWebsiteSettings());
    };
    window.addEventListener(PORTFOLIO_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(PORTFOLIO_UPDATED_EVENT, handleUpdate);
  }, []);

  const scrollToTop = () => {
    soundManager.playClick();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { href: '#hero', label: 'Home' },
    { href: '#about', label: 'About' },
    { href: '#services', label: 'Services' },
    { href: '#projects', label: 'Projects' },
    { href: '#skills', label: 'Skills' },
    { href: '#contact', label: 'Contact' },
  ];

  return (
    <motion.footer
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="border-t border-white/10 bg-[#050507] text-white/60 text-xs py-16 px-4 sm:px-6 lg:px-12 select-none"
    >
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Top Tier */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          {/* Brand */}
          <div className="space-y-3 max-w-md">
            <div className="flex items-center gap-2.5">
              <div className="relative flex items-center justify-center w-8 h-8 rounded-xl bg-black border border-white/20 text-white p-1.5 shadow-md">
                <svg
                  viewBox="0 0 100 100"
                  fill="none"
                  className="w-full h-full text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-label="Sinan Globe Logo"
                >
                  <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="7" />
                  <line x1="6" y1="50" x2="94" y2="50" stroke="currentColor" strokeWidth="7" />
                  <line x1="12" y1="28" x2="88" y2="28" stroke="currentColor" strokeWidth="7" />
                  <line x1="12" y1="72" x2="88" y2="72" stroke="currentColor" strokeWidth="7" />
                  <line x1="50" y1="6" x2="50" y2="94" stroke="currentColor" strokeWidth="7" />
                  <ellipse cx="50" cy="50" rx="25" ry="44" stroke="currentColor" strokeWidth="7" />
                </svg>
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#a3e635]" />
              </div>
              <div>
                <span className="font-display font-black text-xl text-white tracking-wider block">
                  SINAN
                </span>
                <span className="text-[10px] text-[#a3e635] font-mono-code -mt-1 block">
                  {PERSONAL_INFO.fullName}
                </span>
              </div>
            </div>
            <p className="text-white/60 text-xs leading-relaxed font-mono-code">
              Creative Developer & Digital Storyteller based in Malappuram, Kerala. Transforming ideas into high-end interactive digital experiences.
            </p>
          </div>

          {/* Social Links */}
          <div className="flex items-center flex-wrap gap-2.5">
            <a
              href={settings.socialLinks?.youtube || PERSONAL_INFO.socialLinks.youtube}
              target="_blank"
              rel="noreferrer"
              className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-white/70 hover:text-red-400 border border-white/10 hover:border-red-400/40 transition-all"
              title="YouTube (@mhd_sinanka)"
              aria-label="YouTube Channel"
            >
              <Youtube className="w-4 h-4" />
            </a>

            <a
              href={settings.socialLinks?.github || 'https://github.com/sinan906181-hub'}
              target="_blank"
              rel="noreferrer"
              className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-white/70 hover:text-[#a3e635] border border-white/10 hover:border-[#a3e635]/40 transition-all"
              title="GitHub (@sinan906181-hub)"
              aria-label="GitHub (@sinan906181-hub)"
            >
              <Github className="w-4 h-4" />
            </a>

            <a
              href={settings.socialLinks?.instagram || PERSONAL_INFO.socialLinks.instagram}
              target="_blank"
              rel="noreferrer"
              className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-white/70 hover:text-pink-400 border border-white/10 hover:border-pink-400/40 transition-all"
              title="Instagram (@mhd_sinanka)"
              aria-label="Instagram (@mhd_sinanka)"
            >
              <Instagram className="w-4 h-4" />
            </a>

            <a
              href={PERSONAL_INFO.socialLinks.pinterest}
              target="_blank"
              rel="noreferrer"
              className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-white/70 hover:text-red-500 border border-white/10 hover:border-red-500/40 transition-all"
              title="Pinterest (pin.it/725lpVh8P)"
              aria-label="Pinterest"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z"/>
              </svg>
            </a>

            <a
              href={PERSONAL_INFO.socialLinks.linkedin}
              target="_blank"
              rel="noreferrer"
              className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-white/70 hover:text-sky-400 border border-white/10 hover:border-sky-400/40 transition-all"
              title="LinkedIn"
              aria-label="LinkedIn"
            >
              <Linkedin className="w-4 h-4" />
            </a>

            {/* Back to top */}
            <Magnetic strength={0.18} className="inline-block ml-2">
              <button
                onClick={scrollToTop}
                className="p-3 rounded-xl bg-[#a3e635]/10 hover:bg-[#a3e635] text-[#a3e635] hover:text-black border border-[#a3e635]/30 transition-all cursor-pointer shadow-lg shadow-[#a3e635]/10"
                title="Back to Top"
                aria-label="Scroll back to top"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </Magnetic>
          </div>
        </div>

        {/* Quick Links Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-6 border-t border-white/[0.06]">
          <div className="flex flex-wrap items-center gap-6">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative hover:text-[#a3e635] transition-colors font-mono-code text-xs text-white/60 uppercase after:content-[''] after:absolute after:left-0 after:-bottom-1 after:w-full after:h-[1.5px] after:bg-[#a3e635] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
              >
                {link.label}
              </a>
            ))}
          </div>

        </div>

        {/* Bottom Tier: Copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-white/[0.06] text-[11px] font-mono-code text-white/40">
          <div className="select-none">
            © {new Date().getFullYear()} {PERSONAL_INFO.fullName}. Built with intentional craft.
          </div>

          <div className="flex items-center gap-1.5 text-white/50">
            <span className="w-1.5 h-1.5 rounded-full bg-[#a3e635]" />
            <span>Black + Neon Lime Visual Identity System</span>
          </div>
        </div>
      </div>
    </motion.footer>
  );
};
