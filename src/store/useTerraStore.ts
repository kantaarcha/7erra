import { create } from 'zustand';
import type {
  AnswerLanguage,
  AppTheme,
  CentralDistrictsDataset,
  CountryCode,
  DistrictFilter,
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
  ThailandProvincesDataset,
} from '../types/geo';
import { cameraForBounds, computeWorldBounds } from '../utils/geoTo3d';
import { findMatchingCandidate } from '../utils/matching';
import thProvincesJson from '../data/th-provinces.json';
import thCentralDistrictsJson from '../data/th-central-districts.json';
import laosJson from '../data/laos.json';
import th10Json from '../data/provinces/th-10.json';
import th11Json from '../data/provinces/th-11.json';

const THAILAND_DATA = thProvincesJson as unknown as ThailandProvincesDataset;
const CENTRAL_DISTRICTS_DATA =
  thCentralDistrictsJson as unknown as CentralDistrictsDataset;
const LAOS_DATA = laosJson as unknown as LaosDataset;

const PROVINCE_MODULES = import.meta.glob<{ default: ProvinceDataset }>(
  '../data/provinces/th-*.json',
);

const EAGER_PROVINCES: Record<string, ProvinceDataset> = {
  '10': th10Json as unknown as ProvinceDataset,
  '11': th11Json as unknown as ProvinceDataset,
};

const PROGRESS_KEY = '7erra_v03_progress';
const SETTINGS_KEY = '7erra_v03_settings';
const FONT_STEPS = [0.88, 0.94, 1.0, 1.1, 1.22];

interface PersistedSettings {
  username: string;
  fontScale: number;
  uiLang: Language;
  quizLang: AnswerLanguage;
  theme: AppTheme;
  autoFollow: boolean;
  strictSpelling: boolean;
}

const DEFAULT_SETTINGS: PersistedSettings = {
  username: 'คุณภูมิศาสตร์',
  fontScale: 1.0,
  uiLang: 'th',
  quizLang: 'both',
  theme: 'dark',
  autoFollow: true,
  strictSpelling: false,
};

function loadSettings(): PersistedSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PersistedSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      fontScale: FONT_STEPS.includes(Number(parsed.fontScale))
        ? Number(parsed.fontScale)
        : 1.0,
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

export interface TerraState {
  country: CountryCode;
  thailandData: ThailandProvincesDataset;
  centralDistrictsData: CentralDistrictsDataset;
  laosData: LaosDataset;
  provinceCache: Record<string, ProvinceDataset>;
  activeProvince: ProvinceDataset | null;
  loadingProvince: boolean;

  // Navigation & Home
  showHome: boolean;
  username: string;
  scope: MapScope;
  regionFilter: RegionFilter;
  focusedProvinceCode: string | null;
  focusedDistrictCode: string | null;
  districtFilter: DistrictFilter;

  // Settings & Preferences
  uiLang: Language;
  quizLang: AnswerLanguage;
  theme: AppTheme;
  fontScale: number;
  autoFollow: boolean;
  strictSpelling: boolean;

  // Map UI & Modals
  mode: StudyMode;
  selectedId: string | null;
  hoveredId: string | null;
  isTopDown: boolean;
  showLabels: boolean;
  showMastery: boolean;
  mobileSheetOpen: boolean;
  aboutOpen: boolean;
  progressOpen: boolean;
  settingsOpen: boolean;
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
  increaseFontScale: () => void;
  decreaseFontScale: () => void;
  setUiLang: (lang: Language) => void;
  setQuizLang: (lang: AnswerLanguage) => void;
  toggleTheme: () => void;
  setAutoFollow: (val: boolean) => void;
  setStrictSpelling: (val: boolean) => void;

  setMode: (mode: StudyMode) => void;
  setRegionFilter: (region: RegionFilter) => void;
  setDistrictFilter: (filter: DistrictFilter) => void;
  enterThailandOverview: (region?: RegionFilter) => void;
  enterLaosOverview: (region?: RegionFilter) => void;
  enterCentralDistricts: () => void;
  enterLaosDistricts: () => void;
  enterProvince: (provinceCode: string, startMode?: StudyMode) => Promise<void>;
  setScope: (scope: MapScope) => Promise<void>;
  focusDistrict: (districtCode: string | null, startMode?: StudyMode) => void;

