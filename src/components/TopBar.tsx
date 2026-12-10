import React from 'react';
import { Info, Moon, Sun, Layers, Globe } from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';

export const TopBar: React.FC = () => {
  const {
    uiLang,
    theme,
    scope,
    focusedDistrictCode,
    dataset,
    setUiLang,
    toggleTheme,
    setScope,
    setAboutOpen,
  } = useTerraStore();

  const t = translations[uiLang];
  const focusedDist =
    focusedDistrictCode && dataset
      ? dataset.districts.find((d) => d.code === focusedDistrictCode)
      : null;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="brand-button"
          onClick={() => setAboutOpen(true)}
          title={t.aboutTitle}
        >
          <img src="/logo.png" alt="Terraforge Logo" className="brand-logo" />
          <div className="brand-text">
            <div className="brand-title-row">
              <h1 className="brand-title">{t.brandName}</h1>
              <span className="patch-tag">{t.patchLabel}</span>
            </div>
            <p className="brand-subtitle">{t.brandTagline}</p>
          </div>
        </button>

        <div className="region-pill">
          <Globe size={14} className="accent-teal-icon" />
          <span className="region-name">{t.regionTitle}</span>
          <span className="region-meta">
            {focusedDist
              ? uiLang === 'th'
                ? `${focusedDist.typeLabel.th}${focusedDist.name.th}`
                : focusedDist.name.en
              : t.regionSubtitle}
          </span>
        </div>
      </div>

      <div className="topbar-right">
        <div className="scope-switch" role="group" aria-label="Map Scope">
          <button
            type="button"
            className={`scope-btn ${scope === 'districts' ? 'active' : ''}`}
            onClick={() => setScope('districts', null)}
          >
            <Layers size={14} />
            <span>{t.scopeDistricts}</span>
          </button>
          <button
            type="button"
            className={`scope-btn ${scope === 'subdistricts' ? 'active' : ''}`}
            onClick={() => setScope('subdistricts', focusedDistrictCode)}
          >
            <span>{t.scopeSubdistricts}</span>
          </button>
        </div>

        <div className="lang-switch" role="group" aria-label={t.uiLangLabel}>
          <button
            type="button"
            className={`lang-btn ${uiLang === 'th' ? 'active' : ''}`}
            onClick={() => setUiLang('th')}
          >
            ไทย
          </button>
          <button
            type="button"
            className={`lang-btn ${uiLang === 'en' ? 'active' : ''}`}
            onClick={() => setUiLang('en')}
          >
            EN
          </button>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={() => setAboutOpen(true)}
          aria-label={t.aboutTitle}
        >
          <Info size={16} />
        </button>
      </div>
    </header>
  );
};
