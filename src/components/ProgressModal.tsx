import React from 'react';
import { BarChart3, RotateCcw, X } from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';

export const ProgressModal: React.FC = () => {
  const {
    uiLang,
    username,
    progressOpen,
    progress,
    thailandData,
    laosData,
    setProgressOpen,
    resetAllProgress,
    enterThailandOverview,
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
  } = useTerraStore();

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
          style={{ width: `${(done / Math.max(1, total)) * 100}%` }}
        />
      </div>
    </div>
  );

  const practicedThCodes = new Set<string>(['10', '11']);
  const practicedLaCodes = new Set<string>();
  for (const key of Object.keys(progress)) {
    const mTh = /^th-(\d{2})-(districts|subdistricts)$/.exec(key);
    if (mTh) practicedThCodes.add(mTh[1]);
    const mLa = /^la-(LA-[A-Z]{2})-districts$/.exec(key);
    if (mLa) practicedLaCodes.add(mLa[1]);
  }

  const thProg = getRec('th-provinces');
  const thAllDistProg = getRec('th-all-districts');
  const thAllSubProg = getRec('th-all-subdistricts');
  const laProg = getRec('la-provinces');
  const laDistProg = getRec('la-districts');
  const mmProg = getRec('mm-divisions');
  const cnProg = getRec('cn-divisions');
  const brProg = getRec('br-states');
  const ukProg = getRec('gb-regions');
  const frProg = getRec('fr-regions');
  const esProg = getRec('es-communities');
  const ruProg = getRec('ru-subjects');
  const caProg = getRec('ca-provinces');
  const auProg = getRec('au-states');
  const usProg = getRec('us-states');
  const usCapProg = getRec('us-capitals');
  const jpProg = getRec('jp-prefectures');

  return (
    <div
      className="modal-backdrop"
      onClick={() => setProgressOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="progress-modal-title"
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-brand">
            <BarChart3 size={22} className="accent-teal-icon" />
            <div>
              <h2 id="progress-modal-title">{t.progressTitle}</h2>
              <span className="patch-tag-italic">
                {username.trim() || 'คุณภูมิศาสตร์'} · {t.brandName}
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

        <div className="modal-body">
          <p className="modal-note">{t.progressNoteQuizOnly}</p>

          {/* Thailand Overview Progress */}
          <div className="prog-section">
            <div className="prog-province-head">
              <button
                type="button"
                className="prog-prov-title-btn"
                onClick={() => {
                  enterThailandOverview('all');
                  setProgressOpen(false);
                }}
              >
                <strong>{t.thailandTitle}</strong>
                <span className="prog-prov-sub">{t.thAdminSummary}</span>
              </button>
            </div>

            <div className="prog-level-grid">
              <div className="prog-level-flat">
                <h4>
                  {uiLang === 'th'
                    ? 'จังหวัดทั่วไทย (76 + 1)'
                    : 'National Provinces (76 + 1)'}
                </h4>
                {renderBarRow(t.progressLocateLabel, thProg.locateDone.length, 77, 'amber')}
                {renderBarRow(t.progressRecallLabel, thProg.recallDone.length, 77, 'emerald')}
              </div>

              <div className="prog-level-flat">
                <h4>
                  {uiLang === 'th'
                    ? 'อำเภอ / เขตทั่วไทย (928)'
                    : 'All Districts (928)'}
                </h4>
                {renderBarRow(t.progressLocateLabel, thAllDistProg.locateDone.length, 928, 'amber')}
                {renderBarRow(t.progressRecallLabel, thAllDistProg.recallDone.length, 928, 'emerald')}
              </div>
            </div>

            <div className="prog-level-flat">
              <h4>
                {uiLang === 'th'
                  ? 'ตำบล / แขวงทั่วไทย (7,436)'
                  : 'All Subdistricts (7,436)'}
              </h4>
              {renderBarRow(t.progressLocateLabel, thAllSubProg.locateDone.length, 7436, 'amber')}
              {renderBarRow(t.progressRecallLabel, thAllSubProg.recallDone.length, 7436, 'emerald')}
            </div>
          </div>

          {/* USA States & Capitals Progress */}
          <div className="prog-section">
            <div className="prog-province-head">
              <button
                type="button"
                className="prog-prov-title-btn"
                onClick={() => {
                  enterUsaOverview('all');
                  setProgressOpen(false);
                }}
              >
                <strong>{t.countryUsa}</strong>
                <span className="prog-prov-sub">
                  {t.usAdminSummary} · {t.usCapitalsSummary}
                </span>
              </button>
            </div>

            <div className="prog-level-grid">
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? '50 รัฐ (States)' : '50 States'}</h4>
                {renderBarRow(t.progressLocateLabel, usProg.locateDone.length, 50, 'amber')}
                {renderBarRow(t.progressRecallLabel, usProg.recallDone.length, 50, 'emerald')}
              </div>

              <div className="prog-level-flat">
                <button
                  type="button"
                  className="prog-prov-title-btn"
                  onClick={() => {
                    enterUsaCapitals('all');
                    setProgressOpen(false);
                  }}
                >
                  <h4>{uiLang === 'th' ? 'เมืองหลวง 50 รัฐ (Capitals)' : '50 State Capitals'}</h4>
                </button>
                {renderBarRow(t.progressLocateLabel, usCapProg.locateDone.length, 50, 'amber')}
                {renderBarRow(t.progressRecallLabel, usCapProg.recallDone.length, 50, 'emerald')}
              </div>
            </div>
          </div>

          {/* Japan Overview Progress */}
          <div className="prog-section">
            <div className="prog-province-head">
              <button
                type="button"
                className="prog-prov-title-btn"
                onClick={() => {
                  enterJapanOverview('all');
                  setProgressOpen(false);
                }}
              >
                <strong>{t.countryJapan}</strong>
                <span className="prog-prov-sub">{t.jpAdminSummary}</span>
              </button>
            </div>
            <div className="prog-level-grid">
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? '47 จังหวัด (Prefectures)' : '47 Prefectures'}</h4>
                {renderBarRow(t.progressLocateLabel, jpProg.locateDone.length, 47, 'amber')}
              </div>
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'พิมพ์จำ (Recall)' : 'Recall Quiz'}</h4>
                {renderBarRow(t.progressRecallLabel, jpProg.recallDone.length, 47, 'emerald')}
              </div>
            </div>
          </div>

          {/* Laos Overview Progress */}
          <div className="prog-section">
            <div className="prog-province-head">
              <button
                type="button"
                className="prog-prov-title-btn"
                onClick={() => {
                  enterLaosOverview('all');
                  setProgressOpen(false);
                }}
              >
                <strong>{t.laosTitle}</strong>
                <span className="prog-prov-sub">
                  {t.laAdminSummary} · 148 {t.districtsCountLabel}
                </span>
              </button>
            </div>

            <div className="prog-level-grid">
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'แขวง / นครหลวง (18)' : 'Provinces (18)'}</h4>
                {renderBarRow(t.progressLocateLabel, laProg.locateDone.length, 18, 'amber')}
                {renderBarRow(t.progressRecallLabel, laProg.recallDone.length, 18, 'emerald')}
              </div>

              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'เมืองทั้งหมด (148)' : 'All Districts (148)'}</h4>
                {renderBarRow(t.progressLocateLabel, laDistProg.locateDone.length, 148, 'amber')}
                {renderBarRow(t.progressRecallLabel, laDistProg.recallDone.length, 148, 'emerald')}
              </div>
            </div>
          </div>

          {/* Myanmar Overview Progress */}
          <div className="prog-section">
            <div className="prog-province-head">
              <button
                type="button"
                className="prog-prov-title-btn"
                onClick={() => {
                  enterMyanmarOverview('all');
                  setProgressOpen(false);
                }}
              >
                <strong>{t.myanmarTitle}</strong>
                <span className="prog-prov-sub">{t.mmAdminSummary}</span>
              </button>
            </div>

            <div className="prog-level-grid">
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'คลิกหา (Locate)' : 'Locate Quiz'}</h4>
                {renderBarRow(t.progressLocateLabel, mmProg.locateDone.length, 14, 'amber')}
              </div>

              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'พิมพ์จำ (Recall)' : 'Recall Quiz'}</h4>
                {renderBarRow(t.progressRecallLabel, mmProg.recallDone.length, 14, 'emerald')}
              </div>
            </div>
          </div>

          {/* China Overview Progress */}
          <div className="prog-section">
            <div className="prog-province-head">
              <button
                type="button"
                className="prog-prov-title-btn"
                onClick={() => {
                  enterChinaOverview('all');
                  setProgressOpen(false);
                }}
              >
                <strong>{t.chinaTitle}</strong>
                <span className="prog-prov-sub">{t.cnAdminSummary}</span>
              </button>
            </div>

            <div className="prog-level-grid">
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'คลิกหา (Locate)' : 'Locate Quiz'}</h4>
                {renderBarRow(t.progressLocateLabel, cnProg.locateDone.length, 33, 'amber')}
              </div>

              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'พิมพ์จำ (Recall)' : 'Recall Quiz'}</h4>
                {renderBarRow(t.progressRecallLabel, cnProg.recallDone.length, 33, 'emerald')}
              </div>
            </div>
          </div>

          {/* Brazil Overview Progress */}
          <div className="prog-section">
            <div className="prog-province-head">
              <button
                type="button"
                className="prog-prov-title-btn"
                onClick={() => {
                  enterBrazilOverview('all');
                  setProgressOpen(false);
                }}
              >
                <strong>{t.brazilTitle}</strong>
                <span className="prog-prov-sub">{t.brAdminSummary}</span>
              </button>
            </div>

            <div className="prog-level-grid">
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'คลิกหา (Locate)' : 'Locate Quiz'}</h4>
                {renderBarRow(t.progressLocateLabel, brProg.locateDone.length, 27, 'amber')}
              </div>

              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'พิมพ์จำ (Recall)' : 'Recall Quiz'}</h4>
                {renderBarRow(t.progressRecallLabel, brProg.recallDone.length, 27, 'emerald')}
              </div>
            </div>
          </div>

          {/* UK Overview Progress */}
          <div className="prog-section">
            <div className="prog-province-head">
              <button
                type="button"
                className="prog-prov-title-btn"
                onClick={() => {
                  enterUkOverview('all');
                  setProgressOpen(false);
                }}
              >
                <strong>{t.ukTitle}</strong>
                <span className="prog-prov-sub">{t.gbAdminSummary}</span>
              </button>
            </div>
            <div className="prog-level-grid">
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'คลิกหา (Locate)' : 'Locate Quiz'}</h4>
                {renderBarRow(t.progressLocateLabel, ukProg.locateDone.length, 12, 'amber')}
              </div>
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'พิมพ์จำ (Recall)' : 'Recall Quiz'}</h4>
                {renderBarRow(t.progressRecallLabel, ukProg.recallDone.length, 12, 'emerald')}
              </div>
            </div>
          </div>

          {/* France Overview Progress */}
          <div className="prog-section">
            <div className="prog-province-head">
              <button
                type="button"
                className="prog-prov-title-btn"
                onClick={() => {
                  enterFranceOverview('all');
                  setProgressOpen(false);
                }}
              >
                <strong>{t.franceTitle}</strong>
                <span className="prog-prov-sub">{t.frAdminSummary}</span>
              </button>
            </div>
            <div className="prog-level-grid">
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'คลิกหา (Locate)' : 'Locate Quiz'}</h4>
                {renderBarRow(t.progressLocateLabel, frProg.locateDone.length, 13, 'amber')}
              </div>
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'พิมพ์จำ (Recall)' : 'Recall Quiz'}</h4>
                {renderBarRow(t.progressRecallLabel, frProg.recallDone.length, 13, 'emerald')}
              </div>
            </div>
          </div>

          {/* Spain Overview Progress */}
          <div className="prog-section">
            <div className="prog-province-head">
              <button
                type="button"
                className="prog-prov-title-btn"
                onClick={() => {
                  enterSpainOverview('all');
                  setProgressOpen(false);
                }}
              >
                <strong>{t.spainTitle}</strong>
                <span className="prog-prov-sub">{t.esAdminSummary}</span>
              </button>
            </div>
            <div className="prog-level-grid">
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'คลิกหา (Locate)' : 'Locate Quiz'}</h4>
                {renderBarRow(t.progressLocateLabel, esProg.locateDone.length, 19, 'amber')}
              </div>
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'พิมพ์จำ (Recall)' : 'Recall Quiz'}</h4>
                {renderBarRow(t.progressRecallLabel, esProg.recallDone.length, 19, 'emerald')}
              </div>
            </div>
          </div>

          {/* Russia Overview Progress */}
          <div className="prog-section">
            <div className="prog-province-head">
              <button
                type="button"
                className="prog-prov-title-btn"
                onClick={() => {
                  enterRussiaOverview('all');
                  setProgressOpen(false);
                }}
              >
                <strong>{t.russiaTitle}</strong>
                <span className="prog-prov-sub">{t.ruAdminSummary}</span>
              </button>
            </div>
            <div className="prog-level-grid">
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'คลิกหา (Locate)' : 'Locate Quiz'}</h4>
                {renderBarRow(t.progressLocateLabel, ruProg.locateDone.length, 83, 'amber')}
              </div>
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'พิมพ์จำ (Recall)' : 'Recall Quiz'}</h4>
                {renderBarRow(t.progressRecallLabel, ruProg.recallDone.length, 83, 'emerald')}
              </div>
            </div>
          </div>

          {/* Canada Overview Progress */}
          <div className="prog-section">
            <div className="prog-province-head">
              <button
                type="button"
                className="prog-prov-title-btn"
                onClick={() => {
                  enterCanadaOverview('all');
                  setProgressOpen(false);
                }}
              >
                <strong>{t.canadaTitle}</strong>
                <span className="prog-prov-sub">{t.caAdminSummary}</span>
              </button>
            </div>
            <div className="prog-level-grid">
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'คลิกหา (Locate)' : 'Locate Quiz'}</h4>
                {renderBarRow(t.progressLocateLabel, caProg.locateDone.length, 13, 'amber')}
              </div>
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'พิมพ์จำ (Recall)' : 'Recall Quiz'}</h4>
                {renderBarRow(t.progressRecallLabel, caProg.recallDone.length, 13, 'emerald')}
              </div>
            </div>
          </div>

          {/* Australia Overview Progress */}
          <div className="prog-section">
            <div className="prog-province-head">
              <button
                type="button"
                className="prog-prov-title-btn"
                onClick={() => {
                  enterAustraliaOverview('all');
                  setProgressOpen(false);
                }}
              >
                <strong>{t.australiaTitle}</strong>
                <span className="prog-prov-sub">{t.auAdminSummary}</span>
              </button>
            </div>
            <div className="prog-level-grid">
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'คลิกหา (Locate)' : 'Locate Quiz'}</h4>
                {renderBarRow(t.progressLocateLabel, auProg.locateDone.length, 8, 'amber')}
              </div>
              <div className="prog-level-flat">
                <h4>{uiLang === 'th' ? 'พิมพ์จำ (Recall)' : 'Recall Quiz'}</h4>
                {renderBarRow(t.progressRecallLabel, auProg.recallDone.length, 8, 'emerald')}
              </div>
            </div>
          </div>

          {/* Per-Province Progress */}
          {Array.from(practicedThCodes).map((pcode) => {
            const prov = thailandData.provinces.find((p) => p.code === pcode);
            if (!prov) return null;
            const dProg = getRec(`th-${pcode}-districts`);
            const sProg = getRec(`th-${pcode}-subdistricts`);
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
                    <strong>{prov.name[uiLang]}</strong>
                    <span className="prog-prov-sub">
                      {uiLang === 'th' ? prov.name.en : prov.name.th}
                    </span>
                  </button>
                </div>

                <div className="prog-level-grid">
                  <div className="prog-level-flat">
                    <h4>
                      {prov.districtCount} {prov.districtType[uiLang]}
                    </h4>
                    {renderBarRow(t.progressLocateLabel, dProg.locateDone.length, prov.districtCount, 'amber')}
                    {renderBarRow(t.progressRecallLabel, dProg.recallDone.length, prov.districtCount, 'emerald')}
                  </div>

                  <div className="prog-level-flat">
                    <h4>
                      {prov.subdistrictCount} {prov.subdistrictType[uiLang]}
                    </h4>
                    {renderBarRow(t.progressLocateLabel, sProg.locateDone.length, prov.subdistrictCount, 'amber')}
                    {renderBarRow(t.progressRecallLabel, sProg.recallDone.length, prov.subdistrictCount, 'emerald')}
                  </div>
                </div>
              </div>
            );
          })}

          {Array.from(practicedLaCodes).map((pcode) => {
            const prov = laosData.provinces.find((p) => p.code === pcode);
            if (!prov) return null;
            const dProg = getRec(`la-${pcode}-districts`);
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
                    <strong>{prov.name[uiLang]}</strong>
                    <span className="prog-prov-sub">
                      {uiLang === 'th' ? prov.name.en : prov.name.th}
                    </span>
                  </button>
                </div>

                <div className="prog-level-flat">
                  <h4>
                    {prov.districtCount} {prov.districtType[uiLang]}
                  </h4>
                  {renderBarRow(t.progressLocateLabel, dProg.locateDone.length, prov.districtCount, 'amber')}
                  {renderBarRow(t.progressRecallLabel, dProg.recallDone.length, prov.districtCount, 'emerald')}
                </div>
              </div>
            );
          })}
        </div>

        <div className="modal-footer modal-footer-between">
          <button
            type="button"
            className="prog-reset-btn"
            onClick={resetAllProgress}
          >
            <RotateCcw size={13} />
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
