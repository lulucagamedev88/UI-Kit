import React, { useCallback, useEffect, useState } from 'react';
import { playUiSound } from '../audio/uiAudio';
import {
  BAG_ICON_SRC,
  INITIAL_EQUIPMENT,
  INVENTORY_ITEMS,
  LETTER_IMAGE_SRC,
  PALETTE_GROUPS,
  PALETTE_SWATCHES,
  type BagItemDef,
  type ItemCategory,
  type MolimoItem,
} from '../data/molimoData';
import { UNITY_INPUT_SYSTEM_BINDINGS, UNITY_UI_INPUT_ACTIONS_JSON } from '../input/gamepadController';
import {
  ArchTab,
  CodeBlock,
  MetricCard,
  MolimoButton,
  MolimoDivider,
  MolimoPanel,
  SectionHeader,
} from '../components/MolimoPrimitives';
import { useI18n } from '../i18n/translations';
import { downloadUnityPackage } from '../utils/downloadPackage';

/* ── INVENTORY ─────────────────────────────────────────────────────────────── */
const CATEGORIES: ItemCategory[] = ['Todos', 'Armas', 'Escudos', 'Armaduras', 'Relíquias', 'Consumíveis'];

export const InventoryView: React.FC<{ showGrid: boolean; showVeins: boolean }> = ({ showGrid, showVeins }) => {
  const { t } = useI18n();
  const [cat, setCat] = useState<ItemCategory>('Todos');
  const [selectedId, setSelectedId] = useState(INVENTORY_ITEMS[0].id);
  const [hasSelected, setHasSelected] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = cat === 'Todos' ? INVENTORY_ITEMS : INVENTORY_ITEMS.filter((i) => i.category === cat);
  const selected = filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? INVENTORY_ITEMS[0];

  useEffect(() => {
    const onGamepadCmd = (ev: Event) => {
      const detail = (ev as CustomEvent<{ type: string }>).detail;
      if (!detail) return;
      if (detail.type === 'LB' || detail.type === 'RB') {
        playUiSound('select');
        setCat((prev) => {
          const idx = CATEGORIES.indexOf(prev);
          const step = detail.type === 'RB' ? 1 : -1;
          return CATEGORIES[(idx + step + CATEGORIES.length) % CATEGORIES.length];
        });
      } else if (detail.type === 'Y') {
        playUiSound('select');
        setHasSelected(true);
        setFeedback(t.inventory.inspected(selected.name));
      } else if (detail.type === 'X') {
        playUiSound('exit');
        setHasSelected(true);
        setFeedback(t.inventory.discarded(selected.name));
      }
    };
    window.addEventListener('molimo-gamepad-cmd', onGamepadCmd);
    return () => window.removeEventListener('molimo-gamepad-cmd', onGamepadCmd);
  }, [selected, t.inventory]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader title={t.inventory.headerTitle} subtitle={t.inventory.headerSubtitle} trailing={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--gold)' }}>{t.inventory.slotsCount(INVENTORY_ITEMS.length)}</span>} />
      <MolimoPanel tabTitle={t.inventory.tabTitle} tabRight={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ivory)' }}>1.450 AURUM</span>} tier="ancestral" showVeins={showVeins}>
        <div className="split-2" style={{ position: 'relative' }}>
          {showGrid && <div className="pixel-grid-layer" />}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {CATEGORIES.map((c) => (
                <ArchTab key={c} gpId={`inv-cat-${c}`} active={cat === c} onClick={() => { playUiSound('select'); setCat(c); }}>
                  {t.inventory.categories[c]}
                </ArchTab>
              ))}
            </div>
            <MolimoDivider />
            <div className="inv-grid">
              {Array.from({ length: 20 }).map((_, idx) => {
                const item = filtered[idx];
                if (!item) return <div key={idx} className="slot-box inv-square empty"><span style={{ fontSize: 9, color: 'rgba(200,162,90,0.4)' }}>◇</span></div>;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-gp-id={`inv-slot-${item.id}`}
                    className={`slot-box inv-square ${item.rarity.toLowerCase()} ${hasSelected && selected.id === item.id ? 'selected' : ''}`}
                    onClick={() => { playUiSound('select'); setHasSelected(true); setSelectedId(item.id); setFeedback(null); }}
                  >
                    <img src={item.sprite} alt={item.name} className="pixelated" style={{ width: 40, height: 40, objectFit: 'contain' }} />
                    {item.quantity > 1 && <span className="slot-qty">{item.quantity}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ borderLeft: '1px solid rgba(122,94,59,0.32)', paddingLeft: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <div className="slot-box inv-square" style={{ width: 58, flexShrink: 0 }}>
                <img src={selected.sprite} alt={selected.name} className="pixelated" style={{ width: 38, height: 38, objectFit: 'contain' }} />
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 600, color: 'var(--ivory)' }}>{selected.name}</div>
                <div style={{ fontSize: 10, color: 'var(--gold)' }}>{t.inventory.categories[selected.category]} · {selected.rarity}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--parchment)' }}>{t.inventory.value}: {selected.price} Aurum</div>
              </div>
            </div>
            <p style={{ fontSize: 11, color: 'var(--parchment)', lineHeight: 1.5 }}>{selected.description}</p>
            <div>
              {selected.stats.map((st) => (
                <div key={st.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid rgba(122,94,59,0.2)', fontSize: 10 }}>
                  <span style={{ color: 'var(--sand)' }}>{st.label}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--ivory)' }}>{st.value}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <MolimoButton gpId="inv-act-use" compact variant="primary" diamond onClick={() => { playUiSound('enter'); setFeedback(selected.category === 'Consumíveis' ? t.inventory.consumed(selected.name) : t.inventory.equipped(selected.name)); }}>
                {selected.category === 'Consumíveis' ? t.inventory.useItem : t.inventory.equip}
              </MolimoButton>
              <MolimoButton gpId="inv-act-details" compact onClick={() => { playUiSound('select'); setFeedback(t.inventory.inspected(selected.name)); }}>{t.inventory.details}</MolimoButton>
              <MolimoButton gpId="inv-act-discard" compact variant="danger" onClick={() => { playUiSound('exit'); setFeedback(t.inventory.discarded(selected.name)); }}>{t.inventory.discard}</MolimoButton>
            </div>
            {feedback && <span style={{ fontFamily: 'var(--font-display)', fontSize: 10, color: 'var(--champagne)' }}>{feedback}</span>}
          </div>
        </div>
      </MolimoPanel>
    </div>
  );
};

/* ── EQUIPMENT ─────────────────────────────────────────────────────────────── */
const EQUIP_SLOT_ORDER: Array<'Escudo Ancestral' | 'Sacola' | 'Arma Principal'> = [
  'Escudo Ancestral',
  'Sacola',
  'Arma Principal',
];

export const EquipmentView: React.FC<{
  showGrid: boolean;
  showVeins: boolean;
  playerHp: number;
  onChangeHp: React.Dispatch<React.SetStateAction<number>>;
  bagItems: BagItemDef[];
  onConsumeHealthKit: () => void;
  active?: boolean;
}> = ({ showGrid, showVeins, playerHp, onChangeHp, bagItems, onConsumeHealthKit, active = true }) => {
  const { t } = useI18n();
  const [slots, setSlots] = useState(INITIAL_EQUIPMENT);
  const [selectedId, setSelectedId] = useState<'Escudo Ancestral' | 'Arma Principal' | 'Sacola'>('Arma Principal');
  const [hasSelected, setHasSelected] = useState(false);
  const [selectedBagId, setSelectedBagId] = useState<string | null>(null);
  const [letterOpen, setLetterOpen] = useState(false);
  const [letterZoomed, setLetterZoomed] = useState(false);
  const [bagNotice, setBagNotice] = useState<string | null>(null);

  const leftSlot = slots.find((s) => s.isLeft)!;
  const rightSlot = slots.find((s) => !s.isLeft)!;
  const activeEquipSlot = selectedId === 'Sacola' ? null : slots.find((s) => s.id === selectedId) ?? rightSlot;
  const compatible = activeEquipSlot
    ? INVENTORY_ITEMS.filter((i) => i.equipSlot === activeEquipSlot.id && i.id !== activeEquipSlot.item?.id)
    : [];
  const selectedBagItem = selectedBagId ? bagItems.find((b) => b.id === selectedBagId) ?? null : null;

  const weapon = rightSlot.item;
  const shield = leftSlot.item;
  const atk = weapon?.id === 'espada-solsticio' ? '56' : weapon?.id === 'adaga-obsidiana' ? '29' : '48';
  const def = shield?.id === 'escudo-bronze' ? '38' : '62';
  const spd = weapon?.id === 'espada-solsticio' ? '95%' : weapon?.id === 'adaga-obsidiana' ? '135%' : '118%';
  const isCritical = playerHp <= 25;
  const totalBagCount = bagItems.reduce((acc, item) => acc + item.quantity, 0);
  const slotLabel = (id: string, fallback: string) =>
    (t.equipment.slotLabels as Record<string, string>)[id] ?? fallback;
  const bagCategoryLabel = (cat: string) =>
    (t.inventory.categories as Record<string, string>)[cat] ?? cat;

  const handleBagItemClick = useCallback((item: BagItemDef) => {
    setSelectedBagId(item.id);
    setBagNotice(null);

    if (item.kind === 'letter') {
      playUiSound('enter');
      setLetterZoomed(false);
      setLetterOpen(true);
      return;
    }

    if (item.kind === 'health_kit') {
      if (playerHp <= 25) {
        playUiSound('enter');
        onChangeHp((hp) => Math.min(100, hp + 35));
        onConsumeHealthKit();
        setBagNotice(t.equipment.kitApplied);
      } else {
        playUiSound('exit');
        setBagNotice(t.equipment.kitNotCritical(playerHp));
      }
      return;
    }

    playUiSound('select');
    setBagNotice(t.equipment.bagInspectNotice(item.name));
  }, [onChangeHp, onConsumeHealthKit, playerHp, t.equipment]);

  useEffect(() => {
    if (!active) return;
    const onGamepadCmd = (ev: Event) => {
      const detail = (ev as CustomEvent<{ type: string }>).detail;
      if (!detail) return;

      if (detail.type === 'B' && letterOpen) {
        ev.preventDefault();
        playUiSound('exit');
        setLetterOpen(false);
        return;
      }

      if (letterOpen) {
        if (detail.type === 'Y') {
          playUiSound('select');
          setLetterZoomed((z) => !z);
        }
        return;
      }

      if (detail.type === 'LB' || detail.type === 'RB') {
        playUiSound('select');
        setHasSelected(true);
        setBagNotice(null);
        setSelectedId((prev) => {
          const idx = EQUIP_SLOT_ORDER.indexOf(prev);
          const step = detail.type === 'RB' ? 1 : -1;
          return EQUIP_SLOT_ORDER[(idx + step + EQUIP_SLOT_ORDER.length) % EQUIP_SLOT_ORDER.length];
        });
      } else if (detail.type === 'X') {
        if (selectedId === 'Sacola') {
          const target = selectedBagItem ?? bagItems[0];
          if (target) handleBagItemClick(target);
        } else if (activeEquipSlot && compatible.length > 0) {
          const nextAlt = compatible[0];
          playUiSound('enter');
          setHasSelected(true);
          setSlots((prev) => prev.map((s) => (s.id === activeEquipSlot.id ? { ...s, item: nextAlt } : s)));
          setBagNotice(t.equipment.quickSwapNotice(nextAlt.name, slotLabel(activeEquipSlot.id, activeEquipSlot.label)));
        }
      } else if (detail.type === 'Y') {
        playUiSound('enter');
        setHasSelected(true);
        setSelectedId((prev) => (prev === 'Sacola' ? 'Arma Principal' : 'Sacola'));
        setBagNotice(null);
      }
    };

    window.addEventListener('molimo-gamepad-cmd', onGamepadCmd);
    return () => window.removeEventListener('molimo-gamepad-cmd', onGamepadCmd);
  }, [active, activeEquipSlot, bagItems, compatible, handleBagItemClick, letterOpen, selectedBagItem, selectedId, t.equipment]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader
        title={t.equipment.headerTitle}
        subtitle={t.equipment.headerSubtitle}
        trailing={
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: isCritical ? 'var(--ruby-highlight)' : 'var(--champagne)' }}>
            KIM · {playerHp}/100 PV {isCritical ? t.equipment.criticalSuffix : ''}
          </span>
        }
      />
      <MolimoPanel tabTitle={t.equipment.tabTitle} tier="ancestral" showVeins={showVeins}>
        <div className="split-2-wide" style={{ position: 'relative' }}>
          {showGrid && <div className="pixel-grid-layer" />}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-evenly', alignItems: 'center', gap: 12 }}>
              {/* Lado Esquerdo: Apenas Escudo */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <button
                  type="button"
                  data-gp-id="equip-slot-shield"
                  className={`slot-box ${leftSlot.item?.rarity.toLowerCase() ?? ''} ${hasSelected && selectedId === leftSlot.id ? 'selected' : ''}`}
                  style={{ width: 52, height: 52 }}
                  onClick={() => { playUiSound('select'); setHasSelected(true); setSelectedId('Escudo Ancestral'); setBagNotice(null); }}
                >
                  {leftSlot.item && <img src={leftSlot.item.sprite} alt={leftSlot.label} className="pixelated" style={{ width: 32, height: 32 }} />}
                </button>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 8, letterSpacing: '1px', color: 'var(--sand)' }}>
                  {slotLabel(leftSlot.id, leftSlot.label).toUpperCase()}
                </span>
              </div>

              {/* Centro: Silhueta + Sacola em baixo (nem esquerda nem direita) */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <div style={{ textAlign: 'center' }}>
                  <img src="/assets/molimo/equip_guardian_diagram.png" alt="Silhueta da Guardiã" className="pixelated" style={{ width: 132, height: 175, objectFit: 'contain' }} />
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 8, letterSpacing: '1.5px', color: 'var(--sand)' }}>{t.equipment.guardian}</div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <button
                    type="button"
                    data-gp-id="equip-slot-bag"
                    className={`slot-box nobre ${hasSelected && selectedId === 'Sacola' ? 'selected' : ''}`}
                    style={{ width: 52, height: 52 }}
                    onClick={() => { playUiSound('enter'); setHasSelected(true); setSelectedId('Sacola'); setBagNotice(null); }}
                  >
                    <img src={BAG_ICON_SRC} alt={t.equipment.bag} referrerPolicy="no-referrer" style={{ width: 36, height: 36, objectFit: 'cover' }} />
                    <span className="slot-qty">{totalBagCount}</span>
                  </button>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 8, letterSpacing: '1px', color: 'var(--champagne)' }}>
                    {t.equipment.bag}
                  </span>
                </div>
              </div>

              {/* Lado Direito: Apenas Arma Principal */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <button
                  type="button"
                  data-gp-id="equip-slot-weapon"
                  className={`slot-box ${rightSlot.item?.rarity.toLowerCase() ?? ''} ${hasSelected && selectedId === rightSlot.id ? 'selected' : ''}`}
                  style={{ width: 52, height: 52 }}
                  onClick={() => { playUiSound('select'); setHasSelected(true); setSelectedId('Arma Principal'); setBagNotice(null); }}
                >
                  {rightSlot.item && <img src={rightSlot.item.sprite} alt={rightSlot.label} className="pixelated" style={{ width: 32, height: 32 }} />}
                </button>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 8, letterSpacing: '1px', color: 'var(--sand)' }}>
                  {slotLabel(rightSlot.id, rightSlot.label).toUpperCase()}
                </span>
              </div>
            </div>

            <MolimoDivider />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              <MetricCard label={t.equipment.attack} value={atk} />
              <MetricCard label={t.equipment.block} value={def} />
              <MetricCard label={t.equipment.health} value={`${playerHp} PV`} color={isCritical ? 'var(--ruby-highlight)' : 'var(--ivory)'} />
              <MetricCard label={t.equipment.agility} value={spd} color="var(--champagne)" />
            </div>
          </div>

          <div style={{ borderLeft: '1px solid rgba(122,94,59,0.32)', paddingLeft: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {selectedId === 'Sacola' ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 10, letterSpacing: '1.4px', color: 'var(--gold)' }}>
                    {t.equipment.bagTitle}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: isCritical ? 'var(--ruby-highlight)' : 'var(--sand)' }}>
                    {playerHp}/100 PV {isCritical ? `· ${t.hud.critical}` : ''}
                  </span>
                </div>
                <p style={{ fontSize: 10, color: 'var(--sand)', lineHeight: 1.45 }}>
                  {t.equipment.bagDesc}
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                  {bagItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      data-gp-id={`equip-bag-${item.id}`}
                      title={item.name}
                      className={`slot-box ${item.rarity.toLowerCase()} ${selectedBagItem?.id === item.id ? 'selected' : ''}`}
                      style={{ height: 52 }}
                      onClick={() => handleBagItemClick(item)}
                    >
                      <img
                        src={item.sprite}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        style={{ width: 32, height: 32, objectFit: 'cover' }}
                      />
                      {item.quantity > 1 && <span className="slot-qty">{item.quantity}</span>}
                    </button>
                  ))}
                  {Array.from({ length: Math.max(0, 8 - bagItems.length) }).map((_, idx) => (
                    <div key={`empty-${idx}`} className="slot-box" style={{ height: 52 }}>
                      <span style={{ fontSize: 8, color: 'rgba(122,94,59,0.35)' }}>◇</span>
                    </div>
                  ))}
                </div>

                {selectedBagItem && (
                  <>
                    <MolimoDivider />
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <img
                        src={selectedBagItem.sprite}
                        alt={selectedBagItem.name}
                        referrerPolicy="no-referrer"
                        style={{ width: 40, height: 40, objectFit: 'cover', background: 'var(--void)', border: '1px solid rgba(200,162,90,0.6)' }}
                      />
                      <div>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: 12, color: 'var(--ivory)', fontWeight: 600 }}>{selectedBagItem.name}</div>
                        <div style={{ fontSize: 9, color: 'var(--gold)' }}>{bagCategoryLabel(selectedBagItem.category)} · {t.equipment.qty}: {selectedBagItem.quantity}</div>
                      </div>
                    </div>
                    <p style={{ fontSize: 10.5, color: 'var(--parchment)', lineHeight: 1.45 }}>{selectedBagItem.description}</p>
                    {selectedBagItem.kind === 'letter' && (
                      <MolimoButton gpId="equip-bag-action" compact variant="primary" diamond onClick={() => handleBagItemClick(selectedBagItem)}>
                        {t.equipment.openLetter}
                      </MolimoButton>
                    )}
                    {selectedBagItem.kind === 'health_kit' && (
                      <MolimoButton gpId="equip-bag-action" compact variant={isCritical ? 'primary' : 'secondary'} diamond={isCritical} onClick={() => handleBagItemClick(selectedBagItem)}>
                        {t.equipment.useHealthKit}
                      </MolimoButton>
                    )}
                  </>
                )}

                {bagNotice && (
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 10, color: isCritical ? 'var(--champagne)' : 'var(--parchment)', lineHeight: 1.4 }}>
                    {bagNotice}
                  </span>
                )}
              </>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 10, letterSpacing: '1.4px', color: 'var(--gold)' }}>
                    {t.equipment.slotPrefix}: {activeEquipSlot ? slotLabel(activeEquipSlot.id, activeEquipSlot.label).toUpperCase() : ''}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, color: 'var(--sand)' }}>[X] {t.xboxBar.quickSwap}</span>
                </div>
                {activeEquipSlot?.item && (
                  <>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <img src={activeEquipSlot.item.sprite} alt={activeEquipSlot.item.name} className="pixelated" style={{ width: 44, height: 44, padding: 6, background: 'var(--void)', border: '1px solid rgba(200,162,90,0.6)' }} />
                      <div>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, color: 'var(--ivory)', fontWeight: 600 }}>{activeEquipSlot.item.name}</div>
                        <div style={{ fontSize: 10, color: 'var(--gold)' }}>{activeEquipSlot.item.rarity}</div>
                      </div>
                    </div>
                    <p style={{ fontSize: 11, color: 'var(--parchment)', lineHeight: 1.5 }}>{activeEquipSlot.item.description}</p>
                  </>
                )}
                {compatible.length > 0 && (
                  <>
                    <MolimoDivider />
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 9, letterSpacing: '1.2px', color: 'var(--sand)' }}>{t.equipment.alternatives}</div>
                    {compatible.map((alt: MolimoItem) => (
                      <div key={alt.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0' }}>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <img src={alt.sprite} alt={alt.name} className="pixelated" style={{ width: 24, height: 24 }} />
                          <div>
                            <div style={{ fontFamily: 'var(--font-display)', fontSize: 10, color: 'var(--ivory)' }}>{alt.name}</div>
                            <div style={{ fontSize: 9, color: 'var(--sand)' }}>{alt.stats[0]?.label}: {alt.stats[0]?.value}</div>
                          </div>
                        </div>
                        <MolimoButton
                          gpId={`equip-alt-${alt.id}`}
                          compact
                          onClick={() => {
                            playUiSound('enter');
                            setSlots((prev) => prev.map((s) => (s.id === activeEquipSlot?.id ? { ...s, item: alt } : s)));
                            if (activeEquipSlot) {
                              setBagNotice(t.equipment.equipNotice(alt.name, slotLabel(activeEquipSlot.id, activeEquipSlot.label)));
                            }
                          }}
                        >
                          {t.equipment.swap}
                        </MolimoButton>
                      </div>
                    ))}
                  </>
                )}
                {bagNotice && (
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 10, color: 'var(--champagne)', lineHeight: 1.4 }}>
                    {bagNotice}
                  </span>
                )}
              </>
            )}
          </div>
        </div>
      </MolimoPanel>

      {/* JANELA DA CARTA (IMAGEM INTERATIVA) */}
      {letterOpen && (
        <div className="modal-backdrop" data-gp-scope="modal" onClick={() => { playUiSound('exit'); setLetterOpen(false); }}>
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              maxWidth: letterZoomed ? 460 : 340,
              width: '92vw',
              transition: 'max-width 200ms ease',
            }}
          >
            <img
              src={LETTER_IMAGE_SRC}
              alt="Carta para Kim"
              data-gp-id="letter-zoom-toggle"
              referrerPolicy="no-referrer"
              onClick={() => {
                playUiSound('select');
                setLetterZoomed((z) => !z);
              }}
              style={{
                width: '100%',
                height: 'auto',
                display: 'block',
                cursor: letterZoomed ? 'zoom-out' : 'zoom-in',
                border: '1px solid rgba(223, 207, 166, 0.72)',
                boxShadow: '0 18px 46px rgba(0, 0, 0, 0.85)',
              }}
            />
            <MolimoButton gpId="letter-close-btn" compact onClick={() => { playUiSound('exit'); setLetterOpen(false); }}>
              {t.equipment.closeLetter}
            </MolimoButton>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── SHOP ──────────────────────────────────────────────────────────────────── */
