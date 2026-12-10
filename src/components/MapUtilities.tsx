import React, { useState } from 'react';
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
    showMastery,
    thailandData,
    hoveredRiverId,
    setHoveredRiverId,
    flyToCurrentScope,
    flyToInnerCore,
    toggleTopDown,
    toggleLabels,
    toggleMastery,
  } = useTerraStore();

  const [riversPanelOpen, setRiversPanelOpen] = useState(false);
  const t = translations[uiLang];

  return (
    <div className="map-utilities-wrap">
      {riversPanelOpen && (
        <div className="rivers-lineup-popover">
          <div className="rivers-popover-head">
            <Waves size={14} className="accent-cyan-icon" />
            <strong>{t.riversLineupLabel}</strong>
          </div>
          <div className="rivers-chip-list">
            {thailandData.rivers.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`river-chip-btn ${hoveredRiverId === r.id ? 'active' : ''}`}
                onMouseEnter={() => setHoveredRiverId(r.id)}
                onMouseLeave={() => setHoveredRiverId(null)}
                onClick={() =>
                  setHoveredRiverId(hoveredRiverId === r.id ? null : r.id)
                }
              >
                {r.name[uiLang]}
              </button>
            ))}
          </div>
        </div>
      )}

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
          className="util-btn"
          onClick={flyToInnerCore}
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
          className={`util-btn ${riversPanelOpen ? 'active-cyan' : ''}`}
          onClick={() => setRiversPanelOpen(!riversPanelOpen)}
          title={t.riversLineupLabel}
        >
          <Waves size={15} />
          <span className="util-label">{t.riversLineupLabel}</span>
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
    </div>
  );
};
