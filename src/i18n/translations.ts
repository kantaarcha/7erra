import type { Language } from '../types/geo';

export interface TranslationDict {
  brandName: string;
  brandTagline: string;
  patchLabel: string;
  homeTitle: string;
  homeSubtitle: string;
  usernameLabel: string;
  usernamePlaceholder: string;
  welcomePrefix: string;
  enterStudioBtn: string;
  countryThailand: string;
  countryLaos: string;
  thAdminSummary: string;
  laAdminSummary: string;
  launchThailandTitle: string;
  launchThailandDesc: string;
  launchCentralTitle: string;
  launchCentralDesc: string;
  launchLaosTitle: string;
  launchLaosDesc: string;
  launchProvinceTitle: string;
  launchProvinceDesc: string;
  thailandTitle: string;
  laosTitle: string;
  centralTitle: string;
  scopeProvinces: string;
  scopeDistricts: string;
  scopeSubdistricts: string;
  regionAll: string;
  regionAllLaos: string;
  regionCentral: string;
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
  heatmapOn: string;
  backToCountry: string;
  backToProvince: string;
  zoomIntoProvince: string;
  zoomIntoSubdistricts: string;
  practiceThisProvince: string;
  practiceThisDistrict: string;
  subdistrictListHeader: string;
  districtListHeader: string;
  mottoLabel: string;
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
  recallPlaceholderProvince: string;
  recallPlaceholderDistrict: string;
  recallPlaceholderSubdistrict: string;
  recallSubmit: string;
  recallFoundCount: string;
  recallRevealAll: string;
  recallReset: string;
  recallCompleted: string;
  recallAlreadyFound: string;
  recallNotMatched: string;
  progressTitle: string;
  progressBtnLabel: string;
  progressNoteQuizOnly: string;
  progressLocateLabel: string;
  progressRecallLabel: string;
  progressResetAll: string;
  areaSqKm: string;
  postalCode: string;
  districtsCountLabel: string;
  subdistrictsCountLabel: string;
  allCentralDistrictsLabel: string;
  allSubdistrictsLabel: string;
  allLaosDistrictsLabel: string;
  mobileExpand: string;
  mobileCollapse: string;
  controlsTip: string;
  textSmaller: string;
  textLarger: string;
  settingsTitle: string;
  settingFontInfoLabel: string;
  settingFontInfoDesc: string;
  settingAutoFollowLabel: string;
  settingAutoFollowDesc: string;
  settingStrictLabel: string;
  settingStrictDesc: string;
  settingThemeLabel: string;
  aboutTitle: string;
  aboutDesc: string;
  aboutFeaturesTitle: string;
  aboutDataTitle: string;
  aboutFontTitle: string;
  closeBtn: string;
}

