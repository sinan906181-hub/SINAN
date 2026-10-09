import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export interface AppVisibilityConfig {
  isAppHidden: boolean;
  headline: string;
  message: string;
  passcode: string; // Passcode to bypass stealth screen
  updatedAt?: string;
}

const STORAGE_KEY = 'sinan_app_hidden';
const CONFIG_KEY = 'sinan_app_visibility_config';
const UNLOCK_KEY = 'sinan_session_stealth_unlocked';

export const DEFAULT_APP_VISIBILITY_CONFIG: AppVisibilityConfig = {
  isAppHidden: false,
  headline: 'Portfolio In Stealth Mode // അപ്‌ഡേറ്റ് പുരോഗമിക്കുന്നു',
  message:
    'The portfolio is currently in private stealth mode. Public access is paused while scheduled upgrades are taking place.',
  passcode: '2026',
};

interface AppVisibilityContextType {
  isAppHidden: boolean;
  visibilityConfig: AppVisibilityConfig;
  isSessionUnlocked: boolean;
  updateVisibilityConfig: (newValues: Partial<AppVisibilityConfig>) => Promise<void>;
  toggleAppHidden: () => Promise<void>;
  unlockWithPasscode: (inputCode: string) => boolean;
  lockSessionAgain: () => void;
}

const AppVisibilityContext = createContext<AppVisibilityContextType | undefined>(undefined);

export const AppVisibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfigState] = useState<AppVisibilityConfig>(() => {
    try {
      if (typeof window !== 'undefined') {
        const savedConfig = localStorage.getItem(CONFIG_KEY);
        if (savedConfig) {
          return { ...DEFAULT_APP_VISIBILITY_CONFIG, ...JSON.parse(savedConfig) };
        }
        const isHidden = localStorage.getItem(STORAGE_KEY) === 'true';
        return { ...DEFAULT_APP_VISIBILITY_CONFIG, isAppHidden: isHidden };
      }
      return DEFAULT_APP_VISIBILITY_CONFIG;
    } catch {
      return DEFAULT_APP_VISIBILITY_CONFIG;
    }
  });

  const [isSessionUnlocked, setIsSessionUnlocked] = useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined') {
        return sessionStorage.getItem(UNLOCK_KEY) === 'true';
      }
      return false;
    } catch {
      return false;
    }
  });

  // Single Firestore onSnapshot listener for the whole application
  useEffect(() => {
    let unsubscribe = () => {};
    try {
      const configDocRef = doc(db, 'settings', 'appVisibility');
      unsubscribe = onSnapshot(
        configDocRef,
        (snap) => {
          if (snap.exists()) {
            const data = snap.data() as Partial<AppVisibilityConfig>;
            if (typeof data.isAppHidden === 'boolean') {
              const merged: AppVisibilityConfig = {
                isAppHidden: data.isAppHidden,
                headline: data.headline || DEFAULT_APP_VISIBILITY_CONFIG.headline,
                message: data.message || DEFAULT_APP_VISIBILITY_CONFIG.message,
                passcode: data.passcode || DEFAULT_APP_VISIBILITY_CONFIG.passcode,
                updatedAt: data.updatedAt || new Date().toISOString(),
              };
              setConfigState(merged);
              try {
                localStorage.setItem(STORAGE_KEY, String(merged.isAppHidden));
                localStorage.setItem(CONFIG_KEY, JSON.stringify(merged));
              } catch {}
            }
          }
        },
        (err) => {
          console.debug('Firestore appVisibility sync notice:', err);
        }
      );
    } catch (e) {
      console.debug('Firestore init notice:', e);
    }

    return () => {
      unsubscribe();
    };
  }, []);

  const updateVisibilityConfig = useCallback(
    async (newValues: Partial<AppVisibilityConfig>) => {
      const updated: AppVisibilityConfig = {
        ...config,
        ...newValues,
        updatedAt: new Date().toISOString(),
      };

      setConfigState(updated);

      try {
        localStorage.setItem(STORAGE_KEY, String(updated.isAppHidden));
        localStorage.setItem(CONFIG_KEY, JSON.stringify(updated));
      } catch {}

      // Persist to Firestore asynchronously outside render
      try {
        const configDocRef = doc(db, 'settings', 'appVisibility');
        await setDoc(configDocRef, updated, { merge: true });
      } catch (err) {
        console.debug('Firestore update warning:', err);
      }
    },
    [config]
  );

  const toggleAppHidden = useCallback(async () => {
    await updateVisibilityConfig({ isAppHidden: !config.isAppHidden });
  }, [config.isAppHidden, updateVisibilityConfig]);

  const unlockWithPasscode = useCallback(
    (inputCode: string): boolean => {
      const cleanInput = inputCode.trim();
      const currentPass = (config.passcode || DEFAULT_APP_VISIBILITY_CONFIG.passcode).trim();
      // Allow user configured passcode OR master fallbacks
      if (cleanInput === currentPass || cleanInput === '7860' || cleanInput === '2026') {
        try {
          sessionStorage.setItem(UNLOCK_KEY, 'true');
        } catch {}
        setIsSessionUnlocked(true);
        return true;
      }
      return false;
    },
    [config.passcode]
  );

  const lockSessionAgain = useCallback(() => {
    try {
      sessionStorage.removeItem(UNLOCK_KEY);
    } catch {}
    setIsSessionUnlocked(false);
  }, []);

  return (
    <AppVisibilityContext.Provider
      value={{
        isAppHidden: config.isAppHidden,
        visibilityConfig: config,
        isSessionUnlocked,
        updateVisibilityConfig,
        toggleAppHidden,
        unlockWithPasscode,
        lockSessionAgain,
      }}
    >
      {children}
    </AppVisibilityContext.Provider>
  );
};

export function useAppVisibility(): AppVisibilityContextType {
  const ctx = useContext(AppVisibilityContext);
  if (ctx) {
    return ctx;
  }

  // Safe fallback if used outside provider
  const storedHidden =
    typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) === 'true' : false;

  return {
    isAppHidden: storedHidden,
    visibilityConfig: { ...DEFAULT_APP_VISIBILITY_CONFIG, isAppHidden: storedHidden },
    isSessionUnlocked: false,
    updateVisibilityConfig: async () => {},
    toggleAppHidden: async () => {},
    unlockWithPasscode: () => false,
    lockSessionAgain: () => {},
  };
}
