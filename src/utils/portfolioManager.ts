// Centralized Portfolio Data & Management Utility
// Manages real-time updates for Projects, Services, About, Skills, Settings & Appearance
// Synchronizes across localStorage, browser memory, and Cloud Firestore

import { db } from '../firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import {
  AdminProjectItem,
  AdminServiceItem,
  AdminAboutData,
  AdminSkillItem,
  AdminWebsiteSettings,
  AdminAppearanceSettings,
  WhyAthifCard,
  AvailabilityStatusConfig,
  AvailabilityStatusItem,
  WorkUrlItem,
} from '../types/admin';
import { PERSONAL_INFO, PROJECTS_DATA } from '../data/portfolioData';
import sinanPortraitImage from '../assets/images/regenerated_image_1789091925380.png';

export const PORTFOLIO_UPDATED_EVENT = 'sinan_portfolio_updated';

// ----------------- DEFAULT SEED DATA -----------------

export const DEFAULT_PROJECTS: AdminProjectItem[] = PROJECTS_DATA.map((p, index) => ({
  id: p.id,
  title: p.title || p.name || 'Untitled Project',
  tagline: p.tagline || '',
  description: p.description,
  longDescription: p.longDescription || p.description,
  category: p.category || 'Web',
  tags: p.tags || [],
  image: p.image || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop',
  gallery: p.gallery || [],
  videoUrl: p.category === 'Creative' ? 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' : undefined,
  liveUrl: p.liveUrl || 'https://muhammedsinank.vercel.app/#projects',
  githubUrl: p.githubUrl || 'https://github.com/sinan906181-hub',
  featured: p.featured ?? true,
  year: p.year || '2026',
  role: p.role || 'Full Stack & UI Designer',
  order: index + 1,
  metrics: p.metrics || [
    { label: 'Latency', value: '<50ms' },
    { label: 'Satisfaction', value: '100%' },
  ],
  highlights: p.highlights || ['Optimized for sub-second load times', 'Custom interactive components'],
}));

export const DEFAULT_SERVICES: AdminServiceItem[] = [
  {
    num: '01',
    id: 'web-dev',
    title: 'WEB DEVELOPMENT',
    subtitle: 'Production SPAs, Next.js Platforms & Performance Architecture',
    description:
      'Custom web applications engineered with React 19, Next.js, and TypeScript. Optimized for sub-second load times, responsive mobile fluidity, SEO dominance, and high conversions.',
    deliverables: ['Custom Web Apps', 'Next.js & React 19', 'E-Commerce Integrations', 'SEO & Performance'],
    image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop',
    iconName: 'Code2',
    order: 1,
    enabled: true,
  },
  {
    num: '02',
    id: 'ui-ux',
    title: 'UI/UX DESIGN',
    subtitle: 'Human-Centered Prototyping, Wireframes & Design Systems',
    description:
      'Pixel-precise, accessible user interfaces designed in Figma with comprehensive design tokens, user journeys, interactive wireframes, and developer-ready component handoffs.',
    deliverables: ['Figma Design Systems', 'User Journey Mapping', 'Mobile App UI', 'WCAG AA Accessibility'],
    image: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?q=80&w=800&auto=format&fit=crop',
    iconName: 'Layout',
    order: 2,
    enabled: true,
  },
  {
    num: '03',
    id: 'creative-design',
    title: 'CREATIVE DESIGN',
    subtitle: 'Brand Identity, Editorial Visuals & Vector Art',
    description:
      'Distinctive visual identities that command attention. From typography pairings and bespoke logo marks to high-impact marketing collateral and social media asset kits.',
    deliverables: ['Brand Guidelines', 'Vector Illustrations', 'Social Creative Assets', 'Print & Merchandise'],
    image: 'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?q=80&w=800&auto=format&fit=crop',
    iconName: 'Palette',
    order: 3,
    enabled: true,
  },
  {
    num: '04',
    id: 'video-editing',
    title: 'VIDEO EDITING',
    subtitle: 'Cinematic Storytelling, Color Grading & Sound Mix',
    description:
      'High-retention video production for digital brands and YouTube creators. Precision pacing, DaVinci Resolve color grading, dynamic sound design, and narrative punch.',
    deliverables: ['Cinematic YouTube Videos', 'DaVinci Color Science', 'High-Retention Cuts', 'Audio Mastering'],
    image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=800&auto=format&fit=crop',
    iconName: 'Video',
    order: 4,
    enabled: true,
  },
  {
    num: '05',
    id: 'ai-automation',
    title: 'AI INTEGRATION',
    subtitle: 'Custom LLM Pipelines, Multimodal Agents & RAG Workflows',
    description:
      'Turn manual operations into autonomous software. Integrates Gemini models, streaming API responses, tool-calling agents, and real-time knowledge retrieval.',
    deliverables: ['Gemini API Assistants', 'Structured Extraction', 'Vector Search & RAG', 'Automated Content Ops'],
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop',
    iconName: 'Cpu',
    order: 5,
    enabled: true,
  },
];

