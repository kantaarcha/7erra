import React from 'react';
import {
  BarChart3,
  ChevronDown,
  Globe,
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
import type { CountryCode } from '../types/geo';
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
    enterWorldOverview,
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
      : country === 'WORLD'
        ? `${t.countryWorld} · ${t.worldAdminSummary}`
        : country === 'CN'
          ? `${t.countryChina} · ${t.cnAdminSummary}`
          : country === 'BR'
            ? `${t.countryBrazil} · ${t.brAdminSummary}`
            : country === 'GB'
              ? `${t.countryUk} · ${t.gbAdminSummary}`
              : country === 'FR'
                ? `${t.countryFrance} · ${t.frAdminSummary}`
                : country === 'ES'
                  ? `${t.countrySpain} · ${t.esAdminSummary}`
                  : country === 'RU'
                    ? `${t.countryRussia} · ${t.ruAdminSummary}`
                    : country === 'CA'
                      ? `${t.countryCanada} · ${t.caAdminSummary}`
                      : country === 'AU'
                        ? `${t.countryAustralia} · ${t.auAdminSummary}`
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

        {/* Global World Hub + Playable Country Switcher (compact on Desktop & Mobile 390px) */}
        <div className="world-jump-switch" role="group" aria-label="World Region Hub">
          <button
            type="button"
            className={`prov-btn ${country === 'WORLD' ? 'active' : ''}`}
            onClick={enterWorldOverview}
          >
            <Globe size={13} />
            <span>{t.worldBtnLabel}</span>
          </button>

          <div className="topbar-country-select-wrap">
            <select
              className="topbar-country-select"
              value={country}
              onChange={(e) => {
                const val = e.target.value as CountryCode;
                if (val === 'WORLD') enterWorldOverview();
                else setCountry(val, 'all');
              }}
              aria-label={uiLang === 'th' ? 'เลือกประเทศ' : 'Select Country'}
            >
              {country === 'WORLD' && (
                <option value="WORLD">
                  {uiLang === 'th' ? 'เลือกประเทศ (13)...' : 'Pick Country (13)...'}
                </option>
              )}
              <option value="TH">
                {uiLang === 'th' ? 'ไทย (77 จังหวัด)' : 'Thailand (77)'}
              </option>
              <option value="LA">
                {uiLang === 'th' ? 'ลาว (18 แขวง)' : 'Laos (18)'}
              </option>
              <option value="MM">
                {uiLang === 'th' ? 'เมียนมา (14 รัฐ/เขต)' : 'Myanmar (14)'}
              </option>
              <option value="CN">
                {uiLang === 'th' ? 'จีน (33 มณฑล/เขต)' : 'China (33)'}
              </option>
              <option value="BR">
                {uiLang === 'th' ? 'บราซิล (27 รัฐ)' : 'Brazil (27)'}
              </option>
              <option value="US">
                {uiLang === 'th' ? 'สหรัฐฯ (50 รัฐ)' : 'USA (50)'}
              </option>
              <option value="JP">
                {uiLang === 'th' ? 'ญี่ปุ่น (47 จังหวัด)' : 'Japan (47)'}
              </option>
              <option value="GB">
                {uiLang === 'th' ? 'อังกฤษ/สหราชอาณาจักร (12)' : 'United Kingdom (12)'}
              </option>
              <option value="FR">
                {uiLang === 'th' ? 'ฝรั่งเศส (13 แคว้น)' : 'France (13)'}
              </option>
              <option value="ES">
                {uiLang === 'th' ? 'สเปน (19 แคว้น)' : 'Spain (19)'}
              </option>
              <option value="RU">
                {uiLang === 'th' ? 'รัสเซีย (83 เขตสหพันธรัฐ)' : 'Russia (83)'}
              </option>
              <option value="CA">
                {uiLang === 'th' ? 'แคนาดา (13 รัฐ/ดินแดน)' : 'Canada (13)'}
              </option>
              <option value="AU">
                {uiLang === 'th' ? 'ออสเตรเลีย (8 รัฐ/ดินแดน)' : 'Australia (8)'}
              </option>
              <option value="_SOON" disabled>
                {uiLang === 'th'
                  ? '— 164 ประเทศอื่น: เร็ว ๆ นี้ —'
                  : '— 164 Other Nations: Coming Soon —'}
              </option>
            </select>
            <ChevronDown size={12} className="topbar-select-chevron" />
          </div>
        </div>
      </div>

      <div className="topbar-right">
        {/* Scope Switcher */}
        <div className="scope-switch" role="group" aria-label="Map Scope">
          {country === 'WORLD' ? (
            <button type="button" className="scope-btn active">
              <Globe size={13} />
              <span>{t.scopeWorld}</span>
            </button>
          ) : country === 'US' ? (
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
          ) : country === 'CN' ? (
            <button type="button" className="scope-btn active">
              <Layers size={13} />
              <span>{t.scopeChinaDivisions}</span>
            </button>
          ) : country === 'BR' ? (
            <button type="button" className="scope-btn active">
              <Layers size={13} />
              <span>{t.scopeBrazilStates}</span>
            </button>
          ) : country === 'GB' ? (
            <button type="button" className="scope-btn active">
              <Layers size={13} />
              <span>{t.scopeUkRegions}</span>
            </button>
          ) : country === 'FR' ? (
            <button type="button" className="scope-btn active">
              <Layers size={13} />
              <span>{t.scopeFranceRegions}</span>
            </button>
          ) : country === 'ES' ? (
            <button type="button" className="scope-btn active">
              <Layers size={13} />
              <span>{t.scopeSpainCommunities}</span>
            </button>
          ) : country === 'RU' ? (
            <button type="button" className="scope-btn active">
              <Layers size={13} />
              <span>{t.scopeRussiaSubjects}</span>
            </button>
          ) : country === 'CA' ? (
            <button type="button" className="scope-btn active">
              <Layers size={13} />
              <span>{t.scopeCanadaProvinces}</span>
            </button>
          ) : country === 'AU' ? (
            <button type="button" className="scope-btn active">
              <Layers size={13} />
              <span>{t.scopeAustraliaStates}</span>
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
