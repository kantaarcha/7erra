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
                  {isTh ? 'ลูกโลก 3D vs แผนที่แบน (Mouse)' : '3D Globe vs Flat Map Controls'}
                </strong>
              </div>
              <ul className="modal-list">
                <li>
                  <strong>{isTh ? 'บนลูกโลก 3D:' : 'In 3D Globe view:'}</strong>{' '}
                  {isTh
                    ? 'ลากคลิกซ้ายเพื่อหมุนลูกโลกอิสระ (Spin) และสโครลเมาส์เพื่อซูม'
                    : 'Left-drag to freely spin the Earth globe and scroll to zoom'}
                </li>
                <li>
                  <strong>{isTh ? 'บนแผนที่แบน:' : 'In Flat Map / Country view:'}</strong>{' '}
                  {isTh
                    ? 'ลากคลิกซ้าย = เลื่อน (Pan) · ลากคลิกขวา = หมุนมุมเอียง 3 มิติ'
                    : 'Left-drag = Pan · Right-drag = Orbit 3D tilt angle'}
                </li>
                <li>
                  <strong>{isTh ? 'เส้นขอบอัจฉริยะ (LOD):' : 'Border LOD:'}</strong>{' '}
                  {isTh
                    ? 'ซูมออกจะลดรายละเอียดเส้นขอบลงอัตโนมัติเพื่อให้ลื่นไหลไม่แล็ค'
                    : 'Borders simplify automatically when zoomed out to prevent lag'}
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
                  {isTh ? 'หมุนลูกโลก 3D หรือเลื่อนแผนที่ประเทศ' : 'Spin 3D Globe or pan flat maps'}
                </li>
                <li>
                  <strong>{isTh ? 'จีบ 2 นิ้ว:' : '2-finger pinch:'}</strong>{' '}
                  {isTh ? 'ซูมเข้า / ซูมออกอย่างนุ่มนวล' : 'Smoothly zoom in and out'}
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
                <strong>{isTh ? '3 โหมดฝึก & โหมดเมืองหลวง' : 'Quiz Modes & Capitals Everywhere'}</strong>
              </div>
              <ul className="modal-list">
                <li>
                  <strong>{t.modeExplore}:</strong>{' '}
                  {isTh
                    ? 'สำรวจพื้นที่ คำขวัญ และเมืองหลวงโดยไม่นับติ๊กถูก'
                    : 'Browse regions, mottos, and capitals without adding checkmarks'}
                </li>
                <li>
                  <strong>{t.modeLocate} / {t.modeRecall}:</strong>{' '}
                  {isTh
                    ? 'ใช้ได้ทั้งบนแผนที่โลก 195 ประเทศ (193+2) และในทุกประเทศ (รองรับทั้งไทย / อังกฤษ)'
                    : 'Active across all 195 World Nations (193+2) and inside all 36 countries (TH & EN)'}
                </li>
                <li>
                  <MapPin size={12} style={{ display: 'inline', verticalAlign: 'middle' }} />{' '}
                  <strong>{isTh ? 'โหมดเมืองหลวง:' : 'Capitals mode:'}</strong>{' '}
                  {isTh
                    ? 'สลับแท็บด้านบนเป็น "เมืองหลวงโลก (195)" หรือ "เมืองหลวง" ในแต่ละประเทศเพื่อฝึกทายและพิมพ์'
                    : 'Switch the TopBar pill to "World Capitals (195)" or any country’s Capitals scope'}
                </li>
              </ul>
            </div>

            <div className="tutorial-item">
              <div className="tutorial-item-head">
                <Globe size={16} className="accent-teal-icon" />
                <strong>
                  {isTh ? 'โซนโลก · 36 ประเทศพร้อมฝึก · 195 ประเทศทั่วโลก' : 'Zones, 36 Playable & 195 UN Nations'}
                </strong>
              </div>
              <ul className="modal-list">
                <li>
                  <Compass size={12} style={{ display: 'inline', verticalAlign: 'middle' }} />{' '}
                  <strong>{isTh ? 'กรองตามโซนทวีป:' : 'Continent Zone Filters:'}</strong>{' '}
                  {isTh
                    ? 'เลือกโซน เอเชีย ยุโรป อเมริกา แอฟริกา โอเชียเนีย เพื่อโฟกัสฝึกเป็นกลุ่มได้ทันที'
                    : 'Filter World Locate & Recall by Asia, Europe, Americas, Africa, or Oceania'}
                </li>
                <li>
                  <strong>{isTh ? '36 พร้อมฝึก + 160 UN เร็ว ๆ นี้:' : '36 Playable + 160 Coming Soon:'}</strong>{' '}
                  {isTh
                    ? 'ประเทศสีเขียวคลิกเจาะลึกได้ทันที ส่วนประเทศสีเทาฝึกจำชื่อและเมืองหลวงบนแผนที่โลก 195 ประเทศได้เลย'
                    : 'Green countries drill deep inside; gray nations can still be quizzed by name & capital across all 195 UN states'}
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
