import { useEffect } from 'react';
import { useTerraStore } from './store/useTerraStore';
import { translations } from './i18n/translations';
import { Map3D } from './components/Map3D';
import { TopBar } from './components/TopBar';
import { ControlPanel } from './components/ControlPanel';
import { MapUtilities } from './components/MapUtilities';
import { AboutModal } from './components/AboutModal';

export function App() {
  const { theme, uiLang, loading, error, loadDataset } = useTerraStore();
  const t = translations[uiLang];

  useEffect(() => {
    loadDataset();
  }, [loadDataset]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.lang = uiLang;
  }, [theme, uiLang]);

  return (
    <div className={`app-shell theme-${theme}`}>
      <Map3D />
      <TopBar />
      <ControlPanel />
      <MapUtilities />
      <AboutModal />

      {loading && (
        <div className="loading-overlay">
          <div className="loading-card">
            <img src="/logo.png" alt="Terraforge" className="loading-logo" />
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