export const DEFAULT_WHY_CARDS: WhyAthifCard[] = [
  {
    id: 'why-1',
    title: 'Obsessive Craftsmanship',
    description: 'Every pixel, margin, and easing curve is tuned for tactile delight and high clarity.',
    iconName: 'Sparkles',
    tag: '#QualityFirst',
  },
  {
    id: 'why-2',
    title: 'Sub-Second Speed',
    description: 'Zero bloat architecture. Built with React 19, code splitting, and asset optimization.',
    iconName: 'Zap',
    tag: '#Performance',
  },
  {
    id: 'why-3',
    title: 'Direct Engineer Access',
    description: 'No middle managers or agency friction. You collaborate directly with the creator.',
    iconName: 'MessageSquare',
    tag: '#Transparent',
  },
  {
    id: 'why-4',
    title: 'Modern AI & Tech Stack',
    description: 'Deep mastery of cutting-edge AI models, TypeScript, Next.js, and spatial web systems.',
    iconName: 'Cpu',
    tag: '#Innovation',
  },
];

export const DEFAULT_ABOUT: AdminAboutData = {
  photoUrl: sinanPortraitImage,
  hidePhoto: false,
  headlineStatement: 'I BUILD DIGITAL EXPERIENCES THAT PEOPLE REMEMBER.',
  bioParagraph1:
    'I am Hafiz Muhammed Sinan K, a creative developer and digital storyteller based in Malappuram, Kerala.',
  bioParagraph2:
    'I bridge the gap between high-concept visual aesthetics and high-performance frontend architecture. Every line of code and every micro-interaction is engineered to feel weightless, tactile, and unforgettable.',
  bioParagraph3:
    'Whether creating bespoke web platforms, crafting cinematic visual content on YouTube, or developing AI-assisted interfaces, I build experiences tailored for genuine growth.',
  stats: [
    { label: 'PROJECTS', value: '20+' },
    { label: 'CLIENTS', value: '30+' },
    { label: 'YEARS EXP', value: '1+' },
    { label: 'SATISFACTION', value: '100%' },
  ],
  whyTitle: 'Why Choose Athif & Sinan? (Value Guarantees)',
  whyCards: DEFAULT_WHY_CARDS,
};

