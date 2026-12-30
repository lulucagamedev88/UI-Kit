import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_MOLIMO_SETTINGS,
  DisplayMode,
  DisplayResolution,
  formatPlaytime,
  MolimoSettingsState,
  SaveSlotData,
} from '../data/molimoData';
import {
  ArchitecturalTabButton,
  MenuListButton,
  PixelButton,
  PixelDivider,
  PixelPanel,
} from './PixelFrame';
import { PixelMenuDivider } from './PixelSprites';
import { DesolateBackdrop } from './DesolateBackdrop';
import { VeinsOverlay } from './VeinsOverlay';
import { playUiSound } from '../utils/uiAudio';

type MenuSubView = 'main' | 'save_slots' | 'settings' | 'credits';
type SettingsTab = 'control' | 'audio' | 'language' | 'display';
type MenuButtonId = 'new_game' | 'continue' | 'settings' | 'credits' | 'quit';
type DeliverableTab = 'estados' | 'responsividade' | 'recursos' | 'unity';

interface CreditsFields {
  programming: string;
  artDirection: string;
  musicAndSound: string;
  specialThanks: string;
}

const MENU_ASSETS = [
  { name: 'Backgrounds/desolate_solar_ruins_bg.png', dims: '960×540 px', slice: 'Simple (PPU 100)', usage: 'Fundo atmosférico dourado desolado com ruínas monumentais e poeira' },
  { name: 'btn_minimal_normal / hover / pressed / disabled.png', dims: '48×24 px', slice: '4, 4, 4, 4', usage: 'Botão arquitetónico text-only em ouro antigo e obsidiana (4 estados + foco)' },
  { name: 'menu_logo_crest.png & menu_title_divider.png', dims: '48×32 / 96×10', slice: 'Simple / 24,0,24,0', usage: 'Divisores finos & cabeçalho MOLIMO — A Luz Eterna' },
  { name: 'menu_panel_bg.png & window_confirm_bg.png', dims: '40×40 px', slice: '10, 10, 10, 10', usage: 'Painéis Save Slots, Settings, Credits e Janela de Confirmação chanfrada' },
  { name: 'menu_slider_track / fill & menu_toggle_*', dims: '24×8 / 14×14', slice: '3,2,3,2 / 3,3,3,3', usage: 'Sliders de Áudio/Controlo e Toggles VSync/Vibração' },
];

const CONTROL_BINDINGS = [
  { action: 'Navegação UI / Movimento', gamepad: 'Left Stick / D-Pad', keyboard: 'WASD / Setas' },
  { action: 'Confirmar / Interagir', gamepad: 'Button South (A / Cross)', keyboard: 'Enter / E' },
  { action: 'Voltar / Cancelar', gamepad: 'Button East (B / Circle)', keyboard: 'Esc / Backspace' },
  { action: 'Apagar Caractere (VKB)', gamepad: 'Button West (X / Square)', keyboard: 'Backspace / Delete' },
  { action: 'Inventário / Mapa / Pausa', gamepad: 'Select / North / Start', keyboard: 'I / M / Esc' },
];

