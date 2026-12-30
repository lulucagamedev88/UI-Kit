import React, { useEffect, useState } from 'react';
import {
  Code2,
  FolderTree,
  Gamepad2,
  Grid,
  Home,
  Layers,
  LayoutDashboard,
  Map as MapIcon,
  Film,
  Package,
  Palette,
  PanelLeft,
  PanelRight,
  Shirt,
  Sparkles,
  Store,
  UserPlus,
  Volume2,
} from 'lucide-react';
import { configureUiAudio, playUiSound } from './audio/uiAudio';
import {
  DEFAULT_SAVE_SLOTS,
  DEFAULT_SETTINGS,
  SECTION_LABELS,
  type MolimoSettings,
  type SaveSlotData,
  type SectionView,
} from './data/molimoData';
import { UNITY_SPECS } from './data/unityInspector';
import {
  CodeBlock,
  LabeledToggle,
  MolimoButton,
  MolimoDivider,
  MolimoPanel,
} from './components/MolimoPrimitives';
import { CutsceneView, MainMenuView, RegistrationView } from './views/MenuAndFlowViews';
import { HudView, SoundKitView, TransitionsView, WorldMapView } from './views/GameplayViews';
import { EquipmentView, InventoryView, PaletteView, ShopView, UnityHubView } from './views/RpgAndUnityViews';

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
  { view: 'TRANSITIONS', icon: <Layers size={13} />, key: '6' },
  { view: 'SOUND_KIT', icon: <Volume2 size={13} />, key: '7' },
  { view: 'INVENTORY', icon: <Package size={13} />, key: '8' },
  { view: 'EQUIPMENT', icon: <Shirt size={13} />, key: '9' },
  { view: 'SHOP', icon: <Store size={13} />, key: 'L' },
];

const HIERARCHY_UNITY: Array<{ view: SectionView; icon: React.ReactNode; key: string }> = [
  { view: 'SYSTEM', icon: <Palette size={13} />, key: 'P' },
  { view: 'UNITY', icon: <Code2 size={13} />, key: 'U' },
  { view: 'ALL', icon: <FolderTree size={13} />, key: '0' },
];

const REVIEW_PILLARS = [
  ['hud', '01. HUD & Diálogo sobre o cenário atmosférico desolado'],
  ['inventory', '02. Inventário leve com contornos finos de 1px'],
  ['equipment', '03. Silhueta da Guardiã e encaixes de Equipamento'],
  ['shop', '04. Loja minimalista e Janela de Confirmação'],
  ['palette', '05. Cutscene System (sem barras de loading visíveis)'],
  ['borders', '06. Artfact The Veins restaurado & botões de silhueta'],
] as const;

