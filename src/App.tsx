import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Code2,
  Download,
  FolderTree,
  Gamepad2,
  Home,
  LayoutDashboard,
  Map as MapIcon,
  Film,
  Monitor,
  Package,
  Palette,
  PanelLeft,
  PanelRight,
  Pause,
  Shirt,
  Store,
  UserPlus,
} from 'lucide-react';
import { downloadUnityPackage } from './utils/downloadPackage';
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
import { UNITY_SPECS } from './data/unityInspector';
import {
  collectFocusables,
  findNextSpatialFocusId,
  getActiveFocusScope,
  useXboxGamepadPolling,
  type NavDirection,
  type XboxButton,
} from './input/gamepadController';
import {
  ArchTab,
  CodeBlock,
  LabeledSlider,
  LabeledToggle,
  MetricCard,
  MolimoButton,
  MolimoDivider,
  MolimoPanel,
} from './components/MolimoPrimitives';
import { CUTSCENE_CUES, CutsceneView, MainMenuView, RegistrationView, SharedSettingsPanel } from './views/MenuAndFlowViews';
import { HUD_PRESETS, HudView, WorldMapView } from './views/GameplayViews';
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

const REVIEW_PILLAR_KEYS = ['hud', 'inventory', 'equipment', 'shop', 'palette', 'borders'] as const;
const GAMEPLAY_VIEWS: ReadonlySet<SectionView> = new Set(['HUD', 'INVENTORY', 'EQUIPMENT', 'SHOP']);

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
  const { t, lang } = useI18n();
  const [activeView, setActiveView] = useState<SectionView>('MAIN_MENU');
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [showVeins, setShowVeins] = useState(false);
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [pauseSub, setPauseSub] = useState<'MENU' | 'EQUIPMENT' | 'SETTINGS' | 'RESTART_CONFIRM' | 'QUIT_CONFIRM'>('MENU');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [openSettingsSignal, setOpenSettingsSignal] = useState(0);
  const [gpFocusId, setGpFocusId] = useState<string | null>(null);
  const returnFromMapViewRef = useRef<SectionView>('HUD');
  const returnFromInventoryViewRef = useRef<SectionView>('HUD');
  const [status, setStatus] = useState(() => t.statusBar.ready);
  const [activeSlotId, setActiveSlotId] = useState(1);
  const [playerHp, setPlayerHp] = useState(78);
  const [hudPresetKey, setHudPresetKey] = useState('combate');
  const [hudStamina, setHudStamina] = useState(62);
  const [hudXp, setHudXp] = useState(65);
  const [hudAutoRecover, setHudAutoRecover] = useState(true);
  const [cutscenePlaying, setCutscenePlaying] = useState(false);
  const [cutsceneElapsed, setCutsceneElapsed] = useState(1.8);
  const [cutsceneSubtitles, setCutsceneSubtitles] = useState(false);
  const [cutsceneAudioOn, setCutsceneAudioOn] = useState(true);
  const [cutsceneVolume, setCutsceneVolume] = useState(65);
  const [cutsceneMediaVideo, setCutsceneMediaVideo] = useState(false);
  const [cutsceneSafeMargins, setCutsceneSafeMargins] = useState(false);
  const [bagItems, setBagItems] = useState<BagItemDef[]>(INITIAL_BAG_ITEMS);
  const [aurumBalance, setAurumBalance] = useState(1450);
  const [shopStock, setShopStock] = useState<MolimoItem[]>(SHOP_STOCK);

  const [gameViewPresetId, setGameViewPresetId] = useState<GameViewPresetId>('FHD_1920_1080');
  const [fitToViewport, setFitToViewport] = useState(true);
  const [lowResAspect, setLowResAspect] = useState(false);
  const [vSyncGameViewOnly, setVSyncGameViewOnly] = useState(true);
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

  const [pillars, setPillars] = useState<Record<string, boolean>>({
    hud: true, inventory: true, equipment: true, shop: true, palette: true, borders: true,
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_SLOTS, JSON.stringify(saveSlots));
  }, [saveSlots]);

  useEffect(() => {
    setStatus(t.statusBar.ready);
  }, [lang, t.statusBar.ready]);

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
  }, [leftOpen, rightOpen, gameViewPresetId]);

  const activeGameViewPreset = GAME_VIEW_PRESETS.find((p) => p.id === gameViewPresetId) ?? GAME_VIEW_PRESETS[3];

  const handleUpdateSettings = (next: MolimoSettings) => {
    setSettings(next);
    setVSyncGameViewOnly(next.display.vSync);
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
    setStatus(t.statusBar.sceneActive(t.sections[v], activeGameViewPreset.label));
  }, [activeGameViewPreset.label, activeView, t.sections, t.statusBar]);

  const dispatchGamepadCmd = useCallback((type: string, extra?: Record<string, unknown>) => {
    const ev = new CustomEvent('molimo-gamepad-cmd', {
      detail: { type, ...(extra ?? {}) },
      cancelable: true,
    });
    return !window.dispatchEvent(ev);
  }, []);

  const resolveScope = useCallback(() => {
    const hasModal = checklistOpen || Boolean(document.querySelector('[data-gp-scope="modal"]'));
    const mapOpen = activeView === 'WORLD_MAP';
    return getActiveFocusScope(hasModal, pauseOpen, mapOpen);
  }, [activeView, checklistOpen, pauseOpen]);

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
    setStatus(t.statusBar.mapClosed(t.sections[fallback]));
  }, [t.sections, t.statusBar]);

  const closeInventoryLayer = useCallback(() => {
    const fallback = returnFromInventoryViewRef.current === 'INVENTORY' ? 'HUD' : returnFromInventoryViewRef.current;
    playUiSound('exit');
    setActiveView(fallback);
    setGpFocusId(null);
    setStatus(t.statusBar.inventoryClosed(t.sections[fallback]));
  }, [t.sections, t.statusBar]);

  const handleXboxButton = useCallback((btn: XboxButton): boolean => {
    if (btn === 'START') {
      playUiSound(pauseOpen ? 'exit' : 'enter');
      setPauseOpen((prev) => {
        const next = !prev;
        if (next) setPauseSub('MENU');
        return next;
      });
      setGpFocusId(null);
      return true;
    }

    if (btn === 'DPAD_UP') {
      // Nunca abre/fecha o mapa através do Pause Menu nem por cima de modais
      if (pauseOpen || checklistOpen) {
        return false;
      }
      if (activeView === 'WORLD_MAP') {
        closeMapLayer();
        return true;
      }
      if (GAMEPLAY_VIEWS.has(activeView)) {
        playUiSound('enter');
        returnFromMapViewRef.current = activeView;
        setActiveView('WORLD_MAP');
        setGpFocusId('map-node-central');
        setStatus(t.statusBar.mapOpened);
        return true;
      }
      return false;
    }

    if (btn === 'VIEW') {
      // Botão Center Esquerdo (View/Select) abre e fecha o Inventário, nunca o Mapa
      if (pauseOpen || checklistOpen) {
        return false;
      }
      if (activeView === 'INVENTORY') {
        closeInventoryLayer();
      } else {
        playUiSound('enter');
        returnFromInventoryViewRef.current = activeView === 'WORLD_MAP' ? returnFromMapViewRef.current : activeView;
        setActiveView('INVENTORY');
        setGpFocusId(null);
        setStatus(t.statusBar.inventoryOpened);
      }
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
      if (checklistOpen) {
        playUiSound('exit');
        setChecklistOpen(false);
        setGpFocusId(null);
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

    if (pauseOpen || checklistOpen) return false;

    if (btn === 'X' || btn === 'Y' || btn === 'LB' || btn === 'RB') {
      dispatchGamepadCmd(btn);
      return true;
    }
    return false;
  }, [activeView, checklistOpen, closeInventoryLayer, closeMapLayer, dispatchGamepadCmd, gpFocusId, navigate, pauseOpen, pauseSub, resolveScope, t.statusBar.inventoryOpened, t.statusBar.mapOpened]);

  const { connectedName, lastInputDevice, setLastInputDevice } = useXboxGamepadPolling({
    deadzone: settings.control.deadzone,
    onNavigate: handleNavigate,
    onButton: handleXboxButton,
    onRightStick: (rx, ry, zoomDelta) => {
      if (pauseOpen || checklistOpen) return;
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
  }, [activeView, checklistOpen, gpFocusId, lastInputDevice, pauseOpen, resolveScope]);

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
      else if (k === 'I') { playUiSound('select'); setRightOpen((v) => !v); }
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

  const activeSpec = UNITY_SPECS[activeView];
  const activeSlot = saveSlots.find((s) => s.slotId === activeSlotId) ?? saveSlots[0];
  const sessionPlayerName = activeSlot.isOccupied ? activeSlot.playerName : '';
  const hasAnySave = saveSlots.some((s) => s.isOccupied);
  const showAll = activeView === 'ALL';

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
    setStatus(t.statusBar.saveWritten(slotId, name));
  };

  return (
    <div className="molimo-workbench">
      {showVeins && <div className="veins-layer" />}

      {/* TOP MENU BAR */}
      <header className="topbar">
        <div className="topbar-group">
          <button type="button" className="brand-btn" onClick={() => navigate('MAIN_MENU')}>
            <span className="brand-diamond">◆</span>
            <span>MOLIMO</span>
            <span className="unity-badge">UNITY 6.5</span>
          </button>
          <span className="v-sep" />
          <button type="button" className={`menu-chip ${activeView === 'MAIN_MENU' ? 'active' : ''}`} onClick={() => navigate('MAIN_MENU')}>
            {t.topbar.file}
          </button>
          <button type="button" className={`menu-chip ${activeView === 'ALL' ? 'active' : ''}`} onClick={() => navigate('ALL')}>
            {t.topbar.view} <span className="shortcut-hint">0</span>
          </button>
          <button type="button" className={`menu-chip ${activeView === 'UNITY' ? 'active' : ''}`} onClick={() => navigate('UNITY')}>
            Unity 6.5 <span className="shortcut-hint">U</span>
          </button>
          <button type="button" className={`menu-chip ${checklistOpen ? 'active' : ''}`} onClick={() => { playUiSound('enter'); setChecklistOpen(true); }}>
            {t.topbar.checklist}
          </button>
        </div>

        <div className="topbar-group">
          <span className="res-chip">{activeGameViewPreset.label} · {activeGameViewPreset.aspectLabel}</span>
          <button type="button" title={t.topbar.mapTitle} className={`icon-toggle ${activeView === 'WORLD_MAP' ? 'active' : ''}`} onClick={() => handleXboxButton('DPAD_UP')}>
            <MapIcon size={14} />
          </button>
          <button type="button" title={t.topbar.equipTitle} className={`icon-toggle ${activeView === 'EQUIPMENT' ? 'active' : ''}`} onClick={() => navigate('EQUIPMENT')}>
            <Shirt size={14} />
          </button>
          <button type="button" title={t.topbar.pauseTitle} className={`icon-toggle ${pauseOpen ? 'active' : ''}`} onClick={() => handleXboxButton('START')}>
            <Pause size={14} />
          </button>
          <button type="button" title={t.topbar.hierarchyTitle} className={`icon-toggle ${leftOpen ? 'active' : ''}`} onClick={() => { playUiSound('select'); setLeftOpen((v) => !v); }}>
            <PanelLeft size={14} />
          </button>
          <button type="button" title={t.topbar.inspectorTitle} className={`icon-toggle ${rightOpen ? 'active' : ''}`} onClick={() => { playUiSound('select'); setRightOpen((v) => !v); }}>
            <PanelRight size={14} />
          </button>
          <MolimoButton
            compact
            variant="secondary"
            shape="chamfer"
            onClick={() => {
              playUiSound('enter');
              setStatus('A transferir MOLIMO_UI_Kit_Unity65_URP.unitypackage...');
              downloadUnityPackage()
                .then(() => setStatus('MOLIMO_UI_Kit_Unity65_URP.unitypackage transferido.'))
                .catch(() => setStatus('Falha ao transferir .unitypackage.'));
            }}
          >
            <Download size={12} style={{ marginRight: 5 }} />
            .unitypackage
          </MolimoButton>
          <MolimoButton compact variant="primary" shape="chamfer" diamond onClick={() => { playUiSound('enter'); setChecklistOpen(true); }}>
            {t.topbar.validate}
          </MolimoButton>
        </div>
      </header>

      {/* 3-PANE DESKTOP HD WORKBENCH */}
      <div className="workbench-body">
        {leftOpen && (
          <aside className="dock-left">
            <div className="dock-header">
              <span>{t.sidebar.hierarchy}</span>
              <span className="shortcut-hint">[H]</span>
            </div>
            <div className="desktop-scroll" style={{ flex: 1, padding: '4px 0 12px' }}>
              <div className="tree-group-header">▾ {t.hierarchyGroups.scenes}</div>
              {HIERARCHY_SCENES.map((entry) => (
                <button key={entry.view} type="button" className={`tree-row ${activeView === entry.view ? 'selected' : ''}`} onClick={() => navigate(entry.view)}>
                  <span className="tree-row-left">{entry.icon} {t.sections[entry.view]}</span>
                  <span className="kbd-badge">{entry.key}</span>
                </button>
              ))}

              <div className="tree-group-header">▾ {t.hierarchyGroups.systems}</div>
              {HIERARCHY_SYSTEMS.map((entry) => (
                <button key={entry.view} type="button" className={`tree-row ${activeView === entry.view ? 'selected' : ''}`} onClick={() => navigate(entry.view)}>
                  <span className="tree-row-left">{entry.icon} {t.sections[entry.view]}</span>
                  <span className="kbd-badge">{entry.key}</span>
                </button>
              ))}

              <div className="tree-group-header">▾ {t.hierarchyGroups.unity}</div>
              {HIERARCHY_UNITY.map((entry) => (
                <button key={entry.view} type="button" className={`tree-row ${activeView === entry.view ? 'selected' : ''}`} onClick={() => navigate(entry.view)}>
                  <span className="tree-row-left">{entry.icon} {t.sections[entry.view]}</span>
                  <span className="kbd-badge">{entry.key}</span>
                </button>
              ))}
            </div>
            <button type="button" className="session-card" onClick={() => navigate('MAIN_MENU')}>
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
        )}

        <main className="center-pane" data-gp-scope="main">
          <div className="breadcrumb-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 9 }}>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--sand-muted)' }}>UNITY 6.5</span>
              <span style={{ color: 'var(--bronze)' }}>›</span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--sand)' }}>{activeSpec.hierarchyGroup}</span>
              <span style={{ color: 'var(--bronze)' }}>›</span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: '1.2px', color: 'var(--champagne-warm)' }}>
                {t.sections[activeView].toUpperCase()}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--gold)' }}>
                GAME VIEW · {activeGameViewPreset.aspectLabel.toUpperCase()}
              </span>
              {activeGameViewPreset.safeAreaKind !== 'standard' && (
                <span className="breadcrumb-pill">
                  SAFE AREA {activeGameViewPreset.aspectLabel}
                </span>
              )}
            </div>
          </div>

          {/* UNITY 6.5 GAME VIEW PRESET & ADAPTABILITY TOOLBAR */}
          <div className="gameview-bar">
            <div className="gameview-bar-group">
              <Monitor size={12} color="var(--gold)" />
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 9, letterSpacing: '1.2px', color: 'var(--champagne)' }}>
                GAME VIEW
              </span>
              <select
                aria-label="Unity 6.5 Game View Preset"
                className="gameview-select"
                value={gameViewPresetId}
                onChange={(e) => {
                  playUiSound('select');
                  const nextId = e.target.value as GameViewPresetId;
                  setGameViewPresetId(nextId);
                  const found = GAME_VIEW_PRESETS.find((p) => p.id === nextId);
                  if (found) {
                    if (found.resolutionSetting) {
                      setSettings((prev) => ({
                        ...prev,
                        display: { ...prev.display, resolution: found.resolutionSetting! },
                      }));
                    }
                    setStatus(t.statusBar.gameViewChanged(found.label, found.aspectLabel));
                  }
                }}
              >
                {GAME_VIEW_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="gameview-bar-group">
              {activeGameViewPreset.kind === 'fixed' && (
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--champagne)' }}>
                  {activeGameViewPreset.width}×{activeGameViewPreset.height} px (Fit)
                </span>
              )}
              <button
                type="button"
                className={`gameview-toggle ${lowResAspect ? 'active' : ''}`}
                onClick={() => {
                  playUiSound('select');
                  setLowResAspect((v) => !v);
                }}
              >
                {t.gameview.lowRes}
              </button>
              <button
                type="button"
                className={`gameview-toggle ${vSyncGameViewOnly ? 'active' : ''}`}
                onClick={() => {
                  playUiSound('select');
                  setVSyncGameViewOnly((v) => !v);
                }}
              >
                {t.gameview.vsyncOnly}
              </button>
            </div>
          </div>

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
                    onClearAllSaves={() => { setSaveSlots(DEFAULT_SAVE_SLOTS); setActiveSlotId(1); setStatus(t.statusBar.savesCleared); }}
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
                      setStatus(t.statusBar.healthKitUsed);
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
                      setStatus(t.statusBar.itemBought(item.name));
                    }}
                    onSellItem={(item, unitPrice) => {
                      setAurumBalance((b) => b + unitPrice);
                      setHasUnsavedChanges(true);
                      setStatus(t.statusBar.itemSold(item.name, unitPrice));
                    }}
                  />
                )}
                {(showAll || activeView === 'SYSTEM') && <PaletteView showVeins={showVeins} />}
                {(showAll || activeView === 'UNITY') && <UnityHubView showVeins={showVeins} />}
              </>
            );

            if (activeGameViewPreset.kind === 'free') {
              return (
                <div ref={gameViewHostRef} className="gameview-host free-mode desktop-scroll">
                  <div className="center-stage">{stageContent}</div>
                </div>
              );
            }

            const availW = Math.max(320, hostSize.width - 24);
            const availH = Math.max(200, hostSize.height - 24);
            const targetAspect = activeGameViewPreset.width / activeGameViewPreset.height;

            const logicalH = activeGameViewPreset.id === 'ASPECT_16_10' ? 640 : 576;
            const logicalW = Math.round(logicalH * targetAspect);

            let boxW: number;
            let boxH: number;
            if (activeGameViewPreset.kind === 'fixed' && !fitToViewport) {
              // Tamanho real exato da resolução escolhida no Game View
              boxW = activeGameViewPreset.width;
              boxH = activeGameViewPreset.height;
            } else {
              boxW = availW;
              boxH = boxW / targetAspect;
              if (boxH > availH) {
                boxH = availH;
                boxW = boxH * targetAspect;
              }
              boxW = Math.floor(boxW);
              boxH = Math.floor(boxH);
            }

            const displayScale = boxW / logicalW;

            const safePadX =
              activeGameViewPreset.safeAreaKind === 'ultrawide_21_9'
                ? Math.max(24, Math.round((logicalW - 1024) / 2) + 18)
                : 20;
            const safePadY = activeGameViewPreset.safeAreaKind === 'aspect_16_10' ? 20 : 14;

            return (
              <div ref={gameViewHostRef} className="gameview-host">
                <div
                  className={`gameview-frame ${lowResAspect ? 'low-res' : ''}`}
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

        {rightOpen && (
          <aside className="dock-right">
            <div className="dock-header">
              <span>INSPECTOR · UNITY 6.5</span>
              <span className="shortcut-hint">[I]</span>
            </div>
            <div className="desktop-scroll" style={{ flex: 1 }}>
              {(activeView === 'CUTSCENE' || showAll) && (() => {
                const activeCue = CUTSCENE_CUES.find((c) => cutsceneElapsed >= c.start && cutsceneElapsed < c.end) ?? CUTSCENE_CUES[2];
                return (
                  <>
                    <div className="insp-section-head">▾ {t.inspector.cutsceneControl}</div>
                    <div className="insp-section-body">
                      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                        <MolimoButton
                          compact
                          variant="primary"
                          diamond
                          onClick={() => {
                            playUiSound('enter');
                            if (!cutscenePlaying) setCutsceneElapsed(0);
                            setCutscenePlaying((p) => !p);
                          }}
                        >
                          {cutscenePlaying ? t.inspector.pauseCutscene : t.inspector.startCutscene}
                        </MolimoButton>
                        <MolimoButton
                          compact
                          onClick={() => {
                            playUiSound('exit');
                            setCutscenePlaying(false);
                            stopCutsceneDrone();
                            setActiveView('HUD');
                          }}
                        >
                          {t.inspector.skipToHud}
                        </MolimoButton>
                        <MolimoButton
                          compact
                          onClick={() => {
                            playUiSound('select');
                            setCutsceneMediaVideo((v) => !v);
                          }}
                        >
                          {cutsceneMediaVideo ? t.inspector.video : t.inspector.images}
                        </MolimoButton>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                        <MetricCard label={t.inspector.phase} value={cutscenePlaying ? 'PLAYING' : 'IDLE'} color="var(--champagne)" />
                        <MetricCard label={t.inspector.cue} value={activeCue.id.toUpperCase()} />
                        <MetricCard label={t.inspector.transition} value={t.inspector.silence} color="var(--champagne-stamina)" />
                      </div>
                      <MolimoDivider />
                      <LabeledToggle label={t.inspector.subtitlesActive} checked={cutsceneSubtitles} onChange={setCutsceneSubtitles} />
                      <LabeledToggle label={t.inspector.dedicatedAudio} checked={cutsceneAudioOn} onChange={setCutsceneAudioOn} />
                      <LabeledSlider label={t.inspector.cutsceneVolume} value={cutsceneVolume} min={0} max={100} displayValue={`${cutsceneVolume}%`} onChange={setCutsceneVolume} />
                      <LabeledToggle label={t.inspector.safeMargins} checked={cutsceneSafeMargins} onChange={setCutsceneSafeMargins} />
                    </div>
                  </>
                );
              })()}
              {(activeView === 'HUD' || showAll) && (
                <>
                  <div className="insp-section-head">▾ {t.inspector.hudSim}</div>
                  <div className="insp-section-body">
                    <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                      {HUD_PRESETS.map((p) => (
                        <ArchTab
                          key={p.key}
                          active={hudPresetKey === p.key}
                          onClick={() => {
                            playUiSound('select');
                            setHudPresetKey(p.key);
                            setPlayerHp(p.hp);
                            setHudStamina(p.stamina);
                            setHudXp(p.xp);
                          }}
                        >
                          {t.hud.presets[p.key as keyof typeof t.hud.presets] ?? p.label}
                        </ArchTab>
                      ))}
                    </div>
                    <MolimoDivider />
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      <MolimoButton compact variant="danger" onClick={() => { playUiSound('exit'); setHasUnsavedChanges(true); setPlayerHp((h) => Math.max(0, h - 15)); }}>
                        {t.inspector.damage15}
                      </MolimoButton>
                      <MolimoButton compact variant="primary" diamond onClick={() => { playUiSound('enter'); setHasUnsavedChanges(true); setPlayerHp((h) => Math.min(100, h + 20)); }}>
                        {t.inspector.heal20}
                      </MolimoButton>
                      <MolimoButton compact onClick={() => { playUiSound('select'); setHasUnsavedChanges(true); setHudStamina((s) => Math.max(0, s - 25)); }}>
                        {t.inspector.stamina25}
                      </MolimoButton>
                      <MolimoButton compact onClick={() => { playUiSound('select'); setHasUnsavedChanges(true); setHudXp((x) => Math.max(0, x - 25)); }}>
                        {t.inspector.xpMinus25}
                      </MolimoButton>
                      <MolimoButton compact onClick={() => { playUiSound('enter'); setHasUnsavedChanges(true); setHudXp((x) => Math.min(100, x + 25)); }}>
                        {t.inspector.xpPlus25}
                      </MolimoButton>
                    </div>
                    <MolimoDivider />
                    <LabeledToggle label={t.inspector.autoRecover} checked={hudAutoRecover} onChange={setHudAutoRecover} />
                  </div>
                </>
              )}

              <div className="insp-section-head">▾ {t.inspector.identityScene}</div>
              <div className="insp-section-body">
                <div className="prop-row"><span className="prop-label">{t.inspector.module}</span><span className="prop-value" style={{ color: 'var(--champagne-warm)' }}>{t.sections[activeSpec.section]}</span></div>
                <div className="prop-row"><span className="prop-label">{t.inspector.namespace}</span><span className="prop-value">{activeSpec.namespace}</span></div>
                <div className="prop-row"><span className="prop-label">{t.inspector.scene}</span><span className="prop-value">{activeSpec.scenePath}</span></div>
                <div className="prop-row"><span className="prop-label">{t.inspector.prefab}</span><span className="prop-value">{activeSpec.prefabPath}</span></div>
              </div>

              <div className="insp-section-head">▾ {t.inspector.scriptsCs}</div>
              <div className="insp-section-body">
                {activeSpec.controllers.map((cs) => (
                  <div key={cs} style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--parchment)' }}>
                    <Code2 size={11} color="var(--gold)" /> {cs}
                  </div>
                ))}
              </div>

              <div className="insp-section-head">▾ {t.inspector.rectTransform}</div>
              <div className="insp-section-body">
                <div className="prop-row"><span className="prop-label">{t.inspector.layout}</span><span className="prop-value">{activeSpec.rectTransformNote}</span></div>
                <div className="prop-row"><span className="prop-label">{t.inspector.sprites}</span><span className="prop-value">{activeSpec.spriteSliceNote}</span></div>
                <div className="prop-row"><span className="prop-label">{t.inspector.audio}</span><span className="prop-value" style={{ color: 'var(--champagne)' }}>{activeSpec.audioPolicy}</span></div>
              </div>

              <div className="insp-section-head">▾ {t.inspector.sessionState}</div>
              <div className="insp-section-body">
                <div className="prop-row"><span className="prop-label">{t.inspector.activeSlot}</span><span className="prop-value">{t.sidebar.slotPrefix} 0{activeSlotId}</span></div>
                <div className="prop-row"><span className="prop-label">{t.inspector.character}</span><span className="prop-value">Kim</span></div>
                <div className="prop-row"><span className="prop-label">{t.inspector.save}</span><span className="prop-value">{sessionPlayerName || t.inspector.empty}</span></div>
                <div className="prop-row"><span className="prop-label">{t.inspector.resolution}</span><span className="prop-value">{settings.display.resolution}</span></div>
                <LabeledToggle label="The Veins" checked={showVeins} onChange={(v) => { playUiSound('select'); setShowVeins(v); }} />
                <LabeledToggle label={t.inspector.grid4px} checked={showGrid} onChange={(v) => { playUiSound('select'); setShowGrid(v); }} />
              </div>

              <div className="insp-section-head">▾ {t.inspector.unityCode}</div>
              <div className="insp-section-body">
                <CodeBlock
                  code={activeSpec.csharpSnippet}
                  onCopied={() => {
                    playUiSound('enter');
                    setStatus(t.inspector.snippetCopied(t.sections[activeSpec.section]));
                  }}
                />
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* XBOX GAMEPAD PROMPT BAR */}
      <div className="xbox-prompt-bar">
        <div className="xbox-prompt-group">
          <button type="button" className="xbox-prompt-chip" onClick={() => handleXboxButton('A')}>
            <span className="xbox-btn-badge btn-a">A</span> {t.xboxBar.confirm}
          </button>
          <button type="button" className="xbox-prompt-chip" onClick={() => handleXboxButton('B')}>
            <span className="xbox-btn-badge btn-b">B</span> {t.xboxBar.back}
          </button>
          <button type="button" className="xbox-prompt-chip" onClick={() => handleXboxButton('X')}>
            <span className="xbox-btn-badge btn-x">X</span> {activeView === 'EQUIPMENT' ? t.xboxBar.quickSwap : activeView === 'WORLD_MAP' ? t.xboxBar.cycleState : t.xboxBar.action2}
          </button>
          <button type="button" className="xbox-prompt-chip" onClick={() => handleXboxButton('Y')}>
            <span className="xbox-btn-badge btn-y">Y</span> {activeView === 'WORLD_MAP' ? t.xboxBar.routesLayer : activeView === 'EQUIPMENT' ? t.xboxBar.bag : t.xboxBar.details}
          </button>
          <button type="button" className="xbox-prompt-chip" onClick={() => handleXboxButton('LB')}>
            <span className="xbox-btn-badge btn-shoulder">LB</span> {t.xboxBar.prevTab}
          </button>
          <button type="button" className="xbox-prompt-chip" onClick={() => handleXboxButton('RB')}>
            <span className="xbox-btn-badge btn-shoulder">RB</span> {t.xboxBar.nextTab}
          </button>
          {activeView === 'WORLD_MAP' && (
            <span className="xbox-prompt-chip" style={{ cursor: 'default' }}>
              <span className="xbox-btn-badge btn-shoulder">R-Stick</span> MapPanZoom
            </span>
          )}
        </div>

        <div className="xbox-prompt-group">
          <button type="button" className="xbox-prompt-chip" onClick={() => handleXboxButton('DPAD_UP')}>
            <span className="xbox-btn-badge btn-shoulder">D-Pad ↑</span> {t.xboxBar.map}
          </button>
          <button type="button" className="xbox-prompt-chip" onClick={() => handleXboxButton('VIEW')}>
            <span className="xbox-btn-badge btn-shoulder">View</span> {t.xboxBar.inventory}
          </button>
          <button type="button" className="xbox-prompt-chip" onClick={() => handleXboxButton('START')}>
            <span className="xbox-btn-badge btn-shoulder">Start</span> {t.xboxBar.pause}
          </button>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, color: connectedName ? 'var(--champagne)' : 'var(--sand-muted)' }}>
            {connectedName ? t.xboxBar.padActive : t.xboxBar.keyboardPad}
          </span>
        </div>
      </div>

      {/* BOTTOM STATUS BAR */}
      <footer className="statusbar">
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{status}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <span style={{ color: 'var(--sand-muted)', fontSize: 8 }}>{t.statusBar.shortcuts}</span>
          <span style={{ color: 'var(--gold)', fontSize: 8, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Gamepad2 size={10} /> INPUT SYSTEM: NEW
          </span>
        </div>
      </footer>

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
                  className="hld-pause-btn"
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
                  className="hld-pause-btn"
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
                  className="hld-pause-btn"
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
                  className="hld-pause-btn"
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
                  className="hld-pause-btn danger"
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
                  setStatus(t.statusBar.healthKitUsed);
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
                      variant="primary"
                      diamond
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
                        setStatus(t.pause.restartedStatus);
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

      {/* CHECKLIST MODAL */}
      {checklistOpen && (
        <div className="modal-backdrop" data-gp-scope="modal" onClick={() => setChecklistOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <MolimoPanel tabTitle={t.checklist.tabTitle} tier="ancestral" showVeins={showVeins}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, letterSpacing: '1.6px', color: 'var(--champagne)' }}>{t.checklist.title}</span>
                  <MolimoButton gpId="chk-close-top" compact variant="ghost" onClick={() => { playUiSound('exit'); setChecklistOpen(false); }}>{t.checklist.closeEsc}</MolimoButton>
                </div>
                <MolimoDivider />
                {REVIEW_PILLAR_KEYS.map((key) => {
                  const ok = pillars[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      data-gp-id={`chk-row-${key}`}
                      className={`checklist-row-btn ${ok ? 'selected' : ''}`}
                      onClick={() => { playUiSound('select'); setPillars((p) => ({ ...p, [key]: !ok })); }}
                    >
                      <span>{t.checklist.pillars[key]}</span>
                      <span className={`checklist-status-badge ${ok ? 'ok' : ''}`}>
                        {ok ? t.checklist.approved : t.checklist.review}
                      </span>
                    </button>
                  );
                })}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
                  <MolimoButton gpId="chk-close-bot" compact onClick={() => { playUiSound('exit'); setChecklistOpen(false); }}>{t.checklist.close}</MolimoButton>
                  <MolimoButton gpId="chk-done-bot" compact variant="primary" diamond onClick={() => { playUiSound('enter'); setChecklistOpen(false); setStatus(t.statusBar.checklistDone); }}>{t.checklist.done}</MolimoButton>
                </div>
              </div>
            </MolimoPanel>
          </div>
        </div>
      )}
    </div>
  );
}
