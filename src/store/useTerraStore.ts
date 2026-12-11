import { create } from 'zustand';
import type {
  AllDistrictsDataset,
  AllSubdistrictItem,
  AllSubdistrictsDataset,
  AnswerLanguage,
  AppTheme,
  CityItem,
  CountryAdm1Dataset,
  CountryCode,
  DistrictItem,
  Language,
  LaosDataset,
  MapScope,
  ModeProgressRecord,
  ProvinceDataset,
  ProvinceItem,
  RegionFilter,
  SeparateProgressMap,
  StudyMode,
  SubdistrictItem,
  ThailandProvincesDataset,
  WorldCountryItem,
  WorldDataset,
} from '../types/geo';
import { cameraForBounds, computeWorldBounds } from '../utils/geoTo3d';
import { findMatchingCandidate } from '../utils/matching';
import {
  playClickSound,
  playErrorSound,
  playSelectSound,
  playSuccessSound,
  setSoundEnabled as setAudioSoundEnabled,
} from '../utils/sound';
import thProvincesJson from '../data/th-provinces.json';
import thAllDistrictsJson from '../data/th-all-districts.json';
import laosJson from '../data/laos.json';
import myanmarJson from '../data/myanmar.json';
import chinaJson from '../data/china.json';
import brazilJson from '../data/brazil.json';
import usaJson from '../data/usa.json';
import japanJson from '../data/japan.json';
import ukJson from '../data/uk.json';
import franceJson from '../data/france.json';
import spainJson from '../data/spain.json';
import canadaJson from '../data/canada.json';
import australiaJson from '../data/australia.json';
import russiaJson from '../data/russia.json';
import worldJson from '../data/world.json';
import th10Json from '../data/provinces/th-10.json';
import th11Json from '../data/provinces/th-11.json';

const THAILAND_DATA = thProvincesJson as unknown as ThailandProvincesDataset;
const ALL_DISTRICTS_DATA = thAllDistrictsJson as unknown as AllDistrictsDataset;
const LAOS_DATA = laosJson as unknown as LaosDataset;
const MYANMAR_DATA = myanmarJson as unknown as CountryAdm1Dataset;
const CHINA_DATA = chinaJson as unknown as CountryAdm1Dataset;
const BRAZIL_DATA = brazilJson as unknown as CountryAdm1Dataset;
const USA_DATA = usaJson as unknown as CountryAdm1Dataset;
const JAPAN_DATA = japanJson as unknown as CountryAdm1Dataset;
const UK_DATA = ukJson as unknown as CountryAdm1Dataset;
const FRANCE_DATA = franceJson as unknown as CountryAdm1Dataset;
const SPAIN_DATA = spainJson as unknown as CountryAdm1Dataset;
const CANADA_DATA = canadaJson as unknown as CountryAdm1Dataset;
const AUSTRALIA_DATA = australiaJson as unknown as CountryAdm1Dataset;
const RUSSIA_DATA = russiaJson as unknown as CountryAdm1Dataset;
const WORLD_DATA = worldJson as unknown as WorldDataset;

const PROVINCE_MODULES = import.meta.glob<{ default: ProvinceDataset }>(
  '../data/provinces/th-*.json',
);

const EAGER_PROVINCES: Record<string, ProvinceDataset> = {
  '10': th10Json as unknown as ProvinceDataset,
  '11': th11Json as unknown as ProvinceDataset,
};

const PROGRESS_KEY = '7erra_v05_progress';
const SETTINGS_KEY = '7erra_v06_settings';
const FONT_STEPS = [0.88, 0.94, 1.0, 1.1, 1.22];

interface PersistedSettings {
  username: string;
  fontScale: number;
  uiLang: Language;
  quizLang: AnswerLanguage;
  theme: AppTheme;
  autoFollow: boolean;
  strictSpelling: boolean;
  soundEnabled: boolean;
}

const DEFAULT_SETTINGS: PersistedSettings = {
  username: 'คุณภูมิศาสตร์',
  fontScale: 1.0,
  uiLang: 'th',
  quizLang: 'both',
  theme: 'dark',
  autoFollow: true,
  strictSpelling: false,
  soundEnabled: true,
};

function loadSettings(): PersistedSettings {
  try {
    const raw =
      localStorage.getItem(SETTINGS_KEY) ??
      localStorage.getItem('7erra_v05_settings');
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PersistedSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      fontScale: FONT_STEPS.includes(Number(parsed.fontScale))
        ? Number(parsed.fontScale)
        : 1.0,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(s: PersistedSettings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    // Ignore storage errors
  }
}

function loadProgress(): SeparateProgressMap {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as SeparateProgressMap) : {};
  } catch {
    return {};
  }
}

function saveProgress(progress: SeparateProgressMap) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors
  }
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function addUnique(arr: string[], id: string): string[] {
  return arr.includes(id) ? arr : [...arr, id];
}

function getRecord(map: SeparateProgressMap, key: string): ModeProgressRecord {
  return map[key] ?? { locateDone: [], recallDone: [] };
}

function buildLaosProvinceDataset(prov: ProvinceItem): ProvinceDataset {
  const districts = LAOS_DATA.districts.filter((d) => d.parentId === prov.code);
  return {
    meta: {
      countryCode: 'LA',
      provinceCode: prov.code,
      regionCode: prov.regionCode,
      regionName: prov.regionName,
      name: prov.name,
      motto: prov.motto,
      isSpecialAdmin: prov.isSpecialAdmin,
      districtType: prov.districtType,
      subdistrictType: prov.subdistrictType,
      version: LAOS_DATA.meta.version,
      districtCount: districts.length,
      subdistrictCount: 0,
      subdistrictShapeCount: 0,
      attribution: LAOS_DATA.meta.attribution,
    },
    districts,
    subdistricts: [],
    subdistrictShapes: [],
  };
}

export interface CameraPreset {
  id: number;
  target: [number, number, number];
  position: [number, number, number];
  span: number;
}

export type AboutTab = 'overview' | 'changelog';

