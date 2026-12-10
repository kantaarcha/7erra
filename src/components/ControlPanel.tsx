import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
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
  getActiveDistrictList,
  getActiveProvinceList,
  getActiveSubdistrictList,
  useTerraStore,
} from '../store/useTerraStore';
import { translations } from '../i18n/translations';
import type { AllSubdistrictItem, AnswerLanguage, RegionFilter } from '../types/geo';

const TH_SHORT_REGION_LABELS: Record<string, { th: string; en: string }> = {
  '1': { th: 'เหนือ', en: 'North' },
  '2': { th: 'กลาง', en: 'Central' },
  '3': { th: 'อีสาน', en: 'Northeast' },
  '4': { th: 'ตะวันออก', en: 'East' },
  '5': { th: 'ตะวันตก', en: 'West' },
  '6': { th: 'ใต้', en: 'South' },
};

const LA_SHORT_REGION_LABELS: Record<string, { th: string; en: string }> = {
  '1': { th: 'ลาวเหนือ', en: 'North' },
  '2': { th: 'ลาวกลาง', en: 'Central' },
  '3': { th: 'ลาวใต้', en: 'South' },
};

export const ControlPanel: React.FC = () => {
  const {
    country,
    thailandData,
    allDistrictsData,
    allSubdistrictsData,
    laosData,
    activeProvince,
    uiLang,
    quizLang,
    mode,
    scope,
    regionFilter,
    focusedProvinceCode,
    focusedDistrictCode,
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

  const allProvincesInCountry = useMemo(
    () => getActiveProvinceList({ country, thailandData, laosData }),
    [country, thailandData, laosData],
  );

  const regionsInCountry = useMemo(
    () => (country === 'LA' ? laosData.regions : thailandData.regions),
    [country, laosData.regions, thailandData.regions],
  );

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
        laosData,
      }),
    [
      country,
      focusedProvinceCode,
      activeProvince,
      regionFilter,
      allDistrictsData,
      laosData,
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

  const selectedProvince = useMemo(() => {
    if (scope !== 'provinces' || !selectedId) return null;
    return allProvincesInCountry.find((p) => p.code === selectedId) ?? null;
  }, [scope, selectedId, allProvincesInCountry]);

  const selectedDistrict = useMemo(() => {
    if (scope !== 'districts' || !selectedId) return null;
    return activeDistricts.find((d) => d.code === selectedId) ?? null;
  }, [scope, selectedId, activeDistricts]);

  const selectedDistrictParentProvince = useMemo(() => {
    if (!selectedDistrict) return null;
    return (
      allProvincesInCountry.find((p) => p.code === selectedDistrict.parentId) ?? null
    );
  }, [selectedDistrict, allProvincesInCountry]);

  const subdistrictsOfSelectedDistrict = useMemo(() => {
    if (!selectedDistrict || country === 'LA') return [];
    if (
      activeProvince &&
      selectedDistrict.parentId === activeProvince.meta.provinceCode
    ) {
      return activeProvince.subdistricts.filter(
        (s) => s.districtCode === selectedDistrict.code,
      );
    }
    return [];
  }, [selectedDistrict, activeProvince, country]);

  const districtsOfSelectedProvince = useMemo(() => {
    if (!selectedProvince || country !== 'LA') return [];
    return laosData.districts.filter((d) => d.parentId === selectedProvince.code);
  }, [selectedProvince, country, laosData.districts]);

  const selectedSubdistrictInfo = useMemo(() => {
    if (scope !== 'subdistricts' || !selectedId || country === 'LA') return null;

    if (focusedProvinceCode && activeProvince) {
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
      return { shape, item, parentDistrict, nationalItem: null as AllSubdistrictItem | null };
    }

    if (allSubdistrictsData) {
      const shape = allSubdistrictsData.shapes.find(
        (s) => s.shapeId === selectedId,
      );
      if (!shape) return null;
      const nationalItem = allSubdistrictsData.subdistricts.find(
        (sub) => sub.code === shape.codes[0],
      );
      if (!nationalItem) return null;
      return { shape, item: nationalItem, parentDistrict: null, nationalItem };
    }

    return null;
  }, [scope, selectedId, country, focusedProvinceCode, activeProvince, allSubdistrictsData]);

  const hasExploreSelection = Boolean(
    selectedProvince || selectedDistrict || selectedSubdistrictInfo,
  );

  const filteredProvinces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeProvinces.filter(
      (p) =>
        !q ||
        p.name.th.toLowerCase().includes(q) ||
        p.name.en.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q),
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
        (d.provinceName?.en.toLowerCase().includes(q) ?? false) ||
        d.code.toLowerCase().includes(q),
    );
  }, [activeDistricts, searchQuery]);

  const filteredSubdistricts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeSubdistricts.filter((s) => {
      if (!q) return true;
      if (s.name.th.toLowerCase().includes(q)) return true;
      if (s.name.en.toLowerCase().includes(q)) return true;
      if (s.postalCodes.some((pc) => pc.includes(q))) return true;
      if ('provinceName' in s && s.provinceName) {
        if (s.provinceName.th.toLowerCase().includes(q)) return true;
        if (s.provinceName.en.toLowerCase().includes(q)) return true;
      }
      if ('districtName' in s && s.districtName) {
        if (s.districtName.th.toLowerCase().includes(q)) return true;
        if (s.districtName.en.toLowerCase().includes(q)) return true;
      }
      return false;
    });
  }, [activeSubdistricts, searchQuery]);

  const locateTarget = useMemo(() => {
    if (mode !== 'locate' || locateIndex >= locateQueue.length) return null;
    const targetCode = locateQueue[locateIndex];
    if (scope === 'provinces') {
      const p = allProvincesInCountry.find((x) => x.code === targetCode);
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
        hintZone: d.provinceName ? d.provinceName[uiLang] : '',
      };
    }
    const sub = activeSubdistricts.find((s) => s.code === targetCode);
    if (!sub) return null;
    if ('districtName' in sub && sub.provinceName) {
      return {
        code: sub.code,
        th: `${sub.typeLabel.th}${sub.name.th}`,
        en: `${sub.name.en} ${sub.typeLabel.en}`,
        hintZone: `${sub.districtName[uiLang]} · ${sub.provinceName[uiLang]}`,
      };
    }
    const dist = activeProvince?.districts.find((d) => d.code === sub.districtCode);
    return {
      code: sub.code,
      th: `${sub.typeLabel.th}${sub.name.th}`,
      en: `${sub.name.en} ${sub.typeLabel.en}`,
      hintZone: dist
        ? uiLang === 'th'
          ? `${dist.typeLabel.th}${dist.name.th}`
          : dist.name.en
        : '',
    };
  }, [
    mode,
    locateIndex,
    locateQueue,
    scope,
    allProvincesInCountry,
    activeDistricts,
    activeSubdistricts,
    activeProvince,
    uiLang,
  ]);

  const progKey = getCurrentProgressKey();
  const currentProg = useMemo(
    () => progress[progKey] ?? { locateDone: [], recallDone: [] },
    [progress, progKey],
  );

  const activeIdsSet = useMemo(() => {
    if (scope === 'provinces') return new Set(activeProvinces.map((p) => p.code));
    if (scope === 'districts') return new Set(activeDistricts.map((d) => d.code));
    return new Set(activeSubdistricts.map((s) => s.code));
  }, [scope, activeProvinces, activeDistricts, activeSubdistricts]);

  const quizDoneCount = useMemo(() => {
    if (mode === 'explore') return 0;
    const arr = mode === 'locate' ? currentProg.locateDone : currentProg.recallDone;
    return arr.filter((id) => activeIdsSet.has(id)).length;
  }, [mode, currentProg, activeIdsSet]);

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
    (focusedProvinceCode && activeProvince
      ? activeProvince.meta.name[uiLang]
      : country === 'LA'
        ? t.laosTitle
        : scope === 'districts'
          ? t.allDistrictsTitle
          : scope === 'subdistricts'
            ? t.allSubdistrictsNationalTitle
            : t.thailandTitle);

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

  const shortLabels =
    country === 'LA' ? LA_SHORT_REGION_LABELS : TH_SHORT_REGION_LABELS;

  // Limit huge national directory list DOM rows while keeping full search
  const visibleDistrictRows =
    focusedProvinceCode ? filteredDistricts : filteredDistricts.slice(0, 140);
  const visibleSubdistrictRows =
    focusedProvinceCode ? filteredSubdistricts : filteredSubdistricts.slice(0, 120);

  return (
    <section
      className={`control-panel ${mobileSheetOpen ? 'mobile-expanded' : 'mobile-collapsed'} ${
        mode === 'explore' && hasExploreSelection ? 'has-mobile-selection' : ''
      }`}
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
                <ChevronDown size={15} />
              </>
            ) : (
              <>
                <span>{t.mobileExpand}</span>
                <ChevronUp size={15} />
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

      {/* Region Tabs & Navigation Subbar */}
      <div className="panel-subbar">
        {!focusedProvinceCode && (
          <div className="subbar-stack">
            <div className="region-tabs" role="tablist" aria-label="Regions">
              <button
                type="button"
                className={`region-tab ${regionFilter === 'all' ? 'active' : ''}`}
                onClick={() => setRegionFilter('all')}
              >
                {t.filterAll} ({allProvincesInCountry.length})
              </button>
              {regionsInCountry.map((r) => (
                <button
                  key={r.code}
                  type="button"
                  className={`region-tab ${regionFilter === r.code ? 'active' : ''}`}
                  onClick={() => setRegionFilter(r.code as RegionFilter)}
                >
                  {shortLabels[r.code]?.[uiLang] ?? r.name[uiLang]} ({r.provinceCodes.length})
                </button>
              ))}
            </div>

            {scope === 'provinces' && (
              <div className="admin-summary-line">
                {country === 'LA' ? t.laAdminSummary : t.thAdminSummary}
              </div>
            )}

            {(scope === 'districts' || scope === 'subdistricts') && (
              <div className="select-wrap">
                <select
                  className="clean-select"
                  value=""
                  onChange={(e) => {
                    if (!e.target.value) return;
                    if (scope === 'districts') {
                      void enterProvince(e.target.value);
                    } else {
                      void enterProvince(e.target.value).then(() => {
                        void useTerraStore.getState().setScope('subdistricts');
                      });
                    }
                  }}
                  aria-label="Filter to Specific Province"
                >
                  <option value="">
                    {country === 'LA'
                      ? t.allLaosDistrictsLabel
                      : scope === 'districts'
                        ? t.allThailandDistrictsLabel
                        : t.allThailandSubdistrictsLabel}
                  </option>
                  {allProvincesInCountry.map((p) => (
                    <option key={p.code} value={p.code}>
                      {uiLang === 'th'
                        ? `${p.name.th} (${p.districtCount} ${p.districtType.th})`
                        : `${p.name.en} (${p.districtCount})`}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} className="select-chevron" />
              </div>
            )}
          </div>
        )}

        {focusedProvinceCode && scope === 'districts' && (
          <div className="subbar-stack">
            <div className="subbar-actions-row">
              <button
                type="button"
                className="back-chip"
                onClick={() =>
                  country === 'LA'
                    ? enterLaosOverview('all')
                    : enterThailandOverview('all')
                }
              >
                <ArrowLeft size={13} />
                <span>{t.backToCountry}</span>
              </button>

              <button
                type="button"
                className="back-chip secondary"
                onClick={() =>
                  country === 'LA'
                    ? enterLaosDistricts(regionFilter)
                    : enterAllDistricts(regionFilter)
                }
              >
                <span>{t.backToAllDistricts}</span>
              </button>
            </div>

            <div className="select-wrap">
              <select
                className="clean-select"
                value={focusedProvinceCode}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val) {
                    void enterProvince(val);
                  } else if (country === 'LA') {
                    enterLaosDistricts(regionFilter);
                  } else {
                    enterAllDistricts(regionFilter);
                  }
                }}
                aria-label="Select Province"
              >
                <option value="">
                  {country === 'LA'
                    ? t.allLaosDistrictsLabel
                    : t.allThailandDistrictsLabel}
                </option>
                {allProvincesInCountry.map((p) => (
                  <option key={p.code} value={p.code}>
                    {uiLang === 'th'
                      ? `${p.name.th} (${p.districtCount} ${p.districtType.th})`
                      : `${p.name.en} (${p.districtCount})`}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="select-chevron" />
            </div>
          </div>
        )}

        {focusedProvinceCode && scope === 'subdistricts' && activeProvince && country === 'TH' && (
          <div className="subbar-stack">
            <div className="subbar-actions-row">
              <button
                type="button"
                className="back-chip"
                onClick={() => void focusDistrict(null)}
              >
                <ArrowLeft size={13} />
                <span>{activeProvince.meta.name[uiLang]}</span>
              </button>
              <button
                type="button"
                className="back-chip secondary"
                onClick={() => void enterAllSubdistricts(regionFilter)}
              >
                <span>{t.backToAllSubdistricts}</span>
              </button>
            </div>

            <div className="select-wrap">
              <select
                className="clean-select"
                value={focusedDistrictCode ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  void focusDistrict(val || null);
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
        {mode !== 'explore' && (
          <div className="mode-progress-bar">
            <div className="mode-progress-info">
              <span className="mode-progress-label">
                {mode === 'locate' ? t.progressLocateLabel : t.progressRecallLabel}
              </span>
              <strong className="mode-progress-fraction">
                {quizDoneCount} / {totalTargetCount}
              </strong>
            </div>

            <div className="mode-progress-right">
              <span className="streak-pill">
                <Flame size={13} />
                {mode === 'recall' ? recallStreak : locateStreak}
              </span>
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
        )}

        {/* MODE 1: EXPLORE */}
        {mode === 'explore' && (
          <div className="explore-content">
            {selectedProvince ? (
              <div className="detail-section">
                <div className="detail-header">
                  <div className="detail-title-col">
                    <div className="detail-kicker-row">
                      <span className="detail-type-italic">
                        {selectedProvince.regionName[uiLang]} · #{selectedProvince.code}
                      </span>
                      {selectedProvince.isSpecialAdmin && (
                        <span className="special-admin-tag">
                          {selectedProvince.typeLabel[uiLang]}
                        </span>
                      )}
                    </div>
                    <h2 className="detail-title">{selectedProvince.name.th}</h2>
                    <p className="detail-subtitle-italic">
                      {selectedProvince.name.en}
                    </p>
                  </div>

                  <div className="detail-head-actions">
                    <button
                      type="button"
                      className="btn-ghost-sm"
                      onClick={() => flyToEntity(selectedProvince.code)}
                      title="Center"
                    >
                      <MapPin size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn-ghost-sm mobile-clear-btn"
                      onClick={() => setSelectedId(null)}
                      title={t.closeBtn}
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>

                {selectedProvince.motto && (
                  <blockquote className="detail-motto">
                    <span className="detail-motto-label">
                      {country === 'LA'
                        ? uiLang === 'th'
                          ? 'ข้อมูลเด่นประจำแขวง'
                          : 'Province Highlight'
                        : t.mottoLabel}
                    </span>
                    <p>
                      {typeof selectedProvince.motto === 'string'
                        ? selectedProvince.motto
                        : selectedProvince.motto[uiLang]}
                    </p>
                  </blockquote>
                )}

                <div className="detail-metrics">
                  <span>
                    <strong>{selectedProvince.areaSqKm.toLocaleString()}</strong>{' '}
                    {t.areaSqKm}
                  </span>
                  <span>
                    <strong>{selectedProvince.districtCount}</strong>{' '}
                    {selectedProvince.districtType[uiLang]}
                  </span>
                  {selectedProvince.subdistrictCount > 0 && (
                    <span>
                      <strong>{selectedProvince.subdistrictCount}</strong>{' '}
                      {selectedProvince.subdistrictType[uiLang]}
                    </span>
                  )}
                </div>

                {country === 'LA' && districtsOfSelectedProvince.length > 0 && (
                  <div className="sublist-inline">
                    <span className="sublist-inline-title">
                      {t.districtListHeader} ({districtsOfSelectedProvince.length})
                    </span>
                    <div className="sublist-inline-links">
                      {districtsOfSelectedProvince.map((dist) => (
                        <button
                          key={dist.code}
                          type="button"
                          className="sublist-inline-link"
                          onClick={() => {
                            void enterProvince(selectedProvince.code, 'explore').then(() => {
                              setSelectedId(dist.code);
                            });
                          }}
                        >
                          {uiLang === 'th' ? dist.name.th : dist.name.en}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="detail-actions-row">
                  <button
                    type="button"
                    className="btn-forge-primary compact-action-btn"
                    onClick={() => void enterProvince(selectedProvince.code, 'explore')}
                  >
                    <Sparkles size={14} />
                    <span>{t.zoomIntoProvince}</span>
                  </button>
                  <button
                    type="button"
                    className="btn-secondary compact-action-btn"
                    onClick={() => void enterProvince(selectedProvince.code, 'recall')}
                  >
                    <Keyboard size={14} />
                    <span>{t.practiceThisProvince}</span>
                  </button>
                </div>
              </div>
            ) : selectedDistrict ? (
              <div className="detail-section">
                <div className="detail-header">
                  <div className="detail-title-col">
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
                  <div className="detail-head-actions">
                    <button
                      type="button"
                      className="btn-ghost-sm"
                      onClick={() => flyToEntity(selectedDistrict.code)}
                      title="Center"
                    >
                      <MapPin size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn-ghost-sm mobile-clear-btn"
                      onClick={() => setSelectedId(null)}
                      title={t.closeBtn}
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>

                {selectedDistrictParentProvince?.motto && (
                  <blockquote className="detail-motto">
                    <span className="detail-motto-label">
                      {selectedDistrictParentProvince.name[uiLang]} ·{' '}
                      {country === 'LA'
                        ? uiLang === 'th'
                          ? 'ข้อมูลเด่น'
                          : 'Highlight'
                        : t.mottoLabel}
                    </span>
                    <p>
                      {typeof selectedDistrictParentProvince.motto === 'string'
                        ? selectedDistrictParentProvince.motto
                        : selectedDistrictParentProvince.motto[uiLang]}
                    </p>
                  </blockquote>
                )}

                <div className="detail-metrics">
                  <span>
                    <strong>{selectedDistrict.areaSqKm}</strong> {t.areaSqKm}
                  </span>
                  {selectedDistrict.subdistrictCount > 0 && (
                    <span>
                      <strong>{selectedDistrict.subdistrictCount}</strong>{' '}
                      {t.subdistrictsCountLabel}
                    </span>
                  )}
                </div>

                {subdistrictsOfSelectedDistrict.length > 0 && (
                  <div className="sublist-inline">
                    <span className="sublist-inline-title">
                      {t.subdistrictListHeader} ({subdistrictsOfSelectedDistrict.length})
                    </span>
                    <div className="sublist-inline-links">
                      {subdistrictsOfSelectedDistrict.map((sub) => (
                        <button
                          key={sub.code}
                          type="button"
                          className="sublist-inline-link"
                          onClick={() => {
                            void focusDistrict(selectedDistrict.code, 'explore').then(() => {
                              setTimeout(() => setSelectedId(sub.shapeId), 60);
                            });
                          }}
                        >
                          {uiLang === 'th' ? sub.name.th : sub.name.en}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {country === 'TH' && (
                  <div className="detail-actions-row">
                    <button
                      type="button"
                      className="btn-forge-primary compact-action-btn"
                      onClick={() => void focusDistrict(selectedDistrict.code, 'explore')}
                    >
                      <Sparkles size={14} />
                      <span>{t.zoomIntoSubdistricts}</span>
                    </button>
                    <button
                      type="button"
                      className="btn-secondary compact-action-btn"
                      onClick={() => void focusDistrict(selectedDistrict.code, 'recall')}
                    >
                      <Keyboard size={14} />
                      <span>{t.practiceThisDistrict}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : selectedSubdistrictInfo ? (
              <div className="detail-section">
                <div className="detail-header">
                  <div className="detail-title-col">
                    <span className="detail-type-italic">
                      {selectedSubdistrictInfo.nationalItem
                        ? `${selectedSubdistrictInfo.nationalItem.districtName[uiLang]} · ${selectedSubdistrictInfo.nationalItem.provinceName[uiLang]}`
                        : selectedSubdistrictInfo.parentDistrict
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
                  <div className="detail-head-actions">
                    <button
                      type="button"
                      className="btn-ghost-sm"
                      onClick={() =>
                        flyToEntity(selectedSubdistrictInfo.shape.shapeId)
                      }
                      title="Center"
                    >
                      <MapPin size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn-ghost-sm mobile-clear-btn"
                      onClick={() => setSelectedId(null)}
                      title={t.closeBtn}
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>

                <div className="detail-metrics">
                  <span>
                    <strong>{selectedSubdistrictInfo.shape.areaSqKm}</strong>{' '}
                    {t.areaSqKm}
                  </span>
                </div>

                {selectedSubdistrictInfo.nationalItem && (
                  <div className="detail-actions-row">
                    <button
                      type="button"
                      className="btn-forge-primary compact-action-btn"
                      onClick={() =>
                        void focusSubdistrictFromNational(
                          selectedSubdistrictInfo.nationalItem!,
                        )
                      }
                    >
                      <Sparkles size={14} />
                      <span>
                        {uiLang === 'th'
                          ? `เจาะดู${selectedSubdistrictInfo.nationalItem.districtName.th}`
                          : `Inspect ${selectedSubdistrictInfo.nationalItem.districtName.en}`}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="empty-hint-flat">
                <h3>{t.explorePromptTitle}</h3>
                <p>{t.explorePromptHint}</p>
              </div>
            )}

            {/* Search + Clean Flat Directory List */}
            <div className="directory-section">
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

              <div className="area-list">
                {scope === 'provinces' &&
                  filteredProvinces.map((p) => (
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
                      <span className="area-count-num">{p.districtCount}</span>
                    </button>
                  ))}

                {scope === 'districts' &&
                  visibleDistrictRows.map((d) => (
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
                      {d.subdistrictCount > 0 && (
                        <span className="area-count-num">
                          {d.subdistrictCount}
                        </span>
                      )}
                    </button>
                  ))}

                {scope === 'subdistricts' &&
                  visibleSubdistrictRows.map((s) => (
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
                          {'provinceName' in s && s.provinceName
                            ? ` · ${s.provinceName[uiLang]}`
                            : ''}
                        </span>
                      </div>
                      {s.postalCodes[0] && (
                        <span className="area-count-num">{s.postalCodes[0]}</span>
                      )}
                    </button>
                  ))}

                {!focusedProvinceCode &&
                  ((scope === 'districts' && filteredDistricts.length > 140) ||
                    (scope === 'subdistricts' && filteredSubdistricts.length > 120)) && (
                    <div className="list-truncate-note">
                      {uiLang === 'th'
                        ? `พิมพ์คำค้นเพื่อกรองจากทั้งหมด ${(scope === 'districts'
                            ? filteredDistricts.length
                            : filteredSubdistricts.length
                          ).toLocaleString()} รายการ`
                        : `Type to filter across all ${(scope === 'districts'
                            ? filteredDistricts.length
                            : filteredSubdistricts.length
                          ).toLocaleString()} items`}
                    </div>
                  )}
              </div>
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
                .slice(0, 200)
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
