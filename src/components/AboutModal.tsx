import React from 'react';
import { X } from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';

export const AboutModal: React.FC = () => {
  const { uiLang, aboutOpen, setAboutOpen } = useTerraStore();
  if (!aboutOpen) return null;

  const t = translations[uiLang];

  return (
    <div
      className="modal-backdrop"
      onClick={() => setAboutOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-brand">
            <img src="/logo.png" alt="Terraforge" className="modal-logo" />
            <div>
              <h2 id="about-modal-title">{t.aboutTitle}</h2>
              <span className="patch-tag-italic">v0.0 · Bangkok Foundation</span>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setAboutOpen(false)}
            aria-label={t.closeBtn}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p className="modal-lead">{t.aboutDesc}</p>

          <h3>{t.aboutFeaturesTitle}</h3>
          <ul className="modal-list">
            <li>
              <strong>3D Extruded Map Engine:</strong>{' '}
              {uiLang === 'th'
                ? 'เรนเดอร์แผนที่ 3 มิติเองด้วย Three.js ไม่มี Basemap จริง พร้อมแนวแม่น้ำเจ้าพระยา'
                : 'Custom Three.js 3D extruded polygons with no distracting basemap + Chao Phraya River layer'}
            </li>
            <li>
              <strong>Bangkok Dataset:</strong>{' '}
              {uiLang === 'th'
                ? 'ครบทั้ง 50 เขต และ 180 แขวง พร้อมระบบเจาะลึก (Drill-down) และปุ่มซูมเขตชั้นใน'
                : 'Complete 50 Khet & 180 Khwaeng with smooth camera drill-down & Inner Core quick zoom'}
            </li>
            <li>
              <strong>3 Study Modes + Mastery:</strong>{' '}
              {uiLang === 'th'
                ? 'โหมดสำรวจ (Explore), คลิกหา (Locate) และพิมพ์ตอบอัจฉริยะ ไทย/อังกฤษ (Recall) พร้อมบันทึกความจำลงเครื่อง'
                : 'Explore, Locate (click), and smart bilingual Recall (type) modes with local mastery persistence'}
            </li>
            <li>
              <strong>Mobile & Desktop Responsive:</strong>{' '}
              {uiLang === 'th'
                ? 'รองรับหน้าจอโทรศัพท์แบบสัมผัสเต็มรูปแบบพร้อมแผงควบคุมพับเปิด-ปิดได้'
                : 'Touch-friendly 3D controls and collapsible mobile bottom sheet'}
            </li>
          </ul>

          <h3>{t.aboutFontTitle}</h3>
          <p className="modal-note">
            <strong>TEPC CMPrasanmit</strong> (Regular, Bold, Italic, Bold Italic)
            — <em>Designed by Somsak Ngamrungsirichien &amp; Kanlayanamit Noraratputti</em>
          </p>

          <h3>{t.aboutDataTitle}</h3>
          <p className="modal-note">
            GeoThai Boundaries &amp; Data (OCHA COD-AB / Royal Thai Survey
            Department &amp; DOPA, CC BY 3.0 IGO / CC BY 4.0)
          </p>

          <h3>{t.aboutRoadmapTitle}</h3>
          <p className="modal-note">
            {uiLang === 'th'
              ? 'Patch 0.1+ เตรียมขยายสู่ 77 จังหวัด · 928 อำเภอ · 7,436 ตำบลทั่วประเทศไทย และโหมดต่างประเทศในอนาคต'
              : 'Patch 0.1+ expands to all 77 provinces, 928 districts, 7,436 subdistricts in Thailand, plus international countries.'}
          </p>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn-forge-primary"
            onClick={() => setAboutOpen(false)}
          >
            {t.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
