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
            <img src={logoImg} alt="7erra" className="modal-logo" />
            <div>
              <h2 id="about-modal-title">{t.aboutTitle}</h2>
              <span className="patch-tag-italic">
                v0.3 · {t.thAdminSummary} · {t.laAdminSummary}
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
              <strong>
                {uiLang === 'th'
                  ? '7erra · ประเทศไทย (76 จังหวัด และ 1 การปกครองพิเศษ) & ประเทศลาว:'
                  : '7erra · Thailand (76 + 1) & Laos (18):'}
              </strong>{' '}
              {uiLang === 'th'
                ? 'แยกประเทศไทยเป็น 6 แท็บภาค พร้อมคำขวัญประจำจังหวัดครบทุกแห่ง และเพิ่มประเทศลาว (17 แขวง และ 1 นครหลวง, 148 เมือง)'
                : '6 region tabs for Thailand with official mottos, plus full Laos coverage (17 provinces + 1 prefecture, 148 districts)'}
            </li>
            <li>
              <strong>
                {uiLang === 'th'
                  ? 'ปรับการควบคุมกล้องให้คุ้นมือ & ไม่ซูมลึก:'
                  : 'Intuitive Camera Controls & Gentle Focus:'}
              </strong>{' '}
              {uiLang === 'th'
                ? 'ลากปกติ / 1 นิ้วเพื่อเลื่อนแผนที่ · ลากคลิกขวา / 2 นิ้วเพื่อหมุน · กดเลือกพื้นที่เพื่อขยับตามเบา ๆ และไม่ซูมเข้าเมื่อตอบถูก'
                : 'Left-drag / 1-finger to pan · Right-drag / 2-finger to rotate · Gentle focus only without deep zoom'}
            </li>
            <li>
              <strong>
                {uiLang === 'th'
                  ? 'หน้าแรกเคลื่อนไหว & ใช้งานบนมือถือสบายตา:'
                  : 'Animated Home Map & Compact Mobile Sheet:'}
              </strong>{' '}
              {uiLang === 'th'
                ? 'พื้นหลังแผนที่ 3 มิติหมุนได้บนหน้า Home (เข้าหน้าหลักได้โดยกดโลโก้ 7erra มุมบนซ้าย) พร้อมแท็บมือถือขนาดกะทัดรัด 25–30%'
                : 'Animated 3D map behind Home screen (click top-left 7erra logo to return) and compact 25–30% mobile sheet'}
            </li>
          </ul>

          <h3>{t.aboutFontTitle}</h3>
          <p className="modal-note">
            <strong>TEPC CMPrasanmit</strong> (Regular, Bold, Italic, Bold Italic)
          </p>

          <h3>{t.aboutDataTitle}</h3>
          <p className="modal-note">
            Thailand: GeoThai / OCHA COD-AB &amp; RTSD / DOPA (CC BY 3.0 IGO / CC BY 4.0) · Laos: geoBoundaries ADM1 &amp; ADM2 (CC BY 4.0)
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
