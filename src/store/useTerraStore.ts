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
  WorldProjection,
  WorldZoneFilter,
} from '../types/geo';
import {
  cameraForBounds,
  cameraForGlobeOverview,
  cameraForGlobeTarget,
  computeWorldBounds,
} from '../utils/geoTo3d';
import { findMatchingCandidate } from '../utils/matching';
import {
  playClickSound,
  playErrorSound,
  playSelectSound,
  playSuccessSound,
  setSoundEnabled as setAudioSoundEnabled,
} from '../utils/sound';
import worldJson from '../data/world.json';
import thProvincesJson from '../data/th-provinces.json';
import laosJson from '../data/laos.json';
import myanmarJson from '../data/myanmar.json';
import cambodiaJson from '../data/cambodia.json';
import malaysiaJson from '../data/malaysia.json';
import indonesiaJson from '../data/indonesia.json';
import vietnamJson from '../data/vietnam.json';
import philippinesJson from '../data/philippines.json';
import chinaJson from '../data/china.json';
import japanJson from '../data/japan.json';
import taiwanJson from '../data/taiwan.json';
import indiaJson from '../data/india.json';
import southKoreaJson from '../data/south_korea.json';
import saudiArabiaJson from '../data/saudi_arabia.json';
import ukJson from '../data/uk.json';
import franceJson from '../data/france.json';
import germanyJson from '../data/germany.json';
import italyJson from '../data/italy.json';
import spainJson from '../data/spain.json';
import polandJson from '../data/poland.json';
import russiaJson from '../data/russia.json';
import egyptJson from '../data/egypt.json';
import algeriaJson from '../data/algeria.json';
import nigeriaJson from '../data/nigeria.json';
import senegalJson from '../data/senegal.json';
import ethiopiaJson from '../data/ethiopia.json';
import tanzaniaJson from '../data/tanzania.json';
import zambiaJson from '../data/zambia.json';
import southAfricaJson from '../data/south_africa.json';
import usaJson from '../data/usa.json';
import canadaJson from '../data/canada.json';
import mexicoJson from '../data/mexico.json';
import brazilJson from '../data/brazil.json';
import argentinaJson from '../data/argentina.json';
import chileJson from '../data/chile.json';
import australiaJson from '../data/australia.json';

export type AnyCountryDataset =
  | ThailandProvincesDataset
  | LaosDataset
  | CountryAdm1Dataset;

const WORLD_DATA = worldJson as unknown as WorldDataset;

const INITIAL_COUNTRY_CACHE: Record<
  Exclude<CountryCode, 'WORLD'>,
  AnyCountryDataset
> = {
  TH: thProvincesJson as unknown as ThailandProvincesDataset,
  LA: laosJson as unknown as LaosDataset,
  MM: myanmarJson as unknown as CountryAdm1Dataset,
  KH: cambodiaJson as unknown as CountryAdm1Dataset,
  MY: malaysiaJson as unknown as CountryAdm1Dataset,
  ID: indonesiaJson as unknown as CountryAdm1Dataset,
  VN: vietnamJson as unknown as CountryAdm1Dataset,
  PH: philippinesJson as unknown as CountryAdm1Dataset,
  CN: chinaJson as unknown as CountryAdm1Dataset,
  JP: japanJson as unknown as CountryAdm1Dataset,
  TW: taiwanJson as unknown as CountryAdm1Dataset,
  IN: indiaJson as unknown as CountryAdm1Dataset,
  KR: southKoreaJson as unknown as CountryAdm1Dataset,
  SA: saudiArabiaJson as unknown as CountryAdm1Dataset,
  GB: ukJson as unknown as CountryAdm1Dataset,
  FR: franceJson as unknown as CountryAdm1Dataset,
  DE: germanyJson as unknown as CountryAdm1Dataset,
  IT: italyJson as unknown as CountryAdm1Dataset,
  ES: spainJson as unknown as CountryAdm1Dataset,
  PL: polandJson as unknown as CountryAdm1Dataset,
  RU: russiaJson as unknown as CountryAdm1Dataset,
  EG: egyptJson as unknown as CountryAdm1Dataset,
  DZ: algeriaJson as unknown as CountryAdm1Dataset,
  NG: nigeriaJson as unknown as CountryAdm1Dataset,
  SN: senegalJson as unknown as CountryAdm1Dataset,
  ET: ethiopiaJson as unknown as CountryAdm1Dataset,
  TZ: tanzaniaJson as unknown as CountryAdm1Dataset,
  ZM: zambiaJson as unknown as CountryAdm1Dataset,
  ZA: southAfricaJson as unknown as CountryAdm1Dataset,
  US: usaJson as unknown as CountryAdm1Dataset,
  CA: canadaJson as unknown as CountryAdm1Dataset,
  MX: mexicoJson as unknown as CountryAdm1Dataset,
  BR: brazilJson as unknown as CountryAdm1Dataset,
  AR: argentinaJson as unknown as CountryAdm1Dataset,
  CL: chileJson as unknown as CountryAdm1Dataset,
  AU: australiaJson as unknown as CountryAdm1Dataset,
};

