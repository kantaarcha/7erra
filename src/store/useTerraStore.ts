import { create } from 'zustand';
import type {
  AnswerLanguage,
  AppTheme,
  AreaProgress,
  BangkokDataset,
  DistrictFilter,
  Language,
  MapScope,
  StudyMode,
} from '../types/geo';
import { cameraForBounds, computeWorldBounds } from '../utils/geoTo3d';
import { findMatchingCandidate } from '../utils/matching';

const STORAGE_KEY = 'terraforge_v0_progress';

function loadProgress(): Record<string, AreaProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, AreaProgress>;
  } catch {
    return {};
  }
}

function saveProgress(progress: Record<string, AreaProgress>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors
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
  dataset: BangkokDataset | null;
  loading: boolean;
  error: string | null;

  // Preferences
  uiLang: Language;
  quizLang: AnswerLanguage;
  theme: AppTheme;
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

  // Persistent Mastery
  progress: Record<string, AreaProgress>;

  // Actions
  loadDataset: () => Promise<void>;
  setUiLang: (lang: Language) => void;
  setQuizLang: (lang: AnswerLanguage) => void;
  toggleTheme: () => void;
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
  flyToOverview: () => void;
  flyToInnerBangkok: () => void;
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
  dataset: BangkokDataset | null,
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
  // subdistricts
  if (focusedDistrictCode) {
    return dataset.subdistricts
      .filter((s) => s.districtCode === focusedDistrictCode)
      .map((s) => s.code);
  }
  return dataset.subdistricts.map((s) => s.code);
}

export const useTerraStore = create<TerraState>((set, get) => ({
  dataset: null,
  loading: true,
  error: null,

  uiLang: 'th',
  quizLang: 'both',
  theme: 'dark',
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

  loadDataset: async () => {
    try {
      set({ loading: true, error: null });
      const res = await fetch('/data/bangkok.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const dataset = (await res.json()) as BangkokDataset;
      set({ dataset, loading: false });
      get().flyToOverview();
    } catch (err) {
      set({
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to load map data',
      });
    }
  },

  setUiLang: (uiLang) => set({ uiLang }),
  setQuizLang: (quizLang) => set({ quizLang }),
  toggleTheme: () =>
    set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),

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
      get().flyToInnerBangkok();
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
      get().flyToInnerBangkok();
    } else {
      get().flyToOverview();
    }
  },

  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  toggleRiver: () => set((s) => ({ showRiver: !s.showRiver })),
  toggleMastery: () => set((s) => ({ showMastery: !s.showMastery })),
  setMobileSheetOpen: (mobileSheetOpen) => set({ mobileSheetOpen }),
  setAboutOpen: (aboutOpen) => set({ aboutOpen }),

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

  flyToInnerBangkok: () => {
    const { dataset, isTopDown } = get();
    if (!dataset) return;
    const innerGeoms = dataset.districts
      .filter((d) => d.isInnerCore)
      .map((d) => d.geometry);
    const { center, span } = computeWorldBounds(innerGeoms);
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
    const { dataset, scope, districtFilter, focusedDistrictCode, progress } = get();
    const ids = getActiveItemIds(dataset, scope, districtFilter, focusedDistrictCode);
    // Prioritize unpracticed or lower-accuracy items first with slight shuffle
    const sorted = shuffleArray(ids).sort((a, b) => {
      const pa = progress[a];
      const pb = progress[b];
      const accA = pa && pa.attempts > 0 ? pa.correct / pa.attempts : 0;
      const accB = pb && pb.attempts > 0 ? pb.correct / pb.attempts : 0;
      return accA - accB;
    });
    // Re-shuffle within tiers slightly so every run feels fresh
    const queue = sorted.length > 8 ? [
      ...shuffleArray(sorted.slice(0, Math.ceil(sorted.length / 2))),
      ...shuffleArray(sorted.slice(Math.ceil(sorted.length / 2))),
    ] : shuffleArray(sorted);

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
      // clickedId is shapeId in subdistricts scope
      const shape = dataset.subdistrictShapes.find((s) => s.shapeId === clickedId);
      if (shape && shape.codes.includes(targetCode)) {
        isMatch = true;
      }
    }

    const prev = progress[targetCode] ?? {
      attempts: 0,
      correct: 0,
      streak: 0,
      lastPracticedAt: 0,
    };

    if (isMatch) {
      const updatedProgress: Record<string, AreaProgress> = {
        ...progress,
        [targetCode]: {
          attempts: prev.attempts + 1,
          correct: prev.correct + 1,
          streak: prev.streak + 1,
          lastPracticedAt: Date.now(),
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
      const updatedProgress: Record<string, AreaProgress> = {
        ...progress,
        [targetCode]: {
          attempts: prev.attempts + 1,
          correct: prev.correct,
          streak: 0,
          lastPracticedAt: Date.now(),
        },
      };
      saveProgress(updatedProgress);

      const nextWrong = locateWrongCount + 1;
      set({
        locateWrongFlashId: clickedId,
        locateWrongCount: nextWrong,
        locateHintActive: nextWrong >= 2 ? true : get().locateHintActive,
        locateStreak: 0,
        locateLastStatus: 'wrong',
        progress: updatedProgress,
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

    const prev = progress[match.id] ?? {
      attempts: 0,
      correct: 0,
      streak: 0,
      lastPracticedAt: 0,
    };
    const updatedProgress: Record<string, AreaProgress> = {
      ...progress,
      [match.id]: {
        attempts: prev.attempts + 1,
        correct: prev.correct + 1,
        streak: prev.streak + 1,
        lastPracticedAt: Date.now(),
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
