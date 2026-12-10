import React from 'react';
import {
  Compass,
  Eye,
  EyeOff,
  Flame,
  Maximize2,
} from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';

export const MapUtilities: React.FC = () => {
  const {
    uiLang,
    mode,
    isTopDown,
    showLabels,
    showMastery,
    flyToCurrentScope,
    toggleTopDown,
    toggleLabels,
    toggleMastery,
  } = useTerraStore();

  const t = translations[uiLang];

  return (
    <div className="map-utilities-wrap">
      <aside className="map-utilities" aria-label="Map Utilities">
        <button
          type="button"
          className="util-btn"
          onClick={flyToCurrentScope}
          title={t.overviewBtn}
        >
          <Maximize2 size={15} />
          <span className="util-label">{t.overviewBtn}</span>
        </button>

        <button
          type="button"
          className={`util-btn ${isTopDown ? 'active' : ''}`}
          onClick={toggleTopDown}
          title={isTopDown ? t.tilt3d : t.tilt2d}
        >
          <Compass size={15} />
          <span className="util-label">{isTopDown ? t.tilt3d : t.tilt2d}</span>
        </button>

        {mode === 'explore' && (
          <button
            type="button"
            className={`util-btn ${showLabels ? 'active' : ''}`}
            onClick={toggleLabels}
            title={showLabels ? t.labelsOff : t.labelsOn}
          >
            {showLabels ? <Eye size={15} /> : <EyeOff size={15} />}
            <span className="util-label">{t.labelsOn}</span>
          </button>
        )}

        {mode === 'explore' && (
          <button
            type="button"
            className={`util-btn ${showMastery ? 'active-amber' : ''}`}
            onClick={toggleMastery}
            title={t.heatmapOn}
          >
            <Flame size={15} />
            <span className="util-label">{t.heatmapOn}</span>
          </button>
        )}
      </aside>
    </div>
  );
};
