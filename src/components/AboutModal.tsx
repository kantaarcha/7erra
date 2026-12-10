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
                v0.2 · Thailand 77 Provinces &amp; Central Region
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
              <strong>{uiLang === 'th' ? 'ประเทศไทยครบ 77 จังหวัด (6 ภาค) & ภาคกลาง:' : 'Thailand 77 Provinces (6 Regions) & Central Region:'}</strong>{' '}
              {uiLang === 'th'
                ? 'รองรับครบ 77 จังหวัด 928 อำเภอ/เขต และ 7,436 ตำบล/แขวง พร้อมข้อมูลภาคกลาง 22 จังหวัดตามเกณฑ์ 6 ภาค'
                : 'Complete 77 provinces, 928 districts, and 7,436 subdistricts with official 6-region classification'}
            </li>
            <li>
              <strong>{uiLang === 'th' ? 'Lineup แม่น้ำสายสำคัญ 13 สาย:' : '13 Major Rivers Lineup:'}</strong>{' '}
              {uiLang === 'th'
                ? 'เจ้าพระยา ปิง วัง ยม น่าน ป่าสัก ท่าจีน แม่กลอง บางปะกง มูล ชี โขง และตาปี แสดงบนแผนที่ 3 มิติอัตโนมัติ'
                : 'Chao Phraya, Ping, Wang, Yom, Nan, Pa Sak, Tha Chin, Mae Klong, Bang Pakong, Mun, Chi, Mekong, and Tapi'}
            </li>
            <li>
              <strong>{uiLang === 'th' ? 'หน้า Home, Username & Settings:' : 'Home Screen, Username & Settings:'}</strong>{' '}
              {uiLang === 'th'
                ? 'ตั้งชื่อผู้เล่น เลือกฟอนต์ Google Sans (ค่าเริ่มต้น) หรือ CMPrasanmit และปรับ Auto-Follow กล้องตามพื้นที่ที่กด'
                : 'Player username, Google Sans default font + CMPrasanmit option, and camera auto-follow settings'}
            </li>
            <li>
              <strong>{uiLang === 'th' ? 'จัดกึ่งกลาง 3D ใหม่ & ดูรายชื่อตำบล/แขวงทันที:' : 'Centered 3D Viewport & Inline Subdistricts:'}</strong>{' '}
              {uiLang === 'th'
                ? 'ขยับมุมกล้องพ้นแถบซ้าย แสดงรายชื่อตำบล/แขวงเมื่อกดอำเภอ/เขต และฝึกจำแยกเป็นรายจังหวัดหรืออำเภอได้'
                : 'Optically centered 3D view clear of sidebar, inline subdistrict chips, and per-province/district quizzes'}
            </li>
          </ul>

          <h3>{t.aboutFontTitle}</h3>
          <p className="modal-note">
            <strong>Google Sans</strong> (Default) &amp; <strong>TEPC CMPrasanmit</strong> (Regular, Bold, Italic, Bold Italic)
          </p>

          <h3>{t.aboutDataTitle}</h3>
          <p className="modal-note">
            GeoThai Boundaries &amp; Data (OCHA COD-AB / Royal Thai Survey Department &amp; DOPA, CC BY 3.0 IGO / CC BY 4.0) · 6-Region Classification (National Geographical Committee)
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
