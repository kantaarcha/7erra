import type { Language } from '../types/geo';

export interface TranslationDict {
  brandName: string;
  brandTagline: string;
  patchLabel: string;
  regionTitle: string;
  regionSubtitle: string;
  scopeDistricts: string;
  scopeSubdistricts: string;
  modeExplore: string;
  modeLocate: string;
  modeRecall: string;
  filterAll: string;
  filterInner: string;
  filterOuter: string;
  uiLangLabel: string;
  quizLangLabel: string;
  quizLangBoth: string;
  overviewBtn: string;
  innerZoomBtn: string;
  tilt2d: string;
  tilt3d: string;
  labelsOn: string;
  labelsOff: string;
  riverOn: string;
  heatmapOn: string;
  backToAllDistricts: string;
  zoomIntoSubdistricts: string;
  explorePromptTitle: string;
  explorePromptHint: string;
  searchPlaceholder: string;
  locatePrompt: string;
  locateSubPrompt: string;
  locateHintPrefix: string;
  locateSkipped: string;
  locateCompleted: string;
  locateRestart: string;
  skipBtn: string;
  hintBtn: string;
  recallPlaceholderDistrict: string;
  recallPlaceholderSubdistrict: string;
  recallSubmit: string;
  recallFoundCount: string;
  recallRevealAll: string;
  recallReset: string;
  recallCompleted: string;
  recallAlreadyFound: string;
  recallNotMatched: string;
  statsMastery: string;
  statsStreak: string;
  statsAccuracy: string;
  statsScore: string;
  areaSqKm: string;
  postalCode: string;
  subdistrictsCountLabel: string;
  sharedZoneBadge: string;
  sharedZoneExplain: string;
  practiceThisDistrict: string;
  allBangkokSubdistricts: string;
  mobileExpand: string;
  mobileCollapse: string;
  controlsTip: string;
  aboutTitle: string;
  aboutDesc: string;
  aboutFeaturesTitle: string;
  aboutDataTitle: string;
  aboutFontTitle: string;
  aboutRoadmapTitle: string;
  closeBtn: string;
  loadingMap: string;
}

