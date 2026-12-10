import React from 'react';
import {
  Compass,
  Globe,
  Hand,
  HelpCircle,
  Keyboard,
  MapPin,
  MousePointerClick,
  X,
} from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';

export const TutorialModal: React.FC = () => {
  const { uiLang, tutorialOpen, setTutorialOpen } = useTerraStore();
  if (!tutorialOpen) return null;

  const t = translations[uiLang];
  const isTh = uiLang === 'th';

  return (
    <div
      className="modal-backdrop"
      onClick={() => setTutorialOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
    >
      <div className="modal-card modal-card-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-brand">
            <HelpCircle size={22} className="accent-teal-icon" />
            <div>
              <h2 id="tutorial-modal-title">{t.tutorialTitle}</h2>
              <span className="patch-tag-italic">{t.tutorialSubtitle}</span>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setTutorialOpen(false)}
            aria-label={t.closeBtn}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="tutorial-grid">
            <div className="tutorial-item">
              <div className="tutorial-item-head">
                <MousePointerClick size={16} className="accent-teal-icon" />
                <strong>
                  {isTh ? 'การควบคุมบนคอมพิวเตอร์ (Mouse)' : 'Desktop Mouse Controls'}
                </strong>
              </div>
              <ul className="modal-list">
                <li>
                  <strong>{isTh ? 'ลากคลิกซ้าย:' : 'Left-drag:'}</strong>{' '}
                  {isTh ? 'เลื่อนแผนที่ (Pan)' : 'Pan across the 3D map'}
                </li>
                <li>
                  <strong>{isTh ? 'ลากคลิกขวา:' : 'Right-drag:'}</strong>{' '}
                  {isTh ? 'หมุนมุมกล้อง 3 มิติ (Rotate)' : 'Orbit & rotate camera angle'}
                </li>
                <li>
                  <strong>{isTh ? 'สโครลเมาส์:' : 'Scroll wheel:'}</strong>{' '}
                  {isTh ? 'ซูมเข้า / ซูมออก' : 'Zoom in and out'}
                </li>
                <li>
                  <strong>{isTh ? 'คลิกที่พื้นที่:' : 'Click territory:'}</strong>{' '}
                  {isTh
                    ? 'ดูข้อมูล คำขวัญ หรือส่งคำตอบ (เปิดหมุดเฉพาะตอนเล่นเมืองหลวงสหรัฐฯ)'
                    : 'Inspect details, mottos, or submit answers (pins appear only in US Capitals mode)'}
                </li>
              </ul>
            </div>

            <div className="tutorial-item">
              <div className="tutorial-item-head">
                <Hand size={16} className="accent-cyan-icon" />
                <strong>
                  {isTh ? 'การควบคุมบนมือถือ (Touch)' : 'Mobile Touch Controls'}
                </strong>
              </div>
              <ul className="modal-list">
                <li>
                  <strong>{isTh ? 'ลาก 1 นิ้ว:' : '1-finger drag:'}</strong>{' '}
                  {isTh ? 'เลื่อนแผนที่ไปรอบ ๆ' : 'Pan across the map smoothly'}
                </li>
                <li>
                  <strong>{isTh ? 'จีบ / หมุน 2 นิ้ว:' : '2-finger pinch & twist:'}</strong>{' '}
                  {isTh ? 'ซูมเข้า / ออก และหมุนมุมกล้อง' : 'Zoom and rotate camera simultaneously'}
                </li>
                <li>
                  <strong>{isTh ? 'แตะพื้นที่:' : 'Tap territory:'}</strong>{' '}
                  {isTh
                    ? 'เปิดแถบข้อมูลกะทัดรัดด้านล่าง (25–30%)'
                    : 'Opens compact 25–30% bottom detail sheet'}
                </li>
              </ul>
            </div>

            <div className="tutorial-item">
              <div className="tutorial-item-head">
                <Keyboard size={16} className="accent-emerald-icon" />
                <strong>{isTh ? '3 โหมดฝึกท่องจำ' : '3 Study & Quiz Modes'}</strong>
              </div>
              <ul className="modal-list">
                <li>
                  <strong>{t.modeExplore}:</strong>{' '}
                  {isTh
                    ? 'กดดูข้อมูลพื้นที่และคำขวัญบนแผนที่โล่งสะอาดตา (ไม่นับติ๊กถูก)'
                    : 'Browse clean 3D boundaries and mottos without checkmarks'}
                </li>
                <li>
                  <strong>{t.modeLocate}:</strong>{' '}
                  {isTh
                    ? 'อ่านชื่อเป้าหมายแล้วคลิกลงบนแผนที่ 3 มิติให้ถูกต้อง'
                    : 'Find and tap the prompted territory directly on the 3D map'}
                </li>
                <li>
                  <strong>{t.modeRecall}:</strong>{' '}
                  {isTh
                    ? 'พิมพ์ชื่อจังหวัด รัฐ หรือเมืองหลวง (เช่น sacramento, california) รองรับไทย / อังกฤษ'
                    : 'Type names from memory (e.g. sacramento, california — supports TH & EN)'}
                </li>
              </ul>
            </div>

            <div className="tutorial-item">
              <div className="tutorial-item-head">
                <Globe size={16} className="accent-teal-icon" />
                <strong>
                  {isTh ? 'การสลับประเทศ · เมืองหลวงสหรัฐฯ · เสียงกด' : 'Countries, US Capitals & Sound'}
                </strong>
              </div>
              <ul className="modal-list">
                <li>
                  <Compass size={12} style={{ display: 'inline', verticalAlign: 'middle' }} />{' '}
                  <strong>{isTh ? 'ไทย ↔ ลาว ↔ เมียนมา:' : 'TH ↔ LA ↔ MM:'}</strong>{' '}
                  {isTh
                    ? 'คลิกประเทศเพื่อนบ้านหรือปุ่มบนแผนที่เพื่อข้ามไปมาระหว่าง ไทย ลาว และเมียนมาได้ทันที'
                    : 'Click neighboring countries or floating pills on the 3D map to hop across Thailand, Laos, and Myanmar'}
                </li>
                <li>
                  <MapPin size={12} style={{ display: 'inline', verticalAlign: 'middle' }} />{' '}
                  <strong>{isTh ? 'สหรัฐฯ & ญี่ปุ่น:' : 'USA & Japan:'}</strong>{' '}
                  {isTh
                    ? 'สลับจากแถบบนหรือหน้า Home โดยสหรัฐฯ เลือกเล่นได้ทั้ง 50 รัฐ และ เมืองหลวง 50 รัฐพร้อมหมุดคริสตัล 3 มิติ (ตั้งค่าเสียงใน Settings)'
                    : 'Switch in TopBar or Home; USA supports both 50 States and 50 State Capitals crystal beacons (toggle sound in Settings)'}
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn-forge-primary"
            onClick={() => setTutorialOpen(false)}
          >
            {t.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