export const translations: Record<Language, TranslationDict> = {
  th: {
    brandName: '7erra',
    brandTagline: 'สตูดิโอแผนที่ 3 มิติเพื่อการท่องจำ',
    patchLabel: 'Patch 0.3',
    homeTitle: 'หน้าหลัก',
    homeSubtitle: 'ฝึกท่องจำภูมิศาสตร์ประเทศไทย (76 จังหวัด และ 1 การปกครองพิเศษ) และประเทศลาว (18 แขวง / นครหลวง) บนแผนที่ 3 มิติ',
    usernameLabel: 'ชื่อผู้เล่น (Username)',
    usernamePlaceholder: 'ตั้งชื่อของคุณ เช่น คุณภูมิศาสตร์...',
    welcomePrefix: 'สวัสดี,',
    enterStudioBtn: 'เข้าสู่แผนที่ 3 มิติ',
    countryThailand: 'ประเทศไทย',
    countryLaos: 'ประเทศลาว',
    thAdminSummary: '76 จังหวัด และ 1 การปกครองพิเศษ',
    laAdminSummary: '17 แขวง และ 1 นครหลวง',
    launchThailandTitle: 'ประเทศไทย · 6 ภาค',
    launchThailandDesc: '76 จังหวัด และ 1 การปกครองพิเศษ พร้อมคำขวัญประจำจังหวัด 928 อำเภอ / เขต และ 7,436 ตำบล / แขวง',
    launchCentralTitle: 'ภาคกลาง · 22 จังหวัด',
    launchCentralDesc: 'อ้างอิงตามการแบ่ง 6 ภาค พร้อมฝึกจำทั้งรายจังหวัดและรายอำเภอ / เขต ครบ 232 แห่ง',
    launchLaosTitle: 'ประเทศลาว · 18 แขวง',
    launchLaosDesc: '17 แขวง และ 1 นครหลวงเวียงจันทน์ แยกตาม 3 ภาค (เหนือ / กลาง / ใต้) พร้อม 148 เมือง',
    launchProvinceTitle: 'เจาะลึกรายจังหวัด / แขวง',
    launchProvinceDesc: 'คลิกเลือกจังหวัดหรือแขวงบนแผนที่ เพื่อดูรายชื่อเมือง อำเภอ / เขต และตำบล / แขวงข้างใน',
    thailandTitle: 'ประเทศไทย',
    laosTitle: 'ประเทศลาว',
    centralTitle: 'ภาคกลาง (6 ภาค)',
    scopeProvinces: 'จังหวัด / แขวง',
    scopeDistricts: 'อำเภอ / เขต',
    scopeSubdistricts: 'ตำบล / แขวง',
    regionAll: 'ทั้งหมด 6 ภาค',
    regionAllLaos: 'ทั้งหมด 3 ภาค',
    regionCentral: 'ภาคกลาง (22)',
    modeExplore: 'สำรวจ',
    modeLocate: 'คลิกหา',
    modeRecall: 'พิมพ์ตอบ',
    filterAll: 'ทั้งหมด',
    filterInner: 'โซนชั้นใน',
    filterOuter: 'โซนรอบนอก',
    uiLangLabel: 'ภาษาเว็บ',
    quizLangLabel: 'ภาษาคำตอบ',
    quizLangBoth: 'ไทย / ENG',
    overviewBtn: 'ภาพรวม',
    innerZoomBtn: 'ซูมโซนชั้นใน',
    tilt2d: 'มุมบน 2D',
    tilt3d: 'มุมเอียง 3D',
    labelsOn: 'ป้ายชื่อ',
    labelsOff: 'ซ่อนชื่อ',
    heatmapOn: 'แผนที่ความจำ',
    backToCountry: 'กลับสู่ระดับประเทศ',
    backToProvince: 'กลับสู่ระดับอำเภอ / เขต',
    zoomIntoProvince: 'เจาะดูอำเภอ / เขตในจังหวัดนี้',
    zoomIntoSubdistricts: 'เจาะดูตำบล / แขวงข้างใน',
    practiceThisProvince: 'ฝึกจำรายอำเภอ / เขตของจังหวัดนี้',
    practiceThisDistrict: 'ฝึกจำตำบล / แขวงในเขตนี้',
    subdistrictListHeader: 'รายชื่อตำบล / แขวงภายในพื้นที่',
    districtListHeader: 'รายชื่อเมือง / อำเภอภายในแขวง',
    mottoLabel: 'คำขวัญประจำจังหวัด',
    explorePromptTitle: 'เลือกพื้นที่บนแผนที่ 3 มิติ',
    explorePromptHint: 'แตะหรือคลิกพื้นที่เพื่อดูข้อมูล คำขวัญประจำจังหวัด และรายชื่อพื้นที่ย่อย (โหมดสำรวจจะไม่บันทึกติ๊กถูก)',
    searchPlaceholder: 'ค้นหาชื่อจังหวัด / แขวง / อำเภอ / เขต / ตำบล...',
    locatePrompt: 'คลิกหาพื้นที่:',
    locateSubPrompt: 'เล็งและแตะลงบนแท่ง 3 มิติของพื้นที่เป้าหมาย',
    locateHintPrefix: 'คำใบ้โซน:',
    locateSkipped: 'ข้ามข้อนี้แล้ว',
    locateCompleted: 'ยอดเยี่ยม! คุณหาครบทุกพื้นที่ในชุดนี้แล้ว',
    locateRestart: 'เล่นรอบใหม่',
    skipBtn: 'ข้าม',
    hintBtn: 'ใบ้โซน',
    recallPlaceholderProvince: 'พิมพ์ชื่อจังหวัด / แขวง เช่น เชียงใหม่, Luang Prabang...',
    recallPlaceholderDistrict: 'พิมพ์ชื่ออำเภอ / เขต / เมือง เช่น พระนคร, Chanthabuly...',
    recallPlaceholderSubdistrict: 'พิมพ์ชื่อตำบล / แขวง เช่น สีลม, บางปู...',
    recallSubmit: 'ส่ง',
    recallFoundCount: 'จำได้แล้ว',
    recallRevealAll: 'เฉลยที่เหลือ',
    recallReset: 'เริ่มใหม่',
    recallCompleted: 'ครบสมบูรณ์! คุณจำได้ทั้งหมดในชุดนี้แล้ว',
    recallAlreadyFound: 'พื้นที่นี้ถูกปลดล็อกไปแล้ว',
    recallNotMatched: 'ไม่พบชื่อนี้ในชุดที่กำลังฝึก ลองสะกดอีกแบบ',
    progressTitle: 'ความคืบหน้าแยกตามระดับและโหมด',
    progressBtnLabel: 'ความคืบหน้า',
    progressNoteQuizOnly: 'บันทึกสถิติเฉพาะโหมดคลิกหาและพิมพ์ตอบเท่านั้น (ไม่นับโหมดสำรวจ)',
    progressLocateLabel: 'คลิกหาได้แล้ว',
    progressRecallLabel: 'พิมพ์จำได้แล้ว',
    progressResetAll: 'ล้างสถิติทั้งหมด',
    areaSqKm: 'ตร.กม.',
    postalCode: 'รหัสไปรษณีย์',
    districtsCountLabel: 'อำเภอ / เขต / เมือง',
    subdistrictsCountLabel: 'ตำบล / แขวง',
    allCentralDistrictsLabel: 'อำเภอ / เขตทั้งหมดในภาคกลาง',
    allSubdistrictsLabel: 'ตำบล / แขวงทั้งหมดในจังหวัด',
    allLaosDistrictsLabel: 'เมืองทั้งหมดในประเทศลาว (148 เมือง)',
    mobileExpand: 'เปิดแผงควบคุม',
    mobileCollapse: 'ย่อแผง',
    controlsTip: 'ลาก / 1 นิ้วเพื่อเลื่อน · คลิกขวาลาก / 2 นิ้วหมุน · สโครล / จีบเพื่อซูม',
    textSmaller: 'ลดขนาดตัวอักษร (A-)',
    textLarger: 'ขยายขนาดตัวอักษร (A+)',
    settingsTitle: 'ตั้งค่า (Settings)',
    settingFontInfoLabel: 'แบบอักษร (Typography)',
    settingFontInfoDesc: 'ใช้ CMPrasanmit (Regular / Bold / Italic / Bold Italic) เป็นฟอนต์หลักทั้งระบบ',
    settingAutoFollowLabel: 'เลื่อนกล้องตามเบา ๆ (Gentle Follow)',
    settingAutoFollowDesc: 'เมื่อกดเลือกพื้นที่ ให้เลื่อนกล้องตามโดยไม่ซูมลึกเกินไป และไม่ซูมเมื่อตอบถูก',
    settingStrictLabel: 'ตรวจสะกดคำแบบเข้มงวด',
    settingStrictDesc: 'ปิดเพื่ออนุญาตคำย่อ คำพ้อง และความคลาดเคลื่อนเล็กน้อย',
    settingThemeLabel: 'ธีมแผนที่',
    aboutTitle: 'เกี่ยวกับ 7erra — Patch 0.3',
    aboutDesc: 'เว็บแอปสำหรับฝึกท่องจำภูมิศาสตร์ด้วยแผนที่ 3 มิติ ครอบคลุมประเทศไทย 76 จังหวัด และ 1 การปกครองพิเศษ พร้อมคำขวัญประจำจังหวัด รวมถึงประเทศลาว 18 แขวง / นครหลวง และ 148 เมือง',
    aboutFeaturesTitle: 'สิ่งที่ปรับปรุงใน Patch 0.3',
    aboutDataTitle: 'แหล่งข้อมูลขอบเขตพื้นที่',
    aboutFontTitle: 'แบบอักษร (Typography)',
    closeBtn: 'ปิดหน้าต่าง',
  },
  en: {
    brandName: '7erra',
    brandTagline: '3D Cartographic Memory Studio',
    patchLabel: 'Patch 0.3',
    homeTitle: 'Home',
    homeSubtitle: 'Master Thailand (76 Provinces & 1 Special Admin) and Laos (18 Provinces / Prefecture) on an interactive 3D map.',
    usernameLabel: 'Player Username',
    usernamePlaceholder: 'Enter username e.g. คุณภูมิศาสตร์...',
    welcomePrefix: 'Welcome,',
    enterStudioBtn: 'Open 3D Map Studio',
    countryThailand: 'Thailand',
    countryLaos: 'Laos',
    thAdminSummary: '76 Provinces & 1 Special Admin',
    laAdminSummary: '17 Provinces & 1 Prefecture',
    launchThailandTitle: 'Thailand · 6 Regions',
    launchThailandDesc: '76 Provinces & 1 Special Admin with official mottos, 928 districts, and 7,436 subdistricts.',
    launchCentralTitle: 'Central Region · 22 Provinces',
    launchCentralDesc: 'Official 6-region classification — study all 22 Central provinces and 232 districts.',
    launchLaosTitle: 'Laos · 18 Provinces',
    launchLaosDesc: '17 Provinces & Vientiane Prefecture across 3 regions (North / Central / South) and 148 districts.',
    launchProvinceTitle: 'Province / Division Drill-Down',
    launchProvinceDesc: 'Select any province on the map to inspect its districts, subdistricts, and official motto.',
    thailandTitle: 'Thailand',
    laosTitle: 'Laos',
    centralTitle: 'Central Region (6-Region)',
    scopeProvinces: 'Provinces',
    scopeDistricts: 'Districts',
    scopeSubdistricts: 'Subdistricts',
    regionAll: 'All 6 Regions',
    regionAllLaos: 'All 3 Regions',
    regionCentral: 'Central (22)',
    modeExplore: 'Explore',
    modeLocate: 'Locate',
    modeRecall: 'Recall',
    filterAll: 'All',
    filterInner: 'Inner Core',
    filterOuter: 'Outer Ring',
    uiLangLabel: 'UI Lang',
    quizLangLabel: 'Quiz Lang',
    quizLangBoth: 'TH / EN',
    overviewBtn: 'Overview',
    innerZoomBtn: 'Inner Core',
    tilt2d: 'Top-Down',
    tilt3d: '3D Tilt',
    labelsOn: 'Labels',
    labelsOff: 'No Labels',
    heatmapOn: 'Memory Map',
    backToCountry: 'Back to Country',
    backToProvince: 'Back to Districts',
    zoomIntoProvince: 'Inspect Districts in Province',
    zoomIntoSubdistricts: 'Inspect Subdistricts Inside',
    practiceThisProvince: 'Quiz Districts in This Province',
    practiceThisDistrict: 'Quiz Subdistricts Here',
    subdistrictListHeader: 'Subdistricts inside this area',
    districtListHeader: 'Districts inside this province',
    mottoLabel: 'Provincial Motto',
    explorePromptTitle: 'Select a 3D Block on the Map',
    explorePromptHint: 'Tap any province, district, or subdistrict to view its motto and child divisions (Explore does not log checkmarks).',
    searchPlaceholder: 'Search province / district / subdistrict...',
    locatePrompt: 'Locate on map:',
    locateSubPrompt: 'Tap the matching 3D polygon block',
    locateHintPrefix: 'Zone hint:',
    locateSkipped: 'Skipped',
    locateCompleted: 'Well done! You located every area in this set.',
    locateRestart: 'Play Again',
    skipBtn: 'Skip',
    hintBtn: 'Hint',
    recallPlaceholderProvince: 'Type province e.g. Chiang Mai, Luang Prabang...',
    recallPlaceholderDistrict: 'Type district e.g. Phra Nakhon, Chanthabuly...',
    recallPlaceholderSubdistrict: 'Type subdistrict e.g. Silom, บางปู...',
    recallSubmit: 'Check',
    recallFoundCount: 'Recalled',
    recallRevealAll: 'Reveal Missed',
    recallReset: 'Reset',
    recallCompleted: 'Complete! Every territory in this set is forged.',
    recallAlreadyFound: 'Already unlocked in this session',
    recallNotMatched: 'No match in current set — try Thai or English spelling',
    progressTitle: 'Progress by Scope & Mode',
    progressBtnLabel: 'Progress',
    progressNoteQuizOnly: 'Recorded only during active Locate and Recall quizzes (Explore never adds checkmarks).',
    progressLocateLabel: 'Located',
    progressRecallLabel: 'Recalled',
    progressResetAll: 'Reset All Progress',
    areaSqKm: 'km²',
    postalCode: 'Postal Code',
    districtsCountLabel: 'Districts',
    subdistrictsCountLabel: 'Subdistricts',
    allCentralDistrictsLabel: 'All Central Region Districts',
    allSubdistrictsLabel: 'All Subdistricts in Province',
    allLaosDistrictsLabel: 'All Laos Districts (148)',
    mobileExpand: 'Controls & List',
    mobileCollapse: 'Minimize',
    controlsTip: 'Drag / 1-finger to pan · Right-drag / 2-finger to rotate · Scroll / pinch to zoom',
    textSmaller: 'Decrease text size (A-)',
    textLarger: 'Increase text size (A+)',
    settingsTitle: 'Settings',
    settingFontInfoLabel: 'Typography',
    settingFontInfoDesc: 'Powered exclusively by CMPrasanmit (Regular / Bold / Italic / Bold Italic)',
    settingAutoFollowLabel: 'Gentle Camera Follow',
    settingAutoFollowDesc: 'Subtle camera pan on selection without deep zoom, and no zoom on quiz answers',
    settingStrictLabel: 'Strict Spelling Check',
    settingStrictDesc: 'Turn off to accept aliases, romanization variants, and minor typos',
    settingThemeLabel: 'Map Theme',
    aboutTitle: 'About 7erra — Patch 0.3',
    aboutDesc: 'A custom 3D interactive geography studio covering Thailand (76 Provinces & 1 Special Admin with official mottos) and Laos (17 Provinces & 1 Prefecture, 148 districts).',
    aboutFeaturesTitle: 'New in Patch 0.3',
    aboutDataTitle: 'Boundary Data Attribution',
    aboutFontTitle: 'Typography',
    closeBtn: 'Close',
  },
};
