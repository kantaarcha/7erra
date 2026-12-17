import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Compass,
  Globe,
  History,
  Layers,
  Map as MapIcon,
  MapPin,
  Moon,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';
import { COUNTRY_CATALOG, COUNTRY_ZONES, type CountryZoneId } from '../data/countryCatalog';
import type { CountryCode, LaosDataset, ThailandProvincesDataset } from '../types/geo';
import logoImg from '../assets/logo.png';

type HomeZoneTab = 'all' | CountryZoneId | 'deep';

export const HomeView: React.FC = () => {
  const {
    showHome,
    uiLang,
    theme,
    username,
    countryCache,
    ensureCountryLoaded,
    setUsername,
    setCountry,
    enterWorldOverview,
    enterWorldCapitals,
    enterAllDistricts,
    enterProvince,
    enterLaosOverview,
    setUiLang,
    toggleTheme,
    setAboutOpen,
    setAboutTab,
  } = useTerraStore();

  const [activeTab, setActiveTab] = useState<HomeZoneTab>('asean');
  const [pickedCountry, setPickedCountry] = useState<'TH' | 'LA'>('TH');
  const [pickedProv, setPickedProv] = useState<string>('');

  // Load TH & LA metadata on demand only when opening the deep-drill tab
  useEffect(() => {
    if (showHome && activeTab === 'deep') {
      void ensureCountryLoaded('TH');
      void ensureCountryLoaded('LA');
    }
  }, [showHome, activeTab, ensureCountryLoaded]);

  if (!showHome) return null;

  const t = translations[uiLang];
  const displayName = username.trim() || 'คุณภูมิศาสตร์';

  const thData = countryCache.TH as ThailandProvincesDataset | undefined;
  const laData = countryCache.LA as LaosDataset | undefined;

  const provOptions =
    pickedCountry === 'TH'
      ? (thData?.provinces ?? []).map((p) => ({
          code: p.code,
          name: `${p.name.th} — ${p.name.en}`,
        }))
      : (laData?.provinces ?? []).map((p) => ({
          code: p.code,
          name: `${p.name.th} — ${p.name.en}`,
        }));

  const handleOpenDeepPick = () => {
    if (!pickedProv) {
      if (pickedCountry === 'TH') enterAllDistricts('all');
      else enterLaosOverview('all');
      return;
    }
    if (pickedCountry === 'TH') {
      enterProvince(pickedProv);
    } else {
      enterLaosOverview('all');
      setTimeout(() => {
        useTerraStore.getState().setSelectedId(pickedProv);
      }, 80);
    }
  };

  const zoneCountries =
    activeTab === 'all'
      ? COUNTRY_CATALOG
      : activeTab === 'deep'
        ? []
        : COUNTRY_CATALOG.filter((c) => c.zone === activeTab);

  return (
    <div className="home-overlay">
      <div className="home-card">
        {/* Top Row: Brand & Compact Utilities */}
        <div className="home-top-row">
          <div className="home-brand">
            <img src={logoImg} alt="7erra logo" className="home-logo" />
            <div>
              <div className="brand-title-row">
                <h1 className="home-title">{t.brandName}</h1>
                <span className="patch-tag">{t.patchLabel}</span>
              </div>
              <p className="home-tagline">{t.brandTagline}</p>
            </div>
          </div>

          <div className="home-top-actions">
            <button
              type="button"
              className="changelog-link-btn"
              onClick={() => {
                setAboutTab('changelog');
                setAboutOpen(true);
              }}
            >
              <History size={14} />
              <span>{t.changelogBtnLabel}</span>
            </button>
            <div className="pill-group-mini">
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
              aria-label={t.settingThemeLabel}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </div>

        {/* Welcome & Inline Username */}
        <div className="home-welcome-strip">
          <div className="welcome-greeting">
            <Sparkles size={15} className="accent-forge-icon" />
            <span>{t.welcomePrefix}</span>
            <strong>{displayName}</strong>
          </div>
          <div className="username-inline">
            <User size={13} />
            <input
              type="text"
              value={username}
              maxLength={24}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t.usernamePlaceholder}
              aria-label={t.usernameLabel}
            />
          </div>
        </div>

        <p className="home-subtitle">{t.homeSubtitle}</p>

        {/* Hero Launchers: 3D Globe, Flat World Map, World Capitals */}
        <div className="home-hero-grid">
          <button
            type="button"
            className="home-hero-card tone-teal"
            onClick={() => enterWorldOverview('globe', 'provinces')}
          >
            <div className="hero-card-icon">
              <Globe size={20} />
            </div>
            <div className="hero-card-text">
              <strong>{t.launchGlobeTitle}</strong>
              <span>{t.launchGlobeDesc}</span>
            </div>
            <ArrowRight size={16} className="hero-arrow" />
          </button>

          <button
            type="button"
            className="home-hero-card tone-emerald"
            onClick={() => enterWorldOverview('flat', 'provinces')}
          >
            <div className="hero-card-icon">
              <MapIcon size={20} />
            </div>
            <div className="hero-card-text">
              <strong>{t.launchFlatWorldTitle}</strong>
              <span>{t.launchFlatWorldDesc}</span>
            </div>
            <ArrowRight size={16} className="hero-arrow" />
          </button>

          <button
            type="button"
            className="home-hero-card tone-forge"
            onClick={() => enterWorldCapitals('all')}
          >
            <div className="hero-card-icon">
              <MapPin size={20} />
            </div>
            <div className="hero-card-text">
              <strong>{t.launchWorldCapitalsTitle}</strong>
              <span>{t.launchWorldCapitalsDesc}</span>
            </div>
            <ArrowRight size={16} className="hero-arrow" />
          </button>
        </div>

        {/* Zone Navigation Tabs */}
        <div className="home-zone-tabs" role="tablist">
          {COUNTRY_ZONES.map((z) => (
            <button
              key={z.id}
              type="button"
              role="tab"
              aria-selected={activeTab === z.id}
              className={`home-zone-tab ${activeTab === z.id ? 'active' : ''}`}
              onClick={() => setActiveTab(z.id)}
            >
              {z.id === 'asean'
                ? t.zoneAsean
                : z.id === 'asia'
                  ? t.zoneAsia
                  : z.id === 'europe'
                    ? t.zoneEurope
                    : z.id === 'africa'
                      ? t.zoneAfrica
                      : z.id === 'americas'
                        ? t.zoneAmericas
                        : t.zoneOceania}
            </button>
          ))}
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'all'}
            className={`home-zone-tab ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            {t.zoneAll}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'deep'}
            className={`home-zone-tab ${activeTab === 'deep' ? 'active' : ''}`}
            onClick={() => setActiveTab('deep')}
          >
            {t.zoneDeepThLa}
          </button>
        </div>

        {/* Active Zone Content */}
        {activeTab === 'deep' ? (
          <div className="home-deep-grid">
            <button
              type="button"
              className="launch-card tone-amber"
              onClick={() => enterAllDistricts('all')}
            >
              <div className="launch-icon">
                <Layers size={18} />
              </div>
              <div className="launch-text">
                <strong>{t.launchAllDistrictsTitle}</strong>
                <span>{t.launchAllDistrictsDesc}</span>
              </div>
              <ArrowRight size={15} className="launch-arrow" />
            </button>

            <div className="launch-card launch-picker tone-cyan">
              <div className="launch-picker-head">
                <div className="launch-icon">
                  <Compass size={18} />
                </div>
                <div className="launch-text">
                  <strong>{t.launchProvinceTitle}</strong>
                  <span>{t.launchProvinceDesc}</span>
                </div>
              </div>
              <div className="launch-picker-controls">
                <div className="pill-group-mini">
                  <button
                    type="button"
                    className={`mini-pill ${pickedCountry === 'TH' ? 'active' : ''}`}
                    onClick={() => {
                      setPickedCountry('TH');
                      setPickedProv('');
                    }}
                  >
                    {uiLang === 'th' ? 'ไทย (77)' : 'Thailand'}
                  </button>
                  <button
                    type="button"
                    className={`mini-pill ${pickedCountry === 'LA' ? 'active' : ''}`}
                    onClick={() => {
                      setPickedCountry('LA');
                      setPickedProv('');
                    }}
                  >
                    {uiLang === 'th' ? 'ลาว (18)' : 'Laos'}
                  </button>
                </div>

                <div className="terra-select-wrap home-select-wrap">
                  <select
                    className="terra-select home-select"
                    value={pickedProv}
                    onChange={(e) => setPickedProv(e.target.value)}
                  >
                    <option value="">
                      {pickedCountry === 'TH'
                        ? uiLang === 'th'
                          ? '-- เลือกจังหวัดในไทย (หรือกดเริ่ม) --'
                          : '-- Pick Thai Province --'
                        : uiLang === 'th'
                          ? '-- เลือกแขวงในลาว (หรือกดเริ่ม) --'
                          : '-- Pick Laos Province --'}
                    </option>
                    {provOptions.map((o) => (
                      <option key={o.code} value={o.code}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="terra-select-chevron" />
                </div>

                <button
                  type="button"
                  className="btn-forge-primary"
                  onClick={handleOpenDeepPick}
                >
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="home-country-grid">
            {zoneCountries.map((entry) => (
              <div key={entry.code} className={`country-zone-card tone-${entry.tone}`}>
                <button
                  type="button"
                  className="country-zone-main"
                  onClick={() => setCountry(entry.code as CountryCode, 'all', 'provinces')}
                >
                  <div className="country-card-top">
                    <span className="country-code-pill">{entry.code}</span>
                    <span className="country-unit-pill">{entry.adminScope[uiLang]}</span>
                  </div>
                  <strong className="country-card-title">{entry.name[uiLang]}</strong>
                  <span className="country-card-sub">{entry.cardDesc[uiLang]}</span>
                </button>
                <div className="country-zone-actions">
                  <button
                    type="button"
                    className="country-mini-action"
                    onClick={() =>
                      setCountry(entry.code as CountryCode, 'all', 'provinces')
                    }
                  >
                    {uiLang === 'th' ? 'พื้นที่' : 'Map'}
                  </button>
                  <button
                    type="button"
                    className="country-mini-action capital"
                    onClick={() =>
                      setCountry(entry.code as CountryCode, 'all', 'capitals')
                    }
                  >
                    <MapPin size={11} />
                    <span>{uiLang === 'th' ? 'เมืองหลวง' : 'Capitals'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="home-footer-note">
          <span>
            {uiLang === 'th'
              ? 'กดที่โลโก้ 7erra มุมซ้ายบนได้ทุกเมื่อเพื่อกลับมาหน้าหลัก · พร้อมฝึกเจาะลึก 36 ประเทศ · แผนที่โลก 195 ประเทศ (193+2)'
              : 'Click the top-left 7erra logo anytime to return Home · 36 playable atlases · 195 UN nations (193+2)'}
          </span>
        </div>
      </div>
    </div>
  );
};
