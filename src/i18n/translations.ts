import type { Language } from '../types/geo';

export interface TranslationDict {
  brandName: string;
  brandTagline: string;
  patchLabel: string;
  homeTitle: string;
  homeBtn: string;
  homeSubtitle: string;
  usernameLabel: string;
  usernamePlaceholder: string;
  welcomePrefix: string;
  enterStudioBtn: string;
  launchThailandTitle: string;
  launchThailandDesc: string;
  launchCentralTitle: string;
  launchCentralDesc: string;
  launchProvinceTitle: string;
  launchProvinceDesc: string;
  thailandTitle: string;
  centralTitle: string;
  scopeProvinces: string;
  scopeDistricts: string;
  scopeSubdistricts: string;
  regionAll: string;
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
  backToThailand: string;
  backToProvince: string;
  zoomIntoProvince: string;
  zoomIntoSubdistricts: string;
  practiceThisProvince: string;
  practiceThisDistrict: string;
  subdistrictListHeader: string;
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
  progressExploreLabel: string;
  progressLocateLabel: string;
  progressRecallLabel: string;
  progressResetAll: string;
  areaSqKm: string;
  postalCode: string;
  districtsCountLabel: string;
  subdistrictsCountLabel: string;
  allCentralDistrictsLabel: string;
  allSubdistrictsLabel: string;
  mobileExpand: string;
  mobileCollapse: string;
  controlsTip: string;
  textSmaller: string;
  textLarger: string;
  settingsTitle: string;
  settingFontLabel: string;
  settingAutoFollowLabel: string;
  settingAutoFollowDesc: string;
  settingRiversLabel: string;
  settingRiverLabelsLabel: string;
  settingStrictLabel: string;
  settingStrictDesc: string;
  settingThemeLabel: string;
  riversLineupLabel: string;
  aboutTitle: string;
  aboutDesc: string;
  aboutFeaturesTitle: string;
  aboutDataTitle: string;
  aboutFontTitle: string;
  closeBtn: string;
}

