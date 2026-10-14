// Administrator Portal Shortcut Configuration Utility
// Allows Sinan to customize the secret key combination to open the Admin Portal

export interface AdminShortcutConfig {
  ctrlKey: boolean;
  metaKey: boolean; // Windows key (Win) / Command (Cmd)
  altKey: boolean;
  shiftKey: boolean;
  key: string;      // e.g., 'w', 'a', 'p', '1'
  code?: string;    // e.g., 'KeyW'
}

export const DEFAULT_SHORTCUT: AdminShortcutConfig = {
  ctrlKey: true,
  metaKey: true,
  altKey: true,
  shiftKey: false,
  key: 'w',
  code: 'KeyW',
};

const SHORTCUT_STORAGE_KEY = 'sinan_admin_portal_shortcut';
export const SHORTCUT_UPDATED_EVENT = 'sinan_admin_shortcut_changed';

/**
 * Get current configured admin portal shortcut from localStorage
 */
export const getAdminShortcut = (): AdminShortcutConfig => {
  try {
    const saved = localStorage.getItem(SHORTCUT_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed.key === 'string') {
        return {
          ctrlKey: Boolean(parsed.ctrlKey),
          metaKey: Boolean(parsed.metaKey),
          altKey: Boolean(parsed.altKey),
          shiftKey: Boolean(parsed.shiftKey),
          key: (parsed.key || 'w').toLowerCase(),
          code: parsed.code || `Key${(parsed.key || 'w').toUpperCase()}`,
        };
      }
    }
  } catch (err) {
    console.warn('Error reading admin shortcut:', err);
  }
  return DEFAULT_SHORTCUT;
};

/**
 * Save new admin portal shortcut and notify listeners
 */
export const saveAdminShortcut = (config: AdminShortcutConfig): void => {
  const normalized: AdminShortcutConfig = {
    ctrlKey: Boolean(config.ctrlKey),
    metaKey: Boolean(config.metaKey),
    altKey: Boolean(config.altKey),
    shiftKey: Boolean(config.shiftKey),
    key: (config.key || 'w').toLowerCase(),
    code: config.code || `Key${(config.key || 'w').toUpperCase()}`,
  };

  localStorage.setItem(SHORTCUT_STORAGE_KEY, JSON.stringify(normalized));

  // Dispatch custom event for real-time listener update
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(SHORTCUT_UPDATED_EVENT, { detail: normalized })
    );
  }
};

/**
 * Reset admin portal shortcut to default Ctrl + Win + Alt + W
 */
export const resetAdminShortcut = (): AdminShortcutConfig => {
  saveAdminShortcut(DEFAULT_SHORTCUT);
  return DEFAULT_SHORTCUT;
};

/**
 * Format shortcut into human readable badges array
 */
export const getShortcutBadges = (config: AdminShortcutConfig): string[] => {
  const badges: string[] = [];
  if (config.ctrlKey) badges.push('Ctrl');
  if (config.metaKey) badges.push('Win (⊞)');
  if (config.altKey) badges.push('Alt');
  if (config.shiftKey) badges.push('Shift');
  badges.push((config.key || 'W').toUpperCase());
  return badges;
};

/**
 * Format shortcut into a single string e.g. "Ctrl + Win + Alt + W"
 */
export const formatShortcutString = (config: AdminShortcutConfig): string => {
  return getShortcutBadges(config).join(' + ');
};

/**
 * Check if a keyboard event matches the configured shortcut
 */
export const matchesAdminShortcut = (
  e: KeyboardEvent,
  config: AdminShortcutConfig
): boolean => {
  if (!e) return false;

  // Strict modifier checks
  if (Boolean(e.ctrlKey) !== config.ctrlKey) return false;
  if (Boolean(e.metaKey) !== config.metaKey) return false;
  if (Boolean(e.altKey) !== config.altKey) return false;
  if (Boolean(e.shiftKey) !== config.shiftKey) return false;

  const eventKey = (e.key || '').toLowerCase();
  const eventCode = e.code || '';
  const targetKey = (config.key || '').toLowerCase();

  const isKeyMatch = eventKey === targetKey;
  const isCodeMatch = config.code ? eventCode.toLowerCase() === config.code.toLowerCase() : false;

  return isKeyMatch || isCodeMatch;
};
