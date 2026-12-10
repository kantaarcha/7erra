import React from 'react';
import { History, Info, X } from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';
import logoImg from '../assets/logo.png';

interface ReleaseEntry {
  version: string;
  titleTh: string;
  titleEn: string;
  bulletsTh: string[];
  bulletsEn: string[];
}

const RELEASE_HISTORY: ReleaseEntry[] = [
  {
    version: 'Patch 0.4',
    titleTh: 'ผังทั่วประเทศทุกโหมด · สลับประเทศบนแมพ · แปลลาวครบ 148 เมือง',
    titleEn: 'Nationwide Districts / Subdistricts, On-Map Country Switch & 148 Thai-Translated Laos Districts',
    bulletsTh: [
      'นำปุ่มสลับประเทศบนแถบบนออก เปลี่ยนเป็นแสดงประเทศเพื่อนบ้านบนแผนที่ 3 มิติให้คลิก "ไปยังประเทศลาว / ประเทศไทย" ได้โดยตรง',
      'นำตัวกรองโซนชั้นใน / โซนรอบนอกออกทั้งหมด เพื่อให้เห็นโครงสร้างพื้นที่เป็นผืนเดียวกัน',
      'ปรับค่าเริ่มต้นของระดับ อำเภอ / เขต และ ตำบล / แขวง ให้แสดงผังทั้งหมดทั่วประเทศ (928 อำเภอ / เขต และ 7,436 ตำบล / แขวง) พร้อมระบบรวม Mesh ความเร็วสูง',
      'แปลชื่อเขต / เมืองในประเทศลาวครบทั้ง 148 แห่งเป็นภาษาไทยอย่างถูกต้อง',
      'แก้ dropdown หน้าแรกไม่ให้ชนขอบกล่อง เพิ่มพื้นหลังไอคอนเคลื่อนไหวที่หน้า Home และขยับระยะห่างระหว่างกล่อง 7erra กับกล่องสำรวจ',
    ],
    bulletsEn: [
      'Replaced the TopBar country switch with an interactive 3D neighbor country silhouette ("Go to Laos / Thailand →") right on the map',
      'Removed Inner Core / Outer Ring filters and visual splits across districts and utilities',
      'Updated Districts and Subdistricts default views to show the full nationwide layout (928 districts & 7,436 subdistricts) using merged 3D geometry layers',
      'Added accurate Thai transcriptions for all 148 districts across Laos',
      'Fixed Home dropdown container fit, added flowing cartographic icon motion behind Home, increased gap between TopBar and ControlPanel, and added full v0.0–0.4 changelog',
    ],
  },
  {
    version: 'Patch 0.3',
    titleTh: 'รีแบรนด์เป็น 7erra · คำขวัญ 77 จังหวัด · เพิ่มประเทศลาว · CMPrasanmit ทั้งระบบ',
    titleEn: '7erra Rebrand, 77 Provincial Mottos, Laos 18 Divisions, Exclusive CMPrasanmit & Camera Overhaul',
    bulletsTh: [
      'เปลี่ยนชื่อเว็บเป็น 7erra พร้อมใช้ CMPrasanmit (Regular / Bold / Italic / Bold Italic) ทั้งระบบและขยายขนาดฐาน',
      'ระบุโครงสร้างประเทศไทย "76 จังหวัด และ 1 การปกครองพิเศษ" แยกแท็บ 6 ภาค พร้อมคำขวัญประจำจังหวัดครบทุกแห่ง',
      'เพิ่มประเทศลาว (17 แขวง และ 1 นครหลวง, 148 เมือง) และนำแนวแม่น้ำออก',
      'เข้าหน้า Home ผ่านโลโก้ 7erra มุมบนซ้าย ค่าเริ่มต้นชื่อ "คุณภูมิศาสตร์" พร้อมลดการใช้กล่องซ้อนกัน (AI slop)',
      'ยกเลิกติ๊กถูกโหมดสำรวจ บันทึกเฉพาะโหมดคลิกหา / พิมพ์ตอบ, สลับลากปกติ = เลื่อน / คลิกขวาลาก = หมุน, และลดแท็บมือถือเหลือ 25–30%',
    ],
    bulletsEn: [
      'Rebranded to 7erra with enlarged CMPrasanmit font family exclusively and removed Google Sans & rivers',
      'Added 6 region filter tabs, explicit "76 Provinces & 1 Special Admin" label, and official mottos for all 77 units',
      'Added Laos (17 Provinces + 1 Prefecture, 148 Districts) across 3 regions',
      'Entered Home via top-left 7erra logo with default "คุณภูมิศาสตร์", removed Explore checkmarks, and flattened nested box styling',
      'Swapped drag controls (Left/1-finger = Pan, Right/2-finger = Rotate), gentle zoom, and 25–30% mobile detail sheet height',
    ],
  },
  {
    version: 'Patch 0.2',
    titleTh: 'ขยายครบ 77 จังหวัด 6 ภาค · หน้า Home & Username · Settings',
    titleEn: 'All 77 Provinces (6 Regions), Home Screen, Username, Settings & Central Districts',
    bulletsTh: [
      'ขยายข้อมูลครบประเทศไทยทั้ง 77 จังหวัด (แบ่งตาม 6 ภาค) 928 อำเภอ / เขต และ 7,436 ตำบล / แขวง',
      'เพิ่มหน้า Home, ช่องตั้งชื่อ Username, หน้า Settings (ปรับธีม Auto-Follow / ตรวจคำ) และขยับ 3D ให้อยู่กลางจอพ้นแถบซ้าย',
      'แสดงรายชื่อตำบล / แขวงเมื่อกดเลือกอำเภอ และแก้ไขขอบ dropdown ในแผงควบคุม',
    ],
    bulletsEn: [
      'Expanded dataset to all 77 provinces (6 regions), 928 districts, and 7,436 subdistricts',
      'Added Home welcome screen, customizable username, Settings modal, and optical desktop 3D camera centering',
      'Added inline subdistrict chips under selected districts and fixed control panel dropdown margins',
    ],
  },
  {
    version: 'Patch 0.1',
    titleTh: 'สมุทรปราการ · ปรับขนาดตัวอักษร A+ / A- · แยกพื้นที่ ?? / ??',
    titleEn: 'Samut Prakan, A+ / A- Text Scale, Split Combined Subdistricts & Separate Stats',
    bulletsTh: [
      'เพิ่มจังหวัดสมุทรปราการ (6 อำเภอ 50 ตำบล) และแยกแขวงที่เคยรวมเป็นรูปเดียวกัน (เช่น คลองเตย / สวนหลวง) ให้กดแยกได้',
      'เพิ่มปุ่มปรับขนาดตัวอักษร A+ / A-, ขยับช่องค้นหาลง, และแยกสถิติออกจากเปอร์เซ็นต์ 0% / 100%',
    ],
    bulletsEn: [
      'Added Samut Prakan (6 districts, 50 subdistricts) and split combined Bangkok khwaeng shapes cleanly',
      'Added A+ / A- text scaling, adjusted search input spacing, and separated quiz progress counters',
    ],
  },
  {
    version: 'Patch 0.0',
    titleTh: 'เปิดตัวต้นแบบแผนที่ 3 มิติ กรุงเทพมหานคร',
    titleEn: 'Initial Launch — Interactive 3D Bangkok Prototypes',
    bulletsTh: [
      'สร้างแผนที่ 3 มิติแบบกำหนดเองสำหรับกรุงเทพมหานคร 50 เขต 180 แขวง ด้วย Three.js / React Three Fiber',
      'รองรับ 3 โหมดหลัก (สำรวจ · คลิกหา · พิมพ์ตอบ) รองรับภาษาไทย / อังกฤษ, Dark / Light theme และฟอนต์ CMPrasanmit',
    ],
    bulletsEn: [
      'Custom procedural 3D map for Bangkok (50 districts, 180 subdistricts) built with React Three Fiber',
      'Three core study modes (Explore, Locate, Recall), TH/EN bilingual support, Dark/Light themes, and CMPrasanmit font',
    ],
  },
];