  setSelectedId: (id: string | null) => void;
  setHoveredId: (id: string | null) => void;
  setSearchQuery: (q: string) => void;
  toggleTopDown: () => void;
  toggleLabels: () => void;
  toggleMastery: () => void;
  setMobileSheetOpen: (open: boolean) => void;
  setAboutOpen: (open: boolean) => void;
  setProgressOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  resetAllProgress: () => void;

  flyToCurrentScope: () => void;
  flyToInnerCore: () => void;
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

export function getActiveProvinceList(state: Pick<TerraState, 'country' | 'thailandData' | 'laosData'>): ProvinceItem[] {
  return state.country === 'LA' ? state.laosData.provinces : state.thailandData.provinces;
}

export function getActiveDistrictList(
  state: Pick<TerraState, 'country' | 'focusedProvinceCode' | 'activeProvince' | 'districtFilter' | 'centralDistrictsData' | 'laosData'>,
): DistrictItem[] {
  if (state.focusedProvinceCode && state.activeProvince) {
    return state.activeProvince.districts.filter((d) => {
      if (state.districtFilter === 'inner') return d.isInnerCore;
      if (state.districtFilter === 'outer') return !d.isInnerCore;
      return true;
    });
  }
  return state.country === 'LA'
    ? state.laosData.districts
    : state.centralDistrictsData.districts;
}

function getActiveIdsForQuiz(state: TerraState): string[] {
  if (state.scope === 'provinces') {
    return getActiveProvinceList(state)
      .filter((p) => state.regionFilter === 'all' || p.regionCode === state.regionFilter)
      .map((p) => p.code);
  }
  if (state.scope === 'districts') {
    return getActiveDistrictList(state).map((d) => d.code);
  }
  if (!state.activeProvince || state.country === 'LA') return [];
  if (state.focusedDistrictCode) {
    return state.activeProvince.subdistricts
      .filter((s) => s.districtCode === state.focusedDistrictCode)
      .map((s) => s.code);
  }
  return state.activeProvince.subdistricts.map((s) => s.code);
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
  });
}

const initSettings = loadSettings();

const initialBounds = computeWorldBounds(
  THAILAND_DATA.provinces.map((p) => p.geometry),
);
const initialCam = cameraForBounds(
  initialBounds.center,
  initialBounds.span * 0.72,
  false,
);

