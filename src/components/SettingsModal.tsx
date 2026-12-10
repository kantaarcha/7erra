import React from 'react';
import { HelpCircle, RotateCcw, Settings, X } from 'lucide-react';
import { useTerraStore } from '../store/useTerraStore';
import { translations } from '../i18n/translations';

export const SettingsModal: React.FC = () => {
  const {
    uiLang,
    quizLang,
    theme,
    fontScale,
    username,
    autoFollow,
    strictSpelling,
    soundEnabled,
    settingsOpen,
    setSettingsOpen,
    openTutorialFromSettings,
    setUsername,
    increaseFontScale,
    decreaseFontScale,
    setUiLang,
    setQuizLang,
    toggleTheme,
    setAutoFollow,
    setStrictSpelling,
    setSoundEnabled,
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
              <span className="patch-tag-italic">
                {t.brandName} · {t.patchLabel}
              </span>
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
          {/* Open Tutorial Button Row */}
          <div className="setting-row">
            <div className="setting-info">
              <strong>{t.settingTutorialLabel}</strong>
              <span>{t.settingTutorialDesc}</span>
            </div>
            <button
              type="button"
              className="btn-forge-primary compact-setting-btn"
              onClick={openTutorialFromSettings}
            >
              <HelpCircle size={14} />
              <span>{t.openTutorialBtn}</span>
            </button>
          </div>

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

          {/* Click & Feedback Sound Toggle */}
          <label className="setting-toggle-row">
            <div className="setting-info">
              <strong>{t.settingSoundLabel}</strong>
              <span>{t.settingSoundDesc}</span>
            </div>
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
            />
          </label>

          {/* Font Info */}
          <div className="setting-row">
            <div className="setting-info">
              <strong>{t.settingFontInfoLabel}</strong>
              <span>{t.settingFontInfoDesc}</span>
            </div>
          </div>

          {/* Font Scale A- / A+ */}
          <div className="setting-row">
            <div className="setting-info">
              <strong>{uiLang === 'th' ? 'ขนาดตัวอักษร' : 'Text Size'}</strong>
            </div>
            <div className="pill-group-mini">
              <button
                type="button"
                className="mini-pill"
                onClick={decreaseFontScale}
                disabled={fontScale <= 0.88}
              >
                A-
              </button>
              <button
                type="button"
                className="mini-pill"
                onClick={increaseFontScale}
                disabled={fontScale >= 1.22}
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

          {/* Auto Follow & Strict Spelling */}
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
              <RotateCcw size={13} />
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
