import React, { useState } from 'react';
import { INVENTORY_ITEMS, MolimoItem, SHOP_STOCK } from '../data/molimoData';
import { ArchitecturalTabButton, PixelButton, PixelDivider, PixelPanel, PixelSlot } from './PixelFrame';
import { PixelAurumCoin, PixelItemSprite, PixelStatusIcon } from './PixelSprites';
import { VeinsOverlay } from './VeinsOverlay';

export const ShopProposal: React.FC<{ showGrid?: boolean; showVeins?: boolean }> = ({
  showGrid = false,
  showVeins = true,
}) => {
  const [mode, setMode] = useState<'buy' | 'sell'>('buy');
  const [balance, setBalance] = useState(1450);
  const [stock, setStock] = useState<MolimoItem[]>(SHOP_STOCK);
  const [sellBag, setSellBag] = useState<MolimoItem[]>(INVENTORY_ITEMS.slice(8, 14));
  const [selectedId, setSelectedId] = useState<string>(SHOP_STOCK[0].id);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const activeList = mode === 'buy' ? stock : sellBag;
  const selectedItem = activeList.find((i) => i.id === selectedId) || activeList[0] || null;

  const unitPrice = selectedItem
    ? mode === 'buy'
      ? selectedItem.price
      : Math.floor(selectedItem.price * 0.6)
    : 0;

  const canAfford = mode === 'sell' || balance >= unitPrice;
  const hasStock = selectedItem ? (mode === 'buy' ? (selectedItem.stock ?? 0) > 0 : selectedItem.quantity > 0) : false;

  const confirmTransaction = () => {
    if (!selectedItem) return;
    if (mode === 'buy' && canAfford && hasStock) {
      setBalance((b) => b - unitPrice);
      setStock((prev) =>
        prev.map((item) =>
          item.id === selectedItem.id ? { ...item, stock: Math.max(0, (item.stock ?? 1) - 1) } : item
        )
      );
      setNotice(`Adquirido: ${selectedItem.name} (-${unitPrice} Aurum)`);
    } else if (mode === 'sell' && hasStock) {
      setBalance((b) => b + unitPrice);
      setSellBag((prev) =>
        prev
          .map((item) =>
            item.id === selectedItem.id ? { ...item, quantity: item.quantity - 1 } : item
          )
          .filter((item) => item.quantity > 0)
      );
      setNotice(`Vendido: ${selectedItem.name} (+${unitPrice} Aurum)`);
    }
    setConfirmOpen(false);
    setTimeout(() => setNotice(null), 2600);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#7A5E3B]/25 pb-3">
        <div>
          <h3 className="font-royal text-xl text-[#EFE3C8] tracking-[0.12em]">04. LOJA &amp; CONFIRMAÇÃO</h3>
          <p className="text-xs sm:text-sm text-[#A69578] mt-0.5">
            Balcão minimalista em ouro antigo e obsidiana com alternância Comprar/Vender e janela de confirmação silenciosa.
          </p>
        </div>
        <div className="text-xs text-[#A69578]">Clique em &ldquo;Comprar&rdquo; ou &ldquo;Vender&rdquo; para avaliar o modal</div>
      </div>

      <PixelPanel
        variant="ancestral"
        tabTitle="LOJA"
        tabRight={
          <div className="flex items-center gap-1.5 font-mono text-xs text-[#EFE3C8] tabular-nums">
            <PixelStatusIcon kind="crest" size={13} className="text-[#E6D3A3]" />
            <span>{balance.toLocaleString('pt-PT')}</span>
          </div>
        }
        veins={showVeins}
        veinsOpacity={0.045}
        veinsOffset={[70, 50]}
        className="p-5 md:p-7 relative bg-[#0B0907]/90"
      >
        {showGrid && <div className="absolute inset-0 pixel-grid-overlay pointer-events-none z-20" />}

        {/* Top Merchant Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#7A5E3B]/25 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#0B0907]/85 border border-[#C8A25A]/50 molimo-chamfer-sm flex items-center justify-center shrink-0">
              <PixelAurumCoin size={18} />
            </div>
            <div>
              <h4 className="font-royal text-sm text-[#EFE3C8] tracking-[0.14em]">RELICÁRIO DO NÔMADE</h4>
              <div className="text-xs text-[#A69578]">Comerciante das Ruínas de Solis</div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <ArchitecturalTabButton
              active={mode === 'buy'}
              onClick={() => {
                setMode('buy');
                if (stock[0]) setSelectedId(stock[0].id);
              }}
            >
              Comprar
            </ArchitecturalTabButton>
            <ArchitecturalTabButton
              active={mode === 'sell'}
              onClick={() => {
                setMode('sell');
                if (sellBag[0]) setSelectedId(sellBag[0].id);
              }}
            >
              Vender
            </ArchitecturalTabButton>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Item List (Quiet hairline rows) */}
          <div className="lg:col-span-7 relative">
            <div className="relative z-10 divide-y divide-[#7A5E3B]/20 border-y border-[#7A5E3B]/25">
              {activeList.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#A69578]">
                  Nenhum item disponível para venda nesta aba.
                </div>
              ) : (
                activeList.map((item) => {
                  const isSelected = selectedItem?.id === item.id;
                  const price = mode === 'buy' ? item.price : Math.floor(item.price * 0.6);
                  const count = mode === 'buy' ? item.stock ?? 0 : item.quantity;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors cursor-pointer border-l-2 ${
                        isSelected
                          ? 'bg-[#E6D3A3]/[0.07] border-l-[#E6D3A3]'
                          : 'bg-transparent border-l-transparent hover:bg-[#C8A25A]/[0.04] hover:border-l-[#C8A25A]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <PixelSlot rarity={item.rarity} sizeClass="w-11 h-11 shrink-0">
                          <PixelItemSprite sprite={item.sprite} size={28} />
                        </PixelSlot>
                        <div className="min-w-0">
                          <div className="font-royal text-sm text-[#EFE3C8] truncate">{item.name}</div>
                          <div className="text-xs text-[#A69578]">
                            {item.category} · Estoque: <span className="font-mono tabular-nums">{count}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 font-mono text-sm tabular-nums shrink-0 pr-1">
                        <PixelAurumCoin size={13} />
                        <span className={mode === 'buy' && balance < price ? 'text-[#C76D5C]' : 'text-[#E6D3A3]'}>
                          {price}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Unboxed Transaction Inspector */}
          <div className="lg:col-span-5 relative lg:border-l lg:border-[#7A5E3B]/30 lg:pl-7 pt-1">
            <div className="relative z-10">
              {selectedItem ? (
                <>
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-[#0B0907]/85 border border-[#C8A25A]/45 molimo-chamfer-sm flex items-center justify-center shrink-0">
                      <PixelItemSprite sprite={selectedItem.sprite} size={40} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-royal text-base text-[#EFE3C8]">{selectedItem.name}</div>
                      <div className="text-xs text-[#C8A25A] mt-0.5">{selectedItem.rarity} · {selectedItem.category}</div>
                    </div>
                  </div>

                  <PixelDivider className="my-4" />

                  <p className="text-xs sm:text-sm text-[#D8C7A4] leading-relaxed">{selectedItem.description}</p>

                  <div className="mt-4 divide-y divide-[#7A5E3B]/20 border-y border-[#7A5E3B]/25 text-xs">
                    <div className="flex justify-between py-2">
                      <span className="text-[#A69578]">{mode === 'buy' ? 'Preço de Compra' : 'Valor de Retorno'}</span>
                      <span className="font-mono font-medium text-[#E6D3A3] tabular-nums">{unitPrice} Aurum</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-[#A69578]">Saldo após operação</span>
                      <span className="font-mono text-[#EFE3C8] tabular-nums">
                        {(mode === 'buy' ? balance - unitPrice : balance + unitPrice).toLocaleString('pt-PT')} Aurum
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-3">
                    <PixelButton
                      variant="primary"
                      sigil="diamond"
                      disabled={!canAfford || !hasStock}
                      onClick={() => setConfirmOpen(true)}
                      className="w-full"
                    >
                      {!hasStock
                        ? 'Esgotado'
                        : !canAfford
                        ? 'Aurum Insuficiente'
                        : mode === 'buy'
                        ? `Comprar (${unitPrice})`
                        : `Vender (${unitPrice})`}
                    </PixelButton>
                  </div>
                </>
              ) : (
                <div className="text-sm text-[#A69578]">Selecione um produto para negociar.</div>
              )}

              {notice && (
                <div className="mt-3 pt-2 border-t border-[#C8A25A]/45 font-royal text-xs text-[#EFE3C8]">
                  {notice}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Minimalist Confirmation Modal Overlay */}
        {confirmOpen && selectedItem && (
          <div
            className="absolute inset-0 z-30 bg-[#080605]/82 backdrop-blur-[2px] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
          >
            <PixelPanel
              variant="ancestral"
              tabTitle="CONFIRMAÇÃO"
              veins={showVeins}
              veinsOpacity={0.04}
              veinsOffset={[25, 35]}
              className="w-full max-w-md p-6 bg-[#0D0B09]/96"
            >
              <h5 id="confirm-modal-title" className="font-royal text-base tracking-[0.14em] text-[#E6D3A3]">
                {mode === 'buy' ? 'DESEJA CONTINUAR?' : 'CONFIRMAR VENDA'}
              </h5>
              <PixelDivider className="my-3" />
              <div className="flex items-center gap-4 my-4">
                <PixelSlot rarity={selectedItem.rarity} sizeClass="w-14 h-14 shrink-0">
                  <PixelItemSprite sprite={selectedItem.sprite} size={34} />
                </PixelSlot>
                <div className="text-xs sm:text-sm text-[#D8C7A4] leading-relaxed">
                  Deseja {mode === 'buy' ? 'adquirir' : 'vender'}{' '}
                  <strong className="text-[#EFE3C8]">{selectedItem.name}</strong> por{' '}
                  <strong className="font-mono text-[#E6D3A3]">{unitPrice} Aurum</strong>?
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <PixelButton variant="secondary" size="sm" onClick={() => setConfirmOpen(false)}>
                  Não
                </PixelButton>
                <PixelButton variant="primary" size="sm" sigil="diamond" onClick={confirmTransaction}>
                  Sim
                </PixelButton>
              </div>
            </PixelPanel>
          </div>
        )}
      </PixelPanel>
    </div>
  );
};
