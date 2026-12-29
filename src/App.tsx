import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  INITIAL_AURUM,
  INITIAL_EQUIPMENT,
  INITIAL_INVENTORY,
  INITIAL_SHOP_STOCK,
  ITEMS_BY_ID,
} from './data/molimoData';
import {
  EquipmentSlotType,
  GameplayTab,
  InventoryEntry,
  MolimoSettingsData,
  SaveSlotData,
  SceneId,
  ShopStockEntry,
} from './types/molimo';
import { audioManager } from './utils/audioManager';
import {
  loadSaveSlots,
  loadSettings,
  persistSaveSlots,
  persistSettings,
} from './utils/storage';
import { MainMenu } from './components/MainMenu';
import { SaveSlotPanel } from './components/SaveSlotPanel';
import { PlayerRegistration } from './components/PlayerRegistration';
import { CutscenePlayer } from './components/CutscenePlayer';
import { SettingsPanel } from './components/SettingsPanel';
import { CreditsPanel } from './components/CreditsPanel';
import { ConfirmModal } from './components/ConfirmModal';
import { PauseMenu } from './components/PauseMenu';
import { CompactHUDWidget, HUDShowcase } from './components/CompactHUD';
import { InventoryView } from './components/InventoryView';
import { EquipmentView } from './components/EquipmentView';
import { ShopView } from './components/ShopView';
import { WorldMapView } from './components/WorldMapView';
import { VeinsTransition } from './components/VeinsTransition';
import { Pause, Menu } from 'lucide-react';

const GAMEPLAY_TABS: { id: GameplayTab; label: string }[] = [
  { id: 'hud', label: 'HUD' },
  { id: 'inventory', label: 'INVENTÁRIO' },
  { id: 'equipment', label: 'EQUIPAMENTO' },
  { id: 'shop', label: 'LOJA' },
  { id: 'map', label: 'MAPA' },
];

