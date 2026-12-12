import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  Flame,
  HelpCircle,
  Keyboard,
  MapPin,
  MousePointerClick,
  RotateCcw,
  Search,
  SkipForward,
  Sparkles,
  X,
} from 'lucide-react';
import {
  getActiveCountryDataset,
  getActiveDistrictList,
  getActiveProvinceList,
  getActiveSubdistrictList,
  getActiveWorldCountryList,
  useTerraStore,
} from '../store/useTerraStore';
import { translations } from '../i18n/translations';
import { COUNTRY_BY_CODE, WORLD_CONTINENT_TABS } from '../data/countryCatalog';
import type {
  AllSubdistrictItem,
  AnswerLanguage,
  CityItem,
  LaosDataset,
  RegionFilter,
} from '../types/geo';

export const ControlPanel: React.FC = () => {
  const {
    country,
    countryCache,
    allDistrictsData,
    allSubdistrictsData,
    worldData,
    activeProvince,
    uiLang,
    quizLang,
    mode,
    scope,
    regionFilter,
    worldFilter,
    worldZoneFilter,
    focusedProvinceCode,
    focusedDistrictCode,
    selectedId,
    selectedComingSoon,
    searchQuery,
    mobileSheetOpen,
    locateQueue,
    locateIndex,
    locateCorrectIds,
    locateStreak,
    locateLastStatus,
    locateHintActive,
    recallFoundIds,
    recallRevealedIds,
    recallFeedback,
    recallStreak,
    progress,
    autoFollow,
    setMode,
    setCountry,
    setQuizLang,
    setRegionFilter,
    setWorldFilter,
    setWorldZoneFilter,
    selectComingSoonCountry,
    enterThailandOverview,
    enterLaosOverview,
    enterAllDistricts,
    enterAllSubdistricts,
    enterLaosDistricts,
    enterProvince,
    focusDistrict,
    focusSubdistrictFromNational,
    setSelectedId,
    setSearchQuery,
    setMobileSheetOpen,
    setProgressOpen,
    flyToEntity,
    startLocateSession,
    skipLocateQuestion,
    activateLocateHint,
    submitRecallInput,
    revealRemainingRecall,
    resetRecallSession,
    getCurrentProgressKey,
  } = useTerraStore();

  const [recallInput, setRecallInput] = useState('');
  const t = translations[uiLang];
  const isWorld = country === 'WORLD';
  const entry = !isWorld ? COUNTRY_BY_CODE[country] : null;
  const activeDataset = useMemo(
    () => getActiveCountryDataset({ country, countryCache }),
    [country, countryCache],
  );

  const worldList = useMemo(
    () => getActiveWorldCountryList({ worldData, worldFilter, worldZoneFilter }),
    [worldData, worldFilter, worldZoneFilter],
  );

  const worldByCodeMap = useMemo(() => {
    const m = new Map<string, (typeof worldData.countries)[number]>();
    for (const c of worldData.countries) m.set(c.code, c);
    return m;
  }, [worldData.countries]);

  const allProvincesInCountry = useMemo(
    () => getActiveProvinceList({ country, countryCache }),
    [country, countryCache],
  );

  const capitalByParentMap = useMemo(() => {
    const map = new Map<string, CityItem>();
    for (const c of activeDataset?.cities ?? []) {
      map.set(c.parentCode, c);
    }
    return map;
  }, [activeDataset]);

  const regionsInCountry = useMemo(() => {
    return activeDataset?.regions ?? [];
  }, [activeDataset]);

  const activeProvinces = useMemo(() => {
    return allProvincesInCountry.filter(
      (p) => regionFilter === 'all' || p.regionCode === regionFilter,
    );
  }, [allProvincesInCountry, regionFilter]);

  const activeDistricts = useMemo(
    () =>
      getActiveDistrictList({
        country,
        focusedProvinceCode,
        activeProvince,
        regionFilter,
        allDistrictsData,
        countryCache,
      }),
    [
      country,
      focusedProvinceCode,
      activeProvince,
      regionFilter,
      allDistrictsData,
      countryCache,
    ],
  );

  const activeSubdistricts = useMemo(
    () =>
      getActiveSubdistrictList({
        country,
        focusedProvinceCode,
        focusedDistrictCode,
        activeProvince,
        regionFilter,
        allSubdistrictsData,
      }),
    [
      country,
      focusedProvinceCode,
      focusedDistrictCode,
      activeProvince,
      regionFilter,
      allSubdistrictsData,
    ],
  );

  const activeCapitals = useMemo(() => {
    if (scope !== 'capitals' || isWorld) return [];
    const activeParentIds = new Set(activeProvinces.map((p) => p.code));
    return (activeDataset?.cities ?? []).filter((c) =>
      activeParentIds.has(c.parentCode),
    );
  }, [scope, isWorld, activeDataset, activeProvinces]);

  const worldCapitalsList = useMemo(() => {
    if (!isWorld || scope !== 'capitals') return [];
    return worldList.filter((w) => Boolean(w.capital));
  }, [isWorld, scope, worldList]);

  const provinceLookup = useMemo(() => {
    const m = new Map<string, (typeof allProvincesInCountry)[number]>();
    for (const p of allProvincesInCountry) m.set(p.code, p);
    return m;
  }, [allProvincesInCountry]);

  const districtNameLookup = useMemo(() => {
    const m = new Map<string, { th: string; en: string }>();
    if (activeProvince) {
      for (const d of activeProvince.districts) m.set(d.code, d.name);
    }
    for (const d of allDistrictsData?.districts ?? []) {
      m.set(d.code, d.name);
    }
    const la = countryCache.LA as LaosDataset | undefined;
    for (const d of la?.districts ?? []) {
      m.set(d.code, d.name);
    }
    return m;
  }, [activeProvince, allDistrictsData, countryCache]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    if (isWorld) {
      if (scope === 'capitals') {
        if (!q) return worldCapitalsList;
        return worldCapitalsList.filter(
          (w) =>
            w.capital!.th.toLowerCase().includes(q) ||
            w.capital!.en.toLowerCase().includes(q) ||
            w.name.th.toLowerCase().includes(q) ||
            w.name.en.toLowerCase().includes(q) ||
            w.code.toLowerCase().includes(q),
        );
      }
      if (!q) return worldList;
      return worldList.filter(
        (w) =>
          w.name.th.toLowerCase().includes(q) ||
          w.name.en.toLowerCase().includes(q) ||
          w.code.toLowerCase().includes(q) ||
          (w.capital &&
            (w.capital.th.toLowerCase().includes(q) ||
              w.capital.en.toLowerCase().includes(q))),
      );
    }

    if (scope === 'capitals') {
      if (!q) return activeCapitals;
      return activeCapitals.filter((c) => {
        const parent = provinceLookup.get(c.parentCode);
        return (
          c.name.th.toLowerCase().includes(q) ||
          c.name.en.toLowerCase().includes(q) ||
          (parent &&
            (parent.name.th.toLowerCase().includes(q) ||
              parent.name.en.toLowerCase().includes(q) ||
              parent.code.toLowerCase().includes(q)))
        );
      });
    }

    if (scope === 'provinces' || (country !== 'TH' && country !== 'LA')) {
      if (!q) return activeProvinces;
      return activeProvinces.filter(
        (p) =>
          p.name.th.toLowerCase().includes(q) ||
          p.name.en.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q),
      );
    }

    if (scope === 'districts') {
      if (!q) return activeDistricts;
      return activeDistricts.filter(
        (d) =>
          d.name.th.toLowerCase().includes(q) ||
          d.name.en.toLowerCase().includes(q) ||
          d.code.toLowerCase().includes(q) ||
          (d.provinceName &&
            (d.provinceName.th.toLowerCase().includes(q) ||
              d.provinceName.en.toLowerCase().includes(q))),
      );
    }

    if (!q) return activeSubdistricts.slice(0, 140);
    return activeSubdistricts
      .filter(
        (s) =>
          s.name.th.toLowerCase().includes(q) ||
          s.name.en.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q),
      )
      .slice(0, 140);
  }, [
    isWorld,
    country,
    scope,
    searchQuery,
    worldList,
    worldCapitalsList,
    activeCapitals,
    activeProvinces,
    activeDistricts,
    activeSubdistricts,
    provinceLookup,
  ]);

  // Selected entity for Explore card
  const selectedWorldItem = useMemo(() => {
    if (!isWorld) return null;
    if (selectedComingSoon) return selectedComingSoon;
    if (selectedId) return worldByCodeMap.get(selectedId) ?? null;
    return null;
  }, [isWorld, selectedComingSoon, selectedId, worldByCodeMap]);

  const selectedProvince = useMemo(() => {
    if (isWorld || !selectedId) return null;
    return allProvincesInCountry.find((p) => p.code === selectedId) ?? null;
  }, [isWorld, selectedId, allProvincesInCountry]);

  const selectedCapital = useMemo(() => {
    if (isWorld || scope !== 'capitals' || !selectedId) return null;
    return capitalByParentMap.get(selectedId) ?? null;
  }, [isWorld, scope, selectedId, capitalByParentMap]);

  const selectedDistrict = useMemo(() => {
    if ((country !== 'TH' && country !== 'LA') || scope !== 'districts' || !selectedId) {
      return null;
    }
    return activeDistricts.find((d) => d.code === selectedId) ?? null;
  }, [country, scope, selectedId, activeDistricts]);

  const selectedSubdistricts = useMemo(() => {
    if (country !== 'TH' || scope !== 'subdistricts' || !selectedId) return [];
    if (focusedProvinceCode && activeProvince) {
      return activeProvince.subdistricts.filter((s) => s.shapeId === selectedId);
    }
    return activeSubdistricts.filter((s) => s.shapeId === selectedId);
  }, [
    country,
    scope,
    selectedId,
    focusedProvinceCode,
    activeProvince,
    activeSubdistricts,
  ]);

  const subdistrictsOfSelectedDistrict = useMemo(() => {
    if (!selectedDistrict || !activeProvince) return [];
    return activeProvince.subdistricts.filter(
      (s) => s.districtCode === selectedDistrict.code,
    );
  }, [selectedDistrict, activeProvince]);

  const districtsOfSelectedProvince = useMemo(() => {
    if (!selectedProvince) return [];
    if (country === 'LA') {
      const la = countryCache.LA as LaosDataset | undefined;
      return (la?.districts ?? []).filter(
        (d) => d.parentId === selectedProvince.code,
      );
    }
    if (country === 'TH' && allDistrictsData) {
      return allDistrictsData.districts.filter(
        (d) => d.parentId === selectedProvince.code,
      );
    }
    return [];
  }, [selectedProvince, country, countryCache, allDistrictsData]);

  // Quiz Target Metadata & Progress
  const progressKey = getCurrentProgressKey();
  const modeRecord = progress[progressKey] ?? { locateDone: [], recallDone: [] };

  const quizPoolCount = isWorld
    ? scope === 'capitals'
      ? worldCapitalsList.length
      : worldList.length
    : scope === 'capitals'
      ? activeCapitals.length
      : scope === 'provinces' || (country !== 'TH' && country !== 'LA')
        ? activeProvinces.length
        : scope === 'districts'
          ? activeDistricts.length
          : activeSubdistricts.length;

  const locateCurrentId =
    locateIndex < locateQueue.length ? locateQueue[locateIndex] : null;

  const locateTargetMeta = useMemo(() => {
    if (!locateCurrentId) return null;

    if (isWorld) {
      const wc = worldByCodeMap.get(locateCurrentId);
      if (!wc) return null;
      if (scope === 'capitals' && wc.capital) {
        return {
          th: wc.capital.th,
          en: wc.capital.en,
          hint: `${wc.continent[uiLang]} · ${wc.name[uiLang]}`,
          isCapitalTarget: true,
          isWorldTarget: true,
        };
      }
      return {
        th: wc.name.th,
        en: wc.name.en,
        hint: `${wc.continent[uiLang]} (${wc.code})`,
        isCapitalTarget: false,
        isWorldTarget: true,
      };
    }

    if (scope === 'capitals') {
      const cap = capitalByParentMap.get(locateCurrentId);
      const prov = provinceLookup.get(locateCurrentId);
      if (!cap) return null;
      return {
        th: cap.name.th,
        en: cap.name.en,
        hint: prov
          ? `${prov.typeLabel[uiLang]} ${prov.name[uiLang]} (${prov.regionName[uiLang]})`
          : '',
        isCapitalTarget: true,
        isWorldTarget: false,
      };
    }

    if (scope === 'provinces' || (country !== 'TH' && country !== 'LA')) {
      const p = provinceLookup.get(locateCurrentId);
      if (!p) return null;
      return {
        th: p.name.th,
        en: p.name.en,
        hint: `${p.regionName[uiLang]} · ${p.typeLabel[uiLang]}`,
        isCapitalTarget: false,
        isWorldTarget: false,
      };
    }

    if (scope === 'districts') {
      const d = activeDistricts.find((x) => x.code === locateCurrentId);
      if (!d) return null;
      const provLabel =
        d.provinceName?.[uiLang] ?? activeProvince?.meta.name[uiLang] ?? '';
      const regLabel =
        provinceLookup.get(d.parentId)?.regionName[uiLang] ??
        activeProvince?.meta.regionName[uiLang] ??
        '';
      return {
        th: d.name.th,
        en: d.name.en,
        hint: provLabel ? (regLabel ? `${provLabel} · ${regLabel}` : provLabel) : regLabel,
        isCapitalTarget: false,
        isWorldTarget: false,
      };
    }

    const s = activeSubdistricts.find((x) => x.code === locateCurrentId);
    if (!s) return null;
    const dName = districtNameLookup.get(s.districtCode);
    return {
      th: s.name.th,
      en: s.name.en,
      hint: dName ? dName[uiLang] : '',
      isCapitalTarget: false,
      isWorldTarget: false,
    };
  }, [
    locateCurrentId,
    isWorld,
    country,
    scope,
    uiLang,
    worldByCodeMap,
    capitalByParentMap,
    provinceLookup,
    activeDistricts,
    activeSubdistricts,
    activeProvince,
    districtNameLookup,
  ]);

  const recallItems = useMemo(() => {
    if (isWorld) {
      return (scope === 'capitals' ? worldCapitalsList : worldList).map((w) => ({
        id: w.code,
        th: scope === 'capitals' && w.capital ? w.capital.th : w.name.th,
        en: scope === 'capitals' && w.capital ? w.capital.en : w.name.en,
        sub:
          scope === 'capitals'
            ? w.name[uiLang]
            : `${w.continent[uiLang]}${w.capital ? ` · ${w.capital[uiLang]}` : ''}`,
      }));
    }
    if (scope === 'capitals') {
      return activeCapitals.map((c) => {
        const prov = provinceLookup.get(c.parentCode);
        return {
          id: c.parentCode,
          th: c.name.th,
          en: c.name.en,
          sub: prov ? prov.name[uiLang] : c.parentCode,
        };
      });
    }
    if (scope === 'provinces' || (country !== 'TH' && country !== 'LA')) {
      return activeProvinces.map((p) => ({
        id: p.code,
        th: p.name.th,
        en: p.name.en,
        sub: p.regionName[uiLang],
      }));
    }
    if (scope === 'districts') {
      return activeDistricts.map((d) => ({
        id: d.code,
        th: d.name.th,
        en: d.name.en,
        sub:
          d.provinceName?.[uiLang] ??
          provinceLookup.get(d.parentId)?.regionName[uiLang] ??
          activeProvince?.meta.name[uiLang] ??
          '',
      }));
    }
    return activeSubdistricts.map((s) => ({
      id: s.code,
      th: s.name.th,
      en: s.name.en,
      sub:
        ('provinceName' in s && s.provinceName
          ? `${s.provinceName[uiLang]} · `
          : '') + (districtNameLookup.get(s.districtCode)?.[uiLang] ?? ''),
    }));
  }, [
    isWorld,
    country,
    scope,
    uiLang,
    worldList,
    worldCapitalsList,
    activeCapitals,
    activeProvinces,
    activeDistricts,
    activeSubdistricts,
    provinceLookup,
    districtNameLookup,
    activeProvince,
  ]);

  const recallTotal = recallItems.length;
  const recallFoundSet = new Set(recallFoundIds);
  const recallRevealedSet = new Set(recallRevealedIds);

  const recallPlaceholder = useMemo(() => {
    if (isWorld) {
      return scope === 'capitals'
        ? t.recallPlaceholderWorldCapital
        : t.recallPlaceholderWorld;
    }
    if (scope === 'capitals') return t.recallPlaceholderCapitalGeneric;
    if (country === 'TH' || country === 'LA') {
      if (scope === 'districts') return t.recallPlaceholderDistrict;
      if (scope === 'subdistricts') return t.recallPlaceholderSubdistrict;
    }
    return entry?.recallPlaceholder[uiLang] ?? t.recallPlaceholderCapitalGeneric;
  }, [isWorld, country, scope, uiLang, entry, t]);

  const handleRecallSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recallInput.trim()) return;
    submitRecallInput(recallInput);
    setRecallInput('');
  };

  const regionShortLookup = entry?.shortRegions ?? {};
  const showRegionTabs =
    !isWorld &&
    regionsInCountry.length > 0 &&
    (scope === 'provinces' ||
      scope === 'capitals' ||
      !focusedProvinceCode);

  const mobileSummary = useMemo(() => {
    if (isWorld) {
      return selectedWorldItem
        ? `${selectedWorldItem.name[uiLang]}${
            selectedWorldItem.capital ? ` · ${selectedWorldItem.capital[uiLang]}` : ''
          }`
        : scope === 'capitals'
          ? t.scopeWorldCapitals
          : t.scopeWorldCountries;
    }
    if (mode === 'locate' && locateTargetMeta) {
      return `${t.locatePrompt} ${quizLang === 'en' ? locateTargetMeta.en : locateTargetMeta.th}`;
    }
    if (selectedCapital) return `${selectedCapital.name[uiLang]}`;
    if (selectedProvince) return `${selectedProvince.name[uiLang]}`;
    if (selectedDistrict) return `${selectedDistrict.name[uiLang]}`;
    if (selectedSubdistricts.length > 0) return `${selectedSubdistricts[0].name[uiLang]}`;
    return entry?.name[uiLang] ?? t.worldTitle;
  }, [
    isWorld,
    selectedWorldItem,
    scope,
    mode,
    locateTargetMeta,
    quizLang,
    selectedCapital,
    selectedProvince,
    selectedDistrict,
    selectedSubdistricts,
    entry,
    uiLang,
    t,
  ]);

  const activeDistrictName =
    focusedDistrictCode && activeProvince
      ? activeProvince.districts.find((d) => d.code === focusedDistrictCode)
      : null;

  return (
    <aside
      className={`control-panel ${mobileSheetOpen ? 'mobile-open' : 'mobile-collapsed'}`}
      aria-label="Study Controls"
    >
      {/* Mobile Handle Header */}
      <button
        type="button"
        className="mobile-sheet-header"
        onClick={() => setMobileSheetOpen(!mobileSheetOpen)}
      >
        <div className="mobile-handle-bar" />
        <div className="mobile-sheet-title-row">
          <span className="mobile-sheet-summary">{mobileSummary}</span>
          <span className="mobile-sheet-toggle">
            {mobileSheetOpen ? (
              <>
                <ChevronDown size={15} /> {t.mobileCollapse}
              </>
            ) : (
              <>
                <ChevronUp size={15} /> {t.mobileExpand}
              </>
            )}
          </span>
        </div>
      </button>

      {/* Top Mode Tabs */}
      <div className="mode-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'explore'}
          className={`mode-tab ${mode === 'explore' ? 'active' : ''}`}
          onClick={() => setMode('explore')}
        >
          <Compass size={14} />
          <span>{t.modeExplore}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'locate'}
          className={`mode-tab ${mode === 'locate' ? 'active' : ''}`}
          onClick={() => setMode('locate')}
        >
          <MousePointerClick size={14} />
          <span>{t.modeLocate}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'recall'}
          className={`mode-tab ${mode === 'recall' ? 'active' : ''}`}
          onClick={() => setMode('recall')}
        >
          <Keyboard size={14} />
          <span>{t.modeRecall}</span>
        </button>
      </div>

      {/* Subbar: Continent Zones & Status Filter for WORLD | Regions & Breadcrumbs for Countries */}
      <div className="panel-subbar">
        {isWorld ? (
          <div className="subbar-stack">
            <div className="region-tabs">
              {WORLD_CONTINENT_TABS.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  className={`region-tab ${worldZoneFilter === z.id ? 'active' : ''}`}
                  onClick={() => setWorldZoneFilter(z.id)}
                >
                  {z.label[uiLang]}
                </button>
              ))}
            </div>
            <div className="region-tabs">
              {(['all', 'playable', 'soon'] as const).map((wf) => (
                <button
                  key={wf}
                  type="button"
                  className={`region-tab ${worldFilter === wf ? 'active' : ''}`}
                  onClick={() => setWorldFilter(wf)}
                >
                  {wf === 'all'
                    ? `${t.worldFilterAll} (${worldList.length})`
                    : wf === 'playable'
                      ? t.worldFilterPlayable
                      : t.worldFilterSoon}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="subbar-stack">
            {country === 'TH' && focusedProvinceCode && (
              <div className="breadcrumb-row">
                <button
                  type="button"
                  className="back-chip"
                  onClick={() => {
                    if (scope === 'subdistricts' && focusedDistrictCode) {
                      focusDistrict(null);
                    } else if (scope === 'districts') {
                      enterAllDistricts('all');
                    } else if (scope === 'subdistricts') {
                      enterAllSubdistricts('all');
                    } else {
                      enterThailandOverview('all');
                    }
                  }}
                >
                  <ArrowLeft size={13} />
                  <span>
                    {scope === 'districts'
                      ? t.backToAllDistricts
                      : scope === 'subdistricts' && !focusedDistrictCode
                        ? t.backToAllSubdistricts
                        : t.backToCountry}
                  </span>
                </button>
                <span className="crumb-label">
                  {activeProvince?.meta.name[uiLang]}
                  {activeDistrictName ? ` · ${activeDistrictName.name[uiLang]}` : ''}
                </span>
              </div>
            )}

            {country === 'LA' && focusedProvinceCode && (
              <div className="breadcrumb-row">
                <button
                  type="button"
                  className="back-chip"
                  onClick={() => enterLaosOverview('all')}
                >
                  <ArrowLeft size={13} />
                  <span>{t.backToCountry}</span>
                </button>
                <span className="crumb-label">
                  {activeProvince?.meta.name[uiLang]}
                </span>
              </div>
            )}

            {showRegionTabs && (
              <div className="region-tabs">
                <button
                  type="button"
                  className={`region-tab ${regionFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setRegionFilter('all')}
                >
                  {t.filterAll}
                </button>
                {regionsInCountry.map((r) => (
                  <button
                    key={r.code}
                    type="button"
                    className={`region-tab ${regionFilter === r.code ? 'active' : ''}`}
                    onClick={() => setRegionFilter(r.code as RegionFilter)}
                  >
                    {regionShortLookup[r.code]?.[uiLang] ?? r.name[uiLang]}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quiz Answer Language */}
      {mode !== 'explore' && (
        <div className="quiz-lang-bar">
          <span className="quiz-lang-label">{t.quizLangLabel}</span>
          <div className="pill-group-mini">
            {(['th', 'en', 'both'] as AnswerLanguage[]).map((opt) => (
              <button
                key={opt}
                type="button"
                className={`mini-pill ${quizLang === opt ? 'active' : ''}`}
                onClick={() => setQuizLang(opt)}
              >
                {opt === 'th' ? 'ไทย' : opt === 'en' ? 'EN' : t.quizLangBoth}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Scrollable Content Area */}
      <div className="panel-body">
        {/* ==================== EXPLORE MODE ==================== */}
        {mode === 'explore' && (
          <div className="explore-view">
            {/* WORLD DETAIL CARD */}
            {isWorld && selectedWorldItem ? (
              <div className="detail-card coming-soon-card">
                <div className="detail-head">
                  <span
                    className={`detail-code-badge ${
                      selectedWorldItem.playableCode ? 'emerald' : ''
                    }`}
                  >
                    {selectedWorldItem.playableCode
                      ? t.playableBadge
                      : t.comingSoonBadge}{' '}
                    · {selectedWorldItem.continent[uiLang]}
                  </span>
                  <button
                    type="button"
                    className="icon-btn tiny"
                    onClick={() => {
                      selectComingSoonCountry(null);
                      setSelectedId(null);
                    }}
                  >
                    <X size={13} />
                  </button>
                </div>
                <h2 className="detail-name-th">{selectedWorldItem.name.th}</h2>
                <p className="detail-name-en">{selectedWorldItem.name.en}</p>

                {selectedWorldItem.capital && (
                  <div className="capital-mini-pill">
                    <MapPin size={13} />
                    <span>
                      {t.worldCapitalBadge}:{' '}
                      <strong>
                        {selectedWorldItem.capital.th} ({selectedWorldItem.capital.en})
                      </strong>
                    </span>
                  </div>
                )}

                {selectedWorldItem.playableCode ? (
                  <button
                    type="button"
                    className="action-btn primary"
                    onClick={() =>
                      setCountry(selectedWorldItem.playableCode!, 'all', 'provinces')
                    }
                  >
                    <span>{t.enterPlayableCountry}</span>
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <p className="explore-prompt-sub">{t.comingSoonLong}</p>
                )}
              </div>
            ) : !isWorld && scope === 'capitals' && selectedCapital ? (
              /* COUNTRY CAPITAL DETAIL CARD */
              <div className="detail-card">
                <div className="detail-head">
                  <span className="detail-code-badge amber">
                    <MapPin size={12} /> {t.capitalHeaderBadge}
                  </span>
                  <button
                    type="button"
                    className="icon-btn tiny"
                    onClick={() => setSelectedId(null)}
                  >
                    <X size={13} />
                  </button>
                </div>
                <h2 className="detail-name-th">{selectedCapital.name.th}</h2>
                <p className="detail-name-en">{selectedCapital.name.en}</p>
                {(() => {
                  const parentProv = provinceLookup.get(selectedCapital.parentCode);
                  if (!parentProv) return null;
                  return (
                    <>
                      <div className="detail-metrics">
                        <div className="metric-item">
                          <span className="metric-label">
                            {parentProv.typeLabel[uiLang]}
                          </span>
                          <strong>{parentProv.name[uiLang]}</strong>
                        </div>
                        <div className="metric-item">
                          <span className="metric-label">
                            {uiLang === 'th' ? 'ภูมิภาค' : 'Region'}
                          </span>
                          <strong>{parentProv.regionName[uiLang]}</strong>
                        </div>
                      </div>
                      {parentProv.motto && (
                        <div className="motto-block">
                          <span className="motto-title">
                            <Sparkles size={12} /> {t.mottoLabel}
                          </span>
                          <p className="motto-text">
                            {typeof parentProv.motto === 'string'
                              ? parentProv.motto
                              : parentProv.motto[uiLang]}
                          </p>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            ) : !isWorld &&
              (scope === 'provinces' || (country !== 'TH' && country !== 'LA')) &&
              selectedProvince ? (
              /* ADMIN-1 DIVISION DETAIL CARD */
              <div className="detail-card">
                <div className="detail-head">
                  <span className="detail-code-badge">
                    {selectedProvince.regionName[uiLang]} ·{' '}
                    {selectedProvince.typeLabel[uiLang]}
                  </span>
                  <button
                    type="button"
                    className="icon-btn tiny"
                    onClick={() => setSelectedId(null)}
                  >
                    <X size={13} />
                  </button>
                </div>
                <h2 className="detail-name-th">{selectedProvince.name.th}</h2>
                <p className="detail-name-en">{selectedProvince.name.en}</p>

                {capitalByParentMap.has(selectedProvince.code) && (
                  <div className="capital-mini-pill">
                    <MapPin size={13} />
                    <span>
                      {t.capitalHeaderBadge}:{' '}
                      <strong>
                        {capitalByParentMap.get(selectedProvince.code)!.name[uiLang]}
                      </strong>
                    </span>
                  </div>
                )}

                <div className="detail-metrics">
                  <div className="metric-item">
                    <span className="metric-label">{t.areaSqKm}</span>
                    <strong>{selectedProvince.areaSqKm.toLocaleString()}</strong>
                  </div>
                  {(country === 'TH' || country === 'LA') && (
                    <div className="metric-item">
                      <span className="metric-label">
                        {selectedProvince.districtType[uiLang]}
                      </span>
                      <strong>{selectedProvince.districtCount}</strong>
                    </div>
                  )}
                </div>

                {selectedProvince.motto && (
                  <div className="motto-block">
                    <span className="motto-title">
                      <Sparkles size={12} /> {t.mottoLabel}
                    </span>
                    <p className="motto-text">
                      {typeof selectedProvince.motto === 'string'
                        ? selectedProvince.motto
                        : selectedProvince.motto[uiLang]}
                    </p>
                  </div>
                )}

                {districtsOfSelectedProvince.length > 0 && (
                  <div className="inline-sublist">
                    <div className="inline-sublist-head">
                      <span>{t.districtListHeader}</span>
                      <strong>{districtsOfSelectedProvince.length}</strong>
                    </div>
                    <div className="inline-chips-plain">
                      {districtsOfSelectedProvince.map((d) => (
                        <button
                          key={d.code}
                          type="button"
                          className="inline-chip"
                          onClick={() => {
                            if (country === 'TH') focusDistrict(d.code, 'explore');
                            else {
                              enterLaosDistricts('all');
                              setTimeout(() => {
                                useTerraStore.getState().setSelectedId(d.code);
                              }, 60);
                            }
                          }}
                        >
                          {d.name[uiLang]}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {(country === 'TH' || country === 'LA') && (
                  <div className="detail-actions-col">
                    {country === 'TH' && (
                      <button
                        type="button"
                        className="action-btn primary"
                        onClick={() =>
                          enterProvince(selectedProvince.code, 'explore')
                        }
                      >
                        <Compass size={14} />
                        <span>{t.zoomIntoProvince}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="action-btn accent-teal"
                      onClick={() =>
                        enterProvince(selectedProvince.code, 'locate')
                      }
                    >
                      <MousePointerClick size={14} />
                      <span>{t.practiceThisProvince}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : !isWorld && scope === 'districts' && selectedDistrict ? (
              /* DISTRICT DETAIL CARD (TH / LA) */
              <div className="detail-card">
                <div className="detail-head">
                  <span className="detail-code-badge">
                    {selectedDistrict.provinceName?.[uiLang] ??
                      activeProvince?.meta.name[uiLang]}{' '}
                    · {selectedDistrict.code}
                  </span>
                  <button
                    type="button"
                    className="icon-btn tiny"
                    onClick={() => setSelectedId(null)}
                  >
                    <X size={13} />
                  </button>
                </div>
                <h2 className="detail-name-th">{selectedDistrict.name.th}</h2>
                <p className="detail-name-en">{selectedDistrict.name.en}</p>

                <div className="detail-metrics">
                  <div className="metric-item">
                    <span className="metric-label">{t.areaSqKm}</span>
                    <strong>{selectedDistrict.areaSqKm.toLocaleString()}</strong>
                  </div>
                  {country === 'TH' && (
                    <div className="metric-item">
                      <span className="metric-label">{t.subdistrictsCountLabel}</span>
                      <strong>{selectedDistrict.subdistrictCount}</strong>
                    </div>
                  )}
                </div>

                {subdistrictsOfSelectedDistrict.length > 0 && (
                  <div className="inline-sublist">
                    <div className="inline-sublist-head">
                      <span>{t.subdistrictListHeader}</span>
                      <strong>{subdistrictsOfSelectedDistrict.length}</strong>
                    </div>
                    <div className="inline-chips-plain">
                      {subdistrictsOfSelectedDistrict.map((s) => (
                        <button
                          key={s.code}
                          type="button"
                          className="inline-chip"
                          onClick={() => {
                            focusDistrict(selectedDistrict.code, 'explore');
                            setTimeout(
                              () => useTerraStore.getState().setSelectedId(s.shapeId),
                              60,
                            );
                          }}
                        >
                          {s.name[uiLang]}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {country === 'TH' && (
                  <div className="detail-actions-col">
                    <button
                      type="button"
                      className="action-btn primary"
                      onClick={() =>
                        focusDistrict(selectedDistrict.code, 'explore')
                      }
                    >
                      <Compass size={14} />
                      <span>{t.zoomIntoSubdistricts}</span>
                    </button>
                    <button
                      type="button"
                      className="action-btn accent-teal"
                      onClick={() =>
                        focusDistrict(selectedDistrict.code, 'locate')
                      }
                    >
                      <MousePointerClick size={14} />
                      <span>{t.practiceThisDistrict}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : !isWorld &&
              scope === 'subdistricts' &&
              selectedSubdistricts.length > 0 ? (
              /* SUBDISTRICT DETAIL CARD (TH) */
              <div className="detail-card">
                <div className="detail-head">
                  <span className="detail-code-badge">
                    {((selectedSubdistricts[0] as Partial<AllSubdistrictItem>)
                      .provinceName?.[uiLang] ??
                      activeProvince?.meta.name[uiLang]) ??
                      ''}{' '}
                    ·{' '}
                    {districtNameLookup.get(selectedSubdistricts[0].districtCode)?.[
                      uiLang
                    ] ?? ''}
                  </span>
                  <button
                    type="button"
                    className="icon-btn tiny"
                    onClick={() => setSelectedId(null)}
                  >
                    <X size={13} />
                  </button>
                </div>
                <h2 className="detail-name-th">{selectedSubdistricts[0].name.th}</h2>
                <p className="detail-name-en">{selectedSubdistricts[0].name.en}</p>
                {(() => {
                  const sid = selectedSubdistricts[0].shapeId;
                  const areaVal =
                    activeProvince?.subdistrictShapes.find((sh) => sh.shapeId === sid)
                      ?.areaSqKm ??
                    allSubdistrictsData?.shapes.find((sh) => sh.shapeId === sid)
                      ?.areaSqKm ??
                    0;
                  return (
                    <div className="detail-metrics">
                      <div className="metric-item">
                        <span className="metric-label">{t.areaSqKm}</span>
                        <strong>{areaVal.toLocaleString()}</strong>
                      </div>
                    </div>
                  );
                })()}
                {focusedProvinceCode && (
                  <button
                    type="button"
                    className="action-btn primary"
                    onClick={() => enterAllSubdistricts('all')}
                  >
                    <ArrowLeft size={14} />
                    <span>{t.backToAllSubdistricts}</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="explore-prompt">
                <MapPin size={18} className="accent-teal-icon" />
                <div className="explore-prompt-text">
                  <strong>{isWorld ? t.worldPromptTitle : t.explorePromptTitle}</strong>
                  <span>
                    {isWorld
                      ? scope === 'capitals'
                        ? t.worldCapitalsPromptHint
                        : t.worldPromptHint
                      : t.explorePromptHint}
                  </span>
                </div>
              </div>
            )}

            {/* Search Input */}
            <div className="search-box">
              <Search size={14} className="search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isWorld ? t.worldSearchPlaceholder : t.searchPlaceholder}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="icon-btn tiny"
                  onClick={() => setSearchQuery('')}
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* Directory List */}
            <div className="entity-list">
              {isWorld &&
                filteredItems.map((raw) => {
                  const wc = raw as (typeof worldData.countries)[number];
                  const isCap = scope === 'capitals' && wc.capital;
                  const isSel = selectedWorldItem?.code === wc.code;
                  return (
                    <button
                      key={wc.code}
                      type="button"
                      className={`entity-row ${isSel ? 'selected' : ''}`}
                      onClick={() => {
                        if (scope === 'capitals') {
                          selectComingSoonCountry(wc, autoFollow);
                        } else if (wc.playableCode) {
                          setCountry(wc.playableCode, 'all', 'provinces');
                        } else {
                          selectComingSoonCountry(wc, true);
                        }
                      }}
                    >
                      <div className="entity-row-main">
                        <strong>{isCap ? wc.capital![uiLang] : wc.name[uiLang]}</strong>
                        <span>
                          {isCap
                            ? `${wc.name[uiLang]} · ${wc.continent[uiLang]}`
                            : `${wc.name[uiLang === 'th' ? 'en' : 'th']} · ${wc.continent[uiLang]}`}
                        </span>
                      </div>
                      <span
                        className={`world-mini-badge ${
                          wc.playableCode ? 'playable' : 'soon'
                        }`}
                      >
                        {wc.playableCode ? t.playableBadge : t.comingSoonBadge}
                      </span>
                    </button>
                  );
                })}

              {!isWorld &&
                scope === 'capitals' &&
                filteredItems.map((raw) => {
                  const city = raw as CityItem;
                  const parentProv = provinceLookup.get(city.parentCode);
                  return (
                    <button
                      key={city.id}
                      type="button"
                      className={`entity-row ${
                        selectedId === city.parentCode ? 'selected' : ''
                      }`}
                      onClick={() => setSelectedId(city.parentCode)}
                    >
                      <div className="entity-row-main">
                        <strong>{city.name[uiLang]}</strong>
                        <span>
                          {city.name[uiLang === 'th' ? 'en' : 'th']}
                          {parentProv ? ` · ${parentProv.name[uiLang]}` : ''}
                        </span>
                      </div>
                      <span className="entity-code">{city.parentCode}</span>
                    </button>
                  );
                })}

              {!isWorld &&
                (scope === 'provinces' || (country !== 'TH' && country !== 'LA')) &&
                scope !== 'capitals' &&
                filteredItems.map((raw) => {
                  const prov = raw as (typeof allProvincesInCountry)[number];
                  const cap = capitalByParentMap.get(prov.code);
                  return (
                    <button
                      key={prov.code}
                      type="button"
                      className={`entity-row ${selectedId === prov.code ? 'selected' : ''}`}
                      onClick={() => setSelectedId(prov.code)}
                    >
                      <div className="entity-row-main">
                        <strong>{prov.name[uiLang]}</strong>
                        <span>
                          {prov.name[uiLang === 'th' ? 'en' : 'th']}
                          {cap ? ` · ${cap.name[uiLang]}` : ''}
                        </span>
                      </div>
                      <span className="entity-code">{prov.code}</span>
                    </button>
                  );
                })}

              {!isWorld &&
                (country === 'TH' || country === 'LA') &&
                scope === 'districts' &&
                filteredItems.map((raw) => {
                  const dist = raw as (typeof activeDistricts)[number];
                  return (
                    <button
                      key={dist.code}
                      type="button"
                      className={`entity-row ${selectedId === dist.code ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedId(dist.code);
                        flyToEntity(dist.code);
                      }}
                    >
                      <div className="entity-row-main">
                        <strong>{dist.name[uiLang]}</strong>
                        <span>
                          {dist.provinceName?.[uiLang] ??
                            activeProvince?.meta.name[uiLang] ??
                            provinceLookup.get(dist.parentId)?.regionName[uiLang] ??
                            ''}
                        </span>
                      </div>
                      <span className="entity-code">{dist.code}</span>
                    </button>
                  );
                })}

              {!isWorld &&
                country === 'TH' &&
                scope === 'subdistricts' &&
                filteredItems.map((raw) => {
                  const sub = raw as AllSubdistrictItem;
                  return (
                    <button
                      key={sub.code}
                      type="button"
                      className={`entity-row ${
                        selectedId === sub.shapeId ? 'selected' : ''
                      }`}
                      onClick={() => {
                        if (!focusedProvinceCode && sub.provinceCode) {
                          focusSubdistrictFromNational(sub);
                        } else {
                          setSelectedId(sub.shapeId);
                          flyToEntity(sub.shapeId);
                        }
                      }}
                    >
                      <div className="entity-row-main">
                        <strong>{sub.name[uiLang]}</strong>
                        <span>
                          {sub.provinceName ? `${sub.provinceName[uiLang]} · ` : ''}
                          {districtNameLookup.get(sub.districtCode)?.[uiLang] ?? ''}
                        </span>
                      </div>
                      <span className="entity-code">{sub.code}</span>
                    </button>
                  );
                })}
            </div>
          </div>
        )}

        {/* ==================== LOCATE MODE ==================== */}
        {mode === 'locate' && (
          <div className="quiz-view">
            <div className="quiz-stats-row">
              <span className="stat-pill">
                <CheckCircle2 size={13} /> {locateCorrectIds.length} / {quizPoolCount}
              </span>
              <span className="stat-pill streak">
                <Flame size={13} /> {locateStreak}
              </span>
            </div>

            {locateTargetMeta ? (
              <div className="locate-prompt-card">
                <span className="locate-label">
                  {locateTargetMeta.isWorldTarget
                    ? locateTargetMeta.isCapitalTarget
                      ? t.locateWorldCapitalPrompt
                      : t.locateWorldCountryPrompt
                    : locateTargetMeta.isCapitalTarget
                      ? t.locateCapitalPrompt
                      : t.locatePrompt}
                </span>

                {(quizLang === 'th' || quizLang === 'both') && (
                  <h2 className="locate-target-th">{locateTargetMeta.th}</h2>
                )}
                {(quizLang === 'en' || quizLang === 'both') && (
                  <p className="locate-target-en">{locateTargetMeta.en}</p>
                )}

                <span className="locate-subhint">
                  {locateTargetMeta.isCapitalTarget
                    ? t.locateCapitalSubPrompt
                    : locateTargetMeta.isWorldTarget
                      ? t.locateWorldCountrySubPrompt
                      : t.locateSubPrompt}
                </span>

                {locateHintActive && locateTargetMeta.hint && (
                  <div className="locate-hint-banner">
                    {t.locateHintPrefix} <strong>{locateTargetMeta.hint}</strong>
                  </div>
                )}

                {locateLastStatus !== 'none' && (
                  <div className={`feedback-pill ${locateLastStatus}`}>
                    {locateLastStatus === 'correct'
                      ? uiLang === 'th'
                        ? 'ถูกต้อง!'
                        : 'Correct!'
                      : locateLastStatus === 'wrong'
                        ? uiLang === 'th'
                          ? 'ยังไม่ตรงจุด ลองอีกครั้ง'
                          : 'Not this one — try again'
                        : t.locateSkipped}
                  </div>
                )}

                <div className="quiz-actions-row">
                  <button
                    type="button"
                    className="btn-secondary-mini"
                    onClick={activateLocateHint}
                  >
                    <HelpCircle size={13} />
                    <span>{t.hintBtn}</span>
                  </button>
                  <button
                    type="button"
                    className="btn-secondary-mini"
                    onClick={skipLocateQuestion}
                  >
                    <SkipForward size={13} />
                    <span>{t.skipBtn}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="quiz-complete-card">
                <CheckCircle2 size={28} className="accent-emerald-icon" />
                <p>{t.locateCompleted}</p>
                <button
                  type="button"
                  className="btn-forge-primary"
                  onClick={startLocateSession}
                >
                  <RotateCcw size={14} />
                  <span>{t.locateRestart}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* ==================== RECALL MODE ==================== */}
        {mode === 'recall' && (
          <div className="quiz-view">
            <div className="quiz-stats-row">
              <span className="stat-pill">
                <CheckCircle2 size={13} /> {t.recallFoundCount} {recallFoundIds.length} /{' '}
                {recallTotal}
              </span>
              <span className="stat-pill streak">
                <Flame size={13} /> {recallStreak}
              </span>
            </div>

            <form className="recall-form" onSubmit={handleRecallSubmit}>
              <input
                type="text"
                value={recallInput}
                onChange={(e) => setRecallInput(e.target.value)}
                placeholder={recallPlaceholder}
                autoFocus
              />
              <button type="submit" className="btn-forge-primary">
                {t.recallSubmit}
              </button>
            </form>

            {recallFeedback.type !== 'idle' && (
              <div className={`feedback-pill ${recallFeedback.type}`}>
                {recallFeedback.type === 'correct' && recallFeedback.label}
                {recallFeedback.type === 'already' &&
                  `${t.recallAlreadyFound}: ${recallFeedback.label}`}
                {recallFeedback.type === 'wrong' && t.recallNotMatched}
              </div>
            )}

            <div className="quiz-actions-row">
              <button
                type="button"
                className="btn-secondary-mini"
                onClick={revealRemainingRecall}
              >
                <Eye size={13} />
                <span>{t.recallRevealAll}</span>
              </button>
              <button
                type="button"
                className="btn-secondary-mini"
                onClick={resetRecallSession}
              >
                <RotateCcw size={13} />
                <span>{t.recallReset}</span>
              </button>
            </div>

            {recallTotal > 0 && recallFoundIds.length >= recallTotal && (
              <div className="feedback-pill correct">{t.recallCompleted}</div>
            )}

            <div className="recall-chip-grid">
              {recallItems.map((it) => {
                const isFound = recallFoundSet.has(it.id);
                const isRev = recallRevealedSet.has(it.id);
                if (!isFound && !isRev) return null;
                return (
                  <div
                    key={it.id}
                    className={`recall-chip ${isFound ? 'found' : 'revealed'}`}
                  >
                    <strong>{uiLang === 'th' ? it.th : it.en}</strong>
                    <span>{it.sub}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Saved Progress Summary Bar (opens ProgressModal) */}
      <div className="panel-footer">
        <button
          type="button"
          className="progress-summary-btn"
          onClick={() => setProgressOpen(true)}
        >
          <BarChart3 size={14} />
          <span>
            {t.progressBtnLabel}: {mode === 'locate' ? modeRecord.locateDone.length : modeRecord.recallDone.length} / {quizPoolCount}
          </span>
        </button>
      </div>
    </aside>
  );
};
