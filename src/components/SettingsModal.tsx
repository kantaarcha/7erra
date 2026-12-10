import React from 'react';
import { RotateCcw, Settings, X } from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';

export const SettingsModal: React.FC = () => {
  const {
    uiLang,
    quizLang,
    theme,
    fontFamily,
    fontScale,
    username,
    autoFollow,
    showRivers,
    showRiverLabels,
    strictSpelling,
    settingsOpen,
    setSettingsOpen,
    setUsername,
    setFontFamily,
    increaseFontScale,
    decreaseFontScale,
    setUiLang,
    setQuizLang,
    toggleTheme,
    setAutoFollow,
    setShowRivers,
    setShowRiverLabels,
    setStrictSpelling,
    resetAllProgress,
  } = useTerraStore();

  if (!settingsOpen) return null;
  const t = translations[uiLang];

  return (
    <div
      className="modal-backdrop"
      onClick={() => setSettingsOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-brand">
            <Settings size={20} className="accent-teal-icon" />
            <div>
              <h2 id="settings-modal-title">{t.settingsTitle}</h2>
              <span className="patch-tag-italic">{t.brandName}</span>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSettingsOpen(false)}
            aria-label={t.closeBtn}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Username */}
          <div className="setting-row">
            <div className="setting-info">
              <strong>{t.usernameLabel}</strong>
            </div>
            <input
              type="text"
              value={username}
              maxLength={24}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t.usernamePlaceholder}
              className="setting-text-input"
            />
          </div>

          {/* Font Family */}
          <div className="setting-row">
            <div className="setting-info">
              <strong>{t.settingFontLabel}</strong>
            </div>
            <div className="pill-group-mini">
              <button
                type="button"
                className={`mini-pill ${fontFamily === 'google-sans' ? 'active' : ''}`}
                onClick={() => setFontFamily('google-sans')}
              >
                Google Sans
              </button>
              <button
                type="button"
                className={`mini-pill ${fontFamily === 'cmprasanmit' ? 'active' : ''}`}
                onClick={() => setFontFamily('cmprasanmit')}
              >
                CMPrasanmit
              </button>
            </div>
          </div>

          {/* Font Scale A-/A+ */}
          <div className="setting-row">
            <div className="setting-info">
              <strong>{uiLang === 'th' ? 'ขนาดตัวอักษร' : 'Text Size'}</strong>
            </div>
            <div className="pill-group-mini">
              <button
                type="button"
                className="mini-pill"
                onClick={decreaseFontScale}
                disabled={fontScale <= 0.85}
              >
                A-
              </button>
              <button
                type="button"
                className="mini-pill"
                onClick={increaseFontScale}
                disabled={fontScale >= 1.25}
              >
                A+
              </button>
            </div>
          </div>

          {/* UI Language & Quiz Language */}
          <div className="setting-row">
            <div className="setting-info">
              <strong>{t.uiLangLabel}</strong>
            </div>
            <div className="pill-group-mini">
              <button
                type="button"
                className={`mini-pill ${uiLang === 'th' ? 'active' : ''}`}
                onClick={() => setUiLang('th')}
              >
                ไทย
              </button>
              <button
                type="button"
                className={`mini-pill ${uiLang === 'en' ? 'active' : ''}`}
                onClick={() => setUiLang('en')}
              >
                EN
              </button>
            </div>
          </div>

          <div className="setting-row">
            <div className="setting-info">
              <strong>{t.quizLangLabel}</strong>
            </div>
            <div className="pill-group-mini">
              {(['th', 'en', 'both'] as const).map((opt) => (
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

          {/* Theme */}
          <div className="setting-row">
            <div className="setting-info">
              <strong>{t.settingThemeLabel}</strong>
            </div>
            <button type="button" className="mini-pill active" onClick={toggleTheme}>
              {theme === 'dark' ? 'Dark Slate' : 'Light Parchment'}
            </button>
          </div>

          {/* Toggles */}
          <label className="setting-toggle-row">
            <div className="setting-info">
              <strong>{t.settingAutoFollowLabel}</strong>
              <span>{t.settingAutoFollowDesc}</span>
            </div>
            <input
              type="checkbox"
              checked={autoFollow}
              onChange={(e) => setAutoFollow(e.target.checked)}
            />
          </label>

          <label className="setting-toggle-row">
            <div className="setting-info">
              <strong>{t.settingRiversLabel}</strong>
            </div>
            <input
              type="checkbox"
              checked={showRivers}
              onChange={(e) => setShowRivers(e.target.checked)}
            />
          </label>

          <label className="setting-toggle-row">
            <div className="setting-info">
              <strong>{t.settingRiverLabelsLabel}</strong>
            </div>
            <input
              type="checkbox"
              checked={showRiverLabels}
              onChange={(e) => setShowRiverLabels(e.target.checked)}
            />
          </label>

          <label className="setting-toggle-row">
            <div className="setting-info">
              <strong>{t.settingStrictLabel}</strong>
              <span>{t.settingStrictDesc}</span>
            </div>
            <input
              type="checkbox"
              checked={strictSpelling}
              onChange={(e) => setStrictSpelling(e.target.checked)}
            />
          </label>

          <div className="setting-danger-row">
            <button
              type="button"
              className="prog-reset-btn"
              onClick={resetAllProgress}
            >
              <RotateCcw size={14} />
              <span>{t.progressResetAll}</span>
            </button>
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn-forge-primary"
            onClick={() => setSettingsOpen(false)}
          >
            {t.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