export const DEFAULT_SKILLS: AdminSkillItem[] = [
  {
    id: 'sk-1',
    name: 'React 19 & Next.js',
    category: 'Code',
    experience: 'Core Weapon',
    desc: 'Server components, hooks, concurrent rendering & high performance.',
    tag: '#Frontend',
    level: 95,
    tools: ['React 19', 'Next.js App Router', 'Vite', 'React Query'],
    iconName: 'Code2',
    featured: true,
  },
  {
    id: 'sk-2',
    name: 'TypeScript & JavaScript',
    category: 'Code',
    experience: 'Type Safe',
    desc: 'Scalable architecture, strict typing, modern ECMAScript standards.',
    tag: '#Architecture',
    level: 90,
    tools: ['Strict TypeScript', 'ESNext', 'Generics', 'Node.js'],
    iconName: 'FileCode',
    featured: true,
  },
  {
    id: 'sk-3',
    name: 'Tailwind CSS',
    category: 'Code',
    experience: 'Fluid Engine',
    desc: 'Design token mapping, micro-animations, responsive layout engines.',
    tag: '#Styling',
    level: 98,
    tools: ['Tailwind v4', 'PostCSS', 'CSS Grid', 'Custom Tokens'],
    iconName: 'Palette',
    featured: true,
  },
  {
    id: 'sk-4',
    name: 'Figma & Design Systems',
    category: 'Design',
    experience: 'System Lead',
    desc: 'Component libraries, variables, auto-layout, interactive prototypes.',
    tag: '#Prototyping',
    level: 92,
    tools: ['Figma', 'Auto-Layout', 'Design Tokens', 'Variants'],
    iconName: 'Figma',
    featured: true,
  },
  {
    id: 'sk-5',
    name: 'UI/UX Design',
    category: 'Design',
    experience: 'Human Centered',
    desc: 'User journey mapping, wireframing, usability testing & visual balance.',
    tag: '#UX',
    level: 88,
    tools: ['User Testing', 'Wireframes', 'WCAG AA Accessibility'],
    iconName: 'Layout',
    featured: true,
  },
  {
    id: 'sk-6',
    name: 'Video & Motion Production',
    category: 'Motion',
    experience: 'Cinematic Flow',
    desc: 'Pacing, sound choreography, color node grading, storytelling.',
    tag: '#Video',
    level: 85,
    tools: ['DaVinci Resolve', 'Adobe Premiere', 'CapCut Pro', 'Color Grading'],
    iconName: 'Video',
    featured: true,
  },
  {
    id: 'sk-7',
    name: 'Gemini & AI Systems',
    category: 'AI',
    experience: 'Next-Gen',
    desc: 'Prompt engineering, structured schemas, multimodal inference, RAG.',
    tag: '#AI',
    level: 92,
    tools: ['Gemini 2.5', '@google/genai SDK', 'Streaming', 'Embeddings'],
    iconName: 'Cpu',
    featured: true,
  },
  {
    id: 'sk-8',
    name: 'Motion Design',
    category: 'Motion',
    experience: 'Kinetic Craft',
    desc: 'Creating smooth animations, transitions, visual effects, and interactive motion experiences.',
    tag: '#Motion',
    level: 88,
    tools: ['After Effects', 'Framer Motion', 'Lottie', 'GSAP'],
    iconName: 'Sparkles',
    featured: true,
  },
  {
    id: 'sk-9',
    name: 'Graphic Design',
    category: 'Design',
    experience: 'Visual Craft',
    desc: 'Brand identity, social media visuals, posters, thumbnails, and modern visual compositions.',
    tag: '#Design',
    level: 90,
    tools: ['Photoshop', 'Illustrator', 'Figma', 'Canva Pro'],
    iconName: 'Palette',
    featured: true,
  },
];

export const DEFAULT_AVAILABILITY_STATUS: AvailabilityStatusConfig = {
  activeStatusId: 'status-open',
  statuses: [
    {
      id: 'status-open',
      headerLabel: 'AVAILABILITY STATUS // 2026',
      badgeText: 'OPEN FOR WORK',
      badgeColor: 'lime',
      locationText: 'Malappuram District, Kerala, India',
      responseTimeText: 'Response Time: Within 2-4 hours (IST)',
      note: '',
    },
    {
      id: 'status-limited',
      headerLabel: 'AVAILABILITY STATUS // 2026',
      badgeText: 'LIMITED SLOTS',
      badgeColor: 'amber',
      locationText: 'Malappuram District, Kerala, India',
      responseTimeText: 'Response Time: Within 12 hours (IST)',
      note: 'Accepting selective creative & web projects.',
    },
    {
      id: 'status-booked',
      headerLabel: 'AVAILABILITY STATUS // 2026',
      badgeText: 'BOOKED OUT',
      badgeColor: 'rose',
      locationText: 'Malappuram District, Kerala, India',
      responseTimeText: 'Next availability opening soon',
      note: 'Currently focused on active client production.',
    },
  ],
};

