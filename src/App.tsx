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
import logoImg from './assets/logo.png';

export function App() {
  const { theme, uiLang, fontScale, showHome, loadingProvince } =
    useTerraStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.lang = uiLang;
    document.documentElement.style.setProperty('--font-scale', String(fontScale));
  }, [theme, uiLang, fontScale]);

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
