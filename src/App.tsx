import { useEffect } from 'react';
import { useTerraStore } from './store/useTerraStore';
import { translations } from './i18n/translations';
import { Map3D } from './components/Map3D';
import { TopBar } from './components/TopBar';
import { ControlPanel } from './components/ControlPanel';
import { MapUtilities } from './components/MapUtilities';
import { AboutModal } from './components/AboutModal';
import { ProgressModal } from './components/ProgressModal';
import logoImg from './assets/logo.png';

export function App() {
  const { theme, uiLang, fontScale, provinceCode, loading, error, loadProvince } =
    useTerraStore();
  const t = translations[uiLang];

  useEffect(() => {
    loadProvince(provinceCode);
    // Initial load on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.lang = uiLang;
    document.documentElement.style.setProperty('--font-scale', String(fontScale));
  }, [theme, uiLang, fontScale]);

  return (
    <div className={`app-shell theme-${theme}`}>
      <Map3D />
      <TopBar />
      <ControlPanel />
      <MapUtilities />
      <ProgressModal />
      <AboutModal />

      {loading && (
        <div className="loading-overlay">
          <div className="loading-card">
            <img src={logoImg} alt="Terraguessr" className="loading-logo" />
            <p>{t.loadingMap}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="loading-overlay">
          <div className="loading-card error">
            <p>Error: {error}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
