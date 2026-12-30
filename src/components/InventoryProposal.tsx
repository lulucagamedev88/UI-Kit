import React, { useState } from 'react';
import { INVENTORY_ITEMS, ItemCategory, MolimoItem } from '../data/molimoData';
import { ArchitecturalTabButton, PixelButton, PixelDivider, PixelPanel, PixelSlot } from './PixelFrame';
import { PixelAurumCoin, PixelItemSprite, PixelStatusIcon } from './PixelSprites';
import { VeinsOverlay } from './VeinsOverlay';

const CATEGORIES: ItemCategory[] = ['Todos', 'Armas', 'Escudos', 'Armaduras', 'Relíquias', 'Consumíveis'];
const TOTAL_SLOTS = 20;

export const InventoryProposal: React.FC<{ showGrid?: boolean; showVeins?: boolean }> = ({
  showGrid = false,
  showVeins = true,
}) => {
  const [category, setCategory] = useState<ItemCategory>('Todos');
  const [selectedId, setSelectedId] = useState<string>(INVENTORY_ITEMS[0].id);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredItems =
    category === 'Todos'
      ? INVENTORY_ITEMS
      : INVENTORY_ITEMS.filter((item) => item.category === category);

  const selectedItem: MolimoItem =
    filteredItems.find((i) => i.id === selectedId) || filteredItems[0] || INVENTORY_ITEMS[0];

  const handleAction = (verb: string) => {
    setFeedback(`${verb}: ${selectedItem.name}`);
    setTimeout(() => setFeedback(null), 2200);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#7A5E3B]/25 pb-3">
        <div>
          <h3 className="font-royal text-xl text-[#EFE3C8] tracking-[0.12em]">02. INVENTÁRIO</h3>
          <p className="text-xs sm:text-sm text-[#A69578] mt-0.5">
            Grelha aérea com contornos finos de 1px em ouro antigo, barra de deslocamento mínima e inspetor tático despojado.
          </p>
        </div>
        <div className="font-mono text-xs text-[#C8A25A] tabular-nums">
          {INVENTORY_ITEMS.length} / {TOTAL_SLOTS} espaços
        </div>
      </div>

      <PixelPanel
        variant="ancestral"
        tabTitle="INVENTÁRIO"
        tabRight={
          <div className="flex items-center gap-1.5 font-mono text-xs text-[#EFE3C8] tabular-nums">
            <PixelStatusIcon kind="crest" size={13} className="text-[#E6D3A3]" />
            <span>1.450</span>
          </div>
        }
        veins={showVeins}
        veinsOpacity={0.045}
        veinsOffset={[24, 16]}
        className="p-5 md:p-7 relative bg-[#0B0907]/90"
      >
        {showGrid && <div className="absolute inset-0 pixel-grid-overlay pointer-events-none z-20" />}

        {/* Header & Category Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#7A5E3B]/25 mb-6">
          <div className="flex items-center gap-2.5">
            <PixelStatusIcon kind="crest" size={13} className="text-[#C8A25A]" />
            <h4 className="font-royal text-sm text-[#EFE3C8] tracking-[0.16em]">MOCHILA REAL DA GUARDIÃ</h4>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {CATEGORIES.map((cat) => (
              <ArchitecturalTabButton
                key={cat}
                active={category === cat}
                onClick={() => {
                  setCategory(cat);
                  const firstMatch =
                    cat === 'Todos' ? INVENTORY_ITEMS[0] : INVENTORY_ITEMS.find((i) => i.category === cat);
                  if (firstMatch) setSelectedId(firstMatch.id);
                }}
              >
                {cat}
              </ArchitecturalTabButton>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: 5x4 Minimalist Slot Grid */}
          <div className="lg:col-span-7 relative p-2 pr-6">
            <div className="relative z-10 grid grid-cols-4 sm:grid-cols-5 gap-3 justify-items-center">
              {Array.from({ length: TOTAL_SLOTS }).map((_, index) => {
                const item = filteredItems[index];
                if (!item) {
                  return (
                    <PixelSlot key={`empty-${index}`} sizeClass="w-16 h-16">
                      <span className="w-1 h-1 rotate-45 bg-[#7A5E3B]/35" aria-hidden="true" />
                    </PixelSlot>
                  );
                }

                return (
                  <PixelSlot
                    key={item.id}
                    rarity={item.rarity}
                    quantity={item.quantity}
                    selected={selectedItem.id === item.id}
                    onClick={() => setSelectedId(item.id)}
                    label={item.name}
                    sizeClass="w-16 h-16"
                  >
                    <PixelItemSprite sprite={item.sprite} size={36} />
                  </PixelSlot>
                );
              })}
            </div>
            {/* Hairline Vertical Scrollbar Indicator */}
            <div
              aria-hidden="true"
              className="absolute top-2 bottom-2 right-1.5 w-[2px] bg-[#7A5E3B]/20"
            >
              <div className="w-full h-16 bg-[#C8A25A]/75" />
            </div>
          </div>

          {/* Right: Unboxed Selected Item Inspector */}
          <div className="lg:col-span-5 relative lg:border-l lg:border-[#7A5E3B]/30 lg:pl-7 pt-2">
            <div className="relative z-10">
              <div className="flex items-start gap-4">
                <div className="w-18 h-18 bg-[#0B0907]/85 border border-[#C8A25A]/45 molimo-chamfer-sm flex items-center justify-center shrink-0">
                  <PixelItemSprite sprite={selectedItem.sprite} size={46} />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="font-royal text-base text-[#EFE3C8] tracking-wide leading-snug">{selectedItem.name}</div>
                  <div className="flex items-center gap-2 text-xs text-[#A69578]">
                    <span>{selectedItem.category}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        selectedItem.rarity === 'Sagrado'
                          ? 'text-[#E6D3A3]'
                          : selectedItem.rarity === 'Nobre'
                          ? 'text-[#C8A25A]'
                          : 'text-[#D8C7A4]'
                      }
                    >
                      {selectedItem.rarity}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-xs text-[#D8C7A4] pt-1 tabular-nums">
                    <PixelAurumCoin size={12} />
                    <span>Valor: {selectedItem.price}</span>
                  </div>
                </div>
              </div>

              <PixelDivider className="my-4" />

              <p className="text-xs sm:text-sm text-[#D8C7A4] leading-relaxed">{selectedItem.description}</p>

              {/* Attributes List (Hairline dividers instead of boxed container) */}
              <div className="mt-4 divide-y divide-[#7A5E3B]/20 border-y border-[#7A5E3B]/25">
                {selectedItem.stats.map((stat) => (
                  <div key={stat.label} className="flex items-center justify-between py-2 text-xs">
                    <span className="text-[#A69578]">{stat.label}</span>
                    <span className="font-mono font-medium text-[#EFE3C8] tabular-nums">{stat.value}</span>
                  </div>
                ))}
              </div>

              {/* Action Silhouette Buttons */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <PixelButton
                  variant="primary"
                  size="sm"
                  sigil="diamond"
                  onClick={() => handleAction(selectedItem.category === 'Consumíveis' ? 'Consumido' : 'Equipado')}
                >
                  {selectedItem.category === 'Consumíveis' ? 'Usar Item' : 'Equipar'}
                </PixelButton>
                <PixelButton
                  variant="secondary"
                  size="sm"
                  onClick={() => handleAction('Inspecionado')}
                >
                  Detalhes
                </PixelButton>
                <PixelButton
                  variant="danger"
                  size="sm"
                  onClick={() => handleAction('Marcado para descarte')}
                >
                  Descartar
                </PixelButton>
              </div>

              {feedback && (
                <div className="mt-3 pt-2 border-t border-[#C8A25A]/40 text-xs font-royal text-[#E6D3A3]">
                  {feedback}
                </div>
              )}
            </div>
          </div>
        </div>
      </PixelPanel>
    </div>
  );
};
