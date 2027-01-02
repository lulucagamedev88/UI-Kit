import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Code2,
  Download,
  FolderTree,
  Home,
  LayoutDashboard,
  Map as MapIcon,
  Film,
  Package,
  Palette,
  PanelLeft,
  Shirt,
  Store,
  UserPlus,
  X,
} from 'lucide-react';
import { downloadUnityPackage, downloadUnityZip } from './utils/downloadPackage';
import {
  configureUiAudio,
  playUiSound,
  startCutsceneDrone,
  stopCutsceneDrone,
  updateCutsceneDroneVolume,
} from './audio/uiAudio';
import {
  DEFAULT_SAVE_SLOTS,
  DEFAULT_SETTINGS,
  GAME_VIEW_PRESETS,
  INITIAL_BAG_ITEMS,
  SHOP_STOCK,
  type BagItemDef,
  type GameViewPresetId,
  type MolimoItem,
  type MolimoSettings,
  type SaveSlotData,
  type SectionView,
} from './data/molimoData';
import {
  collectFocusables,
  findNextSpatialFocusId,
  getActiveFocusScope,
  useXboxGamepadPolling,
  type NavDirection,
  type XboxButton,
} from './input/gamepadController';
import {
  MolimoButton,
  MolimoPanel,
} from './components/MolimoPrimitives';
import { CutsceneView, MainMenuView, RegistrationView, SharedSettingsPanel } from './views/MenuAndFlowViews';
import { HudView, WorldMapView } from './views/GameplayViews';
import { EquipmentView, InventoryView, PaletteView, ShopView, UnityHubView } from './views/RpgAndUnityViews';
import { LanguageProvider, useI18n } from './i18n/translations';

const STORAGE_SLOTS = 'molimo_web_save_slots_v2';
const STORAGE_SETTINGS = 'molimo_web_settings_v2';

const HIERARCHY_SCENES: Array<{ view: SectionView; icon: React.ReactNode; key: string }> = [
  { view: 'MAIN_MENU', icon: <Home size={13} />, key: '1' },
  { view: 'REGISTRATION', icon: <UserPlus size={13} />, key: '2' },
  { view: 'CUTSCENE', icon: <Film size={13} />, key: '3' },
  { view: 'HUD', icon: <LayoutDashboard size={13} />, key: '4' },
];

const HIERARCHY_SYSTEMS: Array<{ view: SectionView; icon: React.ReactNode; key: string }> = [
  { view: 'WORLD_MAP', icon: <MapIcon size={13} />, key: '5' },
  { view: 'INVENTORY', icon: <Package size={13} />, key: '8' },
  { view: 'EQUIPMENT', icon: <Shirt size={13} />, key: '9' },
  { view: 'SHOP', icon: <Store size={13} />, key: 'L' },
];

const HIERARCHY_UNITY: Array<{ view: SectionView; icon: React.ReactNode; key: string }> = [
  { view: 'SYSTEM', icon: <Palette size={13} />, key: 'P' },
  { view: 'UNITY', icon: <Code2 size={13} />, key: 'U' },
  { view: 'ALL', icon: <FolderTree size={13} />, key: '0' },
];

export default function App() {
  const [settings, setSettings] = useState<MolimoSettings>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SETTINGS);
      if (!raw) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(raw) as Partial<MolimoSettings>;
      return {
        control: { ...DEFAULT_SETTINGS.control, ...(parsed.control ?? {}) },
        audio: { ...DEFAULT_SETTINGS.audio, ...(parsed.audio ?? {}) },
        language: { ...DEFAULT_SETTINGS.language, ...(parsed.language ?? {}) },
        display: { ...DEFAULT_SETTINGS.display, ...(parsed.display ?? {}) },
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
    configureUiAudio(settings.audio.masterVolume / 100, settings.audio.uiVolume / 100, settings.audio.muted);
  }, [settings]);

  return (
    <LanguageProvider code={settings.language.code}>
      <AppShell settings={settings} setSettings={setSettings} />
    </LanguageProvider>
  );
}