export const DEFAULT_WEBSITE_SETTINGS: AdminWebsiteSettings = {
  websiteName: 'Sinan Portfolio',
  logoText: 'SINAN',
  logoBadge: 'CREATIVE DEV',
  faviconUrl: '/favicon.ico',
  heroFirstName: 'MUHAMMED',
  heroLastName: 'SINAN',
  heroRoles: [
    'Creative Developer',
    'UI/UX Designer',
    'Full-Stack Engineer',
    'Video Editor & Creator',
    'AI Systems Builder',
  ],
  heroTagline: 'Turning Ideas Into Digital Experiences.',
  email: PERSONAL_INFO.email,
  phone: PERSONAL_INFO.phone,
  location: PERSONAL_INFO.location,
  seoTitle: 'Hafiz Muhammed Sinan K — Creative Developer & UI/UX Designer',
  metaDescription:
    'Portfolio of Hafiz Muhammed Sinan K. Creative developer based in Malappuram, Kerala building high-performance web applications, video content, and AI interfaces.',
  socialLinks: {
    youtube: PERSONAL_INFO.socialLinks.youtube,
    github: PERSONAL_INFO.socialLinks.github,
    instagram: PERSONAL_INFO.socialLinks.instagram,
    pinterest: PERSONAL_INFO.socialLinks.pinterest,
    linkedin: PERSONAL_INFO.socialLinks.linkedin,
    whatsapp: PERSONAL_INFO.socialLinks.whatsapp,
    x: PERSONAL_INFO.socialLinks.x,
  },
  availabilityStatus: DEFAULT_AVAILABILITY_STATUS,
};

export const DEFAULT_APPEARANCE: AdminAppearanceSettings = {
  theme: 'dark',
  accentColor: '#a3e635',
  accentName: 'Neon Lime',
  backgroundStyle: 'void',
  animationSpeed: 'normal',
  enableCustomCursor: true,
  typography: 'modern',
};

// ----------------- STORAGE KEYS -----------------

const KEY_PROJECTS = 'sinan_admin_projects';
const KEY_SERVICES = 'sinan_admin_services';
const KEY_ABOUT = 'sinan_admin_about';
const KEY_SKILLS = 'sinan_admin_skills';
const KEY_WEBSITE = 'sinan_admin_website_settings';
const KEY_APPEARANCE = 'sinan_admin_appearance';
const KEY_WORK_URLS = 'sinan_admin_work_urls';

export const isSafeHttpUrl = (rawUrl: string): boolean => {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      host.startsWith('[') ||
      host.endsWith(']') ||
      host.includes(':') ||
      !host.includes('.') ||
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^(127\.|10\.|0\.|169\.254\.|192\.168\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|172\.(1[6-9]|2\d|3[0-1])\.|22[4-9]\.|2[3-5]\d\.)/.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
};

export const extractFallbackTitleFromUrl = (rawUrl: string): string => {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.replace(/^www\./i, '');
    const pathSegment = parsed.pathname
      .split('/')
      .filter(Boolean)[0];
    if (pathSegment) {
      const cleaned = decodeURIComponent(pathSegment).replace(/[-_]+/g, ' ').trim();
      if (cleaned.length >= 2 && cleaned.length <= 40) {
        return `${host} — ${cleaned}`;
      }
    }
    return host;
  } catch {
    return 'Featured Project';
  }
};

// Helper to broadcast update
export const broadcastPortfolioUpdate = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PORTFOLIO_UPDATED_EVENT));
  }
};

// ----------------- GETTERS & SETTERS -----------------

export const getProjects = (): AdminProjectItem[] => {
  if (typeof window === 'undefined') return DEFAULT_PROJECTS;
  try {
    const raw = localStorage.getItem(KEY_PROJECTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn('Error reading projects:', e);
  }
  return DEFAULT_PROJECTS;
};

export const saveProjects = (projects: AdminProjectItem[]): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEY_PROJECTS, JSON.stringify(projects));
  broadcastPortfolioUpdate();
  syncToCloud('projects', projects);
};

export const getServices = (): AdminServiceItem[] => {
  if (typeof window === 'undefined') return DEFAULT_SERVICES;
  try {
    const raw = localStorage.getItem(KEY_SERVICES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn('Error reading services:', e);
  }
  return DEFAULT_SERVICES;
};

export const saveServices = (services: AdminServiceItem[]): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEY_SERVICES, JSON.stringify(services));
  broadcastPortfolioUpdate();
  syncToCloud('services', services);
};

export const getAboutData = (): AdminAboutData => {
  if (typeof window === 'undefined') return DEFAULT_ABOUT;
  try {
    const raw = localStorage.getItem(KEY_ABOUT);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_ABOUT, ...parsed };
    }
  } catch (e) {
    console.warn('Error reading about data:', e);
  }
  return DEFAULT_ABOUT;
};

