import { create } from 'zustand';
import type {
  AnswerLanguage,
  AppTheme,
  DistrictFilter,
  Language,
  MapScope,
  ProvinceCode,
  ProvinceDataset,
  SeparateProgressMap,
  StudyMode,
} from '../types/geo';
import { cameraForBounds, computeWorldBounds } from '../utils/geoTo3d';
import { findMatchingCandidate } from '../utils/matching';
import th10Json from '../data/th-10.json';
import th11Json from '../data/th-11.json';

const BUNDLED_DATASETS: Record<ProvinceCode, ProvinceDataset> = {
  '10': th10Json as unknown as ProvinceDataset,
  '11': th11Json as unknown as ProvinceDataset,
};

const PROGRESS_KEY = 'terraguessr_v01_progress';
const FONT_SCALE_KEY = 'terraguessr_font_scale';
const FONT_STEPS = [0.85, 0.92, 1.0, 1.12, 1.25];

function emptyProgress(): SeparateProgressMap {
  return {
    '10': {
      districts: { explored: [], locateDone: [], recallDone: [] },
      subdistricts: { explored: [], locateDone: [], recallDone: [] },
    },
    '11': {
      districts: { explored: [], locateDone: [], recallDone: [] },
      subdistricts: { explored: [], locateDone: [], recallDone: [] },
    },
  };
}

function loadProgress(): SeparateProgressMap {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as Partial<SeparateProgressMap>;
    const base = emptyProgress();
    return {
      '10': {
        districts: { ...base['10'].districts, ...parsed['10']?.districts },
        subdistricts: { ...base['10'].subdistricts, ...parsed['10']?.subdistricts },
      },
      '11': {
        districts: { ...base['11'].districts, ...parsed['11']?.districts },
        subdistricts: { ...base['11'].subdistricts, ...parsed['11']?.subdistricts },
      },
    };
  } catch {
    return emptyProgress();
  }
}

function saveProgress(progress: SeparateProgressMap) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

