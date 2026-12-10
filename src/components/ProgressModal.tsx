import React from 'react';
import { BarChart3, RotateCcw, X } from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';
import type { ProvinceCode } from '../types/geo';

interface ProvinceMetaSpec {
  code: ProvinceCode;
  nameTh: string;
  nameEn: string;
  districtTotal: number;
  districtLabelTh: string;
  districtLabelEn: string;
  subdistrictTotal: number;
  subdistrictLabelTh: string;
  subdistrictLabelEn: string;
}

const PROVINCES: ProvinceMetaSpec[] = [
  {
    code: '10',
    nameTh: 'กรุงเทพมหานคร',
    nameEn: 'Bangkok',
    districtTotal: 50,
    districtLabelTh: 'เขต',
    districtLabelEn: 'Districts',
    subdistrictTotal: 180,
    subdistrictLabelTh: 'แขวง',
    subdistrictLabelEn: 'Subdistricts',
  },
  {
    code: '11',
    nameTh: 'สมุทรปราการ',
    nameEn: 'Samut Prakan',
    districtTotal: 6,
    districtLabelTh: 'อำเภอ',
    districtLabelEn: 'Amphoe',
    subdistrictTotal: 50,
    subdistrictLabelTh: 'ตำบล',
    subdistrictLabelEn: 'Tambon',
  },
];

export const ProgressModal: React.FC = () => {
  const {
    uiLang,
    progressOpen,
    progress,
    setProgressOpen,
    resetProvinceProgress,
    loadProvince,
  } = useTerraStore();

  if (!progressOpen) return null;
  const t = translations[uiLang];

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
              <span className="patch-tag-italic">{t.brandName}</span>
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
          {PROVINCES.map((prov) => {
            const p = progress[prov.code];
            return (
              <div key={prov.code} className="prog-province-card">
                <div className="prog-province-head">
                  <button
                    type="button"
                    className="prog-prov-title-btn"
                    onClick={() => {
                      loadProvince(prov.code);
                      setProgressOpen(false);
                    }}
                  >
                    <strong>
                      {uiLang === 'th' ? prov.nameTh : prov.nameEn}
                    </strong>
                    <span className="prog-prov-sub">
                      {uiLang === 'th' ? prov.nameEn : prov.nameTh}
                    </span>
                  </button>

                  <button
                    type="button"
                    className="prog-reset-btn"
                    onClick={() => resetProvinceProgress(prov.code)}
                    title={t.progressResetProvince}
                  >
                    <RotateCcw size={13} />
                    <span>{t.progressResetProvince}</span>
                  </button>
                </div>

                <div className="prog-level-grid">
                  <div className="prog-level-block">
                    <h4>
                      {prov.districtTotal}{' '}
                      {uiLang === 'th'
                        ? prov.districtLabelTh
                        : prov.districtLabelEn}
                    </h4>
                    {renderBarRow(
                      t.progressExploreLabel,
                      p.districts.explored.length,
                      prov.districtTotal,
                      'teal',
                    )}
                    {renderBarRow(
                      t.progressLocateLabel,
                      p.districts.locateDone.length,
                      prov.districtTotal,
                      'amber',
                    )}
                    {renderBarRow(
                      t.progressRecallLabel,
                      p.districts.recallDone.length,
                      prov.districtTotal,
                      'emerald',
                    )}
                  </div>

                  <div className="prog-level-block">
                    <h4>
                      {prov.subdistrictTotal}{' '}
                      {uiLang === 'th'
                        ? prov.subdistrictLabelTh
                        : prov.subdistrictLabelEn}
                    </h4>
                    {renderBarRow(
                      t.progressExploreLabel,
                      p.subdistricts.explored.length,
                      prov.subdistrictTotal,
                      'teal',
                    )}
                    {renderBarRow(
                      t.progressLocateLabel,
                      p.subdistricts.locateDone.length,
                      prov.subdistrictTotal,
                      'amber',
                    )}
                    {renderBarRow(
                      t.progressRecallLabel,
                      p.subdistricts.recallDone.length,
                      prov.subdistrictTotal,
                      'emerald',
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="modal-footer">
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
