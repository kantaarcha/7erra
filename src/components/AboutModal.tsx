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
    version: 'Patch 1.1 — Africa Update',
    titleTh: 'ครบ 195 ประเทศ (193 + วาติกัน & ปาเลสไตน์) · เพิ่ม 8 ประเทศแอฟริกา + 4 ประเทศสุ่มทั่วโลก (รวม 36 ประเทศ)',
    titleEn: 'Complete 195 UN Nations (193 + Vatican & Palestine) · 8 African Countries + 4 Random Nations (36 Total)',
    bulletsTh: [
      'อัปเดตแผนที่โลกและลูกโลก 3 มิติเป็น 195 ประเทศสมบูรณ์ (193 สมาชิกสหประชาชาติ + 2 รัฐผู้สังเกตการณ์: นครรัฐวาติกัน และ ปาเลสไตน์) พร้อมเพิ่มจุดกดรัฐขนาดเล็ก (Microstate Target Pads) เพื่อให้กดวาติกัน โมนาโก ซานมารีโน มัลดีฟส์ และหมู่เกาะแปซิฟิก/แคริบเบียนได้สะดวก',
      'เพิ่มโซน "แอฟริกา (8)" พร้อมเขตการปกครอง เมืองเอก โหมดคลิกหา และพิมพ์ตอบ: อียิปต์ (27), แอฟริกาใต้ (9), ไนจีเรีย (37), แอลจีเรีย (48), เอธิโอเปีย (11), แทนซาเนีย (30), เซเนกัล (14) และ แซมเบีย (10)',
      'สุ่มเพิ่มอีก 4 ประเทศทั่วโลก: เกาหลีใต้ (17), ซาอุดีอาระเบีย (13), โปแลนด์ (16) และ ชิลี (16) รวมประเทศพร้อมฝึกเจาะลึกทั้งระบบเป็น 36 ประเทศ',
      'ยกระดับความสูงของนครรัฐและเขตแทรก (VAT, SMR, MCO, LSO, SWZ, PSX, GMB ฯลฯ) ไม่ให้ถูกประเทศรอบข้างทับบัง',
    ],
    bulletsEn: [
      'Upgraded the 3D Globe and World Atlas to the exact 195 UN sovereign nations (193 Member States + Vatican City & Palestine), adding 28 island/European microstates with clickable target pads across Globe & Flat views',
      'Added new Africa (8) zone tab with full bilingual Admin-1 maps, Locate, Recall & Capitals quizzes: Egypt (27), South Africa (9), Nigeria (37), Algeria (48), Ethiopia (11), Tanzania (30), Senegal (14) & Zambia (10)',
      'Added 4 new nations worldwide: South Korea (17), Saudi Arabia (13), Poland (16) & Chile (16) — bringing total deep-dive countries to 36',
      'Elevated enclaves & microstates cleanly above neighboring territories to guarantee visibility and effortless picking',
    ],
  },
  {
    version: 'Patch 1.0.5',
    titleTh: 'แก้แสงแผนที่ 3 มิติ · ลบการลดคุณภาพขอบที่ทำให้แผนที่แตก · แก้บั๊กสีแตก/เส้นทับซ้อน · โลโก้เว็บทางการ · จัดกึ่งกลางทุก Dropdown',
    titleEn: 'Balanced 3D Lighting, Full-Detail Borders, Anti-Moire/Z-Fighting Engine, Official Logo Favicon & Centered Dropdowns',
    bulletsTh: [
      'ปรับระบบแสงสว่างและทิศทางเงา (Hemisphere + 3-Point Directional Lighting) ให้ลูกโลกและแผ่นดินสว่างทั่วถึง ลดเงามืดจัดฝั่งตะวันตกและขั้วโลก',
      'ยกเลิกการลดรายละเอียดขอบชายแดนที่ทำให้รูปร่างแหว่งและเหลี่ยมเพี้ยน เพื่อให้เส้นชายแดนและเกาะคมชัดทุกระดับการซูม',
      'แก้ปัญหาสีแตก ลายเส้นตาราง (Moiré) และอาการเส้นทับซ้อน Z-fighting เมื่อซูมออก: เพิ่มความแม่นยำระยะ depth (near/far แบบไดนามิก), ยกชั้นไฮไลต์/อำเภอ/ตำบลเหนือฐาน และลดระดับประเทศข้างเคียง',
      'เปลี่ยนไอคอนเว็บ (Favicon & Apple Touch Icon) เป็นรูปโลโก้ 7erra ทางการตรงตามหน้าเว็บ',
      'จัดรูปแบบ Dropdown ทุกจุดในเว็บ (TopBar และหน้า Home) ให้อยู่กึ่งกลางกล่องอย่างสมดุล ไม่เลยขอบขวาทั้งบนเดสก์ท็อปและมือถือ',
    ],
    bulletsEn: [
      'Upgraded 3D Globe & flat map lighting with balanced Hemisphere + 3-Point Directional rig eliminating harsh shadow hemispheres',
      'Removed destructive vertex-dropping border simplification so coastlines, islands, and lakes stay crisp at every zoom distance',
      'Eliminated zoomed-out color tearing, Moiré striping, and Z-fighting overlaps via dynamic camera depth range, elevated highlight layers, and recessed neighbors',
      'Updated HTML favicon & Apple touch icon to embed the official 7erra PNG logo directly',
      'Centered all <select> dropdowns across Home & TopBar cleanly inside symmetric containers with internal chevrons',
    ],
  },
  {
    version: 'Patch 1.0',
    titleTh: 'ลูกโลก 3 มิติ · เพิ่ม 11 ประเทศ (ครบ 24) · โหมดเมืองหลวงโลก & ทุกประเทศ · ลดแล็คทั้งระบบ',
    titleEn: '3D Globe Atlas, 11 New Countries (24 Total), Worldwide & National Capitals, Zone UI & Anti-Lag Engine',
    bulletsTh: [
      'ปรับหน้า Home ใหม่ให้นิ่งสะอาดตา นำพื้นหลังหมุดลอยและแสงเบลอรอบออกทั้งหมด พร้อมแบ่งหมวดโซนชัดเจน',
      'เพิ่มมุมมอง "ลูกโลก 3 มิติ (3D Globe)" บนความละเอียด 50m คู่กับปุ่มสลับเป็น "แผนที่โลกแบน 3 มิติ" และแบ่งโซนทวีปครบ',
      'เพิ่ม 11 ประเทศใหม่รวมเป็น 24 ประเทศพร้อมฝึก: อาเซียน (กัมพูชา 24, เวียดนาม 63, มาเลเซีย 16, อินโดนีเซีย 33, ฟิลิปปินส์ 17), เอเชีย (ไต้หวัน 21, อินเดีย 36), ยุโรป (เยอรมนี 16, อิตาลี 20), และอเมริกา (เม็กซิโก 32, อาร์เจนตินา 24)',
      'เพิ่มโหมด "คลิกหา" และ "พิมพ์ตอบ" ในหมวดประเทศทั่วโลก (177 ประเทศ) รวมถึงโหมด "เมืองหลวง" ทั้ง 177 เมืองหลวงโลก และเมืองหลวงประจำเขตในทั้ง 24 ประเทศ',
      'ลดอาการแล็คอย่างมาก: โหลดข้อมูลประเทศแบบ On-Demand (Lazy Chunking), รวมเรนเดอร์พื้นที่เป็น Batch, ใช้ขอบชายแดน LOD (ลดขอบเมื่อซูมออก), และถอด backdrop-blur ที่กิน GPU',
    ],
    bulletsEn: [
      'Decluttered Home screen cleanly with Zone tabs & removed floating pins/blur orbs',
      'Launched true spherical 3D Globe view (50m boundaries) alongside instant Flat 3D Map toggle & Continent Zone filters',
      'Added 11 new countries (24 playable total): Cambodia (24), Vietnam (63), Malaysia (16), Indonesia (33), Philippines (17), Taiwan (21), India (36), Germany (16), Italy (20), Mexico (32), Argentina (24)',
      'Enabled Locate & Recall quizzes for all 177 World Nations plus dedicated Capitals quiz mode across the World (177 capitals) and every playable country (24 nations)',
      'Major anti-lag overhaul: lazy per-country dynamic imports, on-demand R3F rendering, batched merged meshes, zoom-out border LOD, and GPU-friendly surfaces',
    ],
  },
  {
    version: 'Patch 0.9',
    titleTh: 'เพิ่มอีก 6 ประเทศทั่วโลก (อังกฤษ ฝรั่งเศส สเปน รัสเซีย แคนาดา ออสเตรเลีย) · สีเขียวเดียวบนแผนที่โลก',
    titleEn: 'UK, France, Spain, Russia, Canada & Australia + Unified Green World Map Highlights',
    bulletsTh: [
      'เพิ่ม 6 ประเทศใหม่พร้อมข้อมูล TH/EN ครบทุกโหมด: สหราชอาณาจักร (12), ฝรั่งเศส (13), สเปน (19), รัสเซีย (83), แคนาดา (13) และออสเตรเลีย (8)',
      'ปรับประเทศที่พร้อมฝึกทั้งหมด 13 ประเทศบนแผนที่โลกเป็นสีเขียวมรกตโทนเดียวกัน เพื่อให้แยกออกจากประเทศ "เร็ว ๆ นี้" (164 ประเทศ) ได้ทันที',
      'ปรับเส้นขอบแนวอาร์กติกของรัสเซีย (ชูคอตคา) ให้เชื่อมต่อฝั่งยูเรเซียครบทั้ง 83 เขตสหพันธรัฐโดยไม่ล้ำข้ามทวีปอเมริกาเหนือ',
    ],
    bulletsEn: [
      'Added 6 new playable nations with bilingual TH/EN names & regions: UK (12), France (13), Spain (19), Russia (83), Canada (13), and Australia (8)',
      'Unified all 13 playable countries on the 3D World Map into a single emerald-green color so active nations stand out cleanly from 164 Coming Soon nations',
      'Unwrapped Chukotka across 180°E so all 83 Russian federal subjects render contiguously over Eurasia',
    ],
  },
  {
    version: 'Patch 0.8',
    titleTh: 'แผนที่โลก 3 มิติ · เพิ่มประเทศจีน (33) และบราซิล (27) · สถานะเร็ว ๆ นี้ทุกประเทศ',
    titleEn: 'Global 3D World Atlas, China (33), Brazil (27) & Worldwide "Coming Soon" Nations',
    bulletsTh: [
      'จัดวางเลย์เอาท์ใหม่เป็นแผนที่โลก 3 มิติเต็มรูปแบบ (World Equirectangular) ทุกประเทศตั้งอยู่บนพิกัดจริงรอบโลก รวมถึงอะแลสกาและฮาวายของสหรัฐฯ',
      'เพิ่มประเทศจีนครบ 33 เขตระดับมณฑล (22 มณฑล 4 มหานคร 5 เขตปกครองตนเอง และ 2 เขตบริหารพิเศษ) และประเทศบราซิลครบ 27 พื้นที่ (26 รัฐ + 1 เขตสหพันธ์)',
      'แสดงประเทศอื่นทั่วโลกอีก 170 ประเทศเป็นบล็อกแผนที่โลกแบบโต้ตอบได้ เมื่อชี้หรือคลิกจะแสดงชื่อไทย-อังกฤษพร้อมป้าย "เร็ว ๆ นี้ (Coming Soon)"',
    ],
    bulletsEn: [
      'Unified all countries onto a true Global 3D World Map layout with real geographic positions (including Alaska & Hawaii)',
      'Added China (33 provincial-level divisions across 6 regions) and Brazil (26 states + Distrito Federal across 5 regions)',
      'Added all 170 remaining worldwide nations as interactive map silhouettes showing bilingual "Coming Soon" status on hover or click',
    ],
  },
  {
    version: 'Patch 0.7',
    titleTh: 'เพิ่มประเทศเมียนมา (14 รัฐ / เขตภาคติดพรมแดนไทย) · หมุดคริสตัล 3 มิติธีม 7erra',
    titleEn: 'Bordering Myanmar (14 Divisions) & Redesigned 7erra Hex-Crystal 3D Beacons',
    bulletsTh: [
      'เพิ่มประเทศเมียนมาเบื้องต้น (7 รัฐ และ 7 เขตภาค ครบ 14 พื้นที่) เชื่อมต่อแนวพรมแดนไทยฝั่งตะวันตก กดสลับข้ามประเทศบนแผนที่ 3 มิติได้ทันที',
      'ออกแบบตัวปักหมุด 3 มิติใหม่เป็นหมุดคริสตัลทรงเรขาคณิตล้อมวงแหวนหกเหลี่ยมพร้อมฐานเป้าหมาย ล้อกับโทนสีส้ม Forge Orange และ Teal ของเว็บ 7erra',
    ],
    bulletsEn: [
      'Added basic Myanmar coverage (7 States & 7 Regions, 14 divisions) positioned flush along western Thailand for seamless on-map border switching',
      'Redesigned 3D city pins as rotating faceted octahedron crystal beacons with hexagonal halos and ground target collars matching 7erra’s Forge Orange + Teal identity',
    ],
  },
  {
    version: 'Patch 0.6',
    titleTh: 'เสียงกดในเว็บ · ล้างจุดเมืองทั่วไป · โหมดทายเมืองหลวงสหรัฐฯ 50 รัฐ',
    titleEn: 'Tactile Click Sounds, Clean Pinless General Maps & US 50 State Capitals Quiz Mode',
    bulletsTh: [
      'เพิ่มเสียงกดปุ่ม แผนที่ 3 มิติ และเสียงแจ้งผลตอนทายถูก-ผิดด้วย Web Audio API (เปิด-ปิดได้ใน Settings)',
      'นำหมุดจุดเมืองและป้ายเมืองออกจากแผนที่ ไทย ลาว ญี่ปุ่น และโหมด 50 รัฐสหรัฐฯ เพื่อให้แผนที่สะอาดไม่รกตา',
      'เพิ่มโหมด "เมืองหลวง 50 รัฐ" (State Capitals) ในสหรัฐอเมริกา โดยแสดงหมุดทองเฉพาะโหมดนี้ พร้อมเล่นทั้งคลิกหาและพิมพ์ตอบ เช่น sacramento, california หรือ แซคราเมนโต',
    ],
    bulletsEn: [
      'Added tactile Web Audio API click, selection, success, and error sound effects (toggleable in Settings)',
      'Removed city pin clutter across Thailand, Laos, Japan, and general US 50 States views',
      'Added dedicated US 50 State Capitals mode showing gold pins strictly while practicing capitals (supporting inputs like "sacramento, california" and Thai names)',
    ],
  },
  {
    version: 'Patch 0.5',
    titleTh: 'สหรัฐอเมริกา 50 รัฐ · ญี่ปุ่น 47 จังหวัด · จุดเมืองสำคัญ · Tutorial',
    titleEn: 'USA 50 States, Japan 47 Prefectures, Major City Pins & Settings Tutorial',
    bulletsTh: [
      'เพิ่มประเทศสหรัฐอเมริกา (50 รัฐ แยก 4 ภาค) และประเทศญี่ปุ่น (47 จังหวัด แยก 8 ภูมิภาค) รองรับชื่อและคำบรรยายภาษาไทยครบถ้วน',
      'เพิ่มจุดเมืองสำคัญ / เมืองเอกบนแผนที่ 3 มิติครบทั้ง 4 ประเทศ (ไทย / ลาว / สหรัฐฯ / ญี่ปุ่น) พร้อมปุ่มเปิด-ปิดได้ในตั้งค่า (Settings)',
      'ย้ายปุ่ม "ไปยังลาว →" เข้าไปตั้งในอาณาเขตประเทศลาวโดยตรงเพื่อไม่ให้บังจังหวัดในภาคอีสาน',
      'เพิ่มหน้าต่าง Tutorial สอนวิธีใช้งานแผนที่ 3 มิติใน Settings และนำข้อความแนะนำการลากด้านล่างแท็บซ้ายออก',
    ],
    bulletsEn: [
      'Added United States (50 States across 4 regions) and Japan (47 Prefectures across 8 regions) with bilingual TH/EN names and highlights',
      'Added interactive 3D Major City dot pins across all 4 countries (Thailand / Laos / USA / Japan), toggleable in Settings',
      'Moved the floating "Go to Laos →" pill squarely inside Laos territory so it never overlaps Isan provinces',
      'Added interactive Tutorial modal accessible from Settings and removed the bottom drag-hint footer from the left sidebar',
    ],
  },
  {
    version: 'Patch 0.4',
    titleTh: 'ผังทั่วประเทศทุกโหมด · สลับประเทศบนแมพ · แปลลาวครบ 148 เมือง',
    titleEn: 'Nationwide Districts / Subdistricts, On-Map Country Switch & 148 Thai-Translated Laos Districts',
    bulletsTh: [
      'นำปุ่มสลับประเทศบนแถบบนออก เปลี่ยนเป็นแสดงประเทศเพื่อนบ้านบนแผนที่ 3 มิติให้คลิก "ไปยังประเทศลาว / ประเทศไทย" ได้โดยตรง',
      'นำตัวกรองโซนชั้นใน / โซนรอบนอกออกทั้งหมด เพื่อให้เห็นโครงสร้างพื้นที่เป็นผืนเดียวกัน',
      'ปรับค่าเริ่มต้นของระดับ อำเภอ / เขต และ ตำบล / แขวง ให้แสดงผังทั้งหมดทั่วประเทศ (928 อำเภอ / เขต และ 7,436 ตำบล / แขวง)',
      'แปลชื่อเขต / เมืองในประเทศลาวครบทั้ง 148 แห่งเป็นภาษาไทยอย่างถูกต้อง และบันทึกประวัติอัปเดตตั้งแต่ 0.0',
    ],
    bulletsEn: [
      'Replaced the TopBar TH/LA toggle with interactive 3D neighbor silhouette directly on the map',
      'Removed Inner Core / Outer Ring filters and visual splits across districts and utilities',
      'Set Districts and Subdistricts default views to full nationwide layouts (928 districts & 7,436 subdistricts)',
      'Added accurate Thai transcriptions for all 148 Laos districts and full v0.0–0.4 changelog',
    ],
  },
  {
    version: 'Patch 0.3',
    titleTh: 'รีแบรนด์เป็น 7erra · คำขวัญ 77 จังหวัด · เพิ่มประเทศลาว · CMPrasanmit ทั้งระบบ',
    titleEn: '7erra Rebrand, 77 Provincial Mottos, Laos 18 Divisions, Exclusive CMPrasanmit & Camera Overhaul',
    bulletsTh: [
      'เปลี่ยนชื่อเว็บเป็น 7erra พร้อมใช้ CMPrasanmit ทั้งระบบ, ขยายขนาดฐาน, และนำแม่น้ำออก',
      'ระบุโครงสร้าง "76 จังหวัด และ 1 การปกครองพิเศษ" แยกแท็บ 6 ภาค พร้อมคำขวัญประจำจังหวัดครบทุกแห่ง และเพิ่มประเทศลาว',
      'ยกเลิกติ๊กถูกโหมดสำรวจ, สลับลากปกติ = เลื่อน / คลิกขวาลาก = หมุน, และลดแท็บมือถือเหลือ 25–30%',
    ],
    bulletsEn: [
      'Rebranded to 7erra with enlarged CMPrasanmit exclusively, removed Google Sans and rivers',
      'Added 6 region tabs, explicit 76+1 label, official mottos, and Laos 18 divisions',
      'Removed Explore checkmarks, swapped camera controls (pan vs rotate), and capped mobile sheet at 25–30%',
    ],
  },
  {
    version: 'Patch 0.2',
    titleTh: 'ขยายครบ 77 จังหวัด 6 ภาค · หน้า Home & Username · Settings',
    titleEn: 'All 77 Provinces (6 Regions), Home Screen, Username, Settings & Central Districts',
    bulletsTh: [
      'ขยายข้อมูลครบประเทศไทยทั้ง 77 จังหวัด 928 อำเภอ / เขต และ 7,436 ตำบล / แขวง',
      'เพิ่มหน้า Home, ช่องตั้งชื่อ Username, หน้า Settings และขยับ 3D ให้อยู่กลางจอพ้นแถบซ้าย',
    ],
    bulletsEn: [
      'Expanded dataset to all 77 provinces, 928 districts, and 7,436 subdistricts',
      'Added Home welcome screen, customizable username, Settings modal, and optical 3D centering',
    ],
  },
  {
    version: 'Patch 0.1',
    titleTh: 'สมุทรปราการ · ปรับขนาดตัวอักษร A+ / A- · แยกพื้นที่ ?? / ??',
    titleEn: 'Samut Prakan, A+ / A- Text Scale, Split Combined Subdistricts & Separate Stats',
    bulletsTh: [
      'เพิ่มจังหวัดสมุทรปราการ และแยกแขวงที่เคยรวมเป็นรูปเดียวกันให้กดแยกได้ พร้อมปุ่ม A+ / A-',
    ],
    bulletsEn: [
      'Added Samut Prakan, split combined Bangkok subdistrict geometries, and added A+ / A- scaling',
    ],
  },
  {
    version: 'Patch 0.0',
    titleTh: 'เปิดตัวต้นแบบแผนที่ 3 มิติ กรุงเทพมหานคร',
    titleEn: 'Initial Launch — Interactive 3D Bangkok Prototype',
    bulletsTh: [
      'สร้างแผนที่ 3 มิติแบบกำหนดเองสำหรับกรุงเทพมหานคร 50 เขต 180 แขวง พร้อมโหมด สำรวจ · คลิกหา · พิมพ์ตอบ',
    ],
    bulletsEn: [
      'Custom 3D map of Bangkok (50 districts, 180 subdistricts) with Explore, Locate, and Recall modes',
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
                v1.1 · Africa Update · 195 UN Nations (193+2) &amp; 36 Playable Countries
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

              <h3>Patch 1.0</h3>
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
                Thailand: GeoThai / OCHA COD-AB · Laos &amp; Philippines: geoBoundaries / PSA · UK: ONS · France &amp; Spain: IGN · USA: PublicaMundi · Japan: dataofjapan/land · Italy: Openpolis · World (50m), ASEAN, Asia, Europe, Americas &amp; Oceania: Natural Earth 10m / 50m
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