function loadFontScale(): number {
  try {
    const raw = localStorage.getItem(FONT_SCALE_KEY);
    const val = raw ? Number(raw) : 1.0;
    return FONT_STEPS.includes(val) ? val : 1.0;
  } catch {
    return 1.0;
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

export interface CameraPreset {
  id: number;
  target: [number, number, number];
  position: [number, number, number];
}

export interface TerraState {
  provinceCode: ProvinceCode;
  datasetsByProvince: Partial<Record<ProvinceCode, ProvinceDataset>>;
  dataset: ProvinceDataset | null;
  loading: boolean;
  error: string | null;

  // Preferences
  uiLang: Language;
  quizLang: AnswerLanguage;
  theme: AppTheme;
  fontScale: number;
  mode: StudyMode;
  scope: MapScope;
  districtFilter: DistrictFilter;
  focusedDistrictCode: string | null;

  // Map UI & Visuals
  selectedId: string | null;
  hoveredId: string | null;
  isTopDown: boolean;
  showLabels: boolean;
  showRiver: boolean;
  showMastery: boolean;
  mobileSheetOpen: boolean;
  aboutOpen: boolean;
  progressOpen: boolean;
  searchQuery: string;
  cameraPreset: CameraPreset;

  // Locate (Click) Quiz State
  locateQueue: string[];
  locateIndex: number;
  locateCorrectIds: string[];
  locateWrongFlashId: string | null;
  locateWrongCount: number;
  locateHintActive: boolean;
  locateStreak: number;
  locateLastStatus: 'none' | 'correct' | 'wrong' | 'skipped';

  // Recall (Type) Quiz State
  recallFoundIds: string[];
  recallRevealedIds: string[];
  recallFeedback: { type: 'idle' | 'correct' | 'already' | 'wrong'; label?: string };
  recallStreak: number;

  // Separate Progress per Province / Level / Mode
  progress: SeparateProgressMap;

  // Actions
  loadProvince: (code: ProvinceCode) => void;
  setUiLang: (lang: Language) => void;
  setQuizLang: (lang: AnswerLanguage) => void;
  toggleTheme: () => void;
  increaseFontScale: () => void;
  decreaseFontScale: () => void;
  setMode: (mode: StudyMode) => void;
  setScope: (scope: MapScope, districtCode?: string | null) => void;
  setDistrictFilter: (filter: DistrictFilter) => void;
  focusDistrict: (districtCode: string | null) => void;
  setSelectedId: (id: string | null) => void;
  setHoveredId: (id: string | null) => void;
  setSearchQuery: (q: string) => void;
  toggleTopDown: () => void;
  toggleLabels: () => void;
  toggleRiver: () => void;
  toggleMastery: () => void;
  setMobileSheetOpen: (open: boolean) => void;
  setAboutOpen: (open: boolean) => void;
  setProgressOpen: (open: boolean) => void;
  resetProvinceProgress: (code: ProvinceCode) => void;
  flyToOverview: () => void;
  flyToInnerCore: () => void;
  flyToDistrict: (districtCode: string) => void;

  // Quiz actions
  startLocateSession: () => void;
  submitLocateClick: (clickedId: string) => void;
  skipLocateQuestion: () => void;
  activateLocateHint: () => void;
  submitRecallInput: (rawInput: string) => void;
  revealRemainingRecall: () => void;
  resetRecallSession: () => void;
}

const DEFAULT_CAMERA: CameraPreset = {
  id: 1,
  target: [0, 0.3, 0],
  position: [0, 14.5, 12.2],
};

function getActiveItemIds(
  dataset: ProvinceDataset | null,
  scope: MapScope,
  districtFilter: DistrictFilter,
  focusedDistrictCode: string | null,
): string[] {
  if (!dataset) return [];
  if (scope === 'districts') {
    return dataset.districts
      .filter((d) => {
        if (districtFilter === 'inner') return d.isInnerCore;
        if (districtFilter === 'outer') return !d.isInnerCore;
        return true;
      })
      .map((d) => d.code);
  }
  if (focusedDistrictCode) {
    return dataset.subdistricts
      .filter((s) => s.districtCode === focusedDistrictCode)
      .map((s) => s.code);
  }
  return dataset.subdistricts.map((s) => s.code);
}

function addUnique(arr: string[], id: string): string[] {
  return arr.includes(id) ? arr : [...arr, id];
}

export const useTerraStore = create<TerraState>((set, get) => ({
  provinceCode: '10',
  datasetsByProvince: BUNDLED_DATASETS,
  dataset: BUNDLED_DATASETS['10'],
  loading: false,
  error: null,

  uiLang: 'th',
  quizLang: 'both',
  theme: 'dark',
  fontScale: loadFontScale(),
  mode: 'explore',
  scope: 'districts',
  districtFilter: 'all',
  focusedDistrictCode: null,

  selectedId: null,
  hoveredId: null,
  isTopDown: false,
  showLabels: false,
  showRiver: true,
  showMastery: false,
  mobileSheetOpen: false,
  aboutOpen: false,
  progressOpen: false,
  searchQuery: '',
  cameraPreset: DEFAULT_CAMERA,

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

  loadProvince: (code) => {
    const loaded = BUNDLED_DATASETS[code];
    set({
      provinceCode: code,
      dataset: loaded,
      loading: false,
      error: null,
      focusedDistrictCode: null,
      districtFilter: 'all',
      selectedId: null,
      hoveredId: null,
      searchQuery: '',
    });
    get().flyToOverview();
    const mode = get().mode;
    if (mode === 'locate') get().startLocateSession();
    if (mode === 'recall') get().resetRecallSession();
  },

  setUiLang: (uiLang) => set({ uiLang }),
  setQuizLang: (quizLang) => set({ quizLang }),
  toggleTheme: () =>
    set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),

  increaseFontScale: () => {
    const cur = get().fontScale;
    const idx = FONT_STEPS.indexOf(cur);
    const next = FONT_STEPS[Math.min(FONT_STEPS.length - 1, (idx === -1 ? 2 : idx) + 1)];
    try {
      localStorage.setItem(FONT_SCALE_KEY, String(next));
    } catch {
      // Ignore
    }
    set({ fontScale: next });
  },

  decreaseFontScale: () => {
    const cur = get().fontScale;
    const idx = FONT_STEPS.indexOf(cur);
    const next = FONT_STEPS[Math.max(0, (idx === -1 ? 2 : idx) - 1)];
    try {
      localStorage.setItem(FONT_SCALE_KEY, String(next));
    } catch {
      // Ignore
    }
    set({ fontScale: next });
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
    if (mode === 'locate') {
      get().startLocateSession();
    } else if (mode === 'recall') {
      get().resetRecallSession();
    }
  },

  setScope: (scope, districtCode = undefined) => {
    const nextFocused =
      scope === 'districts'
        ? null
        : districtCode !== undefined
          ? districtCode
          : get().focusedDistrictCode;

    set({
      scope,
      focusedDistrictCode: nextFocused,
      selectedId: null,
      hoveredId: null,
    });

    if (scope === 'districts') {
      get().flyToOverview();
    } else if (nextFocused) {
      get().flyToDistrict(nextFocused);
    } else {
      get().flyToOverview();
    }

    const mode = get().mode;
    if (mode === 'locate') get().startLocateSession();
    if (mode === 'recall') get().resetRecallSession();
  },

  setDistrictFilter: (districtFilter) => {
    set({ districtFilter, selectedId: null });
    if (districtFilter === 'inner') {
      get().flyToInnerCore();
    } else {
      get().flyToOverview();
    }
    const mode = get().mode;
    if (mode === 'locate') get().startLocateSession();
    if (mode === 'recall') get().resetRecallSession();
  },

  focusDistrict: (districtCode) => {
    if (!districtCode) {
      get().setScope('districts', null);
      return;
    }
    set({
      scope: 'subdistricts',
      focusedDistrictCode: districtCode,
      selectedId: null,
      hoveredId: null,
    });
    get().flyToDistrict(districtCode);
    const mode = get().mode;
    if (mode === 'locate') get().startLocateSession();
    if (mode === 'recall') get().resetRecallSession();
  },

  setSelectedId: (selectedId) => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    const { mode, scope, provinceCode, dataset, progress } = get();

    // Record separate Explore progress when selecting an area
    if (selectedId && mode === 'explore' && dataset) {
      const provProg = progress[provinceCode];
      if (scope === 'districts') {
        const updated: SeparateProgressMap = {
          ...progress,
          [provinceCode]: {
            ...provProg,
            districts: {
              ...provProg.districts,
              explored: addUnique(provProg.districts.explored, selectedId),
            },
          },
        };
        saveProgress(updated);
        set({
          selectedId,
          progress: updated,
          ...(isMobile ? { mobileSheetOpen: true } : {}),
        });
        return;
      } else {
        const shape = dataset.subdistrictShapes.find(
          (s) => s.shapeId === selectedId,
        );
        const targetCode = shape?.codes[0];
        if (targetCode) {
          const updated: SeparateProgressMap = {
            ...progress,
            [provinceCode]: {
              ...provProg,
              subdistricts: {
                ...provProg.subdistricts,
                explored: addUnique(provProg.subdistricts.explored, targetCode),
              },
            },
          };
          saveProgress(updated);
          set({
            selectedId,
            progress: updated,
            ...(isMobile ? { mobileSheetOpen: true } : {}),
          });
          return;
        }
      }
    }

    set({
      selectedId,
      ...(isMobile && selectedId ? { mobileSheetOpen: true } : {}),
    });
  },

  setHoveredId: (hoveredId) => set({ hoveredId }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),

  toggleTopDown: () => {
    const nextTopDown = !get().isTopDown;
    set({ isTopDown: nextTopDown });
    const { scope, focusedDistrictCode, districtFilter } = get();
    if (scope === 'subdistricts' && focusedDistrictCode) {
      get().flyToDistrict(focusedDistrictCode);
    } else if (districtFilter === 'inner') {
      get().flyToInnerCore();
    } else {
      get().flyToOverview();
    }
  },

  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  toggleRiver: () => set((s) => ({ showRiver: !s.showRiver })),
  toggleMastery: () => set((s) => ({ showMastery: !s.showMastery })),
  setMobileSheetOpen: (mobileSheetOpen) => set({ mobileSheetOpen }),
  setAboutOpen: (aboutOpen) => set({ aboutOpen }),
  setProgressOpen: (progressOpen) => set({ progressOpen }),

  resetProvinceProgress: (code) => {
    const updated: SeparateProgressMap = {
      ...get().progress,
      [code]: {
        districts: { explored: [], locateDone: [], recallDone: [] },
        subdistricts: { explored: [], locateDone: [], recallDone: [] },
      },
    };
    saveProgress(updated);
    set({ progress: updated });
  },

  flyToOverview: () => {
    const { dataset, isTopDown } = get();
    if (!dataset) return;
    const { center, span } = computeWorldBounds(
      dataset.districts.map((d) => d.geometry),
    );
    const frame = cameraForBounds(center, span * 0.72, isTopDown);
    set((s) => ({
      cameraPreset: { id: s.cameraPreset.id + 1, ...frame },
    }));
  },

  flyToInnerCore: () => {
    const { dataset, isTopDown } = get();
    if (!dataset) return;
    const innerGeoms = dataset.districts
      .filter((d) => d.isInnerCore)
      .map((d) => d.geometry);
    const { center, span } = computeWorldBounds(
      innerGeoms.length > 0 ? innerGeoms : dataset.districts.map((d) => d.geometry),
    );
    const frame = cameraForBounds(center, span * 0.85, isTopDown);
    set((s) => ({
      cameraPreset: { id: s.cameraPreset.id + 1, ...frame },
    }));
  },

  flyToDistrict: (districtCode) => {
    const { dataset, isTopDown } = get();
    if (!dataset) return;
    const dist = dataset.districts.find((d) => d.code === districtCode);
    if (!dist) return;
    const { center, span } = computeWorldBounds([dist.geometry]);
    const frame = cameraForBounds(center, span * 1.15, isTopDown);
    set((s) => ({
      cameraPreset: { id: s.cameraPreset.id + 1, ...frame },
    }));
  },

  startLocateSession: () => {
    const {
      dataset,
      provinceCode,
      scope,
      districtFilter,
      focusedDistrictCode,
      progress,
    } = get();
    const ids = getActiveItemIds(dataset, scope, districtFilter, focusedDistrictCode);
    const doneSet = new Set(progress[provinceCode][scope].locateDone);
    const notDone = shuffleArray(ids.filter((id) => !doneSet.has(id)));
    const alreadyDone = shuffleArray(ids.filter((id) => doneSet.has(id)));
    const queue = [...notDone, ...alreadyDone];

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
      dataset,
      provinceCode,
      scope,
      locateQueue,
      locateIndex,
      locateCorrectIds,
      locateStreak,
      locateWrongCount,
      progress,
    } = get();
    if (!dataset || locateIndex >= locateQueue.length) return;

    const targetCode = locateQueue[locateIndex];
    let isMatch = false;

    if (scope === 'districts') {
      isMatch = clickedId === targetCode;
    } else {
      const shape = dataset.subdistrictShapes.find((s) => s.shapeId === clickedId);
      if (shape && shape.codes.includes(targetCode)) {
        isMatch = true;
      }
    }

    if (isMatch) {
      const provProg = progress[provinceCode];
      const levelProg = provProg[scope];
      const updatedProgress: SeparateProgressMap = {
        ...progress,
        [provinceCode]: {
          ...provProg,
          [scope]: {
            ...levelProg,
            locateDone: addUnique(levelProg.locateDone, targetCode),
          },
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
      dataset,
      provinceCode,
      scope,
      districtFilter,
      focusedDistrictCode,
      recallFoundIds,
      recallStreak,
      progress,
    } = get();
    if (!dataset) return;

    const activeIds = new Set(
      getActiveItemIds(dataset, scope, districtFilter, focusedDistrictCode),
    );

    const candidates =
      scope === 'districts'
        ? dataset.districts
            .filter((d) => activeIds.has(d.code))
            .map((d) => ({
              id: d.code,
              nameTh: d.name.th,
              nameEn: d.name.en,
              aliases: d.aliases,
            }))
        : dataset.subdistricts
            .filter((s) => activeIds.has(s.code))
            .map((s) => ({
              id: s.code,
              nameTh: s.name.th,
              nameEn: s.name.en,
              aliases: s.aliases,
            }));

    const match = findMatchingCandidate(rawInput, candidates);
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

    const provProg = progress[provinceCode];
    const levelProg = provProg[scope];
    const updatedProgress: SeparateProgressMap = {
      ...progress,
      [provinceCode]: {
        ...provProg,
        [scope]: {
          ...levelProg,
          recallDone: addUnique(levelProg.recallDone, match.id),
        },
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
  },

  revealRemainingRecall: () => {
    const { dataset, scope, districtFilter, focusedDistrictCode, recallFoundIds } =
      get();
    const activeIds = getActiveItemIds(
      dataset,
      scope,
      districtFilter,
      focusedDistrictCode,
    );
    const remaining = activeIds.filter((id) => !recallFoundIds.includes(id));
    set({ recallRevealedIds: remaining });
  },

  resetRecallSession: () =>
    set({
      recallFoundIds: [],
      recallRevealedIds: [],
      recallFeedback: { type: 'idle' },
      recallStreak: 0,
    }),
}));
