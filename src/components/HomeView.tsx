import React from 'react';
import {
  ArrowRight,
  BarChart3,
  Compass,
  Globe,
  MapPin,
  Settings,
  User,
  Waves,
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
    setUsername,
    setShowHome,
    enterThailandOverview,
    enterCentralDistricts,
    enterProvince,
    setSettingsOpen,
    setProgressOpen,
    setUiLang,
  } = useTerraStore();

  if (!showHome) return null;

  const t = translations[uiLang];

  return (
    <div className="home-overlay">
      <div className="home-card">
        <div className="home-top-row">
          <div className="home-brand">
            <img src={logoImg} alt="Terraguessr" className="home-logo" />
            <div>
              <div className="brand-title-row">
                <h1 className="home-title">{t.brandName}</h1>
                <span className="patch-tag">{t.patchLabel}</span>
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
              onClick={() => setProgressOpen(true)}
              title={t.progressTitle}
            >
              <BarChart3 size={16} />
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={() => setSettingsOpen(true)}
              title={t.settingsTitle}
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
              {t.welcomePrefix}{' '}
              <strong>{username.trim() || 'Geonerd'}</strong>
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

        {/* 3 Launch Modes */}
        <div className="home-grid">
          <button
            type="button"
            className="launch-card"
            onClick={() => enterThailandOverview('all')}
          >
            <div className="launch-icon teal">
              <Globe size={20} />
            </div>
            <div className="launch-body">
              <h3>{t.launchThailandTitle}</h3>
              <p>{t.launchThailandDesc}</p>
            </div>
            <ArrowRight size={16} className="launch-arrow" />
          </button>

          <button
            type="button"
            className="launch-card"
            onClick={() => enterCentralDistricts()}
          >
            <div className="launch-icon forge">
              <Compass size={20} />
            </div>
            <div className="launch-body">
              <h3>{t.launchCentralTitle}</h3>
              <p>{t.launchCentralDesc}</p>
            </div>
            <ArrowRight size={16} className="launch-arrow" />
          </button>

          <div className="launch-card province-picker-card">
            <div className="launch-icon emerald">
              <MapPin size={20} />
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
                <select
                  className="home-prov-select"
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      void enterProvince(e.target.value);
                    }
                  }}
                  aria-label="Choose any province"
                >
                  <option value="" disabled>
                    {uiLang === 'th'
                      ? 'เลือกจาก 77 จังหวัด...'
                      : 'All 77 Provinces...'}
                  </option>
                  {thailandData.provinces.map((p) => (
                    <option key={p.code} value={p.code}>
                      {uiLang === 'th'
                        ? `${p.name.th} (${p.districtCount})`
                        : `${p.name.en} (${p.districtCount})`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="home-footer">
          <div className="rivers-chip">
            <Waves size={15} className="accent-cyan-icon" />
            <span>{t.riversLineupLabel}</span>
          </div>
          <button
            type="button"
            className="btn-forge-primary"
            onClick={() => setShowHome(false)}
          >
            <span>{t.enterStudioBtn}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