export const useTerraStore = create<TerraState>((set, get) => ({
  country: 'TH',
  thailandData: THAILAND_DATA,
  centralDistrictsData: CENTRAL_DISTRICTS_DATA,
  laosData: LAOS_DATA,
  provinceCache: EAGER_PROVINCES,
  activeProvince: EAGER_PROVINCES['10'],
  loadingProvince: false,

  showHome: true,
  username: initSettings.username,
  scope: 'provinces',
  regionFilter: 'all',
  focusedProvinceCode: null,
  focusedDistrictCode: null,
  districtFilter: 'all',

  uiLang: initSettings.uiLang,
  quizLang: initSettings.quizLang,
  theme: initSettings.theme,
  fontScale: initSettings.fontScale,
  autoFollow: initSettings.autoFollow,
  strictSpelling: initSettings.strictSpelling,

  mode: 'explore',
  selectedId: null,
  hoveredId: null,
  isTopDown: false,
  showLabels: false,
  showMastery: false,
  mobileSheetOpen: false,
  aboutOpen: false,
  progressOpen: false,
  settingsOpen: false,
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
    if (country === 'LA') {
      if (scope === 'provinces') {
        return regionFilter === 'all'
          ? 'la-provinces'
          : `la-region-${regionFilter}-provinces`;
      }
      return focusedProvinceCode ? `la-${focusedProvinceCode}-districts` : 'la-districts';
    }
    if (scope === 'provinces') {
      return regionFilter === 'all' ? 'th-provinces' : `th-region-${regionFilter}-provinces`;
    }
    if (scope === 'districts') {
      return focusedProvinceCode
        ? `th-${focusedProvinceCode}-districts`
        : 'th-central-districts';
    }
    if (focusedDistrictCode && focusedProvinceCode) {
      return `th-${focusedProvinceCode}-${focusedDistrictCode}-subdistricts`;
    }
    return `th-${focusedProvinceCode ?? '10'}-subdistricts`;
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
    if (country === 'LA') {
      get().enterLaosOverview(region);
    } else {
      get().enterThailandOverview(region);
    }
  },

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

  setMode: (mode) => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    set({
      mode,
      selectedId: null,
      locateLastStatus: 'none',
      recallFeedback: { type: 'idle' },
      ...(isMobile && mode === 'recall' ? { mobileSheetOpen: true } : {}),
    });
    if (mode === 'locate') get().startLocateSession();
    if (mode === 'recall') get().resetRecallSession();
  },

  setRegionFilter: (regionFilter) => {
    set({
      scope: 'provinces',
      regionFilter,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      selectedId: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  setDistrictFilter: (districtFilter) => {
    set({ districtFilter, selectedId: null });
    if (districtFilter === 'inner') get().flyToInnerCore();
    else get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterThailandOverview: (region = 'all') => {
    set({
      country: 'TH',
      showHome: false,
      scope: 'provinces',
      regionFilter: region,
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      districtFilter: 'all',
      selectedId: null,
      hoveredId: null,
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
      districtFilter: 'all',
      selectedId: null,
      hoveredId: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterCentralDistricts: () => {
    set({
      country: 'TH',
      showHome: false,
      scope: 'districts',
      regionFilter: '2',
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      districtFilter: 'all',
      selectedId: null,
      hoveredId: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterLaosDistricts: () => {
    set({
      country: 'LA',
      showHome: false,
      scope: 'districts',
      regionFilter: 'all',
      focusedProvinceCode: null,
      focusedDistrictCode: null,
      districtFilter: 'all',
      selectedId: null,
      hoveredId: null,
      searchQuery: '',
    });
    get().flyToCurrentScope();
    const m = get().mode;
    if (m === 'locate') get().startLocateSession();
    if (m === 'recall') get().resetRecallSession();
  },

  enterProvince: async (provinceCode, startMode) => {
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
        districtFilter: 'all',
        selectedId: null,
        hoveredId: null,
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
      districtFilter: 'all',
      selectedId: null,
      hoveredId: null,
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
      } else if (country === 'LA') {
        get().enterLaosDistricts();
      } else {
        get().enterCentralDistricts();
      }
      const m = get().mode;
      if (m === 'locate') get().startLocateSession();
      if (m === 'recall') get().resetRecallSession();
      return;
    }
    if (country === 'LA') return;

    let pCode = focusedProvinceCode;
    if (!pCode) {
      pCode = '10';
      await get().enterProvince(pCode);
    }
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
  },

  focusDistrict: (districtCode, startMode) => {
    if (get().country === 'LA') return;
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
    const { focusedProvinceCode, centralDistrictsData } = get();
    if (!focusedProvinceCode) {
      const dist = centralDistrictsData.districts.find((d) => d.code === districtCode);
      if (dist) {
        void get().enterProvince(dist.parentId, startMode).then(() => {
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
        });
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

  setSelectedId: (selectedId) => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    const { autoFollow } = get();

    // Explore mode NEVER saves progress / checkmarks!
    set({
      selectedId,
      ...(isMobile && selectedId ? { mobileSheetOpen: true } : {}),
    });

    if (selectedId && autoFollow) {
      get().flyToEntity(selectedId);
    }
  },

  setHoveredId: (hoveredId) => set({ hoveredId }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),

  toggleTopDown: () => {
    set((s) => ({ isTopDown: !s.isTopDown }));
    get().flyToCurrentScope();
  },

  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  toggleMastery: () => set((s) => ({ showMastery: !s.showMastery })),
  setMobileSheetOpen: (mobileSheetOpen) => set({ mobileSheetOpen }),
  setAboutOpen: (aboutOpen) => set({ aboutOpen }),
  setProgressOpen: (progressOpen) => set({ progressOpen }),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),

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
    } = get();

    const provList = getActiveProvinceList(get());
    let geoms = provList.map((p) => p.geometry);
    let padFactor = country === 'LA' ? 0.8 : 0.72;

    if (scope === 'provinces') {
      const filtered = provList
        .filter((p) => regionFilter === 'all' || p.regionCode === regionFilter)
        .map((p) => p.geometry);
      if (filtered.length > 0) geoms = filtered;
      padFactor = regionFilter === 'all' ? (country === 'LA' ? 0.8 : 0.72) : 0.86;
    } else if (scope === 'districts') {
      const list = getActiveDistrictList(get());
      if (list.length > 0) geoms = list.map((d) => d.geometry);
      padFactor = focusedProvinceCode ? 0.84 : 0.86;
    } else if (scope === 'subdistricts' && activeProvince) {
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
    }

    const { center, span } = computeWorldBounds(geoms);
    const frame = cameraForBounds(center, span * padFactor, isTopDown);
    set((s) => ({
      cameraPreset: { id: s.cameraPreset.id + 1, ...frame },
    }));
  },

  flyToInnerCore: () => {
    const { scope, activeProvince, isTopDown } = get();
    if (scope === 'provinces') {
      if (get().country === 'LA') get().enterLaosDistricts();
      else get().enterCentralDistricts();
      return;
    }
    const list = getActiveDistrictList(get());
    const inner = list.filter((d) => d.isInnerCore);
    const geoms = (inner.length > 0 ? inner : list).map((d) => d.geometry);
    if (geoms.length === 0 && activeProvince) {
      geoms.push(...activeProvince.districts.map((d) => d.geometry));
    }
    const { center, span } = computeWorldBounds(geoms);
    const frame = cameraForBounds(center, span * 0.9, isTopDown);
    set((s) => ({
      cameraPreset: { id: s.cameraPreset.id + 1, ...frame },
    }));
  },

  flyToEntity: (id) => {
    const { scope, activeProvince, isTopDown, cameraPreset } = get();
    let geom = null;

    if (scope === 'provinces') {
      const p = getActiveProvinceList(get()).find((x) => x.code === id);
      if (p) geom = p.geometry;
    } else if (scope === 'districts') {
      const d = getActiveDistrictList(get()).find((x) => x.code === id);
      if (d) geom = d.geometry;
    } else if (scope === 'subdistricts' && activeProvince) {
      const s = activeProvince.subdistrictShapes.find((x) => x.shapeId === id);
      if (s) geom = s.geometry;
    }

    if (!geom) return;
    const { center, span } = computeWorldBounds([geom]);
    // Patch 0.3: Gentle pan & slight zoom only — never dive deeply!
    const gentleSpan = Math.max(span * 3.8, cameraPreset.span * 0.72);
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
      scope,
      activeProvince,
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

    if (scope === 'provinces' || scope === 'districts') {
      isMatch = clickedId === targetCode;
    } else if (activeProvince) {
      const shape = activeProvince.subdistrictShapes.find(
        (s) => s.shapeId === clickedId,
      );
      if (shape && shape.codes.includes(targetCode)) {
        isMatch = true;
      }
    }

    if (isMatch) {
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
      // Patch 0.3: Do NOT zoom in when answering correctly!
    } else {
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
      scope,
      activeProvince,
      recallFoundIds,
      recallStreak,
      progress,
      strictSpelling,
    } = get();

    const activeIds = new Set(getActiveIdsForQuiz(get()));

    let candidates: { id: string; nameTh: string; nameEn: string; aliases: string[] }[] = [];
    if (scope === 'provinces') {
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
    } else if (activeProvince) {
      candidates = activeProvince.subdistricts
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
      set({
        recallFeedback: { type: 'wrong' },
        recallStreak: 0,
      });
      return;
    }

    if (recallFoundIds.includes(match.id)) {
      set({
        recallFeedback: {
          type: 'already',
          label: `${match.nameTh} (${match.nameEn})`,
        },
      });
      return;
    }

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
        label: `${match.nameTh} (${match.nameEn})`,
      },
      recallStreak: recallStreak + 1,
      progress: updatedProgress,
    });
    // Patch 0.3: Do NOT zoom in when answering correctly!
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
