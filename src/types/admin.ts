export type AdminTab =
  | 'dashboard'
  | 'portfolio'
  | 'services'
  | 'about'
  | 'skills'
  | 'messages'
  | 'settings'
  | 'appearance'
  | 'security'
  | 'overview'
  | 'activity'
  | 'notifications';

export interface AdminProjectItem {
  id: string;
  title: string;
  tagline?: string;
  description: string;
  longDescription?: string;
  category: 'Web' | 'AI' | 'Design' | 'Creative' | 'Mobile' | string;
  tags: string[];
  image: string;
  gallery?: string[];
  videoUrl?: string;
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
  year?: string;
  role?: string;
  order: number;
  metrics?: { label: string; value: string }[];
  highlights?: string[];
}

export interface AdminServiceItem {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  image: string;
  iconName: string;
  order: number;
  enabled: boolean;
}

export interface WhyAthifCard {
  id: string;
  title: string;
  description: string;
  iconName: string;
  tag: string;
}

export interface AdminAboutData {
  photoUrl: string;
  hidePhoto: boolean;
  headlineStatement: string;
  bioParagraph1: string;
  bioParagraph2: string;
  bioParagraph3: string;
  stats: { label: string; value: string }[];
  whyTitle: string;
  whyCards: WhyAthifCard[];
}

export interface AdminSkillItem {
  id: string;
  name: string;
  category: 'Code' | 'Design' | 'Motion' | 'AI' | 'Backend' | 'Tools';
  experience: string;
  desc: string;
  tag: string;
  level: number; // 0 - 100
  tools: string[];
  iconName: string;
  featured?: boolean;
}

export interface AvailabilityStatusItem {
  id: string;
  headerLabel: string;
  badgeText: string;
  badgeColor: 'lime' | 'amber' | 'rose' | 'sky';
  locationText: string;
  responseTimeText: string;
  note?: string;
}

export interface AvailabilityStatusConfig {
  activeStatusId: string;
  statuses: AvailabilityStatusItem[];
}

export interface WorkUrlItem {
  id: string;
  url: string;
  title: string;
  description?: string;
  image?: string;
  enabled: boolean;
  metadataFetched?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminWebsiteSettings {
  websiteName: string;
  logoText: string;
  logoBadge: string;
  faviconUrl: string;
  heroFirstName: string;
  heroLastName: string;
  heroRoles: string[];
  heroTagline: string;
  email: string;
  phone: string;
  location: string;
  seoTitle: string;
  metaDescription: string;
  socialLinks: {
    youtube: string;
    github: string;
    instagram: string;
    pinterest: string;
    linkedin: string;
    whatsapp: string;
    x?: string;
  };
  availabilityStatus?: AvailabilityStatusConfig;
}

export interface AdminAppearanceSettings {
  theme: 'dark' | 'light' | 'auto';
  accentColor: string; // e.g. #a3e635
  accentName: string; // e.g. 'Neon Lime'
  backgroundStyle: 'mesh' | 'void' | 'grid' | 'stars';
  animationSpeed: 'normal' | 'fast' | 'reduced';
  enableCustomCursor: boolean;
  typography: 'modern' | 'high-fashion' | 'mono';
}

export interface ChatTurn {
  id: string;
  sender: 'visitor' | 'ai';
  text: string;
  timestamp: string;
}

export interface ContactInquiry {
  id: string;
  firestoreDocId?: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  timestamp: string;
  date: string;
  read: boolean;
  status: 'new' | 'replied' | 'archived';
  starred?: boolean;
  phone?: string;
  aiReplied?: boolean;
  aiReplyText?: string;
  aiReplyTimestamp?: string;
  conversation?: ChatTurn[];
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'System Engineer' | 'Viewer';
  avatarUrl: string;
  lastLogin: string;
}

export interface SystemMetric {
  id: string;
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
  timeframe: string;
  iconName: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  category: 'Auth' | 'Deployment' | 'Database' | 'Security' | 'API';
  ip: string;
  status: 'success' | 'warning' | 'error' | 'info';
  details: Record<string, any>;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  priority: 'high' | 'medium' | 'low';
  type: 'security' | 'system' | 'message' | 'deployment';
}

export interface ServerNode {
  id: string;
  name: string;
  region: string;
  status: 'healthy' | 'degraded' | 'offline';
  cpu: number; // percentage
  memory: number; // percentage
  latency: number; // ms
  uptime: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'info' | 'warning' | 'error';
}