export const ShopView: React.FC<{
  showGrid: boolean;
  showVeins: boolean;
  balance: number;
  stock: MolimoItem[];
  onBuyItem: (item: MolimoItem, unitPrice: number) => void;
  onSellItem: (item: MolimoItem, unitPrice: number) => void;
}> = ({ showGrid, showVeins, balance, stock, onBuyItem, onSellItem }) => {
  const { t } = useI18n();
  const [mode, setMode] = useState<'buy' | 'sell'>('buy');
  const [bag, setBag] = useState(INVENTORY_ITEMS.slice(8, 14));
  const [selectedId, setSelectedId] = useState(stock[0]?.id ?? INVENTORY_ITEMS[0].id);
  const [hasSelected, setHasSelected] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const list = mode === 'buy' ? stock : bag;
  const selected = list.find((i) => i.id === selectedId) ?? list[0];
  const unitPrice = selected ? (mode === 'buy' ? selected.price : Math.floor(selected.price * 0.6)) : 0;

  const transact = useCallback(() => {
    if (!selected) return;
    if (mode === 'buy' && balance >= unitPrice && (selected.stock ?? 0) > 0) {
      playUiSound('enter');
      onBuyItem(selected, unitPrice);
      setNotice(t.shop.boughtNotice(selected.name, unitPrice));
    } else if (mode === 'sell' && selected.quantity > 0) {
      playUiSound('enter');
      onSellItem(selected, unitPrice);
      setBag((prev) => prev.map((i) => (i.id === selected.id ? { ...i, quantity: i.quantity - 1 } : i)).filter((i) => i.quantity > 0));
      setNotice(t.shop.soldNotice(selected.name, unitPrice));
    } else {
      playUiSound('exit');
      setNotice(mode === 'buy' ? t.shop.insufficientNotice : t.shop.unavailableNotice);
    }
  }, [balance, mode, onBuyItem, onSellItem, selected, t.shop, unitPrice]);

  useEffect(() => {
    const onGamepadCmd = (ev: Event) => {
      const detail = (ev as CustomEvent<{ type: string }>).detail;
      if (!detail) return;
      if (detail.type === 'LB' || detail.type === 'RB') {
        playUiSound('select');
        setMode((m) => (m === 'buy' ? 'sell' : 'buy'));
      } else if (detail.type === 'X') {
        transact();
      } else if (detail.type === 'Y' && selected) {
        playUiSound('select');
        setHasSelected(true);
        setNotice(t.shop.inspectNotice(selected.name, t.inventory.categories[selected.category], unitPrice));
      }
    };
    window.addEventListener('molimo-gamepad-cmd', onGamepadCmd);
    return () => window.removeEventListener('molimo-gamepad-cmd', onGamepadCmd);
  }, [selected, t.inventory.categories, t.shop, transact, unitPrice]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader title={t.shop.headerTitle} subtitle={t.shop.headerSubtitle} />
      <MolimoPanel tabTitle={t.shop.tabTitle} tabRight={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ivory)' }}>{balance} AURUM</span>} tier="ancestral" showVeins={showVeins}>
        <div className="split-2" style={{ position: 'relative' }}>
          {showGrid && <div className="pixel-grid-layer" />}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 11, color: 'var(--ivory)' }}>{t.shop.merchant}</span>
              <div style={{ display: 'flex' }}>
                <ArchTab gpId="shop-tab-buy" active={mode === 'buy'} onClick={() => { playUiSound('select'); setMode('buy'); }}>{t.shop.buy}</ArchTab>
                <ArchTab gpId="shop-tab-sell" active={mode === 'sell'} onClick={() => { playUiSound('select'); setMode('sell'); }}>{t.shop.sell}</ArchTab>
              </div>
            </div>
            <MolimoDivider />
            {list.map((item) => {
              const price = mode === 'buy' ? item.price : Math.floor(item.price * 0.6);
              const count = mode === 'buy' ? (item.stock ?? 0) : item.quantity;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-gp-id={`shop-row-${item.id}`}
                  className={`shop-row-btn ${hasSelected && selected?.id === item.id ? 'selected' : ''}`}
                  onClick={() => { playUiSound('select'); setHasSelected(true); setSelectedId(item.id); }}
                >
                  <div style={{ display: 'flex', gap: 9, alignItems: 'center' }}>
                    <img src={item.sprite} alt={item.name} className="pixelated" style={{ width: 26, height: 26 }} />
                    <div>
                      <div className="shop-row-title">{item.name}</div>
                      <div className="shop-row-meta">{t.inventory.categories[item.category]} · {t.shop.stock}: {count}</div>
                    </div>
                  </div>
                  <span className={`shop-row-price ${mode === 'buy' && balance < price ? 'insufficient' : ''}`}>{price}</span>
                </button>
              );
            })}
          </div>

          <div style={{ borderLeft: '1px solid rgba(122,94,59,0.32)', paddingLeft: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {selected && (
              <>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <img src={selected.sprite} alt={selected.name} className="pixelated" style={{ width: 46, height: 46, padding: 6, background: 'var(--void)', border: '1px solid rgba(200,162,90,0.6)' }} />
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, color: 'var(--ivory)', fontWeight: 600 }}>{selected.name}</div>
                    <div style={{ fontSize: 10, color: 'var(--gold)' }}>{t.inventory.categories[selected.category]} · {selected.rarity}</div>
                  </div>
                </div>
                <p style={{ fontSize: 11, color: 'var(--parchment)', lineHeight: 1.5 }}>{selected.description}</p>
                <MolimoDivider />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10 }}>
                  <span style={{ color: 'var(--sand)' }}>{t.shop.balanceAfter}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--champagne)' }}>{mode === 'buy' ? balance - unitPrice : balance + unitPrice} Aurum</span>
                </div>
                <MolimoButton
                  gpId="shop-transact-btn"
                  compact
                  fullWidth
                  variant="primary"
                  diamond
                  disabled={mode === 'buy' ? balance < unitPrice || (selected.stock ?? 0) <= 0 : selected.quantity <= 0}
                  onClick={transact}
                >
                  {mode === 'buy' ? t.shop.buyBtn(unitPrice) : t.shop.sellBtn(unitPrice)}
                </MolimoButton>
              </>
            )}
            {notice && <span style={{ fontFamily: 'var(--font-display)', fontSize: 10, color: 'var(--champagne)' }}>{notice}</span>}
          </div>
        </div>
      </MolimoPanel>
    </div>
  );
};

