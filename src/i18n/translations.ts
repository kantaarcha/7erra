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
  countryUk: string;
  countryFrance: string;
  countrySpain: string;
  countryRussia: string;
  countryCanada: string;
  countryAustralia: string;
  countryUsa: string;
  countryJapan: string;
  worldAdminSummary: string;
  thAdminSummary: string;
  laAdminSummary: string;
  mmAdminSummary: string;
  cnAdminSummary: string;
  brAdminSummary: string;
  gbAdminSummary: string;
  frAdminSummary: string;
  esAdminSummary: string;
  ruAdminSummary: string;
  caAdminSummary: string;
  auAdminSummary: string;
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
  launchUkTitle: string;
  launchUkDesc: string;
  launchFranceTitle: string;
  launchFranceDesc: string;
  launchSpainTitle: string;
  launchSpainDesc: string;
  launchRussiaTitle: string;
  launchRussiaDesc: string;
  launchCanadaTitle: string;
  launchCanadaDesc: string;
  launchAustraliaTitle: string;
  launchAustraliaDesc: string;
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
  ukTitle: string;
  franceTitle: string;
  spainTitle: string;
  russiaTitle: string;
  canadaTitle: string;
  australiaTitle: string;
  usaTitle: string;
  japanTitle: string;
  allDistrictsTitle: string;
  allSubdistrictsNationalTitle: string;
  scopeWorld: string;
  scopeProvinces: string;
  scopeDivisions: string;
  scopeChinaDivisions: string;
  scopeBrazilStates: string;
  scopeUkRegions: string;
  scopeFranceRegions: string;
  scopeSpainCommunities: string;
  scopeRussiaSubjects: string;
  scopeCanadaProvinces: string;
  scopeAustraliaStates: string;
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
  recallPlaceholderUk: string;
  recallPlaceholderFrance: string;
  recallPlaceholderSpain: string;
  recallPlaceholderRussia: string;
  recallPlaceholderCanada: string;
  recallPlaceholderAustralia: string;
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
    patchLabel: 'Patch 0.9',
    homeTitle: 'หน้าหลัก',
    homeSubtitle:
      'แผนที่โลก 3 มิติ · พร้อมฝึก 13 ประเทศ (ไทย · ลาว · เมียนมา · จีน · บราซิล · สหรัฐฯ · ญี่ปุ่น · อังกฤษ · ฝรั่งเศส · สเปน · รัสเซีย · แคนาดา · ออสเตรเลีย) และอีก 164 ประเทศ (เร็ว ๆ นี้)',
    usernameLabel: 'ชื่อผู้เล่น (Username)',
    usernamePlaceholder: 'ตั้งชื่อของคุณ เช่น คุณภูมิศาสตร์...',
    welcomePrefix: 'สวัสดี,',
    countryWorld: 'แผนที่โลก',
    countryThailand: 'ประเทศไทย',
    countryLaos: 'ประเทศลาว',
    countryMyanmar: 'ประเทศเมียนมา',
    countryChina: 'ประเทศจีน',
    countryBrazil: 'ประเทศบราซิล',
    countryUk: 'สหราชอาณาจักร (อังกฤษ)',
    countryFrance: 'ประเทศฝรั่งเศส',
    countrySpain: 'ประเทศสเปน',
    countryRussia: 'ประเทศรัสเซีย',
    countryCanada: 'ประเทศแคนาดา',
    countryAustralia: 'ประเทศออสเตรเลีย',
    countryUsa: 'สหรัฐอเมริกา',
    countryJapan: 'ประเทศญี่ปุ่น',
    worldAdminSummary: '13 ประเทศพร้อมฝึก · 164 ประเทศเร็ว ๆ นี้',
    thAdminSummary: '76 จังหวัด และ 1 การปกครองพิเศษ',
    laAdminSummary: '17 แขวง และ 1 นครหลวง',
    mmAdminSummary: '7 รัฐ และ 7 เขตภาค (14 พื้นที่)',
    cnAdminSummary: '33 เขตระดับมณฑล (6 ภาค)',
    brAdminSummary: '26 รัฐ และ 1 เขตสหพันธ์ (27 พื้นที่)',
    gbAdminSummary: '9 แคว้นอังกฤษ + สกอตแลนด์ เวลส์ ไอร์แลนด์เหนือ (12)',
    frAdminSummary: '13 แคว้นเมโทรโพลิแทน',
    esAdminSummary: '17 แคว้นปกครองตนเอง และ 2 นครปกครองตนเอง (19)',
    ruAdminSummary: '83 เขตสหพันธรัฐ (7 ภาค)',
    caAdminSummary: '10 รัฐ และ 3 ดินแดน (13 พื้นที่)',
    auAdminSummary: '6 รัฐ และ 2 ดินแดน (8 พื้นที่)',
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
      'คลิกประเทศสีเขียว (13 ประเทศพร้อมฝึกทั่วโลก) เพื่อเข้าเล่นทันที หรือคลิกประเทศสีเทาเพื่อดูสถานะ "เร็ว ๆ นี้"',
    goToLaos: 'ประเทศลาว · ไปยังลาว →',
    goToThailand: 'ประเทศไทย · ไปยังไทย →',
    goToMyanmar: '← ประเทศเมียนมา · ไปยังเมียนมา',
    launchWorldTitle: 'แผนที่โลก 3 มิติ · ทุกประเทศทั่วโลก',
    launchWorldDesc:
      'วางตำแหน่งทุกประเทศตามจริงบนแผนที่โลก 13 ประเทศพร้อมเล่น (สีเขียว) + 164 ประเทศเร็ว ๆ นี้',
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
    launchUkTitle: 'สหราชอาณาจักร · 12 แคว้น / ประเทศ',
    launchUkDesc:
      '9 แคว้นอังกฤษ พร้อมสกอตแลนด์ เวลส์ และไอร์แลนด์เหนือ ครบ 4 กลุ่มภูมิภาค',
    launchFranceTitle: 'ฝรั่งเศส · 13 แคว้นเมโทรโพลิแทน',
    launchFranceDesc:
      'อีล-เดอ-ฟร็องส์ (ปารีส) นอร์ม็องดี บริตตานี และคอร์ซิกา ครบทั้งแผ่นดินใหญ่',
    launchSpainTitle: 'สเปน · 19 แคว้น / นครปกครองตนเอง',
    launchSpainDesc:
      '17 แคว้น (มาดริด คาตาโลเนีย อันดาลูเซีย ฯลฯ) และ 2 นครเซวตา-เมลียา',
    launchRussiaTitle: 'รัสเซีย · 83 เขตสหพันธรัฐ',
    launchRussiaDesc:
      'ครบ 83 สาธารณรัฐ แคว้น มณฑล และนครสหพันธ์ (มอสโก เซนต์ปีเตอร์สเบิร์ก ไซบีเรีย)',
    launchCanadaTitle: 'แคนาดา · 13 รัฐ / ดินแดน',
    launchCanadaDesc:
      '10 รัฐ (ออนแทรีโอ ควิเบก บริติชโคลัมเบีย ฯลฯ) และ 3 ดินแดนทางเหนือ',
    launchAustraliaTitle: 'ออสเตรเลีย · 8 รัฐ / ดินแดน',
    launchAustraliaDesc:
      '6 รัฐ (นิวเซาท์เวลส์ วิกตอเรีย ควีนส์แลนด์ ฯลฯ) และ 2 ดินแดนในโอเชียเนีย',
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
    ukTitle: 'สหราชอาณาจักร',
    franceTitle: 'ประเทศฝรั่งเศส',
    spainTitle: 'ประเทศสเปน',
    russiaTitle: 'ประเทศรัสเซีย',
    canadaTitle: 'ประเทศแคนาดา',
    australiaTitle: 'ประเทศออสเตรเลีย',
    usaTitle: 'สหรัฐอเมริกา',
    japanTitle: 'ประเทศญี่ปุ่น',
    allDistrictsTitle: 'ผังอำเภอ / เขตทั่วไทย',
    allSubdistrictsNationalTitle: 'ผังตำบล / แขวงทั่วไทย',
    scopeWorld: '177 ประเทศทั่วโลก',
    scopeProvinces: 'จังหวัด / แขวง',
    scopeDivisions: '14 รัฐ / เขตภาค',
    scopeChinaDivisions: '33 มณฑล / เขต',
    scopeBrazilStates: '27 รัฐ / เขตสหพันธ์',
    scopeUkRegions: '12 แคว้น / ประเทศ',
    scopeFranceRegions: '13 แคว้น',
    scopeSpainCommunities: '19 แคว้นปกครองตนเอง',
    scopeRussiaSubjects: '83 เขตสหพันธรัฐ',
    scopeCanadaProvinces: '13 รัฐ / ดินแดน',
    scopeAustraliaStates: '8 รัฐ / ดินแดน',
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
    worldSearchPlaceholder: 'ค้นหาประเทศทั่วโลก เช่น อังกฤษ, ฝรั่งเศส, รัสเซีย, Canada...',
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
    recallPlaceholderUk: 'พิมพ์ชื่อแคว้นอังกฤษ / สหราชอาณาจักร เช่น ลอนดอน, Scotland, Wales...',
    recallPlaceholderFrance: 'พิมพ์ชื่อแคว้นของฝรั่งเศส เช่น ปารีส, นอร์ม็องดี, Brittany...',
    recallPlaceholderSpain: 'พิมพ์ชื่อแคว้นของสเปน เช่น มาดริด, คาตาโลเนีย, Andalusia...',
    recallPlaceholderRussia: 'พิมพ์ชื่อเขตสหพันธรัฐรัสเซีย เช่น มอสโก, ตาตาร์สถาน, Moscow, Siberia...',
    recallPlaceholderCanada: 'พิมพ์ชื่อรัฐ / ดินแดนของแคนาดา เช่น ออนแทรีโอ, ควิเบก, Yukon...',
    recallPlaceholderAustralia: 'พิมพ์ชื่อรัฐ / ดินแดนของออสเตรเลีย เช่น นิวเซาท์เวลส์, Victoria, Perth...',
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
    aboutTabChangelog: 'บันทึกการอัปเดต (0.0 – 0.9)',
    aboutDesc:
      'เว็บแอปแผนที่โลก 3 มิติเพื่อฝึกท่องจำภูมิศาสตร์ ครอบคลุม 13 ประเทศพร้อมฝึก (ไทย 77 · ลาว 18 · เมียนมา 14 · จีน 33 · บราซิล 27 · สหรัฐฯ 50+เมืองหลวง · ญี่ปุ่น 47 · อังกฤษ 12 · ฝรั่งเศส 13 · สเปน 19 · รัสเซีย 83 · แคนาดา 13 · ออสเตรเลีย 8) พร้อมแสดงอีก 164 ประเทศทั่วโลกเป็น "เร็ว ๆ นี้"',
    aboutDataTitle: 'แหล่งข้อมูลขอบเขตพื้นที่',
    aboutFontTitle: 'แบบอักษร (Typography)',
    changelogBtnLabel: 'อัปเดต (0.0 – 0.9)',
    closeBtn: 'ปิดหน้าต่าง',
  },
  en: {
    brandName: '7erra',
    brandTagline: 'Global 3D Cartographic Memory Studio',
    patchLabel: 'Patch 0.9',
    homeTitle: 'Home',
    homeSubtitle:
      'Global 3D World Atlas · Study 13 Countries (Thailand, Laos, Myanmar, China, Brazil, USA, Japan, UK, France, Spain, Russia, Canada, Australia) + 164 Coming Soon.',
    usernameLabel: 'Player Username',
    usernamePlaceholder: 'Enter username e.g. คุณภูมิศาสตร์...',
    welcomePrefix: 'Welcome,',
    countryWorld: 'World Map',
    countryThailand: 'Thailand',
    countryLaos: 'Laos',
    countryMyanmar: 'Myanmar',
    countryChina: 'China',
    countryBrazil: 'Brazil',
    countryUk: 'United Kingdom',
    countryFrance: 'France',
    countrySpain: 'Spain',
    countryRussia: 'Russia',
    countryCanada: 'Canada',
    countryAustralia: 'Australia',
    countryUsa: 'United States',
    countryJapan: 'Japan',
    worldAdminSummary: '13 Playable · 164 Coming Soon',
    thAdminSummary: '76 Provinces & 1 Special Admin',
    laAdminSummary: '17 Provinces & 1 Prefecture',
    mmAdminSummary: '7 States & 7 Regions (14 Divisions)',
    cnAdminSummary: '33 Provincial Divisions (6 Regions)',
    brAdminSummary: '26 States & 1 Federal District (27)',
    gbAdminSummary: '9 English Regions + Scotland, Wales & NI (12)',
    frAdminSummary: '13 Metropolitan Regions',
    esAdminSummary: '17 Autonomous Communities & 2 Cities (19)',
    ruAdminSummary: '83 Federal Subjects (7 Regions)',
    caAdminSummary: '10 Provinces & 3 Territories (13)',
    auAdminSummary: '6 States & 2 Mainland Territories (8)',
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
      'Click any emerald-green country (13 playable nations worldwide) to study now, or click any neutral country to preview "Coming Soon".',
    goToLaos: 'Laos · Go to Laos →',
    goToThailand: 'Thailand · Go to Thailand →',
    goToMyanmar: '← Myanmar · Go to Myanmar',
    launchWorldTitle: '3D World Map · All Countries Worldwide',
    launchWorldDesc:
      'True global layout: 13 unified-green playable countries + 164 countries marked Coming Soon.',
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
    launchUkTitle: 'United Kingdom · 12 Regions & Nations',
    launchUkDesc:
      '9 English regions plus Scotland, Wales, and Northern Ireland across 4 groups.',
    launchFranceTitle: 'France · 13 Metropolitan Regions',
    launchFranceDesc:
      'Île-de-France (Paris), Normandy, Brittany, Provence, Corsica & more.',
    launchSpainTitle: 'Spain · 19 Autonomous Communities & Cities',
    launchSpainDesc:
      'All 17 Autonomous Communities plus Ceuta and Melilla across 4 regions.',
    launchRussiaTitle: 'Russia · 83 Federal Subjects',
    launchRussiaDesc:
      '83 Republics, Oblasts, Krais & Federal Cities spanning Eurasia cleanly.',
    launchCanadaTitle: 'Canada · 13 Provinces & Territories',
    launchCanadaDesc:
      'All 10 Provinces (Ontario, Quebec, BC, etc.) & 3 Northern Territories.',
    launchAustraliaTitle: 'Australia · 8 States & Territories',
    launchAustraliaDesc:
      'All 6 Australian States plus ACT (Canberra) and Northern Territory.',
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
    ukTitle: 'United Kingdom',
    franceTitle: 'France',
    spainTitle: 'Spain',
    russiaTitle: 'Russia',
    canadaTitle: 'Canada',
    australiaTitle: 'Australia',
    usaTitle: 'United States',
    japanTitle: 'Japan',
    allDistrictsTitle: 'All Thailand Districts',
    allSubdistrictsNationalTitle: 'All Thailand Subdistricts',
    scopeWorld: '177 Countries Worldwide',
    scopeProvinces: 'Provinces',
    scopeDivisions: '14 Divisions',
    scopeChinaDivisions: '33 Divisions',
    scopeBrazilStates: '27 Units',
    scopeUkRegions: '12 Regions/Nations',
    scopeFranceRegions: '13 Regions',
    scopeSpainCommunities: '19 Communities',
    scopeRussiaSubjects: '83 Subjects',
    scopeCanadaProvinces: '13 Prov/Territories',
    scopeAustraliaStates: '8 States/Territories',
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
    worldSearchPlaceholder: 'Search world countries e.g. UK, France, Russia, ฝรั่งเศส...',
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
    recallPlaceholderUk: 'Type UK region/nation e.g. London, ลอนดอน, Scotland, Wales...',
    recallPlaceholderFrance: 'Type region e.g. Île-de-France, ปารีส, Normandy, Brittany...',
    recallPlaceholderSpain: 'Type community e.g. Madrid, มาดริด, Catalonia, คาตาโลเนีย...',
    recallPlaceholderRussia: 'Type subject e.g. Moscow, มอสโก, Tatarstan, Kamchatka...',
    recallPlaceholderCanada: 'Type province e.g. Ontario, ออนแทรีโอ, Quebec, ควิเบก...',
    recallPlaceholderAustralia: 'Type state e.g. New South Wales, นิวเซาท์เวลส์, Victoria...',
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
    aboutTabChangelog: 'Patch Notes (0.0 – 0.9)',
    aboutDesc:
      'A 3D interactive world geography studio covering 13 playable nations (Thailand 77, Laos 18/148, Myanmar 14, China 33, Brazil 27, USA 50 + Capitals, Japan 47, UK 12, France 13, Spain 19, Russia 83, Canada 13, Australia 8) surrounded by 164 countries marked Coming Soon.',
    aboutDataTitle: 'Boundary Data Attribution',
    aboutFontTitle: 'Typography',
    changelogBtnLabel: 'Notes (0.0 – 0.9)',
    closeBtn: 'Close',
  },
};