export const AboutModal: React.FC = () => {
  const { uiLang, aboutOpen, aboutTab, setAboutOpen, setAboutTab } =
    useTerraStore();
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
      <div className="modal-card modal-card-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-brand">
            <img src={logoImg} alt="7erra" className="modal-logo" />
            <div>
              <h2 id="about-modal-title">{t.aboutTitle}</h2>
              <span className="patch-tag-italic">
                v0.4 · {t.thAdminSummary} · {t.laAdminSummary}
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

        {/* Sub-navigation Tabs inside AboutModal */}
        <div className="about-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={aboutTab === 'overview'}
            className={`about-tab ${aboutTab === 'overview' ? 'active' : ''}`}
            onClick={() => setAboutTab('overview')}
          >
            <Info size={14} />
            <span>{t.aboutTabOverview}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={aboutTab === 'changelog'}
            className={`about-tab ${aboutTab === 'changelog' ? 'active' : ''}`}
            onClick={() => setAboutTab('changelog')}
          >
            <History size={14} />
            <span>{t.aboutTabChangelog}</span>
          </button>
        </div>

        <div className="modal-body">
          {aboutTab === 'overview' ? (
            <>
              <p className="modal-lead">{t.aboutDesc}</p>

              <h3>Patch 0.4</h3>
              <ul className="modal-list">
                {(uiLang === 'th'
                  ? RELEASE_HISTORY[0].bulletsTh
                  : RELEASE_HISTORY[0].bulletsEn
                ).map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>

              <h3>{t.aboutFontTitle}</h3>
              <p className="modal-note">
                <strong>TEPC CMPrasanmit</strong> (Regular, Bold, Italic, Bold Italic)
              </p>

              <h3>{t.aboutDataTitle}</h3>
              <p className="modal-note">
                Thailand: GeoThai / OCHA COD-AB &amp; RTSD / DOPA (CC BY 3.0 IGO / CC BY 4.0) · Laos: geoBoundaries ADM1 &amp; ADM2 (CC BY 4.0)
              </p>
            </>
          ) : (
            <div className="changelog-timeline">
              {RELEASE_HISTORY.map((entry) => (
                <article key={entry.version} className="changelog-entry">
                  <div className="changelog-entry-head">
                    <span className="patch-tag">{entry.version}</span>
                    <strong>
                      {uiLang === 'th' ? entry.titleTh : entry.titleEn}
                    </strong>
                  </div>
                  <ul className="modal-list">
                    {(uiLang === 'th' ? entry.bulletsTh : entry.bulletsEn).map(
                      (item, idx) => (
                        <li key={idx}>{item}</li>
                      ),
                    )}
                  </ul>
                </article>
              ))}
            </div>
          )}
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