export const MainMenuProposal: React.FC<{
  showGrid?: boolean;
  showVeins?: boolean;
  saveSlots: SaveSlotData[];
  activeSlotId: 1 | 2 | 3 | 4;
  settings: MolimoSettingsState;
  onUpdateSettings: (next: MolimoSettingsState) => void;
  onSelectEmptySlotForNewGame: (slotId: 1 | 2 | 3 | 4) => void;
  onOverwriteSlotForNewGame: (slotId: 1 | 2 | 3 | 4) => void;
  onContinueFromSlot: (slotId?: 1 | 2 | 3 | 4) => void;
  onSeedDemoSave?: () => void;
  onClearAllSaves?: () => void;
  onOpenHud?: () => void;
  onOpenLoading?: () => void;
}> = ({
  showGrid = false,
  showVeins = true,
  saveSlots,
  activeSlotId,
  settings,
  onUpdateSettings,
  onSelectEmptySlotForNewGame,
  onOverwriteSlotForNewGame,
  onContinueFromSlot,
  onSeedDemoSave,
  onClearAllSaves,
}) => {
  const [subView, setSubView] = useState<MenuSubView>('main');
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('control');
  const [selectedBtn, setSelectedBtn] = useState<MenuButtonId>('new_game');
  const [hoveredSlotId, setHoveredSlotId] = useState<1 | 2 | 3 | 4 | null>(null);
  const [focusedSlotId, setFocusedSlotId] = useState<1 | 2 | 3 | 4 | null>(null);
  const [quitModalOpen, setQuitModalOpen] = useState<boolean>(false);
  const [overwriteSlotTarget, setOverwriteSlotTarget] = useState<SaveSlotData | null>(null);
  const [viewportRes, setViewportRes] = useState<DisplayResolution>(settings.display.resolution);
  const [showSafeMargins, setShowSafeMargins] = useState<boolean>(false);
  const [deliverableTab, setDeliverableTab] = useState<DeliverableTab>('estados');
  const [uiFadeAlpha, setUiFadeAlpha] = useState<boolean>(false);

  const [draftSettings, setDraftSettings] = useState<MolimoSettingsState>(settings);
  const [settingsSavedNotice, setSettingsSavedNotice] = useState<string | null>(null);

  const [editingCredits, setEditingCredits] = useState<boolean>(false);
  const [credits, setCredits] = useState<CreditsFields>({
    programming: 'Luluca GameDev',
    artDirection: 'Desolate Royal Fantasy',
    musicAndSound: 'Molimo Audio Team (3-Sound System)',
    specialThanks: 'Comunidade Molimo',
  });

  const [interactionNote, setInteractionNote] = useState<string>(
    'Silhuetas minimalistas · NEW GAME → Save Slots → ENTER NAME → Cutscene System → Gameplay.'
  );

  const fadeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setDraftSettings(settings);
    setViewportRes(settings.display.resolution);
  }, [settings]);

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    };
  }, []);

  const occupiedSlots = saveSlots.filter((s) => s.isOccupied);
  const hasAnySave = occupiedSlots.length > 0;
  const latestSlot =
    occupiedSlots.find((s) => s.slotId === activeSlotId) ??
    [...occupiedSlots].sort((a, b) => (b.lastSavedIso || '').localeCompare(a.lastSavedIso || ''))[0] ??
    null;

  /**
   * Preserved silent UI-only Fade transition (UITransitionController: Fade only, ZERO sound).
   */
  const fadeToSubView = useCallback((nextView: MenuSubView, note?: string) => {
    if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    setUiFadeAlpha(true);
    fadeTimerRef.current = window.setTimeout(() => {
      setSubView(nextView);
      if (note) setInteractionNote(note);
      setUiFadeAlpha(false);
    }, 150);
  }, []);

  const openSaveSlots = () => {
    setSelectedBtn('new_game');
    setQuitModalOpen(false);
    setOverwriteSlotTarget(null);
    fadeToSubView('save_slots', 'Seleção de Save Slots (4 espaços · Vazio -> Registo · Ocupado -> Continuar/Sobrescrever).');
  };

  const openSettings = () => {
    setDraftSettings(settings);
    setSettingsSavedNotice(null);
    setQuitModalOpen(false);
    fadeToSubView('settings', 'Settings v2: Controlo, Áudio (4 sliders), Idioma (Indisponível) e Ecrã.');
  };

  const openCredits = () => {
    setQuitModalOpen(false);
    fadeToSubView('credits', 'Submenu CREDITS aberto.');
  };

  const handleApplySettings = () => {
    onUpdateSettings(draftSettings);
    setViewportRes(draftSettings.display.resolution);
    setSettingsSavedNotice('Definições guardadas com sucesso.');
    setInteractionNote(
      `Settings aplicadas: ${draftSettings.display.resolution} · ${draftSettings.display.displayMode} · VSync ${
        draftSettings.display.vSync ? 'ON' : 'OFF'
      }.`
    );
  };

  const handleCancelSettings = () => {
    setDraftSettings(settings);
    setSettingsSavedNotice(null);
    fadeToSubView('main', 'Alterações canceladas. Regresso ao Main Menu.');
  };

  const handleRestoreDefaults = () => {
    setDraftSettings(DEFAULT_MOLIMO_SETTINGS);
    setSettingsSavedNotice('Valores predefinidos restaurados (prima APPLY para gravar).');
  };

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (subView !== 'main' || quitModalOpen || overwriteSlotTarget) return;
    const order: MenuButtonId[] = hasAnySave
      ? ['new_game', 'continue', 'settings', 'credits', 'quit']
      : ['new_game', 'settings', 'credits', 'quit'];
    const idx = order.indexOf(selectedBtn);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      playUiSound('select');
      setSelectedBtn(order[(idx + 1) % order.length]);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      playUiSound('select');
      setSelectedBtn(order[(idx - 1 + order.length) % order.length]);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      playUiSound('enter');
      if (selectedBtn === 'new_game') openSaveSlots();
      else if (selectedBtn === 'continue' && latestSlot) onContinueFromSlot(latestSlot.slotId);
      else if (selectedBtn === 'settings') openSettings();
      else if (selectedBtn === 'credits') openCredits();
      else if (selectedBtn === 'quit') setQuitModalOpen(true);
    }
  };

  const isUltrawide = viewportRes === '2560x1080' || viewportRes === '3440x1440';

  return (
    <div className="space-y-6">
      {/* Workbench Header & Controls (100% Text-Only Architectural Tabs) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-royal text-xl tracking-wide text-[#EFE3C8]">02. Main Menu — Save Slots &amp; Settings</h3>
          <p className="text-sm text-[#A69578]">{interactionNote}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ArchitecturalTabButton
            active={hasAnySave}
            onClick={() => {
              if (hasAnySave) onClearAllSaves?.();
              else onSeedDemoSave?.();
            }}
          >
            {hasAnySave ? `Slots Ativos: ${occupiedSlots.length}/4 (Limpar)` : 'Simular Gravação (Slot 01)'}
          </ArchitecturalTabButton>

          {(['1920x1080', '2560x1080', '3440x1440'] as DisplayResolution[]).map((res) => (
            <ArchitecturalTabButton
              key={res}
              active={viewportRes === res}
              onClick={() => setViewportRes(res)}
            >
              {res === '1920x1080' ? '1920×1080 (16:9)' : res === '2560x1080' ? '2560×1080 (21:9)' : '3440×1440 (21:9)'}
            </ArchitecturalTabButton>
          ))}

          <ArchitecturalTabButton
            active={showSafeMargins}
            onClick={() => setShowSafeMargins((v) => !v)}
          >
            {showSafeMargins ? 'Margens: Visíveis' : 'Margens: Ocultas'}
          </ArchitecturalTabButton>
        </div>
      </div>

      {/* Main Menu Interactive Viewport */}
      <PixelPanel variant="ancestral" tabTitle="MENU PRINCIPAL" className="overflow-hidden">
        <div
          tabIndex={0}
          onKeyDown={handleMenuKeyDown}
          aria-label="Área interativa do Main Menu de Molimo"
          className={`relative w-full ${
            isUltrawide ? 'aspect-[21/9]' : 'aspect-[16/9]'
          } min-h-[520px] bg-[#0C0A08] overflow-hidden select-none focus:outline-none`}
        >
          {/* Official Art Direction Environmental Backdrop: Monumental Sunlit Ruins & Dust */}
          <DesolateBackdrop tone="menu" align="right" />
          {showVeins && <VeinsOverlay opacity={0.04} offsetX={24} offsetY={16} className="z-[1]" />}

          {showGrid && <div className="absolute inset-0 pixel-grid-overlay pointer-events-none z-20" />}

          {/* Safe Area Margin Guide */}
          {showSafeMargins && (
            <div
              className="absolute inset-4 sm:inset-6 border border-dashed border-[#E6D3A3]/22 pointer-events-none z-20"
              aria-hidden="true"
            >
              <span className="absolute -top-0.5 right-2 bg-[#0D0B09]/90 px-2 py-0.5 font-mono text-[10px] text-[#E6D3A3]/80">
                Área Segura · {viewportRes.replace('x', ' × ')} ({isUltrawide ? '21:9' : '16:9'})
              </span>
            </div>
          )}

          {/* Reference Board Split Composition: Architectural Rail Left + Open Sunlit Ruins Right */}
          <div
            className={`relative z-10 h-full max-w-[1080px] mx-auto px-6 sm:px-10 py-8 flex flex-col ${
              subView === 'main' ? 'items-start justify-center' : 'items-center justify-center'
            }`}
          >
            {/* Regal Title Lockup (Pure Typography + Fine Geometric Hairlines) */}
            <div
              className={`flex flex-col shrink-0 ${
                subView === 'main' ? 'items-start text-left mb-6' : 'items-center text-center mb-4'
              }`}
            >
              <h1
                className={`font-royal font-semibold text-[#EFE3C8] tracking-[0.26em] leading-none ${
                  subView === 'main' ? 'text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl'
                }`}
                style={{ textShadow: '0 2px 20px rgba(0,0,0,0.9)' }}
              >
                MOLIMO
              </h1>
              <div className="flex items-center gap-3 mt-2.5">
                <span className="w-7 h-px bg-[#C8A25A]/80" aria-hidden="true" />
                <span className="font-royal text-[11px] sm:text-xs text-[#E6D3A3] tracking-[0.34em]">
                  A LUZ ETERNA
                </span>
                <span className="w-7 h-px bg-[#C8A25A]/80" aria-hidden="true" />
              </div>
              {subView !== 'main' && <PixelMenuDivider width={180} className="mt-2.5" />}
            </div>

            {/* VIEW A: MAIN MENU RAIL (Clean stack of rectangular TL+BR chamfered sci-fi buttons) */}
            {subView === 'main' && (
              <div className="relative w-full max-w-[268px] flex flex-col gap-2">
                <MenuListButton
                  label="NEW GAME"
                  selected={selectedBtn === 'new_game'}
                  onMouseEnter={() => setSelectedBtn('new_game')}
                  onFocus={() => setSelectedBtn('new_game')}
                  onClick={openSaveSlots}
                />
                <MenuListButton
                  label={latestSlot ? `CONTINUE (${latestSlot.playerName})` : 'CONTINUE'}
                  disabled={!hasAnySave}
                  selected={hasAnySave && selectedBtn === 'continue'}
                  onMouseEnter={() => hasAnySave && setSelectedBtn('continue')}
                  onFocus={() => hasAnySave && setSelectedBtn('continue')}
                  onClick={() => latestSlot && onContinueFromSlot(latestSlot.slotId)}
                />
                <MenuListButton
                  label="SETTINGS"
                  selected={selectedBtn === 'settings'}
                  onMouseEnter={() => setSelectedBtn('settings')}
                  onFocus={() => setSelectedBtn('settings')}
                  onClick={openSettings}
                />
                <MenuListButton
                  label="CREDITS"
                  selected={selectedBtn === 'credits'}
                  onMouseEnter={() => setSelectedBtn('credits')}
                  onFocus={() => setSelectedBtn('credits')}
                  onClick={openCredits}
                />
                <MenuListButton
                  label="QUIT GAME"
                  tone="danger"
                  soundRole="exit"
                  selected={selectedBtn === 'quit'}
                  onMouseEnter={() => setSelectedBtn('quit')}
                  onFocus={() => setSelectedBtn('quit')}
                  onClick={() => {
                    setSelectedBtn('quit');
                    setQuitModalOpen(true);
                    setInteractionNote('QUIT GAME selecionado: janela de confirmação exibida.');
                  }}
                />
              </div>
            )}

            {/* VIEW B: 4-SLOT SAVE SELECTION (Text-Only Architectural Buttons) */}
            {subView === 'save_slots' && (
              <PixelPanel
                variant="royal"
                tabTitle="SAVE SLOTS"
                veins={showVeins}
                veinsOpacity={0.05}
                veinsOffset={[28, 12]}
                className="w-full max-w-[840px] p-5 sm:p-6 bg-[#0E0B09]/92 backdrop-blur-[2px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#7A5E3B]/45">
                  <div>
                    <h2 className="font-royal text-base sm:text-lg text-[#E6D3A3] tracking-[0.14em]">
                      SELECT SAVE SLOT
                    </h2>
                    <p className="text-xs text-[#A69578]">
                      Escolha um espaço vazio para nova partida ou continue / sobrescreva um registo existente.
                    </p>
                  </div>
                  <PixelButton
                    size="sm"
                    variant="secondary"
                    soundRole="exit"
                    onClick={() => fadeToSubView('main', 'Regresso ao Main Menu.')}
                  >
                    BACK
                  </PixelButton>
                </div>

                <div
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-4"
                  onMouseLeave={() => setHoveredSlotId(null)}
                >
                  {saveSlots.map((slot) => {
                    const isCardActive = hoveredSlotId === slot.slotId || focusedSlotId === slot.slotId;
                    return (
                    <div
                      key={slot.slotId}
                      onMouseEnter={() => {
                        setHoveredSlotId(slot.slotId);
                        setFocusedSlotId(null);
                      }}
                      onMouseLeave={() => setHoveredSlotId((curr) => (curr === slot.slotId ? null : curr))}
                      onFocus={() => {
                        setFocusedSlotId(slot.slotId);
                        setHoveredSlotId(null);
                      }}
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                          setFocusedSlotId((curr) => (curr === slot.slotId ? null : curr));
                        }
                      }}
                      className={`relative p-3.5 flex flex-col justify-between gap-3 border transition-all duration-150 ${
                        isCardActive
                          ? 'bg-[#221A12]/95 border-[#E6D3A3] shadow-[inset_0_0_0_1px_rgba(230,211,163,0.35)]'
                          : slot.isOccupied
                          ? 'bg-[#15110D]/80 border-[#7A5E3B]/70'
                          : 'bg-[#0D0A08]/65 border-[#493A2B]/55'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 border-b border-[#3E3224]/70 pb-1.5">
                          <span className={`font-mono text-xs font-bold ${isCardActive ? 'text-[#EFE3C8]' : 'text-[#E6D3A3]'}`}>
                            SLOT 0{slot.slotId}
                          </span>
                          <span
                            className={`font-royal text-[10px] tracking-[0.12em] ${
                              slot.isOccupied ? 'text-[#DFCFA6]' : 'text-[#7A6A54]'
                            }`}
                          >
                            {slot.isOccupied ? 'OCCUPIED' : 'EMPTY'}
                          </span>
                        </div>

                        {slot.isOccupied ? (
                          <div className="space-y-1 pt-1">
                            <div className="font-royal text-base text-[#EFE3C8] tracking-wider truncate">
                              {slot.playerName}
                            </div>
                            <div className="text-[11px] text-[#D8C7A4] truncate">
                              {slot.currentLevelDisplayName}
                            </div>
                            <div className="flex items-center justify-between text-[10px] font-mono text-[#A69578] pt-1 tabular-nums">
                              <span>{formatPlaytime(slot.playtimeSeconds)}</span>
                              <span>{slot.progressPercent}%</span>
                            </div>
                          </div>
                        ) : (
                          <div className="py-4 text-center text-xs text-[#7A6A54] font-sans">
                            Espaço disponível
                          </div>
                        )}
                      </div>

                      {slot.isOccupied ? (
                        <div className="grid grid-cols-2 gap-2">
                          <PixelButton
                            size="sm"
                            variant="primary"
                            onClick={() => onContinueFromSlot(slot.slotId)}
                            className="min-w-0 w-full px-2"
                          >
                            CONTINUE
                          </PixelButton>
                          <PixelButton
                            size="sm"
                            variant="danger"
                            soundRole="exit"
                            onClick={() => setOverwriteSlotTarget(slot)}
                            className="min-w-0 w-full px-2"
                          >
                            OVERWRITE
                          </PixelButton>
                        </div>
                      ) : (
                        <PixelButton
                          size="sm"
                          variant="primary"
                          onClick={() => onSelectEmptySlotForNewGame(slot.slotId)}
                          className="w-full"
                        >
                          NEW SAVE
                        </PixelButton>
                      )}
                    </div>
                  );
                  })}
                </div>
              </PixelPanel>
            )}

            {/* VIEW C: REWORKED SETTINGS (Text-Only Categories & Controls) */}
            {subView === 'settings' && (
              <PixelPanel
                variant="royal"
                tabTitle="CONFIGURAÇÕES"
                veins={showVeins}
                veinsOpacity={0.05}
                veinsOffset={[36, 14]}
                className="w-full max-w-[790px] p-5 sm:p-6 bg-[#0E0B09]/92 backdrop-blur-[2px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#7A5E3B]/45">
                  <h2 className="font-royal text-lg text-[#E6D3A3] tracking-[0.14em]">SETTINGS</h2>
                  {settingsSavedNotice && (
                    <span className="font-mono text-[11px] text-[#DFCFA6]">{settingsSavedNotice}</span>
                  )}
                </div>

                {/* 4 Text-Only Category Tabs */}
                <div className="grid grid-cols-4 gap-2 py-3 border-b border-[#3A2E22]">
                  {(
                    [
                      { id: 'control', label: 'CONTROL' },
                      { id: 'audio', label: 'AUDIO' },
                      { id: 'language', label: 'LANGUAGE' },
                      { id: 'display', label: 'DISPLAY' },
                    ] as const
                  ).map((t) => (
                    <ArchitecturalTabButton
                      key={t.id}
                      active={settingsTab === t.id}
                      onClick={() => setSettingsTab(t.id)}
                      className="w-full py-2"
                    >
                      {t.label}
                    </ArchitecturalTabButton>
                  ))}
                </div>

                <div className="py-4 min-h-[210px] text-xs">
                  {settingsTab === 'control' && (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                      <div className="md:col-span-7 space-y-1.5 pr-1">
                        <div className="font-royal text-[11px] text-[#E6D3A3] pb-1.5 border-b border-[#5B4732]/50">
                          Mapeamento Híbrido (Gamepad + Teclado)
                        </div>
                        {CONTROL_BINDINGS.map((row) => (
                          <div key={row.action} className="grid grid-cols-3 gap-2 py-1.5 border-b border-[#241D16]/70 text-[11px]">
                            <span className="text-[#D8C7A4] truncate">{row.action}</span>
                            <span className="font-mono text-[#E6D3A3] truncate">{row.gamepad}</span>
                            <span className="font-mono text-[#A69578] truncate text-right">{row.keyboard}</span>
                          </div>
                        ))}
                      </div>

                      <div className="md:col-span-5 space-y-3 flex flex-col justify-between md:border-l md:border-[#5B4732]/40 md:pl-5">
                        <div className="space-y-3">
                          <div className="space-y-1">
                            <div className="flex justify-between text-[#D8C7A4]">
                              <span>Stick Deadzone</span>
                              <span className="font-mono text-[#E6D3A3] tabular-nums">
                                {draftSettings.control.deadzone.toFixed(2)}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0.05}
                              max={0.45}
                              step={0.05}
                              value={draftSettings.control.deadzone}
                              onChange={(e) =>
                                setDraftSettings((s) => ({
                                  ...s,
                                  control: { ...s.control, deadzone: Number(e.target.value) },
                                }))
                              }
                              aria-label="Stick Deadzone"
                              className="w-full accent-[#C8A25A] cursor-pointer"
                            />
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between text-[#D8C7A4]">
                              <span>Sensitivity</span>
                              <span className="font-mono text-[#E6D3A3] tabular-nums">
                                {draftSettings.control.sensitivity.toFixed(1)}×
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0.5}
                              max={2.0}
                              step={0.1}
                              value={draftSettings.control.sensitivity}
                              onChange={(e) =>
                                setDraftSettings((s) => ({
                                  ...s,
                                  control: { ...s.control, sensitivity: Number(e.target.value) },
                                }))
                              }
                              aria-label="Sensitivity"
                              className="w-full accent-[#C8A25A] cursor-pointer"
                            />
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[#D8C7A4]">Gamepad Vibration</span>
                            <PixelButton
                              size="sm"
                              variant={draftSettings.control.vibration ? 'primary' : 'secondary'}
                              onClick={() =>
                                setDraftSettings((s) => ({
                                  ...s,
                                  control: { ...s.control, vibration: !s.control.vibration },
                                }))
                              }
                              aria-pressed={draftSettings.control.vibration}
                              className="min-w-[68px] min-h-[28px] px-3 py-1"
                            >
                              {draftSettings.control.vibration ? 'ON' : 'OFF'}
                            </PixelButton>
                          </div>
                        </div>

                        <PixelButton
                          size="sm"
                          variant="ghost"
                          onClick={handleRestoreDefaults}
                          className="w-full"
                        >
                          RESTORE DEFAULTS
                        </PixelButton>
                      </div>
                    </div>
                  )}

                  {settingsTab === 'audio' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                      {(
                        [
                          { key: 'masterVolume', label: 'Master Volume' },
                          { key: 'musicVolume', label: 'Music Volume' },
                          { key: 'sfxVolume', label: 'SFX Volume' },
                          { key: 'uiVolume', label: 'UI Volume' },
                        ] as const
                      ).map((slider) => (
                        <div key={slider.key} className="space-y-1.5 border-b border-[#5B4732]/40 pb-2.5">
                          <div className="flex items-center justify-between text-[#D8C7A4]">
                            <span className="font-royal text-xs text-[#EFE3C8]">{slider.label}</span>
                            <span className="font-mono tabular-nums text-[#E6D3A3]">
                              {draftSettings.audio[slider.key]}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={draftSettings.audio[slider.key]}
                            onChange={(e) => {
                              const nextAudio = { ...draftSettings.audio, [slider.key]: Number(e.target.value) };
                              const next = { ...draftSettings, audio: nextAudio };
                              setDraftSettings(next);
                              onUpdateSettings(next);
                            }}
                            aria-label={slider.label}
                            className="w-full accent-[#C8A25A] cursor-pointer"
                          />
                        </div>
                      ))}
                      <div className="sm:col-span-2 flex items-center justify-between pt-1">
                        <span className="text-[11px] text-[#A69578]">
                          3 sons centrais (UI_Select, UI_Enter, UI_Exit) · Zero som em transições.
                        </span>
                        <PixelButton size="sm" variant="secondary" onClick={() => playUiSound('enter')}>
                          TEST UI SOUND
                        </PixelButton>
                      </div>
                    </div>
                  )}

                  {settingsTab === 'language' && (
                    <div className="space-y-4">
                      <div className="bg-[#16100E] border border-[#8C3B34]/75 px-4 py-3 flex items-center justify-between gap-3">
                        <div>
                          <div className="font-royal text-xs text-[#E6D3A3]">
                            LANGUAGE SELECTION — TEMPORARILY UNAVAILABLE
                          </div>
                          <p className="text-[11px] text-[#A69578] mt-0.5">
                            A localização multilingue está temporariamente desativada nesta versão do UI Kit.
                          </p>
                        </div>
                        <span className="font-mono text-[10px] text-[#E07A68] shrink-0 tracking-wider">
                          TEMPORARILY UNAVAILABLE
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {(['PORTUGUÊS', 'ENGLISH'] as const).map((lang) => (
                          <PixelButton
                            key={lang}
                            size="md"
                            variant="secondary"
                            disabled
                            aria-disabled="true"
                            className="w-full"
                          >
                            {lang}
                          </PixelButton>
                        ))}
                      </div>
                    </div>
                  )}

                  {settingsTab === 'display' && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div className="space-y-2 border-b border-[#5B4732]/40 pb-3">
                        <label htmlFor="molimo-res-select" className="block font-royal text-xs text-[#E6D3A3]">
                          Resolution
                        </label>
                        <select
                          id="molimo-res-select"
                          value={draftSettings.display.resolution}
                          onChange={(e) =>
                            setDraftSettings((s) => ({
                              ...s,
                              display: { ...s.display, resolution: e.target.value as DisplayResolution },
                            }))
                          }
                          className="w-full bg-[#120F0C] text-[#EFE3C8] font-mono text-[11px] px-2.5 py-2 border-b border-[#7A5E3B] focus:outline-none focus:border-[#E6D3A3]"
                        >
                          <option value="1920x1080">1920 × 1080 (16:9)</option>
                          <option value="2560x1080">2560 × 1080 (21:9)</option>
                          <option value="3440x1440">3440 × 1440 (21:9)</option>
                        </select>
                      </div>

                      <div className="space-y-2 border-b border-[#5B4732]/40 pb-3">
                        <label htmlFor="molimo-mode-select" className="block font-royal text-xs text-[#E6D3A3]">
                          Display Mode
                        </label>
                        <select
                          id="molimo-mode-select"
                          value={draftSettings.display.displayMode}
                          onChange={(e) =>
                            setDraftSettings((s) => ({
                              ...s,
                              display: { ...s.display, displayMode: e.target.value as DisplayMode },
                            }))
                          }
                          className="w-full bg-[#120F0C] text-[#EFE3C8] font-mono text-[11px] px-2.5 py-2 border-b border-[#7A5E3B] focus:outline-none focus:border-[#E6D3A3]"
                        >
                          <option value="Fullscreen">Fullscreen</option>
                          <option value="Windowed">Windowed</option>
                          <option value="Borderless">Borderless</option>
                        </select>
                      </div>

                      <div className="space-y-2 border-b border-[#5B4732]/40 pb-3 flex flex-col justify-between">
                        <span className="font-royal text-xs text-[#E6D3A3]">VSync</span>
                        <PixelButton
                          size="sm"
                          variant={draftSettings.display.vSync ? 'primary' : 'secondary'}
                          onClick={() =>
                            setDraftSettings((s) => ({
                              ...s,
                              display: { ...s.display, vSync: !s.display.vSync },
                            }))
                          }
                          aria-pressed={draftSettings.display.vSync}
                          className="w-full"
                        >
                          {draftSettings.display.vSync ? 'ENABLED' : 'DISABLED'}
                        </PixelButton>
                      </div>
                    </div>
                  )}
                </div>

                {/* Settings Footer Actions: Text-Only Architectural Plates */}
                <div className="flex items-center justify-end gap-3 pt-3.5 border-t border-[#3A2E22]">
                  <PixelButton size="sm" variant="secondary" soundRole="exit" onClick={handleCancelSettings}>
                    CANCEL
                  </PixelButton>
                  <PixelButton size="sm" variant="primary" onClick={handleApplySettings}>
                    APPLY
                  </PixelButton>
                </div>
              </PixelPanel>
            )}

            {/* VIEW D: CREDITS */}
            {subView === 'credits' && (
              <PixelPanel
                variant="royal"
                tabTitle="CRÉDITOS"
                veins={showVeins}
                veinsOpacity={0.05}
                veinsOffset={[52, 24]}
                className="w-full max-w-[560px] p-5 sm:p-6 bg-[#0E0B09]/92 backdrop-blur-[2px]"
              >
                <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#7A5E3B]/45">
                  <h2 className="font-royal text-lg text-[#E6D3A3] tracking-[0.14em]">CREDITS</h2>
                  <button
                    type="button"
                    onClick={() => {
                      playUiSound('enter');
                      setEditingCredits((v) => !v);
                    }}
                    className="font-royal text-xs text-[#D8C7A4] hover:text-[#EFE3C8] underline underline-offset-4 cursor-pointer"
                  >
                    {editingCredits ? 'Concluir Edição' : 'Editar Campos'}
                  </button>
                </div>

                <div className="py-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-4 py-1.5 border-b border-[#2C241B]">
                    <span className="text-[#A69578]">Game Title</span>
                    <span className="font-royal text-sm text-[#EFE3C8]">MOLIMO — A Luz Eterna</span>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-1.5 border-b border-[#2C241B]">
                    <span className="text-[#A69578]">Game Developer</span>
                    <span className="font-royal text-sm text-[#E6D3A3]">Luluca GameDev</span>
                  </div>

                  {(
                    [
                      { key: 'programming', label: 'Programming' },
                      { key: 'artDirection', label: 'Art Direction' },
                      { key: 'musicAndSound', label: 'Music & Sound' },
                      { key: 'specialThanks', label: 'Special Thanks' },
                    ] as const
                  ).map((field) => (
                    <div key={field.key} className="flex items-center justify-between gap-4 py-1.5 border-b border-[#2C241B]">
                      <span className="text-[#A69578] shrink-0">{field.label}</span>
                      {editingCredits ? (
                        <input
                          type="text"
                          value={credits[field.key]}
                          onChange={(e) => setCredits((c) => ({ ...c, [field.key]: e.target.value }))}
                          aria-label={field.label}
                          className="w-56 bg-[#13100D] text-[#EFE3C8] px-2.5 py-1 text-right font-sans text-xs border border-[#C8A25A] focus:outline-none"
                        />
                      ) : (
                        <span className="text-[#D8C7A4]">{credits[field.key]}</span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-end pt-2">
                  <PixelButton
                    size="sm"
                    variant="secondary"
                    soundRole="exit"
                    onClick={() => {
                      setEditingCredits(false);
                      fadeToSubView('main', 'Regresso ao Main Menu.');
                    }}
                  >
                    BACK
                  </PixelButton>
                </div>
              </PixelPanel>
            )}

          </div>

          <div className="absolute bottom-2.5 right-4 z-10 font-royal text-[9px] text-[#A69578]/45 tracking-[0.16em] pointer-events-none select-none">
            Luluca GameDev 2027
          </div>

          {/* Overwrite Occupied Save Slot Confirmation Modal */}
          {overwriteSlotTarget && (
            <div
              className="absolute inset-0 z-30 bg-[#080605]/82 backdrop-blur-[2px] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby="overwrite-dialog-title"
            >
              <PixelPanel
                variant="ancestral"
                tabTitle="JANELA DE CONFIRMAÇÃO"
                veins={showVeins}
                veinsOpacity={0.06}
                veinsOffset={[18, 12]}
                className="w-full max-w-sm p-6 bg-[#0E0B09]/95 text-center space-y-4"
              >
                <div id="overwrite-dialog-title" className="font-royal text-base text-[#E6D3A3] tracking-wide">
                  SOBRESCREVER SLOT 0{overwriteSlotTarget.slotId}?
                </div>
                <p className="text-xs text-[#D8C7A4] leading-relaxed">
                  A gravação atual de <strong className="text-[#EFE3C8]">{overwriteSlotTarget.playerName}</strong> ({overwriteSlotTarget.progressPercent}%) será substituída por uma nova partida.
                </p>
                <div className="flex items-center justify-center gap-3 pt-1">
                  <PixelButton
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      const targetId = overwriteSlotTarget.slotId;
                      setOverwriteSlotTarget(null);
                      onOverwriteSlotForNewGame(targetId);
                    }}
                  >
                    OVERWRITE
                  </PixelButton>
                  <PixelButton size="sm" variant="secondary" soundRole="exit" onClick={() => setOverwriteSlotTarget(null)}>
                    CANCEL
                  </PixelButton>
                </div>
              </PixelPanel>
            </div>
          )}

          {/* Quit Confirmation Modal (Strictly matched to JANELA DE CONFIRMAÇÃO on Reference Board) */}
          {quitModalOpen && (
            <div
              className="absolute inset-0 z-30 bg-[#080605]/80 backdrop-blur-[2px] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby="quit-dialog-title"
            >
              <PixelPanel
                variant="ancestral"
                tabTitle="JANELA DE CONFIRMAÇÃO"
                veins={showVeins}
                veinsOpacity={0.055}
                veinsOffset={[12, 12]}
                className="w-full max-w-sm p-6 bg-[#0E0B09]/94 text-center space-y-5"
              >
                <div id="quit-dialog-title" className="font-sans text-base text-[#EFE3C8]">
                  Deseja sair do jogo?
                </div>
                <div className="flex items-center justify-center gap-4">
                  <PixelButton
                    size="md"
                    variant="primary"
                    soundRole="exit"
                    onClick={() => {
                      setQuitModalOpen(false);
                      setInteractionNote('Confirmação Sim executada (em Unity chama Application.Quit()).');
                    }}
                  >
                    Sim
                  </PixelButton>
                  <PixelButton
                    size="md"
                    variant="secondary"
                    soundRole="exit"
                    onClick={() => {
                      setQuitModalOpen(false);
                      setInteractionNote('Saída cancelada (Não). Regresso ao Main Menu.');
                    }}
                  >
                    Não
                  </PixelButton>
                </div>
              </PixelPanel>
            </div>
          )}

          {/* Preserved Subtle Silent UI Fade Layer (UITransitionController — ZERO Audio) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-40 bg-[#090706] transition-opacity duration-150 ${
              uiFadeAlpha ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
      </PixelPanel>

      {/* Deliverables Breakdown */}
      <PixelPanel variant="ancestral" veins={showVeins} veinsOpacity={0.055} veinsOffset={[16, 30]} className="p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
          <div>
            <h4 className="font-royal text-lg text-[#EFE3C8]">Especificações Arquitetónicas &amp; Estados (Text-Only)</h4>
            <p className="text-xs text-[#A69578]">
              Botões estritamente tipográficos em 5 estados (Normal, Hover, Focus, Pressed, Disabled), 4 Save Slots e Fade UI silencioso.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'estados', label: 'Estados de Botão' },
                { id: 'responsividade', label: '16:9 & 21:9' },
                { id: 'recursos', label: 'Recursos PNG' },
                { id: 'unity', label: 'Integração Unity 6.5' },
              ] as { id: DeliverableTab; label: string }[]
            ).map((t) => (
              <ArchitecturalTabButton
                key={t.id}
                active={deliverableTab === t.id}
                onClick={() => setDeliverableTab(t.id)}
              >
                {t.label}
              </ArchitecturalTabButton>
            ))}
          </div>
        </div>

        <PixelDivider className="mb-5" />

        {deliverableTab === 'estados' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="p-3 border-b border-[#5B4732]/45 space-y-3 flex flex-col items-center">
              <div className="font-royal text-xs text-[#E6D3A3]">Normal</div>
              <PixelButton variant="secondary" forceState="normal" className="w-full">
                NEW GAME
              </PixelButton>
              <span className="text-[11px] text-[#A69578] text-center">
                Texto marfim sobre fundo escuro sem moldura pesada.
              </span>
            </div>

            <div className="p-3 border-b border-[#5B4732]/45 space-y-3 flex flex-col items-center">
              <div className="font-royal text-xs text-[#E6D3A3]">Hover / Selecionado</div>
              <PixelButton variant="secondary" forceState="hover" sigil="chevron" className="w-full">
                SETTINGS
              </PixelButton>
              <span className="text-[11px] text-[#A69578] text-center">
                Destaque sutil da silhueta chanfrada sem glow.
              </span>
            </div>

            <div className="p-3 border-b border-[#5B4732]/45 space-y-3 flex flex-col items-center">
              <div className="font-royal text-xs text-[#E6D3A3]">Primário (Foco)</div>
              <PixelButton variant="primary" forceState="focus" sigil="diamond" className="w-full">
                CONFIRM
              </PixelButton>
              <span className="text-[11px] text-[#A69578] text-center">
                Silhueta preenchida em ouro champanhe e tinta escura.
              </span>
            </div>

            <div className="p-3 border-b border-[#5B4732]/45 space-y-3 flex flex-col items-center">
              <div className="font-royal text-xs text-[#E6D3A3]">Pressed</div>
              <PixelButton variant="primary" forceState="pressed" className="w-full">
                CREDITS
              </PixelButton>
              <span className="text-[11px] text-[#A69578] text-center">
                Resposta visual curta de 1px ao premir.
              </span>
            </div>

            <div className="p-3 border-b border-[#5B4732]/45 space-y-3 flex flex-col items-center">
              <div className="font-royal text-xs text-[#E6D3A3]">Disabled</div>
              <PixelButton variant="secondary" forceState="disabled" className="w-full">
                CONTINUE
              </PixelButton>
              <span className="text-[11px] text-[#A69578] text-center">
                Contraste reduzido para ações indisponíveis.
              </span>
            </div>
          </div>
        )}

        {deliverableTab === 'responsividade' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[
              {
                title: '1920 × 1080 (16:9 Padrão)',
                aspectClass: 'aspect-[16/9]',
                note: 'Coluna arquitetónica à esquerda com texto puro, libertando o horizonte solar das ruínas.',
              },
              {
                title: '2560 × 1080 & 3440 × 1440 (21:9 Ultrawide)',
                aspectClass: 'aspect-[21/9]',
                note: 'O fundo atmosférico expande sem distorcer as molduras chanfradas de Save Slots ou Settings.',
              },
            ].map((item) => (
              <div key={item.title} className="bg-[#0D0A08] p-4 border border-[#5B4732]/70 space-y-3">
                <div className="font-royal text-sm text-[#E6D3A3]">{item.title}</div>
                <div className={`relative w-full ${item.aspectClass} bg-[#0C0A08] overflow-hidden border border-[#7A5E3B]`}>
                  <DesolateBackdrop tone="menu" align="right" showDust={false} />
                  {showVeins && <VeinsOverlay opacity={0.05} offsetX={8} offsetY={8} className="z-[1]" />}
                  <div className="relative z-10 h-full m-2 border border-dashed border-[#E6D3A3]/30 flex flex-col items-start justify-center pl-4 gap-1">
                    <div className="font-royal text-xs text-[#EFE3C8] tracking-[0.22em]">MOLIMO</div>
                    <div className="font-royal text-[8px] text-[#E6D3A3] tracking-[0.26em]">A LUZ ETERNA</div>
                  </div>
                </div>
                <p className="text-xs text-[#A69578]">{item.note}</p>
              </div>
            ))}
          </div>
        )}

        {deliverableTab === 'recursos' && (
          <div className="bg-[#0D0A08] p-4 border border-[#5B4732]/70 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#5B4732] text-[#E6D3A3] font-royal">
                  <th className="py-2 pr-4">Sprite PNG</th>
                  <th className="py-2 pr-4">Dimensões</th>
                  <th className="py-2 pr-4">9-Slice</th>
                  <th className="py-2">Utilização uGUI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#282119] text-[#D8C7A4]">
                {MENU_ASSETS.map((row) => (
                  <tr key={row.name}>
                    <td className="py-2 pr-4 font-mono text-[#EFE3C8]">{row.name}</td>
                    <td className="py-2 pr-4 font-mono tabular-nums">{row.dims}</td>
                    <td className="py-2 pr-4 font-mono tabular-nums text-[#C8A25A]">{row.slice}</td>
                    <td className="py-2">{row.usage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {deliverableTab === 'unity' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs text-[#D8C7A4]">
            <div className="lg:col-span-7 bg-[#0D0A08] p-4 border border-[#5B4732]/70 space-y-2.5">
              <div className="font-royal text-sm text-[#E6D3A3]">Controladores Unity 6.5</div>
              <pre className="font-mono text-[11px] text-[#EFE3C8] bg-[#120E0B] p-3 overflow-x-auto leading-relaxed">
{`Assets/MOLIMO/UI/Scripts/
├── SaveSystem/
│   ├── SaveSlotData.cs · SaveSystemManager.cs
│   ├── SaveSlotController.cs · SaveSlotSelectionController.cs
├── Settings/
│   ├── SettingsManager.cs · SettingsNavigationController.cs
│   ├── AudioSettingsController.cs · DisplaySettingsController.cs
├── Transitions/
│   ├── UITransitionController.cs      (Fade UI silencioso)
│   └── LevelTransitionController.cs   (The Veins · Níveis)
└── Navigation/
    └── MolimoMainMenuController.cs · MolimoSettingsPanel.cs`}
              </pre>
            </div>
            <div className="lg:col-span-5 bg-[#0D0A08] p-4 border border-[#5B4732]/70 space-y-2.5 leading-relaxed">
              <div className="font-royal text-sm text-[#E6D3A3]">Separação Estrita de Transições</div>
              <ul className="list-disc pl-4 space-y-1.5">
                <li><strong>UI Fade:</strong> apenas entre painéis/ecrãs de UI (`UITransitionController`), rápido e sem áudio.</li>
                <li><strong>The Veins:</strong> reservado exclusivamente ao carregamento/troca de níveis (`LevelTransitionController`), também silencioso.</li>
                <li><strong>Language:</strong> visível no Settings mas explicitamente bloqueado como <em>Temporarily Unavailable</em>.</li>
              </ul>
            </div>
          </div>
        )}
      </PixelPanel>
    </div>
  );
};
