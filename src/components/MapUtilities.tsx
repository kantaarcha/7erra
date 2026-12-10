import React from 'react';
import {
  Compass,
  Crosshair,
  Eye,
  EyeOff,
  Flame,
  Maximize2,
  Waves,
} from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';

export const MapUtilities: React.FC = () => {
  const {
    uiLang,
    mode,
    isTopDown,
    showLabels,
    showRiver,
    showMastery,
    flyToOverview,
    flyToInnerBangkok,
    toggleTopDown,
    toggleLabels,
    toggleRiver,
    toggleMastery,
  } = useTerraStore();

  const t = translations[uiLang];

  return (
    <aside className="map-utilities" aria-label="Map Utilities">
      <button
        type="button"
        className="util-btn"
        onClick={flyToOverview}
        title={t.overviewBtn}
      >
        <Maximize2 size={15} />
        <span className="util-label">{t.overviewBtn}</span>
      </button>

      <button
        type="button"
        className="util-btn"
        onClick={flyToInnerBangkok}
        title={t.innerZoomBtn}
      >
        <Crosshair size={15} />
        <span className="util-label">{t.innerZoomBtn}</span>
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

      <button
        type="button"
        className={`util-btn ${showRiver ? 'active-cyan' : ''}`}
        onClick={toggleRiver}
        title={t.riverOn}
      >
        <Waves size={15} />
        <span className="util-label">{t.riverOn}</span>
      </button>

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
  );
};
