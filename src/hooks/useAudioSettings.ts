import { useEffect, useState } from 'react';
import { audioManager, type AudioSettings } from '../services/audioManager';

export function useAudioSettings() {
  const [settings, setSettings] = useState<AudioSettings>(() => audioManager.getSettings());

  useEffect(() => {
    audioManager.init();
    return audioManager.subscribe(setSettings);
  }, []);

  return {
    settings,
    updateSettings: (partial: Partial<AudioSettings>) => audioManager.updateSettings(partial),
    toggleBgm: () => audioManager.toggleBgm(),
    toggleSfx: () => audioManager.toggleSfx(),
    toggleMuteAll: () => audioManager.toggleMuteAll(),
    resetSettings: () => audioManager.resetSettings(),
  };
}
