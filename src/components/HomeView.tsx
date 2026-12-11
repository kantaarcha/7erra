import React from 'react';
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  Compass,
  Globe,
  History,
  Landmark,
  Layers,
  MapPin,
  Navigation,
  Settings,
  Sparkles,
  User,
} from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';
import logoImg from '../assets/logo.png';

export const HomeView: React.FC = () => {
  const {
    showHome,
    uiLang,
    username,
    thailandData,
    laosData,
    setUsername,
    enterWorldOverview,
    enterThailandOverview,
    enterAllDistricts,
    enterLaosOverview,
    enterMyanmarOverview,
    enterChinaOverview,
    enterBrazilOverview,
    enterUsaOverview,
    enterUsaCapitals,
    enterJapanOverview,
    enterUkOverview,
    enterFranceOverview,
    enterSpainOverview,
    enterRussiaOverview,
    enterCanadaOverview,
    enterAustraliaOverview,
    enterProvince,
    setSettingsOpen,
    setProgressOpen,
    openChangelog,
    setUiLang,
  } = useTerraStore();

  if (!showHome) return null;

  const t = translations[uiLang];
  const displayUser = username.trim() || 'คุณภูมิศาสตร์';

  return (
    <div className="home-overlay">
      {/* Animated Cartographic Motion Flow Layer */}
      <div className="home-motion-layer" aria-hidden="true">
        <div className="flow-orb orb-1" />
        <div className="flow-orb orb-2" />
        <div className="flow-orb orb-3" />
        <div className="float-icon fi-1">
          <Compass size={34} />
        </div>
        <div className="float-icon fi-2">
          <MapPin size={28} />
        </div>
        <div className="float-icon fi-3">
          <Globe size={38} />
        </div>
        <div className="float-icon fi-4">
          <Navigation size={26} />
        </div>
        <div className="float-icon fi-5">
          <Layers size={30} />
        </div>
        <div className="float-icon fi-6">
          <Sparkles size={24} />
        </div>
      </div>

      <div className="home-card">
        <div className="home-top-row">
          <div className="home-brand">
            <img src={logoImg} alt="7erra Logo" className="home-logo" />
            <div>
              <div className="brand-title-row">
                <h1 className="home-title">{t.brandName}</h1>
                <button
                  type="button"
                  className="patch-tag clickable"
                  onClick={openChangelog}
                >
                  {t.patchLabel}
                </button>
              </div>
              <p className="home-tagline">{t.brandTagline}</p>
            </div>
          </div>

          <div className="home-top-actions">
            <div className="lang-switch">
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
              onClick={openChangelog}
              title={t.changelogBtnLabel}
              aria-label={t.changelogBtnLabel}
            >
              <History size={16} />
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={() => setProgressOpen(true)}
              title={t.progressTitle}
              aria-label={t.progressTitle}
            >
              <BarChart3 size={16} />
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
          </div>
        </div>

        <p className="home-subtitle">{t.homeSubtitle}</p>

        {/* Username Profile Bar */}
        <div className="username-box">
          <div className="username-greeting">
            <User size={16} className="accent-teal-icon" />
            <span>
              {t.welcomePrefix} <strong>{displayUser}</strong>
            </span>
          </div>
          <div className="username-input-wrap">
            <label htmlFor="home-username-input" className="sr-only">
              {t.usernameLabel}
            </label>
            <input
              id="home-username-input"
              type="text"
              value={username}
              maxLength={24}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t.usernamePlaceholder}
              className="username-input"
            />
          </div>
        </div>

        {/* Country Launch Grid */}
        <div className="home-grid-2col">
          <button
            type="button"
            className="launch-card full-span world-hero-card"
            onClick={enterWorldOverview}
          >
            <div className="launch-icon teal">
              <Globe size={19} />
            </div>
            <div className="launch-body">
              <h3>{t.launchWorldTitle}</h3>
              <p>{t.launchWorldDesc}</p>
            </div>
            <ArrowRight size={15} className="launch-arrow" />
          </button>

          <button
            type="button"
            className="launch-card"
            onClick={() => enterThailandOverview('all')}
          >
            <div className="launch-icon teal">
              <Globe size={18} />
            </div>
            <div className="launch-body">
              <h3>{t.launchThailandTitle}</h3>
              <p>{t.launchThailandDesc}</p>
            </div>
            <ArrowRight size={15} className="launch-arrow" />
          </button>

          <button
            type="button"
            className="launch-card"
            onClick={() => enterAllDistricts('all')}
          >
            <div className="launch-icon forge">
              <Compass size={18} />
            </div>
            <div className="launch-body">
              <h3>{t.launchAllDistrictsTitle}</h3>
              <p>{t.launchAllDistrictsDesc}</p>
            </div>
            <ArrowRight size={15} className="launch-arrow" />
          </button>

          <button
            type="button"
            className="launch-card"
            onClick={() => enterLaosOverview('all')}
          >
            <div className="launch-icon cyan">
              <Globe size={18} />
            </div>
            <div className="launch-body">
              <h3>{t.launchLaosTitle}</h3>
              <p>{t.launchLaosDesc}</p>
            </div>
            <ArrowRight size={15} className="launch-arrow" />
          </button>

          <button
            type="button"
            className="launch-card"
            onClick={() => enterMyanmarOverview('all')}
          >
            <div className="launch-icon emerald">
              <Globe size={18} />
            </div>
            <div className="launch-body">
              <h3>{t.launchMyanmarTitle}</h3>
              <p>{t.launchMyanmarDesc}</p>
            </div>
            <ArrowRight size={15} className="launch-arrow" />
          </button>

          <button
            type="button"
            className="launch-card"
            onClick={() => enterChinaOverview('all')}
          >
            <div className="launch-icon forge">
              <Globe size={18} />
            </div>
            <div className="launch-body">
              <h3>{t.launchChinaTitle}</h3>
              <p>{t.launchChinaDesc}</p>
            </div>
            <ArrowRight size={15} className="launch-arrow" />
          </button>

          <button
            type="button"
            className="launch-card"
            onClick={() => enterBrazilOverview('all')}
          >
            <div className="launch-icon emerald">
              <Globe size={18} />
            </div>
            <div className="launch-body">
              <h3>{t.launchBrazilTitle}</h3>
              <p>{t.launchBrazilDesc}</p>
            </div>
            <ArrowRight size={15} className="launch-arrow" />
          </button>

          <button
            type="button"
            className="launch-card"
            onClick={() => enterUsaOverview('all')}
          >
            <div className="launch-icon cyan">
              <Globe size={18} />
            </div>
            <div className="launch-body">
              <h3>{t.launchUsaTitle}</h3>
              <p>{t.launchUsaDesc}</p>
            </div>
            <ArrowRight size={15} className="launch-arrow" />
          </button>

          <button
            type="button"
            className="launch-card"
            onClick={() => enterUsaCapitals('all')}
          >
            <div className="launch-icon teal">
              <Landmark size={18} />
            </div>
            <div className="launch-body">
              <h3>{t.launchUsaCapitalsTitle}</h3>
              <p>{t.launchUsaCapitalsDesc}</p>
            </div>
            <ArrowRight size={15} className="launch-arrow" />
          </button>

          <button
            type="button"
            className="launch-card"
            onClick={() => enterJapanOverview('all')}
          >
            <div className="launch-icon forge">
              <Globe size={18} />
            </div>
            <div className="launch-body">
              <h3>{t.launchJapanTitle}</h3>
              <p>{t.launchJapanDesc}</p>
            </div>
            <ArrowRight size={15} className="launch-arrow" />
          </button>

          <button
            type="button"
            className="launch-card"
            onClick={() => enterUkOverview('all')}
          >
            <div className="launch-icon emerald">
              <Globe size={18} />
            </div>
            <div className="launch-body">
              <h3>{t.launchUkTitle}</h3>
              <p>{t.launchUkDesc}</p>
            </div>
            <ArrowRight size={15} className="launch-arrow" />
          </button>

          <button
            type="button"
            className="launch-card"
            onClick={() => enterFranceOverview('all')}
          >
            <div className="launch-icon teal">
              <Globe size={18} />
            </div>
            <div className="launch-body">
              <h3>{t.launchFranceTitle}</h3>
              <p>{t.launchFranceDesc}</p>
            </div>
            <ArrowRight size={15} className="launch-arrow" />
          </button>

          <button
            type="button"
            className="launch-card"
            onClick={() => enterSpainOverview('all')}
          >
            <div className="launch-icon cyan">
              <Globe size={18} />
            </div>
            <div className="launch-body">
              <h3>{t.launchSpainTitle}</h3>
              <p>{t.launchSpainDesc}</p>
            </div>
            <ArrowRight size={15} className="launch-arrow" />
          </button>

          <button
            type="button"
            className="launch-card"
            onClick={() => enterCanadaOverview('all')}
          >
            <div className="launch-icon emerald">
              <Globe size={18} />
            </div>
            <div className="launch-body">
              <h3>{t.launchCanadaTitle}</h3>
              <p>{t.launchCanadaDesc}</p>
            </div>
            <ArrowRight size={15} className="launch-arrow" />
          </button>

          <button
            type="button"
            className="launch-card"
            onClick={() => enterAustraliaOverview('all')}
          >
            <div className="launch-icon forge">
              <Globe size={18} />
            </div>
            <div className="launch-body">
              <h3>{t.launchAustraliaTitle}</h3>
              <p>{t.launchAustraliaDesc}</p>
            </div>
            <ArrowRight size={15} className="launch-arrow" />
          </button>

          <button
            type="button"
            className="launch-card full-span"
            onClick={() => enterRussiaOverview('all')}
          >
            <div className="launch-icon teal">
              <Globe size={18} />
            </div>
            <div className="launch-body">
              <h3>{t.launchRussiaTitle}</h3>
              <p>{t.launchRussiaDesc}</p>
            </div>
            <ArrowRight size={15} className="launch-arrow" />
          </button>

          <div className="launch-card province-picker-card full-span">
            <div className="launch-icon emerald">
              <MapPin size={18} />
            </div>
            <div className="launch-body">
              <h3>{t.launchProvinceTitle}</h3>
              <p>{t.launchProvinceDesc}</p>
              <div className="quick-prov-row">
                <button
                  type="button"
                  className="quick-prov-btn"
                  onClick={() => void enterProvince('10')}
                >
                  {uiLang === 'th' ? 'กรุงเทพฯ (50 เขต)' : 'Bangkok (50)'}
                </button>
                <button
                  type="button"
                  className="quick-prov-btn"
                  onClick={() => void enterProvince('11')}
                >
                  {uiLang === 'th' ? 'สมุทรปราการ (6 อำเภอ)' : 'Samut Prakan (6)'}
                </button>
                <button
                  type="button"
                  className="quick-prov-btn"
                  onClick={() => void enterProvince('LA-VT')}
                >
                  {uiLang === 'th' ? 'นครหลวงเวียงจันทน์ (9 เมือง)' : 'Vientiane Pref. (9)'}
                </button>
              </div>
              <div className="select-wrap home-select-wrap">
                <select
                  className="clean-select home-prov-select"
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      void enterProvince(e.target.value);
                    }
                  }}
                  aria-label="Choose any province or division"
                >
                  <option value="" disabled>
                    {uiLang === 'th'
                      ? 'เลือกจาก 77 ไทย / 18 ลาว...'
                      : 'Pick from 77 TH / 18 LA...'}
                  </option>
                  <optgroup label={t.thAdminSummary}>
                    {thailandData.provinces.map((p) => (
                      <option key={p.code} value={p.code}>
                        {uiLang === 'th'
                          ? `${p.name.th} (${p.districtCount})`
                          : `${p.name.en} (${p.districtCount})`}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label={t.laAdminSummary}>
                    {laosData.provinces.map((p) => (
                      <option key={p.code} value={p.code}>
                        {uiLang === 'th'
                          ? `${p.name.th} (${p.districtCount})`
                          : `${p.name.en} (${p.districtCount})`}
                      </option>
                    ))}
                  </optgroup>
                </select>
                <ChevronDown size={15} className="select-chevron" />
              </div>
            </div>
          </div>
        </div>

        <div className="home-footer">
          <span className="home-stat-line">
            {t.countryThailand} · {t.countryLaos} · {t.countryMyanmar} ·{' '}
            {t.countryChina} · {t.countryBrazil} · {t.countryUsa} ·{' '}
            {t.countryJapan} · {t.countryUk} · {t.countryFrance} ·{' '}
            {t.countrySpain} · {t.countryRussia} · {t.countryCanada} ·{' '}
            {t.countryAustralia} (+164 {t.comingSoonBadge})
          </span>
          <button
            type="button"
            className="changelog-link-btn"
            onClick={openChangelog}
          >
            <History size={13} />
            <span>{t.changelogBtnLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
