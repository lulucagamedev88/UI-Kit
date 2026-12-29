import React, { useState } from 'react';
import {
  CATEGORY_LABELS,
  ITEMS_BY_ID,
  RARITY_ACCENT,
  RARITY_LABELS,
} from '../data/molimoData';
import { InventoryEntry, ShopStockEntry } from '../types/molimo';
import { audioManager } from '../utils/audioManager';
import { SciFiButton } from './SciFiButton';

interface ShopViewProps {
  aurum: number;
  stock: ShopStockEntry[];
  inventory: InventoryEntry[];
  onBuy: (itemId: string) => void;
  onSell: (itemId: string) => void;
}

export const ShopView: React.FC<ShopViewProps> = ({
  aurum,
  stock,
  inventory,
  onBuy,
  onSell,
}) => {
  const [mode, setMode] = useState<'buy' | 'sell'>('buy');
  const [selectedId, setSelectedId] = useState<string | null>(
    stock[0]?.itemId ?? null
  );

  const list =
    mode === 'buy'
      ? stock.map((s) => ({ itemId: s.itemId, count: s.stock }))
      : inventory.map((i) => ({ itemId: i.itemId, count: i.quantity }));

  const activeEntry =
    list.find((e) => e.itemId === selectedId) ?? list[0] ?? null;
  const activeItem = activeEntry ? ITEMS_BY_ID[activeEntry.itemId] : null;
  const activePrice = activeItem
    ? mode === 'buy'
      ? activeItem.price
      : Math.round(activeItem.price * activeItem.sellMultiplier)
    : 0;
  const canTransact =
    activeItem &&
    activeEntry &&
    (mode === 'buy'
      ? activeEntry.count > 0 && aurum >= activePrice
      : activeEntry.count > 0);

  return (
    <div className="mx-auto flex h-full w-full max-w-6xl flex-col gap-4 p-4 sm:p-6">
      {/* Header: Mode toggle + Aurum */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#5B4732]/60 pb-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              audioManager.playSelect();
              setMode('buy');
            }}
            className={`cursor-pointer border px-4 py-1.5 font-display text-xs font-semibold tracking-[0.16em] uppercase clip-chamfer-sm ${
              mode === 'buy'
                ? 'border-[#EFE3C8] bg-[#E6D3A3] text-[#110E0B]'
                : 'border-[#5B4732]/60 bg-[#1D1712] text-[#D8C7A4]'
            }`}
          >
            Comprar
          </button>
          <button
            type="button"
            onClick={() => {
              audioManager.playSelect();
              setMode('sell');
            }}
            className={`cursor-pointer border px-4 py-1.5 font-display text-xs font-semibold tracking-[0.16em] uppercase clip-chamfer-sm ${
              mode === 'sell'
                ? 'border-[#EFE3C8] bg-[#E6D3A3] text-[#110E0B]'
                : 'border-[#5B4732]/60 bg-[#1D1712] text-[#D8C7A4]'
            }`}
          >
            Vender (60%)
          </button>
        </div>

        <div className="flex items-center gap-2 border border-[#C8A25A]/70 bg-[#17130F] px-3.5 py-1.5 clip-chamfer-sm">
          <img
            src="/Art/Icons/icon_aurum_coin.png"
            alt="Aurum"
            className="h-4 w-4 object-contain"
          />
          <span className="font-mono-tab text-sm font-semibold text-[#E6D3A3]">
            {aurum.toLocaleString('pt-PT')}
          </span>
          <span className="font-mono-tab text-[10px] tracking-[0.16em] text-[#A69578] uppercase">
            Aurum
          </span>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[1fr_340px]">
        <div className="overflow-y-auto border border-[#7A5E3B]/60 bg-[#14110E]/92 p-3 clip-scifi">
          <div className="space-y-1.5">
            {list.length === 0 ? (
              <div className="py-14 text-center text-xs text-[#A69578]">
                {mode === 'sell'
                  ? 'Não possui itens na mochila para venda.'
                  : 'Stock esgotado.'}
              </div>
            ) : (
              list.map((entry) => {
                const item = ITEMS_BY_ID[entry.itemId];
                if (!item) return null;
                const price =
                  mode === 'buy'
                    ? item.price
                    : Math.round(item.price * item.sellMultiplier);
                const selected = activeItem?.itemId === item.itemId;
                return (
                  <button
                    key={item.itemId}
                    type="button"
                    onClick={() => {
                      audioManager.playSelect();
                      setSelectedId(item.itemId);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 border px-3.5 py-2.5 text-left transition-colors clip-chamfer-sm ${
                      selected
                        ? 'border-[#EFE3C8] bg-[#282119]'
                        : 'border-[#5B4732]/50 bg-[#17130F]/90 hover:border-[#C8A25A]'
                    } ${entry.count === 0 ? 'opacity-50' : ''}`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={item.icon}
                        alt={item.displayName}
                        className="h-10 w-10 shrink-0 object-contain"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-semibold text-[#EFE3C8]">
                          {item.displayName}
                        </p>
                        <p className="font-mono-tab text-[10px] text-[#A69578]">
                          {CATEGORY_LABELS[item.category]} ·{' '}
                          {mode === 'buy' ? 'Stock' : 'Qtd'}: {entry.count}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 font-mono-tab text-xs font-semibold text-[#E6D3A3]">
                      <img
                        src="/Art/Icons/icon_aurum_coin.png"
                        alt=""
                        aria-hidden="true"
                        className="h-3.5 w-3.5 object-contain"
                      />
                      <span>{price}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Transaction Inspector */}
        <div className="flex flex-col justify-between border border-[#7A5E3B]/75 bg-[#17130F]/95 p-5 clip-scifi">
          {activeItem && activeEntry ? (
            <>
              <div>
                <div className="flex items-center gap-3.5">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-[#7A5E3B]/70 bg-[#0D0B09] clip-chamfer-sm">
                    <img
                      src={activeItem.icon}
                      alt={activeItem.displayName}
                      className="h-12 w-12 object-contain"
                    />
                  </div>
                  <div>
                    <span
                      className="font-mono-tab text-[10px] tracking-[0.16em] uppercase"
                      style={{ color: RARITY_ACCENT[activeItem.rarity] }}
                    >
                      {RARITY_LABELS[activeItem.rarity]}
                    </span>
                    <h3 className="font-display text-lg font-bold leading-tight text-[#EFE3C8]">
                      {activeItem.displayName}
                    </h3>
                  </div>
                </div>
                <p className="mt-4 text-xs leading-relaxed text-[#D8C7A4]">
                  {activeItem.description}
                </p>
                <div className="mt-4 space-y-1.5 border-t border-[#5B4732]/50 pt-3">
                  {activeItem.stats.map((s) => (
                    <div key={s.label} className="flex justify-between text-xs">
                      <span className="text-[#A69578]">{s.label}</span>
                      <span className="font-mono-tab font-semibold text-[#EFE3C8]">
                        {s.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 space-y-3 border-t border-[#5B4732]/50 pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#A69578]">
                    {mode === 'buy' ? 'Preço Unitário' : 'Valor de Venda'}
                  </span>
                  <span className="font-mono-tab text-sm font-semibold text-[#E6D3A3]">
                    {activePrice} Aurum
                  </span>
                </div>
                <SciFiButton
                  size="md"
                  variant="primary"
                  align="center"
                  disabled={!canTransact}
                  onClick={() =>
                    mode === 'buy'
                      ? onBuy(activeItem.itemId)
                      : onSell(activeItem.itemId)
                  }
                  className="w-full"
                >
                  {mode === 'buy'
                    ? activeEntry.count === 0
                      ? 'ESGOTADO'
                      : aurum < activePrice
                        ? 'AURUM INSUFICIENTE'
                        : 'COMPRAR'
                    : 'VENDER'}
                </SciFiButton>
              </div>
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-[#A69578]">
              Selecione um item para negociar.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
