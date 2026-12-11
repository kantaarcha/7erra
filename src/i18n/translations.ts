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
  countryThailand: string;
  countryLaos: string;
  countryMyanmar: string;
  countryChina: string;
  countryBrazil: string;
  countryUsa: string;
  countryJapan: string;
  worldAdminSummary: string;
  thAdminSummary: string;
  laAdminSummary: string;
  mmAdminSummary: string;
  cnAdminSummary: string;
  brAdminSummary: string;
  usAdminSummary: string;
  usCapitalsSummary: string;
  jpAdminSummary: string;
  comingSoonBadge: string;
  comingSoonLong: string;
  playableBadge: string;
  worldBtnLabel: string;
  worldFilterAll: string;
  worldFilterPlayable: string;
  worldFilterSoon: string;
  worldPromptTitle: string;
  worldPromptHint: string;
  goToLaos: string;
  goToThailand: string;
  goToMyanmar: string;
  launchWorldTitle: string;
  launchWorldDesc: string;
  launchThailandTitle: string;
  launchThailandDesc: string;
  launchAllDistrictsTitle: string;
  launchAllDistrictsDesc: string;
  launchLaosTitle: string;
  launchLaosDesc: string;
  launchMyanmarTitle: string;
  launchMyanmarDesc: string;
  launchChinaTitle: string;
  launchChinaDesc: string;
  launchBrazilTitle: string;
  launchBrazilDesc: string;
  launchUsaTitle: string;
  launchUsaDesc: string;
  launchUsaCapitalsTitle: string;
  launchUsaCapitalsDesc: string;
  launchJapanTitle: string;
  launchJapanDesc: string;
  launchProvinceTitle: string;
  launchProvinceDesc: string;
  worldTitle: string;
  thailandTitle: string;
  laosTitle: string;
  myanmarTitle: string;
  chinaTitle: string;
  brazilTitle: string;
  usaTitle: string;
  japanTitle: string;
  allDistrictsTitle: string;
  allSubdistrictsNationalTitle: string;
  scopeWorld: string;
  scopeProvinces: string;
  scopeDivisions: string;
  scopeChinaDivisions: string;
  scopeBrazilStates: string;
  scopeStates: string;
  scopeCapitals: string;
  scopePrefectures: string;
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
  mottoLabel: string;
  explorePromptTitle: string;
  explorePromptHint: string;
  searchPlaceholder: string;
  worldSearchPlaceholder: string;
  locatePrompt: string;
  locateCapitalPrompt: string;
  locateSubPrompt: string;
  locateCapitalSubPrompt: string;
  locateHintPrefix: string;
  locateSkipped: string;
  locateCompleted: string;
  locateRestart: string;
  skipBtn: string;
  hintBtn: string;
  recallPlaceholderProvince: string;
  recallPlaceholderMyanmar: string;
  recallPlaceholderChina: string;
  recallPlaceholderBrazil: string;
  recallPlaceholderState: string;
  recallPlaceholderCapital: string;
  recallPlaceholderPrefecture: string;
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
    brandTagline: 'สตูดิโอแผนที่ 3 มิติเพื่อการท่องจำระดับโลก',
    patchLabel: 'Patch 0.8',
    homeTitle: 'หน้าหลัก',
    homeSubtitle:
      'แผนที่โลก 3 มิติ · พร้อมฝึก 7 ประเทศ (ไทย 77 · ลาว 18 · เมียนมา 14 · จีน 33 · บราซิล 27 · สหรัฐฯ 50+เมืองหลวง · ญี่ปุ่น 47) และอีก 170 ประเทศทั่วโลก (เร็ว ๆ นี้)',
    usernameLabel: 'ชื่อผู้เล่น (Username)',
    usernamePlaceholder: 'ตั้งชื่อของคุณ เช่น คุณภูมิศาสตร์...',
    welcomePrefix: 'สวัสดี,',
    countryWorld: 'แผนที่โลก',
    countryThailand: 'ประเทศไทย',
    countryLaos: 'ประเทศลาว',
    countryMyanmar: 'ประเทศเมียนมา',
    countryChina: 'ประเทศจีน',
    countryBrazil: 'ประเทศบราซิล',
    countryUsa: 'สหรัฐอเมริกา',
    countryJapan: 'ประเทศญี่ปุ่น',
    worldAdminSummary: '7 ประเทศพร้อมฝึก · 170 ประเทศเร็ว ๆ นี้',
    thAdminSummary: '76 จังหวัด และ 1 การปกครองพิเศษ',
    laAdminSummary: '17 แขวง และ 1 นครหลวง',
    mmAdminSummary: '7 รัฐ และ 7 เขตภาค (14 พื้นที่)',
    cnAdminSummary: '33 เขตระดับมณฑล (6 ภาค)',
    brAdminSummary: '26 รัฐ และ 1 เขตสหพันธ์ (27 พื้นที่)',
    usAdminSummary: '50 รัฐ (States)',
    usCapitalsSummary: 'เมืองหลวง 50 รัฐ (State Capitals)',
    jpAdminSummary: '47 จังหวัด (Prefectures)',
    comingSoonBadge: 'เร็ว ๆ นี้',
    comingSoonLong: 'เร็ว ๆ นี้ · Coming Soon',
    playableBadge: 'พร้อมฝึก',
    worldBtnLabel: 'แผนที่โลก',
    worldFilterAll: 'ทั้งหมด',
    worldFilterPlayable: 'พร้อมฝึก',
    worldFilterSoon: 'เร็ว ๆ นี้',
    worldPromptTitle: 'สำรวจแผนที่โลก 3 มิติ',
    worldPromptHint:
      'คลิกประเทศสีสว่าง (ไทย ลาว เมียนมา จีน บราซิล สหรัฐฯ ญี่ปุ่น) เพื่อเข้าฝึกทันที หรือคลิกประเทศอื่นทั่วโลกเพื่อดูสถานะ "เร็ว ๆ นี้"',
    goToLaos: 'ประเทศลาว · ไปยังลาว →',
    goToThailand: 'ประเทศไทย · ไปยังไทย →',
    goToMyanmar: '← ประเทศเมียนมา · ไปยังเมียนมา',
    launchWorldTitle: 'แผนที่โลก 3 มิติ · ทุกประเทศทั่วโลก',
    launchWorldDesc:
      'วางตำแหน่งทุกประเทศตามจริงบนแผนที่โลก 7 ประเทศพร้อมเล่น + 170 ประเทศแสดงสถานะเร็ว ๆ นี้',
    launchThailandTitle: 'ประเทศไทย · ผังจังหวัด 6 ภาค',
    launchThailandDesc:
      '76 จังหวัด และ 1 การปกครองพิเศษ พร้อมคำขวัญประจำจังหวัดครบทุกแห่ง',
    launchAllDistrictsTitle: 'ประเทศไทย · ผังอำเภอ / เขตทั้งหมด (928 แห่ง)',
    launchAllDistrictsDesc: 'แสดงผลผังอำเภอ / เขต ครบทั้ง 77 จังหวัดทั่วประเทศ',
    launchLaosTitle: 'ประเทศลาว · 18 แขวง / 148 เมือง',
    launchLaosDesc:
      '17 แขวง และ 1 นครหลวงเวียงจันทน์ พร้อมคำแปลไทยครบทั้ง 148 เมือง',
    launchMyanmarTitle: 'ประเทศเมียนมา · 14 รัฐ / เขตภาค',
    launchMyanmarDesc:
      '7 รัฐ และ 7 เขตภาค ติดแนวพรมแดนไทยฝั่งตะวันตก กดสลับข้ามประเทศบนแมพได้',
    launchChinaTitle: 'ประเทศจีน · 33 มณฑล / เขต',
    launchChinaDesc:
      '22 มณฑล 4 มหานคร 5 เขตปกครองตนเอง และ 2 เขตบริหารพิเศษ (ฮ่องกง-มาเก๊า)',
    launchBrazilTitle: 'ประเทศบราซิล · 27 รัฐ / เขตสหพันธ์',
    launchBrazilDesc:
      '26 รัฐ และเขตสหพันธ์กรุงบราซีเลีย ครบ 5 ภูมิภาคในอเมริกาใต้',
    launchJapanTitle: 'ประเทศญี่ปุ่น · 47 จังหวัด (Prefectures)',
    launchJapanDesc:
      'แผนที่ 3 มิติครบทั้ง 47 จังหวัด แยกตาม 8 ภูมิภาค พร้อมคำบรรยายภาษาไทย',
    launchUsaTitle: 'สหรัฐอเมริกา · ฝึกจำ 50 รัฐ',
    launchUsaDesc: 'แผนที่ 3 มิติครบ 50 รัฐบนพิกัดจริง (รวมอะแลสกาและฮาวาย)',
    launchUsaCapitalsTitle: 'สหรัฐอเมริกา · เมืองหลวง 50 รัฐ',
    launchUsaCapitalsDesc:
      'หมุดคริสตัล 3 มิติสำหรับฝึกทายและพิมพ์เมืองหลวงรัฐ เช่น Sacramento, California',
    launchProvinceTitle: 'เจาะลึกรายจังหวัด / แขวง',
    launchProvinceDesc:
      'เลือกจังหวัดหรือแขวงของไทย / ลาว เพื่อดูอำเภอ / เขต และตำบล / แขวงข้างในได้ทันที',
    worldTitle: 'แผนที่โลก',
    thailandTitle: 'ประเทศไทย',
    laosTitle: 'ประเทศลาว',
    myanmarTitle: 'ประเทศเมียนมา',
    chinaTitle: 'ประเทศจีน',
    brazilTitle: 'ประเทศบราซิล',
    usaTitle: 'สหรัฐอเมริกา',
    japanTitle: 'ประเทศญี่ปุ่น',
    allDistrictsTitle: 'ผังอำเภอ / เขตทั่วไทย',
    allSubdistrictsNationalTitle: 'ผังตำบล / แขวงทั่วไทย',
    scopeWorld: '177 ประเทศทั่วโลก',
    scopeProvinces: 'จังหวัด / แขวง',
    scopeDivisions: '14 รัฐ / เขตภาค',
    scopeChinaDivisions: '33 มณฑล / เขต',
    scopeBrazilStates: '27 รัฐ / เขตสหพันธ์',
    scopeStates: '50 รัฐ',
    scopeCapitals: 'เมืองหลวง 50 รัฐ',
    scopePrefectures: '47 จังหวัด',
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
    capitalHeaderBadge: 'เมืองหลวงรัฐ (State Capital)',
    mottoLabel: 'คำขวัญ / จุดเด่นภูมิภาค',
    explorePromptTitle: 'เลือกพื้นที่บนแผนที่ 3 มิติ',
    explorePromptHint:
      'แตะพื้นที่ในประเทศเพื่อดูข้อมูล หรือคลิกประเทศรอบข้างบนแผนที่โลก (ประเทศที่ยังไม่เปิดฝึกจะแสดงว่า "เร็ว ๆ นี้")',
    searchPlaceholder: 'ค้นหาชื่อพื้นที่ / เมืองหลวง / รหัส...',
    worldSearchPlaceholder: 'ค้นหาประเทศทั่วโลก เช่น ฝรั่งเศส, จีน, บราซิล, India...',
    locatePrompt: 'คลิกหาพื้นที่:',
    locateCapitalPrompt: 'คลิกหารัฐที่เป็นที่ตั้งเมืองหลวง:',
    locateSubPrompt: 'เล็งและแตะลงบนแท่ง 3 มิติของพื้นที่เป้าหมาย',
    locateCapitalSubPrompt: 'คลิกลงบนรัฐหรือหมุดเมืองหลวงของเมืองนี้ให้ถูกต้อง',
    locateHintPrefix: 'คำใบ้พื้นที่:',
    locateSkipped: 'ข้ามข้อนี้แล้ว',
    locateCompleted: 'ยอดเยี่ยม! คุณหาครบทุกพื้นที่ในชุดนี้แล้ว',
    locateRestart: 'เล่นรอบใหม่',
    skipBtn: 'ข้าม',
    hintBtn: 'ใบ้พื้นที่',
    recallPlaceholderProvince: 'พิมพ์ชื่อจังหวัด / แขวง เช่น เชียงใหม่, หลวงพระบาง...',
    recallPlaceholderMyanmar: 'พิมพ์ชื่อรัฐ / เขตภาคพม่า เช่น ย่างกุ้ง, มัณฑะเลย์, Shan...',
    recallPlaceholderChina: 'พิมพ์ชื่อมณฑล / เขตของจีน เช่น ปักกิ่ง, เซี่ยงไฮ้, เสฉวน, Sichuan...',
    recallPlaceholderBrazil: 'พิมพ์ชื่อรัฐของบราซิล เช่น เซาเปาลู, รีโอเดจาเนโร, Bahia...',
    recallPlaceholderState: 'พิมพ์ชื่อรัฐ เช่น แคลิฟอร์เนีย, Texas, NY...',
    recallPlaceholderCapital:
      'พิมพ์ชื่อเมืองหลวงรัฐ เช่น sacramento, california หรือ แซคราเมนโต...',
    recallPlaceholderPrefecture: 'พิมพ์ชื่อจังหวัดญี่ปุ่น เช่น โตเกียว, Kyoto, โอซากะ...',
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
    textSmaller: 'ลดขนาดตัวอักษร (A-)',
    textLarger: 'ขยายขนาดตัวอักษร (A+)',
    settingsTitle: 'ตั้งค่า (Settings)',
    settingFontInfoLabel: 'แบบอักษร (Typography)',
    settingFontInfoDesc:
      'ใช้ CMPrasanmit (Regular / Bold / Italic / Bold Italic) เป็นฟอนต์หลักทั้งระบบ',
    settingSoundLabel: 'เสียงกดและเอฟเฟกต์ (Sound Effects)',
    settingSoundDesc: 'เปิดเสียงคลิกปุ่ม แผนที่ และเสียงแจ้งผลตอนทายถูก / ผิด',
    settingTutorialLabel: 'วิธีใช้งานแผนที่ 3 มิติ (Tutorial)',
    settingTutorialDesc:
      'เปิดหน้าต่างสอนการควบคุมกล้อง การเลื่อน-หมุน และโหมดท่องจำทั้งหมด',
    openTutorialBtn: 'เปิด Tutorial',
    settingAutoFollowLabel: 'เลื่อนกล้องตามเบา ๆ (Gentle Follow)',
    settingAutoFollowDesc:
      'เมื่อกดเลือกพื้นที่ ให้เลื่อนกล้องตามโดยไม่ซูมลึกเกินไป และไม่ซูมเมื่อตอบถูก',
    settingStrictLabel: 'ตรวจสะกดคำแบบเข้มงวด',
    settingStrictDesc: 'ปิดเพื่ออนุญาตคำย่อ คำพ้อง และความคลาดเคลื่อนเล็กน้อย',
    settingThemeLabel: 'ธีมแผนที่',
    tutorialTitle: 'วิธีใช้งานแผนที่ 3 มิติ (7erra Tutorial)',
    tutorialSubtitle: 'การควบคุมกล้องบนแผนที่โลก คอมพิวเตอร์ มือถือ และเทคนิคท่องจำ',
    aboutTitle: 'เกี่ยวกับ 7erra & บันทึกการอัปเดต',
    aboutTabOverview: 'ภาพรวม & ข้อมูล',
    aboutTabChangelog: 'บันทึกการอัปเดต (0.0 – 0.8)',
    aboutDesc:
      'เว็บแอปแผนที่โลก 3 มิติเพื่อฝึกท่องจำภูมิศาสตร์ ครอบคลุม 7 ประเทศพร้อมฝึก (ไทย 77 · ลาว 18 / 148 เมือง · เมียนมา 14 · จีน 33 · บราซิล 27 · สหรัฐฯ 50 + เมืองหลวง · ญี่ปุ่น 47) พร้อมแสดงประเทศอื่นทั่วโลกเป็น "เร็ว ๆ นี้"',
    aboutDataTitle: 'แหล่งข้อมูลขอบเขตพื้นที่',
    aboutFontTitle: 'แบบอักษร (Typography)',
    changelogBtnLabel: 'อัปเดต (0.0 – 0.8)',
    closeBtn: 'ปิดหน้าต่าง',
  },
  en: {
    brandName: '7erra',
    brandTagline: 'Global 3D Cartographic Memory Studio',
    patchLabel: 'Patch 0.8',
    homeTitle: 'Home',
    homeSubtitle:
      'Global 3D World Atlas · Study 7 Countries (Thailand 77 · Laos 18 · Myanmar 14 · China 33 · Brazil 27 · USA 50+Capitals · Japan 47) + 170 Worldwide Countries (Coming Soon).',
    usernameLabel: 'Player Username',
    usernamePlaceholder: 'Enter username e.g. คุณภูมิศาสตร์...',
    welcomePrefix: 'Welcome,',
    countryWorld: 'World Map',
    countryThailand: 'Thailand',
    countryLaos: 'Laos',
    countryMyanmar: 'Myanmar',
    countryChina: 'China',
    countryBrazil: 'Brazil',
    countryUsa: 'United States',
    countryJapan: 'Japan',
    worldAdminSummary: '7 Playable · 170 Coming Soon',
    thAdminSummary: '76 Provinces & 1 Special Admin',
    laAdminSummary: '17 Provinces & 1 Prefecture',
    mmAdminSummary: '7 States & 7 Regions (14 Divisions)',
    cnAdminSummary: '33 Provincial Divisions (6 Regions)',
    brAdminSummary: '26 States & 1 Federal District (27)',
    usAdminSummary: '50 States',
    usCapitalsSummary: '50 State Capitals',
    jpAdminSummary: '47 Prefectures',
    comingSoonBadge: 'Coming Soon',
    comingSoonLong: 'Coming Soon · เร็ว ๆ นี้',
    playableBadge: 'Playable',
    worldBtnLabel: 'World',
    worldFilterAll: 'All',
    worldFilterPlayable: 'Playable',
    worldFilterSoon: 'Coming Soon',
    worldPromptTitle: 'Explore the 3D World Map',
    worldPromptHint:
      'Click any highlighted country (Thailand, Laos, Myanmar, China, Brazil, USA, Japan) to study now, or click any other country worldwide to preview "Coming Soon".',
    goToLaos: 'Laos · Go to Laos →',
    goToThailand: 'Thailand · Go to Thailand →',
    goToMyanmar: '← Myanmar · Go to Myanmar',
    launchWorldTitle: '3D World Map · All Countries Worldwide',
    launchWorldDesc:
      'True global layout: 7 playable countries ready to quiz + 170 countries marked Coming Soon.',
    launchThailandTitle: 'Thailand · 6 Regions Overview',
    launchThailandDesc: '76 Provinces & 1 Special Admin with official provincial mottos.',
    launchAllDistrictsTitle: 'Thailand · Full Districts Layout (928)',
    launchAllDistrictsDesc: 'View all 928 districts nationwide across all 77 provinces.',
    launchLaosTitle: 'Laos · 18 Provinces / 148 Districts',
    launchLaosDesc: '17 Provinces & Vientiane Prefecture with 148 Thai-translated districts.',
    launchMyanmarTitle: 'Myanmar · 14 Regions & States',
    launchMyanmarDesc:
      '7 States & 7 Regions bordering western Thailand on the global canvas.',
    launchChinaTitle: 'China · 33 Provincial Divisions',
    launchChinaDesc:
      '22 Provinces, 4 Municipalities, 5 Autonomous Regions & 2 SARs (Hong Kong & Macau).',
    launchBrazilTitle: 'Brazil · 27 States & Federal District',
    launchBrazilDesc:
      'All 26 Brazilian states plus Distrito Federal (Brasília) across 5 IBGE regions.',
    launchJapanTitle: 'Japan · 47 Prefectures',
    launchJapanDesc: 'Explore and quiz all 47 Japanese prefectures across 8 regions.',
    launchUsaTitle: 'United States · 50 States',
    launchUsaDesc: 'All 50 US states in true global positions (incl. Alaska & Hawaii).',
    launchUsaCapitalsTitle: 'United States · 50 State Capitals',
    launchUsaCapitalsDesc:
      '3D geometric crystal beacons for locating & typing US state capitals (e.g. Sacramento, California).',
    launchProvinceTitle: 'Province / Division Drill-Down',
    launchProvinceDesc:
      'Pick any Thai or Lao province to explore its districts and subdistricts inside.',
    worldTitle: 'World Map',
    thailandTitle: 'Thailand',
    laosTitle: 'Laos',
    myanmarTitle: 'Myanmar',
    chinaTitle: 'China',
    brazilTitle: 'Brazil',
    usaTitle: 'United States',
    japanTitle: 'Japan',
    allDistrictsTitle: 'All Thailand Districts',
    allSubdistrictsNationalTitle: 'All Thailand Subdistricts',
    scopeWorld: '177 Countries Worldwide',
    scopeProvinces: 'Provinces',
    scopeDivisions: '14 Divisions',
    scopeChinaDivisions: '33 Divisions',
    scopeBrazilStates: '27 Units',
    scopeStates: '50 States',
    scopeCapitals: '50 Capitals',
    scopePrefectures: '47 Prefectures',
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
    capitalHeaderBadge: 'US State Capital',
    mottoLabel: 'Regional Highlight / Motto',
    explorePromptTitle: 'Select a 3D Block on the Map',
    explorePromptHint:
      'Tap any territory to inspect details, click nearby playable countries to switch directly, or tap any other nation to preview "Coming Soon".',
    searchPlaceholder: 'Search territory / capital / code...',
    worldSearchPlaceholder: 'Search world countries e.g. France, China, Brazil, ฝรั่งเศส...',
    locatePrompt: 'Locate on map:',
    locateCapitalPrompt: 'Find the state with capital:',
    locateSubPrompt: 'Tap the matching 3D polygon block',
    locateCapitalSubPrompt: 'Click the state or crystal beacon for this city',
    locateHintPrefix: 'Area hint:',
    locateSkipped: 'Skipped',
    locateCompleted: 'Well done! You located every item in this set.',
    locateRestart: 'Play Again',
    skipBtn: 'Skip',
    hintBtn: 'Hint',
    recallPlaceholderProvince: 'Type province e.g. Chiang Mai, หลวงพระบาง...',
    recallPlaceholderMyanmar: 'Type state/region e.g. Yangon, ย่างกุ้ง, Shan...',
    recallPlaceholderChina: 'Type province e.g. Beijing, ปักกิ่ง, เซี่ยงไฮ้, Sichuan...',
    recallPlaceholderBrazil: 'Type state e.g. São Paulo, เซาเปาลู, Bahia, Rio...',
    recallPlaceholderState: 'Type state e.g. California, แคลิฟอร์เนีย, TX...',
    recallPlaceholderCapital:
      'Type state capital e.g. sacramento, california or austin...',
    recallPlaceholderPrefecture: 'Type prefecture e.g. Tokyo, โตเกียว, Osaka...',
    recallPlaceholderDistrict: 'Type district e.g. Phra Nakhon, จันทบุรี...',
    recallPlaceholderSubdistrict: 'Type subdistrict e.g. Silom, บางปู...',
    recallSubmit: 'Check',
    recallFoundCount: 'Recalled',
    recallRevealAll: 'Reveal Missed',
    recallReset: 'Reset',
    recallCompleted: 'Complete! Every item in this set is forged.',
    recallAlreadyFound: 'Already unlocked in this session',
    recallNotMatched: 'No match in current set — try Thai or English spelling',
    progressTitle: 'Progress by Scope & Mode',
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
    settingTutorialLabel: '3D Map Controls Tutorial',
    settingTutorialDesc:
      'Open interactive guide for world map navigation, camera rotation, and study modes',
    openTutorialBtn: 'Open Tutorial',
    settingAutoFollowLabel: 'Gentle Camera Follow',
    settingAutoFollowDesc:
      'Subtle camera pan on selection without deep zoom, and no zoom on quiz answers',
    settingStrictLabel: 'Strict Spelling Check',
    settingStrictDesc:
      'Turn off to accept aliases, romanization variants, and minor typos',
    settingThemeLabel: 'Map Theme',
    tutorialTitle: '7erra 3D World Map Tutorial',
    tutorialSubtitle: 'Global layout, mouse & touch controls, and study modes',
    aboutTitle: 'About 7erra & Update Notes',
    aboutTabOverview: 'Overview & Sources',
    aboutTabChangelog: 'Patch Notes (0.0 – 0.8)',
    aboutDesc:
      'A 3D interactive world geography studio covering 7 playable nations (Thailand 77, Laos 18/148, Myanmar 14, China 33, Brazil 27, USA 50 + Capitals, Japan 47) surrounded by 170 countries marked Coming Soon.',
    aboutDataTitle: 'Boundary Data Attribution',
    aboutFontTitle: 'Typography',
    changelogBtnLabel: 'Notes (0.0 – 0.8)',
    closeBtn: 'Close',
  },
};
