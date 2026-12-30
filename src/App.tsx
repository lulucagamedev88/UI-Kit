/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { HudProposal } from './components/HudProposal';
import { MainMenuProposal } from './components/MainMenuProposal';
import { PlayerRegistrationProposal } from './components/PlayerRegistrationProposal';
import { CutsceneSystemProposal } from './components/CutsceneSystemProposal';
import { WorldMapProposal } from './components/WorldMapProposal';
import { TransitionCanvasProposal } from './components/TransitionCanvasProposal';
import { SoundKitProposal } from './components/SoundKitProposal';
import { InventoryProposal } from './components/InventoryProposal';
import { EquipmentProposal } from './components/EquipmentProposal';
import { ShopProposal } from './components/ShopProposal';
import { PaletteAndComponents } from './components/PaletteAndComponents';
import { UnityPackageHub } from './components/UnityPackageHub';
import { ArchitecturalTabButton, PixelButton, PixelDivider, PixelPanel } from './components/PixelFrame';
import { DesolateBackdrop } from './components/DesolateBackdrop';
import { VeinsOverlay } from './components/VeinsOverlay';
import {
  DEFAULT_SAVE_SLOTS,
  loadActiveSlotId,
  loadMolimoSettings,
  loadSaveSlots,
  MolimoSettingsState,
  persistActiveSlotId,
  persistMolimoSettings,
  persistSaveSlots,
  SaveSlotData,
} from './data/molimoData';
import { configureUiAudio } from './utils/uiAudio';

type SectionView =
  | 'all'
  | 'main_menu'
  | 'registration'
  | 'cutscene'
  | 'world_map'
  | 'transitions'
  | 'sound_kit'
  | 'unity'
  | 'hud'
  | 'inventory'
  | 'equipment'
  | 'shop'
  | 'system';

const SECTION_TABS: { id: SectionView; label: string }[] = [
  { id: 'all', label: 'Visão Completa' },
  { id: 'main_menu', label: 'Main Menu' },
  { id: 'registration', label: 'Registration' },
  { id: 'cutscene', label: 'Cutscene System' },
  { id: 'world_map', label: 'Mapa' },
  { id: 'transitions', label: 'Transition Canvas' },
  { id: 'sound_kit', label: 'Sound Kit' },
  { id: 'hud', label: 'HUD & Diálogo' },
  { id: 'inventory', label: 'Inventário' },
  { id: 'equipment', label: 'Equipamento' },
  { id: 'shop', label: 'Loja' },
  { id: 'system', label: 'Paleta & Silhuetas' },
  { id: 'unity', label: 'Unity 6.5' },
];

