import React from 'react';
import { ChevronDown, Globe, Info, Map as MapIcon, MapPin, Moon, Settings, Sun } from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';
import {
  COUNTRY_BY_CODE,
  COUNTRY_CATALOG,
  COUNTRY_ZONES,
} from '../data/countryCatalog';
import type { CountryCode } from '../types/geo';
import logoImg from '../assets/logo.png';

export const TopBar: React.FC = () => {
  const {
    country,
    activeProvince,
    uiLang,
    theme,
    fontScale,
    username,
    scope,
    worldProjection,
    focusedProvinceCode,
    focusedDistrictCode,
    selectedComingSoon,
    showHome,
    loadingCountry,
    setShowHome,
    setCountry,
    setScope,
    setWorldProjection,
    setUiLang,
    toggleTheme,
    increaseFontScale,
    decreaseFontScale,
    setSettingsOpen,
    setAboutOpen,
    setAboutTab,
    enterAllDistricts,
    enterAllSubdistricts,
    enterLaosDistricts,
  } = useTerraStore();

  const t = translations[uiLang];

  if (showHome) return null;

  const isWorld = country === 'WORLD';
  const entry = !isWorld ? COUNTRY_BY_CODE[country] : null;
  const focusedDistrictObj = activeProvince?.districts.find(
    (d) => d.code === focusedDistrictCode,
  );

  let contextLabel = t.worldAdminSummary;
  if (isWorld) {
    contextLabel =
      selectedComingSoon && !selectedComingSoon.playableCode
        ? `${selectedComingSoon.name[uiLang]} · ${t.comingSoonBadge}`
        : scope === 'capitals'
          ? t.scopeWorldCapitals
          : t.worldAdminSummary;
  } else if (country === 'TH') {
    if (scope === 'capitals') {
      contextLabel = entry ? entry.capitalScope[uiLang] : t.scopeCapitalsGeneric;
    } else if (!focusedProvinceCode) {
      contextLabel =
        scope === 'provinces'
          ? entry?.summary[uiLang] ?? ''
          : scope === 'districts'
            ? t.allThailandDistrictsLabel
            : t.allThailandSubdistrictsLabel;
    } else if (activeProvince) {
      contextLabel =
        focusedDistrictObj && scope === 'subdistricts'
          ? `${activeProvince.meta.name[uiLang]} · ${focusedDistrictObj.name[uiLang]}`
          : activeProvince.meta.name[uiLang];
    }
  } else if (country === 'LA') {
    if (scope === 'capitals') {
      contextLabel = entry ? entry.capitalScope[uiLang] : t.scopeCapitalsGeneric;
    } else if (scope === 'districts') {
      contextLabel = focusedProvinceCode
        ? `${activeProvince?.meta.name[uiLang] ?? focusedProvinceCode} · ${t.scopeDistricts}`
        : t.allLaosDistrictsLabel;
    } else {
      contextLabel = entry?.summary[uiLang] ?? '';
    }
  } else if (entry) {
    contextLabel =
      scope === 'capitals' ? entry.capitalScope[uiLang] : entry.summary[uiLang];
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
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
              <span className="patch-tag">{t.patchLabel}</span>
            </div>
            <span className="brand-subtitle">
              {username.trim() || 'คุณภูมิศาสตร์'} ·{' '}
              {loadingCountry
                ? uiLang === 'th'
                  ? 'กำลังโหลดข้อมูล...'
                  : 'Loading country data...'
                : contextLabel}
            </span>
          </div>
        </button>

        <div className="top-nav-group">
          <div className="terra-select-wrap topbar-select-wrap">
            <select
              className="terra-select top-country-select"
              value={country}
              aria-label={t.countryWorld}
              onChange={(e) => {
                const next = e.target.value as CountryCode;
                setCountry(next, 'all', 'provinces');
              }}
            >
              <option value="WORLD">
                🌍 {t.countryWorld} (177)
              </option>
              {COUNTRY_ZONES.map((z) => {
                const list = COUNTRY_CATALOG.filter((c) => c.zone === z.id);
                return (
                  <optgroup key={z.id} label={z.label[uiLang]}>
                    {list.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} · {c.name[uiLang]} ({c.unitCount})
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
            <ChevronDown size={13} className="terra-select-chevron" />
          </div>

          {/* World Projection Pill Switch: 3D Globe vs Flat World Map */}
          {isWorld && (
            <div className="pill-group" role="group" aria-label="World Projection">
              <button
                type="button"
                className={`pill-btn ${worldProjection === 'globe' ? 'active' : ''}`}
                onClick={() => setWorldProjection('globe')}
              >
                <Globe size={13} />
                <span>{t.globeLabel}</span>
              </button>
              <button
                type="button"
                className={`pill-btn ${worldProjection === 'flat' ? 'active' : ''}`}
                onClick={() => setWorldProjection('flat')}
              >
                <MapIcon size={13} />
                <span>{t.flatLabel}</span>
              </button>
            </div>
          )}

          {/* World Scope Switcher: Countries (177) vs World Capitals (177) */}
          {isWorld && (
            <div className="pill-group" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'provinces'}
                className={`pill-btn ${scope === 'provinces' ? 'active' : ''}`}
                onClick={() => setScope('provinces')}
              >
                {t.scopeWorldCountries}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'capitals'}
                className={`pill-btn ${scope === 'capitals' ? 'active' : ''}`}
                onClick={() => setScope('capitals')}
              >
                <MapPin size={12} />
                <span>{t.scopeWorldCapitals}</span>
              </button>
            </div>
          )}

          {/* Country Scope Switchers */}
          {country === 'TH' && (
            <div className="pill-group" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'provinces'}
                className={`pill-btn ${scope === 'provinces' ? 'active' : ''}`}
                onClick={() => setScope('provinces')}
              >
                {entry?.adminScope[uiLang]}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'capitals'}
                className={`pill-btn ${scope === 'capitals' ? 'active' : ''}`}
                onClick={() => setScope('capitals')}
              >
                <MapPin size={12} />
                <span>{t.scopeCapitalsGeneric}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'districts'}
                className={`pill-btn ${scope === 'districts' ? 'active' : ''}`}
                onClick={() => {
                  if (!focusedProvinceCode) enterAllDistricts('all');
                  else setScope('districts');
                }}
              >
                {t.scopeDistricts}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'subdistricts'}
                className={`pill-btn ${scope === 'subdistricts' ? 'active' : ''}`}
                onClick={() => {
                  if (!focusedProvinceCode) enterAllSubdistricts('all');
                  else setScope('subdistricts');
                }}
              >
                {t.scopeSubdistricts}
              </button>
            </div>
          )}

          {country === 'LA' && (
            <div className="pill-group" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'provinces'}
                className={`pill-btn ${scope === 'provinces' ? 'active' : ''}`}
                onClick={() => setScope('provinces')}
              >
                {entry?.adminScope[uiLang]}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'capitals'}
                className={`pill-btn ${scope === 'capitals' ? 'active' : ''}`}
                onClick={() => setScope('capitals')}
              >
                <MapPin size={12} />
                <span>{t.scopeCapitalsGeneric}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'districts'}
                className={`pill-btn ${scope === 'districts' ? 'active' : ''}`}
                onClick={() => enterLaosDistricts('all')}
              >
                {t.scopeDistricts}
              </button>
            </div>
          )}

          {!isWorld && country !== 'TH' && country !== 'LA' && entry && (
            <div className="pill-group" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'provinces'}
                className={`pill-btn ${scope === 'provinces' ? 'active' : ''}`}
                onClick={() => setScope('provinces')}
              >
                {entry.adminScope[uiLang]}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'capitals'}
                className={`pill-btn ${scope === 'capitals' ? 'active' : ''}`}
                onClick={() => setScope('capitals')}
              >
                <MapPin size={12} />
                <span>{entry.capitalScope[uiLang]}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="topbar-right">
        <div className="text-scale-group">
          <button
            type="button"
            className="text-scale-btn"
            onClick={decreaseFontScale}
            disabled={fontScale <= 0.88}
            title={t.textSmaller}
            aria-label={t.textSmaller}
          >
            A-
          </button>
          <button
            type="button"
            className="text-scale-btn"
            onClick={increaseFontScale}
            disabled={fontScale >= 1.22}
            title={t.textLarger}
            aria-label={t.textLarger}
          >
            A+
          </button>
        </div>

        <div className="lang-toggle-mini">
          <button
            type="button"
            className={`mini-pill ${uiLang === 'th' ? 'active' : ''}`}
            onClick={() => setUiLang('th')}
          >
            ไทย
          </button>
          <button
            type="button"
            className={`mini-pill ${uiLang === 'en' ? 'active' : ''}`}
            onClick={() => setUiLang('en')}
          >
            EN
          </button>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          title={t.settingThemeLabel}
          aria-label={t.settingThemeLabel}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={() => setSettingsOpen(true)}
          title={t.settingsTitle}
          aria-label={t.settingsTitle}
        >
          <Settings size={16} />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            setAboutTab('overview');
            setAboutOpen(true);
          }}
          title={t.aboutTitle}
          aria-label={t.aboutTitle}
        >
          <Info size={16} />
        </button>
      </div>
    </header>
  );
};
