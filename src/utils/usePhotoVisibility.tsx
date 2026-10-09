import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

const STORAGE_KEY = 'sinan_hide_profile_photo';

interface PhotoVisibilityContextType {
  hidePhoto: boolean;
  toggleHidePhoto: (explicitValue?: boolean) => void;
  setHidePhoto: (explicitValue?: boolean) => void;
}

const PhotoVisibilityContext = createContext<PhotoVisibilityContextType | undefined>(undefined);

export const PhotoVisibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hidePhoto, setHidePhotoState] = useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined') {
        return localStorage.getItem(STORAGE_KEY) === 'true';
      }
      return false;
    } catch {
      return false;
    }
  });

  // Sync from Firestore in background (single listener for whole app)
  useEffect(() => {
    let unsubscribe = () => {};
    try {
      const configDocRef = doc(db, 'settings', 'portfolioConfig');
      unsubscribe = onSnapshot(
        configDocRef,
        (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            if (typeof data.hideProfilePhoto === 'boolean') {
              setHidePhotoState(data.hideProfilePhoto);
              try {
                localStorage.setItem(STORAGE_KEY, String(data.hideProfilePhoto));
              } catch {}
            }
          }
        },
        (err) => {
          console.debug('Firestore photo visibility listener notice:', err);
        }
      );
    } catch (e) {
      console.debug('Firestore init notice:', e);
    }

    return () => {
      unsubscribe();
    };
  }, []);

  const toggleHidePhoto = useCallback(
    (explicitValue?: boolean) => {
      const nextVal = typeof explicitValue === 'boolean' ? explicitValue : !hidePhoto;
      setHidePhotoState(nextVal);

      try {
        localStorage.setItem(STORAGE_KEY, String(nextVal));
      } catch {}

      // Persist to Firestore asynchronously outside render
      (async () => {
        try {
          const configDocRef = doc(db, 'settings', 'portfolioConfig');
          await setDoc(configDocRef, { hideProfilePhoto: nextVal }, { merge: true });
        } catch (err) {
          console.debug('Firestore photo config save notice:', err);
        }
      })();
    },
    [hidePhoto]
  );

  return (
    <PhotoVisibilityContext.Provider
      value={{
        hidePhoto,
        toggleHidePhoto,
        setHidePhoto: toggleHidePhoto,
      }}
    >
      {children}
    </PhotoVisibilityContext.Provider>
  );
};

export function usePhotoVisibility(): PhotoVisibilityContextType {
  const ctx = useContext(PhotoVisibilityContext);
  if (ctx) {
    return ctx;
  }

  // Safe fallback if used outside provider
  const stored = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) === 'true' : false;
  return {
    hidePhoto: stored,
    toggleHidePhoto: () => {},
    setHidePhoto: () => {},
  };
}
