import React from 'react';
import {
  BarChart3,
  Info,
  Landmark,
  Layers,
  Moon,
  Settings,
  Sun,
  User,
} from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';
import logoImg from '../assets/logo.png';

export const TopBar: React.FC = () => {
  const {
    country,
    username,
    uiLang,
    theme,
    fontScale,
    scope,
    focusedProvinceCode,
    activeProvince,
    setShowHome,
    setCountry,
    setUiLang,
    toggleTheme,
    increaseFontScale,
    decreaseFontScale,
    setScope,
    openChangelog,
    setAboutOpen,
    setProgressOpen,
    setSettingsOpen,
  } = useTerraStore();

  const t = translations[uiLang];

  const contextLabel =
    focusedProvinceCode && activeProvince
      ? activeProvince.meta.name[uiLang]
      : country === 'US'
        ? scope === 'capitals'
          ? `${t.countryUsa} · ${t.usCapitalsSummary}`
          : `${t.countryUsa} · ${t.usAdminSummary}`
        : country === 'JP'
          ? `${t.countryJapan} · ${t.jpAdminSummary}`
          : country === 'MM'
            ? `${t.countryMyanmar} · ${t.mmAdminSummary}`
            : country === 'LA'
              ? scope === 'districts'
                ? `${t.countryLaos} · 148 ${t.districtsCountLabel}`
                : `${t.countryLaos} · ${t.laAdminSummary}`
              : scope === 'districts'
                ? t.allDistrictsTitle
                : scope === 'subdistricts'
                  ? t.allSubdistrictsNationalTitle
                  : `${t.countryThailand} · ${t.thAdminSummary}`;

  return (
    <header className="topbar">
      <div className="topbar-left">
        {/* Top-left 7erra brand icon / title opens Home */}
        <button
          type="button"
          className="brand-button"
          onClick={() => setShowHome(true)}
          title={t.homeTitle}
        >
          <img src={logoImg} alt="7erra Logo" className="brand-logo" />
          <div className="brand-text">
            <div className="brand-title-row">
              <h1 className="brand-title">{t.brandName}</h1>
              <span
                className="patch-tag clickable"
                onClick={(e) => {
                  e.stopPropagation();
                  openChangelog();
                }}
              >
                {t.patchLabel}
              </span>
            </div>
            <p className="brand-subtitle">{contextLabel}</p>
          </div>
        </button>

        {/* Distant Country Quick Buttons (TH-LA-MM mainland SEA | USA | Japan; TH<->LA<->MM switched on map!) */}
        <div className="world-jump-switch" role="group" aria-label="Region Hub">
          <button
            type="button"
            className={`prov-btn ${country === 'TH' || country === 'LA' || country === 'MM' ? 'active' : ''}`}
            onClick={() => setCountry('TH', 'all')}
          >
            {uiLang === 'th' ? 'ไทย · เพื่อนบ้าน' : 'TH · LA · MM'}
          </button>
          <button
            type="button"
            className={`prov-btn ${country === 'US' ? 'active' : ''}`}
            onClick={() => setCountry('US', 'all')}
          >
            {uiLang === 'th' ? 'สหรัฐฯ' : 'USA'}
          </button>
          <button
            type="button"
            className={`prov-btn ${country === 'JP' ? 'active' : ''}`}
            onClick={() => setCountry('JP', 'all')}
          >
            {uiLang === 'th' ? 'ญี่ปุ่น' : 'Japan'}
          </button>
        </div>
      </div>

      <div className="topbar-right">
        {/* Scope Switcher */}
        <div className="scope-switch" role="group" aria-label="Map Scope">
          {country === 'US' ? (
            <>
              <button
                type="button"
                className={`scope-btn ${scope !== 'capitals' ? 'active' : ''}`}
                onClick={() => void setScope('provinces')}
              >
                <Layers size={13} />
                <span>{t.scopeStates}</span>
              </button>
              <button
                type="button"
                className={`scope-btn ${scope === 'capitals' ? 'active' : ''}`}
                onClick={() => void setScope('capitals')}
              >
                <Landmark size={13} />
                <span>{t.scopeCapitals}</span>
              </button>
            </>
          ) : country === 'JP' ? (
            <button type="button" className="scope-btn active">
              <Layers size={13} />
              <span>{t.scopePrefectures}</span>
            </button>
          ) : country === 'MM' ? (
            <button type="button" className="scope-btn active">
              <Layers size={13} />
              <span>{t.scopeDivisions}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                className={`scope-btn ${scope === 'provinces' ? 'active' : ''}`}
                onClick={() => void setScope('provinces')}
              >
                <Layers size={13} />
                <span>{t.scopeProvinces}</span>
              </button>
              <button
                type="button"
                className={`scope-btn ${scope === 'districts' ? 'active' : ''}`}
                onClick={() => void setScope('districts')}
              >
                <span>{t.scopeDistricts}</span>
              </button>
              {country === 'TH' && (
                <button
                  type="button"
                  className={`scope-btn ${scope === 'subdistricts' ? 'active' : ''}`}
                  onClick={() => void setScope('subdistricts')}
                >
                  <span>{t.scopeSubdistricts}</span>
                </button>
              )}
            </>
          )}
        </div>

        {/* User badge on desktop */}
        <button
          type="button"
          className="user-pill-btn"
          onClick={() => setShowHome(true)}
          title={t.homeTitle}
        >
          <User size={13} className="accent-teal-icon" />
          <span>{username.trim() || 'คุณภูมิศาสตร์'}</span>
        </button>

        {/* Text Scale A- / A+ */}
        <div className="font-scale-switch" role="group" aria-label="Text Size">
          <button
            type="button"
            className="scale-btn"
            onClick={decreaseFontScale}
            disabled={fontScale <= 0.88}
            title={t.textSmaller}
            aria-label={t.textSmaller}
          >
            A-
          </button>
          <button
            type="button"
            className="scale-btn"
            onClick={increaseFontScale}
            disabled={fontScale >= 1.22}
            title={t.textLarger}
            aria-label={t.textLarger}
          >
            A+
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
          onClick={() => setProgressOpen(true)}
          title={t.progressTitle}
          aria-label={t.progressTitle}
        >
          <BarChart3 size={15} />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={() => setSettingsOpen(true)}
          title={t.settingsTitle}
          aria-label={t.settingsTitle}
        >
          <Settings size={15} />
        </button>

        <button
          type="button"
          className="icon-btn theme-nav-btn"
          onClick={toggleTheme}
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <button
          type="button"
          className="icon-btn about-nav-btn"
          onClick={() => setAboutOpen(true)}
          aria-label={t.aboutTitle}
        >
          <Info size={15} />
        </button>
      </div>
    </header>
  );
};