export const translations: Record<Language, TranslationDict> = {
  th: {
    brandName: 'Terraguessr',
    brandTagline: 'สตูดิโอแผนที่ 3 มิติเพื่อการท่องจำ',
    patchLabel: 'Patch 0.2',
    homeTitle: 'หน้าหลัก',
    homeBtn: 'หน้าแรก',
    homeSubtitle: 'ฝึกท่องจำประเทศไทยครบทั้ง 77 จังหวัด 6 ภาค 928 อำเภอ/เขต และ 7,436 ตำบล/แขวง บนแผนที่ 3 มิติ',
    usernameLabel: 'ชื่อผู้เล่น (Username)',
    usernamePlaceholder: 'ตั้งชื่อของคุณ เช่น Geonerd...',
    welcomePrefix: 'สวัสดี,',
    enterStudioBtn: 'เข้าสู่แผนที่ 3 มิติ',
    launchThailandTitle: 'ประเทศไทย (77 จังหวัด · 6 ภาค)',
    launchThailandDesc: 'สำรวจและท่องจำ 77 จังหวัดทั่วไทย พร้อมแนวแม่น้ำสายสำคัญทั้ง 13 สาย',
    launchCentralTitle: 'ภาคกลาง (22 จังหวัด · 232 อำเภอ/เขต)',
    launchCentralDesc: 'อ้างอิงตามการแบ่ง 6 ภาค พร้อมฝึกจำทั้งรายจังหวัดและรายอำเภอ',
    launchProvinceTitle: 'เจาะลึกรายจังหวัด',
    launchProvinceDesc: 'เลือกฝึกจำเขต/อำเภอ และตำบล/แขวง ของจังหวัดใดก็ได้ในประเทศไทย',
    thailandTitle: 'ประเทศไทย',
    centralTitle: 'ภาคกลาง (6 ภาค)',
    scopeProvinces: 'จังหวัด',
    scopeDistricts: 'อำเภอ / เขต',
    scopeSubdistricts: 'ตำบล / แขวง',
    regionAll: 'ทั้งหมด 6 ภาค (77)',
    regionCentral: 'ภาคกลาง (22)',
    modeExplore: 'สำรวจ',
    modeLocate: 'คลิกหา',
    modeRecall: 'พิมพ์ตอบ',
    filterAll: 'ทั้งหมด',
    filterInner: 'โซนชั้นใน',
    filterOuter: 'โซนรอบนอก',
    uiLangLabel: 'ภาษาเว็บ',
    quizLangLabel: 'ภาษาคำตอบ',
    quizLangBoth: 'ไทย/ENG',
    overviewBtn: 'ภาพรวม',
    innerZoomBtn: 'ซูมโซนชั้นใน',
    tilt2d: 'มุมบน 2D',
    tilt3d: 'มุมเอียง 3D',
    labelsOn: 'ป้ายชื่อ',
    labelsOff: 'ซ่อนชื่อ',
    heatmapOn: 'แผนที่ความจำ',
    backToThailand: 'กลับสู่ประเทศไทย',
    backToProvince: 'กลับสู่ระดับอำเภอ/เขต',
    zoomIntoProvince: 'เจาะดูอำเภอ/เขตในจังหวัดนี้',
    zoomIntoSubdistricts: 'เจาะดูตำบล/แขวงข้างใน',
    practiceThisProvince: 'ฝึกจำรายอำเภอ/เขตของจังหวัดนี้',
    practiceThisDistrict: 'ฝึกจำตำบล/แขวงในเขตนี้',
    subdistrictListHeader: 'รายชื่อตำบล / แขวงภายในพื้นที่',
    explorePromptTitle: 'เลือกพื้นที่บนแผนที่ 3 มิติ',
    explorePromptHint: 'แตะหรือคลิกพื้นที่ใดก็ได้ กล้องจะเลื่อนตามอัตโนมัติ พร้อมแสดงรายชื่อพื้นที่ย่อยและเจาะลึกต่อได้ทันที',
    searchPlaceholder: 'ค้นหาชื่อจังหวัด อำเภอ เขต ตำบล หรือแขวง...',
    locatePrompt: 'คลิกหาพื้นที่:',
    locateSubPrompt: 'เล็งและแตะลงบนแท่ง 3 มิติของพื้นที่เป้าหมาย',
    locateHintPrefix: 'คำใบ้โซน:',
    locateSkipped: 'ข้ามข้อนี้แล้ว',
    locateCompleted: 'ยอดเยี่ยม! คุณหาครบทุกพื้นที่ในชุดนี้แล้ว',
    locateRestart: 'เล่นรอบใหม่',
    skipBtn: 'ข้าม',
    hintBtn: 'ใบ้โซน',
    recallPlaceholderProvince: 'พิมพ์ชื่อจังหวัด เช่น เชียงใหม่, Ayutthaya...',
    recallPlaceholderDistrict: 'พิมพ์ชื่ออำเภอ/เขต เช่น พระนคร, บางพลี...',
    recallPlaceholderSubdistrict: 'พิมพ์ชื่อตำบล/แขวง เช่น สีลม, บางปู...',
    recallSubmit: 'ส่ง',
    recallFoundCount: 'จำได้แล้ว',
    recallRevealAll: 'เฉลยที่เหลือ',
    recallReset: 'เริ่มใหม่',
    recallCompleted: 'ครบสมบูรณ์! คุณจำได้ทั้งหมดในชุดนี้แล้ว',
    recallAlreadyFound: 'พื้นที่นี้ถูกปลดล็อกไปแล้ว',
    recallNotMatched: 'ไม่พบชื่อนี้ในชุดที่กำลังฝึก ลองสะกดอีกแบบ',
    progressTitle: 'ความคืบหน้าแยกตามระดับและโหมด',
    progressBtnLabel: 'ความคืบหน้า',
    progressExploreLabel: 'สำรวจแล้ว',
    progressLocateLabel: 'คลิกหาได้แล้ว',
    progressRecallLabel: 'พิมพ์จำได้แล้ว',
    progressResetAll: 'ล้างสถิติทั้งหมด',
    areaSqKm: 'ตร.กม.',
    postalCode: 'รหัสไปรษณีย์',
    districtsCountLabel: 'อำเภอ/เขต',
    subdistrictsCountLabel: 'ตำบล/แขวง',
    allCentralDistrictsLabel: 'อำเภอ/เขตทั้งหมดในภาคกลาง',
    allSubdistrictsLabel: 'ตำบล/แขวงทั้งหมดในจังหวัด',
    mobileExpand: 'เปิดแผงควบคุม',
    mobileCollapse: 'ย่อแผง',
    controlsTip: 'ลากเพื่อหมุน · 2 นิ้วหรือสโครลเพื่อซูม · ลากคลิกขวาเพื่อเลื่อน',
    textSmaller: 'ลดขนาดตัวอักษร (A-)',
    textLarger: 'ขยายขนาดตัวอักษร (A+)',
    settingsTitle: 'ตั้งค่า (Settings)',
    settingFontLabel: 'ฟอนต์หลักของเว็บ',
    settingAutoFollowLabel: 'เลื่อนกล้องตามอัตโนมัติ (Auto-Follow)',
    settingAutoFollowDesc: 'เมื่อกดเลือกจังหวัด เขต หรือแขวง ให้กล้องบินตามไปยังพื้นที่นั้นทันที',
    settingRiversLabel: 'แสดงแม่น้ำสายสำคัญ (Rivers Lineup)',
    settingRiverLabelsLabel: 'แสดงป้ายชื่อแม่น้ำ',
    settingStrictLabel: 'ตรวจสะกดคำแบบเข้มงวด',
    settingStrictDesc: 'ปิดเพื่ออนุญาตคำย่อ คำพ้อง และความคลาดเคลื่อนเล็กน้อย',
    settingThemeLabel: 'ธีมแผนที่',
    riversLineupLabel: 'แม่น้ำสำคัญ 13 สาย',
    aboutTitle: 'เกี่ยวกับ Terraguessr — Patch 0.2',
    aboutDesc: 'เว็บแอปสำหรับฝึกท่องจำภูมิศาสตร์ประเทศไทยด้วยแผนที่ 3 มิติ ครอบคลุมทั้ง 77 จังหวัด 6 ภาค 928 อำเภอ/เขต และ 7,436 ตำบล/แขวง พร้อมแนวแม่น้ำสายสำคัญ',
    aboutFeaturesTitle: 'สิ่งที่เพิ่มเข้ามาใน Patch 0.2',
    aboutDataTitle: 'แหล่งข้อมูลขอบเขตพื้นที่',
    aboutFontTitle: 'แบบอักษร (Typography)',
    closeBtn: 'ปิดหน้าต่าง',
  },
  en: {
    brandName: 'Terraguessr',
    brandTagline: '3D Cartographic Memory Studio',
    patchLabel: 'Patch 0.2',
    homeTitle: 'Home',
    homeBtn: 'Home',
    homeSubtitle: 'Master all 77 provinces, 6 regions, 928 districts, and 7,436 subdistricts of Thailand on a custom 3D map.',
    usernameLabel: 'Player Username',
    usernamePlaceholder: 'Enter username e.g. Geonerd...',
    welcomePrefix: 'Welcome,',
    enterStudioBtn: 'Open 3D Map Studio',
    launchThailandTitle: 'Thailand (77 Provinces · 6 Regions)',
    launchThailandDesc: 'Explore and quiz all 77 provinces with Thailand’s 13 major rivers lineup.',
    launchCentralTitle: 'Central Region (22 Provinces · 232 Districts)',
    launchCentralDesc: 'Official 6-region classification — study Central provinces and districts.',
    launchProvinceTitle: 'Province Drill-Down',
    launchProvinceDesc: 'Pick any province in Thailand to practice its districts and subdistricts.',
    thailandTitle: 'Thailand',
    centralTitle: 'Central Region (6-Region)',
    scopeProvinces: 'Provinces',
    scopeDistricts: 'Districts',
    scopeSubdistricts: 'Subdistricts',
    regionAll: 'All 6 Regions (77)',
    regionCentral: 'Central (22)',
    modeExplore: 'Explore',
    modeLocate: 'Locate',
    modeRecall: 'Recall',
    filterAll: 'All',
    filterInner: 'Inner Core',
    filterOuter: 'Outer Ring',
    uiLangLabel: 'UI Lang',
    quizLangLabel: 'Quiz Lang',
    quizLangBoth: 'TH/EN',
    overviewBtn: 'Overview',
    innerZoomBtn: 'Inner Core',
    tilt2d: 'Top-Down',
    tilt3d: '3D Tilt',
    labelsOn: 'Labels',
    labelsOff: 'No Labels',
    heatmapOn: 'Memory Map',
    backToThailand: 'Back to Thailand',
    backToProvince: 'Back to Districts',
    zoomIntoProvince: 'Inspect Districts in Province',
    zoomIntoSubdistricts: 'Inspect Subdistricts Inside',
    practiceThisProvince: 'Quiz Districts in This Province',
    practiceThisDistrict: 'Quiz Subdistricts Here',
    subdistrictListHeader: 'Subdistricts inside this area',
    explorePromptTitle: 'Select a 3D Block on the Map',
    explorePromptHint: 'Tap any province, district, or subdistrict to auto-follow with the camera, view child areas, and practice.',
    searchPlaceholder: 'Search province, district, or subdistrict...',
    locatePrompt: 'Locate on map:',
    locateSubPrompt: 'Tap the matching 3D polygon block',
    locateHintPrefix: 'Zone hint:',
    locateSkipped: 'Skipped',
    locateCompleted: 'Well done! You located every area in this set.',
    locateRestart: 'Play Again',
    skipBtn: 'Skip',
    hintBtn: 'Hint',
    recallPlaceholderProvince: 'Type province e.g. Chiang Mai, อยุธยา...',
    recallPlaceholderDistrict: 'Type district e.g. Phra Nakhon, บางพลี...',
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
    progressExploreLabel: 'Explored',
    progressLocateLabel: 'Located',
    progressRecallLabel: 'Recalled',
    progressResetAll: 'Reset All Progress',
    areaSqKm: 'km²',
    postalCode: 'Postal Code',
    districtsCountLabel: 'Districts',
    subdistrictsCountLabel: 'Subdistricts',
    allCentralDistrictsLabel: 'All Central Region Districts',
    allSubdistrictsLabel: 'All Subdistricts in Province',
    mobileExpand: 'Controls & List',
    mobileCollapse: 'Minimize',
    controlsTip: 'Drag to orbit · Scroll / pinch to zoom · Right-drag to pan',
    textSmaller: 'Decrease text size (A-)',
    textLarger: 'Increase text size (A+)',
    settingsTitle: 'Settings',
    settingFontLabel: 'Default Font Family',
    settingAutoFollowLabel: 'Camera Auto-Follow',
    settingAutoFollowDesc: 'Automatically pan & zoom camera when clicking a province, district, or subdistrict',
    settingRiversLabel: 'Show Major Rivers Lineup',
    settingRiverLabelsLabel: 'Show River Labels',
    settingStrictLabel: 'Strict Spelling Check',
    settingStrictDesc: 'Turn off to accept aliases, romanization variants, and minor typos',
    settingThemeLabel: 'Map Theme',
    riversLineupLabel: '13 Major Rivers',
    aboutTitle: 'About Terraguessr — Patch 0.2',
    aboutDesc: 'A custom-rendered 3D interactive geography studio covering all 77 provinces, 6 regions, 928 districts, 7,436 subdistricts, and 13 major rivers of Thailand.',
    aboutFeaturesTitle: 'New in Patch 0.2',
    aboutDataTitle: 'Boundary Data Attribution',
    aboutFontTitle: 'Typography',
    closeBtn: 'Close',
  },
};