export interface TerraState {
  country: CountryCode;
  thailandData: ThailandProvincesDataset;
  allDistrictsData: AllDistrictsDataset;
  allSubdistrictsData: AllSubdistrictsDataset | null;
  laosData: LaosDataset;
  myanmarData: CountryAdm1Dataset;
  chinaData: CountryAdm1Dataset;
  brazilData: CountryAdm1Dataset;
  usaData: CountryAdm1Dataset;
  japanData: CountryAdm1Dataset;
  ukData: CountryAdm1Dataset;
  franceData: CountryAdm1Dataset;
  spainData: CountryAdm1Dataset;
  canadaData: CountryAdm1Dataset;
  australiaData: CountryAdm1Dataset;
  russiaData: CountryAdm1Dataset;
  worldData: WorldDataset;
  provinceCache: Record<string, ProvinceDataset>;
  activeProvince: ProvinceDataset | null;
  loadingProvince: boolean;

  // Navigation & Home
  showHome: boolean;
  username: string;
  scope: MapScope;
  regionFilter: RegionFilter;
  worldFilter: 'all' | 'playable' | 'soon';
  focusedProvinceCode: string | null;
  focusedDistrictCode: string | null;

  // Settings & Preferences
  uiLang: Language;
  quizLang: AnswerLanguage;
  theme: AppTheme;
  fontScale: number;
  autoFollow: boolean;
  strictSpelling: boolean;
  soundEnabled: boolean;

  // Map UI & Modals
  mode: StudyMode;
  selectedId: string | null;
  hoveredId: string | null;
  hoveredCityId: string | null;
  neighborHovered: CountryCode | null;
  selectedComingSoon: WorldCountryItem | null;
  hoveredComingSoon: WorldCountryItem | null;
  isTopDown: boolean;
  showLabels: boolean;
  showMastery: boolean;
  mobileSheetOpen: boolean;
  aboutOpen: boolean;
  aboutTab: AboutTab;
  progressOpen: boolean;
  settingsOpen: boolean;
  tutorialOpen: boolean;
  searchQuery: string;
  cameraPreset: CameraPreset;

  // Locate (Click) Quiz
  locateQueue: string[];
  locateIndex: number;
  locateCorrectIds: string[];
  locateWrongFlashId: string | null;
  locateWrongCount: number;
  locateHintActive: boolean;
  locateStreak: number;
  locateLastStatus: 'none' | 'correct' | 'wrong' | 'skipped';

  // Recall (Type) Quiz
  recallFoundIds: string[];
  recallRevealedIds: string[];
  recallFeedback: { type: 'idle' | 'correct' | 'already' | 'wrong'; label?: string };
  recallStreak: number;

  // Separate Progress (Locate + Recall only)
  progress: SeparateProgressMap;

  // Actions
  setShowHome: (show: boolean) => void;
  setUsername: (name: string) => void;
  setCountry: (country: CountryCode, region?: RegionFilter) => void;
  setWorldFilter: (filter: 'all' | 'playable' | 'soon') => void;
  selectComingSoonCountry: (item: WorldCountryItem | null, flyTo?: boolean) => void;
  setHoveredComingSoon: (item: WorldCountryItem | null) => void;
  increaseFontScale: () => void;
  decreaseFontScale: () => void;
  setUiLang: (lang: Language) => void;
  setQuizLang: (lang: AnswerLanguage) => void;
  toggleTheme: () => void;
  setAutoFollow: (val: boolean) => void;
  setStrictSpelling: (val: boolean) => void;
  setSoundEnabled: (val: boolean) => void;

  setMode: (mode: StudyMode) => void;
  setRegionFilter: (region: RegionFilter) => void;
  enterWorldOverview: () => void;
  enterThailandOverview: (region?: RegionFilter) => void;
  enterLaosOverview: (region?: RegionFilter) => void;
  enterMyanmarOverview: (region?: RegionFilter) => void;
  enterChinaOverview: (region?: RegionFilter) => void;
  enterBrazilOverview: (region?: RegionFilter) => void;
  enterUsaOverview: (region?: RegionFilter) => void;
  enterUsaCapitals: (region?: RegionFilter) => void;
  enterJapanOverview: (region?: RegionFilter) => void;
  enterUkOverview: (region?: RegionFilter) => void;
  enterFranceOverview: (region?: RegionFilter) => void;
  enterSpainOverview: (region?: RegionFilter) => void;
  enterRussiaOverview: (region?: RegionFilter) => void;
  enterCanadaOverview: (region?: RegionFilter) => void;
  enterAustraliaOverview: (region?: RegionFilter) => void;
  enterAllDistricts: (region?: RegionFilter) => void;
  enterAllSubdistricts: (region?: RegionFilter) => Promise<void>;
  enterLaosDistricts: (region?: RegionFilter) => void;
  enterProvince: (provinceCode: string, startMode?: StudyMode) => Promise<void>;
  setScope: (scope: MapScope) => Promise<void>;
  focusDistrict: (districtCode: string | null, startMode?: StudyMode) => Promise<void>;
  focusSubdistrictFromNational: (sub: AllSubdistrictItem) => Promise<void>;

  setSelectedId: (id: string | null) => void;
  setHoveredId: (id: string | null) => void;
  setHoveredCityId: (id: string | null) => void;
  setNeighborHovered: (c: CountryCode | null) => void;
  setSearchQuery: (q: string) => void;
  toggleTopDown: () => void;
  toggleLabels: () => void;
  toggleMastery: () => void;
  setMobileSheetOpen: (open: boolean) => void;
  setAboutOpen: (open: boolean) => void;
  setAboutTab: (tab: AboutTab) => void;
  openChangelog: () => void;
  setProgressOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setTutorialOpen: (open: boolean) => void;
  openTutorialFromSettings: () => void;
  resetAllProgress: () => void;

  flyToCurrentScope: () => void;
  flyToEntity: (id: string) => void;

  startLocateSession: () => void;
  submitLocateClick: (clickedId: string) => void;
  skipLocateQuestion: () => void;
  activateLocateHint: () => void;
  submitRecallInput: (rawInput: string) => void;
  revealRemainingRecall: () => void;
  resetRecallSession: () => void;
  getCurrentProgressKey: () => string;
}