export const saveAboutData = (about: Partial<AdminAboutData>): void => {
  if (typeof window === 'undefined') return;
  const current = getAboutData();
  const updated = { ...current, ...about };
  localStorage.setItem(KEY_ABOUT, JSON.stringify(updated));
  broadcastPortfolioUpdate();
  syncToCloud('about', updated);
};

const KEY_SKILLS_SEED_V2 = 'sinan_skills_seed_v2';

const mergeMissingSeedSkills = (list: AdminSkillItem[]): AdminSkillItem[] => {
  const seedIds = ['sk-8', 'sk-9'];
  const existingNames = new Set(list.map((s) => s.name.trim().toLowerCase()));
  const existingIds = new Set(list.map((s) => s.id));
  const additions = DEFAULT_SKILLS.filter(
    (s) => seedIds.includes(s.id) && !existingIds.has(s.id) && !existingNames.has(s.name.trim().toLowerCase())
  );
  return additions.length > 0 ? [...list, ...additions] : list;
};

export const getSkills = (): AdminSkillItem[] => {
  if (typeof window === 'undefined') return DEFAULT_SKILLS;
  try {
    const raw = localStorage.getItem(KEY_SKILLS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        if (localStorage.getItem(KEY_SKILLS_SEED_V2) !== '1') {
          const merged = mergeMissingSeedSkills(parsed);
          localStorage.setItem(KEY_SKILLS_SEED_V2, '1');
          if (merged.length !== parsed.length) {
            localStorage.setItem(KEY_SKILLS, JSON.stringify(merged));
          }
          return merged;
        }
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Error reading skills:', e);
  }
  return DEFAULT_SKILLS;
};

export const saveSkills = (skills: AdminSkillItem[]): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEY_SKILLS, JSON.stringify(skills));
  broadcastPortfolioUpdate();
  syncToCloud('skills', skills);
};

export const getWebsiteSettings = (): AdminWebsiteSettings => {
  if (typeof window === 'undefined') return DEFAULT_WEBSITE_SETTINGS;
  try {
    const raw = localStorage.getItem(KEY_WEBSITE);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_WEBSITE_SETTINGS,
        ...parsed,
        availabilityStatus: parsed.availabilityStatus?.statuses?.length
          ? parsed.availabilityStatus
          : DEFAULT_AVAILABILITY_STATUS,
      };
    }
  } catch (e) {
    console.warn('Error reading website settings:', e);
  }
  return DEFAULT_WEBSITE_SETTINGS;
};

export const saveWebsiteSettings = (settings: Partial<AdminWebsiteSettings>): void => {
  if (typeof window === 'undefined') return;
  const current = getWebsiteSettings();
  const updated = { ...current, ...settings };
  localStorage.setItem(KEY_WEBSITE, JSON.stringify(updated));
  broadcastPortfolioUpdate();
  syncToCloud('website', updated);

  // Sync title & meta in document head
  if (updated.seoTitle && document.title) {
    document.title = updated.seoTitle;
  }
};

export const getAvailabilityStatusConfig = (): AvailabilityStatusConfig => {
  const settings = getWebsiteSettings();
  const config = settings.availabilityStatus;
  if (config && Array.isArray(config.statuses) && config.statuses.length > 0) {
    return config;
  }
  return DEFAULT_AVAILABILITY_STATUS;
};

export const getActiveAvailabilityStatus = (): AvailabilityStatusItem => {
  const config = getAvailabilityStatusConfig();
  return (
    config.statuses.find((s) => s.id === config.activeStatusId) ||
    config.statuses[0] ||
    DEFAULT_AVAILABILITY_STATUS.statuses[0]
  );
};

export const saveAvailabilityStatusConfig = (config: AvailabilityStatusConfig): void => {
  saveWebsiteSettings({ availabilityStatus: config });
};

export const getWorkUrls = (): WorkUrlItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEY_WORK_URLS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is WorkUrlItem =>
            Boolean(item && typeof item === 'object' && typeof item.id === 'string' && isSafeHttpUrl(item.url))
        );
      }
    }
  } catch (e) {
    console.warn('Error reading work URLs:', e);
  }
  return [];
};