function AppShell({
  settings,
  setSettings,
}: {
  settings: MolimoSettings;
  setSettings: React.Dispatch<React.SetStateAction<MolimoSettings>>;
}) {
  const { t } = useI18n();
  const [activeView, setActiveView] = useState<SectionView>('MAIN_MENU');
  const [leftOpen, setLeftOpen] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [showVeins, setShowVeins] = useState(false);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [pauseSub, setPauseSub] = useState<'MENU' | 'EQUIPMENT' | 'SETTINGS' | 'RESTART_CONFIRM' | 'QUIT_CONFIRM'>('MENU');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [openSettingsSignal] = useState(0);
  const [gpFocusId, setGpFocusId] = useState<string | null>(null);
  const returnFromMapViewRef = useRef<SectionView>('HUD');
  const returnFromInventoryViewRef = useRef<SectionView>('HUD');
  const [downloadState, setDownloadState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const downloadResetRef = useRef<number | null>(null);
  const [activeSlotId, setActiveSlotId] = useState(1);
  const [playerHp, setPlayerHp] = useState(78);
  const [hudStamina, setHudStamina] = useState(62);
  const [hudXp, setHudXp] = useState(65);
  const [hudAutoRecover] = useState(true);
  const [cutscenePlaying, setCutscenePlaying] = useState(false);
  const [cutsceneElapsed, setCutsceneElapsed] = useState(1.8);
  const [cutsceneSubtitles] = useState(false);
  const [cutsceneAudioOn] = useState(true);
  const [cutsceneVolume] = useState(65);
  const [cutsceneMediaVideo] = useState(false);
  const [cutsceneSafeMargins] = useState(false);
  const [bagItems, setBagItems] = useState<BagItemDef[]>(INITIAL_BAG_ITEMS);
  const [aurumBalance, setAurumBalance] = useState(1450);
  const [shopStock, setShopStock] = useState<MolimoItem[]>(SHOP_STOCK);

  const [gameViewPresetId, setGameViewPresetId] = useState<GameViewPresetId>('FHD_1920_1080');
  const gameViewHostRef = useRef<HTMLDivElement | null>(null);
  const [hostSize, setHostSize] = useState({ width: 1024, height: 600 });

  const [saveSlots, setSaveSlots] = useState<SaveSlotData[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SLOTS);
      return raw ? JSON.parse(raw) : DEFAULT_SAVE_SLOTS;
    } catch {
      return DEFAULT_SAVE_SLOTS;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_SLOTS, JSON.stringify(saveSlots));
  }, [saveSlots]);

  useEffect(() => {
    return () => {
      if (downloadResetRef.current !== null) {
        window.clearTimeout(downloadResetRef.current);
      }
    };
  }, []);

  const isGameplayPaused = pauseOpen || activeView === 'WORLD_MAP' || activeView === 'INVENTORY';

  useEffect(() => {
    if (isGameplayPaused || !hudAutoRecover || hudStamina >= 100) return;
    const t = setTimeout(() => setHudStamina((s) => Math.min(100, s + 2)), 650);
    return () => clearTimeout(t);
  }, [hudAutoRecover, hudStamina, isGameplayPaused]);

  useEffect(() => {
    if (isGameplayPaused || !hudAutoRecover || hudXp >= 100) return;
    const t = setTimeout(() => setHudXp((x) => Math.min(100, x + 2)), 650);
    return () => clearTimeout(t);
  }, [hudAutoRecover, hudXp, isGameplayPaused]);

  useEffect(() => {
    if (activeView !== 'CUTSCENE' && activeView !== 'ALL' && cutscenePlaying) {
      setCutscenePlaying(false);
      stopCutsceneDrone();
    }
  }, [activeView, cutscenePlaying]);

  useEffect(() => {
    if (!cutscenePlaying) {
      stopCutsceneDrone();
      return;
    }
    if (cutsceneAudioOn) startCutsceneDrone(cutsceneVolume);
    const id = setInterval(() => {
      setCutsceneElapsed((prev) => {
        if (prev + 0.1 >= 12) {
          setCutscenePlaying(false);
          stopCutsceneDrone();
          setActiveView('HUD');
          return 0;
        }
        return prev + 0.1;
      });
    }, 100);
    return () => {
      clearInterval(id);
      stopCutsceneDrone();
    };
  }, [cutscenePlaying, cutsceneAudioOn]);

  useEffect(() => {
    if (cutscenePlaying) updateCutsceneDroneVolume(cutsceneAudioOn ? cutsceneVolume : 0);
  }, [cutsceneVolume, cutsceneAudioOn, cutscenePlaying]);

  useEffect(() => {
    const el = gameViewHostRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setHostSize({ width: rect.width, height: rect.height });
      }
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [gameViewPresetId]);

  const activeGameViewPreset = GAME_VIEW_PRESETS.find((p) => p.id === gameViewPresetId) ?? GAME_VIEW_PRESETS[3];

  const handleUpdateSettings = (next: MolimoSettings) => {
    setSettings(next);
    const matchingPreset = GAME_VIEW_PRESETS.find((p) => p.resolutionSetting === next.display.resolution);
    if (matchingPreset) {
      setGameViewPresetId(matchingPreset.id);
    }
  };

  const navigate = useCallback((v: SectionView) => {
    playUiSound('select');
    if (v === 'WORLD_MAP' && activeView !== 'WORLD_MAP') {
      returnFromMapViewRef.current = activeView;
    }
    setActiveView(v);
    setGpFocusId(null);
  }, [activeView]);

  const dispatchGamepadCmd = useCallback((type: string, extra?: Record<string, unknown>) => {
    const ev = new CustomEvent('molimo-gamepad-cmd', {
      detail: { type, ...(extra ?? {}) },
      cancelable: true,
    });
    return !window.dispatchEvent(ev);
  }, []);

  const resolveScope = useCallback(() => {
    const hasModal = Boolean(document.querySelector('[data-gp-scope="modal"]'));
    const mapOpen = activeView === 'WORLD_MAP';
    return getActiveFocusScope(hasModal, pauseOpen, mapOpen);
  }, [activeView, pauseOpen]);

  const handleNavigate = useCallback((dir: NavDirection) => {
    if ((dir === 'LEFT' || dir === 'RIGHT') && dispatchGamepadCmd(dir, { focusId: gpFocusId })) {
      return;
    }
    const scope = resolveScope();
    const nextId = findNextSpatialFocusId(gpFocusId, dir, scope);
    if (nextId) {
      playUiSound('select');
      setGpFocusId(nextId);
    }
  }, [dispatchGamepadCmd, gpFocusId, resolveScope]);

  const closeMapLayer = useCallback(() => {
    const fallback = returnFromMapViewRef.current === 'WORLD_MAP' ? 'HUD' : returnFromMapViewRef.current;
    playUiSound('exit');
    setActiveView(fallback);
    setGpFocusId(null);
  }, []);

  const closeInventoryLayer = useCallback(() => {
    const fallback = returnFromInventoryViewRef.current === 'INVENTORY' ? 'HUD' : returnFromInventoryViewRef.current;
    playUiSound('exit');
    setActiveView(fallback);
    setGpFocusId(null);
  }, []);

  const handleXboxButton = useCallback((btn: XboxButton): boolean => {
    if (btn === 'START') {
      if (pauseOpen) {
        playUiSound('exit');
        setPauseOpen(false);
        setGpFocusId(null);
        return true;
      }
      if (activeView !== 'HUD') {
        return false;
      }
      playUiSound('enter');
      setPauseOpen(true);
      setPauseSub('MENU');
      setGpFocusId(null);
      return true;
    }

    if (btn === 'DPAD_UP') {
      // Só pode ser usado na janela do HUD (ou para fechar o próprio Mapa)
      if (pauseOpen) {
        return false;
      }
      if (activeView === 'WORLD_MAP') {
        closeMapLayer();
        return true;
      }
      if (activeView !== 'HUD') {
        return false;
      }
      playUiSound('enter');
      returnFromMapViewRef.current = 'HUD';
      setActiveView('WORLD_MAP');
      setGpFocusId('map-node-central');
      return true;
    }

    if (btn === 'VIEW') {
      // Só pode ser usado na janela do HUD (ou para fechar o próprio Inventário)
      if (pauseOpen) {
        return false;
      }
      if (activeView === 'INVENTORY') {
        closeInventoryLayer();
        return true;
      }
      if (activeView !== 'HUD') {
        return false;
      }
      playUiSound('enter');
      returnFromInventoryViewRef.current = 'HUD';
      setActiveView('INVENTORY');
      setGpFocusId(null);
      return true;
    }

    if (btn === 'A') {
      const scope = resolveScope();
      const focusables = collectFocusables(scope);
      const target = (gpFocusId ? focusables.find((f) => f.id === gpFocusId) : null) ?? focusables[0];
      if (target) {
        const el = target.el;
        el.classList.add('gp-pressed');
        window.setTimeout(() => el.classList.remove('gp-pressed'), 120);
        el.click();
      }
      return true;
    }

    // UI/Cancel (<Gamepad>/buttonEast): fecha apenas a camada superior
    if (btn === 'B') {
      if (pauseOpen) {
        if (pauseSub === 'EQUIPMENT') {
          const handledByEquip = dispatchGamepadCmd('B');
          if (handledByEquip) return true;
          playUiSound('exit');
          setPauseSub('MENU');
          setGpFocusId('pause-equipment');
          return true;
        }
        playUiSound('exit');
        if (pauseSub !== 'MENU') {
          setPauseSub('MENU');
        } else {
          setPauseOpen(false);
        }
        setGpFocusId(null);
        return true;
      }
      if (leftOpen) {
        playUiSound('exit');
        setLeftOpen(false);
        return true;
      }
      const handledByView = dispatchGamepadCmd('B');
      if (handledByView) return true;

      if (activeView === 'WORLD_MAP') {
        closeMapLayer();
        return true;
      }
      if (activeView === 'INVENTORY') {
        closeInventoryLayer();
        return true;
      }
      if (activeView !== 'MAIN_MENU') {
        playUiSound('exit');
        navigate('MAIN_MENU');
      }
      return true;
    }

    if (pauseOpen && pauseSub === 'EQUIPMENT' && (btn === 'X' || btn === 'Y' || btn === 'LB' || btn === 'RB')) {
      dispatchGamepadCmd(btn);
      return true;
    }

    if (pauseOpen) return false;

    if (btn === 'X' || btn === 'Y' || btn === 'LB' || btn === 'RB') {
      dispatchGamepadCmd(btn);
      return true;
    }
    return false;
  }, [activeView, closeInventoryLayer, closeMapLayer, dispatchGamepadCmd, gpFocusId, leftOpen, navigate, pauseOpen, pauseSub, resolveScope]);

  const { lastInputDevice, setLastInputDevice } = useXboxGamepadPolling({
    deadzone: settings.control.deadzone,
    onNavigate: handleNavigate,
    onButton: handleXboxButton,
    onRightStick: (rx, ry, zoomDelta) => {
      if (pauseOpen) return;
      window.dispatchEvent(
        new CustomEvent('molimo-gamepad-cmd', {
          detail: { type: 'RIGHT_STICK', rx, ry, zoomDelta },
        }),
      );
    },
  });

  useEffect(() => {
    document.querySelectorAll('.gp-focused').forEach((el) => el.classList.remove('gp-focused'));
    if (lastInputDevice !== 'gamepad') return;

    const scope = resolveScope();
    const focusables = collectFocusables(scope);
    if (focusables.length === 0) return;

    const target = (gpFocusId ? focusables.find((f) => f.id === gpFocusId) : null) ?? (scope !== 'main' ? focusables[0] : null);
    if (target) {
      target.el.classList.add('gp-focused');
      target.el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (target.id !== gpFocusId) {
        setGpFocusId(target.id);
      }
    }
  }, [activeView, gpFocusId, lastInputDevice, pauseOpen, resolveScope]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'F9') {
        e.preventDefault();
        handleXboxButton('START');
        return;
      }
      if (e.key === 'F8') {
        e.preventDefault();
        handleXboxButton('VIEW');
        return;
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        if (tag === 'SELECT') return;
        e.preventDefault();
        setLastInputDevice('gamepad');
        const dir: NavDirection =
          e.key === 'ArrowUp' ? 'UP' : e.key === 'ArrowDown' ? 'DOWN' : e.key === 'ArrowLeft' ? 'LEFT' : 'RIGHT';
        handleNavigate(dir);
        return;
      }
      if (e.key === 'Enter' && lastInputDevice === 'gamepad' && tag !== 'BUTTON' && tag !== 'SELECT') {
        e.preventDefault();
        handleXboxButton('A');
        return;
      }
      if (e.key === '[') {
        e.preventDefault();
        handleXboxButton('LB');
        return;
      }
      if (e.key === ']') {
        e.preventDefault();
        handleXboxButton('RB');
        return;
      }

      const k = e.key.toUpperCase();
      if (k === 'M') { e.preventDefault(); handleXboxButton('DPAD_UP'); }
      else if (k === 'G') { playUiSound('select'); setShowGrid((v) => !v); }
      else if (k === 'V') { playUiSound('select'); setShowVeins((v) => !v); }
      else if (k === 'H') { playUiSound('select'); setLeftOpen((v) => !v); }
      else if (k === 'ESCAPE') {
        handleXboxButton('B');
      } else if (k === '0') navigate('ALL');
      else if (k === '1') navigate('MAIN_MENU');
      else if (k === '2') navigate('REGISTRATION');
      else if (k === '3') navigate('CUTSCENE');
      else if (k === '4') navigate('HUD');
      else if (k === '5') navigate('WORLD_MAP');
      else if (k === '8') navigate('INVENTORY');
      else if (k === '9') navigate('EQUIPMENT');
      else if (k === 'L') navigate('SHOP');
      else if (k === 'P') navigate('SYSTEM');
      else if (k === 'U') navigate('UNITY');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleNavigate, handleXboxButton, lastInputDevice, navigate, setLastInputDevice]);

  const activeSlot = saveSlots.find((s) => s.slotId === activeSlotId) ?? saveSlots[0];
  const sessionPlayerName = activeSlot.isOccupied ? activeSlot.playerName : '';
  const hasAnySave = saveSlots.some((s) => s.isOccupied);
  const showAll = activeView === 'ALL';

  const handleDownloadPackage = () => {
    if (downloadState === 'loading') return;
    playUiSound('enter');
    setDownloadState('loading');
    if (downloadResetRef.current !== null) {
      window.clearTimeout(downloadResetRef.current);
    }
    downloadUnityPackage()
      .then(() => setDownloadState('done'))
      .catch(() => setDownloadState('error'))
      .finally(() => {
        downloadResetRef.current = window.setTimeout(() => {
          setDownloadState('idle');
          downloadResetRef.current = null;
        }, 2500);
      });
  };

  const downloadLabel =
    downloadState === 'loading'
      ? 'A TRANSFERIR...'
      : downloadState === 'done'
        ? 'TRANSFERIDO'
        : downloadState === 'error'
          ? 'ERRO AO TRANSFERIR'
          : 'DOWNLOAD UNITY PACKAGE';

  const handleDownloadZip = () => {
    playUiSound('enter');
    downloadUnityZip().catch(() => {});
  };

  const saveIntoSlot = (name: string, slotId: number) => {
    setSaveSlots((prev) => prev.map((s) => (s.slotId === slotId ? {
      ...s,
      isOccupied: true,
      playerName: name,
      lastSavedIso: new Date().toISOString(),
      progressPercent: 1,
      aurumBalance: 250,
    } : s)));
    setActiveSlotId(slotId);
    setHasUnsavedChanges(false);
  };

  return (
    <div className="molimo-workbench">
      {showVeins && <div className="veins-layer" />}

      {/* MINIMAL PRESENTATION BAR */}
      <header className="presentation-bar">
        <button
          type="button"
          className={`hierarchy-toggle-btn ${leftOpen ? 'active' : ''}`}
          aria-expanded={leftOpen}
          title={`${t.sidebar.hierarchy} [H]`}
          onClick={() => { playUiSound('select'); setLeftOpen((v) => !v); }}
        >
          <PanelLeft size={13} />
          <span>Hierarchy</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MolimoButton
            compact
            variant="secondary"
            shape="chamfer"
            onClick={handleDownloadZip}
          >
            <Download size={12} style={{ marginRight: 6 }} />
            DOWNLOAD ZIP
          </MolimoButton>
          <MolimoButton
            compact
            variant="primary"
            shape="chamfer"
            onClick={handleDownloadPackage}
          >
            <Download size={12} style={{ marginRight: 6 }} />
            {downloadLabel}
          </MolimoButton>
        </div>
      </header>

      {/* FULL-VIEWPORT 16:9 GAME VIEW */}
      <div className="presentation-body">
        <main className="center-pane" data-gp-scope="main">
          {(() => {
            const stageContent = (
              <>
                {(showAll || activeView === 'MAIN_MENU') && (
                  <MainMenuView
                    showGrid={showGrid}
                    showVeins={showVeins}
                    saveSlots={saveSlots}
                    activeSlotId={activeSlotId}
                    settings={settings}
                    onUpdateSettings={handleUpdateSettings}
                    onSelectEmptySlot={(id) => { setActiveSlotId(id); setActiveView('REGISTRATION'); }}
                    onContinueFromSlot={(id) => { setActiveSlotId(id); setActiveView('HUD'); }}
                    onClearAllSaves={() => { setSaveSlots(DEFAULT_SAVE_SLOTS); setActiveSlotId(1); }}
                    openSettingsSignal={openSettingsSignal}
                    aspectLabel={activeGameViewPreset.aspectLabel}
                    fill={!showAll}
                  />
                )}
                {(showAll || activeView === 'REGISTRATION') && (
                  <RegistrationView
                    showGrid={showGrid}
                    showVeins={showVeins}
                    activeSlotId={activeSlotId}
                    sessionPlayerName={sessionPlayerName}
                    hasActiveSave={hasAnySave}
                    onBack={() => setActiveView('MAIN_MENU')}
                    onConfirm={(name, slotId) => { saveIntoSlot(name, slotId); setActiveView('CUTSCENE'); }}
                    onContinueExisting={() => setActiveView('HUD')}
                    fill={!showAll}
                  />
                )}
                {(showAll || activeView === 'CUTSCENE') && (
                  <CutsceneView
                    showGrid={showGrid}
                    activeSlotId={activeSlotId}
                    playing={cutscenePlaying}
                    elapsed={cutsceneElapsed}
                    subtitles={cutsceneSubtitles}
                    mediaVideo={cutsceneMediaVideo}
                    safeMargins={cutsceneSafeMargins}
                    aspectLabel={activeGameViewPreset.label}
                    fill={!showAll}
                    onSkip={() => {
                      setCutscenePlaying(false);
                      stopCutsceneDrone();
                      setActiveView('HUD');
                    }}
                  />
                )}
                {(showAll || activeView === 'HUD') && (
                  <HudView
                    showGrid={showGrid}
                    showVeins={showVeins}
                    hp={playerHp}
                    stamina={hudStamina}
                    xp={hudXp}
                    aspectLabel={activeGameViewPreset.label}
                    fill={!showAll}
                  />
                )}
                {(showAll || activeView === 'WORLD_MAP') && <WorldMapView showGrid={showGrid} showVeins={showVeins} fill={!showAll} />}
                {(showAll || activeView === 'INVENTORY') && <InventoryView showGrid={showGrid} showVeins={showVeins} />}
                {(showAll || activeView === 'EQUIPMENT') && (
                  <EquipmentView
                    showGrid={showGrid}
                    showVeins={showVeins}
                    playerHp={playerHp}
                    onChangeHp={setPlayerHp}
                    bagItems={bagItems}
                    onConsumeHealthKit={() => {
                      setBagItems((prev) =>
                        prev
                          .map((b) => (b.id === 'kit-base-saude' ? { ...b, quantity: b.quantity - 1 } : b))
                          .filter((b) => b.quantity > 0),
                      );
                      setHasUnsavedChanges(true);
                    }}
                    active={!(pauseOpen && pauseSub === 'EQUIPMENT')}
                  />
                )}
                {(showAll || activeView === 'SHOP') && (
                  <ShopView
                    showGrid={showGrid}
                    showVeins={showVeins}
                    balance={aurumBalance}
                    stock={shopStock}
                    onBuyItem={(item, unitPrice) => {
                      setAurumBalance((b) => b - unitPrice);
                      setShopStock((prev) =>
                        prev.map((i) => (i.id === item.id ? { ...i, stock: Math.max(0, (i.stock ?? 1) - 1) } : i)),
                      );
                      setBagItems((prev) => {
                        const existing = prev.find((b) => b.id === item.id);
                        if (existing) {
                          return prev.map((b) => (b.id === item.id ? { ...b, quantity: b.quantity + 1 } : b));
                        }
                        return [
                          ...prev,
                          {
                            id: item.id,
                            name: item.name,
                            kind: 'loot',
                            sprite: item.sprite,
                            quantity: 1,
                            category: item.category,
                            rarity: item.rarity,
                            description: item.description,
                            stats: item.stats,
                            sourceItem: item,
                          },
                        ];
                      });
                      setHasUnsavedChanges(true);
                    }}
                    onSellItem={(_item, unitPrice) => {
                      setAurumBalance((b) => b + unitPrice);
                      setHasUnsavedChanges(true);
                    }}
                  />
                )}
                {(showAll || activeView === 'SYSTEM') && <PaletteView showVeins={showVeins} />}
                {(showAll || activeView === 'UNITY') && <UnityHubView showVeins={showVeins} />}
              </>
            );

            if (activeGameViewPreset.kind === 'free' || showAll) {
              return (
                <div ref={gameViewHostRef} className="gameview-host presentation-host free-mode desktop-scroll">
                  <div className="center-stage">{stageContent}</div>
                </div>
              );
            }

            const availW = Math.max(320, hostSize.width - 16);
            const availH = Math.max(200, hostSize.height - 16);
            const targetAspect = activeGameViewPreset.width / activeGameViewPreset.height;

            const logicalH = activeGameViewPreset.id === 'ASPECT_16_10' ? 640 : 576;
            const logicalW = Math.round(logicalH * targetAspect);

            let boxW = availW;
            let boxH = boxW / targetAspect;
            if (boxH > availH) {
              boxH = availH;
              boxW = boxH * targetAspect;
            }
            boxW = Math.floor(boxW);
            boxH = Math.floor(boxH);

            const displayScale = boxW / logicalW;

            const safePadX =
              activeGameViewPreset.safeAreaKind === 'ultrawide_21_9'
                ? Math.max(24, Math.round((logicalW - 1024) / 2) + 18)
                : 20;
            const safePadY = activeGameViewPreset.safeAreaKind === 'aspect_16_10' ? 20 : 14;

            return (
              <div ref={gameViewHostRef} className="gameview-host presentation-host">
                <div
                  className="gameview-frame presentation-frame"
                  style={{ width: boxW, height: boxH }}
                >
                  {activeGameViewPreset.safeAreaKind !== 'standard' && (
                    <div
                      className="gameview-safe-guide"
                      style={{
                        borderWidth: `${Math.round(safePadY * displayScale)}px ${Math.round(safePadX * displayScale)}px`,
                      }}
                    />
                  )}
                  <div
                    className="center-stage desktop-scroll gameview-scaled-stage"
                    style={{
                      width: logicalW,
                      height: logicalH,
                      padding: `${safePadY}px ${safePadX}px`,
                      transform: `scale(${displayScale})`,
                    }}
                  >
                    {stageContent}
                  </div>
                </div>
              </div>
            );
          })()}
        </main>

        {/* HIERARCHY OVERLAY DRAWER (HIDDEN BY DEFAULT) */}
        {leftOpen && (
          <div className="hierarchy-backdrop" onClick={() => setLeftOpen(false)}>
            <aside className="hierarchy-drawer" onClick={(e) => e.stopPropagation()}>
              <div className="dock-header">
                <span>{t.sidebar.hierarchy}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="shortcut-hint">[H]</span>
                  <button
                    type="button"
                    className="hierarchy-close-btn"
                    aria-label="Close Hierarchy"
                    onClick={() => { playUiSound('exit'); setLeftOpen(false); }}
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>
              <div className="desktop-scroll" style={{ flex: 1, padding: '4px 0 12px' }}>
                <div className="tree-group-header">▾ {t.hierarchyGroups.scenes}</div>
                {HIERARCHY_SCENES.map((entry) => (
                  <button key={entry.view} type="button" className={`tree-row ${activeView === entry.view ? 'selected' : ''}`} onClick={() => { navigate(entry.view); setLeftOpen(false); }}>
                    <span className="tree-row-left">{entry.icon} {t.sections[entry.view]}</span>
                    <span className="kbd-badge">{entry.key}</span>
                  </button>
                ))}

                <div className="tree-group-header">▾ {t.hierarchyGroups.systems}</div>
                {HIERARCHY_SYSTEMS.map((entry) => (
                  <button key={entry.view} type="button" className={`tree-row ${activeView === entry.view ? 'selected' : ''}`} onClick={() => { navigate(entry.view); setLeftOpen(false); }}>
                    <span className="tree-row-left">{entry.icon} {t.sections[entry.view]}</span>
                    <span className="kbd-badge">{entry.key}</span>
                  </button>
                ))}

                <div className="tree-group-header">▾ {t.hierarchyGroups.unity}</div>
                {HIERARCHY_UNITY.map((entry) => (
                  <button key={entry.view} type="button" className={`tree-row ${activeView === entry.view ? 'selected' : ''}`} onClick={() => { navigate(entry.view); setLeftOpen(false); }}>
                    <span className="tree-row-left">{entry.icon} {t.sections[entry.view]}</span>
                    <span className="kbd-badge">{entry.key}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="session-card" onClick={() => { navigate('MAIN_MENU'); setLeftOpen(false); }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8 }}>
                  <span style={{ fontFamily: 'var(--font-display)', letterSpacing: '1.2px', color: 'var(--gold)' }}>{t.sidebar.activeSave}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--champagne)' }}>{t.sidebar.slotPrefix} 0{activeSlotId}</span>
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 12, fontWeight: 600, color: activeSlot.isOccupied ? 'var(--ivory)' : 'var(--sand-muted)' }}>
                  {activeSlot.isOccupied ? activeSlot.playerName : t.sidebar.emptySlot}
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--sand)' }}>
                  {activeSlot.isOccupied ? `${activeSlot.progressPercent}% · ${activeSlot.aurumBalance} Aurum` : t.sidebar.clickToRegister}
                </div>
              </button>
            </aside>
          </div>
        )}
      </div>

      {/* PAUSE MENU OVERLAY (4 OPÇÕES OBRIGATÓRIAS + DEFINIÇÕES PARTILHADAS + MODAIS) */}
      {pauseOpen && (
        <div
          className="hld-pause-overlay"
          data-gp-scope="pause"
          onClick={() => {
            playUiSound('exit');
            if (pauseSub === 'MENU') {
              setPauseOpen(false);
            } else {
              setPauseSub('MENU');
            }
            setGpFocusId(null);
          }}
        >
          {pauseSub === 'MENU' && (
            <div className="hld-pause-menu" onClick={(e) => e.stopPropagation()}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, letterSpacing: '4px', color: 'var(--ivory)' }}>
                  {t.pause.title}
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, color: 'var(--sand)', marginTop: 2 }}>
                  {t.pause.subtitle}
                </div>
              </div>

              <div className="hld-pause-list">
                <button
                  type="button"
                  data-gp-id="pause-resume"
                  className="menu-list-btn"
                  style={{ textAlign: 'center', justifyContent: 'center' }}
                  onClick={() => {
                    playUiSound('enter');
                    setPauseOpen(false);
                    setGpFocusId(null);
                  }}
                >
                  {t.pause.resume}
                </button>
                <button
                  type="button"
                  data-gp-id="pause-equipment"
                  className="menu-list-btn"
                  style={{ textAlign: 'center', justifyContent: 'center' }}
                  onClick={() => {
                    playUiSound('enter');
                    setPauseSub('EQUIPMENT');
                    setGpFocusId(null);
                  }}
                >
                  {t.pause.equipment}
                </button>
                <button
                  type="button"
                  data-gp-id="pause-restart"
                  className="menu-list-btn"
                  style={{ textAlign: 'center', justifyContent: 'center' }}
                  onClick={() => {
                    playUiSound('enter');
                    setPauseSub('RESTART_CONFIRM');
                    setGpFocusId(null);
                  }}
                >
                  {t.pause.restart}
                </button>
                <button
                  type="button"
                  data-gp-id="pause-settings"
                  className="menu-list-btn"
                  style={{ textAlign: 'center', justifyContent: 'center' }}
                  onClick={() => {
                    playUiSound('enter');
                    setPauseSub('SETTINGS');
                    setGpFocusId(null);
                  }}
                >
                  {t.pause.settings}
                </button>
                <button
                  type="button"
                  data-gp-id="pause-mainmenu"
                  className="menu-list-btn danger"
                  style={{ textAlign: 'center', justifyContent: 'center' }}
                  onClick={() => {
                    playUiSound('exit');
                    setPauseSub('QUIT_CONFIRM');
                    setGpFocusId(null);
                  }}
                >
                  {t.pause.mainMenu}
                </button>
              </div>
            </div>
          )}

          {pauseSub === 'EQUIPMENT' && (
            <div
              className="desktop-scroll"
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'relative',
                width: 'min(1080px, 94vw)',
                maxHeight: '88vh',
                padding: '14px 16px',
                background: 'var(--void-deep)',
                border: '1px solid rgba(200, 162, 90, 0.36)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <MolimoButton
                  gpId="pause-equip-back"
                  compact
                  variant="ghost"
                  onClick={() => {
                    playUiSound('exit');
                    setPauseSub('MENU');
                    setGpFocusId('pause-equipment');
                  }}
                >
                  {t.pause.backToPause}
                </MolimoButton>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--sand)' }}>
                  [LB / RB] Slot · [X] Quick-Swap · [Y] Sacola
                </span>
              </div>
              <EquipmentView
                showGrid={showGrid}
                showVeins={showVeins}
                playerHp={playerHp}
                onChangeHp={setPlayerHp}
                bagItems={bagItems}
                onConsumeHealthKit={() => {
                  setBagItems((prev) =>
                    prev
                      .map((b) => (b.id === 'kit-base-saude' ? { ...b, quantity: b.quantity - 1 } : b))
                      .filter((b) => b.quantity > 0),
                  );
                  setHasUnsavedChanges(true);
                }}
                active={pauseOpen && pauseSub === 'EQUIPMENT'}
              />
            </div>
          )}

          {pauseSub === 'SETTINGS' && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'relative',
                width: 'min(980px, 94vw)',
                height: 'min(580px, 86vh)',
                border: '1px solid rgba(200, 162, 90, 0.36)',
                overflow: 'hidden',
              }}
            >
              <SharedSettingsPanel
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                onBack={() => {
                  setPauseSub('MENU');
                  setGpFocusId('pause-settings');
                }}
                active={pauseOpen && pauseSub === 'SETTINGS'}
              />
            </div>
          )}

          {pauseSub === 'RESTART_CONFIRM' && (
            <div className="modal-card" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
              <MolimoPanel tabTitle={t.pause.restartTitle} tier="ancestral">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <p style={{ fontSize: 11.5, color: 'var(--parchment)', lineHeight: 1.55 }}>
                    {t.pause.restartBody}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <MolimoButton
                      gpId="pause-rst-cancel"
                      compact
                      onClick={() => {
                        playUiSound('exit');
                        setPauseSub('MENU');
                        setGpFocusId(null);
                      }}
                    >
                      {t.pause.cancel}
                    </MolimoButton>
                    <MolimoButton
                      gpId="pause-rst-confirm"
                      compact
                      onClick={() => {
                        playUiSound('enter');
                        setPlayerHp(78);
                        setHudStamina(62);
                        setHudXp(65);
                        setBagItems(INITIAL_BAG_ITEMS);
                        setAurumBalance(1450);
                        setShopStock(SHOP_STOCK);
                        setHasUnsavedChanges(false);
                        setPauseSub('MENU');
                        setPauseOpen(false);
                        setGpFocusId(null);
                      }}
                    >
                      {t.pause.restartConfirm}
                    </MolimoButton>
                  </div>
                </div>
              </MolimoPanel>
            </div>
          )}

          {pauseSub === 'QUIT_CONFIRM' && (
            <div className="modal-card" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
              <MolimoPanel tabTitle={t.pause.quitTitle} tier="ancestral">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <p style={{ fontSize: 11.5, color: 'var(--parchment)', lineHeight: 1.55 }}>
                    {hasUnsavedChanges ? t.pause.quitUnsavedBody : t.pause.quitBody}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <MolimoButton
                      gpId="pause-quit-cancel"
                      compact
                      onClick={() => {
                        playUiSound('exit');
                        setPauseSub('MENU');
                        setGpFocusId(null);
                      }}
                    >
                      {t.pause.cancel}
                    </MolimoButton>
                    <MolimoButton
                      gpId="pause-quit-confirm"
                      compact
                      variant="danger"
                      onClick={() => {
                        playUiSound('exit');
                        setHasUnsavedChanges(false);
                        setPauseSub('MENU');
                        setPauseOpen(false);
                        setGpFocusId(null);
                        navigate('MAIN_MENU');
                      }}
                    >
                      {t.pause.quitConfirm}
                    </MolimoButton>
                  </div>
                </div>
              </MolimoPanel>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