export function getActiveProvinceList(
  state: Pick<
    TerraState,
    | 'country'
    | 'thailandData'
    | 'laosData'
    | 'myanmarData'
    | 'chinaData'
    | 'brazilData'
    | 'usaData'
    | 'japanData'
    | 'ukData'
    | 'franceData'
    | 'spainData'
    | 'canadaData'
    | 'australiaData'
    | 'russiaData'
  >,
): ProvinceItem[] {
  if (state.country === 'WORLD') return [];
  if (state.country === 'LA') return state.laosData.provinces;
  if (state.country === 'MM') return state.myanmarData.provinces;
  if (state.country === 'CN') return state.chinaData.provinces;
  if (state.country === 'BR') return state.brazilData.provinces;
  if (state.country === 'US') return state.usaData.provinces;
  if (state.country === 'JP') return state.japanData.provinces;
  if (state.country === 'GB') return state.ukData.provinces;
  if (state.country === 'FR') return state.franceData.provinces;
  if (state.country === 'ES') return state.spainData.provinces;
  if (state.country === 'CA') return state.canadaData.provinces;
  if (state.country === 'AU') return state.australiaData.provinces;
  if (state.country === 'RU') return state.russiaData.provinces;
  return state.thailandData.provinces;
}

export function getActiveCityList(
  state: Pick<TerraState, 'country' | 'scope' | 'usaData'>,
): CityItem[] {
  // Show city markers strictly in US State Capitals mode (no clutter in other maps)
  if (state.country === 'US' && state.scope === 'capitals') {
    return state.usaData.cities;
  }
  return [];
}

export function getActiveDistrictList(
  state: Pick<
    TerraState,
    'country' | 'focusedProvinceCode' | 'activeProvince' | 'regionFilter' | 'allDistrictsData' | 'laosData'
  >,
): DistrictItem[] {
  if (state.country !== 'TH' && state.country !== 'LA') return [];
  if (state.focusedProvinceCode && state.activeProvince) {
    return state.activeProvince.districts;
  }
  const source =
    state.country === 'LA' ? state.laosData.districts : state.allDistrictsData.districts;
  if (state.regionFilter === 'all') return source;
  return source.filter((d) => d.regionCode === state.regionFilter);
}

export function getActiveSubdistrictList(
  state: Pick<
    TerraState,
    'country' | 'focusedProvinceCode' | 'focusedDistrictCode' | 'activeProvince' | 'regionFilter' | 'allSubdistrictsData'
  >,
): (SubdistrictItem | AllSubdistrictItem)[] {
  if (state.country !== 'TH') return [];
  if (state.focusedProvinceCode && state.activeProvince) {
    if (state.focusedDistrictCode) {
      return state.activeProvince.subdistricts.filter(
        (s) => s.districtCode === state.focusedDistrictCode,
      );
    }
    return state.activeProvince.subdistricts;
  }
  if (!state.allSubdistrictsData) return [];
  if (state.regionFilter === 'all') return state.allSubdistrictsData.subdistricts;
  return state.allSubdistrictsData.subdistricts.filter(
    (s) => s.regionCode === state.regionFilter,
  );
}

function getActiveIdsForQuiz(state: TerraState): string[] {
  if (state.country === 'WORLD') return [];
  if (
    state.scope === 'provinces' ||
    state.scope === 'capitals' ||
    state.country === 'US' ||
    state.country === 'JP' ||
    state.country === 'MM' ||
    state.country === 'CN' ||
    state.country === 'BR' ||
    state.country === 'GB' ||
    state.country === 'FR' ||
    state.country === 'ES' ||
    state.country === 'RU' ||
    state.country === 'CA' ||
    state.country === 'AU'
  ) {
    return getActiveProvinceList(state)
      .filter((p) => state.regionFilter === 'all' || p.regionCode === state.regionFilter)
      .map((p) => p.code);
  }
  if (state.scope === 'districts') {
    return getActiveDistrictList(state).map((d) => d.code);
  }
  return getActiveSubdistrictList(state).map((s) => s.code);
}

function persistSettingsFromState(s: TerraState) {
  saveSettings({
    username: s.username,
    fontScale: s.fontScale,
    uiLang: s.uiLang,
    quizLang: s.quizLang,
    theme: s.theme,
    autoFollow: s.autoFollow,
    strictSpelling: s.strictSpelling,
    soundEnabled: s.soundEnabled,
  });
}

const initSettings = loadSettings();
setAudioSoundEnabled(initSettings.soundEnabled);

const initialBounds = computeWorldBounds(
  WORLD_DATA.countries.map((c) => c.geometry),
  'WORLD',
);
const initialCam = cameraForBounds(
  initialBounds.center,
  initialBounds.span * 0.56,
  false,
);

