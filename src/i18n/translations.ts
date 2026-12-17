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
  countryWorld: string;
  worldAdminSummary: string;
  comingSoonBadge: string;
  comingSoonLong: string;
  playableBadge: string;
  worldBtnLabel: string;
  worldFilterAll: string;
  worldFilterPlayable: string;
  worldFilterSoon: string;
  globeLabel: string;
  flatLabel: string;
  worldPromptTitle: string;
  worldPromptHint: string;
  worldCapitalsPromptHint: string;
  launchGlobeTitle: string;
  launchGlobeDesc: string;
  launchFlatWorldTitle: string;
  launchFlatWorldDesc: string;
  launchWorldCapitalsTitle: string;
  launchWorldCapitalsDesc: string;
  launchAllDistrictsTitle: string;
  launchAllDistrictsDesc: string;
  launchProvinceTitle: string;
  launchProvinceDesc: string;
  zoneAll: string;
  zoneAsean: string;
  zoneAsia: string;
  zoneEurope: string;
  zoneAfrica: string;
  zoneAmericas: string;
  zoneOceania: string;
  zoneDeepThLa: string;
  worldTitle: string;
  allDistrictsTitle: string;
  allSubdistrictsNationalTitle: string;
  scopeWorld: string;
  scopeWorldCountries: string;
  scopeWorldCapitals: string;
  scopeCapitalsGeneric: string;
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
  capitalHeaderBadge: string;
  worldCapitalBadge: string;
  enterPlayableCountry: string;
  mottoLabel: string;
  explorePromptTitle: string;
  explorePromptHint: string;
  searchPlaceholder: string;
  worldSearchPlaceholder: string;
  locatePrompt: string;
  locateWorldCountryPrompt: string;
  locateWorldCountrySubPrompt: string;
  locateCapitalPrompt: string;
  locateWorldCapitalPrompt: string;
  locateSubPrompt: string;
  locateCapitalSubPrompt: string;
  locateHintPrefix: string;
  locateSkipped: string;
  locateCompleted: string;
  locateRestart: string;
  skipBtn: string;
  hintBtn: string;
  recallPlaceholderWorld: string;
  recallPlaceholderWorldCapital: string;
  recallPlaceholderCapitalGeneric: string;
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
  textSmaller: string;
  textLarger: string;
  settingsTitle: string;
  settingFontInfoLabel: string;
  settingFontInfoDesc: string;
  settingSoundLabel: string;
  settingSoundDesc: string;
  settingTutorialLabel: string;
  settingTutorialDesc: string;
  openTutorialBtn: string;
  settingAutoFollowLabel: string;
  settingAutoFollowDesc: string;
  settingStrictLabel: string;
  settingStrictDesc: string;
  settingThemeLabel: string;
  tutorialTitle: string;
  tutorialSubtitle: string;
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
    brandTagline: 'สตูดิโอแผนที่โลก & ลูกโลก 3 มิติเพื่อการท่องจำ',
    patchLabel: 'Patch 1.1',
    homeTitle: 'หน้าหลัก',
    homeSubtitle:
      'เลือกฝึกบนลูกโลก 3 มิติหรือแผนที่โลก 3 มิติครบ 195 ประเทศ (193 + 2 วาติกัน & ปาเลสไตน์) · พร้อมฝึก 36 ประเทศ (อาเซียน · เอเชีย · ยุโรป · แอฟริกา 8 ประเทศ · อเมริกา · โอเชียเนีย)',
    usernameLabel: 'ชื่อผู้เล่น (Username)',
    usernamePlaceholder: 'ตั้งชื่อของคุณ เช่น คุณภูมิศาสตร์...',
    welcomePrefix: 'สวัสดี,',
    countryWorld: 'แผนที่โลก',
    worldAdminSummary: '35 ประเทศ UN พร้อมฝึก (+ไต้หวัน) · 160 เร็ว ๆ นี้ · 195 เมืองหลวงโลก',
    comingSoonBadge: 'เร็ว ๆ นี้',
    comingSoonLong: 'เร็ว ๆ นี้ · Coming Soon',
    playableBadge: 'พร้อมฝึก',
    worldBtnLabel: 'แผนที่โลก',
    worldFilterAll: 'ทั้งหมด',
    worldFilterPlayable: 'พร้อมฝึก',
    worldFilterSoon: 'เร็ว ๆ นี้',
    globeLabel: 'ลูกโลก 3D',
    flatLabel: 'แผนที่แบน',
    worldPromptTitle: 'สำรวจโลก & ท่องจำ 195 ประเทศ (193 + 2)',
    worldPromptHint:
      'คลิกประเทศสีเขียว (35 ประเทศ UN พร้อมฝึก) เพื่อเข้าเจาะลึกพื้นที่ หรือเลือกโหมด คลิกหา / พิมพ์ตอบ ด้านบนเพื่อฝึกจำครบ 195 ประเทศ (รวมวาติกัน & ปาเลสไตน์) และ 195 เมืองหลวง',
    worldCapitalsPromptHint:
      'คลิกหมุดคริสตัลหรือเลือกประเทศจากรายการเพื่อดูเมืองหลวง หรือสลับเป็นโหมด คลิกหา / พิมพ์ตอบ เพื่อทดสอบความจำครบ 195 ประเทศ',
    launchGlobeTitle: 'ลูกโลก 3 มิติ (3D Globe)',
    launchGlobeDesc: 'หมุนลูกโลก 50m คมชัด · ฝึกจำ 195 ประเทศทั่วโลก & 36 ประเทศเจาะลึก',
    launchFlatWorldTitle: 'แผนที่โลกแบน 3 มิติ (Flat Atlas)',
    launchFlatWorldDesc: 'ดูภาพรวมครบ 195 ประเทศ (193+2) ในหน้าเดียว พร้อมแยกโซนทวีป',
    launchWorldCapitalsTitle: 'เมืองหลวงโลก (195 Capitals)',
    launchWorldCapitalsDesc: 'ฝึกทายและพิมพ์ชื่อเมืองหลวงของทั้ง 195 ประเทศทั่วโลกบนลูกโลก 3 มิติ',
    launchAllDistrictsTitle: 'ประเทศไทย · ผังอำเภอ / เขตทั้งหมด (928 แห่ง)',
    launchAllDistrictsDesc: 'แสดงผลผังอำเภอ / เขต ครบทั้ง 77 จังหวัดทั่วประเทศ',
    launchProvinceTitle: 'เจาะลึกรายจังหวัด / แขวง (ไทย & ลาว)',
    launchProvinceDesc: 'เลือกจังหวัดของไทยหรือแขวงของลาว เพื่อดูอำเภอ / เขต และตำบลข้างในได้ทันที',
    zoneAll: 'ทั้งหมด (36)',
    zoneAsean: 'อาเซียน (8)',
    zoneAsia: 'เอเชีย (6)',
    zoneEurope: 'ยุโรป (7)',
    zoneAfrica: 'แอฟริกา (8)',
    zoneAmericas: 'อเมริกา (6)',
    zoneOceania: 'โอเชียเนีย (1)',
    zoneDeepThLa: 'เจาะลึก ไทย-ลาว',
    worldTitle: 'แผนที่โลก',
    allDistrictsTitle: 'ผังอำเภอ / เขตทั่วไทย',
    allSubdistrictsNationalTitle: 'ผังตำบล / แขวงทั่วไทย',
    scopeWorld: '195 ประเทศทั่วโลก (193+2)',
    scopeWorldCountries: 'ประเทศ (195)',
    scopeWorldCapitals: 'เมืองหลวง (195)',
    scopeCapitalsGeneric: 'เมืองหลวง / เมืองเอก',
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
    capitalHeaderBadge: 'เมืองหลวง / เมืองเอกของเขต',
    worldCapitalBadge: 'เมืองหลวงประเทศ',
    enterPlayableCountry: 'เข้าฝึกเจาะลึกประเทศนี้ →',
    mottoLabel: 'คำขวัญ / จุดเด่นภูมิภาค',
    explorePromptTitle: 'เลือกพื้นที่บนแผนที่ 3 มิติ',
    explorePromptHint:
      'แตะพื้นที่เพื่อดูข้อมูล หรือคลิกประเทศสีเขียวรอบข้างเพื่อสลับประเทศได้ทันที',
    searchPlaceholder: 'ค้นหาชื่อพื้นที่ / เมืองหลวง / รหัส...',
    worldSearchPlaceholder: 'ค้นหาประเทศหรือเมืองหลวง เช่น ไทย, มาเลเซีย, เวียดนาม, Paris...',
    locatePrompt: 'คลิกหาพื้นที่:',
    locateWorldCountryPrompt: 'คลิกหาประเทศ:',
    locateWorldCountrySubPrompt: 'หมุนลูกโลกหรือเลื่อนแผนที่ แล้วแตะลงบนประเทศเป้าหมาย',
    locateCapitalPrompt: 'คลิกหาเขต / จังหวัดที่เป็นที่ตั้งเมืองหลวง:',
    locateWorldCapitalPrompt: 'คลิกหาประเทศของเมืองหลวง:',
    locateSubPrompt: 'เล็งและแตะลงบนแท่ง 3 มิติของพื้นที่เป้าหมาย',
    locateCapitalSubPrompt: 'คลิกลงบนพื้นที่หรือหมุดคริสตัลของเมืองนี้ให้ถูกต้อง',
    locateHintPrefix: 'คำใบ้พื้นที่:',
    locateSkipped: 'ข้ามข้อนี้แล้ว',
    locateCompleted: 'ยอดเยี่ยม! คุณหาครบทุกพื้นที่ในชุดนี้แล้ว',
    locateRestart: 'เล่นรอบใหม่',
    skipBtn: 'ข้าม',
    hintBtn: 'ใบ้พื้นที่',
    recallPlaceholderWorld: 'พิมพ์ชื่อประเทศ เช่น ไทย, มาเลเซีย, อาร์เจนตินา, Italy...',
    recallPlaceholderWorldCapital: 'พิมพ์ชื่อเมืองหลวงโลก เช่น กรุงเทพ, ฮานอย, Tokyo, Paris...',
    recallPlaceholderCapitalGeneric: 'พิมพ์ชื่อเมืองหลวง / เมืองเอก เช่น ซัปโปโร, มิวนิก, Hanoi...',
    recallPlaceholderDistrict: 'พิมพ์ชื่ออำเภอ / เขต / เมือง เช่น พระนคร, จันทบุรี...',
    recallPlaceholderSubdistrict: 'พิมพ์ชื่อตำบล / แขวง เช่น สีลม, บางปู...',
    recallSubmit: 'ส่ง',
    recallFoundCount: 'จำได้แล้ว',
    recallRevealAll: 'เฉลยที่เหลือ',
    recallReset: 'เริ่มใหม่',
    recallCompleted: 'ครบสมบูรณ์! คุณจำได้ทั้งหมดในชุดนี้แล้ว',
    recallAlreadyFound: 'พื้นที่นี้ถูกปลดล็อกไปแล้ว',
    recallNotMatched: 'ไม่พบชื่อนี้ในชุดที่กำลังฝึก ลองสะกดอีกแบบ',
    progressTitle: 'ความคืบหน้าแยกตามโซนและโหมด',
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
    textSmaller: 'ลดขนาดตัวอักษร (A-)',
    textLarger: 'ขยายขนาดตัวอักษร (A+)',
    settingsTitle: 'ตั้งค่า (Settings)',
    settingFontInfoLabel: 'แบบอักษร (Typography)',
    settingFontInfoDesc:
      'ใช้ CMPrasanmit (Regular / Bold / Italic / Bold Italic) เป็นฟอนต์หลักทั้งระบบ',
    settingSoundLabel: 'เสียงกดและเอฟเฟกต์ (Sound Effects)',
    settingSoundDesc: 'เปิดเสียงคลิกปุ่ม แผนที่ และเสียงแจ้งผลตอนทายถูก / ผิด',
    settingTutorialLabel: 'วิธีใช้งานแผนที่ & ลูกโลก 3 มิติ (Tutorial)',
    settingTutorialDesc:
      'เปิดหน้าต่างสอนการหมุนลูกโลก การเลื่อนแผนที่ และการฝึกโหมดเมืองหลวง',
    openTutorialBtn: 'เปิด Tutorial',
    settingAutoFollowLabel: 'เลื่อนกล้องตามเบา ๆ (Gentle Follow)',
    settingAutoFollowDesc:
      'เมื่อกดเลือกพื้นที่ ให้เลื่อนกล้องตามโดยไม่ซูมลึกเกินไป และไม่ซูมเมื่อตอบถูก',
    settingStrictLabel: 'ตรวจสะกดคำแบบเข้มงวด',
    settingStrictDesc: 'ปิดเพื่ออนุญาตคำย่อ คำพ้อง และความคลาดเคลื่อนเล็กน้อย',
    settingThemeLabel: 'ธีมแผนที่',
    tutorialTitle: 'วิธีใช้งาน 7erra 3D Globe & Map',
    tutorialSubtitle: 'การสลับลูกโลก 3 มิติ / แผนที่แบน โซนทวีป และโหมดเมืองหลวง',
    aboutTitle: 'เกี่ยวกับ 7erra & บันทึกการอัปเดต',
    aboutTabOverview: 'ภาพรวม & ข้อมูล',
    aboutTabChangelog: 'บันทึกการอัปเดต (0.0 – 1.1)',
    aboutDesc:
      '7erra 1.1 สตูดิโอแผนที่โลก & ลูกโลก 3 มิติเพื่อการท่องจำระดับโลก ครอบคลุมครบ 195 ประเทศทั่วโลก (193 + 2 วาติกัน & ปาเลสไตน์) และ 36 ประเทศพร้อมฝึกเจาะลึกทั้งเขตการปกครองและเมืองหลวง (อาเซียน · เอเชีย · ยุโรป · แอฟริกา 8 ประเทศ · อเมริกา · โอเชียเนีย)',
    aboutDataTitle: 'แหล่งข้อมูลขอบเขตพื้นที่',
    aboutFontTitle: 'แบบอักษร (Typography)',
    changelogBtnLabel: 'อัปเดต (0.0 – 1.1)',
    closeBtn: 'ปิดหน้าต่าง',
  },
  en: {
    brandName: '7erra',
    brandTagline: 'Global 3D Globe & Cartographic Memory Studio',
    patchLabel: 'Patch 1.1',
    homeTitle: 'Home',
    homeSubtitle:
      'Explore a curved 3D Globe or Flat 3D Atlas covering all 195 UN countries (193 + Vatican & Palestine) · Master 36 playable nations (ASEAN, Asia, Europe, 8 Africa, Americas, Oceania) + Capitals.',
    usernameLabel: 'Player Username',
    usernamePlaceholder: 'Enter username e.g. คุณภูมิศาสตร์...',
    welcomePrefix: 'Welcome,',
    countryWorld: 'World Map',
    worldAdminSummary: '35 Playable UN (+Taiwan) · 160 Coming Soon · 195 Capitals',
    comingSoonBadge: 'Coming Soon',
    comingSoonLong: 'Coming Soon · เร็ว ๆ นี้',
    playableBadge: 'Playable',
    worldBtnLabel: 'World',
    worldFilterAll: 'All',
    worldFilterPlayable: 'Playable',
    worldFilterSoon: 'Coming Soon',
    globeLabel: '3D Globe',
    flatLabel: 'Flat Map',
    worldPromptTitle: 'Explore & Quiz 195 UN Nations (193 + 2)',
    worldPromptHint:
      'Click any green country (35 UN playable) to drill inside, or switch to Locate / Recall above to quiz all 195 sovereign states (incl. Vatican & Palestine) and 195 capitals.',
    worldCapitalsPromptHint:
      'Tap any 3D crystal beacon or country from the list to inspect its national capital, or switch to Locate / Recall above across all 195 UN nations.',
    launchGlobeTitle: 'Interactive 3D Globe',
    launchGlobeDesc: 'Curved 50m Earth globe · Quiz 195 nations, 195 capitals & 36 deep atlases',
    launchFlatWorldTitle: 'Flat 3D World Map',
    launchFlatWorldDesc: 'Full global overview of all 195 UN states (193+2) across continent zones',
    launchWorldCapitalsTitle: 'World Capitals (195)',
    launchWorldCapitalsDesc: 'Locate & recall all 195 national capitals worldwide in 3D Globe or Flat view',
    launchAllDistrictsTitle: 'Thailand · Full Districts Layout (928)',
    launchAllDistrictsDesc: 'View all 928 districts nationwide across all 77 provinces.',
    launchProvinceTitle: 'Province Drill-Down (Thailand & Laos)',
    launchProvinceDesc: 'Pick any Thai or Lao province to jump straight to its districts & subdistricts.',
    zoneAll: 'All (36)',
    zoneAsean: 'ASEAN (8)',
    zoneAsia: 'Asia (6)',
    zoneEurope: 'Europe (7)',
    zoneAfrica: 'Africa (8)',
    zoneAmericas: 'Americas (6)',
    zoneOceania: 'Oceania (1)',
    zoneDeepThLa: 'TH & LA Drill-Down',
    worldTitle: 'World Map',
    allDistrictsTitle: 'All Thailand Districts',
    allSubdistrictsNationalTitle: 'All Thailand Subdistricts',
    scopeWorld: '195 Countries Worldwide (193+2)',
    scopeWorldCountries: 'Countries (195)',
    scopeWorldCapitals: 'World Capitals (195)',
    scopeCapitalsGeneric: 'Capitals',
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
    capitalHeaderBadge: 'Regional / State Capital',
    worldCapitalBadge: 'National Capital',
    enterPlayableCountry: 'Study Inside Country →',
    mottoLabel: 'Regional Highlight / Motto',
    explorePromptTitle: 'Select a 3D Territory',
    explorePromptHint:
      'Tap any block to inspect details, or click green neighboring countries to switch directly.',
    searchPlaceholder: 'Search territory / capital / code...',
    worldSearchPlaceholder: 'Search world nations or capitals e.g. Vietnam, Paris, Tokyo...',
    locatePrompt: 'Locate on map:',
    locateWorldCountryPrompt: 'Locate country:',
    locateWorldCountrySubPrompt: 'Rotate the 3D Globe or pan the map and tap the target nation',
    locateCapitalPrompt: 'Find the division with capital:',
    locateWorldCapitalPrompt: 'Find the country of capital:',
    locateSubPrompt: 'Tap the matching 3D polygon block',
    locateCapitalSubPrompt: 'Click the territory or crystal beacon for this capital city',
    locateHintPrefix: 'Area hint:',
    locateSkipped: 'Skipped',
    locateCompleted: 'Well done! You located every item in this set.',
    locateRestart: 'Play Again',
    skipBtn: 'Skip',
    hintBtn: 'Hint',
    recallPlaceholderWorld: 'Type country e.g. Vietnam, Argentina, Italy, มาเลเซีย...',
    recallPlaceholderWorldCapital: 'Type world capital e.g. Hanoi, Tokyo, Buenos Aires, ปารีส...',
    recallPlaceholderCapitalGeneric: 'Type capital city e.g. Munich, Hanoi, Sapporo, กรุงเทพ...',
    recallPlaceholderDistrict: 'Type district e.g. Phra Nakhon, จันทบุรี...',
    recallPlaceholderSubdistrict: 'Type subdistrict e.g. Silom, บางปู...',
    recallSubmit: 'Check',
    recallFoundCount: 'Recalled',
    recallRevealAll: 'Reveal Missed',
    recallReset: 'Reset',
    recallCompleted: 'Complete! Every item in this set is forged.',
    recallAlreadyFound: 'Already unlocked in this session',
    recallNotMatched: 'No match in current set — try Thai or English spelling',
    progressTitle: 'Progress by Zone & Mode',
    progressBtnLabel: 'Progress',
    progressNoteQuizOnly:
      'Recorded only during active Locate and Recall quizzes (Explore never adds checkmarks).',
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
    textSmaller: 'Decrease text size (A-)',
    textLarger: 'Increase text size (A+)',
    settingsTitle: 'Settings',
    settingFontInfoLabel: 'Typography',
    settingFontInfoDesc:
      'Powered exclusively by CMPrasanmit (Regular / Bold / Italic / Bold Italic)',
    settingSoundLabel: 'Click & Feedback Sounds',
    settingSoundDesc: 'Play tactile UI clicks, map taps, and quiz feedback audio',
    settingTutorialLabel: '3D Globe & Map Tutorial',
    settingTutorialDesc:
      'Open interactive guide for 3D Globe spin, Flat Map controls, and Capitals quiz',
    openTutorialBtn: 'Open Tutorial',
    settingAutoFollowLabel: 'Gentle Camera Follow',
    settingAutoFollowDesc:
      'Subtle camera pan on selection without deep zoom, and no zoom on quiz answers',
    settingStrictLabel: 'Strict Spelling Check',
    settingStrictDesc:
      'Turn off to accept aliases, romanization variants, and minor typos',
    settingThemeLabel: 'Map Theme',
    tutorialTitle: '7erra 3D Globe & Map Tutorial',
    tutorialSubtitle: 'Globe spin vs Flat pan, Zones, and Capitals modes',
    aboutTitle: 'About 7erra & Update Notes',
    aboutTabOverview: 'Overview & Sources',
    aboutTabChangelog: 'Patch Notes (0.0 – 1.1)',
    aboutDesc:
      '7erra 1.1 is a crisp-border 3D Globe and World Atlas memory studio covering all 195 UN nations & capitals (193 + Vatican & Palestine) plus 36 full countries (ASEAN, Asia, Europe, 8 Africa, Americas, Oceania).',
    aboutDataTitle: 'Boundary Data Attribution',
    aboutFontTitle: 'Typography',
    changelogBtnLabel: 'Notes (0.0 – 1.1)',
    closeBtn: 'Close',
  },
};
