import React, { useEffect, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  formatPlaytime,
  type MolimoLanguageCode,
  type MolimoResolution,
  type MolimoSettings,
  type SaveSlotData,
} from '../data/molimoData';
import {
  playUiSound,
} from '../audio/uiAudio';
import {
  MolimoButton,
  MolimoDivider,
  MolimoPanel,
  SectionHeader,
} from '../components/MolimoPrimitives';
import { useI18n } from '../i18n/translations';

type SettingsSectionId = 'CONTROL' | 'AUDIO' | 'LANGUAGE' | 'DISPLAY';

const SETTINGS_SECTION_IDS: SettingsSectionId[] = ['CONTROL', 'AUDIO', 'LANGUAGE', 'DISPLAY'];

const LANGUAGE_OPTIONS: Array<{ code: MolimoLanguageCode; label: string }> = [
  { code: 'pt-PT', label: 'Português' },
  { code: 'en-US', label: 'English' },
  { code: 'es-ES', label: 'Español' },
];

const DISPLAY_RESOLUTIONS: MolimoResolution[] = [
  '1920x1080',
  '1366x768',
  '2560x1440',
  '3840x2160',
  '3440x1440',
  '2560x1080',
];

const DISPLAY_MODE_VALUES: Array<MolimoSettings['display']['mode']> = [
  'Fullscreen',
  'Windowed',
  'Borderless',
];