export default function App() {
  const [activeView, setActiveView] = useState<SectionView>('main_menu');
  const [saveSlots, setSaveSlots] = useState<SaveSlotData[]>(() => loadSaveSlots());
  const [activeSlotId, setActiveSlotId] = useState<1 | 2 | 3 | 4>(() => loadActiveSlotId());
  const [settings, setSettings] = useState<MolimoSettingsState>(() => loadMolimoSettings());
  const [showGrid, setShowGrid] = useState(false);
  const [showVeins, setShowVeins] = useState(true);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [approvedPillars, setApprovedPillars] = useState<Record<string, boolean>>({
    hud: true,
    inventory: true,
    equipment: true,
    shop: true,
    palette: true,
    borders: true,
  });

  useEffect(() => {
    persistSaveSlots(saveSlots);
  }, [saveSlots]);

  useEffect(() => {
    persistActiveSlotId(activeSlotId);
  }, [activeSlotId]);

  useEffect(() => {
    persistMolimoSettings(settings);
    configureUiAudio({
      master: settings.audio.masterVolume / 100,
      ui: settings.audio.uiVolume / 100,
    });
  }, [settings]);

  const activeSlot = saveSlots.find((s) => s.slotId === activeSlotId) ?? saveSlots[0];
  const sessionPlayerName = activeSlot?.isOccupied ? activeSlot.playerName : '';
  const sessionHasSave = saveSlots.some((s) => s.isOccupied);

  const handleSaveIntoSlot = (playerName: string, targetSlotId: 1 | 2 | 3 | 4 = activeSlotId) => {
    const cleanName = playerName.trim();
    const nowIso = new Date().toISOString();
    setSaveSlots((prev) =>
      prev.map((slot) =>
        slot.slotId === targetSlotId
          ? {
              slotId: targetSlotId,
              isOccupied: true,
              playerName: cleanName,
              currentLevelDisplayName: 'Santuário Exterior de Solis',
              playtimeSeconds: 0,
              lastSavedIso: nowIso,
              progressPercent: 1,
              aurumBalance: 250,
            }
          : slot
      )
    );
    setActiveSlotId(targetSlotId);
  };

  const handleSeedDemoSave = () => {
    const nowIso = new Date().toISOString();
    setSaveSlots((prev) =>
      prev.map((slot) =>
        slot.slotId === 1
          ? {
              slotId: 1,
              isOccupied: true,
              playerName: 'KIM',
              currentLevelDisplayName: 'Santuário Exterior de Solis',
              playtimeSeconds: 4920,
              lastSavedIso: nowIso,
              progressPercent: 34,
              aurumBalance: 1450,
            }
          : slot
      )
    );
    setActiveSlotId(1);
  };

  const handleClearAllSaves = () => {
    setSaveSlots(DEFAULT_SAVE_SLOTS);
    setActiveSlotId(1);
  };

  const togglePillar = (key: string) => {
    setApprovedPillars((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const scrollToSection = (view: SectionView, anchorId?: string) => {
    setActiveView(view);
    if (view === 'all' && anchorId) {
      requestAnimationFrame(() => {
        document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0907] text-[#EFE3C8] flex flex-col relative">
      {showVeins && (
        <div className="fixed inset-0 pointer-events-none z-0">
          <VeinsOverlay opacity={0.075} offsetX={16} offsetY={28} />
        </div>
      )}
      {/* Top Bar: Strict 3-Zone Contract */}
      <header className="sticky top-0 z-40 bg-[#0B0907]/92 backdrop-blur-xs border-b border-[#7A5E3B]/30">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveView('all');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-royal text-xl font-bold tracking-[0.22em] text-[#EFE3C8] whitespace-nowrap shrink-0"
          >
            MOLIMO
          </a>

          {/* Zone 2: 5 Concise Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs tracking-[0.14em] uppercase text-[#D8C7A4]" aria-label="Navegação principal">
            <button
              type="button"
              onClick={() => scrollToSection('main_menu')}
              className={`font-royal hover:text-[#EFE3C8] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'main_menu' ? 'text-[#E6D3A3] underline' : ''
              }`}
            >
              Main Menu
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('cutscene')}
              className={`font-royal hover:text-[#EFE3C8] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'cutscene' ? 'text-[#E6D3A3] underline' : ''
              }`}
            >
              Cutscene
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('world_map')}
              className={`font-royal hover:text-[#EFE3C8] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'world_map' ? 'text-[#E6D3A3] underline' : ''
              }`}
            >
              Mapa
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('sound_kit')}
              className={`font-royal hover:text-[#EFE3C8] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'sound_kit' ? 'text-[#E6D3A3] underline' : ''
              }`}
            >
              Sound Kit
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('hud')}
              className={`font-royal hover:text-[#EFE3C8] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'hud' ? 'text-[#E6D3A3] underline' : ''
              }`}
            >
              HUD
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('unity')}
              className={`font-royal hover:text-[#EFE3C8] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'unity' ? 'text-[#E6D3A3] underline' : ''
              }`}
            >
              Unity 6.5
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <PixelButton size="sm" variant="primary" sigil="diamond" onClick={() => setReviewModalOpen(true)}>
              Validar Pacote
            </PixelButton>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-10">
        {/* Minimalist Royal Hero Art Direction Header */}
        <section className="space-y-5">
          <div className="relative overflow-hidden bg-[#0B0907]/90 border-y border-[#C8A25A]/45 px-5 py-6 sm:px-8 sm:py-7">
            <DesolateBackdrop tone="ambient" align="right" />
            <div className="relative z-20 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              {/* Left Brand Emblem Lockup */}
              <div className="flex items-center gap-6">
                <div className="space-y-1.5">
                  <h1 className="font-royal text-2xl sm:text-3xl font-bold tracking-[0.3em] text-[#EFE3C8]">
                    MOLIMO
                  </h1>
                  <div className="flex items-center gap-2.5 text-[10px] sm:text-xs font-royal tracking-[0.22em] text-[#D8C7A4]">
                    <span className="h-px w-6 bg-[#C8A25A]/55" />
                    <span className="w-1 h-1 rotate-45 bg-[#E6D3A3]" />
                    <span>A LUZ ETERNA</span>
                    <span className="w-1 h-1 rotate-45 bg-[#E6D3A3]" />
                    <span className="h-px w-6 bg-[#C8A25A]/55" />
                  </div>
                </div>

                <span className="hidden sm:block w-px h-12 bg-[#7A5E3B]/45" aria-hidden="true" />

                <div className="space-y-1">
                  <div className="font-royal text-xs sm:text-sm tracking-[0.18em] text-[#E6D3A3]">
                    DESOLATE FUTURISTIC FANTASY · MINIMALIST ROYAL UI
                  </div>
                  <div className="text-[11px] font-royal tracking-[0.14em] text-[#A69578]">
                    SILHUETAS · BORDAS FINAS · ARTFACT THE VEINS · CUTSCENE SYSTEM
                  </div>
                </div>
              </div>

              {/* Right Philosophy Tag + Unity Specs */}
              <div className="flex flex-col lg:items-end gap-1.5">
                <div className="font-royal text-[11px] tracking-[0.2em] text-[#C8A25A]">
                  ARQUITETURA · MINIMALISMO · ATMOSFERA
                </div>
                <p className="text-xs text-[#D8C7A4] lg:text-right max-w-md">
                  Unity 6.5 (<code className="font-mono text-[#EFE3C8]">UI_Kit_Molimo_LulucaGamedev</code>) · 107 PNG · 11 .anim · 3 WAV · 71 C# · 3 Scenes · 15 Prefabs.
                </p>
              </div>
            </div>
          </div>

          {/* Workspace Toolbar: Minimalist Unboxed Tabs + Pixel Grid & Veins Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-[#7A5E3B]/25">
            <div className="flex flex-wrap items-center gap-1">
              {SECTION_TABS.map((tab) => (
                <ArchitecturalTabButton
                  key={tab.id}
                  active={activeView === tab.id}
                  onClick={() => setActiveView(tab.id)}
                >
                  {tab.label}
                </ArchitecturalTabButton>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <ArchitecturalTabButton
                active={showVeins}
                aria-pressed={showVeins}
                onClick={() => setShowVeins((v) => !v)}
              >
                {showVeins ? 'The Veins: Ativas' : 'The Veins: Ocultas'}
              </ArchitecturalTabButton>

              <ArchitecturalTabButton
                active={showGrid}
                aria-pressed={showGrid}
                onClick={() => setShowGrid((g) => !g)}
              >
                {showGrid ? 'Ocultar Grade' : 'Inspecionar Grade'}
              </ArchitecturalTabButton>
            </div>
          </div>
        </section>

        {/* Active Art Direction & Unity Package Modules */}
        <div className="space-y-16 relative z-10">
          {(activeView === 'all' || activeView === 'main_menu') && (
            <section id="sec-main-menu">
              <MainMenuProposal
                showGrid={showGrid}
                showVeins={showVeins}
                saveSlots={saveSlots}
                activeSlotId={activeSlotId}
                settings={settings}
                onUpdateSettings={setSettings}
                onSelectEmptySlotForNewGame={(slotId) => {
                  setActiveSlotId(slotId);
                  setActiveView('registration');
                }}
                onOverwriteSlotForNewGame={(slotId) => {
                  setActiveSlotId(slotId);
                  setActiveView('registration');
                }}
                onContinueFromSlot={(slotId) => {
                  if (slotId) setActiveSlotId(slotId);
                  setActiveView('hud');
                }}
                onSeedDemoSave={handleSeedDemoSave}
                onClearAllSaves={handleClearAllSaves}
                onOpenHud={() => setActiveView('hud')}
                onOpenLoading={() => setActiveView('cutscene')}
              />
            </section>
          )}

          {(activeView === 'all' || activeView === 'registration') && (
            <section id="sec-registration">
              <PlayerRegistrationProposal
                showGrid={showGrid}
                showVeins={showVeins}
                activeSlotId={activeSlotId}
                sessionPlayerName={sessionPlayerName}
                hasActiveSave={sessionHasSave}
                onBackToMainMenu={() => setActiveView('main_menu')}
                onConfirmNewGame={(playerName, slotId) => {
                  handleSaveIntoSlot(playerName, slotId ?? activeSlotId);
                  setActiveView('cutscene');
                }}
                onContinueExisting={() => setActiveView('hud')}
                onOpenSceneTab={(view) => setActiveView(view)}
              />
            </section>
          )}

          {(activeView === 'all' || activeView === 'cutscene') && (
            <section id="sec-cutscene">
              <CutsceneSystemProposal
                showGrid={showGrid}
                showVeins={showVeins}
                activePlayerName={sessionPlayerName}
                activeSlotId={activeSlotId}
                onCompleteToGameplay={() => setActiveView('hud')}
              />
            </section>
          )}

          {(activeView === 'all' || activeView === 'world_map') && (
            <section id="sec-world-map">
              <WorldMapProposal showGrid={showGrid} showVeins={showVeins} />
            </section>
          )}

          {(activeView === 'all' || activeView === 'transitions') && (
            <section id="sec-transitions">
              <TransitionCanvasProposal showGrid={showGrid} showVeins={showVeins} />
            </section>
          )}

          {(activeView === 'all' || activeView === 'sound_kit') && (
            <section id="sec-sound-kit">
              <SoundKitProposal showVeins={showVeins} />
            </section>
          )}

          {(activeView === 'all' || activeView === 'unity') && (
            <section id="sec-unity">
              <UnityPackageHub showVeins={showVeins} />
            </section>
          )}

          {(activeView === 'all' || activeView === 'hud') && (
            <section id="sec-hud">
              <HudProposal showGrid={showGrid} showVeins={showVeins} activePlayerName={sessionPlayerName} />
            </section>
          )}

          {(activeView === 'all' || activeView === 'inventory') && (
            <section id="sec-inventory">
              <InventoryProposal showGrid={showGrid} showVeins={showVeins} />
            </section>
          )}

          {(activeView === 'all' || activeView === 'equipment') && (
            <section id="sec-equipment">
              <EquipmentProposal showGrid={showGrid} showVeins={showVeins} />
            </section>
          )}

          {(activeView === 'all' || activeView === 'shop') && (
            <section id="sec-shop">
              <ShopProposal showGrid={showGrid} showVeins={showVeins} />
            </section>
          )}

          {(activeView === 'all' || activeView === 'system') && (
            <section id="sec-system">
              <PaletteAndComponents showGrid={showGrid} showVeins={showVeins} />
            </section>
          )}
        </div>
      </main>

      {/* Clean Quiet Footer */}
      <footer className="relative z-10 border-t border-[#7A5E3B]/25 bg-[#0B0907]/95 mt-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#A69578]">
          <span className="font-royal tracking-wider text-[#D8C7A4]">MOLIMO — A Luz Eterna · Unity 6.5 UI Kit (MolimoByLulucaGameDev)</span>
          <span>Desolate Futuristic Fantasy · Artfact The Veins · Cutscene System</span>
        </div>
      </footer>

      {/* Art Direction Sign-Off Checklist Modal */}
      {reviewModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#080605]/85 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-title"
        >
          <PixelPanel
            variant="ancestral"
            tabTitle="VALIDAÇÃO"
            veins={showVeins}
            veinsOpacity={0.04}
            veinsOffset={[45, 22]}
            className="w-full max-w-lg p-6 bg-[#0B0907]/96"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 id="review-title" className="font-royal text-base tracking-[0.14em] text-[#E6D3A3]">
                CHECKLIST DE DIREÇÃO ARTÍSTICA
              </h2>
              <ArchitecturalTabButton onClick={() => setReviewModalOpen(false)}>
                Fechar
              </ArchitecturalTabButton>
            </div>

            <PixelDivider className="my-4" />

            <p className="text-xs sm:text-sm text-[#D8C7A4] mb-4 leading-relaxed">
              Valide os seis pilares da identidade visual <strong>Desolate Futuristic Fantasy — Minimalist Royal UI</strong>:
            </p>

            <div className="divide-y divide-[#7A5E3B]/20 border-y border-[#7A5E3B]/25">
              {[
                { key: 'hud', label: '01. HUD & Diálogo sobre o cenário atmosférico desolado' },
                { key: 'inventory', label: '02. Inventário leve com contornos finos de 1px' },
                { key: 'equipment', label: '03. Silhueta da Guardiã e encaixes de Equipamento' },
                { key: 'shop', label: '04. Loja minimalista e Janela de Confirmação' },
                { key: 'palette', label: '05. Cutscene System (sem barras de loading visíveis)' },
                { key: 'borders', label: '06. Artfact The Veins restaurado & botões de silhueta' },
              ].map((item) => {
                const checked = approvedPillars[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => togglePillar(item.key)}
                    className="w-full flex items-center justify-between gap-3 px-2 py-2.5 hover:bg-[#C8A25A]/[0.05] text-left cursor-pointer"
                  >
                    <span className="text-xs text-[#EFE3C8]">{item.label}</span>
                    <span
                      className={`font-royal text-[10px] tracking-[0.14em] uppercase px-2 py-0.5 border ${
                        checked
                          ? 'bg-[#212A18]/80 text-[#CFE0B4] border-[#5B6E43]/70'
                          : 'bg-transparent text-[#A69578] border-[#5B4732]/60'
                      }`}
                    >
                      {checked ? 'Aprovado' : 'Rever'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <PixelButton variant="secondary" size="sm" onClick={() => setReviewModalOpen(false)}>
                Continuar Análise
              </PixelButton>
              <PixelButton variant="primary" size="sm" sigil="diamond" onClick={() => setReviewModalOpen(false)}>
                Concluir Revisão
              </PixelButton>
            </div>
          </PixelPanel>
        </div>
      )}
    </div>
  );
}
