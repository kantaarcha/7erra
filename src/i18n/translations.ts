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
  countryThailand: string;
  countryLaos: string;
  thAdminSummary: string;
  laAdminSummary: string;
  goToLaos: string;
  goToThailand: string;
  launchThailandTitle: string;
  launchThailandDesc: string;
  launchAllDistrictsTitle: string;
  launchAllDistrictsDesc: string;
  launchLaosTitle: string;
  launchLaosDesc: string;
  launchProvinceTitle: string;
  launchProvinceDesc: string;
  thailandTitle: string;
  laosTitle: string;
  allDistrictsTitle: string;
  allSubdistrictsNationalTitle: string;
  scopeProvinces: string;
  scopeDistricts: string;
  scopeSubdistricts: string;
  modeExplore: string;
  modeLocate: string;
  modeRecall: string;
  filterAll: string;
  uiLangLabel: string;
  quizLangLabel: string;
  quizLangBoth: string;
  overviewBtn: string;
  tilt2d: string;
  tilt3d: string;
  labelsOn: string;
  labelsOff: string;
  heatmapOn: string;
  backToCountry: string;
  backToAllDistricts: string;
  backToAllSubdistricts: string;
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
  districtsCountLabel: string;
  subdistrictsCountLabel: string;
  allThailandDistrictsLabel: string;
  allThailandSubdistrictsLabel: string;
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
  aboutTabOverview: string;
  aboutTabChangelog: string;
  aboutDesc: string;
  aboutDataTitle: string;
  aboutFontTitle: string;
  changelogBtnLabel: string;
  closeBtn: string;
}