const clampVal = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/* ── MAIN MENU ─────────────────────────────────────────────────────────────── */
export const MainMenuView: React.FC<{
  showGrid: boolean;
  showVeins: boolean;
  saveSlots: SaveSlotData[];
  activeSlotId: number;
  settings: MolimoSettings;
  onUpdateSettings: (s: MolimoSettings) => void;
  onSelectEmptySlot: (slotId: number) => void;
  onContinueFromSlot: (slotId: number) => void;
  onClearAllSaves: () => void;
  openSettingsSignal?: number;
  aspectLabel?: string;
  fill?: boolean;
}> = ({
  showGrid,
  showVeins,
  saveSlots,
  activeSlotId,
  settings,
  onUpdateSettings,
  onSelectEmptySlot,
  onContinueFromSlot,
  onClearAllSaves,
  openSettingsSignal = 0,
  aspectLabel = '16:9',
  fill = false,
}) => {
  const { t } = useI18n();
  const [sub, setSub] = useState<'MAIN' | 'SAVE_SLOTS' | 'SETTINGS' | 'CREDITS'>('MAIN');
  const [activeSettingsSection, setActiveSettingsSection] = useState<SettingsSectionId>('CONTROL');
  const [draft, setDraft] = useState<MolimoSettings>(settings);
  const [quitOpen, setQuitOpen] = useState(false);
  const [overwriteSlot, setOverwriteSlot] = useState<SaveSlotData | null>(null);
  const [editingCredits, setEditingCredits] = useState(false);
  const [credits, setCredits] = useState({
    prog: 'Luluca GameDev',
    art: 'Desolate Royal Fantasy',
    audio: 'Molimo Audio Team (3-Sound System)',
    thanks: t.mainMenu.defaultThanks,
  });

  useEffect(() => setDraft(settings), [settings]);

  useEffect(() => {
    if (openSettingsSignal > 0) {
      setSub('SETTINGS');
    }
  }, [openSettingsSignal]);

  const applySettings = (next: MolimoSettings) => {
    setDraft(next);
    onUpdateSettings(next);
  };

  useEffect(() => {
    const onGamepadCmd = (ev: Event) => {
      const detail = (ev as CustomEvent<{ type: string; focusId?: string | null }>).detail;
      if (!detail) return;
      if (detail.type === 'B') {
        if (quitOpen) {
          ev.preventDefault();
          playUiSound('exit');
          setQuitOpen(false);
        } else if (overwriteSlot) {
          ev.preventDefault();
          playUiSound('exit');
          setOverwriteSlot(null);
        } else if (sub !== 'MAIN') {
          ev.preventDefault();
          playUiSound('exit');
          setSub('MAIN');
        }
      } else if (sub === 'SETTINGS' && (detail.type === 'LB' || detail.type === 'RB')) {
        const idx = SETTINGS_SECTION_IDS.indexOf(activeSettingsSection);
        const step = detail.type === 'RB' ? 1 : -1;
        const nextSec = SETTINGS_SECTION_IDS[(idx + step + SETTINGS_SECTION_IDS.length) % SETTINGS_SECTION_IDS.length];
        playUiSound('select');
        setActiveSettingsSection(nextSec);
      } else if (sub === 'SETTINGS' && (detail.type === 'LEFT' || detail.type === 'RIGHT')) {
        const fid = detail.focusId ?? '';
        const dir = detail.type === 'RIGHT' ? 1 : -1;
        if (fid === 'set-opt-scheme') {
          ev.preventDefault();
          playUiSound('select');
          applySettings({
            ...draft,
            control: {
              ...draft.control,
              scheme: draft.control.scheme === 'Gamepad' ? 'Teclado + Rato' : 'Gamepad',
            },
          });
        } else if (fid === 'set-opt-sens' && draft.control.scheme === 'Gamepad') {
          ev.preventDefault();
          playUiSound('select');
          const nextSens = Number(clampVal(draft.control.sensitivity + dir * 0.05, 0.5, 2.0).toFixed(2));
          applySettings({ ...draft, control: { ...draft.control, sensitivity: nextSens } });
        } else if (fid === 'set-opt-deadzone' && draft.control.scheme === 'Gamepad') {
          ev.preventDefault();
          playUiSound('select');
          const nextDz = Number(clampVal(draft.control.deadzone + dir * 0.02, 0.05, 0.4).toFixed(2));
          applySettings({ ...draft, control: { ...draft.control, deadzone: nextDz } });
        } else if (fid === 'set-opt-vib' && draft.control.scheme === 'Gamepad') {
          ev.preventDefault();
          playUiSound('select');
          applySettings({ ...draft, control: { ...draft.control, vibration: !draft.control.vibration } });
        } else if (fid === 'set-opt-mute') {
          ev.preventDefault();
          playUiSound('select');
          applySettings({ ...draft, audio: { ...draft.audio, muted: !draft.audio.muted } });
        } else if (fid === 'set-opt-master') {
          ev.preventDefault();
          playUiSound('select');
          applySettings({ ...draft, audio: { ...draft.audio, masterVolume: clampVal(draft.audio.masterVolume + dir * 5, 0, 100) } });
        } else if (fid === 'set-opt-music') {
          ev.preventDefault();
          playUiSound('select');
          applySettings({ ...draft, audio: { ...draft.audio, musicVolume: clampVal(draft.audio.musicVolume + dir * 5, 0, 100) } });
        } else if (fid === 'set-opt-sfx') {
          ev.preventDefault();
          playUiSound('select');
          applySettings({ ...draft, audio: { ...draft.audio, sfxVolume: clampVal(draft.audio.sfxVolume + dir * 5, 0, 100) } });
        } else if (fid === 'set-opt-ui') {
          ev.preventDefault();
          playUiSound('select');
          applySettings({ ...draft, audio: { ...draft.audio, uiVolume: clampVal(draft.audio.uiVolume + dir * 5, 0, 100) } });
        } else if (fid === 'set-opt-lang') {
          ev.preventDefault();
          playUiSound('select');
          const i = LANGUAGE_OPTIONS.findIndex((l) => l.code === draft.language.code);
          const next = LANGUAGE_OPTIONS[(i + dir + LANGUAGE_OPTIONS.length) % LANGUAGE_OPTIONS.length];
          applySettings({ ...draft, language: { code: next.code } });
        } else if (fid === 'set-opt-res') {
          ev.preventDefault();
          playUiSound('select');
          const i = DISPLAY_RESOLUTIONS.indexOf(draft.display.resolution);
          const next = DISPLAY_RESOLUTIONS[(i + dir + DISPLAY_RESOLUTIONS.length) % DISPLAY_RESOLUTIONS.length];
          applySettings({ ...draft, display: { ...draft.display, resolution: next } });
        } else if (fid === 'set-opt-mode') {
          ev.preventDefault();
          playUiSound('select');
          const i = DISPLAY_MODE_VALUES.indexOf(draft.display.mode);
          const next = DISPLAY_MODE_VALUES[(i + dir + DISPLAY_MODE_VALUES.length) % DISPLAY_MODE_VALUES.length];
          applySettings({ ...draft, display: { ...draft.display, mode: next } });
        } else if (fid === 'set-opt-vsync') {
          ev.preventDefault();
          playUiSound('select');
          applySettings({ ...draft, display: { ...draft.display, vSync: !draft.display.vSync } });
        }
      }
    };
    window.addEventListener('molimo-gamepad-cmd', onGamepadCmd);
    return () => window.removeEventListener('molimo-gamepad-cmd', onGamepadCmd);
  }, [activeSettingsSection, draft, overwriteSlot, quitOpen, sub]);

  const occupied = saveSlots.filter((s) => s.isOccupied);
  const latestSlot = occupied.find((s) => s.slotId === activeSlotId) ?? occupied[0];
  const currentModeLabel = t.settings.displayModes[draft.display.mode] ?? draft.display.mode;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, ...(fill ? { flex: 1, minHeight: 0 } : {}) }}>
      <SectionHeader
        title={t.mainMenu.headerTitle}
        subtitle={t.mainMenu.headerSubtitle(aspectLabel)}
        trailing={
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--gold)' }}>
            {draft.display.resolution} · {currentModeLabel}
          </span>
        }
      />

      <MolimoPanel tabTitle={`MAIN MENU · ${aspectLabel.toUpperCase()} VIEWPORT`} tabRight={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--sand)' }}>{sub}</span>} tier="ancestral" flush fill={fill}>
        <div className="backdrop-ruins" style={{ flex: fill ? 1 : undefined, minHeight: 340, padding: sub === 'SETTINGS' ? 0 : '24px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {showGrid && <div className="pixel-grid-layer" />}

          {sub === 'MAIN' && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24 }}>
              <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div>
                  <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 34, fontWeight: 700, letterSpacing: '8px', color: 'var(--ivory)' }}>
                    MOLIMO
                  </h1>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                    <span style={{ width: 22, height: 1, background: 'rgba(200,162,90,0.65)' }} />
                    <span style={{ fontSize: 7, color: 'var(--champagne)' }}>◆</span>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 10, letterSpacing: '3px', color: 'var(--parchment)' }}>{t.mainMenu.tagline}</span>
                    <span style={{ fontSize: 7, color: 'var(--champagne)' }}>◆</span>
                    <span style={{ width: 22, height: 1, background: 'rgba(200,162,90,0.65)' }} />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <button
                    data-gp-id="mm-new-game"
                    className="menu-list-btn"
                    onClick={() => { playUiSound('enter'); setSub('SAVE_SLOTS'); }}
                  >
                    {t.mainMenu.newGame}
                  </button>
                  {latestSlot && (
                    <button
                      data-gp-id="mm-continue"
                      className="menu-list-btn"
                      onClick={() => { playUiSound('enter'); onContinueFromSlot(latestSlot.slotId); }}
                    >
                      {t.mainMenu.continue}
                    </button>
                  )}
                  <button
                    data-gp-id="mm-settings"
                    className="menu-list-btn"
                    onClick={() => { playUiSound('enter'); setSub('SETTINGS'); }}
                  >
                    {t.mainMenu.settings}
                  </button>
                  <button
                    data-gp-id="mm-credits"
                    className="menu-list-btn"
                    onClick={() => { playUiSound('enter'); setSub('CREDITS'); }}
                  >
                    {t.mainMenu.credits}
                  </button>
                  <button
                    data-gp-id="mm-quit"
                    className="menu-list-btn danger"
                    onClick={() => { playUiSound('exit'); setQuitOpen(true); }}
                  >
                    {t.mainMenu.quit}
                  </button>
                </div>
              </div>

              {occupied.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginBottom: 14 }}>
                  <MolimoButton gpId="mm-clear-saves" compact shape="chamfer" variant="danger" onClick={() => { playUiSound('exit'); onClearAllSaves(); }}>
                    {t.mainMenu.clearSaves}
                  </MolimoButton>
                </div>
              )}
            </div>
          )}

          {sub === 'MAIN' && (
            <span
              style={{
                position: 'absolute',
                right: 16,
                bottom: 10,
                zIndex: 2,
                fontFamily: 'var(--font-display)',
                fontSize: 8.5,
                letterSpacing: '2px',
                color: 'rgba(166, 149, 120, 0.42)',
                pointerEvents: 'none',
              }}
            >
              LULUCAGAMEDEV 2027
            </span>
          )}

          {sub === 'SAVE_SLOTS' && (
            <div style={{ flex: 1, minHeight: 292, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, letterSpacing: '2.2px', color: 'var(--champagne)' }}>{t.mainMenu.selectSaveSlot}</span>
                </div>
                <MolimoDivider />
              </div>

              <div className="save-slots-stack">
                {saveSlots.map((slot) => (
                  <button
                    key={slot.slotId}
                    type="button"
                    data-gp-id={`slot-${slot.slotId}`}
                    className={`save-slot-btn ${slot.isOccupied ? '' : 'empty'}`}
                    onClick={() => {
                      playUiSound('enter');
                      if (!slot.isOccupied) onSelectEmptySlot(slot.slotId);
                      else setOverwriteSlot(slot);
                    }}
                  >
                    <div>
                      <div className="save-slot-title">
                        {slot.isOccupied ? `${t.sidebar.slotPrefix} 0${slot.slotId} · ${slot.playerName}` : `${t.sidebar.slotPrefix} 0${slot.slotId} · ${t.mainMenu.empty}`}
                      </div>
                      {slot.isOccupied && (
                        <div className="save-slot-meta">
                          {`${slot.currentLevelDisplayName} · ${formatPlaytime(slot.playtimeSeconds)}`}
                        </div>
                      )}
                    </div>
                    {slot.isOccupied && (
                      <span className="save-slot-pct">
                        {`${slot.progressPercent}%`}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                <MolimoButton gpId="slots-back" compact shape="chamfer" onClick={() => { playUiSound('exit'); setSub('MAIN'); }}>{t.mainMenu.backB}</MolimoButton>
              </div>
            </div>
          )}

          {sub === 'SETTINGS' && (
            <div className="hld-settings-backdrop">
              <div className="hld-settings-topbar">
                <span className="hld-settings-title">{t.settings.title}</span>
                <span className="hld-settings-meta">
                  {draft.display.resolution} · {currentModeLabel}
                </span>
              </div>

              <div className="hld-settings-grid">
                <nav className="hld-settings-nav" aria-label={t.settings.navAria}>
                  {SETTINGS_SECTION_IDS.map((secId) => {
                    const isActive = activeSettingsSection === secId;
                    return (
                      <button
                        key={secId}
                        type="button"
                        data-gp-id={`set-nav-${secId}`}
                        className={`hld-nav-item ${isActive ? 'active' : ''}`}
                        onClick={() => {
                          playUiSound('select');
                          setActiveSettingsSection(secId);
                        }}
                      >
                        {t.settings.nav[secId]}
                      </button>
                    );
                  })}
                </nav>

                <div className="hld-settings-panel">
                  {activeSettingsSection === 'CONTROL' && (() => {
                    const isGamepadMode = draft.control.scheme === 'Gamepad';
                    const toggleScheme = () => {
                      playUiSound('select');
                      applySettings({
                        ...draft,
                        control: {
                          ...draft.control,
                          scheme: isGamepadMode ? 'Teclado + Rato' : 'Gamepad',
                        },
                      });
                    };

                    return (
                      <>
                        <div className="hld-opt-row compact" data-gp-id="set-opt-scheme" onClick={toggleScheme}>
                          <span className="hld-opt-label">{t.settings.device}</span>
                          <div className="hld-opt-control">
                            <button
                              type="button"
                              className="hld-arrow-btn"
                              aria-label={t.settings.devicePrevAria}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleScheme();
                              }}
                            >
                              &lt;
                            </button>
                            <span className="hld-selector-val" style={{ minWidth: 136 }}>
                              {isGamepadMode ? t.settings.gamepadLabel : t.settings.kmLabel}
                            </span>
                            <button
                              type="button"
                              className="hld-arrow-btn"
                              aria-label={t.settings.deviceNextAria}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleScheme();
                              }}
                            >
                              &gt;
                            </button>
                          </div>
                        </div>

                        {isGamepadMode && (
                          <>
                            <div className="hld-opt-row compact" data-gp-id="set-opt-sens">
                              <span className="hld-opt-label">{t.settings.sensitivity}</span>
                              <div className="hld-opt-control">
                                <div className="hld-thin-track">
                                  <div className="hld-thin-track-rail">
                                    <div
                                      className="hld-thin-track-fill"
                                      style={{ width: `${((draft.control.sensitivity - 0.5) / 1.5) * 100}%` }}
                                    />
                                  </div>
                                  <div
                                    className="hld-thin-track-thumb"
                                    style={{ left: `${((draft.control.sensitivity - 0.5) / 1.5) * 100}%` }}
                                  />
                                  <input
                                    type="range"
                                    className="hld-thin-range-input"
                                    min={0.5}
                                    max={2.0}
                                    step={0.05}
                                    value={draft.control.sensitivity}
                                    onChange={(e) => applySettings({ ...draft, control: { ...draft.control, sensitivity: Number(e.target.value) } })}
                                  />
                                </div>
                                <span className="hld-opt-num">{draft.control.sensitivity.toFixed(2)}x</span>
                              </div>
                            </div>

                            <div className="hld-opt-row compact" data-gp-id="set-opt-deadzone">
                              <span className="hld-opt-label">{t.settings.deadzone}</span>
                              <div className="hld-opt-control">
                                <div className="hld-thin-track">
                                  <div className="hld-thin-track-rail">
                                    <div
                                      className="hld-thin-track-fill"
                                      style={{ width: `${((draft.control.deadzone - 0.05) / 0.35) * 100}%` }}
                                    />
                                  </div>
                                  <div
                                    className="hld-thin-track-thumb"
                                    style={{ left: `${((draft.control.deadzone - 0.05) / 0.35) * 100}%` }}
                                  />
                                  <input
                                    type="range"
                                    className="hld-thin-range-input"
                                    min={0.05}
                                    max={0.4}
                                    step={0.01}
                                    value={draft.control.deadzone}
                                    onChange={(e) => applySettings({ ...draft, control: { ...draft.control, deadzone: Number(e.target.value) } })}
                                  />
                                </div>
                                <span className="hld-opt-num">{draft.control.deadzone.toFixed(2)}</span>
                              </div>
                            </div>

                            <div
                              className="hld-opt-row compact"
                              data-gp-id="set-opt-vib"
                              onClick={() => {
                                playUiSound('select');
                                applySettings({ ...draft, control: { ...draft.control, vibration: !draft.control.vibration } });
                              }}
                            >
                              <span className="hld-opt-label">{t.settings.vibration}</span>
                              <button
                                type="button"
                                className={`hld-toggle-btn ${draft.control.vibration ? 'on' : ''}`}
                              >
                                {draft.control.vibration ? t.settings.on : t.settings.off}
                              </button>
                            </div>

                            <div className="hld-gamepad-guide" aria-label={t.settings.gamepadMapTitle}>
                              <div className="hld-gamepad-guide-head">
                                <span>{t.settings.gamepadMapTitle}</span>
                                <span className="hld-gamepad-guide-note">{t.settings.gamepadMapNote}</span>
                              </div>

                              <div className="hld-gamepad-layout">
                                <div className="hld-gp-spec-col left">
                                  {t.settings.gamepadLeft.map((item) => (
                                    <div key={item.keyLabel} className="hld-gp-spec-row">
                                      <span className={`hld-gp-key ${item.badgeClass ?? ''}`}>{item.keyLabel}</span>
                                      <span className="hld-gp-action">{item.action}</span>
                                    </div>
                                  ))}
                                </div>

                                <div className="hld-gp-diagram" aria-hidden="true">
                                  <svg viewBox="0 0 260 172" className="hld-gp-svg">
                                    {/* Triggers LT / RT */}
                                    <path d="M52 24 L82 18 L86 28 L48 34 Z" fill="#18130e" stroke="rgba(200,162,90,0.45)" strokeWidth="1" />
                                    <path d="M208 24 L178 18 L174 28 L212 34 Z" fill="#18130e" stroke="rgba(200,162,90,0.45)" strokeWidth="1" />
                                    <text x="66" y="13" textAnchor="middle" fill="#c8a25a" fontSize="8" fontFamily="monospace">LT</text>
                                    <text x="194" y="13" textAnchor="middle" fill="#c8a25a" fontSize="8" fontFamily="monospace">RT</text>

                                    {/* Bumpers LB / RB */}
                                    <path d="M40 41 C45 31 78 27 94 34 L94 44 L36 48 Z" fill="#1b1611" stroke="rgba(200,162,90,0.6)" strokeWidth="1.1" />
                                    <path d="M220 41 C215 31 182 27 166 34 L166 44 L224 48 Z" fill="#1b1611" stroke="rgba(200,162,90,0.35)" strokeWidth="1.1" />
                                    <text x="66" y="40" textAnchor="middle" fill="#dfcfa6" fontSize="7.5" fontFamily="monospace">LB</text>
                                    <text x="194" y="40" textAnchor="middle" fill="rgba(200,162,90,0.5)" fontSize="7.5" fontFamily="monospace">RB</text>

                                    {/* Controller Body */}
                                    <path
                                      d="M42 46 C64 40 94 42 130 42 C166 42 196 40 218 46 C236 52 246 84 244 118 C242 146 228 160 214 156 C200 152 188 128 172 122 L88 122 C72 128 60 152 46 156 C32 160 18 146 16 118 C14 84 24 52 42 46 Z"
                                      fill="rgba(16,13,10,0.92)"
                                      stroke="rgba(200,162,90,0.62)"
                                      strokeWidth="1.4"
                                    />

                                    {/* Center Crest & View/Menu */}
                                    <polygon points="130,54 136,60 130,66 124,60" fill="none" stroke="#dfcfa6" strokeWidth="1.2" />
                                    <circle cx="110" cy="66" r="4.5" fill="#191510" stroke="rgba(200,162,90,0.5)" strokeWidth="1" />
                                    <circle cx="150" cy="66" r="4.5" fill="#191510" stroke="rgba(200,162,90,0.5)" strokeWidth="1" />

                                    {/* Left Analog Stick (Move + L3) */}
                                    <circle cx="64" cy="74" r="15" fill="#0d0b09" stroke="rgba(200,162,90,0.65)" strokeWidth="1.2" />
                                    <circle cx="64" cy="74" r="9.5" fill="#1c1712" stroke="#dfcfa6" strokeWidth="1" />
                                    <text x="64" y="76.5" textAnchor="middle" fill="#dfcfa6" fontSize="6.8" fontFamily="monospace">L3</text>

                                    {/* D-Pad (Left/Right/Down active, Up dim) */}
                                    <rect x="85" y="96" width="10" height="8" rx="1" fill="#17130f" stroke="rgba(200,162,90,0.28)" strokeWidth="0.9" />
                                    <rect x="75" y="104" width="10" height="10" rx="1" fill="#231c14" stroke="#dfcfa6" strokeWidth="1" />
                                    <rect x="95" y="104" width="10" height="10" rx="1" fill="#231c14" stroke="#dfcfa6" strokeWidth="1" />
                                    <rect x="85" y="114" width="10" height="10" rx="1" fill="#231c14" stroke="#dfcfa6" strokeWidth="1" />
                                    <rect x="85" y="104" width="10" height="10" fill="#1a1510" />

                                    {/* Right Analog Stick (Look) */}
                                    <circle cx="164" cy="106" r="14" fill="#0d0b09" stroke="rgba(200,162,90,0.65)" strokeWidth="1.2" />
                                    <circle cx="164" cy="106" r="8.5" fill="#1c1712" stroke="#dfcfa6" strokeWidth="1" />
                                    <text x="164" y="108.5" textAnchor="middle" fill="#dfcfa6" fontSize="7" fontFamily="monospace">R</text>

                                    {/* Face Buttons Y, X, B, A */}
                                    <circle cx="198" cy="60" r="7.5" fill="#241c10" stroke="#d6b25e" strokeWidth="1.2" />
                                    <text x="198" y="62.8" textAnchor="middle" fill="#d6b25e" fontSize="8" fontWeight="bold" fontFamily="monospace">Y</text>

                                    <circle cx="182" cy="75" r="7.5" fill="#101a24" stroke="#5a94c9" strokeWidth="1.2" />
                                    <text x="182" y="77.8" textAnchor="middle" fill="#5a94c9" fontSize="8" fontWeight="bold" fontFamily="monospace">X</text>

                                    <circle cx="214" cy="75" r="7.5" fill="#261212" stroke="#c94e4e" strokeWidth="1.2" />
                                    <text x="214" y="77.8" textAnchor="middle" fill="#c94e4e" fontSize="8" fontWeight="bold" fontFamily="monospace">B</text>

                                    <circle cx="198" cy="90" r="7.5" fill="#102213" stroke="#6fb875" strokeWidth="1.2" />
                                    <text x="198" y="92.8" textAnchor="middle" fill="#6fb875" fontSize="8" fontWeight="bold" fontFamily="monospace">A</text>
                                  </svg>
                                </div>

                                <div className="hld-gp-spec-col right">
                                  {t.settings.gamepadRight.map((item) => (
                                    <div key={item.keyLabel} className="hld-gp-spec-row">
                                      <span className={`hld-gp-key ${item.badgeClass ?? ''}`}>{item.keyLabel}</span>
                                      <span className="hld-gp-action">{item.action}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </>
                        )}

                        {!isGamepadMode && (
                          <div className="hld-gamepad-guide km" aria-label={t.settings.kmMapTitle}>
                            <div className="hld-gamepad-guide-head">
                              <span>{t.settings.kmMapTitle}</span>
                              <span className="hld-gamepad-guide-note">{t.settings.kmMapNote}</span>
                            </div>

                            <div className="hld-gamepad-layout km">
                              <div className="hld-gp-spec-col left">
                                {t.settings.keyboardLeft.map((item) => (
                                  <div key={item.keyLabel} className="hld-gp-spec-row">
                                    <span className={`hld-gp-key ${item.badgeClass ?? ''}`}>{item.keyLabel}</span>
                                    <span className="hld-gp-action">{item.action}</span>
                                  </div>
                                ))}
                              </div>

                              <div className="hld-gp-diagram" aria-hidden="true">
                                <svg viewBox="0 0 264 156" className="hld-gp-svg km">
                                  {/* Keyboard Chassis */}
                                  <rect x="6" y="18" width="168" height="120" rx="5" fill="rgba(16,13,10,0.92)" stroke="rgba(200,162,90,0.62)" strokeWidth="1.3" />

                                  {/* Top Row: ESC, Q, W, E, R */}
                                  <rect x="16" y="29" width="22" height="16" rx="2" fill="#18130e" stroke="rgba(200,162,90,0.45)" strokeWidth="0.9" />
                                  <text x="27" y="40" textAnchor="middle" fill="#c8a25a" fontSize="6.5" fontFamily="monospace">ESC</text>

                                  <rect x="46" y="29" width="22" height="22" rx="2" fill="#241c10" stroke="#d6b25e" strokeWidth="1.1" />
                                  <text x="57" y="43" textAnchor="middle" fill="#d6b25e" fontSize="8.5" fontWeight="bold" fontFamily="monospace">Q</text>

                                  <rect x="72" y="29" width="22" height="22" rx="2" fill="#231c14" stroke="#dfcfa6" strokeWidth="1.1" />
                                  <text x="83" y="43" textAnchor="middle" fill="#dfcfa6" fontSize="8.5" fontWeight="bold" fontFamily="monospace">W</text>

                                  <rect x="98" y="29" width="22" height="22" rx="2" fill="#102213" stroke="#6fb875" strokeWidth="1.1" />
                                  <text x="109" y="43" textAnchor="middle" fill="#6fb875" fontSize="8.5" fontWeight="bold" fontFamily="monospace">E</text>

                                  <rect x="124" y="29" width="22" height="22" rx="2" fill="#261212" stroke="#c94e4e" strokeWidth="1.1" />
                                  <text x="135" y="43" textAnchor="middle" fill="#c94e4e" fontSize="8.5" fontWeight="bold" fontFamily="monospace">R</text>

                                  <rect x="150" y="29" width="16" height="22" rx="2" fill="#17130f" stroke="rgba(200,162,90,0.35)" strokeWidth="0.9" />
                                  <text x="158" y="43" textAnchor="middle" fill="#c8a25a" fontSize="6.5" fontFamily="monospace">M</text>

                                  {/* Home Row: TAB, A, S, D */}
                                  <rect x="16" y="55" width="32" height="22" rx="2" fill="#18130e" stroke="rgba(200,162,90,0.42)" strokeWidth="0.9" />
                                  <text x="32" y="69" textAnchor="middle" fill="#c8a25a" fontSize="6.5" fontFamily="monospace">TAB</text>

                                  <rect x="52" y="55" width="22" height="22" rx="2" fill="#231c14" stroke="#dfcfa6" strokeWidth="1.1" />
                                  <text x="63" y="69" textAnchor="middle" fill="#dfcfa6" fontSize="8.5" fontWeight="bold" fontFamily="monospace">A</text>

                                  <rect x="78" y="55" width="22" height="22" rx="2" fill="#231c14" stroke="#dfcfa6" strokeWidth="1.1" />
                                  <text x="89" y="69" textAnchor="middle" fill="#dfcfa6" fontSize="8.5" fontWeight="bold" fontFamily="monospace">S</text>

                                  <rect x="104" y="55" width="22" height="22" rx="2" fill="#231c14" stroke="#dfcfa6" strokeWidth="1.1" />
                                  <text x="115" y="69" textAnchor="middle" fill="#dfcfa6" fontSize="8.5" fontWeight="bold" fontFamily="monospace">D</text>

                                  <rect x="130" y="55" width="17" height="22" rx="2" fill="#101a24" stroke="#5a94c9" strokeWidth="1" />
                                  <text x="138.5" y="69" textAnchor="middle" fill="#5a94c9" fontSize="7.5" fontWeight="bold" fontFamily="monospace">J</text>

                                  <rect x="150" y="55" width="16" height="22" rx="2" fill="#1b1611" stroke="rgba(200,162,90,0.55)" strokeWidth="1" />
                                  <text x="158" y="69" textAnchor="middle" fill="#dfcfa6" fontSize="7.5" fontWeight="bold" fontFamily="monospace">K</text>

                                  {/* Shift Row */}
                                  <rect x="16" y="81" width="46" height="21" rx="2" fill="#1d1812" stroke="rgba(200,162,90,0.55)" strokeWidth="1" />
                                  <text x="39" y="94.5" textAnchor="middle" fill="#dfcfa6" fontSize="6.5" fontFamily="monospace">SHIFT</text>

                                  {/* Arrow Cluster hint */}
                                  <rect x="129" y="84" width="13" height="12" rx="1.5" fill="#18130e" stroke="rgba(200,162,90,0.4)" strokeWidth="0.9" />
                                  <rect x="114" y="98" width="13" height="12" rx="1.5" fill="#18130e" stroke="rgba(200,162,90,0.4)" strokeWidth="0.9" />
                                  <rect x="129" y="98" width="13" height="12" rx="1.5" fill="#18130e" stroke="rgba(200,162,90,0.4)" strokeWidth="0.9" />
                                  <rect x="144" y="98" width="13" height="12" rx="1.5" fill="#18130e" stroke="rgba(200,162,90,0.4)" strokeWidth="0.9" />

                                  {/* Bottom Row: CTRL + SPACE */}
                                  <rect x="16" y="106" width="38" height="21" rx="2" fill="#1d1812" stroke="rgba(200,162,90,0.55)" strokeWidth="1" />
                                  <text x="35" y="119.5" textAnchor="middle" fill="#dfcfa6" fontSize="6.5" fontFamily="monospace">CTRL</text>

                                  <rect x="59" y="106" width="107" height="21" rx="2" fill="#1d1812" stroke="rgba(200,162,90,0.65)" strokeWidth="1.05" />
                                  <text x="112.5" y="119.5" textAnchor="middle" fill="#dfcfa6" fontSize="7" letterSpacing="1.6" fontFamily="monospace">SPACE</text>

                                  {/* Mouse Silhouette */}
                                  <path
                                    d="M192 52 C192 31 206 20 223 20 C240 20 254 31 254 52 L254 108 C254 126 240 138 223 138 C206 138 192 126 192 108 Z"
                                    fill="rgba(16,13,10,0.92)"
                                    stroke="rgba(200,162,90,0.62)"
                                    strokeWidth="1.3"
                                  />
                                  {/* LMB / RMB Split */}
                                  <path d="M193 52 C193 32 206 21 222 21 L222 68 L193 68 Z" fill="#101a24" stroke="#5a94c9" strokeWidth="1" />
                                  <path d="M224 21 C240 21 253 32 253 52 L253 68 L224 68 Z" fill="#1b1611" stroke="rgba(200,162,90,0.55)" strokeWidth="1" />
                                  <text x="207.5" y="49" textAnchor="middle" fill="#5a94c9" fontSize="7" fontWeight="bold" fontFamily="monospace">LMB</text>
                                  <text x="238.5" y="49" textAnchor="middle" fill="#dfcfa6" fontSize="7" fontWeight="bold" fontFamily="monospace">RMB</text>
                                  {/* Scroll Wheel */}
                                  <rect x="219.5" y="34" width="7" height="17" rx="3.5" fill="#0d0b09" stroke="#dfcfa6" strokeWidth="1" />
                                  {/* Sensor emblem */}
                                  <polygon points="223,90 229,98 223,106 217,98" fill="none" stroke="rgba(200,162,90,0.45)" strokeWidth="1" />
                                  <text x="223" y="122" textAnchor="middle" fill="rgba(200,162,90,0.62)" fontSize="6.5" fontFamily="monospace">LOOK</text>
                                </svg>
                              </div>

                              <div className="hld-gp-spec-col right">
                                {t.settings.mouseRight.map((item) => (
                                  <div key={item.keyLabel} className="hld-gp-spec-row">
                                    <span className={`hld-gp-key ${item.badgeClass ?? ''}`}>{item.keyLabel}</span>
                                    <span className="hld-gp-action">{item.action}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}

                  {activeSettingsSection === 'AUDIO' && (
                    <>
                      <div
                        className="hld-opt-row"
                        data-gp-id="set-opt-mute"
                        onClick={() => {
                          playUiSound('select');
                          applySettings({ ...draft, audio: { ...draft.audio, muted: !draft.audio.muted } });
                        }}
                      >
                        <span className="hld-opt-label">{t.settings.muteAudio}</span>
                        <button type="button" className={`hld-toggle-btn ${draft.audio.muted ? 'on' : ''}`}>
                          {draft.audio.muted ? t.settings.on : t.settings.off}
                        </button>
                      </div>

                      {([
                        { id: 'set-opt-master', label: t.settings.master, key: 'masterVolume' as const, value: draft.audio.masterVolume, suffix: draft.audio.muted ? 'MUTE' : `${draft.audio.masterVolume}%` },
                        { id: 'set-opt-music', label: t.settings.music, key: 'musicVolume' as const, value: draft.audio.musicVolume, suffix: `${draft.audio.musicVolume}%` },
                        { id: 'set-opt-sfx', label: t.settings.sfx, key: 'sfxVolume' as const, value: draft.audio.sfxVolume, suffix: `${draft.audio.sfxVolume}%` },
                        { id: 'set-opt-ui', label: t.settings.ui, key: 'uiVolume' as const, value: draft.audio.uiVolume, suffix: `${draft.audio.uiVolume}%` },
                      ]).map((item) => (
                        <div key={item.id} className="hld-opt-row" data-gp-id={item.id}>
                          <span className="hld-opt-label">{item.label}</span>
                          <div className="hld-opt-control">
                            <div className="hld-thin-track">
                              <div className="hld-thin-track-rail">
                                <div className="hld-thin-track-fill" style={{ width: `${item.value}%` }} />
                              </div>
                              <div className="hld-thin-track-thumb" style={{ left: `${item.value}%` }} />
                              <input
                                type="range"
                                className="hld-thin-range-input"
                                min={0}
                                max={100}
                                step={1}
                                value={item.value}
                                onChange={(e) => applySettings({
                                  ...draft,
                                  audio: { ...draft.audio, [item.key]: Number(e.target.value) },
                                })}
                              />
                            </div>
                            <span className="hld-opt-num">{item.suffix}</span>
                          </div>
                        </div>
                      ))}
                    </>
                  )}

                  {activeSettingsSection === 'LANGUAGE' && (
                    <>
                      <div
                        className="hld-opt-row"
                        data-gp-id="set-opt-lang"
                        onClick={() => {
                          playUiSound('select');
                          const i = LANGUAGE_OPTIONS.findIndex((l) => l.code === draft.language.code);
                          const next = LANGUAGE_OPTIONS[(i + 1) % LANGUAGE_OPTIONS.length];
                          applySettings({ ...draft, language: { code: next.code } });
                        }}
                      >
                        <span className="hld-opt-label">{t.settings.language}</span>
                        <div className="hld-opt-control">
                          <button
                            type="button"
                            className="hld-arrow-btn"
                            aria-label={t.settings.langPrevAria}
                            onClick={(e) => {
                              e.stopPropagation();
                              playUiSound('select');
                              const i = LANGUAGE_OPTIONS.findIndex((l) => l.code === draft.language.code);
                              const next = LANGUAGE_OPTIONS[(i - 1 + LANGUAGE_OPTIONS.length) % LANGUAGE_OPTIONS.length];
                              applySettings({ ...draft, language: { code: next.code } });
                            }}
                          >
                            &lt;
                          </button>
                          <span className="hld-selector-val">
                            {LANGUAGE_OPTIONS.find((l) => l.code === draft.language.code)?.label ?? 'Português'}
                          </span>
                          <button
                            type="button"
                            className="hld-arrow-btn"
                            aria-label={t.settings.langNextAria}
                            onClick={(e) => {
                              e.stopPropagation();
                              playUiSound('select');
                              const i = LANGUAGE_OPTIONS.findIndex((l) => l.code === draft.language.code);
                              const next = LANGUAGE_OPTIONS[(i + 1) % LANGUAGE_OPTIONS.length];
                              applySettings({ ...draft, language: { code: next.code } });
                            }}
                          >
                            &gt;
                          </button>
                        </div>
                      </div>
                      <div className="hld-opt-row">
                        <span className="hld-opt-label">{t.settings.regionCode}</span>
                        <span className="hld-opt-num">{draft.language.code}</span>
                      </div>
                    </>
                  )}

                  {activeSettingsSection === 'DISPLAY' && (
                    <>
                      <div
                        className="hld-opt-row"
                        data-gp-id="set-opt-res"
                        onClick={() => {
                          playUiSound('select');
                          const i = DISPLAY_RESOLUTIONS.indexOf(draft.display.resolution);
                          const next = DISPLAY_RESOLUTIONS[(i + 1) % DISPLAY_RESOLUTIONS.length];
                          applySettings({ ...draft, display: { ...draft.display, resolution: next } });
                        }}
                      >
                        <span className="hld-opt-label">{t.settings.resolution}</span>
                        <div className="hld-opt-control">
                          <button
                            type="button"
                            className="hld-arrow-btn"
                            aria-label={t.settings.resPrevAria}
                            onClick={(e) => {
                              e.stopPropagation();
                              playUiSound('select');
                              const i = DISPLAY_RESOLUTIONS.indexOf(draft.display.resolution);
                              const next = DISPLAY_RESOLUTIONS[(i - 1 + DISPLAY_RESOLUTIONS.length) % DISPLAY_RESOLUTIONS.length];
                              applySettings({ ...draft, display: { ...draft.display, resolution: next } });
                            }}
                          >
                            &lt;
                          </button>
                          <span className="hld-selector-val">{draft.display.resolution}</span>
                          <button
                            type="button"
                            className="hld-arrow-btn"
                            aria-label={t.settings.resNextAria}
                            onClick={(e) => {
                              e.stopPropagation();
                              playUiSound('select');
                              const i = DISPLAY_RESOLUTIONS.indexOf(draft.display.resolution);
                              const next = DISPLAY_RESOLUTIONS[(i + 1) % DISPLAY_RESOLUTIONS.length];
                              applySettings({ ...draft, display: { ...draft.display, resolution: next } });
                            }}
                          >
                            &gt;
                          </button>
                        </div>
                      </div>

                      <div
                        className="hld-opt-row"
                        data-gp-id="set-opt-mode"
                        onClick={() => {
                          playUiSound('select');
                          const i = DISPLAY_MODE_VALUES.indexOf(draft.display.mode);
                          const next = DISPLAY_MODE_VALUES[(i + 1) % DISPLAY_MODE_VALUES.length];
                          applySettings({ ...draft, display: { ...draft.display, mode: next } });
                        }}
                      >
                        <span className="hld-opt-label">{t.settings.mode}</span>
                        <div className="hld-opt-control">
                          <button
                            type="button"
                            className="hld-arrow-btn"
                            aria-label={t.settings.modePrevAria}
                            onClick={(e) => {
                              e.stopPropagation();
                              playUiSound('select');
                              const i = DISPLAY_MODE_VALUES.indexOf(draft.display.mode);
                              const next = DISPLAY_MODE_VALUES[(i - 1 + DISPLAY_MODE_VALUES.length) % DISPLAY_MODE_VALUES.length];
                              applySettings({ ...draft, display: { ...draft.display, mode: next } });
                            }}
                          >
                            &lt;
                          </button>
                          <span className="hld-selector-val">{currentModeLabel}</span>
                          <button
                            type="button"
                            className="hld-arrow-btn"
                            aria-label={t.settings.modeNextAria}
                            onClick={(e) => {
                              e.stopPropagation();
                              playUiSound('select');
                              const i = DISPLAY_MODE_VALUES.indexOf(draft.display.mode);
                              const next = DISPLAY_MODE_VALUES[(i + 1) % DISPLAY_MODE_VALUES.length];
                              applySettings({ ...draft, display: { ...draft.display, mode: next } });
                            }}
                          >
                            &gt;
                          </button>
                        </div>
                      </div>

                      <div
                        className="hld-opt-row"
                        data-gp-id="set-opt-vsync"
                        onClick={() => {
                          playUiSound('select');
                          applySettings({ ...draft, display: { ...draft.display, vSync: !draft.display.vSync } });
                        }}
                      >
                        <span className="hld-opt-label">{t.settings.vsync}</span>
                        <button type="button" className={`hld-toggle-btn ${draft.display.vSync ? 'on' : ''}`}>
                          {draft.display.vSync ? t.settings.on : t.settings.off}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="hld-settings-footer">
                <div className="hld-footer-prompts">
                  <span className="hld-footer-prompt">
                    <span className="xbox-btn-badge btn-a">A</span> {t.settings.footerConfirm}
                  </span>
                  <span className="hld-footer-prompt">
                    <span className="xbox-btn-badge btn-shoulder">←/→</span> {t.settings.footerAdjust}
                  </span>
                  <span className="hld-footer-prompt">
                    <span className="xbox-btn-badge btn-shoulder">LB/RB</span> {t.settings.footerSection}
                  </span>
                  <span className="hld-footer-prompt">
                    <span className="xbox-btn-badge btn-b">B</span> {t.settings.footerBack}
                  </span>
                </div>
                <div className="hld-footer-actions">
                  <button
                    type="button"
                    data-gp-id="set-reset"
                    className="molimo-btn chamfer hld-footer-btn"
                    onClick={() => {
                      playUiSound('select');
                      applySettings(DEFAULT_SETTINGS);
                    }}
                  >
                    {t.settings.reset}
                  </button>
                  <button
                    type="button"
                    data-gp-id="set-back"
                    className="molimo-btn chamfer hld-footer-btn"
                    onClick={() => {
                      playUiSound('exit');
                      setSub('MAIN');
                    }}
                  >
                    {t.settings.back}
                  </button>
                </div>
              </div>
            </div>
          )}

          {sub === 'CREDITS' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, letterSpacing: '2px', color: 'var(--champagne)' }}>{t.mainMenu.creditsTitle}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <MolimoButton gpId="credits-edit" compact shape="chamfer" onClick={() => { playUiSound('enter'); setEditingCredits(!editingCredits); }}>
                    {editingCredits ? t.mainMenu.done : t.mainMenu.edit}
                  </MolimoButton>
                  <MolimoButton gpId="credits-back" compact shape="chamfer" onClick={() => { playUiSound('exit'); setSub('MAIN'); }}>{t.mainMenu.back}</MolimoButton>
                </div>
              </div>
              <MolimoDivider />
              <div className="split-2-even">
                {(['prog', 'art', 'audio', 'thanks'] as const).map((key) => (
                  <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 9, letterSpacing: '1.2px', color: 'var(--gold)' }}>{t.mainMenu.creditLabels[key].toUpperCase()}</span>
                    {editingCredits ? (
                      <input
                        value={credits[key]}
                        onChange={(e) => setCredits({ ...credits, [key]: e.target.value })}
                        style={{ background: 'var(--void)', border: '1px solid var(--bronze)', color: 'var(--ivory)', padding: '6px 8px', fontSize: 11 }}
                      />
                    ) : (
                      <div style={{ fontSize: 12, color: 'var(--ivory)', paddingBottom: 6, borderBottom: '1px solid rgba(122,94,59,0.22)' }}>{credits[key]}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </MolimoPanel>

      {overwriteSlot && (
        <div className="modal-backdrop" data-gp-scope="modal" onClick={() => setOverwriteSlot(null)}>
          <div className="modal-card" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <MolimoPanel tabTitle={`${t.sidebar.slotPrefix} 0${overwriteSlot.slotId}`} tier="ancestral" showVeins={showVeins}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--champagne)' }}>{overwriteSlot.playerName} · {overwriteSlot.progressPercent}%</div>
                <div style={{ fontSize: 11, color: 'var(--parchment)' }}>{overwriteSlot.currentLevelDisplayName} · {formatPlaytime(overwriteSlot.playtimeSeconds)} · {overwriteSlot.aurumBalance} Aurum</div>
                <MolimoDivider />
                <div style={{ display: 'flex', gap: 8 }}>
                  <MolimoButton gpId="slot-modal-continue" compact shape="chamfer" variant="primary" diamond onClick={() => { playUiSound('enter'); setOverwriteSlot(null); onContinueFromSlot(overwriteSlot.slotId); }}>{t.mainMenu.slotModalContinue}</MolimoButton>
                  <MolimoButton gpId="slot-modal-overwrite" compact shape="chamfer" variant="danger" onClick={() => { playUiSound('exit'); setOverwriteSlot(null); onSelectEmptySlot(overwriteSlot.slotId); }}>{t.mainMenu.slotModalOverwrite}</MolimoButton>
                  <MolimoButton gpId="slot-modal-close" compact shape="chamfer" variant="ghost" onClick={() => { playUiSound('exit'); setOverwriteSlot(null); }}>{t.mainMenu.slotModalClose}</MolimoButton>
                </div>
              </div>
            </MolimoPanel>
          </div>
        </div>
      )}

      {quitOpen && (
        <div className="modal-backdrop" data-gp-scope="modal" onClick={() => setQuitOpen(false)}>
          <div className="modal-card" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <MolimoPanel tabTitle={t.mainMenu.quitTab} tier="ancestral" showVeins={showVeins}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, letterSpacing: '1.6px', color: 'var(--champagne)' }}>{t.mainMenu.quitQuestion}</div>
                <div style={{ fontSize: 11, color: 'var(--parchment)' }}>{t.mainMenu.quitBody}</div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <MolimoButton gpId="quit-modal-no" compact shape="chamfer" onClick={() => { playUiSound('exit'); setQuitOpen(false); }}>{t.mainMenu.no}</MolimoButton>
                  <MolimoButton gpId="quit-modal-yes" compact shape="chamfer" variant="danger" onClick={() => { playUiSound('exit'); setQuitOpen(false); }}>{t.mainMenu.confirm}</MolimoButton>
                </div>
              </div>
            </MolimoPanel>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── PLAYER REGISTRATION ───────────────────────────────────────────────────── */
const VKB_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '-', 'ENT'],
];

export const RegistrationView: React.FC<{
  showGrid: boolean;
  showVeins: boolean;
  activeSlotId: number;
  sessionPlayerName: string;
  hasActiveSave: boolean;
  onBack: () => void;
  onConfirm: (name: string, slotId: number) => void;
  onContinueExisting: () => void;
  fill?: boolean;
}> = ({ showGrid, showVeins: _showVeins, activeSlotId, onBack, onConfirm, fill = false }) => {
  const { t } = useI18n();
  const [name, setName] = useState('');

  const isValidName = (val: string) => {
    const trimmed = val.trim();
    return trimmed.length >= 2 && /^[A-Z0-9\- ]+$/.test(trimmed);
  };

  const append = (ch: string) => {
    if (name.length >= 16) {
      playUiSound('exit');
      return;
    }
    playUiSound('enter');
    setName((prev) => prev + ch.toUpperCase());
  };

  const confirm = () => {
    if (!isValidName(name)) {
      playUiSound('exit');
      return;
    }
    playUiSound('enter');
    onConfirm(name.trim(), activeSlotId);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, ...(fill ? { flex: 1, minHeight: 0 } : {}) }}>
      <SectionHeader
        title={t.registration.headerTitle}
        subtitle={t.registration.headerSubtitle}
      />
      <MolimoPanel tabTitle={`${t.registration.title} · ${t.sidebar.slotPrefix} 0${activeSlotId}`} tabRight={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--champagne)' }}>{name.length} / 16</span>} tier="ancestral" flush fill={fill}>
        <div className="backdrop-ruins" style={{ flex: fill ? 1 : undefined, minHeight: 390, padding: '32px 28px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
          {showGrid && <div className="pixel-grid-layer" />}
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 19, fontWeight: 700, letterSpacing: '5px', color: 'var(--ivory)' }}>{t.registration.title}</div>

            <div className="vkb-name-row">
              <div className="vkb-name-wrap">
                <input
                  className="vkb-name-input"
                  value={name}
                  maxLength={16}
                  autoComplete="off"
                  spellCheck={false}
                  aria-label={t.registration.inputAria}
                  onChange={(e) => setName(e.target.value.toUpperCase())}
                />
                {name.length === 0 && <span className="vkb-block-caret" aria-hidden="true" />}
              </div>
              <span className="vkb-char-count">{name.length} / 16</span>
            </div>
          </div>

          <div className="vkb-grid">
            {VKB_ROWS.map((row, ri) => (
              <div key={ri} className={`vkb-row ${ri === 1 ? 'vkb-row-1' : ri === 2 ? 'vkb-row-2' : ''}`}>
                {row.map((key) => {
                  const isEnt = key === 'ENT';
                  return (
                    <button
                      key={key}
                      type="button"
                      data-gp-id={`vkb-${key}`}
                      className={`vkb-key ${isEnt ? 'ent' : ''}`}
                      onClick={() => (isEnt ? confirm() : append(key))}
                    >
                      {key === '-' ? '—' : key}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="vkb-actions">
            <button
              type="button"
              data-gp-id="vkb-confirm"
              className="molimo-btn chamfer vkb-action-btn"
              disabled={!isValidName(name)}
              onClick={confirm}
            >
              {t.registration.confirm}
            </button>
            <button
              type="button"
              data-gp-id="vkb-delete"
              className="molimo-btn chamfer vkb-action-btn"
              onClick={() => {
                playUiSound('exit');
                setName((prev) => prev.slice(0, -1));
              }}
            >
              {t.registration.delete}
            </button>
            <button
              type="button"
              data-gp-id="vkb-cancel"
              className="molimo-btn chamfer vkb-action-btn"
              onClick={() => { playUiSound('exit'); onBack(); }}
            >
              {t.registration.cancel}
            </button>
          </div>
        </div>
      </MolimoPanel>
    </div>
  );
};

/* ── CUTSCENE SYSTEM ───────────────────────────────────────────────────────── */
export const CUTSCENE_CUES = [
  { id: 'seq_01', start: 0, end: 4, label: 'Frame Demo 01 / Sequência Substituível', text: 'Onde o sol antigo tombou, apenas as veias de ouro ainda recordam o juramento.' },
  { id: 'seq_02', start: 4, end: 8, label: 'Frame Demo 02 / Sequência Substituível', text: 'Kim desperta entre as ruínas silenciosas — carregando a última centelha de Molimo.' },
  { id: 'seq_03', start: 8, end: 12, label: 'Frame Demo 03 / Sequência Substituível', text: 'A travessia começa além do santuário esquecido.' },
] as const;

export const CutsceneView: React.FC<{
  showGrid: boolean;
  activeSlotId: number;
  playing: boolean;
  elapsed: number;
  subtitles: boolean;
  mediaVideo: boolean;
  safeMargins: boolean;
  showUiPrompts?: boolean;
  aspectLabel?: string;
  fill?: boolean;
  onSkip: () => void;
}> = ({
  showGrid,
  activeSlotId,
  playing,
  elapsed,
  subtitles,
  mediaVideo,
  safeMargins,
  showUiPrompts = false,
  aspectLabel = '16:9',
  fill = false,
  onSkip,
}) => {
  const { t } = useI18n();
  const activeCue = CUTSCENE_CUES.find((c) => elapsed >= c.start && elapsed < c.end) ?? CUTSCENE_CUES[2];
  const cueCopy = t.cutscene.cues[activeCue.id];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, ...(fill ? { flex: 1, minHeight: 0 } : {}) }}>
      <SectionHeader
        title={t.cutscene.headerTitle}
        subtitle={t.cutscene.headerSubtitle(aspectLabel)}
      />
      <MolimoPanel
        tabTitle={`CUTSCENE · ${t.sidebar.slotPrefix} 0${activeSlotId}`}
        tabRight={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--champagne)' }}>{elapsed.toFixed(1)}s / 12s</span>}
        tier="ancestral"
        flush
        fill={fill}
      >
        <div
          className="backdrop-ruins"
          style={{
            flex: fill ? 1 : undefined,
            minHeight: 300,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: 14,
          }}
        >
          {showGrid && <div className="pixel-grid-layer" />}
          {safeMargins && <div style={{ position: 'absolute', inset: 14, border: '1px solid rgba(230,211,163,0.3)', pointerEvents: 'none' }} />}
          {showUiPrompts ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--champagne)', background: 'rgba(11,9,7,0.7)', padding: '3px 7px' }}>
                {mediaVideo ? t.cutscene.videoSlot : cueCopy.label}
              </span>
              {playing && (
                <MolimoButton compact onClick={onSkip}>{t.cutscene.skip}</MolimoButton>
              )}
            </div>
          ) : (
            <div />
          )}
          {subtitles && (
            <div style={{ alignSelf: 'center', maxWidth: '88%', background: 'rgba(11,9,7,0.78)', padding: '8px 14px', textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: 13, color: 'var(--ivory)' }}>
              {cueCopy.text}
            </div>
          )}
        </div>
      </MolimoPanel>
    </div>
  );
};