export function App() {
  const [scene, setScene] = useState<SceneId>('main_menu');
  const [gameplayTab, setGameplayTab] = useState<GameplayTab>('hud');
  const [transitioning, setTransitioning] = useState(false);

  // Persistent save slots & settings
  const [slots, setSlots] = useState<SaveSlotData[]>(() => loadSaveSlots());
  const [settings, setSettings] = useState<MolimoSettingsData>(() => {
    const s = loadSettings();
    audioManager.setVolumes(s.masterVolume, s.uiVolume);
    return s;
  });
  const [activeSlotId, setActiveSlotId] = useState<number | null>(null);
  const [pendingSlotId, setPendingSlotId] = useState<number>(1);
  const [playerName, setPlayerName] = useState<string>('Kim');

  // Modals
  const [showSettings, setShowSettings] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [quitNotice, setQuitNotice] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  // Compact HUD state
  const maxHp = 100;
  const maxStamina = 100;
  const maxXp = 100;
  const [hp, setHp] = useState(78);
  const [trailHp, setTrailHp] = useState(78);
  const [hpFlash, setHpFlash] = useState<'none' | 'damage' | 'heal'>('none');
  const [stamina, setStamina] = useState(62);
  const [xp, setXp] = useState(65);
  const [level, setLevel] = useState(12);
  const [xpFlashing, setXpFlashing] = useState(false);
  const [dialogue, setDialogue] = useState<{
    speaker: string;
    line: string;
  } | null>(null);

  const trailTimer = useRef<number | null>(null);
  const flashTimer = useRef<number | null>(null);
  const lastConsumeRef = useRef<number>(0);

  // Economy / Inventory / Equipment / Shop
  const [aurum, setAurum] = useState<number>(INITIAL_AURUM);
  const [inventory, setInventory] = useState<InventoryEntry[]>(() =>
    INITIAL_INVENTORY.map((i) => ({ ...i }))
  );
  const [equipped, setEquipped] = useState<
    Partial<Record<EquipmentSlotType, string>>
  >(() => ({ ...INITIAL_EQUIPMENT }));
  const [shopStock, setShopStock] = useState<ShopStockEntry[]>(() =>
    INITIAL_SHOP_STOCK.map((s) => ({ ...s }))
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  // Silent Veins transition between major screens (zero audio per README)
  const navigateWithTransition = useCallback((action: () => void) => {
    setTransitioning(true);
    window.setTimeout(() => {
      action();
      window.setTimeout(() => {
        setTransitioning(false);
      }, 90);
    }, 260);
  }, []);

  // Stamina auto-recovery matching MolimoStaminaBar.cs (650ms delay, +2 per 650ms)
  useEffect(() => {
    if (scene !== 'gameplay' || isPaused) return;
    const interval = window.setInterval(() => {
      if (Date.now() - lastConsumeRef.current < 650) return;
      setStamina((curr) => (curr < maxStamina ? Math.min(maxStamina, curr + 2) : curr));
    }, 650);
    return () => window.clearInterval(interval);
  }, [scene, isPaused]);

  // Playtime tracker for active slot
  useEffect(() => {
    if (scene !== 'gameplay' || isPaused || !activeSlotId) return;
    const interval = window.setInterval(() => {
      setSlots((prev) => {
        const next = prev.map((slot) =>
          slot.slotId === activeSlotId && slot.isOccupied
            ? {
                ...slot,
                playtimeSeconds: slot.playtimeSeconds + 5,
                aurumBalance: aurum,
              }
            : slot
        );
        persistSaveSlots(next);
        return next;
      });
    }, 5000);
    return () => window.clearInterval(interval);
  }, [scene, isPaused, activeSlotId, aurum]);

  // Keyboard Escape handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showQuitConfirm) {
        setShowQuitConfirm(false);
      } else if (showSettings) {
        setShowSettings(false);
      } else if (showCredits) {
        setShowCredits(false);
      } else if (scene === 'gameplay') {
        if (dialogue && !isPaused) {
          audioManager.playExit();
          setDialogue(null);
        } else {
          setIsPaused((p) => {
            if (!p) audioManager.playEnter();
            else audioManager.playExit();
            return !p;
          });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showQuitConfirm, showSettings, showCredits, scene, isPaused, dialogue]);

  // Health Bar Drain Logic (150ms fg, 120ms flash, 360ms hold, 500ms trail drain)
  const applyDamage = useCallback((amount: number) => {
    setHp((prev) => {
      const next = Math.max(0, prev - amount);
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
      setHpFlash('damage');
      flashTimer.current = window.setTimeout(() => setHpFlash('none'), 120);

      if (trailTimer.current) window.clearTimeout(trailTimer.current);
      trailTimer.current = window.setTimeout(() => {
        setTrailHp(next);
      }, 360);
      return next;
    });
  }, []);

  const applyHeal = useCallback((amount: number) => {
    setHp((prev) => {
      const next = Math.min(maxHp, prev + amount);
      setTrailHp((t) => Math.max(t, next));
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
      setHpFlash('heal');
      flashTimer.current = window.setTimeout(() => setHpFlash('none'), 120);
      return next;
    });
  }, []);

  const consumeStamina = useCallback((amount: number) => {
    lastConsumeRef.current = Date.now();
    setStamina((prev) => Math.max(0, prev - amount));
  }, []);

  const restoreStamina = useCallback((amount: number) => {
    setStamina((prev) => Math.min(maxStamina, prev + amount));
  }, []);

  const addXP = useCallback((amount: number) => {
    setXp((prev) => {
      const total = prev + amount;
      if (total >= maxXp) {
        const gainedLevels = Math.floor(total / maxXp);
        setLevel((lvl) => lvl + gainedLevels);
        setXpFlashing(true);
        window.setTimeout(() => setXpFlashing(false), 550);
        showToast(`Subiu para Nível ${level + gainedLevels}`);
      }
      return total % maxXp;
    });
  }, [level, showToast]);

  const toggleDialogue = useCallback(() => {
    setDialogue((curr) =>
      curr
        ? null
        : {
            speaker: 'Guardiã de Molimo',
            line: '{player}, as veias de ouro sob o Santuário Interior ainda pulsam. Leve o Fragmento de Luz Eterna até à Galeria das Cinzas.',
          }
    );
  }, []);

  // Save slot handlers
  const hasValidSave = slots.some((s) => s.isOccupied);

  const handleSelectSlot = (slotId: number) => {
    const slot = slots.find((s) => s.slotId === slotId);
    if (!slot) return;
    if (slot.isOccupied) {
      setActiveSlotId(slot.slotId);
      setPlayerName(slot.playerName);
      setAurum(slot.aurumBalance);
      navigateWithTransition(() => {
        setGameplayTab('hud');
        setScene('gameplay');
      });
    } else {
      setPendingSlotId(slotId);
      navigateWithTransition(() => {
        setScene('registration');
      });
    }
  };

  const handleDeleteSlot = (slotId: number) => {
    setSlots((prev) => {
      const next = prev.map((s) =>
        s.slotId === slotId
          ? {
              ...s,
              isOccupied: false,
              playerName: '',
              playtimeSeconds: 0,
              lastSavedIso: '',
              progressPercent: 0,
              aurumBalance: INITIAL_AURUM,
            }
          : s
      );
      persistSaveSlots(next);
      return next;
    });
    if (activeSlotId === slotId) setActiveSlotId(null);
    showToast(`Slot 0${slotId} apagado.`);
  };

  const handleConfirmName = (name: string) => {
    setPlayerName(name);
    setActiveSlotId(pendingSlotId);
    setSlots((prev) => {
      const next = prev.map((s) =>
        s.slotId === pendingSlotId
          ? {
              ...s,
              isOccupied: true,
              playerName: name,
              lastSavedIso: new Date().toISOString(),
              progressPercent: 5,
              playtimeSeconds: 0,
              aurumBalance: INITIAL_AURUM,
            }
          : s
      );
      persistSaveSlots(next);
      return next;
    });
    navigateWithTransition(() => {
      setScene('cutscene');
    });
  };

  const handleContinue = () => {
    const latest = [...slots]
      .filter((s) => s.isOccupied)
      .sort((a, b) => (b.lastSavedIso || '').localeCompare(a.lastSavedIso || ''))[0];
    if (latest) {
      handleSelectSlot(latest.slotId);
    }
  };

  const handleApplySettings = (next: MolimoSettingsData) => {
    setSettings(next);
    persistSettings(next);
    audioManager.setVolumes(next.masterVolume, next.uiVolume);
    setShowSettings(false);
    showToast('Definições aplicadas.');
  };

  // Inventory / Equipment / Shop helpers
  const addItemToInventory = (itemId: string, qty = 1) => {
    setInventory((prev) => {
      const exists = prev.find((e) => e.itemId === itemId);
      if (exists) {
        return prev.map((e) =>
          e.itemId === itemId ? { ...e, quantity: e.quantity + qty } : e
        );
      }
      return [...prev, { itemId, quantity: qty }];
    });
  };

  const removeItemFromInventory = (itemId: string, qty = 1) => {
    setInventory((prev) =>
      prev
        .map((e) =>
          e.itemId === itemId ? { ...e, quantity: e.quantity - qty } : e
        )
        .filter((e) => e.quantity > 0)
    );
  };

  const handleUseConsumable = (itemId: string) => {
    const item = ITEMS_BY_ID[itemId];
    if (!item || !item.isConsumable) return;
    removeItemFromInventory(itemId, 1);
    restoreStamina(45);
    showToast(`${item.displayName} utilizado (+45 EN).`);
  };

  const handleEquipOrSwap = (itemId: string) => {
    const item = ITEMS_BY_ID[itemId];
    if (!item || item.equipSlot === EquipmentSlotType.None) return;
    const prevItemId = equipped[item.equipSlot];
    setEquipped((prev) => ({ ...prev, [item.equipSlot]: itemId }));
    removeItemFromInventory(itemId, 1);
    if (prevItemId) {
      addItemToInventory(prevItemId, 1);
    }
    showToast(`${item.displayName} equipado.`);
  };

  const handleBuyItem = (itemId: string) => {
    const item = ITEMS_BY_ID[itemId];
    const stockRow = shopStock.find((s) => s.itemId === itemId);
    if (!item || !stockRow || stockRow.stock <= 0 || aurum < item.price) return;
    setAurum((a) => a - item.price);
    setShopStock((prev) =>
      prev.map((s) =>
        s.itemId === itemId ? { ...s, stock: s.stock - 1 } : s
      )
    );
    addItemToInventory(itemId, 1);
    showToast(`Comprado: ${item.displayName}`);
  };

  const handleSellItem = (itemId: string) => {
    const item = ITEMS_BY_ID[itemId];
    const entry = inventory.find((e) => e.itemId === itemId);
    if (!item || !entry || entry.quantity <= 0) return;
    const refund = Math.round(item.price * item.sellMultiplier);
    removeItemFromInventory(itemId, 1);
    setAurum((a) => a + refund);
    setShopStock((prev) => {
      const exists = prev.find((s) => s.itemId === itemId);
      if (exists) {
        return prev.map((s) =>
          s.itemId === itemId ? { ...s, stock: s.stock + 1 } : s
        );
      }
      return [...prev, { itemId, stock: 1 }];
    });
    showToast(`Vendido: ${item.displayName} (+${refund} Aurum)`);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0D0B09] text-[#EFE3C8]">
      {scene === 'main_menu' && (
        <MainMenu
          hasValidSave={hasValidSave}
          onNewGame={() =>
            navigateWithTransition(() => setScene('save_slots'))
          }
          onContinue={handleContinue}
          onOpenSettings={() => setShowSettings(true)}
          onOpenCredits={() => setShowCredits(true)}
          onOpenQuit={() => setShowQuitConfirm(true)}
          onJumpToGameplay={() =>
            navigateWithTransition(() => {
              setGameplayTab('hud');
              setScene('gameplay');
            })
          }
        />
      )}

      {scene === 'save_slots' && (
        <SaveSlotPanel
          slots={slots}
          onSelectSlot={handleSelectSlot}
          onDeleteSlot={handleDeleteSlot}
          onBack={() =>
            navigateWithTransition(() => setScene('main_menu'))
          }
        />
      )}

      {scene === 'registration' && (
        <PlayerRegistration
          slotId={pendingSlotId}
          onConfirm={handleConfirmName}
          onCancel={() =>
            navigateWithTransition(() => setScene('save_slots'))
          }
        />
      )}

      {scene === 'cutscene' && (
        <CutscenePlayer
          playerName={playerName}
          onComplete={() =>
            navigateWithTransition(() => {
              setGameplayTab('hud');
              setScene('gameplay');
            })
          }
        />
      )}

      {scene === 'gameplay' && (
        <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#0D0B09]">
          {/* Ruins Backdrop */}
          <img
            src="/Art/Backgrounds/hud_ruins_backdrop.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0D0B09]/70 via-[#0D0B09]/40 to-[#0D0B09]/85" />

          {/* Top Bar: Persistent Compact HUD (Top-Left) + Module Tabs + Pause */}
          <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#5B4732]/55 bg-[#0D0B09]/72 px-4 py-2.5 backdrop-blur-sm">
            <CompactHUDWidget
              hp={hp}
              maxHp={maxHp}
              trailHp={trailHp}
              hpFlash={hpFlash}
              stamina={stamina}
              maxStamina={maxStamina}
              xp={xp}
              maxXp={maxXp}
              level={level}
              xpFlashing={xpFlashing}
              dialogue={dialogue}
              onDismissDialogue={() => setDialogue(null)}
            />

            {/* Chamfered Tab Navigation */}
            <nav
              className="flex flex-wrap items-center gap-1"
              aria-label="Módulos UI Kit"
            >
              {GAMEPLAY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    audioManager.playSelect();
                    setGameplayTab(tab.id);
                  }}
                  className={`cursor-pointer border px-3.5 py-2 font-display text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors clip-chamfer-sm ${
                    gameplayTab === tab.id
                      ? 'border-[#EFE3C8] bg-[#E6D3A3] text-[#110E0B]'
                      : 'border-[#5B4732]/65 bg-[#17130F]/90 text-[#D8C7A4] hover:border-[#C8A25A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            {/* Right controls: Aurum + Pause */}
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-1.5 border border-[#7A5E3B]/65 bg-[#17130F]/90 px-3 py-1.5 sm:flex clip-chamfer-sm">
                <img
                  src="/Art/Icons/icon_aurum_coin.png"
                  alt="Aurum"
                  className="h-3.5 w-3.5 object-contain"
                />
                <span className="font-mono-tab text-xs font-semibold text-[#E6D3A3]">
                  {aurum.toLocaleString('pt-PT')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioManager.playEnter();
                  setIsPaused(true);
                }}
                title="Pausar [ESC]"
                className="flex h-9 cursor-pointer items-center gap-1.5 border border-[#7A5E3B]/75 bg-[#1D1712]/90 px-3 font-display text-[10px] font-semibold tracking-[0.16em] text-[#EFE3C8] uppercase hover:border-[#EFE3C8] clip-chamfer-sm"
              >
                <Pause className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Pause</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  audioManager.playExit();
                  navigateWithTransition(() => setScene('main_menu'));
                }}
                title="Voltar ao Menu Principal"
                className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#5B4732]/70 bg-[#14110E]/90 text-[#D8C7A4] hover:border-[#C8A25A] hover:text-[#EFE3C8] clip-chamfer-sm"
              >
                <Menu className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Active Module Surface */}
          <main className="relative z-10 min-h-0 flex-1 overflow-hidden">
            {gameplayTab === 'hud' && (
              <HUDShowcase
                playerName={playerName}
                hp={hp}
                maxHp={maxHp}
                trailHp={trailHp}
                hpFlash={hpFlash}
                stamina={stamina}
                maxStamina={maxStamina}
                xp={xp}
                maxXp={maxXp}
                level={level}
                xpFlashing={xpFlashing}
                dialogue={dialogue}
                onDismissDialogue={() => setDialogue(null)}
                onDamage={applyDamage}
                onHeal={applyHeal}
                onConsumeStamina={consumeStamina}
                onRestoreStamina={restoreStamina}
                onAddXP={addXP}
                onToggleDialogue={toggleDialogue}
              />
            )}

            {gameplayTab === 'inventory' && (
              <InventoryView
                inventory={inventory}
                onUseConsumable={handleUseConsumable}
                onEquipItem={handleEquipOrSwap}
              />
            )}

            {gameplayTab === 'equipment' && (
              <EquipmentView
                equipped={equipped}
                inventory={inventory}
                onSwapEquipment={handleEquipOrSwap}
              />
            )}

            {gameplayTab === 'shop' && (
              <ShopView
                aurum={aurum}
                stock={shopStock}
                inventory={inventory}
                onBuy={handleBuyItem}
                onSell={handleSellItem}
              />
            )}

            {gameplayTab === 'map' && <WorldMapView />}
          </main>
        </div>
      )}

      {/* Overlays & Modals */}
      {isPaused && scene === 'gameplay' && !showSettings && !showQuitConfirm && (
        <PauseMenu
          playerName={playerName}
          slotId={activeSlotId}
          onResume={() => setIsPaused(false)}
          onOpenSettings={() => setShowSettings(true)}
          onReturnMainMenu={() => {
            setIsPaused(false);
            navigateWithTransition(() => setScene('main_menu'));
          }}
          onQuit={() => setShowQuitConfirm(true)}
        />
      )}

      {showSettings && (
        <SettingsPanel
          settings={settings}
          onApply={handleApplySettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showCredits && <CreditsPanel onClose={() => setShowCredits(false)} />}

      {showQuitConfirm && (
        <ConfirmModal
          title="Sair do Jogo?"
          message="Deseja encerrar a sessão atual de MOLIMO — A Luz Eterna?"
          confirmLabel="Sair"
          cancelLabel="Cancelar"
          danger
          onConfirm={() => {
            setShowQuitConfirm(false);
            setIsPaused(false);
            setQuitNotice(true);
          }}
          onCancel={() => setShowQuitConfirm(false)}
        />
      )}

      {quitNotice && (
        <ConfirmModal
          title="Sessão Encerrada"
          message="No navegador, o fecho automático da janela é bloqueado por segurança. Pode voltar ao Menu Principal quando desejar."
          confirmLabel="Voltar ao Menu"
          cancelLabel="Continuar"
          onConfirm={() => {
            setQuitNotice(false);
            navigateWithTransition(() => setScene('main_menu'));
          }}
          onCancel={() => setQuitNotice(false)}
        />
      )}

      {/* Transient Toast Notification */}
      {toast && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 border border-[#C8A25A] bg-[#14110E]/96 px-5 py-2 font-display text-xs tracking-[0.14em] text-[#EFE3C8] uppercase shadow-xl clip-chamfer-sm">
          {toast}
        </div>
      )}

      {/* Silent Veins Transition */}
      <VeinsTransition visible={transitioning} />
    </div>
  );
}

export default App;