const PROVINCE_MODULES = import.meta.glob<{ default: ProvinceDataset }>(
  '../data/provinces/th-*.json',
);

const COUNTRY_PAD_FACTOR: Record<Exclude<CountryCode, 'WORLD'>, number> = {
  TH: 0.72,
  LA: 0.8,
  MM: 0.78,
  KH: 0.8,
  MY: 0.72,
  ID: 0.62,
  VN: 0.76,
  PH: 0.76,
  CN: 0.66,
  JP: 0.78,
  TW: 0.82,
  IN: 0.72,
  KR: 0.8,
  SA: 0.74,
  GB: 0.8,
  FR: 0.78,
  DE: 0.8,
  IT: 0.78,
  ES: 0.76,
  PL: 0.78,
  RU: 0.56,
  EG: 0.76,
  DZ: 0.72,
  NG: 0.76,
  SN: 0.78,
  ET: 0.76,
  TZ: 0.76,
  ZM: 0.76,
  ZA: 0.74,
  US: 0.58,
  CA: 0.62,
  MX: 0.72,
  BR: 0.74,
  AR: 0.74,
  CL: 0.72,
  AU: 0.68,
};

const COUNTRY_PROGRESS_PREFIX: Record<Exclude<CountryCode, 'WORLD'>, string> = {
  TH: 'th-provinces',
  LA: 'la-provinces',
  MM: 'mm-divisions',
  KH: 'kh-provinces',
  MY: 'my-states',
  ID: 'id-provinces',
  VN: 'vn-provinces',
  PH: 'ph-regions',
  CN: 'cn-divisions',
  JP: 'jp-prefectures',
  TW: 'tw-divisions',
  IN: 'in-states',
  KR: 'kr-divisions',
  SA: 'sa-regions',
  GB: 'gb-regions',
  FR: 'fr-regions',
  DE: 'de-states',
  IT: 'it-regions',
  ES: 'es-communities',
  PL: 'pl-voivodeships',
  RU: 'ru-subjects',
  EG: 'eg-governorates',
  DZ: 'dz-provinces',
  NG: 'ng-states',
  SN: 'sn-regions',
  ET: 'et-states',
  TZ: 'tz-regions',
  ZM: 'zm-provinces',
  ZA: 'za-provinces',
  US: 'us-states',
  CA: 'ca-provinces',
  MX: 'mx-states',
  BR: 'br-states',
  AR: 'ar-provinces',
  CL: 'cl-regions',
  AU: 'au-states',
};

const GLOBE_ZONE_CAMERA: Record<WorldZoneFilter, [number, number, number]> = {
  all: [96, 18, 600],
  Asia: [98, 26, 440],
  Europe: [14, 50, 410],
  'North America': [-98, 39, 445],
  'South America': [-60, -18, 435],
  Africa: [20, 4, 445],
  Oceania: [140, -24, 435],
};