export const translations: Record<Language, TranslationDict> = {
  th: {
    brandName: '7erra',
    brandTagline: 'สตูดิโอแผนที่ 3 มิติเพื่อการท่องจำ',
    patchLabel: 'Patch 0.4',
    homeTitle: 'หน้าหลัก',
    homeSubtitle: 'ฝึกท่องจำภูมิศาสตร์ประเทศไทย (76 จังหวัด และ 1 การปกครองพิเศษ) และประเทศลาว (17 แขวง และ 1 นครหลวง) บนแผนที่ 3 มิติ',
    usernameLabel: 'ชื่อผู้เล่น (Username)',
    usernamePlaceholder: 'ตั้งชื่อของคุณ เช่น คุณภูมิศาสตร์...',
    welcomePrefix: 'สวัสดี,',
    countryThailand: 'ประเทศไทย',
    countryLaos: 'ประเทศลาว',
    thAdminSummary: '76 จังหวัด และ 1 การปกครองพิเศษ',
    laAdminSummary: '17 แขวง และ 1 นครหลวง',
    goToLaos: 'ไปยังประเทศลาว →',
    goToThailand: 'ไปยังประเทศไทย →',
    launchThailandTitle: 'ประเทศไทย · ผังจังหวัด 6 ภาค',
    launchThailandDesc: '76 จังหวัด และ 1 การปกครองพิเศษ พร้อมคำขวัญประจำจังหวัดและข้อมูลครบทุกภูมิภาค',
    launchAllDistrictsTitle: 'ประเทศไทย · ผังอำเภอ / เขตทั้งหมด (928 แห่ง)',
    launchAllDistrictsDesc: 'แสดงผลผังอำเภอ / เขต ครบทั้ง 77 จังหวัดทั่วประเทศ ไม่จำกัดเฉพาะภาคกลาง',
    launchLaosTitle: 'ประเทศลาว · 18 แขวง / 148 เมือง',
    launchLaosDesc: '17 แขวง และ 1 นครหลวงเวียงจันทน์ แยกตาม 3 ภาค (เหนือ / กลาง / ใต้) พร้อมชื่อเมืองภาษาไทย',
    launchProvinceTitle: 'เจาะลึกรายจังหวัด / แขวง',
    launchProvinceDesc: 'เลือกจังหวัดหรือแขวงเพื่อดูอำเภอ / เขต และตำบล / แขวงข้างในได้ทันที',
    thailandTitle: 'ประเทศไทย',
    laosTitle: 'ประเทศลาว',
    allDistrictsTitle: 'ผังอำเภอ / เขตทั่วไทย',
    allSubdistrictsNationalTitle: 'ผังตำบล / แขวงทั่วไทย',
    scopeProvinces: 'จังหวัด / แขวง',
    scopeDistricts: 'อำเภอ / เขต',
    scopeSubdistricts: 'ตำบล / แขวง',
    modeExplore: 'สำรวจ',
    modeLocate: 'คลิกหา',
    modeRecall: 'พิมพ์ตอบ',
    filterAll: 'ทั้งหมด',
    uiLangLabel: 'ภาษาเว็บ',
    quizLangLabel: 'ภาษาคำตอบ',
    quizLangBoth: 'ไทย / ENG',
    overviewBtn: 'ภาพรวม',
    tilt2d: 'มุมบน 2D',
    tilt3d: 'มุมเอียง 3D',
    labelsOn: 'ป้ายชื่อ',
    labelsOff: 'ซ่อนชื่อ',
    heatmapOn: 'แผนที่ความจำ',
    backToCountry: 'กลับสู่ผังประเทศ',
    backToAllDistricts: 'ดูผังอำเภอ / เขตทั้งหมด',
    backToAllSubdistricts: 'ดูผังตำบล / แขวงทั้งหมด',
    zoomIntoProvince: 'เจาะดูอำเภอ / เขตในจังหวัดนี้',
    zoomIntoSubdistricts: 'เจาะดูตำบล / แขวงข้างใน',
    practiceThisProvince: 'ฝึกจำรายอำเภอ / เขตของจังหวัดนี้',
    practiceThisDistrict: 'ฝึกจำตำบล / แขวงในเขตนี้',
    subdistrictListHeader: 'รายชื่อตำบล / แขวงภายในพื้นที่',
    districtListHeader: 'รายชื่อเมืองภายในแขวง',
    mottoLabel: 'คำขวัญประจำจังหวัด',
    explorePromptTitle: 'เลือกพื้นที่บนแผนที่ 3 มิติ',
    explorePromptHint: 'แตะหรือคลิกพื้นที่เพื่อดูข้อมูล คำขวัญประจำจังหวัด หรือแตะพื้นที่ประเทศเพื่อนบ้านบนแผนที่เพื่อสลับประเทศได้ทันที',
    searchPlaceholder: 'ค้นหาชื่อจังหวัด / แขวง / อำเภอ / เขต / ตำบล...',
    locatePrompt: 'คลิกหาพื้นที่:',
    locateSubPrompt: 'เล็งและแตะลงบนแท่ง 3 มิติของพื้นที่เป้าหมาย',
    locateHintPrefix: 'คำใบ้พื้นที่:',
    locateSkipped: 'ข้ามข้อนี้แล้ว',
    locateCompleted: 'ยอดเยี่ยม! คุณหาครบทุกพื้นที่ในชุดนี้แล้ว',
    locateRestart: 'เล่นรอบใหม่',
    skipBtn: 'ข้าม',
    hintBtn: 'ใบ้พื้นที่',
    recallPlaceholderProvince: 'พิมพ์ชื่อจังหวัด / แขวง เช่น เชียงใหม่, หลวงพระบาง...',
    recallPlaceholderDistrict: 'พิมพ์ชื่ออำเภอ / เขต / เมือง เช่น พระนคร, จันทบุรี...',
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
    districtsCountLabel: 'อำเภอ / เขต / เมือง',
    subdistrictsCountLabel: 'ตำบล / แขวง',
    allThailandDistrictsLabel: 'ผังอำเภอ / เขตทั้งหมดทั่วไทย (928)',
    allThailandSubdistrictsLabel: 'ผังตำบล / แขวงทั้งหมดทั่วไทย (7,436)',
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
    aboutTitle: 'เกี่ยวกับ 7erra & บันทึกการอัปเดต',
    aboutTabOverview: 'ภาพรวม & ข้อมูล',
    aboutTabChangelog: 'บันทึกการอัปเดต (0.0 – 0.4)',
    aboutDesc: 'เว็บแอปสำหรับฝึกท่องจำภูมิศาสตร์ด้วยแผนที่ 3 มิติ ครอบคลุมประเทศไทย 76 จังหวัด และ 1 การปกครองพิเศษ (928 อำเภอ / เขต, 7,436 ตำบล / แขวง) และประเทศลาว (17 แขวง และ 1 นครหลวง, 148 เมือง)',
    aboutDataTitle: 'แหล่งข้อมูลขอบเขตพื้นที่',
    aboutFontTitle: 'แบบอักษร (Typography)',
    changelogBtnLabel: 'อัปเดต (0.0 – 0.4)',
    closeBtn: 'ปิดหน้าต่าง',
  },
  en: {
    brandName: '7erra',
    brandTagline: '3D Cartographic Memory Studio',
    patchLabel: 'Patch 0.4',
    homeTitle: 'Home',
    homeSubtitle: 'Master Thailand (76 Provinces & 1 Special Admin) and Laos (17 Provinces & 1 Prefecture) on an interactive 3D map.',
    usernameLabel: 'Player Username',
    usernamePlaceholder: 'Enter username e.g. คุณภูมิศาสตร์...',
    welcomePrefix: 'Welcome,',
    countryThailand: 'Thailand',
    countryLaos: 'Laos',
    thAdminSummary: '76 Provinces & 1 Special Admin',
    laAdminSummary: '17 Provinces & 1 Prefecture',
    goToLaos: 'Go to Laos →',
    goToThailand: 'Go to Thailand →',
    launchThailandTitle: 'Thailand · 6 Regions Overview',
    launchThailandDesc: '76 Provinces & 1 Special Admin with official provincial mottos across 6 regions.',
    launchAllDistrictsTitle: 'Thailand · Full Districts Layout (928)',
    launchAllDistrictsDesc: 'View all 928 districts nationwide across all 77 provinces without limiting to Central.',
    launchLaosTitle: 'Laos · 18 Provinces / 148 Districts',
    launchLaosDesc: '17 Provinces & Vientiane Prefecture across 3 regions (North / Central / South) with Thai transcriptions.',
    launchProvinceTitle: 'Province / Division Drill-Down',
    launchProvinceDesc: 'Pick any province to explore or quiz its districts and subdistricts inside.',
    thailandTitle: 'Thailand',
    laosTitle: 'Laos',
    allDistrictsTitle: 'All Thailand Districts',
    allSubdistrictsNationalTitle: 'All Thailand Subdistricts',
    scopeProvinces: 'Provinces',
    scopeDistricts: 'Districts',
    scopeSubdistricts: 'Subdistricts',
    modeExplore: 'Explore',
    modeLocate: 'Locate',
    modeRecall: 'Recall',
    filterAll: 'All',
    uiLangLabel: 'UI Lang',
    quizLangLabel: 'Quiz Lang',
    quizLangBoth: 'TH / EN',
    overviewBtn: 'Overview',
    tilt2d: 'Top-Down',
    tilt3d: '3D Tilt',
    labelsOn: 'Labels',
    labelsOff: 'No Labels',
    heatmapOn: 'Memory Map',
    backToCountry: 'Back to Country',
    backToAllDistricts: 'All Districts Layout',
    backToAllSubdistricts: 'All Subdistricts Layout',
    zoomIntoProvince: 'Inspect Districts in Province',
    zoomIntoSubdistricts: 'Inspect Subdistricts Inside',
    practiceThisProvince: 'Quiz Districts in This Province',
    practiceThisDistrict: 'Quiz Subdistricts Here',
    subdistrictListHeader: 'Subdistricts inside this area',
    districtListHeader: 'Districts inside this province',
    mottoLabel: 'Provincial Motto',
    explorePromptTitle: 'Select a 3D Block on the Map',
    explorePromptHint: 'Tap any territory for details and its motto, or click the neighboring country right on the 3D map to switch.',
    searchPlaceholder: 'Search province / district / subdistrict...',
    locatePrompt: 'Locate on map:',
    locateSubPrompt: 'Tap the matching 3D polygon block',
    locateHintPrefix: 'Area hint:',
    locateSkipped: 'Skipped',
    locateCompleted: 'Well done! You located every area in this set.',
    locateRestart: 'Play Again',
    skipBtn: 'Skip',
    hintBtn: 'Hint',
    recallPlaceholderProvince: 'Type province e.g. Chiang Mai, หลวงพระบาง...',
    recallPlaceholderDistrict: 'Type district e.g. Phra Nakhon, จันทบุรี...',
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
    districtsCountLabel: 'Districts',
    subdistrictsCountLabel: 'Subdistricts',
    allThailandDistrictsLabel: 'All Thailand Districts Layout (928)',
    allThailandSubdistrictsLabel: 'All Thailand Subdistricts Layout (7,436)',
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
    aboutTitle: 'About 7erra & Update Notes',
    aboutTabOverview: 'Overview & Sources',
    aboutTabChangelog: 'Patch Notes (0.0 – 0.4)',
    aboutDesc: 'A custom 3D interactive geography studio covering Thailand (76 Provinces & 1 Special Admin, 928 districts, 7,436 subdistricts) and Laos (17 Provinces & 1 Prefecture, 148 districts).',
    aboutDataTitle: 'Boundary Data Attribution',
    aboutFontTitle: 'Typography',
    changelogBtnLabel: 'Notes (0.0 – 0.4)',
    closeBtn: 'Close',
  },
};
