import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Check,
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
} from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';
import type { AnswerLanguage, RegionFilter } from '../types/geo';

export const ControlPanel: React.FC = () => {
  const {
    thailandData,
    centralDistrictsData,
    activeProvince,
    uiLang,
    quizLang,
    mode,
    scope,
    regionFilter,
    focusedProvinceCode,
    focusedDistrictCode,
    districtFilter,
    selectedId,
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
    setMode,
    setQuizLang,
    setRegionFilter,
    setDistrictFilter,
    enterThailandOverview,
    enterCentralDistricts,
    enterProvince,
    focusDistrict,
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

  // Active items per scope
  const activeProvinces = useMemo(() => {
    return thailandData.provinces.filter(
      (p) => regionFilter === 'all' || p.regionCode === regionFilter,
    );
  }, [thailandData.provinces, regionFilter]);

  const activeDistricts = useMemo(() => {
    if (focusedProvinceCode && activeProvince) {
      return activeProvince.districts.filter((d) => {
        if (districtFilter === 'inner') return d.isInnerCore;
        if (districtFilter === 'outer') return !d.isInnerCore;
        return true;
      });
    }
    return centralDistrictsData.districts;
  }, [focusedProvinceCode, activeProvince, districtFilter, centralDistrictsData.districts]);

  const activeSubdistricts = useMemo(() => {
    if (!activeProvince) return [];
    if (focusedDistrictCode) {
      return activeProvince.subdistricts.filter(
        (s) => s.districtCode === focusedDistrictCode,
      );
    }
    return activeProvince.subdistricts;
  }, [activeProvince, focusedDistrictCode]);

  // Selected entity for Explore detail card
  const selectedProvince = useMemo(() => {
    if (scope !== 'provinces' || !selectedId) return null;
    return thailandData.provinces.find((p) => p.code === selectedId) ?? null;
  }, [scope, selectedId, thailandData.provinces]);

  const selectedDistrict = useMemo(() => {
    if (scope !== 'districts' || !selectedId) return null;
    return activeDistricts.find((d) => d.code === selectedId) ?? null;
  }, [scope, selectedId, activeDistricts]);

  // Subdistricts inside selectedDistrict (if activeProvince matches)
  const subdistrictsOfSelectedDistrict = useMemo(() => {
    if (!selectedDistrict || !activeProvince) return [];
    if (selectedDistrict.parentId !== activeProvince.meta.provinceCode) return [];
    return activeProvince.subdistricts.filter(
      (s) => s.districtCode === selectedDistrict.code,
    );
  }, [selectedDistrict, activeProvince]);

  const selectedSubdistrictInfo = useMemo(() => {
    if (scope !== 'subdistricts' || !selectedId || !activeProvince) return null;
    const shape = activeProvince.subdistrictShapes.find(
      (s) => s.shapeId === selectedId,
    );
    if (!shape) return null;
    const item = activeProvince.subdistricts.find(
      (sub) => sub.code === shape.codes[0],
    );
    if (!item) return null;
    const parentDistrict = activeProvince.districts.find(
      (d) => d.code === shape.districtCode,
    );
    return { shape, item, parentDistrict };
  }, [scope, selectedId, activeProvince]);

  // Filtered list for Explore
  const filteredProvinces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeProvinces.filter(
      (p) =>
        !q ||
        p.name.th.toLowerCase().includes(q) ||
        p.name.en.toLowerCase().includes(q) ||
        p.code.includes(q),
    );
  }, [activeProvinces, searchQuery]);

  const filteredDistricts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeDistricts.filter(
      (d) =>
        !q ||
        d.name.th.toLowerCase().includes(q) ||
        d.name.en.toLowerCase().includes(q) ||
        (d.provinceName?.th.toLowerCase().includes(q) ?? false) ||
        d.code.includes(q),
    );
  }, [activeDistricts, searchQuery]);

  const filteredSubdistricts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeSubdistricts.filter(
      (s) =>
        !q ||
        s.name.th.toLowerCase().includes(q) ||
        s.name.en.toLowerCase().includes(q) ||
        s.postalCodes.some((pc) => pc.includes(q)),
    );
  }, [activeSubdistricts, searchQuery]);

  // Locate target
  const locateTarget = useMemo(() => {
    if (mode !== 'locate' || locateIndex >= locateQueue.length) return null;
    const targetCode = locateQueue[locateIndex];
    if (scope === 'provinces') {
      const p = thailandData.provinces.find((x) => x.code === targetCode);
      if (!p) return null;
      return {
        code: p.code,
        th: `${p.typeLabel.th}${p.name.th}`,
        en: p.name.en,
        hintZone: p.regionName[uiLang],
      };
    }
    if (scope === 'districts') {
      const d = activeDistricts.find((x) => x.code === targetCode);
      if (!d) return null;
      return {
        code: d.code,
        th: `${d.typeLabel.th}${d.name.th}`,
        en: `${d.name.en} ${d.typeLabel.en}`,
        hintZone: d.provinceName
          ? d.provinceName[uiLang]
          : d.isInnerCore
            ? uiLang === 'th'
              ? 'โซนชั้นใน'
              : 'Inner Core'
            : uiLang === 'th'
              ? 'โซนรอบนอก'
              : 'Outer Ring',
      };
    }
    if (!activeProvince) return null;
    const sub = activeProvince.subdistricts.find((s) => s.code === targetCode);
    if (!sub) return null;
    const dist = activeProvince.districts.find((d) => d.code === sub.districtCode);
    return {
      code: sub.code,
      th: `${sub.typeLabel.th}${sub.name.th}`,
      en: `${sub.name.en} ${sub.typeLabel.en}`,
      hintZone: dist
        ? uiLang === 'th'
          ? `อยู่ใน${dist.typeLabel.th}${dist.name.th}`
          : `Located in ${dist.name.en}`
        : '',
    };
  }, [
    mode,
    locateIndex,
    locateQueue,
    scope,
    thailandData.provinces,
    activeDistricts,
    activeProvince,
    uiLang,
  ]);

  // Separate progress for current scope (NO 0% / 100%)
  const progKey = getCurrentProgressKey();
  const currentProg = useMemo(
    () =>
      progress[progKey] ?? {
        explored: [],
        locateDone: [],
        recallDone: [],
      },
    [progress, progKey],
  );

  const activeIdsSet = useMemo(() => {
    if (scope === 'provinces') return new Set(activeProvinces.map((p) => p.code));
    if (scope === 'districts') return new Set(activeDistricts.map((d) => d.code));
    return new Set(activeSubdistricts.map((s) => s.code));
  }, [scope, activeProvinces, activeDistricts, activeSubdistricts]);

  const modeDoneCount = useMemo(() => {
    const arr =
      mode === 'explore'
        ? currentProg.explored
        : mode === 'locate'
          ? currentProg.locateDone
          : currentProg.recallDone;
    return arr.filter((id) => activeIdsSet.has(id)).length;
  }, [mode, currentProg, activeIdsSet]);

  const modeDoneSet = useMemo(() => {
    const arr =
      mode === 'explore'
        ? currentProg.explored
        : mode === 'locate'
          ? currentProg.locateDone
          : currentProg.recallDone;
    return new Set(arr);
  }, [mode, currentProg]);

  const totalTargetCount = activeIdsSet.size;

  const handleRecallSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recallInput.trim()) return;
    submitRecallInput(recallInput);
    setRecallInput('');
  };

  const focusedDistrictObj =
    focusedDistrictCode && activeProvince
      ? activeProvince.districts.find((d) => d.code === focusedDistrictCode)
      : null;

  const mobileSummaryTitle =
    selectedProvince?.name[uiLang] ??
    selectedDistrict?.name[uiLang] ??
    selectedSubdistrictInfo?.item.name[uiLang] ??
    (scope === 'provinces'
      ? t.thailandTitle
      : focusedProvinceCode && activeProvince
        ? activeProvince.meta.name[uiLang]
        : t.centralTitle);

  const renderQuizLangPills = () => (
    <div className="quiz-lang-row">
      <span className="muted-label">{t.quizLangLabel}:</span>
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
  );

  return (
    <section
      className={`control-panel ${mobileSheetOpen ? 'mobile-expanded' : 'mobile-collapsed'}`}
      aria-label="Study Controls"
    >
      {/* Mobile Bottom Sheet Handle */}
      <div
        className="mobile-sheet-header"
        onClick={() => setMobileSheetOpen(!mobileSheetOpen)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            setMobileSheetOpen(!mobileSheetOpen);
          }
        }}
      >
        <div className="mobile-grabber" />
        <div className="mobile-header-row">
          <div className="mobile-header-summary">
            {mode === 'locate' && locateTarget ? (
              <>
                <span className="badge-forge-italic">{t.modeLocate}</span>
                <strong className="mobile-target-text">
                  {quizLang === 'en' ? locateTarget.en : locateTarget.th}
                </strong>
              </>
            ) : mode === 'recall' ? (
              <>
                <span className="badge-emerald-italic">{t.modeRecall}</span>
                <strong className="mobile-target-text">
                  {recallFoundIds.length} / {totalTargetCount}
                </strong>
              </>
            ) : (
              <>
                <span className="badge-teal-italic">{t.modeExplore}</span>
                <strong className="mobile-target-text">{mobileSummaryTitle}</strong>
              </>
            )}
          </div>
          <span className="mobile-toggle-hint">
            {mobileSheetOpen ? (
              <>
                <span>{t.mobileCollapse}</span>
                <ChevronDown size={16} />
              </>
            ) : (
              <>
                <span>{t.mobileExpand}</span>
                <ChevronUp size={16} />
              </>
            )}
          </span>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="mode-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'explore'}
          className={`mode-tab ${mode === 'explore' ? 'active' : ''}`}
          onClick={() => setMode('explore')}
        >
          <Compass size={15} />
          <span>{t.modeExplore}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'locate'}
          className={`mode-tab ${mode === 'locate' ? 'active' : ''}`}
          onClick={() => setMode('locate')}
        >
          <MousePointerClick size={15} />
          <span>{t.modeLocate}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'recall'}
          className={`mode-tab ${mode === 'recall' ? 'active' : ''}`}
          onClick={() => setMode('recall')}
        >
          <Keyboard size={15} />
          <span>{t.modeRecall}</span>
        </button>
      </div>

      {/* Scope Filters & Left-Aligned Clean Dropdowns */}
      <div className="panel-subbar">
        {scope === 'provinces' && (
          <div className="subbar-stack">
            <div className="select-wrap">
              <select
                className="clean-select"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value as RegionFilter)}
                aria-label="Filter Region"
              >
                <option value="all">{t.regionAll}</option>
                {thailandData.regions.map((r) => (
                  <option key={r.code} value={r.code}>
                    {uiLang === 'th'
                      ? `${r.name.th} (${r.provinceCodes.length})`
                      : `${r.name.en} (${r.provinceCodes.length})`}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="select-chevron" />
            </div>
          </div>
        )}

        {scope === 'districts' && (
          <div className="subbar-stack">
            <div className="subbar-actions-row">
              <button
                type="button"
                className="back-chip"
                onClick={() => enterThailandOverview('all')}
              >
                <ArrowLeft size={13} />
                <span>{t.backToThailand}</span>
              </button>

              {focusedProvinceCode ? (
                <button
                  type="button"
                  className="back-chip secondary"
                  onClick={() => enterCentralDistricts()}
                >
                  <span>{t.centralTitle}</span>
                </button>
              ) : null}
            </div>

            <div className="select-wrap">
              <select
                className="clean-select"
                value={focusedProvinceCode ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val) {
                    void enterProvince(val);
                  } else {
                    enterCentralDistricts();
                  }
                }}
                aria-label="Select Province"
              >
                <option value="">{t.allCentralDistrictsLabel} (232)</option>
                {thailandData.provinces.map((p) => (
                  <option key={p.code} value={p.code}>
                    {uiLang === 'th'
                      ? `${p.name.th} (${p.districtCount} ${p.districtType.th})`
                      : `${p.name.en} (${p.districtCount})`}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="select-chevron" />
            </div>

            {focusedProvinceCode && (
              <div className="filter-pills">
                {(['all', 'inner', 'outer'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`filter-pill ${districtFilter === f ? 'active' : ''}`}
                    onClick={() => setDistrictFilter(f)}
                  >
                    {f === 'all'
                      ? `${t.filterAll} (${activeProvince?.meta.districtCount ?? 0})`
                      : f === 'inner'
                        ? t.filterInner
                        : t.filterOuter}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {scope === 'subdistricts' && activeProvince && (
          <div className="subbar-stack">
            <button
              type="button"
              className="back-chip"
              onClick={() => focusDistrict(null)}
            >
              <ArrowLeft size={13} />
              <span>
                {t.backToProvince} ({activeProvince.meta.name[uiLang]})
              </span>
            </button>

            <div className="select-wrap">
              <select
                className="clean-select"
                value={focusedDistrictCode ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  focusDistrict(val || null);
                }}
                aria-label="Select District"
              >
                <option value="">
                  {t.allSubdistrictsLabel} ({activeProvince.meta.subdistrictCount})
                </option>
                {activeProvince.districts.map((d) => (
                  <option key={d.code} value={d.code}>
                    {uiLang === 'th'
                      ? `${d.typeLabel.th}${d.name.th} (${d.subdistrictCount})`
                      : `${d.name.en} (${d.subdistrictCount})`}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="select-chevron" />
            </div>
          </div>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="panel-body">
        {/* Clean Separate Mode Counter (NO 0% / 100%) */}
        <div className="mode-progress-bar">
          <div className="mode-progress-info">
            <span className="mode-progress-label">
              {mode === 'explore'
                ? t.progressExploreLabel
                : mode === 'locate'
                  ? t.progressLocateLabel
                  : t.progressRecallLabel}
            </span>
            <strong className="mode-progress-fraction">
              {modeDoneCount} / {totalTargetCount}
            </strong>
          </div>

          <div className="mode-progress-right">
            {mode !== 'explore' && (
              <span className="streak-pill">
                <Flame size={13} />
                {mode === 'recall' ? recallStreak : locateStreak}
              </span>
            )}
            <button
              type="button"
              className="progress-link-btn"
              onClick={() => setProgressOpen(true)}
            >
              <BarChart3 size={14} />
              <span>{t.progressBtnLabel}</span>
            </button>
          </div>
        </div>

        {/* MODE 1: EXPLORE */}
        {mode === 'explore' && (
          <div className="explore-content">
            {selectedProvince ? (
              <div className="detail-card">
                <div className="detail-header">
                  <div>
                    <span className="detail-type-italic">
                      {selectedProvince.regionName[uiLang]} · #{selectedProvince.code}
                    </span>
                    <h2 className="detail-title">{selectedProvince.name.th}</h2>
                    <p className="detail-subtitle-italic">
                      {selectedProvince.name.en}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-ghost-sm"
                    onClick={() => flyToEntity(selectedProvince.code)}
                  >
                    <MapPin size={14} />
                  </button>
                </div>

                <div className="detail-metrics">
                  <span>
                    <strong>{selectedProvince.areaSqKm.toLocaleString()}</strong>{' '}
                    {t.areaSqKm}
                  </span>
                  <span>
                    <strong>{selectedProvince.districtCount}</strong>{' '}
                    {selectedProvince.districtType[uiLang]}
                  </span>
                  <span>
                    <strong>{selectedProvince.subdistrictCount}</strong>{' '}
                    {selectedProvince.subdistrictType[uiLang]}
                  </span>
                </div>

                <div className="detail-actions-stack">
                  <button
                    type="button"
                    className="btn-forge-primary"
                    onClick={() => void enterProvince(selectedProvince.code, 'explore')}
                  >
                    <Sparkles size={15} />
                    <span>{t.zoomIntoProvince}</span>
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => void enterProvince(selectedProvince.code, 'recall')}
                  >
                    <Keyboard size={14} />
                    <span>{t.practiceThisProvince}</span>
                  </button>
                </div>
              </div>
            ) : selectedDistrict ? (
              <div className="detail-card">
                <div className="detail-header">
                  <div>
                    <span className="detail-type-italic">
                      {selectedDistrict.typeLabel[uiLang]}
                      {selectedDistrict.provinceName
                        ? ` · ${selectedDistrict.provinceName[uiLang]}`
                        : ''}
                    </span>
                    <h2 className="detail-title">{selectedDistrict.name.th}</h2>
                    <p className="detail-subtitle-italic">
                      {selectedDistrict.name.en}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-ghost-sm"
                    onClick={() => flyToEntity(selectedDistrict.code)}
                  >
                    <MapPin size={14} />
                  </button>
                </div>

                <div className="detail-metrics">
                  <span>
                    <strong>{selectedDistrict.areaSqKm}</strong> {t.areaSqKm}
                  </span>
                  <span>
                    <strong>{selectedDistrict.subdistrictCount}</strong>{' '}
                    {t.subdistrictsCountLabel}
                  </span>
                </div>

                {/* Display subdistricts list inside this district! */}
                {subdistrictsOfSelectedDistrict.length > 0 && (
                  <div className="inline-subdistricts-box">
                    <span className="inline-sub-title">
                      {t.subdistrictListHeader} ({subdistrictsOfSelectedDistrict.length})
                    </span>
                    <div className="inline-sub-chips">
                      {subdistrictsOfSelectedDistrict.map((sub) => (
                        <button
                          key={sub.code}
                          type="button"
                          className="inline-sub-chip"
                          onClick={() => {
                            focusDistrict(selectedDistrict.code, 'explore');
                            setTimeout(() => setSelectedId(sub.shapeId), 60);
                          }}
                        >
                          {uiLang === 'th' ? sub.name.th : sub.name.en}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="detail-actions-stack">
                  <button
                    type="button"
                    className="btn-forge-primary"
                    onClick={() => focusDistrict(selectedDistrict.code, 'explore')}
                  >
                    <Sparkles size={15} />
                    <span>{t.zoomIntoSubdistricts}</span>
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => focusDistrict(selectedDistrict.code, 'recall')}
                  >
                    <Keyboard size={14} />
                    <span>{t.practiceThisDistrict}</span>
                  </button>
                </div>
              </div>
            ) : selectedSubdistrictInfo ? (
              <div className="detail-card">
                <div className="detail-header">
                  <div>
                    <span className="detail-type-italic">
                      {selectedSubdistrictInfo.parentDistrict
                        ? uiLang === 'th'
                          ? `${selectedSubdistrictInfo.parentDistrict.typeLabel.th}${selectedSubdistrictInfo.parentDistrict.name.th}`
                          : selectedSubdistrictInfo.parentDistrict.name.en
                        : ''}
                    </span>
                    <h2 className="detail-title">
                      {selectedSubdistrictInfo.item.typeLabel.th}
                      {selectedSubdistrictInfo.item.name.th}
                    </h2>
                    <p className="detail-subtitle-italic">
                      {selectedSubdistrictInfo.item.name.en}{' '}
                      {selectedSubdistrictInfo.item.postalCodes.length > 0
                        ? `· ${selectedSubdistrictInfo.item.postalCodes.join(', ')}`
                        : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-ghost-sm"
                    onClick={() => flyToEntity(selectedSubdistrictInfo.shape.shapeId)}
                  >
                    <MapPin size={14} />
                  </button>
                </div>

                <div className="detail-metrics">
                  <span>
                    <strong>{selectedSubdistrictInfo.shape.areaSqKm}</strong>{' '}
                    {t.areaSqKm}
                  </span>
                </div>
              </div>
            ) : (
              <div className="empty-hint-card">
                <h3>{t.explorePromptTitle}</h3>
                <p>{t.explorePromptHint}</p>
              </div>
            )}

            {/* Search Input */}
            <div className="search-box">
              <Search size={15} className="search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="search-input"
              />
            </div>

            {/* List */}
            <div className="area-list">
              {scope === 'provinces' &&
                filteredProvinces.map((p) => {
                  const isVisited = modeDoneSet.has(p.code);
                  return (
                    <button
                      key={p.code}
                      type="button"
                      className={`area-row ${selectedId === p.code ? 'selected' : ''}`}
                      onClick={() => setSelectedId(p.code)}
                    >
                      <div className="area-row-names">
                        <span className="area-name-main">
                          {uiLang === 'th' ? p.name.th : p.name.en}
                        </span>
                        <span className="area-name-sub">
                          {uiLang === 'th' ? p.name.en : p.name.th} ·{' '}
                          {p.regionName[uiLang]}
                        </span>
                      </div>
                      <div className="area-row-meta">
                        <span className="area-count-pill">{p.districtCount}</span>
                        {isVisited && (
                          <span className="visited-check">
                            <Check size={13} />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}

              {scope === 'districts' &&
                filteredDistricts.map((d) => {
                  const isVisited = modeDoneSet.has(d.code);
                  return (
                    <button
                      key={d.code}
                      type="button"
                      className={`area-row ${selectedId === d.code ? 'selected' : ''}`}
                      onClick={() => setSelectedId(d.code)}
                    >
                      <div className="area-row-names">
                        <span className="area-name-main">
                          {uiLang === 'th' ? d.name.th : d.name.en}
                        </span>
                        <span className="area-name-sub">
                          {uiLang === 'th' ? d.name.en : d.name.th}
                          {!focusedProvinceCode && d.provinceName
                            ? ` · ${d.provinceName[uiLang]}`
                            : ''}
                        </span>
                      </div>
                      <div className="area-row-meta">
                        <span className="area-count-pill">
                          {d.subdistrictCount}
                        </span>
                        {isVisited && (
                          <span className="visited-check">
                            <Check size={13} />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}

              {scope === 'subdistricts' &&
                filteredSubdistricts.map((s) => {
                  const isVisited = modeDoneSet.has(s.code);
                  return (
                    <button
                      key={s.code}
                      type="button"
                      className={`area-row ${selectedId === s.shapeId ? 'selected' : ''}`}
                      onClick={() => setSelectedId(s.shapeId)}
                    >
                      <div className="area-row-names">
                        <span className="area-name-main">
                          {uiLang === 'th' ? s.name.th : s.name.en}
                        </span>
                        <span className="area-name-sub">
                          {uiLang === 'th' ? s.name.en : s.name.th}
                        </span>
                      </div>
                      <div className="area-row-meta">
                        {s.postalCodes[0] && (
                          <span className="area-count-pill">
                            {s.postalCodes[0]}
                          </span>
                        )}
                        {isVisited && (
                          <span className="visited-check">
                            <Check size={13} />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
            </div>
          </div>
        )}

        {/* MODE 2: LOCATE */}
        {mode === 'locate' && (
          <div className="quiz-content">
            {renderQuizLangPills()}

            {locateTarget ? (
              <div className="quiz-card">
                <div className="quiz-progress-row">
                  <span>
                    {locateIndex + 1} / {locateQueue.length}
                  </span>
                  <span className="quiz-correct-count">
                    <CheckCircle2 size={14} /> {locateCorrectIds.length}
                  </span>
                </div>

                <div className="progress-bar-track">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${(locateIndex / Math.max(1, locateQueue.length)) * 100}%`,
                    }}
                  />
                </div>

                <p className="quiz-kicker">{t.locatePrompt}</p>
                <div className="quiz-target-box">
                  {(quizLang === 'th' || quizLang === 'both') && (
                    <h2 className="quiz-target-main">{locateTarget.th}</h2>
                  )}
                  {(quizLang === 'en' || quizLang === 'both') && (
                    <p
                      className={
                        quizLang === 'en'
                          ? 'quiz-target-main'
                          : 'quiz-target-sub-italic'
                      }
                    >
                      {locateTarget.en}
                    </p>
                  )}
                </div>
                <p className="quiz-instruction">{t.locateSubPrompt}</p>

                {locateHintActive && locateTarget.hintZone && (
                  <div className="hint-banner">
                    <span>
                      <strong>{t.locateHintPrefix}</strong>{' '}
                      {locateTarget.hintZone}
                    </span>
                  </div>
                )}

                {locateLastStatus === 'correct' && (
                  <div className="feedback-pill success">✓ Correct!</div>
                )}
                {locateLastStatus === 'wrong' && (
                  <div className="feedback-pill error">✕ Try again</div>
                )}
                {locateLastStatus === 'skipped' && (
                  <div className="feedback-pill muted">{t.locateSkipped}</div>
                )}

                <div className="quiz-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={activateLocateHint}
                  >
                    <HelpCircle size={15} />
                    <span>{t.hintBtn}</span>
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={skipLocateQuestion}
                  >
                    <SkipForward size={15} />
                    <span>{t.skipBtn}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="quiz-complete-card">
                <CheckCircle2 size={36} className="accent-emerald-icon" />
                <h3>{t.locateCompleted}</h3>
                <p>
                  {locateCorrectIds.length} / {locateQueue.length}
                </p>
                <button
                  type="button"
                  className="btn-forge-primary"
                  onClick={startLocateSession}
                >
                  <RotateCcw size={15} />
                  <span>{t.locateRestart}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* MODE 3: RECALL */}
        {mode === 'recall' && (
          <div className="quiz-content">
            <div className="quiz-card">
              <div className="quiz-progress-row">
                <span>
                  {t.recallFoundCount}:{' '}
                  <strong>
                    {recallFoundIds.length} / {totalTargetCount}
                  </strong>
                </span>
                {focusedDistrictObj && (
                  <span className="focused-badge">
                    {uiLang === 'th'
                      ? focusedDistrictObj.name.th
                      : focusedDistrictObj.name.en}
                  </span>
                )}
              </div>

              <div className="progress-bar-track">
                <div
                  className="progress-bar-fill emerald"
                  style={{
                    width: `${(recallFoundIds.length / Math.max(1, totalTargetCount)) * 100}%`,
                  }}
                />
              </div>

              <form onSubmit={handleRecallSubmit} className="recall-form">
                <input
                  type="text"
                  value={recallInput}
                  onChange={(e) => setRecallInput(e.target.value)}
                  placeholder={
                    scope === 'provinces'
                      ? t.recallPlaceholderProvince
                      : scope === 'districts'
                        ? t.recallPlaceholderDistrict
                        : t.recallPlaceholderSubdistrict
                  }
                  className="recall-input"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="send"
                />
                <button type="submit" className="btn-forge-submit">
                  {t.recallSubmit}
                </button>
              </form>

              {recallFeedback.type === 'correct' && (
                <div className="feedback-pill success">
                  ✓ {recallFeedback.label}
                </div>
              )}
              {recallFeedback.type === 'already' && (
                <div className="feedback-pill muted">
                  • {t.recallAlreadyFound}: {recallFeedback.label}
                </div>
              )}
              {recallFeedback.type === 'wrong' && (
                <div className="feedback-pill error">{t.recallNotMatched}</div>
              )}

              {recallFoundIds.length === totalTargetCount &&
                totalTargetCount > 0 && (
                  <div className="feedback-pill success">
                    ★ {t.recallCompleted}
                  </div>
                )}

              <div className="quiz-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={revealRemainingRecall}
                >
                  <Eye size={15} />
                  <span>{t.recallRevealAll}</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={resetRecallSession}
                >
                  <RotateCcw size={15} />
                  <span>{t.recallReset}</span>
                </button>
              </div>
            </div>

            <div className="recall-chips">
              {(scope === 'provinces'
                ? activeProvinces
                : scope === 'districts'
                  ? activeDistricts
                  : activeSubdistricts
              )
                .filter(
                  (item) =>
                    recallFoundIds.includes(item.code) ||
                    recallRevealedIds.includes(item.code),
                )
                .map((item) => {
                  const isFound = recallFoundIds.includes(item.code);
                  return (
                    <span
                      key={item.code}
                      className={`recall-chip ${isFound ? 'found' : 'revealed'}`}
                    >
                      {uiLang === 'th' ? item.name.th : item.name.en}
                    </span>
                  );
                })}
            </div>
          </div>
        )}
      </div>

      <div className="panel-footer-tip">{t.controlsTip}</div>
    </section>
  );
};
