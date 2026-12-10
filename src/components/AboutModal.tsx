import React from 'react';
import { X } from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';
import logoImg from '../assets/logo.png';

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
            <img src={logoImg} alt="Terraguessr" className="modal-logo" />
            <div>
              <h2 id="about-modal-title">{t.aboutTitle}</h2>
              <span className="patch-tag-italic">
                v0.1 · Bangkok &amp; Samut Prakan
              </span>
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
              <strong>{uiLang === 'th' ? 'เพิ่มจังหวัดสมุทรปราการ:' : 'Added Samut Prakan:'}</strong>{' '}
              {uiLang === 'th'
                ? 'ครบ 6 อำเภอ และ 50 ตำบล พร้อมแนวแม่น้ำเจ้าพระยาต่อเนื่องสู่อ่าวไทย'
                : 'Complete 6 Amphoe & 50 Tambon with Chao Phraya River estuary'}
            </li>
            <li>
              <strong>{uiLang === 'th' ? 'แยก 180 แขวง กทม. ครบ 1:1:' : 'Separated all 180 Bangkok Khwaeng:'}</strong>{' '}
              {uiLang === 'th'
                ? 'แยกพื้นที่ทั้ง 7 เขตที่เคยรวมชื่อกันออกเป็นรูปทรงเดี่ยวทั้งหมดแล้ว ไม่มีชื่อซ้ำซ้อน'
                : 'Split all 7 formerly combined subdistrict shapes into 180 distinct 3D polygons'}
            </li>
            <li>
              <strong>{uiLang === 'th' ? 'ปุ่มปรับขนาดตัวอักษร A+ / A-:' : 'Text Zoom Controls (A- / A+):'}</strong>{' '}
              {uiLang === 'th'
                ? 'ย่อ-ขยายขนาดข้อความทั้งหน้าเว็บและป้ายชื่อได้ทันที'
                : 'Scale all UI typography across desktop and mobile'}
            </li>
            <li>
              <strong>{uiLang === 'th' ? 'Progress แยกตามจังหวัดและโหมด:' : 'Separate Progress View:'}</strong>{' '}
              {uiLang === 'th'
                ? 'แยกสถิติระหว่างสำรวจ / คลิกหา / พิมพ์ตอบ และระหว่างจังหวัดอย่างชัดเจน'
                : 'Dedicated progress breakdown per province, level, and mode without % clutter'}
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
              ? 'Patch 0.2+ เตรียมขยายสู่ปริมณฑลและครบ 77 จังหวัดทั่วประเทศไทย รวมถึงโหมดต่างประเทศ'
              : 'Patch 0.2+ expands across Greater Bangkok, all 77 provinces in Thailand, and international regions.'}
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
