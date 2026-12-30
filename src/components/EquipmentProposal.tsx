import React, { useState } from 'react';
import { INITIAL_EQUIPMENT, INVENTORY_ITEMS, MolimoItem } from '../data/molimoData';
import { PixelButton, PixelDivider, PixelPanel, PixelSlot } from './PixelFrame';
import { PixelGuardianFullSilhouette, PixelItemSprite, PixelStatusIcon } from './PixelSprites';
import { VeinsOverlay } from './VeinsOverlay';

export const EquipmentProposal: React.FC<{ showGrid?: boolean; showVeins?: boolean }> = ({
  showGrid = false,
  showVeins = true,
}) => {
  const [slots, setSlots] = useState(INITIAL_EQUIPMENT);
  const [selectedSlotId, setSelectedSlotId] = useState<string>('Arma Principal');

  const selectedSlot = slots.find((s) => s.id === selectedSlotId) || slots[0];
  const leftSlots = slots.filter((s) => s.position === 'left');
  const rightSlots = slots.filter((s) => s.position === 'right');

  // Alternative items available in inventory for the active slot
  const compatibleItems = INVENTORY_ITEMS.filter(
    (item) => item.equipSlot === selectedSlot.id && item.id !== selectedSlot.item?.id
  );

  const equipAlternative = (item: MolimoItem) => {
    setSlots((prev) =>
      prev.map((slot) => (slot.id === selectedSlot.id ? { ...slot, item } : slot))
    );
  };

  // Compute aggregate stats from equipped pieces
  const equippedWeapon = slots.find((s) => s.id === 'Arma Principal')?.item;
  const attackScore = equippedWeapon?.id === 'espada-solsticio' ? 56 : equippedWeapon?.id === 'adaga-obsidiana' ? 29 : 48;
  const defenseScore = 112;
  const resonanceScore = 40;
  const speedScore = equippedWeapon?.id === 'espada-solsticio' ? '95%' : equippedWeapon?.id === 'adaga-obsidiana' ? '135%' : '118%';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#7A5E3B]/25 pb-3">
        <div>
          <h3 className="font-royal text-xl text-[#EFE3C8] tracking-[0.12em]">03. EQUIPAMENTO</h3>
          <p className="text-xs sm:text-sm text-[#A69578] mt-0.5">
            Silhueta central da Guardiã sob halo solar ancestral, rodeada por encaixes limpos e leitura direta de atributos.
          </p>
        </div>
        <div className="font-mono text-xs text-[#E6D3A3] tabular-nums">
          Herança de Marfim (5/8)
        </div>
      </div>

      <PixelPanel
        variant="ancestral"
        tabTitle="EQUIPAMENTO"
        tabRight={
          <span className="font-mono text-[11px] text-[#D8C7A4] tabular-nums">Herança de Marfim · 5/8</span>
        }
        veins={showVeins}
        veinsOpacity={0.045}
        veinsOffset={[52, 30]}
        className="p-5 md:p-7 relative bg-[#0B0907]/90"
      >
        {showGrid && <div className="absolute inset-0 pixel-grid-overlay pointer-events-none z-20" />}

        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#7A5E3B]/25 mb-6">
          <div className="flex items-center gap-2.5">
            <PixelStatusIcon kind="crest" size={13} className="text-[#C8A25A]" />
            <h4 className="font-royal text-sm text-[#EFE3C8] tracking-[0.16em]">ARSENAL REAL &amp; RELÍQUIAS</h4>
          </div>
          <span className="text-xs text-[#A69578]">Selecione qualquer encaixe para inspecionar ou trocar</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Paper-Doll Guardian Silhouette & Connected Slots */}
          <div className="lg:col-span-8 relative flex flex-col justify-between p-2">
            <div className="relative z-10 grid grid-cols-3 gap-4 items-center">
              {/* Left Column: Armor Slots */}
              <div className="space-y-4">
                {leftSlots.map((slot) => (
                  <div key={slot.id} className="flex items-center gap-3">
                    <PixelSlot
                      rarity={slot.item?.rarity}
                      selected={selectedSlotId === slot.id}
                      onClick={() => setSelectedSlotId(slot.id)}
                      label={slot.label}
                      sizeClass="w-14 h-14 shrink-0"
                    >
                      {slot.item && <PixelItemSprite sprite={slot.item.sprite} size={32} />}
                    </PixelSlot>
                    <div className="min-w-0 hidden sm:block">
                      <div className="font-royal text-xs text-[#E6D3A3] truncate">{slot.label}</div>
                      <div className="text-[11px] text-[#A69578] truncate">
                        {slot.item ? slot.item.name : 'Vazio'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Center: Guardian Full Silhouette with Circular Solar Halo (Unboxed with subtle corner marks) */}
              <div className="flex flex-col items-center justify-center py-2">
                <div className="relative px-6 py-4 flex items-center justify-center">
                  <span aria-hidden="true" className="absolute top-0 left-0 w-3 h-3 border-t border-l border-[#C8A25A]/45" />
                  <span aria-hidden="true" className="absolute top-0 right-0 w-3 h-3 border-t border-r border-[#C8A25A]/45" />
                  <span aria-hidden="true" className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-[#C8A25A]/45" />
                  <span aria-hidden="true" className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-[#C8A25A]/45" />
                  <PixelGuardianFullSilhouette width={152} height={208} />
                </div>
                <span className="font-royal text-[10px] text-[#A69578] tracking-[0.18em] mt-2 text-center">
                  SILHUETA DA GUARDIÃ
                </span>
              </div>

              {/* Right Column: Weapon, Shield & Relics */}
              <div className="space-y-4">
                {rightSlots.map((slot) => (
                  <div key={slot.id} className="flex items-center justify-end gap-3">
                    <div className="min-w-0 text-right hidden sm:block">
                      <div className="font-royal text-xs text-[#E6D3A3] truncate">{slot.label}</div>
                      <div className="text-[11px] text-[#A69578] truncate">
                        {slot.item ? slot.item.name : 'Vazio'}
                      </div>
                    </div>
                    <PixelSlot
                      rarity={slot.item?.rarity}
                      selected={selectedSlotId === slot.id}
                      onClick={() => setSelectedSlotId(slot.id)}
                      label={slot.label}
                      sizeClass="w-14 h-14 shrink-0"
                    >
                      {slot.item && <PixelItemSprite sprite={slot.item.sprite} size={32} />}
                    </PixelSlot>
                  </div>
                ))}
              </div>
            </div>

            {/* Aggregate Stats Strip (Minimalist hairline dividers) */}
            <div className="relative z-10 mt-6 pt-4 border-t border-[#7A5E3B]/25 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Ataque', value: String(attackScore) },
                { label: 'Defesa', value: String(defenseScore) },
                { label: 'Ressonância', value: String(resonanceScore) },
                { label: 'Agilidade', value: speedScore },
              ].map((st) => (
                <div key={st.label} className="border-l border-[#7A5E3B]/35 pl-3 py-1">
                  <div className="text-[10px] font-royal tracking-[0.14em] uppercase text-[#A69578]">{st.label}</div>
                  <div className="font-mono text-base font-medium text-[#EFE3C8] tabular-nums mt-0.5">{st.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Unboxed Inspector & Quick Swap */}
          <div className="lg:col-span-4 relative lg:border-l lg:border-[#7A5E3B]/30 lg:pl-7 pt-2 flex flex-col justify-between">
            <div className="relative z-10">
              <div className="text-[10px] font-royal tracking-[0.16em] uppercase text-[#A69578]">Encaixe Selecionado</div>
              <div className="font-royal text-lg text-[#E6D3A3] tracking-wide mt-0.5">{selectedSlot.label}</div>

              {selectedSlot.item ? (
                <div className="mt-4 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 bg-[#0B0907]/85 border border-[#C8A25A]/45 molimo-chamfer-sm flex items-center justify-center shrink-0">
                      <PixelItemSprite sprite={selectedSlot.item.sprite} size={40} />
                    </div>
                    <div>
                      <div className="font-royal text-base text-[#EFE3C8]">{selectedSlot.item.name}</div>
                      <div className="text-xs text-[#C8A25A]">{selectedSlot.item.rarity}</div>
                    </div>
                  </div>

                  <p className="text-xs text-[#D8C7A4] leading-relaxed">{selectedSlot.item.description}</p>

                  <div className="divide-y divide-[#7A5E3B]/20 border-y border-[#7A5E3B]/25">
                    {selectedSlot.item.stats.map((s) => (
                      <div key={s.label} className="flex justify-between py-2 text-xs">
                        <span className="text-[#A69578]">{s.label}</span>
                        <span className="font-mono text-[#EFE3C8] tabular-nums">{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-sm text-[#A69578]">Nenhum item equipado neste espaço.</p>
              )}

              {compatibleItems.length > 0 && (
                <>
                  <PixelDivider className="my-4" />
                  <div className="space-y-2.5">
                    <div className="text-[10px] font-royal tracking-[0.14em] uppercase text-[#A69578]">Alternativas na Mochila</div>
                    {compatibleItems.map((alt) => (
                      <div
                        key={alt.id}
                        className="flex items-center justify-between gap-2 py-2 border-b border-[#7A5E3B]/25"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <PixelItemSprite sprite={alt.sprite} size={24} />
                          <div className="min-w-0">
                            <div className="font-royal text-xs text-[#EFE3C8] truncate">{alt.name}</div>
                            <div className="text-[10px] text-[#A69578]">{alt.stats[0]?.label}: {alt.stats[0]?.value}</div>
                          </div>
                        </div>
                        <PixelButton size="sm" variant="secondary" sigil="chevron" onClick={() => equipAlternative(alt)}>
                          Trocar
                        </PixelButton>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </PixelPanel>
    </div>
  );
};