export default function App() {
  const [activeView, setActiveView] = useState<SectionView>('MAIN_MENU');
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [showVeins, setShowVeins] = useState(true);
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [status, setStatus] = useState('Unity 6.5 Workbench pronto · 1920×1080 (16:9) · Input System: New');
  const [activeSlotId, setActiveSlotId] = useState(1);

  const [saveSlots, setSaveSlots] = useState<SaveSlotData[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SLOTS);
      return raw ? JSON.parse(raw) : DEFAULT_SAVE_SLOTS;
    } catch {
      return DEFAULT_SAVE_SLOTS;
    }
  });

  const [settings, setSettings] = useState<MolimoSettings>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SETTINGS);
      return raw ? JSON.parse(raw) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [pillars, setPillars] = useState<Record<string, boolean>>({
    hud: true, inventory: true, equipment: true, shop: true, palette: true, borders: true,
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_SLOTS, JSON.stringify(saveSlots));
  }, [saveSlots]);

  useEffect(() => {
    localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
    configureUiAudio(settings.audio.masterVolume / 100, settings.audio.uiVolume / 100, false);
  }, [settings]);

  const navigate = (v: SectionView) => {
    playUiSound('select');
    setActiveView(v);
    setStatus(`Cena / Módulo ativo: ${SECTION_LABELS[v]} · ${settings.display.resolution} (16:9)`);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = e.key.toUpperCase();
      if (k === 'G') { playUiSound('select'); setShowGrid((v) => !v); }
      else if (k === 'V') { playUiSound('select'); setShowVeins((v) => !v); }
      else if (k === 'H') { playUiSound('select'); setLeftOpen((v) => !v); }
      else if (k === 'I') { playUiSound('select'); setRightOpen((v) => !v); }
      else if (k === 'ESCAPE') {
        if (checklistOpen) setChecklistOpen(false);
        else navigate('MAIN_MENU');
      } else if (k === '0') navigate('ALL');
      else if (k === '1') navigate('MAIN_MENU');
      else if (k === '2') navigate('REGISTRATION');
      else if (k === '3') navigate('CUTSCENE');
      else if (k === '4') navigate('HUD');
      else if (k === '5') navigate('WORLD_MAP');
      else if (k === '6') navigate('TRANSITIONS');
      else if (k === '7') navigate('SOUND_KIT');
      else if (k === '8') navigate('INVENTORY');
      else if (k === '9') navigate('EQUIPMENT');
      else if (k === 'L') navigate('SHOP');
      else if (k === 'P') navigate('SYSTEM');
      else if (k === 'U') navigate('UNITY');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [checklistOpen, settings.display.resolution]);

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
    setStatus(`Save gravado em Slot 0${slotId} (${name})`);
  };

  const seedDemoSave = () => {
    setSaveSlots((prev) => prev.map((s) => (s.slotId === 1 ? {
      ...s,
      isOccupied: true,
      playerName: 'KIM',
      playtimeSeconds: 4920,
      lastSavedIso: new Date().toISOString(),
      progressPercent: 34,
      aurumBalance: 1450,
    } : s)));
    setActiveSlotId(1);
    setStatus('Save demonstrativo KIM carregado no Slot 01');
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
            Ficheiro
          </button>
          <button type="button" className={`menu-chip ${activeView === 'ALL' ? 'active' : ''}`} onClick={() => navigate('ALL')}>
            Vista <span className="shortcut-hint">0</span>
          </button>
          <button type="button" className={`menu-chip ${activeView === 'UNITY' ? 'active' : ''}`} onClick={() => navigate('UNITY')}>
            Unity 6.5 <span className="shortcut-hint">U</span>
          </button>
          <button type="button" className={`menu-chip ${checklistOpen ? 'active' : ''}`} onClick={() => { playUiSound('enter'); setChecklistOpen(true); }}>
            Checklist
          </button>
        </div>

        <div className="topbar-group">
          <span className="res-chip">{settings.display.resolution} · 16:9</span>
          <button type="button" title="Alternar Hierarquia [H]" className={`icon-toggle ${leftOpen ? 'active' : ''}`} onClick={() => { playUiSound('select'); setLeftOpen((v) => !v); }}>
            <PanelLeft size={14} />
          </button>
          <button type="button" title="Alternar Grade 4px [G]" className={`icon-toggle ${showGrid ? 'active' : ''}`} onClick={() => { playUiSound('select'); setShowGrid((v) => !v); }}>
            <Grid size={14} />
          </button>
          <button type="button" title="Alternar The Veins [V]" className={`icon-toggle ${showVeins ? 'active' : ''}`} onClick={() => { playUiSound('select'); setShowVeins((v) => !v); }}>
            <Sparkles size={14} />
          </button>
          <button type="button" title="Alternar Inspector [I]" className={`icon-toggle ${rightOpen ? 'active' : ''}`} onClick={() => { playUiSound('select'); setRightOpen((v) => !v); }}>
            <PanelRight size={14} />
          </button>
          <MolimoButton compact variant="primary" diamond onClick={() => { playUiSound('enter'); setChecklistOpen(true); }}>
            Validar
          </MolimoButton>
        </div>
      </header>

      {/* 3-PANE DESKTOP HD WORKBENCH */}
      <div className="workbench-body">
        {leftOpen && (
          <aside className="dock-left">
            <div className="dock-header">
              <span>HIERARQUIA</span>
              <span className="shortcut-hint">[H]</span>
            </div>
            <div className="desktop-scroll" style={{ flex: 1, padding: '4px 0 12px' }}>
              <div className="tree-group-header">▾ CENAS &amp; FLUXO</div>
              {HIERARCHY_SCENES.map((entry) => (
                <button key={entry.view} type="button" className={`tree-row ${activeView === entry.view ? 'selected' : ''}`} onClick={() => navigate(entry.view)}>
                  <span className="tree-row-left">{entry.icon} {SECTION_LABELS[entry.view]}</span>
                  <span className="kbd-badge">{entry.key}</span>
                </button>
              ))}

              <div className="tree-group-header">▾ SISTEMAS UI</div>
              {HIERARCHY_SYSTEMS.map((entry) => (
                <button key={entry.view} type="button" className={`tree-row ${activeView === entry.view ? 'selected' : ''}`} onClick={() => navigate(entry.view)}>
                  <span className="tree-row-left">{entry.icon} {SECTION_LABELS[entry.view]}</span>
                  <span className="kbd-badge">{entry.key}</span>
                </button>
              ))}

              <div className="tree-group-header">▾ SISTEMA &amp; UNITY</div>
              {HIERARCHY_UNITY.map((entry) => (
                <button key={entry.view} type="button" className={`tree-row ${activeView === entry.view ? 'selected' : ''}`} onClick={() => navigate(entry.view)}>
                  <span className="tree-row-left">{entry.icon} {SECTION_LABELS[entry.view]}</span>
                  <span className="kbd-badge">{entry.key}</span>
                </button>
              ))}
            </div>
            <button type="button" className="session-card" onClick={() => navigate('MAIN_MENU')}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8 }}>
                <span style={{ fontFamily: 'var(--font-display)', letterSpacing: '1.2px', color: 'var(--gold)' }}>SAVE ATIVO</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--champagne)' }}>SLOT 0{activeSlotId}</span>
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 12, fontWeight: 600, color: activeSlot.isOccupied ? 'var(--ivory)' : 'var(--sand-muted)' }}>
                {activeSlot.isOccupied ? activeSlot.playerName : 'Slot vazio'}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--sand)' }}>
                {activeSlot.isOccupied ? `${activeSlot.progressPercent}% · ${activeSlot.aurumBalance} Aurum` : 'Clique para registrar'}
              </div>
            </button>
          </aside>
        )}

        <main className="center-pane">
          <div className="breadcrumb-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 9 }}>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--sand-muted)' }}>UNITY 6.5</span>
              <span style={{ color: 'var(--bronze)' }}>›</span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--sand)' }}>{activeSpec.hierarchyGroup}</span>
              <span style={{ color: 'var(--bronze)' }}>›</span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, letterSpacing: '1.2px', color: 'var(--champagne-warm)' }}>
                {SECTION_LABELS[activeView].toUpperCase()}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--gold)' }}>VIEWPORT 16:9</span>
              {showGrid && <span className="breadcrumb-pill">GRID 4PX</span>}
              {showVeins && <span className="breadcrumb-pill">VEINS ON</span>}
            </div>
          </div>

          <div className="center-stage desktop-scroll">
            {(showAll || activeView === 'MAIN_MENU') && (
              <MainMenuView
                showGrid={showGrid}
                showVeins={showVeins}
                saveSlots={saveSlots}
                activeSlotId={activeSlotId}
                settings={settings}
                onUpdateSettings={setSettings}
                onSelectEmptySlot={(id) => { setActiveSlotId(id); setActiveView('REGISTRATION'); }}
                onContinueFromSlot={(id) => { setActiveSlotId(id); setActiveView('HUD'); }}
                onSeedDemoSave={seedDemoSave}
                onClearAllSaves={() => { setSaveSlots(DEFAULT_SAVE_SLOTS); setActiveSlotId(1); setStatus('Todos os Save Slots foram limpos'); }}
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
              />
            )}
            {(showAll || activeView === 'CUTSCENE') && (
              <CutsceneView
                showGrid={showGrid}
                showVeins={showVeins}
                activePlayerName={sessionPlayerName}
                activeSlotId={activeSlotId}
                onComplete={() => setActiveView('HUD')}
              />
            )}
            {(showAll || activeView === 'HUD') && <HudView showGrid={showGrid} showVeins={showVeins} activePlayerName={sessionPlayerName} />}
            {(showAll || activeView === 'WORLD_MAP') && <WorldMapView showGrid={showGrid} showVeins={showVeins} />}
            {(showAll || activeView === 'TRANSITIONS') && <TransitionsView showGrid={showGrid} showVeins={showVeins} />}
            {(showAll || activeView === 'SOUND_KIT') && <SoundKitView showVeins={showVeins} />}
            {(showAll || activeView === 'INVENTORY') && <InventoryView showGrid={showGrid} showVeins={showVeins} />}
            {(showAll || activeView === 'EQUIPMENT') && <EquipmentView showGrid={showGrid} showVeins={showVeins} />}
            {(showAll || activeView === 'SHOP') && <ShopView showGrid={showGrid} showVeins={showVeins} />}
            {(showAll || activeView === 'SYSTEM') && <PaletteView showVeins={showVeins} />}
            {(showAll || activeView === 'UNITY') && <UnityHubView showVeins={showVeins} />}
          </div>
        </main>

        {rightOpen && (
          <aside className="dock-right">
            <div className="dock-header">
              <span>INSPECTOR · UNITY 6.5</span>
              <span className="shortcut-hint">[I]</span>
            </div>
            <div className="desktop-scroll" style={{ flex: 1 }}>
              <div className="insp-section-head">▾ IDENTIDADE &amp; CENA</div>
              <div className="insp-section-body">
                <div className="prop-row"><span className="prop-label">Módulo</span><span className="prop-value" style={{ color: 'var(--champagne-warm)' }}>{SECTION_LABELS[activeSpec.section]}</span></div>
                <div className="prop-row"><span className="prop-label">Namespace</span><span className="prop-value">{activeSpec.namespace}</span></div>
                <div className="prop-row"><span className="prop-label">Cena</span><span className="prop-value">{activeSpec.scenePath}</span></div>
                <div className="prop-row"><span className="prop-label">Prefab</span><span className="prop-value">{activeSpec.prefabPath}</span></div>
              </div>

              <div className="insp-section-head">▾ SCRIPTS C#</div>
              <div className="insp-section-body">
                {activeSpec.controllers.map((cs) => (
                  <div key={cs} style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--parchment)' }}>
                    <Code2 size={11} color="var(--gold)" /> {cs}
                  </div>
                ))}
              </div>

              <div className="insp-section-head">▾ RECTTRANSFORM &amp; 9-SLICE</div>
              <div className="insp-section-body">
                <div className="prop-row"><span className="prop-label">Layout</span><span className="prop-value">{activeSpec.rectTransformNote}</span></div>
                <div className="prop-row"><span className="prop-label">Sprites</span><span className="prop-value">{activeSpec.spriteSliceNote}</span></div>
                <div className="prop-row"><span className="prop-label">Áudio</span><span className="prop-value" style={{ color: 'var(--champagne)' }}>{activeSpec.audioPolicy}</span></div>
              </div>

              <div className="insp-section-head">▾ ESTADO DA SESSÃO</div>
              <div className="insp-section-body">
                <div className="prop-row"><span className="prop-label">Slot Ativo</span><span className="prop-value">SLOT 0{activeSlotId}</span></div>
                <div className="prop-row"><span className="prop-label">Jogador</span><span className="prop-value">{sessionPlayerName || '(Vazio)'}</span></div>
                <div className="prop-row"><span className="prop-label">Resolução</span><span className="prop-value">{settings.display.resolution}</span></div>
                <LabeledToggle label="The Veins" checked={showVeins} onChange={(v) => { playUiSound('select'); setShowVeins(v); }} />
                <LabeledToggle label="Grade 4px" checked={showGrid} onChange={(v) => { playUiSound('select'); setShowGrid(v); }} />
              </div>

              <div className="insp-section-head">▾ CÓDIGO UNITY 6.5</div>
              <div className="insp-section-body">
                <CodeBlock
                  code={activeSpec.csharpSnippet}
                  onCopied={() => {
                    playUiSound('enter');
                    setStatus(`Snippet C# (${SECTION_LABELS[activeSpec.section]}) copiado`);
                  }}
                />
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* BOTTOM STATUS BAR */}
      <footer className="statusbar">
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{status}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <span style={{ color: 'var(--sand-muted)', fontSize: 8 }}>[G] Grade · [V] Veins · [H] Hierarquia · [I] Inspector</span>
          <span style={{ color: 'var(--gold)', fontSize: 8, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Gamepad2 size={10} /> INPUT SYSTEM: NEW
          </span>
          <span style={{ color: 'var(--champagne)', fontSize: 8 }}>3-SOUND POLICY</span>
        </div>
      </footer>

      {/* CHECKLIST MODAL */}
      {checklistOpen && (
        <div className="modal-backdrop" onClick={() => setChecklistOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <MolimoPanel tabTitle="VALIDAÇÃO · UNITY 6.5" tier="ancestral" showVeins={showVeins}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, letterSpacing: '1.6px', color: 'var(--champagne)' }}>CHECKLIST ARTÍSTICA &amp; TÉCNICA</span>
                  <MolimoButton compact variant="ghost" onClick={() => { playUiSound('exit'); setChecklistOpen(false); }}>Fechar [Esc]</MolimoButton>
                </div>
                <MolimoDivider />
                {REVIEW_PILLARS.map(([key, label]) => {
                  const ok = pillars[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => { playUiSound('select'); setPillars((p) => ({ ...p, [key]: !ok })); }}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '7px 4px',
                        background: 'transparent',
                        border: 'none',
                        borderBottom: '1px solid rgba(122,94,59,0.22)',
                        color: 'var(--ivory)',
                        cursor: 'pointer',
                        fontSize: 11,
                        textAlign: 'left',
                      }}
                    >
                      <span>{label}</span>
                      <span style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 8,
                        letterSpacing: '1.2px',
                        padding: '3px 7px',
                        color: ok ? 'var(--approved-text)' : 'var(--sand)',
                        background: ok ? 'var(--approved-bg)' : 'transparent',
                        border: `1px solid ${ok ? 'var(--approved-border)' : 'var(--earth)'}`,
                      }}>
                        {ok ? 'APROVADO' : 'REVER'}
                      </span>
                    </button>
                  );
                })}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
                  <MolimoButton compact onClick={() => { playUiSound('exit'); setChecklistOpen(false); }}>Fechar</MolimoButton>
                  <MolimoButton compact variant="primary" diamond onClick={() => { playUiSound('enter'); setChecklistOpen(false); setStatus('Checklist Unity 6.5 concluída'); }}>Concluir</MolimoButton>
                </div>
              </div>
            </MolimoPanel>
          </div>
        </div>
      )}
    </div>
  );
}