const PROGRESS_KEY = '7erra_v05_progress';
const SETTINGS_KEY = '7erra_v10_settings';
const FONT_STEPS = [0.88, 0.94, 1.0, 1.1, 1.22];

interface PersistedSettings {
  username: string;
  fontScale: number;
  uiLang: Language;
  quizLang: AnswerLanguage;
  theme: AppTheme;
  worldProjection: WorldProjection;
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
  worldProjection: 'globe',
  autoFollow: true,
  strictSpelling: false,
  soundEnabled: true,
};

function loadSettings(): PersistedSettings {
  try {
    const raw =
      localStorage.getItem(SETTINGS_KEY) ??
      localStorage.getItem('7erra_v06_settings') ??
      localStorage.getItem('7erra_v05_settings');
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PersistedSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      fontScale: FONT_STEPS.includes(Number(parsed.fontScale))
        ? Number(parsed.fontScale)
        : 1.0,
      worldProjection: parsed.worldProjection === 'flat' ? 'flat' : 'globe',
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

function buildLaosProvinceDataset(
  laosData: LaosDataset,
  prov: ProvinceItem,
): ProvinceDataset {
  const districts = laosData.districts.filter((d) => d.parentId === prov.code);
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
      version: laosData.meta.version,
      districtCount: districts.length,
      subdistrictCount: 0,
      subdistrictShapeCount: 0,
      attribution: laosData.meta.attribution,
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
  worldData: WorldDataset;
  countryCache: Partial<Record<Exclude<CountryCode, 'WORLD'>, AnyCountryDataset>>;
  allDistrictsData: AllDistrictsDataset | null;
  allSubdistrictsData: AllSubdistrictsDataset | null;
  provinceCache: Record<string, ProvinceDataset>;
  activeProvince: ProvinceDataset | null;
  loadingCountry: boolean;
  loadingProvince: boolean;

  // Navigation & Home
  showHome: boolean;
  username: string;
  scope: MapScope;
  regionFilter: RegionFilter;
  worldProjection: WorldProjection;
  worldFilter: 'all' | 'playable' | 'soon';
  worldZoneFilter: WorldZoneFilter;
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
  ensureCountryLoaded: (code: Exclude<CountryCode, 'WORLD'>) => Promise<AnyCountryDataset>;
  ensureAllDistrictsLoaded: () => Promise<AllDistrictsDataset>;
  setShowHome: (show: boolean) => void;
  setUsername: (name: string) => void;
  setWorldProjection: (proj: WorldProjection) => void;
  toggleWorldProjection: () => void;
  setCountry: (
    country: CountryCode,
    region?: RegionFilter,
    initialScope?: MapScope,
  ) => Promise<void>;
  setWorldFilter: (filter: 'all' | 'playable' | 'soon') => void;
  setWorldZoneFilter: (zone: WorldZoneFilter) => void;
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
  enterWorldOverview: (proj?: WorldProjection, initialScope?: MapScope) => void;
  enterWorldCapitals: (zone?: WorldZoneFilter) => void;
  enterThailandOverview: (region?: RegionFilter) => Promise<void>;
  enterLaosOverview: (region?: RegionFilter) => Promise<void>;
  enterUsaOverview: (region?: RegionFilter) => Promise<void>;
  enterUsaCapitals: (region?: RegionFilter) => Promise<void>;
  enterAllDistricts: (region?: RegionFilter) => Promise<void>;
  enterAllSubdistricts: (region?: RegionFilter) => Promise<void>;
  enterLaosDistricts: (region?: RegionFilter) => Promise<void>;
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

export function getActiveCountryDataset(
  state: Pick<TerraState, 'country' | 'countryCache'>,
): AnyCountryDataset | null {
  if (state.country === 'WORLD') return null;
  return state.countryCache[state.country] ?? null;
}

export function getActiveWorldCountryList(
  state: Pick<TerraState, 'worldData' | 'worldFilter' | 'worldZoneFilter'>,
): WorldCountryItem[] {
  return state.worldData.countries.filter((c) => {
    if (state.worldFilter === 'playable' && !c.playableCode) return false;
    if (state.worldFilter === 'soon' && c.playableCode) return false;
    if (state.worldZoneFilter !== 'all' && c.continent.en !== state.worldZoneFilter) {
      return false;
    }
    return true;
  });
}

export function getActiveProvinceList(
  state: Pick<TerraState, 'country' | 'countryCache'>,
): ProvinceItem[] {
  if (state.country === 'WORLD') return [];
  return state.countryCache[state.country]?.provinces ?? [];
}

export function getActiveCityList(
  state: Pick<
    TerraState,
    | 'country'
    | 'scope'
    | 'countryCache'
    | 'worldData'
    | 'worldFilter'
    | 'worldZoneFilter'
  >,
): CityItem[] {
  if (state.scope !== 'capitals') return [];
  if (state.country === 'WORLD') {
    return getActiveWorldCountryList(state)
      .filter((c) => c.capital)
      .map((c) => ({
        id: `wcap-${c.code}`,
        countryCode: 'WORLD',
        parentCode: c.code,
        name: { th: c.capital!.th, en: c.capital!.en },
        lonLat: c.capital!.lonLat,
        isCapital: true,
        aliases: [
          ...c.capital!.aliases,
          `${c.capital!.en.toLowerCase()}, ${c.name.en.toLowerCase()}`,
          `${c.capital!.th}, ${c.name.th}`,
        ],
      }));
  }
  return state.countryCache[state.country]?.cities ?? [];
}

export function getActiveDistrictList(
  state: Pick<
    TerraState,
    | 'country'
    | 'focusedProvinceCode'
    | 'activeProvince'
    | 'regionFilter'
    | 'allDistrictsData'
    | 'countryCache'
  >,
): DistrictItem[] {
  if (state.country !== 'TH' && state.country !== 'LA') return [];
  if (state.focusedProvinceCode && state.activeProvince) {
    return state.activeProvince.districts;
  }
  const source =
    state.country === 'LA'
      ? (state.countryCache.LA as LaosDataset | undefined)?.districts ?? []
      : state.allDistrictsData?.districts ?? [];
  if (state.regionFilter === 'all') return source;
  return source.filter((d) => d.regionCode === state.regionFilter);
}

export function getActiveSubdistrictList(
  state: Pick<
    TerraState,
    | 'country'
    | 'focusedProvinceCode'
    | 'focusedDistrictCode'
    | 'activeProvince'
    | 'regionFilter'
    | 'allSubdistrictsData'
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
  if (state.country === 'WORLD') {
    return getActiveWorldCountryList(state).map((c) => c.code);
  }
  if (
    state.scope === 'provinces' ||
    state.scope === 'capitals' ||
    (state.country !== 'TH' && state.country !== 'LA')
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
    worldProjection: s.worldProjection,
    autoFollow: s.autoFollow,
    strictSpelling: s.strictSpelling,
    soundEnabled: s.soundEnabled,
  });
}

const initSettings = loadSettings();
setAudioSoundEnabled(initSettings.soundEnabled);

const initialGlobeCam =
  initSettings.worldProjection === 'globe'
    ? cameraForGlobeOverview()
    : (() => {
        const b = computeWorldBounds(
          WORLD_DATA.countries.map((c) => c.geometry),
          'WORLD',
        );
        return cameraForBounds(b.center, b.span * 0.56, false);
      })();

export const useTerraStore = create<TerraState>((set, get) => ({
  country: 'WORLD',
  worldData: WORLD_DATA,
  countryCache: INITIAL_COUNTRY_CACHE,
  allDistrictsData: null,
  allSubdistrictsData: null,
  provinceCache: {},
  activeProvince: null,
  loadingCountry: false,
  loadingProvince: false,

  showHome: true,
  username: initSettings.username,
  scope: 'provinces',
  regionFilter: 'all',
  worldProjection: initSettings.worldProjection,
  worldFilter: 'all',
  worldZoneFilter: 'all',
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
  cameraPreset: { id: 1, ...initialGlobeCam },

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

  ensureCountryLoaded: async (code) => {
    const existing = get().countryCache[code] ?? INITIAL_COUNTRY_CACHE[code];
    return existing;
  },

  ensureAllDistrictsLoaded: async () => {
    const existing = get().allDistrictsData;
    if (existing) return existing;
    const mod = await import('../data/th-all-districts.json');
    const dataset = mod.default as unknown as AllDistrictsDataset;
    set({ allDistrictsData: dataset });
    return dataset;
  },

  getCurrentProgressKey: () => {
    const {
      country,
      scope,
      regionFilter,
      worldFilter,
      worldZoneFilter,
      focusedProvinceCode,
      focusedDistrictCode,
    } = get();

    if (country === 'WORLD') {
      const kind = scope === 'capitals' ? 'capitals' : 'countries';
      if (worldZoneFilter !== 'all') {
        return `world-zone-${worldZoneFilter}-${kind}`;
      }
      if (worldFilter === 'playable') {
        return `world-playable-${kind}`;
      }
      return `world-${kind}`;
    }

    if (scope === 'capitals') {
      const cc = country.toLowerCase();
      return regionFilter === 'all'
        ? `${cc}-capitals`
        : `${cc}-region-${regionFilter}-capitals`;
    }

    if (country === 'LA') {
      if (scope === 'districts') {
        if (focusedProvinceCode) return `la-${focusedProvinceCode}-districts`;
        return regionFilter === 'all'
          ? 'la-districts'
          : `la-region-${regionFilter}-districts`;
      }
      return regionFilter === 'all'
        ? 'la-provinces'
        : `la-region-${regionFilter}-provinces`;
    }

    if (country === 'TH') {
      if (scope === 'districts') {
        if (focusedProvinceCode) return `th-${focusedProvinceCode}-districts`;
        return regionFilter === 'all'
          ? 'th-all-districts'
          : `th-region-${regionFilter}-districts`;
      }
      if (scope === 'subdistricts') {
        if (focusedProvinceCode) {
          if (focusedDistrictCode) {
            return `th-${focusedProvinceCode}-${focusedDistrictCode}-subdistricts`;
          }
          return `th-${focusedProvinceCode}-subdistricts`;
        }
        return regionFilter === 'all'
          ? 'th-all-subdistricts'
          : `th-region-${regionFilter}-subdistricts`;
      }
    }

    const prefix = COUNTRY_PROGRESS_PREFIX[country];
    if (regionFilter === 'all') return prefix;
    const suffix = prefix.split('-').slice(1).join('-');
    return `${country.toLowerCase()}-region-${regionFilter}-${suffix}`;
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

  setWorldProjection: (worldProjection) => {
    set({ worldProjection });
    persistSettingsFromState(get());
    if (get().country === 'WORLD') {
      get().flyToCurrentScope();
    }
  },

  toggleWorldProjection: () => {
    const next = get().worldProjection === 'globe' ? 'flat' : 'globe';
    get().setWorldProjection(next);
  },

  setCountry: async (country, region = 'all', initialScope = 'provinces') => {
    if (country === 'WORLD') {
      get().enterWorldOverview(undefined, initialScope);
      return;
    }
    await get().ensureCountryLoaded(country);
    const validScope: MapScope =
      initialScope === 'capitals'
        ? 'capitals'
        : initialScope === 'districts' && (country === 'TH' || country === 'LA')
          ? 'districts'
          : initialScope === 'subdistricts' && country === 'TH'
            ? 'subdistricts'
            : 'provinces';

    set({
      country,
      showHome: false,
      scope: validScope,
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

  setWorldFilter: (worldFilter) => {
    set({ worldFilter, selectedId: null, selectedComingSoon: null });
    const m = get().mode;
    if (get().country === 'WORLD') {
      if (m === 'locate') get().startLocateSession();
      if (m === 'recall') get().resetRecallSession();
    }
  },

  setWorldZoneFilter: (worldZoneFilter) => {
    set({ worldZoneFilter, selectedId: null, selectedComingSoon: null });
    if (get().country === 'WORLD') {
      get().flyToCurrentScope();
      const m = get().mode;
      if (m === 'locate') get().startLocateSession();
      if (m === 'recall') get().resetRecallSession();
    }
  },

  selectComingSoonCountry: (item, flyTo = false) => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    const { country, mode, worldProjection } = get();
    if (country === 'WORLD' && mode === 'locate' && item) {
      get().submitLocateClick(item.code);
      return;
    }
    set({
      selectedComingSoon: item,
      selectedId: item ? item.code : null,
      ...(isMobile && item ? { mobileSheetOpen: true } : {}),
    });
    if (item) {
      playClickSound();
      if (flyTo) {
        if (worldProjection === 'globe' && country === 'WORLD') {
          const frame = cameraForGlobeTarget(
            item.centroid[0],
            item.centroid[1],
            460,
          );
          set((s) => ({
            cameraPreset: { id: s.cameraPreset.id + 1, ...frame },
          }));
        } else {
          const { center, span } = computeWorldBounds([item.geometry], 'WORLD');
          const gentleSpan = Math.max(span * 2.4, 240);
          const frame = cameraForBounds(center, gentleSpan, get().isTopDown);
          set((s) => ({
            cameraPreset: { id: s.cameraPreset.id + 1, ...frame },
          }));
        }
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

  enterWorldOverview: (proj, initialScope = 'provinces') => {
    if (proj && proj !== get().worldProjection) {
      set({ worldProjection: proj });
      persistSettingsFromState(get());
    }
    set({
      country: 'WORLD',
      showHome: false,
      scope: initialScope === 'capitals' ? 'capitals' : 'provinces',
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
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterWorldCapitals: (zone = 'all') => {
    set({
      country: 'WORLD',
      showHome: false,
      scope: 'capitals',
      worldZoneFilter: zone,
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
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterThailandOverview: async (region = 'all') => {
    await get().setCountry('TH', region, 'provinces');
  },

  enterLaosOverview: async (region = 'all') => {
    await get().setCountry('LA', region, 'provinces');
  },

  enterUsaOverview: async (region = 'all') => {
    await get().setCountry('US', region, 'provinces');
  },

  enterUsaCapitals: async (region = 'all') => {
    await get().setCountry('US', region, 'capitals');
  },

  enterAllDistricts: async (region = 'all') => {
    await Promise.all([
      get().ensureCountryLoaded('TH'),
      get().ensureAllDistrictsLoaded(),
    ]);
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
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterAllSubdistricts: async (region = 'all') => {
    await get().ensureCountryLoaded('TH');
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
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterLaosDistricts: async (region = 'all') => {
    await get().ensureCountryLoaded('LA');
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
      selectedComingSoon: null,
      hoveredComingSoon: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterProvince: async (provinceCode, startMode) => {
    if (provinceCode.startsWith('LA-')) {
      const laData = (await get().ensureCountryLoaded('LA')) as LaosDataset;
      const laProv = laData.provinces.find((p) => p.code === provinceCode);
      if (!laProv) return;
      const ds = buildLaosProvinceDataset(laData, laProv);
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

    if (!/^\d{2}$/.test(provinceCode)) return;
    await get().ensureCountryLoaded('TH');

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
    if (country === 'WORLD') {
      if (scope === 'capitals') {
        get().enterWorldOverview(undefined, 'capitals');
      } else if (scope === 'provinces') {
        get().enterWorldOverview(undefined, 'provinces');
      }
      return;
    }

    if (country !== 'TH' && country !== 'LA') {
      if (scope === 'capitals' || scope === 'provinces') {
        await get().setCountry(country, regionFilter, scope);
      }
      return;
    }

    if (scope === 'capitals') {
      await get().setCountry(country, regionFilter, 'capitals');
      return;
    }

    if (scope === 'provinces') {
      if (country === 'LA') await get().enterLaosOverview(regionFilter);
      else await get().enterThailandOverview(regionFilter);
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
        await get().enterLaosDistricts(regionFilter);
      } else {
        await get().enterAllDistricts(regionFilter);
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

    const { focusedProvinceCode } = get();
    if (!focusedProvinceCode) {
      const allDist = await get().ensureAllDistrictsLoaded();
      const dist = allDist.districts.find((d) => d.code === districtCode);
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
      worldProjection,
      worldZoneFilter,
      focusedProvinceCode,
      focusedDistrictCode,
      activeProvince,
      isTopDown,
      worldData,
    } = get();

    if (country === 'WORLD') {
      if (worldProjection === 'globe') {
        const [lon, lat, dist] = GLOBE_ZONE_CAMERA[worldZoneFilter];
        const frame =
          worldZoneFilter === 'all'
            ? cameraForGlobeOverview()
            : cameraForGlobeTarget(lon, lat, dist);
        set((s) => ({
          cameraPreset: { id: s.cameraPreset.id + 1, ...frame },
        }));
        return;
      }
      const list = getActiveWorldCountryList(get());
      const geoms = (list.length > 0 ? list : worldData.countries).map((c) => c.geometry);
      const { center, span } = computeWorldBounds(geoms, 'WORLD');
      const pad = worldZoneFilter === 'all' ? 0.56 : 0.72;
      const frame = cameraForBounds(center, span * pad, isTopDown);
      set((s) => ({
        cameraPreset: { id: s.cameraPreset.id + 1, ...frame },
      }));
      return;
    }

    const provList = getActiveProvinceList(get());
    let geoms = provList.map((p) => p.geometry);
    let padFactor = COUNTRY_PAD_FACTOR[country] ?? 0.72;

    if (
      scope === 'provinces' ||
      scope === 'capitals' ||
      (country !== 'TH' && country !== 'LA')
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
      worldData,
      worldProjection,
      activeProvince,
      allSubdistrictsData,
      isTopDown,
      cameraPreset,
      focusedProvinceCode,
    } = get();

    if (country === 'WORLD') {
      const wc = worldData.countries.find((x) => x.code === id || x.playableCode === id);
      if (!wc) return;
      if (worldProjection === 'globe') {
        const frame = cameraForGlobeTarget(wc.centroid[0], wc.centroid[1], 450);
        set((st) => ({
          cameraPreset: { id: st.cameraPreset.id + 1, ...frame },
        }));
      } else {
        const { center, span } = computeWorldBounds([wc.geometry], 'WORLD');
        const gentleSpan = Math.max(span * 2.5, 220);
        const frame = cameraForBounds(center, gentleSpan, isTopDown);
        set((st) => ({
          cameraPreset: { id: st.cameraPreset.id + 1, ...frame },
        }));
      }
      return;
    }

    let geom = null;
    if (
      scope === 'provinces' ||
      scope === 'capitals' ||
      (country !== 'TH' && country !== 'LA')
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
      country === 'WORLD' ||
      scope === 'provinces' ||
      scope === 'capitals' ||
      scope === 'districts' ||
      (country !== 'TH' && country !== 'LA')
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
    if (country === 'WORLD') {
      const list = getActiveWorldCountryList(get()).filter((c) => activeIds.has(c.code));
      if (scope === 'capitals') {
        candidates = list
          .filter((c) => c.capital)
          .map((c) => ({
            id: c.code,
            nameTh: c.capital!.th,
            nameEn: c.capital!.en,
            aliases: c.capital!.aliases,
            feedbackLabel: `${c.capital!.th}, ${c.name.th} (${c.capital!.en}, ${c.name.en})`,
          }));
      } else {
        candidates = list.map((c) => ({
          id: c.code,
          nameTh: c.name.th,
          nameEn: c.name.en,
          aliases: [c.code.toLowerCase()],
        }));
      }
    } else if (scope === 'capitals') {
      const provList = getActiveProvinceList(get());
      const stateLookup = new Map(provList.map((p) => [p.code, p]));
      const cityList = getActiveCityList(get());
      candidates = cityList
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
      (country !== 'TH' && country !== 'LA')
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