export const saveWorkUrls = (items: WorkUrlItem[]): void => {
  if (typeof window === 'undefined') return;
  const sanitized = items.filter((item) => isSafeHttpUrl(item.url));
  localStorage.setItem(KEY_WORK_URLS, JSON.stringify(sanitized));
  broadcastPortfolioUpdate();
  syncToCloud('work_urls', sanitized);
};

export const getAppearanceSettings = (): AdminAppearanceSettings => {
  if (typeof window === 'undefined') return DEFAULT_APPEARANCE;
  try {
    const raw = localStorage.getItem(KEY_APPEARANCE);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_APPEARANCE, ...parsed };
    }
  } catch (e) {
    console.warn('Error reading appearance settings:', e);
  }
  return DEFAULT_APPEARANCE;
};

export const applyAppearanceToDOM = (appearance: AdminAppearanceSettings) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  // Set CSS variable for accent color
  root.style.setProperty('--accent-color', appearance.accentColor);
  root.style.setProperty('--accent-name', appearance.accentName);

  // Convert hex to rgb
  const hex = appearance.accentColor.replace('#', '');
  if (hex.length === 6) {
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    root.style.setProperty('--accent-rgb', `${r}, ${g}, ${b}`);
  }

  // Background style attribute
  document.body.setAttribute('data-bg-style', appearance.backgroundStyle);
  document.body.setAttribute('data-typography', appearance.typography);
};

export const saveAppearanceSettings = (appearance: Partial<AdminAppearanceSettings>): void => {
  if (typeof window === 'undefined') return;
  const current = getAppearanceSettings();
  const updated = { ...current, ...appearance };
  localStorage.setItem(KEY_APPEARANCE, JSON.stringify(updated));
  applyAppearanceToDOM(updated);
  broadcastPortfolioUpdate();
  syncToCloud('appearance', updated);
};

// ----------------- FIRESTORE CLOUD SYNC -----------------

const syncToCloud = async (key: string, data: any) => {
  try {
    const docRef = doc(db, 'settings', `portfolio_${key}`);
    await setDoc(docRef, { data, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.warn(`Could not sync ${key} to Firestore cloud:`, err);
  }
};

/**
 * Initializes listeners to load any Cloud updates when online
 */
let cloudSyncInitialized = false;

export const initPortfolioCloudSync = () => {
  if (typeof window === 'undefined' || cloudSyncInitialized) return;
  cloudSyncInitialized = true;

  // Apply appearance on initial mount
  applyAppearanceToDOM(getAppearanceSettings());

  // Cross-tab instant sync via localStorage storage events
  window.addEventListener('storage', (e) => {
    if (e.key && e.key.startsWith('sinan_admin_')) {
      broadcastPortfolioUpdate();
    }
  });

  const collections = ['projects', 'services', 'about', 'skills', 'website', 'appearance', 'work_urls'];
  collections.forEach((key) => {
    try {
      const docRef = doc(db, 'settings', `portfolio_${key}`);
      onSnapshot(docRef, (snap) => {
        if (snap.exists()) {
          const cloudData = snap.data()?.data;
          if (cloudData) {
            const storageKey = `sinan_admin_${key === 'website' ? 'website_settings' : key}`;
            if (key === 'skills' && Array.isArray(cloudData)) {
              const cloudSeedKey = 'sinan_skills_cloud_seed_v2';
              if (localStorage.getItem(cloudSeedKey) !== '1') {
                const merged = mergeMissingSeedSkills(cloudData);
                localStorage.setItem(cloudSeedKey, '1');
                localStorage.setItem(KEY_SKILLS_SEED_V2, '1');
                localStorage.setItem(storageKey, JSON.stringify(merged));
              } else {
                localStorage.setItem(storageKey, JSON.stringify(cloudData));
              }
            } else {
              localStorage.setItem(storageKey, JSON.stringify(cloudData));
            }
            if (key === 'appearance') {
              applyAppearanceToDOM(cloudData);
            }
            broadcastPortfolioUpdate();
          }
        }
      }, (_error) => {
        // Silently tolerate if offline or permission denied
      });
    } catch (e) {
      // Ignore
    }
  });
};
