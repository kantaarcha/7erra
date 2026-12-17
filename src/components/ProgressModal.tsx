import React, { useEffect, useState } from 'react';
import { BarChart3, Globe, MapPin, RotateCcw, X } from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';
import { COUNTRY_CATALOG } from '../data/countryCatalog';
import type { CountryCode, LaosDataset, ThailandProvincesDataset } from '../types/geo';

type ProgressTab = 'world' | 'asean' | 'asia' | 'europe' | 'africa' | 'americas-oceania' | 'deep';

export const ProgressModal: React.FC = () => {
  const {
    uiLang,
    username,
    progressOpen,
    progress,
    worldData,
    countryCache,
    ensureCountryLoaded,
    setProgressOpen,
    resetAllProgress,
    enterWorldOverview,
    enterWorldCapitals,
    setCountry,
    enterAllDistricts,
    enterAllSubdistricts,
    enterLaosDistricts,
    enterProvince,
  } = useTerraStore();

  const [tab, setTab] = useState<ProgressTab>('world');

  useEffect(() => {
    if (progressOpen && tab === 'deep') {
      void ensureCountryLoaded('TH');
      void ensureCountryLoaded('LA');
    }
  }, [progressOpen, tab, ensureCountryLoaded]);

  if (!progressOpen) return null;
  const t = translations[uiLang];

  const getRec = (key: string) =>
    progress[key] ?? { locateDone: [], recallDone: [] };

  const renderBarRow = (
    label: string,
    done: number,
    total: number,
    tone: 'amber' | 'emerald',
  ) => (
    <div className="prog-row">
      <div className="prog-row-head">
        <span>{label}</span>
        <strong>
          {done} / {total}
        </strong>
      </div>
      <div className="progress-bar-track">
        <div
          className={`progress-bar-fill ${tone}`}
          style={{ width: `${Math.min(100, (done / Math.max(1, total)) * 100)}%` }}
        />
      </div>
    </div>
  );

  const worldCountriesRec = getRec('world-countries');
  const worldPlayableRec = getRec('world-playable-countries');
  const worldCapitalsRec = getRec('world-capitals');

  const thProg = getRec('th-provinces');
  const thAllDistProg = getRec('th-all-districts');
  const thAllSubProg = getRec('th-all-subdistricts');
  const laProg = getRec('la-provinces');
  const laDistProg = getRec('la-districts');

  const thData = countryCache.TH as ThailandProvincesDataset | undefined;
  const laData = countryCache.LA as LaosDataset | undefined;

  const practicedThCodes = new Set<string>(['10', '11']);
  const practicedLaCodes = new Set<string>();
  for (const key of Object.keys(progress)) {
    const mTh = /^th-(\d{2})-(districts|subdistricts)$/.exec(key);
    if (mTh) practicedThCodes.add(mTh[1]);
    const mLa = /^la-(LA-[A-Z]{2})-districts$/.exec(key);
    if (mLa) practicedLaCodes.add(mLa[1]);
  }

  const countriesInTab = COUNTRY_CATALOG.filter((c) => {
    if (tab === 'asean') return c.zone === 'asean';
    if (tab === 'asia') return c.zone === 'asia';
    if (tab === 'europe') return c.zone === 'europe';
    if (tab === 'africa') return c.zone === 'africa';
    if (tab === 'americas-oceania') {
      return c.zone === 'americas' || c.zone === 'oceania';
    }
    return false;
  });

  const renderCountryCard = (entry: (typeof COUNTRY_CATALOG)[number]) => {
    const adminRec = getRec(entry.progressKey);
    const capRec = getRec(`${entry.code.toLowerCase()}-capitals`);
    return (
      <div key={entry.code} className="prog-section">
        <div className="prog-province-head">
          <button
            type="button"
            className="prog-prov-title-btn"
            onClick={() => {
              void setCountry(entry.code as CountryCode, 'all', 'provinces');
              setProgressOpen(false);
            }}
          >
            <strong>
              {entry.code} · {entry.name[uiLang]}
            </strong>
            <span className="prog-prov-sub">{entry.summary[uiLang]}</span>
          </button>
        </div>
        <div className="prog-level-grid">
          <div className="prog-level-flat">
            <h4>{entry.adminScope[uiLang]}</h4>
            {renderBarRow(
              t.progressLocateLabel,
              adminRec.locateDone.length,
              entry.unitCount,
              'amber',
            )}
            {renderBarRow(
              t.progressRecallLabel,
              adminRec.recallDone.length,
              entry.unitCount,
              'emerald',
            )}
          </div>
          <div className="prog-level-flat">
            <button
              type="button"
              className="prog-prov-title-btn"
              onClick={() => {
                void setCountry(entry.code as CountryCode, 'all', 'capitals');
                setProgressOpen(false);
              }}
            >
              <h4>
                <MapPin size={12} /> {entry.capitalScope[uiLang]}
              </h4>
            </button>
            {renderBarRow(
              t.progressLocateLabel,
              capRec.locateDone.length,
              entry.capitalCount,
              'amber',
            )}
            {renderBarRow(
              t.progressRecallLabel,
              capRec.recallDone.length,
              entry.capitalCount,
              'emerald',
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className="modal-backdrop"
      onClick={() => setProgressOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="progress-modal-title"
    >
      <div className="modal-card modal-card-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-brand">
            <BarChart3 size={22} className="accent-teal-icon" />
            <div>
              <h2 id="progress-modal-title">{t.progressTitle}</h2>
              <span className="patch-tag-italic">
                {username.trim() || 'คุณภูมิศาสตร์'} · {t.brandName} · {t.patchLabel}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setProgressOpen(false)}
            aria-label={t.closeBtn}
          >
            <X size={18} />
          </button>
        </div>

        {/* Zone Tabs */}
        <div className="prog-zone-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'world'}
            className={`about-tab ${tab === 'world' ? 'active' : ''}`}
            onClick={() => setTab('world')}
          >
            <Globe size={13} />
            <span>{uiLang === 'th' ? 'ภาพรวมโลก (195)' : 'World (195)'}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'asean'}
            className={`about-tab ${tab === 'asean' ? 'active' : ''}`}
            onClick={() => setTab('asean')}
          >
            <span>{t.zoneAsean}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'asia'}
            className={`about-tab ${tab === 'asia' ? 'active' : ''}`}
            onClick={() => setTab('asia')}
          >
            <span>{t.zoneAsia}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'europe'}
            className={`about-tab ${tab === 'europe' ? 'active' : ''}`}
            onClick={() => setTab('europe')}
          >
            <span>{t.zoneEurope}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'africa'}
            className={`about-tab ${tab === 'africa' ? 'active' : ''}`}
            onClick={() => setTab('africa')}
          >
            <span>{t.zoneAfrica}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'americas-oceania'}
            className={`about-tab ${tab === 'americas-oceania' ? 'active' : ''}`}
            onClick={() => setTab('americas-oceania')}
          >
            <span>{uiLang === 'th' ? 'อเมริกา-โอเชียเนีย (7)' : 'Americas & Oceania (7)'}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'deep'}
            className={`about-tab ${tab === 'deep' ? 'active' : ''}`}
            onClick={() => setTab('deep')}
          >
            <span>{t.zoneDeepThLa}</span>
          </button>
        </div>

        <div className="modal-body">
          <p className="modal-note">{t.progressNoteQuizOnly}</p>

          {tab === 'world' && (
            <>
              <div className="prog-section">
                <div className="prog-province-head">
                  <button
                    type="button"
                    className="prog-prov-title-btn"
                    onClick={() => {
                      enterWorldOverview('globe', 'provinces');
                      setProgressOpen(false);
                    }}
                  >
                    <strong>{t.worldTitle} · 195 Nations &amp; Capitals (193 + 2)</strong>
                    <span className="prog-prov-sub">{t.worldAdminSummary}</span>
                  </button>
                </div>

                <div className="prog-level-grid">
                  <div className="prog-level-flat">
                    <h4>{t.scopeWorldCountries}</h4>
                    {renderBarRow(
                      t.progressLocateLabel,
                      worldCountriesRec.locateDone.length,
                      worldData.countries.length,
                      'amber',
                    )}
                    {renderBarRow(
                      t.progressRecallLabel,
                      worldCountriesRec.recallDone.length,
                      worldData.countries.length,
                      'emerald',
                    )}
                  </div>

                  <div className="prog-level-flat">
                    <button
                      type="button"
                      className="prog-prov-title-btn"
                      onClick={() => {
                        enterWorldCapitals('all');
                        setProgressOpen(false);
                      }}
                    >
                      <h4>
                        <MapPin size={12} /> {t.scopeWorldCapitals}
                      </h4>
                    </button>
                    {renderBarRow(
                      t.progressLocateLabel,
                      worldCapitalsRec.locateDone.length,
                      worldData.countries.length,
                      'amber',
                    )}
                    {renderBarRow(
                      t.progressRecallLabel,
                      worldCapitalsRec.recallDone.length,
                      worldData.countries.length,
                      'emerald',
                    )}
                  </div>
                </div>

                <div className="prog-level-flat">
                  <h4>
                    {uiLang === 'th'
                      ? `ประเทศที่พร้อมฝึกเจาะลึกบนแผนที่โลก (${worldData.meta.playableCount} ประเทศ UN)`
                      : `${worldData.meta.playableCount} Playable UN Nations on World Map`}
                  </h4>
                  {renderBarRow(
                    t.progressLocateLabel,
                    worldPlayableRec.locateDone.length,
                    worldData.meta.playableCount,
                    'amber',
                  )}
                  {renderBarRow(
                    t.progressRecallLabel,
                    worldPlayableRec.recallDone.length,
                    worldData.meta.playableCount,
                    'emerald',
                  )}
                </div>
              </div>
            </>
          )}

          {tab !== 'world' && tab !== 'deep' && countriesInTab.map(renderCountryCard)}

          {tab === 'deep' && (
            <>
              <div className="prog-section">
                <div className="prog-province-head">
                  <button
                    type="button"
                    className="prog-prov-title-btn"
                    onClick={() => {
                      void setCountry('TH', 'all', 'provinces');
                      setProgressOpen(false);
                    }}
                  >
                    <strong>{uiLang === 'th' ? 'ประเทศไทย — ระดับชาติ' : 'Thailand Nationwide'}</strong>
                    <span className="prog-prov-sub">
                      {uiLang === 'th'
                        ? '76 จังหวัด + 1 กทม. · 928 อำเภอ · 7,436 ตำบล'
                        : '77 Provinces · 928 Districts · 7,436 Subdistricts'}
                    </span>
                  </button>
                </div>

                <div className="prog-level-grid">
                  <div className="prog-level-flat">
                    <h4>{uiLang === 'th' ? '77 จังหวัดทั่วไทย' : '77 Provinces'}</h4>
                    {renderBarRow(t.progressLocateLabel, thProg.locateDone.length, 77, 'amber')}
                    {renderBarRow(t.progressRecallLabel, thProg.recallDone.length, 77, 'emerald')}
                  </div>
                  <div className="prog-level-flat">
                    <button
                      type="button"
                      className="prog-prov-title-btn"
                      onClick={() => {
                        void enterAllDistricts('all');
                        setProgressOpen(false);
                      }}
                    >
                      <h4>{uiLang === 'th' ? '928 อำเภอ / เขต' : '928 Districts'}</h4>
                    </button>
                    {renderBarRow(
                      t.progressLocateLabel,
                      thAllDistProg.locateDone.length,
                      928,
                      'amber',
                    )}
                    {renderBarRow(
                      t.progressRecallLabel,
                      thAllDistProg.recallDone.length,
                      928,
                      'emerald',
                    )}
                  </div>
                </div>

                <div className="prog-level-flat">
                  <button
                    type="button"
                    className="prog-prov-title-btn"
                    onClick={() => {
                      void enterAllSubdistricts('all');
                      setProgressOpen(false);
                    }}
                  >
                    <h4>{uiLang === 'th' ? '7,436 ตำบล / แขวง' : '7,436 Subdistricts'}</h4>
                  </button>
                  {renderBarRow(
                    t.progressLocateLabel,
                    thAllSubProg.locateDone.length,
                    7436,
                    'amber',
                  )}
                  {renderBarRow(
                    t.progressRecallLabel,
                    thAllSubProg.recallDone.length,
                    7436,
                    'emerald',
                  )}
                </div>
              </div>

              {Array.from(practicedThCodes)
                .sort()
                .map((pcode) => {
                  const pMeta = thData?.provinces.find((p) => p.code === pcode);
                  const dRec = getRec(`th-${pcode}-districts`);
                  const sRec = getRec(`th-${pcode}-subdistricts`);
                  const dTot = pMeta?.districtCount ?? Math.max(1, dRec.locateDone.length);
                  const sTot = pMeta?.subdistrictCount ?? Math.max(1, sRec.locateDone.length);
                  return (
                    <div key={pcode} className="prog-section">
                      <div className="prog-province-head">
                        <button
                          type="button"
                          className="prog-prov-title-btn"
                          onClick={() => {
                            void enterProvince(pcode);
                            setProgressOpen(false);
                          }}
                        >
                          <strong>
                            {pMeta ? pMeta.name[uiLang] : `TH-${pcode}`}
                          </strong>
                          <span className="prog-prov-sub">
                            {pMeta ? pMeta.regionName[uiLang] : ''}
                          </span>
                        </button>
                      </div>
                      <div className="prog-level-grid">
                        <div className="prog-level-flat">
                          <h4>{t.scopeDistricts}</h4>
                          {renderBarRow(
                            t.progressLocateLabel,
                            dRec.locateDone.length,
                            dTot,
                            'amber',
                          )}
                          {renderBarRow(
                            t.progressRecallLabel,
                            dRec.recallDone.length,
                            dTot,
                            'emerald',
                          )}
                        </div>
                        <div className="prog-level-flat">
                          <h4>{t.scopeSubdistricts}</h4>
                          {renderBarRow(
                            t.progressLocateLabel,
                            sRec.locateDone.length,
                            sTot,
                            'amber',
                          )}
                          {renderBarRow(
                            t.progressRecallLabel,
                            sRec.recallDone.length,
                            sTot,
                            'emerald',
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

              <div className="prog-section">
                <div className="prog-province-head">
                  <button
                    type="button"
                    className="prog-prov-title-btn"
                    onClick={() => {
                      void setCountry('LA', 'all', 'provinces');
                      setProgressOpen(false);
                    }}
                  >
                    <strong>{uiLang === 'th' ? 'ประเทศลาว (18 แขวง / 148 เมือง)' : 'Laos (18 / 148)'}</strong>
                  </button>
                </div>
                <div className="prog-level-grid">
                  <div className="prog-level-flat">
                    <h4>{uiLang === 'th' ? '18 แขวง / นครหลวง' : '18 Divisions'}</h4>
                    {renderBarRow(t.progressLocateLabel, laProg.locateDone.length, 18, 'amber')}
                    {renderBarRow(t.progressRecallLabel, laProg.recallDone.length, 18, 'emerald')}
                  </div>
                  <div className="prog-level-flat">
                    <button
                      type="button"
                      className="prog-prov-title-btn"
                      onClick={() => {
                        void enterLaosDistricts('all');
                        setProgressOpen(false);
                      }}
                    >
                      <h4>{uiLang === 'th' ? '148 เมืองทั่วลาว' : '148 Districts'}</h4>
                    </button>
                    {renderBarRow(
                      t.progressLocateLabel,
                      laDistProg.locateDone.length,
                      148,
                      'amber',
                    )}
                    {renderBarRow(
                      t.progressRecallLabel,
                      laDistProg.recallDone.length,
                      148,
                      'emerald',
                    )}
                  </div>
                </div>
              </div>

              {Array.from(practicedLaCodes)
                .sort()
                .map((lcode) => {
                  const pMeta = laData?.provinces.find((p) => p.code === lcode);
                  const dRec = getRec(`la-${lcode}-districts`);
                  const dTot = pMeta?.districtCount ?? Math.max(1, dRec.locateDone.length);
                  return (
                    <div key={lcode} className="prog-section">
                      <div className="prog-province-head">
                        <button
                          type="button"
                          className="prog-prov-title-btn"
                          onClick={() => {
                            void enterProvince(lcode);
                            setProgressOpen(false);
                          }}
                        >
                          <strong>{pMeta ? pMeta.name[uiLang] : lcode}</strong>
                        </button>
                      </div>
                      {renderBarRow(t.progressLocateLabel, dRec.locateDone.length, dTot, 'amber')}
                      {renderBarRow(t.progressRecallLabel, dRec.recallDone.length, dTot, 'emerald')}
                    </div>
                  );
                })}
            </>
          )}
        </div>

        <div className="modal-footer space-between">
          <button
            type="button"
            className="btn-danger-ghost"
            onClick={resetAllProgress}
          >
            <RotateCcw size={14} />
            <span>{t.progressResetAll}</span>
          </button>
          <button
            type="button"
            className="btn-forge-primary"
            onClick={() => setProgressOpen(false)}
          >
            {t.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
