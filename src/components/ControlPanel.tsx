import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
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
import type { AnswerLanguage } from '../types/geo';

export const ControlPanel: React.FC = () => {
  const {
    dataset,
    uiLang,
    quizLang,
    mode,
    scope,
    districtFilter,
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
    setDistrictFilter,
    focusDistrict,
    setSelectedId,
    setSearchQuery,
    setMobileSheetOpen,
    flyToDistrict,
    startLocateSession,
    skipLocateQuestion,
    activateLocateHint,
    submitRecallInput,
    revealRemainingRecall,
    resetRecallSession,
  } = useTerraStore();

  const [recallInput, setRecallInput] = useState('');
  const t = translations[uiLang];

  // Active districts or subdistricts depending on scope/filter
  const activeDistricts = useMemo(() => {
    if (!dataset) return [];
    return dataset.districts.filter((d) => {
      if (districtFilter === 'inner') return d.isInnerCore;
      if (districtFilter === 'outer') return !d.isInnerCore;
      return true;
    });
  }, [dataset, districtFilter]);

  const activeSubdistricts = useMemo(() => {
    if (!dataset) return [];
    if (focusedDistrictCode) {
      return dataset.subdistricts.filter(
        (s) => s.districtCode === focusedDistrictCode,
      );
    }
    return dataset.subdistricts;
  }, [dataset, focusedDistrictCode]);

  // Selected entity details for Explore mode
  const selectedDistrict = useMemo(() => {
    if (!dataset || !selectedId || scope !== 'districts') return null;
    return dataset.districts.find((d) => d.code === selectedId) ?? null;
  }, [dataset, selectedId, scope]);

  const selectedShapeInfo = useMemo(() => {
    if (!dataset || !selectedId || scope !== 'subdistricts') return null;
    const shape = dataset.subdistrictShapes.find(
      (s) => s.shapeId === selectedId,
    );
    if (!shape) return null;
    const items = shape.codes
      .map((c) => dataset.subdistricts.find((sub) => sub.code === c))
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
    const parentDistrict = dataset.districts.find(
      (d) => d.code === shape.districtCode,
    );
    return { shape, items, parentDistrict };
  }, [dataset, selectedId, scope]);

  // Filtered list for Explore browser
  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (scope === 'districts') {
      return activeDistricts.filter(
        (d) =>
          !q ||
          d.name.th.toLowerCase().includes(q) ||
          d.name.en.toLowerCase().includes(q) ||
          d.code.includes(q),
      );
    }
    return activeSubdistricts.filter(
      (s) =>
        !q ||
        s.name.th.toLowerCase().includes(q) ||
        s.name.en.toLowerCase().includes(q) ||
        s.postalCodes.some((pc) => pc.includes(q)),
    );
  }, [scope, activeDistricts, activeSubdistricts, searchQuery]);

  // Locate target details
  const locateTarget = useMemo(() => {
    if (!dataset || mode !== 'locate' || locateIndex >= locateQueue.length) {
      return null;
    }
    const targetCode = locateQueue[locateIndex];
    if (scope === 'districts') {
      const dist = dataset.districts.find((d) => d.code === targetCode);
      if (!dist) return null;
      return {
        code: dist.code,
        th: `${dist.typeLabel.th}${dist.name.th}`,
        en: `${dist.name.en} ${dist.typeLabel.en}`,
        hintZone: dist.isInnerCore
          ? uiLang === 'th'
            ? 'โซนกรุงเทพฯ ชั้นใน (เกาะรัตนโกสินทร์ / ใจกลางเมือง)'
            : 'Inner Bangkok Core'
          : uiLang === 'th'
            ? 'โซนกรุงเทพฯ รอบนอก'
            : 'Outer Bangkok Ring',
      };
    }
    const sub = dataset.subdistricts.find((s) => s.code === targetCode);
    if (!sub) return null;
    const dist = dataset.districts.find((d) => d.code === sub.districtCode);
    return {
      code: sub.code,
      th: `${sub.typeLabel.th}${sub.name.th}`,
      en: `${sub.name.en} ${sub.typeLabel.en}`,
      hintZone: dist
        ? uiLang === 'th'
          ? `อยู่ใน${dist.typeLabel.th}${dist.name.th}`
          : `Located in ${dist.name.en} District`
        : '',
    };
  }, [dataset, mode, locateIndex, locateQueue, scope, uiLang]);

  const overallStats = useMemo(() => {
    const ids =
      scope === 'districts'
        ? activeDistricts.map((d) => d.code)
        : activeSubdistricts.map((s) => s.code);
    let mastered = 0;
    let attempts = 0;
    let correct = 0;
    for (const id of ids) {
      const p = progress[id];
      if (p && p.attempts > 0) {
        attempts += p.attempts;
        correct += p.correct;
        if (p.correct / p.attempts >= 0.75) mastered++;
      }
    }
    return {
      mastered,
      total: ids.length,
      accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : 0,
    };
  }, [scope, activeDistricts, activeSubdistricts, progress]);

  const handleRecallSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recallInput.trim()) return;
    submitRecallInput(recallInput);
    setRecallInput('');
  };

  const focusedDistrictObj =
    focusedDistrictCode && dataset
      ? dataset.districts.find((d) => d.code === focusedDistrictCode)
      : null;

  const totalRecallTarget =
    scope === 'districts' ? activeDistricts.length : activeSubdistricts.length;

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
      {/* Mobile drag/tap bar + compact active prompt */}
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
                  {recallFoundIds.length} / {totalRecallTarget}
                </strong>
              </>
            ) : (
              <>
                <span className="badge-teal-italic">{t.modeExplore}</span>
                <strong className="mobile-target-text">
                  {selectedDistrict
                    ? uiLang === 'th'
                      ? `${selectedDistrict.typeLabel.th}${selectedDistrict.name.th}`
                      : selectedDistrict.name.en
                    : t.regionTitle}
                </strong>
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

      {/* Scope / District Filter / Drill-down Breadcrumb */}
      <div className="panel-subbar">
        {scope === 'districts' ? (
          <div className="filter-pills">
            {(['all', 'inner', 'outer'] as const).map((f) => (
              <button
                key={f}
                type="button"
                className={`filter-pill ${districtFilter === f ? 'active' : ''}`}
                onClick={() => setDistrictFilter(f)}
              >
                {f === 'all'
                  ? `${t.filterAll} (50)`
                  : f === 'inner'
                    ? t.filterInner
                    : t.filterOuter}
              </button>
            ))}
          </div>
        ) : (
          <div className="subdistrict-nav">
            <button
              type="button"
              className="back-chip"
              onClick={() => focusDistrict(null)}
            >
              <ArrowLeft size={14} />
              <span>{t.backToAllDistricts}</span>
            </button>

            <select
              className="district-select"
              value={focusedDistrictCode ?? ''}
              onChange={(e) => {
                const val = e.target.value;
                focusDistrict(val || null);
                if (!val) {
                  useTerraStore.getState().setScope('subdistricts', null);
                }
              }}
              aria-label="Select District"
            >
              <option value="">{t.allBangkokSubdistricts}</option>
              {dataset?.districts.map((d) => (
                <option key={d.code} value={d.code}>
                  {uiLang === 'th'
                    ? `${d.typeLabel.th}${d.name.th} (${d.subdistrictCount})`
                    : `${d.name.en} (${d.subdistrictCount})`}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="panel-body">
        {/* Compact Mastery Summary Strip */}
        <div className="stats-strip">
          <div className="stat-cell">
            <span className="stat-label">{t.statsMastery}</span>
            <strong className="stat-val">
              {overallStats.mastered}/{overallStats.total}
            </strong>
          </div>
          <div className="stat-cell">
            <span className="stat-label">{t.statsAccuracy}</span>
            <strong className="stat-val">{overallStats.accuracy}%</strong>
          </div>
          <div className="stat-cell">
            <span className="stat-label">{t.statsStreak}</span>
            <strong className="stat-val accent-amber">
              <Flame size={14} />
              {mode === 'recall' ? recallStreak : locateStreak}
            </strong>
          </div>
        </div>

        {/* MODE 1: EXPLORE */}
        {mode === 'explore' && (
          <div className="explore-content">
            {selectedDistrict ? (
              <div className="detail-card">
                <div className="detail-header">
                  <div>
                    <span className="detail-type-italic">
                      {selectedDistrict.typeLabel[uiLang]} · #{selectedDistrict.code}
                    </span>
                    <h2 className="detail-title">{selectedDistrict.name.th}</h2>
                    <p className="detail-subtitle-italic">
                      {selectedDistrict.name.en}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-ghost-sm"
                    onClick={() => flyToDistrict(selectedDistrict.code)}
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

                <button
                  type="button"
                  className="btn-forge-primary"
                  onClick={() => focusDistrict(selectedDistrict.code)}
                >
                  <Sparkles size={15} />
                  <span>{t.zoomIntoSubdistricts}</span>
                </button>
              </div>
            ) : selectedShapeInfo ? (
              <div className="detail-card">
                <div className="detail-header">
                  <div>
                    <span className="detail-type-italic">
                      {selectedShapeInfo.parentDistrict
                        ? uiLang === 'th'
                          ? `${selectedShapeInfo.parentDistrict.typeLabel.th}${selectedShapeInfo.parentDistrict.name.th}`
                          : `${selectedShapeInfo.parentDistrict.name.en} District`
                        : ''}
                    </span>
                    {selectedShapeInfo.items.map((item) => (
                      <div key={item.code} className="subdistrict-detail-item">
                        <h2 className="detail-title">
                          {item.typeLabel.th}
                          {item.name.th}
                        </h2>
                        <p className="detail-subtitle-italic">
                          {item.name.en}{' '}
                          {item.postalCodes.length > 0
                            ? `· ${item.postalCodes.join(', ')}`
                            : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedShapeInfo.shape.isShared && (
                  <div className="shared-notice">
                    <span className="badge-amber-italic">
                      {t.sharedZoneBadge}
                    </span>
                    <p>{t.sharedZoneExplain}</p>
                  </div>
                )}

                <div className="detail-metrics">
                  <span>
                    <strong>{selectedShapeInfo.shape.areaSqKm}</strong>{' '}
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

            {/* Search + List */}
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
              {scope === 'districts'
                ? filteredList.map((item) => {
                    const d = item as (typeof activeDistricts)[number];
                    const p = progress[d.code];
                    const pct =
                      p && p.attempts > 0
                        ? Math.round((p.correct / p.attempts) * 100)
                        : null;
                    return (
                      <button
                        key={d.code}
                        type="button"
                        className={`area-row ${selectedId === d.code ? 'selected' : ''}`}
                        onClick={() => {
                          setSelectedId(d.code);
                          flyToDistrict(d.code);
                        }}
                      >
                        <div className="area-row-names">
                          <span className="area-name-main">
                            {uiLang === 'th' ? d.name.th : d.name.en}
                          </span>
                          <span className="area-name-sub">
                            {uiLang === 'th' ? d.name.en : d.name.th}
                          </span>
                        </div>
                        <div className="area-row-meta">
                          <span className="area-count-pill">
                            {d.subdistrictCount}
                          </span>
                          {pct !== null && (
                            <span
                              className={`mastery-dot ${pct >= 75 ? 'good' : 'mid'}`}
                            >
                              {pct}%
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })
                : filteredList.map((item) => {
                    const s = item as (typeof activeSubdistricts)[number];
                    const p = progress[s.code];
                    const pct =
                      p && p.attempts > 0
                        ? Math.round((p.correct / p.attempts) * 100)
                        : null;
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
                          {pct !== null && (
                            <span
                              className={`mastery-dot ${pct >= 75 ? 'good' : 'mid'}`}
                            >
                              {pct}%
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
            </div>
          </div>
        )}

        {/* MODE 2: LOCATE (CLICK QUIZ) */}
        {mode === 'locate' && (
          <div className="quiz-content">
            {renderQuizLangPills()}

            {locateTarget ? (
              <div className="quiz-card">
                <div className="quiz-progress-row">
                  <span>
                    {t.statsScore}:{' '}
                    <strong>
                      {locateIndex + 1} / {locateQueue.length}
                    </strong>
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

        {/* MODE 3: RECALL (TYPE QUIZ) */}
        {mode === 'recall' && (
          <div className="quiz-content">
            <div className="quiz-card">
              <div className="quiz-progress-row">
                <span>
                  {t.recallFoundCount}:{' '}
                  <strong>
                    {recallFoundIds.length} / {totalRecallTarget}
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
                    width: `${(recallFoundIds.length / Math.max(1, totalRecallTarget)) * 100}%`,
                  }}
                />
              </div>

              <form onSubmit={handleRecallSubmit} className="recall-form">
                <input
                  type="text"
                  value={recallInput}
                  onChange={(e) => setRecallInput(e.target.value)}
                  placeholder={
                    scope === 'districts'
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

              {recallFoundIds.length === totalRecallTarget &&
                totalRecallTarget > 0 && (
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

            {/* Unlocked / Revealed Chips */}
            <div className="recall-chips">
              {(scope === 'districts' ? activeDistricts : activeSubdistricts)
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

      {/* Desktop controls tip */}
      <div className="panel-footer-tip">{t.controlsTip}</div>
    </section>
  );
};