/* ── PALETTE & SYSTEM ──────────────────────────────────────────────────────── */
export const PaletteView: React.FC<{ showVeins: boolean }> = ({ showVeins }) => {
  const { t } = useI18n();
  const [copied, setCopied] = useState<string | null>(null);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <SectionHeader
        title={t.palette.headerTitle}
        subtitle={t.palette.headerSubtitle}
        trailing={copied && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--champagne)' }}>{t.palette.copied(copied)}</span>}
      />
      {PALETTE_GROUPS.map((group) => (
        <div key={group} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 10, letterSpacing: '1.5px', color: 'var(--champagne)' }}>{(t.palette.groups[group] ?? group).toUpperCase()}</span>
          <div className="split-2-even">
            {PALETTE_SWATCHES.filter((s) => s.group === group).map((sw) => (
              <button
                key={sw.hex}
                type="button"
                data-gp-id={`swatch-${sw.hex}`}
                className={`swatch-btn ${copied === sw.hex ? 'selected' : ''}`}
                onClick={() => { playUiSound('select'); navigator.clipboard?.writeText(sw.hex).catch(() => {}); setCopied(sw.hex); }}
              >
                <span style={{ width: 32, height: 32, background: sw.hex, border: '1px solid rgba(122,94,59,0.45)', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong className="swatch-title">{sw.name}</strong>
                    <span className="swatch-hex">{sw.hex}</span>
                  </div>
                  <div className="swatch-role">{sw.role}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

/* ── UNITY 6.5 HUB ─────────────────────────────────────────────────────────── */
const ASMDEF_CODE = `{\n  "name": "Molimo.UIKit.Runtime",\n  "rootNamespace": "MolimoByLulucaGameDev",\n  "references": ["Unity.InputSystem", "Unity.TextMeshPro", "UnityEngine.UI"],\n  "autoReferenced": true\n}`;
const MANIFEST_CODE = `{\n  "dependencies": {\n    "com.unity.inputsystem": "1.14.0",\n    "com.unity.ugui": "2.0.0",\n    "com.unity.modules.audio": "1.0.0",\n    "com.unity.modules.video": "1.0.0"\n  }\n}`;

export const UnityHubView: React.FC<{ showVeins: boolean }> = ({ showVeins }) => {
  const { t } = useI18n();
  const [tab, setTab] = useState<'ASMDEF' | 'INPUT' | 'ASSETS' | 'SETUP'>('INPUT');
  const [downloading, setDownloading] = useState(false);
  const [downloadMsg, setDownloadMsg] = useState<string | null>(null);

  const handleDownload = async () => {
    if (downloading) return;
    playUiSound('enter');
    setDownloading(true);
    setDownloadMsg(null);
    try {
      await downloadUnityPackage();
      setDownloadMsg('Pacote transferido.');
    } catch {
      setDownloadMsg('Erro ao transferir.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader
        title={t.unityHub.headerTitle}
        subtitle={t.unityHub.headerSubtitle}
        trailing={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {downloadMsg && (
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--champagne)' }}>
                {downloadMsg}
              </span>
            )}
            <MolimoButton compact variant="primary" shape="chamfer" onClick={handleDownload}>
              {downloading ? 'A transferir...' : 'Baixar .unitypackage (3.16 MB)'}
            </MolimoButton>
          </div>
        }
      />
      <MolimoPanel tabTitle="UNITY 6.5 · PACKAGE HUB" tier="ancestral" showVeins={showVeins}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            <MetricCard label={t.unityHub.sprites} value="45 Sprites · 8 TTF" color="var(--champagne)" />
            <MetricCard label={t.unityHub.code} value="22 C#" />
            <MetricCard label={t.unityHub.scenes} value="8 · 10 Prefabs" />
            <MetricCard label={t.unityHub.target} value="Unity 6.5 URP" color="var(--gold)" />
          </div>
          <div style={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <ArchTab gpId="unity-tab-input" active={tab === 'INPUT'} onClick={() => { playUiSound('select'); setTab('INPUT'); }}>{t.unityHub.tabs.INPUT}</ArchTab>
            <ArchTab gpId="unity-tab-asmdef" active={tab === 'ASMDEF'} onClick={() => { playUiSound('select'); setTab('ASMDEF'); }}>{t.unityHub.tabs.ASMDEF}</ArchTab>
            <ArchTab gpId="unity-tab-assets" active={tab === 'ASSETS'} onClick={() => { playUiSound('select'); setTab('ASSETS'); }}>{t.unityHub.tabs.ASSETS}</ArchTab>
            <ArchTab gpId="unity-tab-setup" active={tab === 'SETUP'} onClick={() => { playUiSound('select'); setTab('SETUP'); }}>{t.unityHub.tabs.SETUP}</ArchTab>
          </div>
          <MolimoDivider />
          {tab === 'INPUT' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--sand)' }}>
                MolimoInputActions.inputactions · Action Map: <code>UI</code> · Namespace: <code>MolimoByLulucaGameDev</code>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 4 }}>
                {UNITY_INPUT_SYSTEM_BINDINGS.map((b) => (
                  <div key={b.action} style={{ display: 'grid', gridTemplateColumns: '1fr 0.75fr 1.25fr 0.9fr 1fr', gap: 8, padding: '5px 8px', background: 'rgba(13,11,9,0.82)', fontSize: 9, alignItems: 'center' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--champagne)' }}>{b.action}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--sand-muted)' }}>{b.actionType}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--ivory)' }}>{b.bindingPath}</span>
                    <span style={{ color: 'var(--parchment)' }}>{b.keyboardFallback}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--gold)', textAlign: 'right' }}>{b.csharpEvent}</span>
                  </div>
                ))}
              </div>
              <CodeBlock label="MolimoInputActions.inputactions (Action Map: UI)" code={UNITY_UI_INPUT_ACTIONS_JSON} onCopied={() => playUiSound('enter')} />
            </div>
          )}
          {tab === 'ASMDEF' && (
            <div className="split-2-even">
              <CodeBlock label="Molimo.UIKit.Runtime.asmdef" code={ASMDEF_CODE} onCopied={() => playUiSound('enter')} />
              <CodeBlock label="Packages/manifest.json" code={MANIFEST_CODE} onCopied={() => playUiSound('enter')} />
            </div>
          )}
          {tab === 'ASSETS' && (
            <div className="split-2-even">
              {[
                ['btn_scifi_*.png', 'Botões Sci-Fi assimétricos (TL+BR 9px)'],
                ['hud_compact_frame / hp_fill / hp_trail', 'HUD compacto HLD outline-free'],
                ['desolate_solar_ruins_bg.png', 'Fundo atmosférico 960×540 px'],
                ['veins_kingdom_tile.png', 'Padrão geométrico The Veins'],
                ['CanvasScaler Reference', 'ScaleWithScreenSize · 1920×1080 (16:9)'],
              ].map(([k, v]) => (
                <div key={k} style={{ padding: 9, background: 'var(--obsidian)', border: '1px solid rgba(122,94,59,0.4)' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--champagne)' }}>{k}</div>
                  <div style={{ fontSize: 9, color: 'var(--sand)', marginTop: 2 }}>{v}</div>
                </div>
              ))}
            </div>
          )}
          {tab === 'SETUP' && (
            <p style={{ fontSize: 11, color: 'var(--parchment)', lineHeight: 1.7 }}>
              {t.unityHub.setupLines.map((line, i) => (
                <React.Fragment key={i}>
                  {line}
                  {i < t.unityHub.setupLines.length - 1 && <br />}
                </React.Fragment>
              ))}
            </p>
          )}
        </div>
      </MolimoPanel>
    </div>
  );
};