export const useTerraStore = create<TerraState>((set, get) => ({
  country: 'WORLD',
  thailandData: THAILAND_DATA,
  allDistrictsData: ALL_DISTRICTS_DATA,
  allSubdistrictsData: null,
  laosData: LAOS_DATA,
  myanmarData: MYANMAR_DATA,
  chinaData: CHINA_DATA,
  brazilData: BRAZIL_DATA,
  usaData: USA_DATA,
  japanData: JAPAN_DATA,
  ukData: UK_DATA,
  franceData: FRANCE_DATA,
  spainData: SPAIN_DATA,
  canadaData: CANADA_DATA,
  australiaData: AUSTRALIA_DATA,
  russiaData: RUSSIA_DATA,
  worldData: WORLD_DATA,
  provinceCache: EAGER_PROVINCES,
  activeProvince: null,
  loadingProvince: false,

  showHome: true,
  username: initSettings.username,
  scope: 'provinces',
  regionFilter: 'all',
  worldFilter: 'all',
  focusedProvinceCode: null,
  focusedDistrictCode: null,

  uiLang: initSettings.uiLang,
  quizLang: initSettings.quizLang,
  theme: initSettings.theme,
  fontScale: initSettings.fontScale,
  autoFollow: initSettings.autoFollow,
  strictSpelling: initSettings.strictSpelling,
  soundEnabled: initSettings.soundEnabled,

  mode: 'explore',
  selectedId: null,
  hoveredId: null,
  hoveredCityId: null,
  neighborHovered: null,
  selectedComingSoon: null,
  hoveredComingSoon: null,
  isTopDown: false,
  showLabels: false,
  showMastery: false,
  mobileSheetOpen: false,
  aboutOpen: false,
  aboutTab: 'overview',
  progressOpen: false,
  settingsOpen: false,
  tutorialOpen: false,
  searchQuery: '',
  cameraPreset: { id: 1, ...initialCam },

  locateQueue: [],
  locateIndex: 0,
  locateCorrectIds: [],
  locateWrongFlashId: null,
  locateWrongCount: 0,
  locateHintActive: false,
  locateStreak: 0,
  locateLastStatus: 'none',

  recallFoundIds: [],
  recallRevealedIds: [],
  recallFeedback: { type: 'idle' },
  recallStreak: 0,

  progress: loadProgress(),

  getCurrentProgressKey: () => {
    const { country, scope, regionFilter, focusedProvinceCode, focusedDistrictCode } =
      get();
    if (country === 'WORLD') return 'world-overview';
    if (country === 'MM') {
      return regionFilter === 'all' ? 'mm-divisions' : `mm-region-${regionFilter}-divisions`;
    }
    if (country === 'CN') {
      return regionFilter === 'all' ? 'cn-divisions' : `cn-region-${regionFilter}-divisions`;
    }
    if (country === 'BR') {
      return regionFilter === 'all' ? 'br-states' : `br-region-${regionFilter}-states`;
    }
    if (country === 'GB') {
      return regionFilter === 'all' ? 'gb-regions' : `gb-region-${regionFilter}-regions`;
    }
    if (country === 'FR') {
      return regionFilter === 'all' ? 'fr-regions' : `fr-region-${regionFilter}-regions`;
    }
    if (country === 'ES') {
      return regionFilter === 'all' ? 'es-communities' : `es-region-${regionFilter}-communities`;
    }
    if (country === 'RU') {
      return regionFilter === 'all' ? 'ru-subjects' : `ru-region-${regionFilter}-subjects`;
    }
    if (country === 'CA') {
      return regionFilter === 'all' ? 'ca-provinces' : `ca-region-${regionFilter}-provinces`;
    }
    if (country === 'AU') {
      return regionFilter === 'all' ? 'au-states' : `au-region-${regionFilter}-states`;
    }
    if (country === 'US') {
      if (scope === 'capitals') {
        return regionFilter === 'all'
          ? 'us-capitals'
          : `us-region-${regionFilter}-capitals`;
      }
      return regionFilter === 'all' ? 'us-states' : `us-region-${regionFilter}-states`;
    }
    if (country === 'JP') {
      return regionFilter === 'all' ? 'jp-prefectures' : `jp-region-${regionFilter}-prefectures`;
    }
    if (country === 'LA') {
      if (scope === 'provinces') {
        return regionFilter === 'all'
          ? 'la-provinces'
          : `la-region-${regionFilter}-provinces`;
      }
      if (focusedProvinceCode) return `la-${focusedProvinceCode}-districts`;
      return regionFilter === 'all' ? 'la-districts' : `la-region-${regionFilter}-districts`;
    }
    if (scope === 'provinces') {
      return regionFilter === 'all' ? 'th-provinces' : `th-region-${regionFilter}-provinces`;
    }
    if (scope === 'districts') {
      if (focusedProvinceCode) return `th-${focusedProvinceCode}-districts`;
      return regionFilter === 'all' ? 'th-all-districts' : `th-region-${regionFilter}-districts`;
    }
    if (focusedProvinceCode) {
      if (focusedDistrictCode) {
        return `th-${focusedProvinceCode}-${focusedDistrictCode}-subdistricts`;
      }
      return `th-${focusedProvinceCode}-subdistricts`;
    }
    return regionFilter === 'all'
      ? 'th-all-subdistricts'
      : `th-region-${regionFilter}-subdistricts`;
  },

  setShowHome: (showHome) => {
    set({ showHome });
    if (!showHome) {
      get().flyToCurrentScope();
    }
  },

  setUsername: (username) => {
    set({ username });
    persistSettingsFromState(get());
  },

  setCountry: (country, region = 'all') => {
    if (country === 'WORLD') get().enterWorldOverview();
    else if (country === 'LA') get().enterLaosOverview(region);
    else if (country === 'MM') get().enterMyanmarOverview(region);
    else if (country === 'CN') get().enterChinaOverview(region);
    else if (country === 'BR') get().enterBrazilOverview(region);
    else if (country === 'GB') get().enterUkOverview(region);
    else if (country === 'FR') get().enterFranceOverview(region);
    else if (country === 'ES') get().enterSpainOverview(region);
    else if (country === 'RU') get().enterRussiaOverview(region);
    else if (country === 'CA') get().enterCanadaOverview(region);
    else if (country === 'AU') get().enterAustraliaOverview(region);
    else if (country === 'US') get().enterUsaOverview(region);
    else if (country === 'JP') get().enterJapanOverview(region);
    else get().enterThailandOverview(region);
  },

  setWorldFilter: (worldFilter) => set({ worldFilter }),

  selectComingSoonCountry: (item, flyTo = false) => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    set({
      selectedComingSoon: item,
      selectedId: null,
      ...(isMobile && item ? { mobileSheetOpen: true } : {}),
    });
    if (item) {
      playClickSound();
      if (flyTo) {
        const { center, span } = computeWorldBounds([item.geometry], 'WORLD');
        const gentleSpan = Math.max(span * 2.4, 240);
        const frame = cameraForBounds(center, gentleSpan, get().isTopDown);
        set((s) => ({
          cameraPreset: { id: s.cameraPreset.id + 1, ...frame },
        }));
      }
    }
  },

  setHoveredComingSoon: (hoveredComingSoon) => set({ hoveredComingSoon }),

  increaseFontScale: () => {
    const cur = get().fontScale;
    const idx = FONT_STEPS.indexOf(cur);
    const next = FONT_STEPS[Math.min(FONT_STEPS.length - 1, (idx === -1 ? 2 : idx) + 1)];
    set({ fontScale: next });
    persistSettingsFromState(get());
  },

  decreaseFontScale: () => {
    const cur = get().fontScale;
    const idx = FONT_STEPS.indexOf(cur);
    const next = FONT_STEPS[Math.max(0, (idx === -1 ? 2 : idx) - 1)];
    set({ fontScale: next });
    persistSettingsFromState(get());
  },

  setUiLang: (uiLang) => {
    set({ uiLang });
    persistSettingsFromState(get());
  },

  setQuizLang: (quizLang) => {
    set({ quizLang });
    persistSettingsFromState(get());
  },

  toggleTheme: () => {
    set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' }));
    persistSettingsFromState(get());
  },

  setAutoFollow: (autoFollow) => {
    set({ autoFollow });
    persistSettingsFromState(get());
  },

  setStrictSpelling: (strictSpelling) => {
    set({ strictSpelling });
    persistSettingsFromState(get());
  },

  setSoundEnabled: (soundEnabled) => {
    setAudioSoundEnabled(soundEnabled);
    set({ soundEnabled });
    persistSettingsFromState(get());
    if (soundEnabled) playClickSound();
  },

  setMode: (mode) => {
    if (get().country === 'WORLD' && mode !== 'explore') return;
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    set({
      mode,
      selectedId: null,
      selectedComingSoon: null,
      locateLastStatus: 'none',
      recallFeedback: { type: 'idle' },
      ...(isMobile && mode === 'recall' ? { mobileSheetOpen: true } : {}),
    });
    if (mode === 'locate') get().startLocateSession();
    if (mode === 'recall') get().resetRecallSession();
  },

  setRegionFilter: (regionFilter) => {
    set({
      regionFilter,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      selectedId: null,
      selectedComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterWorldOverview: () => {
    set({
      country: 'WORLD',
      showHome: false,
      mode: 'explore',
      scope: 'provinces',
      regionFilter: 'all',
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
  },

  enterThailandOverview: (region = 'all') => {
    set({
      country: 'TH',
      showHome: false,
      scope: 'provinces',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterLaosOverview: (region = 'all') => {
    set({
      country: 'LA',
      showHome: false,
      scope: 'provinces',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterMyanmarOverview: (region = 'all') => {
    set({
      country: 'MM',
      showHome: false,
      scope: 'provinces',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterChinaOverview: (region = 'all') => {
    set({
      country: 'CN',
      showHome: false,
      scope: 'provinces',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterBrazilOverview: (region = 'all') => {
    set({
      country: 'BR',
      showHome: false,
      scope: 'provinces',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterUkOverview: (region = 'all') => {
    set({
      country: 'GB',
      showHome: false,
      scope: 'provinces',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterFranceOverview: (region = 'all') => {
    set({
      country: 'FR',
      showHome: false,
      scope: 'provinces',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterSpainOverview: (region = 'all') => {
    set({
      country: 'ES',
      showHome: false,
      scope: 'provinces',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterRussiaOverview: (region = 'all') => {
    set({
      country: 'RU',
      showHome: false,
      scope: 'provinces',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterCanadaOverview: (region = 'all') => {
    set({
      country: 'CA',
      showHome: false,
      scope: 'provinces',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterAustraliaOverview: (region = 'all') => {
    set({
      country: 'AU',
      showHome: false,
      scope: 'provinces',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterUsaOverview: (region = 'all') => {
    set({
      country: 'US',
      showHome: false,
      scope: 'provinces',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterUsaCapitals: (region = 'all') => {
    set({
      country: 'US',
      showHome: false,
      scope: 'capitals',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterJapanOverview: (region = 'all') => {
    set({
      country: 'JP',
      showHome: false,
      scope: 'provinces',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterAllDistricts: (region = 'all') => {
    set({
      country: 'TH',
      showHome: false,
      scope: 'districts',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterAllSubdistricts: async (region = 'all') => {
    if (!get().allSubdistrictsData) {
      set({ loadingProvince: true });
      const mod = await import('../data/th-all-subdistricts.json');
      set({
        allSubdistrictsData: mod.default as unknown as AllSubdistrictsDataset,
        loadingProvince: false,
      });
    }
    set({
      country: 'TH',
      showHome: false,
      scope: 'subdistricts',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterLaosDistricts: (region = 'all') => {
    set({
      country: 'LA',
      showHome: false,
      scope: 'districts',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      activeProvince: null,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterProvince: async (provinceCode, startMode) => {
    if (
      provinceCode.startsWith('US-') ||
      provinceCode.startsWith('JP-') ||
      provinceCode.startsWith('MM-') ||
      provinceCode.startsWith('CN-') ||
      provinceCode.startsWith('BR-') ||
      provinceCode.startsWith('GB-') ||
      provinceCode.startsWith('FR-') ||
      provinceCode.startsWith('ES-') ||
      provinceCode.startsWith('RU-') ||
      provinceCode.startsWith('CA-') ||
      provinceCode.startsWith('AU-')
    ) {
      return;
    }

    if (provinceCode.startsWith('LA-')) {
      const laProv = LAOS_DATA.provinces.find((p) => p.code === provinceCode);
      if (!laProv) return;
      const ds = buildLaosProvinceDataset(laProv);
      set({
        country: 'LA',
        showHome: false,
        scope: 'districts',
        focusedProvinceCode: provinceCode,
        focusedDistrictCode: null,
        activeProvince: ds,
        selectedId: null,
        hoveredId: null,
        hoveredCityId: null,
        neighborHovered: null,
        selectedComingSoon: null,
        hoveredComingSoon: null,
        searchQuery: '',
        ...(startMode ? { mode: startMode } : {}),
      });
      get().flyToCurrentScope();
      const m = startMode ?? get().mode;
      if (m === 'locate') get().startLocateSession();
      if (m === 'recall') get().resetRecallSession();
      return;
    }

    let prov = get().provinceCache[provinceCode];
    if (!prov) {
      set({ loadingProvince: true });
      const key = `../data/provinces/th-${provinceCode}.json`;
      const loader = PROVINCE_MODULES[key];
      if (loader) {
        const mod = await loader();
        prov = mod.default;
        set((s) => ({
          provinceCache: { ...s.provinceCache, [provinceCode]: prov },
          loadingProvince: false,
        }));
      } else {
        set({ loadingProvince: false });
        return;
      }
    }

    set({
      country: 'TH',
      showHome: false,
      scope: 'districts',
      focusedProvinceCode: provinceCode,
      focusedDistrictCode: null,
      activeProvince: prov,
      selectedId: null,
      hoveredId: null,
      hoveredCityId: null,
      neighborHovered: null,
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
      ...(startMode ? { mode: startMode } : {}),
    });
    get().flyToCurrentScope();
    const m = startMode ?? get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  setScope: async (scope) => {
    const { country, regionFilter, focusedProvinceCode } = get();
    if (
      country === 'WORLD' ||
      country === 'JP' ||
      country === 'MM' ||
      country === 'CN' ||
      country === 'BR' ||
      country === 'GB' ||
      country === 'FR' ||
      country === 'ES' ||
      country === 'RU' ||
      country === 'CA' ||
      country === 'AU'
    ) {
      // Admin-1 / World only (no deeper drill-down)
      return;
    }
    if (country === 'US') {
      if (scope === 'capitals') {
        get().enterUsaCapitals(regionFilter);
      } else if (scope === 'provinces') {
        get().enterUsaOverview(regionFilter);
      }
      return;
    }
    if (scope === 'capitals') return;
    if (scope === 'provinces') {
      if (country === 'LA') get().enterLaosOverview(regionFilter);
      else get().enterThailandOverview(regionFilter);
      return;
    }
    if (scope === 'districts') {
      if (focusedProvinceCode) {
        set({
          scope: 'districts',
          focusedDistrictCode: null,
          selectedId: null,
          hoveredId: null,
          searchQuery: '',
        });
        get().flyToCurrentScope();
        const m = get().mode;
        if (m === 'locate') get().startLocateSession();
        if (m === 'recall') get().resetRecallSession();
      } else if (country === 'LA') {
        get().enterLaosDistricts(regionFilter);
      } else {
        get().enterAllDistricts(regionFilter);
      }
      return;
    }
    if (country !== 'TH') return;
    if (focusedProvinceCode) {
      set({
        scope: 'subdistricts',
        selectedId: null,
        hoveredId: null,
        searchQuery: '',
      });
      get().flyToCurrentScope();
      const m = get().mode;
      if (m === 'locate') get().startLocateSession();
      if (m === 'recall') get().resetRecallSession();
    } else {
      await get().enterAllSubdistricts(regionFilter);
    }
  },

  focusDistrict: async (districtCode, startMode) => {
    if (get().country !== 'TH') return;
    if (!districtCode) {
      set({
        scope: 'districts',
        focusedDistrictCode: null,
        selectedId: null,
        hoveredId: null,
      });
      get().flyToCurrentScope();
      const m = startMode ?? get().mode;
      if (m === 'locate') get().startLocateSession();
      if (m === 'recall') get().resetRecallSession();
      return;
    }

    const { focusedProvinceCode, allDistrictsData } = get();
    if (!focusedProvinceCode) {
      const dist = allDistrictsData.districts.find((d) => d.code === districtCode);
      if (dist) {
        await get().enterProvince(dist.parentId, startMode);
        set({
          scope: 'subdistricts',
          focusedDistrictCode: districtCode,
          selectedId: null,
          hoveredId: null,
          ...(startMode ? { mode: startMode } : {}),
        });
        get().flyToCurrentScope();
        const m = startMode ?? get().mode;
        if (m === 'locate') get().startLocateSession();
        if (m === 'recall') get().resetRecallSession();
        return;
      }
    }

    set({
      scope: 'subdistricts',
      focusedDistrictCode: districtCode,
      selectedId: null,
      hoveredId: null,
      ...(startMode ? { mode: startMode } : {}),
    });
    get().flyToCurrentScope();
    const m = startMode ?? get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  focusSubdistrictFromNational: async (sub) => {
    await get().enterProvince(sub.provinceCode, 'explore');
    set({
      scope: 'subdistricts',
      focusedDistrictCode: sub.districtCode,
      selectedId: sub.shapeId,
      hoveredId: null,
    });
    get().flyToCurrentScope();
  },

  setSelectedId: (selectedId) => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    const { autoFollow } = get();

    set({
      selectedId,
      selectedComingSoon: null,
      ...(isMobile && selectedId ? { mobileSheetOpen: true } : {}),
    });

    if (selectedId) {
      playSelectSound();
      if (autoFollow) {
        get().flyToEntity(selectedId);
      }
    }
  },

  setHoveredId: (hoveredId) => set({ hoveredId }),
  setHoveredCityId: (hoveredCityId) => set({ hoveredCityId }),
  setNeighborHovered: (neighborHovered) => set({ neighborHovered }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),

  toggleTopDown: () => {
    set((s) => ({ isTopDown: !s.isTopDown }));
    get().flyToCurrentScope();
  },

  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  toggleMastery: () => set((s) => ({ showMastery: !s.showMastery })),
  setMobileSheetOpen: (mobileSheetOpen) => set({ mobileSheetOpen }),
  setAboutOpen: (aboutOpen) => set({ aboutOpen }),
  setAboutTab: (aboutTab) => set({ aboutTab }),
  openChangelog: () => set({ aboutOpen: true, aboutTab: 'changelog' }),
  setProgressOpen: (progressOpen) => set({ progressOpen }),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
  setTutorialOpen: (tutorialOpen) => set({ tutorialOpen }),
  openTutorialFromSettings: () => set({ settingsOpen: false, tutorialOpen: true }),

  resetAllProgress: () => {
    const empty: SeparateProgressMap = {};
    saveProgress(empty);
    set({ progress: empty });
  },

  flyToCurrentScope: () => {
    const {
      country,
      scope,
      regionFilter,
      focusedProvinceCode,
      focusedDistrictCode,
      activeProvince,
      isTopDown,
      worldData,
    } = get();

    if (country === 'WORLD') {
      const geoms = worldData.countries.map((c) => c.geometry);
      const { center, span } = computeWorldBounds(geoms, 'WORLD');
      const frame = cameraForBounds(center, span * 0.56, isTopDown);
      set((s) => ({
        cameraPreset: { id: s.cameraPreset.id + 1, ...frame },
      }));
      return;
    }

    const provList = getActiveProvinceList(get());
    let geoms = provList.map((p) => p.geometry);
    let padFactor =
      country === 'LA'
        ? 0.8
        : country === 'MM'
          ? 0.78
          : country === 'CN'
            ? 0.66
            : country === 'BR'
              ? 0.74
              : country === 'GB'
                ? 0.8
                : country === 'FR'
                  ? 0.78
                  : country === 'ES'
                    ? 0.76
                    : country === 'CA'
                      ? 0.62
                      : country === 'AU'
                        ? 0.68
                        : country === 'RU'
                          ? 0.56
                          : country === 'US'
                            ? 0.58
                            : country === 'JP'
                              ? 0.78
                              : 0.72;

    if (
      scope === 'provinces' ||
      scope === 'capitals' ||
      country === 'US' ||
      country === 'JP' ||
      country === 'MM' ||
      country === 'CN' ||
      country === 'BR' ||
      country === 'GB' ||
      country === 'FR' ||
      country === 'ES' ||
      country === 'RU' ||
      country === 'CA' ||
      country === 'AU'
    ) {
      const filtered = provList
        .filter((p) => regionFilter === 'all' || p.regionCode === regionFilter)
        .map((p) => p.geometry);
      if (filtered.length > 0) geoms = filtered;
      if (regionFilter !== 'all') padFactor = 0.84;
    } else if (scope === 'districts') {
      if (focusedProvinceCode && activeProvince) {
        geoms = activeProvince.districts.map((d) => d.geometry);
        padFactor = 0.84;
      } else {
        const filtered = provList
          .filter((p) => regionFilter === 'all' || p.regionCode === regionFilter)
          .map((p) => p.geometry);
        if (filtered.length > 0) geoms = filtered;
        padFactor = regionFilter === 'all' ? (country === 'LA' ? 0.8 : 0.72) : 0.86;
      }
    } else if (scope === 'subdistricts') {
      if (focusedProvinceCode && activeProvince) {
        if (focusedDistrictCode) {
          const dist = activeProvince.districts.find(
            (d) => d.code === focusedDistrictCode,
          );
          if (dist) geoms = [dist.geometry];
          padFactor = 1.05;
        } else {
          geoms = activeProvince.districts.map((d) => d.geometry);
          padFactor = 0.84;
        }
      } else {
        const filtered = provList
          .filter((p) => regionFilter === 'all' || p.regionCode === regionFilter)
          .map((p) => p.geometry);
        if (filtered.length > 0) geoms = filtered;
        padFactor = regionFilter === 'all' ? 0.72 : 0.86;
      }
    }

    const { center, span } = computeWorldBounds(geoms, country);
    const frame = cameraForBounds(center, span * padFactor, isTopDown);
    set((s) => ({
      cameraPreset: { id: s.cameraPreset.id + 1, ...frame },
    }));
  },

  flyToEntity: (id) => {
    const {
      country,
      scope,
      activeProvince,
      allSubdistrictsData,
      isTopDown,
      cameraPreset,
      focusedProvinceCode,
    } = get();
    if (country === 'WORLD') return;
    let geom = null;

    if (
      scope === 'provinces' ||
      scope === 'capitals' ||
      country === 'US' ||
      country === 'JP' ||
      country === 'MM' ||
      country === 'CN' ||
      country === 'BR' ||
      country === 'GB' ||
      country === 'FR' ||
      country === 'ES' ||
      country === 'RU' ||
      country === 'CA' ||
      country === 'AU'
    ) {
      const p = getActiveProvinceList(get()).find((x) => x.code === id);
      if (p) geom = p.geometry;
    } else if (scope === 'districts') {
      const d = getActiveDistrictList(get()).find((x) => x.code === id);
      if (d) geom = d.geometry;
    } else if (scope === 'subdistricts') {
      if (focusedProvinceCode && activeProvince) {
        const s = activeProvince.subdistrictShapes.find((x) => x.shapeId === id);
        if (s) geom = s.geometry;
      } else if (allSubdistrictsData) {
        const s = allSubdistrictsData.shapes.find((x) => x.shapeId === id);
        if (s) geom = s.geometry;
      }
    }

    if (!geom) return;
    const { center, span } = computeWorldBounds([geom], country);
    const gentleSpan = Math.max(span * 3.8, cameraPreset.span * 0.74);
    const frame = cameraForBounds(center, gentleSpan, isTopDown);
    set((st) => ({
      cameraPreset: { id: st.cameraPreset.id + 1, ...frame },
    }));
  },

  startLocateSession: () => {
    const ids = getActiveIdsForQuiz(get());
    const key = get().getCurrentProgressKey();
    const doneSet = new Set(getRecord(get().progress, key).locateDone);
    const notDone = shuffleArray(ids.filter((id) => !doneSet.has(id)));
    const done = shuffleArray(ids.filter((id) => doneSet.has(id)));
    const queue = [...notDone, ...done];

    set({
      locateQueue: queue,
      locateIndex: 0,
      locateCorrectIds: [],
      locateWrongFlashId: null,
      locateWrongCount: 0,
      locateHintActive: false,
      locateStreak: 0,
      locateLastStatus: 'none',
    });
  },

  submitLocateClick: (clickedId) => {
    const {
      country,
      scope,
      focusedProvinceCode,
      activeProvince,
      allSubdistrictsData,
      locateQueue,
      locateIndex,
      locateCorrectIds,
      locateStreak,
      locateWrongCount,
      progress,
    } = get();
    if (locateIndex >= locateQueue.length) return;

    const targetCode = locateQueue[locateIndex];
    let isMatch = false;

    if (
      scope === 'provinces' ||
      scope === 'capitals' ||
      scope === 'districts' ||
      country === 'US' ||
      country === 'JP' ||
      country === 'MM' ||
      country === 'CN' ||
      country === 'BR' ||
      country === 'GB' ||
      country === 'FR' ||
      country === 'ES' ||
      country === 'RU' ||
      country === 'CA' ||
      country === 'AU'
    ) {
      isMatch = clickedId === targetCode;
    } else {
      const shapes =
        focusedProvinceCode && activeProvince
          ? activeProvince.subdistrictShapes
          : allSubdistrictsData?.shapes ?? [];
      const shape = shapes.find((s) => s.shapeId === clickedId);
      if (shape && shape.codes.includes(targetCode)) {
        isMatch = true;
      }
    }

    if (isMatch) {
      playSuccessSound();
      const key = get().getCurrentProgressKey();
      const rec = getRecord(progress, key);
      const updatedProgress: SeparateProgressMap = {
        ...progress,
        [key]: {
          ...rec,
          locateDone: addUnique(rec.locateDone, targetCode),
        },
      };
      saveProgress(updatedProgress);

      set({
        locateCorrectIds: [...locateCorrectIds, targetCode],
        locateIndex: locateIndex + 1,
        locateWrongFlashId: null,
        locateWrongCount: 0,
        locateHintActive: false,
        locateStreak: locateStreak + 1,
        locateLastStatus: 'correct',
        progress: updatedProgress,
      });
    } else {
      playErrorSound();
      const nextWrong = locateWrongCount + 1;
      set({
        locateWrongFlashId: clickedId,
        locateWrongCount: nextWrong,
        locateHintActive: nextWrong >= 2 ? true : get().locateHintActive,
        locateStreak: 0,
        locateLastStatus: 'wrong',
      });
      setTimeout(() => {
        if (get().locateWrongFlashId === clickedId) {
          set({ locateWrongFlashId: null });
        }
      }, 650);
    }
  },

  skipLocateQuestion: () => {
    const { locateQueue, locateIndex } = get();
    if (locateIndex >= locateQueue.length) return;
    set({
      locateIndex: locateIndex + 1,
      locateWrongCount: 0,
      locateHintActive: false,
      locateStreak: 0,
      locateLastStatus: 'skipped',
    });
  },

  activateLocateHint: () => set({ locateHintActive: true }),

  submitRecallInput: (rawInput) => {
    const {
      country,
      scope,
      usaData,
      recallFoundIds,
      recallStreak,
      progress,
      strictSpelling,
    } = get();
    const activeIds = new Set(getActiveIdsForQuiz(get()));

    interface RecallCand {
      id: string;
      nameTh: string;
      nameEn: string;
      aliases: string[];
      feedbackLabel?: string;
    }

    let candidates: RecallCand[] = [];
    if (country === 'US' && scope === 'capitals') {
      const stateLookup = new Map(usaData.provinces.map((p) => [p.code, p]));
      candidates = usaData.cities
        .filter((c) => activeIds.has(c.parentCode))
        .map((c) => {
          const st = stateLookup.get(c.parentCode);
          return {
            id: c.parentCode,
            nameTh: c.name.th,
            nameEn: c.name.en,
            aliases: c.aliases ?? [],
            feedbackLabel: st
              ? `${c.name.th}, ${st.name.th} (${c.name.en}, ${st.name.en})`
              : `${c.name.th} (${c.name.en})`,
          };
        });
    } else if (
      scope === 'provinces' ||
      country === 'US' ||
      country === 'JP' ||
      country === 'MM' ||
      country === 'CN' ||
      country === 'BR' ||
      country === 'GB' ||
      country === 'FR' ||
      country === 'ES' ||
      country === 'RU' ||
      country === 'CA' ||
      country === 'AU'
    ) {
      candidates = getActiveProvinceList(get())
        .filter((p) => activeIds.has(p.code))
        .map((p) => ({
          id: p.code,
          nameTh: p.name.th,
          nameEn: p.name.en,
          aliases: p.aliases,
        }));
    } else if (scope === 'districts') {
      candidates = getActiveDistrictList(get())
        .filter((d) => activeIds.has(d.code))
        .map((d) => ({
          id: d.code,
          nameTh: d.name.th,
          nameEn: d.name.en,
          aliases: d.aliases,
        }));
    } else {
      candidates = getActiveSubdistrictList(get())
        .filter((s) => activeIds.has(s.code))
        .map((s) => ({
          id: s.code,
          nameTh: s.name.th,
          nameEn: s.name.en,
          aliases: s.aliases,
        }));
    }

    const match = findMatchingCandidate(rawInput, candidates, strictSpelling);
    if (!match) {
      playErrorSound();
      set({
        recallFeedback: { type: 'wrong' },
        recallStreak: 0,
      });
      return;
    }

    const label = match.feedbackLabel ?? `${match.nameTh} (${match.nameEn})`;

    if (recallFoundIds.includes(match.id)) {
      playClickSound();
      set({
        recallFeedback: {
          type: 'already',
          label,
        },
      });
      return;
    }

    playSuccessSound();
    const key = get().getCurrentProgressKey();
    const rec = getRecord(progress, key);
    const updatedProgress: SeparateProgressMap = {
      ...progress,
      [key]: {
        ...rec,
        recallDone: addUnique(rec.recallDone, match.id),
      },
    };
    saveProgress(updatedProgress);

    set({
      recallFoundIds: [...recallFoundIds, match.id],
      recallFeedback: {
        type: 'correct',
        label,
      },
      recallStreak: recallStreak + 1,
      progress: updatedProgress,
    });
  },

  revealRemainingRecall: () => {
    const activeIds = getActiveIdsForQuiz(get());
    const found = new Set(get().recallFoundIds);
    set({ recallRevealedIds: activeIds.filter((id) => !found.has(id)) });
  },

  resetRecallSession: () =>
    set({
      recallFoundIds: [],
      recallRevealedIds: [],
      recallFeedback: { type: 'idle' },
      recallStreak: 0,
    }),
}));
