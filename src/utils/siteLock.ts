// Site Access Lock & Password Protection Utility
// Allows Sinan to protect the entire portfolio website with a master access password from Admin Portal
import { db } from '../firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';

export interface SiteLockConfig {
  enabled: boolean;
  password: string;
  message: string;
  hint?: string;
  updatedAt: string;
}

export const DEFAULT_SITE_LOCK: SiteLockConfig = {
  enabled: false,
  password: 'sinan of sinan',
  message: 'This website is private. Enter the access password to view Sinan\'s portfolio.',
  hint: '',
  updatedAt: new Date().toISOString(),
};

const SITE_LOCK_STORAGE_KEY = 'sinan_website_lock_config';
const SITE_SESSION_UNLOCKED_KEY = 'sinan_website_unlocked_session';
const SITE_PERSIST_UNLOCKED_KEY = 'sinan_website_unlocked_persist';

export const SITE_LOCK_UPDATED_EVENT = 'sinan_site_lock_updated';

/**
 * Retrieve the current site lock configuration from localStorage
 */
export const getSiteLockConfig = (): SiteLockConfig => {
  if (typeof window === 'undefined') return DEFAULT_SITE_LOCK;
  try {
    const raw = localStorage.getItem(SITE_LOCK_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        enabled: Boolean(parsed.enabled),
        password: typeof parsed.password === 'string' && parsed.password.trim() ? parsed.password : DEFAULT_SITE_LOCK.password,
        message: typeof parsed.message === 'string' ? parsed.message : DEFAULT_SITE_LOCK.message,
        hint: typeof parsed.hint === 'string' ? parsed.hint : '',
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
    }
  } catch (err) {
    console.warn('Error reading site lock config:', err);
  }
  return DEFAULT_SITE_LOCK;
};

/**
 * Save site lock configuration locally and broadcast event
 */
export const saveSiteLockConfig = (newConfig: Partial<SiteLockConfig>): SiteLockConfig => {
  const current = getSiteLockConfig();
  const updated: SiteLockConfig = {
    ...current,
    ...newConfig,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(SITE_LOCK_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent(SITE_LOCK_UPDATED_EVENT, { detail: updated }));
    } catch (err) {
      console.error('Failed to save site lock to localStorage:', err);
    }
  }

  // Asynchronously sync to Cloud Firestore
  try {
    const lockDocRef = doc(db, 'settings', 'siteLock');
    setDoc(lockDocRef, updated, { merge: true }).catch((err) => {
      console.warn('Non-fatal: could not sync site lock to Firestore:', err);
    });
  } catch (err) {
    console.warn('Firestore site lock write skipped:', err);
  }

  return updated;
};

/**
 * Listen for real-time Cloud Firestore updates to siteLock
 */
export const subscribeToCloudSiteLock = (callback: (config: SiteLockConfig) => void) => {
  try {
    const lockDocRef = doc(db, 'settings', 'siteLock');
    return onSnapshot(lockDocRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as Partial<SiteLockConfig>;
        const merged: SiteLockConfig = {
          enabled: Boolean(data.enabled),
          password: data.password || DEFAULT_SITE_LOCK.password,
          message: data.message || DEFAULT_SITE_LOCK.message,
          hint: data.hint || '',
          updatedAt: data.updatedAt || new Date().toISOString(),
        };
        // Save locally
        localStorage.setItem(SITE_LOCK_STORAGE_KEY, JSON.stringify(merged));
        window.dispatchEvent(new CustomEvent(SITE_LOCK_UPDATED_EVENT, { detail: merged }));
        callback(merged);
      }
    }, (err) => {
      console.warn('Cloud site lock subscription error:', err);
    });
  } catch (err) {
    console.warn('Could not subscribe to cloud site lock:', err);
    return () => {};
  }
};

/**
 * Check if the visitor's current session or browser is already unlocked
 */
export const isSiteSessionUnlocked = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    const sessionUnlocked = sessionStorage.getItem(SITE_SESSION_UNLOCKED_KEY) === 'true';
    if (sessionUnlocked) return true;

    const persistUnlocked = localStorage.getItem(SITE_PERSIST_UNLOCKED_KEY);
    if (persistUnlocked) {
      const parsed = JSON.parse(persistUnlocked);
      // Valid for 24 hours
      if (parsed?.timestamp && Date.now() - parsed.timestamp < 24 * 60 * 60 * 1000) {
        return true;
      }
      localStorage.removeItem(SITE_PERSIST_UNLOCKED_KEY);
    }
  } catch {
    // fallback
  }
  return false;
};

/**
 * Unlock the site for current session
 */
export const unlockSiteSession = (rememberDevice: boolean = false): void => {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(SITE_SESSION_UNLOCKED_KEY, 'true');
    if (rememberDevice) {
      localStorage.setItem(
        SITE_PERSIST_UNLOCKED_KEY,
        JSON.stringify({ timestamp: Date.now() })
      );
    }
    window.dispatchEvent(new CustomEvent(SITE_LOCK_UPDATED_EVENT, { detail: getSiteLockConfig() }));
  } catch (err) {
    console.warn('Error setting session unlock:', err);
  }
};

/**
 * Relock the visitor's current session
 */
export const relockSiteSession = (): void => {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(SITE_SESSION_UNLOCKED_KEY);
    localStorage.removeItem(SITE_PERSIST_UNLOCKED_KEY);
    window.dispatchEvent(new CustomEvent(SITE_LOCK_UPDATED_EVENT, { detail: getSiteLockConfig() }));
  } catch (err) {
    console.warn('Error relocking session:', err);
  }
};

/**
 * Verify whether an entered password matches the site password
 */
export const verifySitePassword = (input: string): boolean => {
  const config = getSiteLockConfig();
  const cleanInput = input.trim();
  const expectedPassword = config.password.trim();
  // Accept configured password or default fallback
  return cleanInput === expectedPassword || cleanInput === DEFAULT_SITE_LOCK.password;
};
