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
    setProgressOpen,
    resetAllProgress,
    enterThailandOverview,
    enterCentralDistricts,
    enterProvince,
  } = useTerraStore();

  if (!progressOpen) return null;
  const t = translations[uiLang];

  const getRec = (key: string) =>
    progress[key] ?? { explored: [], locateDone: [], recallDone: [] };

  const renderBarRow = (
    label: string,
    done: number,
    total: number,
    tone: 'teal' | 'amber' | 'emerald',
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

  // Featured scopes + any province with recorded progress
  const practicedProvCodes = new Set<string>(['10', '11']);
  for (const key of Object.keys(progress)) {
    const m = /^th-(\d{2})-(districts|subdistricts)$/.exec(key);
    if (m) practicedProvCodes.add(m[1]);
  }

  const thProg = getRec('th-provinces');
  const centralProvProg = getRec('th-region-2-provinces');
  const centralDistProg = getRec('th-central-districts');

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
                {username.trim() || 'Geonerd'} · {t.brandName}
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
          {/* National & Regional Progress */}
          <div className="prog-province-card">
            <div className="prog-province-head">
              <button
                type="button"
                className="prog-prov-title-btn"
                onClick={() => {
                  enterThailandOverview('all');
                  setProgressOpen(false);
                }}
              >
                <strong>{t.thailandTitle} &amp; {t.centralTitle}</strong>
                <span className="prog-prov-sub">77 Provinces · 6 Regions</span>
              </button>
            </div>

            <div className="prog-level-grid">
              <div className="prog-level-block">
                <h4>
                  {uiLang === 'th' ? '77 จังหวัดทั่วไทย' : '77 Provinces (All)'}
                </h4>
                {renderBarRow(t.progressExploreLabel, thProg.explored.length, 77, 'teal')}
                {renderBarRow(t.progressLocateLabel, thProg.locateDone.length, 77, 'amber')}
                {renderBarRow(t.progressRecallLabel, thProg.recallDone.length, 77, 'emerald')}
              </div>

              <div className="prog-level-block">
                <h4>
                  {uiLang === 'th' ? 'ภาคกลาง (22 จังหวัด)' : 'Central (22 Provinces)'}
                </h4>
                {renderBarRow(t.progressExploreLabel, centralProvProg.explored.length, 22, 'teal')}
                {renderBarRow(t.progressLocateLabel, centralProvProg.locateDone.length, 22, 'amber')}
                {renderBarRow(t.progressRecallLabel, centralProvProg.recallDone.length, 22, 'emerald')}
              </div>
            </div>

            <div className="prog-level-block">
              <h4>
                {uiLang === 'th'
                  ? 'อำเภอ/เขตทั้งหมดในภาคกลาง (232)'
                  : 'All Central Districts (232)'}
              </h4>
              {renderBarRow(t.progressExploreLabel, centralDistProg.explored.length, 232, 'teal')}
              {renderBarRow(t.progressLocateLabel, centralDistProg.locateDone.length, 232, 'amber')}
              {renderBarRow(t.progressRecallLabel, centralDistProg.recallDone.length, 232, 'emerald')}
            </div>
          </div>

          {/* Per-Province Progress */}
          {Array.from(practicedProvCodes).map((pcode) => {
            const prov = thailandData.provinces.find((p) => p.code === pcode);
            if (!prov) return null;
            const dProg = getRec(`th-${pcode}-districts`);
            const sProg = getRec(`th-${pcode}-subdistricts`);
            return (
              <div key={pcode} className="prog-province-card">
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
                  <button
                    type="button"
                    className="prog-reset-btn"
                    onClick={() => {
                      enterCentralDistricts();
                      setProgressOpen(false);
                    }}
                  >
                    {t.centralTitle}
                  </button>
                </div>

                <div className="prog-level-grid">
                  <div className="prog-level-block">
                    <h4>
                      {prov.districtCount} {prov.districtType[uiLang]}
                    </h4>
                    {renderBarRow(t.progressExploreLabel, dProg.explored.length, prov.districtCount, 'teal')}
                    {renderBarRow(t.progressLocateLabel, dProg.locateDone.length, prov.districtCount, 'amber')}
                    {renderBarRow(t.progressRecallLabel, dProg.recallDone.length, prov.districtCount, 'emerald')}
                  </div>

                  <div className="prog-level-block">
                    <h4>
                      {prov.subdistrictCount} {prov.subdistrictType[uiLang]}
                    </h4>
                    {renderBarRow(t.progressExploreLabel, sProg.explored.length, prov.subdistrictCount, 'teal')}
                    {renderBarRow(t.progressLocateLabel, sProg.locateDone.length, prov.subdistrictCount, 'amber')}
                    {renderBarRow(t.progressRecallLabel, sProg.recallDone.length, prov.subdistrictCount, 'emerald')}
                  </div>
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
