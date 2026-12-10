import React from 'react';
import { BarChart3, Info, Layers, Moon, Sun } from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';
import type { ProvinceCode } from '../types/geo';
import logoImg from '../assets/logo.png';

export const TopBar: React.FC = () => {
  const {
    provinceCode,
    dataset,
    uiLang,
    theme,
    fontScale,
    scope,
    focusedDistrictCode,
    setUiLang,
    toggleTheme,
    increaseFontScale,
    decreaseFontScale,
    setScope,
    loadProvince,
    setAboutOpen,
    setProgressOpen,
  } = useTerraStore();

  const t = translations[uiLang];

  const districtCount = dataset?.meta.districtCount ?? (provinceCode === '10' ? 50 : 6);
  const subdistrictCount = dataset?.meta.subdistrictCount ?? (provinceCode === '10' ? 180 : 50);
  const districtUnit =
    dataset?.meta.districtType[uiLang] ?? (provinceCode === '10' ? 'เขต' : 'อำเภอ');
  const subdistrictUnit =
    dataset?.meta.subdistrictType[uiLang] ?? (provinceCode === '10' ? 'แขวง' : 'ตำบล');

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="brand-button"
          onClick={() => setAboutOpen(true)}
          title={t.aboutTitle}
        >
          <img src={logoImg} alt="Terraguessr Logo" className="brand-logo" />
          <div className="brand-text">
            <div className="brand-title-row">
              <h1 className="brand-title">{t.brandName}</h1>
              <span className="patch-tag">{t.patchLabel}</span>
            </div>
            <p className="brand-subtitle">{t.brandTagline}</p>
          </div>
        </button>

        {/* Province Switcher */}
        <div className="province-switch" role="group" aria-label={t.provinceLabel}>
          <button
            type="button"
            className={`prov-btn ${provinceCode === '10' ? 'active' : ''}`}
            onClick={() => loadProvince('10' as ProvinceCode)}
          >
            {uiLang === 'th' ? 'กรุงเทพฯ' : 'Bangkok'}
          </button>
          <button
            type="button"
            className={`prov-btn ${provinceCode === '11' ? 'active' : ''}`}
            onClick={() => loadProvince('11' as ProvinceCode)}
          >
            {uiLang === 'th' ? 'สมุทรปราการ' : 'Samut Prakan'}
          </button>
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
            <span>
              {districtCount} {districtUnit}
            </span>
          </button>
          <button
            type="button"
            className={`scope-btn ${scope === 'subdistricts' ? 'active' : ''}`}
            onClick={() => setScope('subdistricts', focusedDistrictCode)}
          >
            <span>
              {subdistrictCount} {subdistrictUnit}
            </span>
          </button>
        </div>

        {/* Text Scale A- / A+ */}
        <div className="font-scale-switch" role="group" aria-label="Text Size">
          <button
            type="button"
            className="scale-btn"
            onClick={decreaseFontScale}
            disabled={fontScale <= 0.85}
            title={t.textSmaller}
            aria-label={t.textSmaller}
          >
            A-
          </button>
          <button
            type="button"
            className="scale-btn"
            onClick={increaseFontScale}
            disabled={fontScale >= 1.25}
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
          <BarChart3 size={16} />
        </button>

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
