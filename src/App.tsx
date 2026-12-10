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
import logoImg from './assets/logo.png';

export function App() {
  const { theme, uiLang, fontScale, fontFamily, showHome, loadingProvince } =
    useTerraStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-font', fontFamily);
    document.documentElement.lang = uiLang;
    document.documentElement.style.setProperty('--font-scale', String(fontScale));
  }, [theme, uiLang, fontScale, fontFamily]);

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
      <AboutModal />

      {loadingProvince && (
        <div className="loading-overlay">
          <div className="loading-card">
            <img src={logoImg} alt="Terraguessr" className="loading-logo" />
            <p>Loading province geometry...</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
