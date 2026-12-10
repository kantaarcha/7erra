import { useEffect } from 'react';
import { useTerraStore } from './store/useTerraStore';
import { Map3D } from './components/Map3D';
import { TopBar } from './components/TopBar';
import { ControlPanel } from './components/ControlPanel';
import { MapUtilities } from './components/MapUtilities';
import { HomeView } from './components/HomeView';
import { ProgressModal } from './components/ProgressModal';
import { SettingsModal } from './components/SettingsModal';
import { AboutModal } from './components/AboutModal';
import { TutorialModal } from './components/TutorialModal';
import {
  playClickSound,
  setSoundEnabled as setAudioSoundEnabled,
} from './utils/sound';
import logoImg from './assets/logo.png';

export function App() {
  const { theme, uiLang, fontScale, soundEnabled, showHome, loadingProvince } =
    useTerraStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.lang = uiLang;
    document.documentElement.style.setProperty('--font-scale', String(fontScale));
  }, [theme, uiLang, fontScale]);

  useEffect(() => {
    setAudioSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest(
        'button, [role="tab"], [role="button"], select, input[type="checkbox"], .setting-toggle-row',
      );
      if (!interactive) return;
      if (
        interactive instanceof HTMLButtonElement ||
        interactive instanceof HTMLSelectElement ||
        interactive instanceof HTMLInputElement
      ) {
        if (interactive.disabled) return;
      }
      playClickSound();
    };
    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  return (
    <div className={`app-shell theme-${theme}`}>
      <Map3D />
      {!showHome && (
        <>
          <TopBar />
          <ControlPanel />
          <MapUtilities />
        </>
      )}
      <HomeView />
      <ProgressModal />
      <SettingsModal />
      <TutorialModal />
      <AboutModal />

      {loadingProvince && (
        <div className="loading-overlay">
          <div className="loading-card">
            <img src={logoImg} alt="7erra" className="loading-logo" />
            <p>Loading map geometry...</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