export const translations: Record<Language, TranslationDict> = {
  th: {
    brandName: 'Terraforge',
    brandTagline: 'สตูดิโอแผนที่ 3 มิติเพื่อการท่องจำ',
    patchLabel: 'Patch 0.0',
    regionTitle: 'กรุงเทพมหานคร',
    regionSubtitle: '50 เขต · 180 แขวง',
    scopeDistricts: '50 เขต',
    scopeSubdistricts: '180 แขวง',
    modeExplore: 'สำรวจ',
    modeLocate: 'คลิกหา',
    modeRecall: 'พิมพ์ตอบ',
    filterAll: 'ทั้งหมด',
    filterInner: 'เขตชั้นใน',
    filterOuter: 'เขตรอบนอก',
    uiLangLabel: 'ภาษาเว็บ',
    quizLangLabel: 'ภาษาคำตอบ',
    quizLangBoth: 'ไทย/ENG',
    overviewBtn: 'ภาพรวม กทม.',
    innerZoomBtn: 'ซูมเขตชั้นใน',
    tilt2d: 'มุมบน 2D',
    tilt3d: 'มุมเอียง 3D',
    labelsOn: 'ป้ายชื่อ',
    labelsOff: 'ซ่อนชื่อ',
    riverOn: 'เจ้าพระยา',
    heatmapOn: 'แผนที่ความจำ',
    backToAllDistricts: 'กลับสู่ 50 เขต',
    zoomIntoSubdistricts: 'เจาะดูแขวงในเขตนี้',
    explorePromptTitle: 'เลือกพื้นที่บนแผนที่ 3 มิติ',
    explorePromptHint: 'แตะหรือคลิกเขตใดก็ได้เพื่อดูชื่อ ไทย-อังกฤษ รหัสไปรษณีย์ และเจาะลึกระดับแขวง',
    searchPlaceholder: 'ค้นหาชื่อเขต หรือแขวง...',
    locatePrompt: 'คลิกหาพื้นที่:',
    locateSubPrompt: 'เล็งและแตะลงบนแท่ง 3 มิติของพื้นที่เป้าหมาย',
    locateHintPrefix: 'คำใบ้โซน:',
    locateSkipped: 'ข้ามข้อนี้แล้ว',
    locateCompleted: 'ยอดเยี่ยม! คุณหาครบทุกพื้นที่ในชุดนี้แล้ว',
    locateRestart: 'เล่นรอบใหม่',
    skipBtn: 'ข้าม',
    hintBtn: 'ใบ้โซน',
    recallPlaceholderDistrict: 'พิมพ์ชื่อเขต เช่น พระนคร, Chatuchak...',
    recallPlaceholderSubdistrict: 'พิมพ์ชื่อแขวง เช่น สีลม, Silom...',
    recallSubmit: 'ส่ง',
    recallFoundCount: 'จำได้แล้ว',
    recallRevealAll: 'เฉลยที่เหลือ',
    recallReset: 'เริ่มใหม่',
    recallCompleted: 'ครบสมบูรณ์! คุณจำได้ทั้งหมดในชุดนี้แล้ว',
    recallAlreadyFound: 'พื้นที่นี้ถูกปลดล็อกไปแล้ว',
    recallNotMatched: 'ไม่พบชื่อนี้ในชุดที่กำลังฝึก ลองสะกดอีกแบบ',
    statsMastery: 'ความจำสะสม',
    statsStreak: 'ต่อเนื่อง',
    statsAccuracy: 'ความแม่นยำ',
    statsScore: 'ความคืบหน้า',
    areaSqKm: 'ตร.กม.',
    postalCode: 'รหัสไปรษณีย์',
    subdistrictsCountLabel: 'จำนวนแขวง',
    sharedZoneBadge: 'เขตแบ่งย่อยร่วมกัน',
    sharedZoneExplain: 'พื้นที่นี้ครอบคลุมหลายแขวงที่กรมการปกครองแยกออกใหม่จากขอบเขตเดิม (พิมพ์ชื่อแขวงใดก็ได้ในกลุ่มนี้)',
    practiceThisDistrict: 'ฝึกจำแขวงของเขตนี้',
    allBangkokSubdistricts: 'ทุกแขวงใน กทม. (180)',
    mobileExpand: 'เปิดแผงควบคุม',
    mobileCollapse: 'ย่อแผง',
    controlsTip: 'ลากเพื่อหมุน · 2 นิ้วหรือสโครลเพื่อซูม · ลากคลิกขวาเพื่อเลื่อน',
    aboutTitle: 'เกี่ยวกับ Terraforge — Patch 0.0',
    aboutDesc: 'เว็บแอปสำหรับฝึกท่องจำเขตการปกครองด้วยแผนที่ 3 มิติที่สร้างขึ้นเองทั้งหมด (ไม่มี Basemap จริงมารบกวนสายตา) เริ่มต้นที่กรุงเทพมหานคร 50 เขต และ 180 แขวง',
    aboutFeaturesTitle: 'สิ่งที่พัฒนาใน Patch 0.0',
    aboutDataTitle: 'แหล่งข้อมูลขอบเขตพื้นที่',
    aboutFontTitle: 'แบบอักษร (Typography)',
    aboutRoadmapTitle: 'แผนต่อยอดในอนาคต',
    closeBtn: 'ปิดหน้าต่าง',
    loadingMap: 'กำลังประกอบโมเดลแผนที่ 3 มิติ...',
  },
  en: {
    brandName: 'Terraforge',
    brandTagline: '3D Cartographic Memory Studio',
    patchLabel: 'Patch 0.0',
    regionTitle: 'Bangkok',
    regionSubtitle: '50 Districts · 180 Subdistricts',
    scopeDistricts: '50 Districts',
    scopeSubdistricts: '180 Subdistricts',
    modeExplore: 'Explore',
    modeLocate: 'Locate',
    modeRecall: 'Recall',
    filterAll: 'All',
    filterInner: 'Inner Core',
    filterOuter: 'Outer Ring',
    uiLangLabel: 'UI Lang',
    quizLangLabel: 'Quiz Lang',
    quizLangBoth: 'TH/EN',
    overviewBtn: 'Bangkok Overview',
    innerZoomBtn: 'Inner Core Zoom',
    tilt2d: 'Top-Down',
    tilt3d: '3D Tilt',
    labelsOn: 'Labels',
    labelsOff: 'No Labels',
    riverOn: 'Chao Phraya',
    heatmapOn: 'Mastery Map',
    backToAllDistricts: 'Back to 50 Districts',
    zoomIntoSubdistricts: 'Inspect Subdistricts',
    explorePromptTitle: 'Select a 3D Block on the Map',
    explorePromptHint: 'Tap or click any block to inspect its Thai/English names, postal code, and drill down into its subdistricts.',
    searchPlaceholder: 'Search district or subdistrict...',
    locatePrompt: 'Locate on map:',
    locateSubPrompt: 'Tap the matching 3D polygon block',
    locateHintPrefix: 'Zone hint:',
    locateSkipped: 'Skipped',
    locateCompleted: 'Well done! You located every area in this set.',
    locateRestart: 'Play Again',
    skipBtn: 'Skip',
    hintBtn: 'Hint',
    recallPlaceholderDistrict: 'Type district e.g. Silom, พระนคร...',
    recallPlaceholderSubdistrict: 'Type subdistrict e.g. สีลม, Ari...',
    recallSubmit: 'Check',
    recallFoundCount: 'Recalled',
    recallRevealAll: 'Reveal Missed',
    recallReset: 'Reset',
    recallCompleted: 'Complete! Every territory in this set is forged.',
    recallAlreadyFound: 'Already unlocked in this session',
    recallNotMatched: 'No match in current set — try Thai or English spelling',
    statsMastery: 'Mastery',
    statsStreak: 'Streak',
    statsAccuracy: 'Accuracy',
    statsScore: 'Progress',
    areaSqKm: 'km²',
    postalCode: 'Postal Code',
    subdistrictsCountLabel: 'Subdistricts',
    sharedZoneBadge: 'Multi-khwaeng zone',
    sharedZoneExplain: 'Shared historical boundary covering multiple newly subdivided subdistricts (any of these names matches this zone).',
    practiceThisDistrict: 'Practice Subdistricts Here',
    allBangkokSubdistricts: 'All Bangkok Subdistricts (180)',
    mobileExpand: 'Controls & List',
    mobileCollapse: 'Minimize',
    controlsTip: 'Drag to orbit · Scroll / pinch to zoom · Right-drag to pan',
    aboutTitle: 'About Terraforge — Patch 0.0',
    aboutDesc: 'A custom-rendered 3D interactive map studio designed for memorizing administrative divisions without distracting basemaps, starting with Bangkok’s 50 Khet and 180 Khwaeng.',
    aboutFeaturesTitle: 'Included in Patch 0.0',
    aboutDataTitle: 'Boundary Data Attribution',
    aboutFontTitle: 'Typography',
    aboutRoadmapTitle: 'Upcoming Roadmap',
    closeBtn: 'Close',
    loadingMap: 'Forging 3D Bangkok map geometry...',
  },
};
