import { createContext, useContext, useCallback } from 'react';
import { sounds, setSoundEnabled, isSoundEnabled } from '../utils/sounds.js';

const SoundContext = createContext(null);

export function SoundProvider({ children }) {
  const play = useCallback((name) => {
    if (sounds[name]) sounds[name]();
  }, []);

  const toggle = useCallback((enabled) => {
    setSoundEnabled(enabled);
  }, []);

  return (
    <SoundContext.Provider value={{ play, toggle, enabled: isSoundEnabled() }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  return useContext(SoundContext) || { play: () => {}, toggle: () => {}, enabled: true };
}
