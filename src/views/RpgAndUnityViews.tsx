import React, { useState } from 'react';
import { playUiSound } from '../audio/uiAudio';
import {
  INITIAL_EQUIPMENT,
  INVENTORY_ITEMS,
  PALETTE_GROUPS,
  PALETTE_SWATCHES,
  SHOP_STOCK,
  type ItemCategory,
  type MolimoItem,
} from '../data/molimoData';
import {
  ArchTab,
  CodeBlock,
  MetricCard,
  MolimoButton,
  MolimoDivider,
  MolimoPanel,
  SectionHeader,
} from '../components/MolimoPrimitives';

/* ── INVENTORY ─────────────────────────────────────────────────────────────── */
const CATEGORIES: ItemCategory[] = ['Todos', 'Armas', 'Escudos', 'Armaduras', 'Relíquias', 'Consumíveis'];

export const InventoryView: React.FC<{ showGrid: boolean; showVeins: boolean }> = ({ showGrid, showVeins }) => {
  const [cat, setCat] = useState<ItemCategory>('Todos');
  const [selectedId, setSelectedId] = useState(INVENTORY_ITEMS[0].id);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = cat === 'Todos' ? INVENTORY_ITEMS : INVENTORY_ITEMS.filter((i) => i.category === cat);
  const selected = filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? INVENTORY_ITEMS[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader title="02. Inventário" subtitle="Split 7:5 — grelha aérea 5×4 à esquerda e inspetor tático à direita." trailing={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--gold)' }}>{INVENTORY_ITEMS.length} / 20 espaços</span>} />
      <MolimoPanel tabTitle="INVENTÁRIO · 1920×1080" tabRight={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ivory)' }}>1.450 AURUM</span>} tier="ancestral" showVeins={showVeins}>
        <div className="split-2" style={{ position: 'relative' }}>
          {showGrid && <div className="pixel-grid-layer" />}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {CATEGORIES.map((c) => (
                <ArchTab key={c} active={cat === c} onClick={() => { playUiSound('select'); setCat(c); }}>
                  {c}
                </ArchTab>
              ))}
            </div>
            <MolimoDivider />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
              {Array.from({ length: 20 }).map((_, idx) => {
                const item = filtered[idx];
                if (!item) return <div key={idx} className="slot-box" style={{ height: 56 }}><span style={{ fontSize: 8, color: 'rgba(122,94,59,0.35)' }}>◇</span></div>;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`slot-box ${item.rarity.toLowerCase()} ${selected.id === item.id ? 'selected' : ''}`}
                    style={{ height: 56 }}
                    onClick={() => { playUiSound('select'); setSelectedId(item.id); setFeedback(null); }}
                  >
                    <img src={item.sprite} alt={item.name} className="pixelated" style={{ width: 32, height: 32 }} />
                    {item.quantity > 1 && <span className="slot-qty">{item.quantity}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ borderLeft: '1px solid rgba(122,94,59,0.32)', paddingLeft: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <div style={{ width: 54, height: 54, background: 'var(--void)', border: '1px solid rgba(200,162,90,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src={selected.sprite} alt={selected.name} className="pixelated" style={{ width: 36, height: 36 }} />
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 600, color: 'var(--ivory)' }}>{selected.name}</div>
                <div style={{ fontSize: 10, color: 'var(--gold)' }}>{selected.category} · {selected.rarity}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--parchment)' }}>Valor: {selected.price} Aurum</div>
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
              <MolimoButton compact variant="primary" diamond onClick={() => { playUiSound('enter'); setFeedback(`${selected.category === 'Consumíveis' ? 'Consumido' : 'Equipado'}: ${selected.name}`); }}>
                {selected.category === 'Consumíveis' ? 'Usar Item' : 'Equipar'}
              </MolimoButton>
              <MolimoButton compact onClick={() => { playUiSound('select'); setFeedback(`Inspecionado: ${selected.name}`); }}>Detalhes</MolimoButton>
              <MolimoButton compact variant="danger" onClick={() => { playUiSound('exit'); setFeedback(`Marcado para descarte: ${selected.name}`); }}>Descartar</MolimoButton>
            </div>
            {feedback && <span style={{ fontFamily: 'var(--font-display)', fontSize: 10, color: 'var(--champagne)' }}>{feedback}</span>}
          </div>
        </div>
      </MolimoPanel>
    </div>
  );
};

/* ── EQUIPMENT ─────────────────────────────────────────────────────────────── */
export const EquipmentView: React.FC<{ showGrid: boolean; showVeins: boolean }> = ({ showGrid, showVeins }) => {
  const [slots, setSlots] = useState(INITIAL_EQUIPMENT);
  const [selectedId, setSelectedId] = useState('Arma Principal');
  const selected = slots.find((s) => s.id === selectedId) ?? slots[0];
  const compatible = INVENTORY_ITEMS.filter((i) => i.equipSlot === selected.id && i.id !== selected.item?.id);

  const weapon = slots.find((s) => s.id === 'Arma Principal')?.item;
  const atk = weapon?.id === 'espada-solsticio' ? '56' : weapon?.id === 'adaga-obsidiana' ? '29' : '48';
  const spd = weapon?.id === 'espada-solsticio' ? '95%' : weapon?.id === 'adaga-obsidiana' ? '135%' : '118%';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader title="03. Equipamento" subtitle="Split 8:4 — silhueta da Guardiã com encaixes à esquerda e troca rápida à direita." trailing={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--champagne)' }}>Herança de Marfim (5/8)</span>} />
      <MolimoPanel tabTitle="EQUIPAMENTO · PAPER-DOLL" tier="ancestral" showVeins={showVeins}>
        <div className="split-2-wide" style={{ position: 'relative' }}>
          {showGrid && <div className="pixel-grid-layer" />}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-evenly', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {slots.filter((s) => s.isLeft).map((slot) => (
                  <div key={slot.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                    <button type="button" className={`slot-box ${slot.item?.rarity.toLowerCase() ?? ''} ${selectedId === slot.id ? 'selected' : ''}`} style={{ width: 46, height: 46 }} onClick={() => { playUiSound('select'); setSelectedId(slot.id); }}>
                      {slot.item && <img src={slot.item.sprite} alt={slot.label} className="pixelated" style={{ width: 28, height: 28 }} />}
                    </button>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 8, color: 'var(--sand)' }}>{slot.label}</span>
                  </div>
                ))}
              </div>
              <div style={{ textAlign: 'center' }}>
                <img src="/assets/molimo/equip_guardian_diagram.png" alt="Silhueta da Guardiã" className="pixelated" style={{ width: 140, height: 190, objectFit: 'contain' }} />
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 8, letterSpacing: '1.5px', color: 'var(--sand)' }}>SILHUETA DA GUARDIÃ</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {slots.filter((s) => !s.isLeft).map((slot) => (
                  <div key={slot.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                    <button type="button" className={`slot-box ${slot.item?.rarity.toLowerCase() ?? ''} ${selectedId === slot.id ? 'selected' : ''}`} style={{ width: 46, height: 46 }} onClick={() => { playUiSound('select'); setSelectedId(slot.id); }}>
                      {slot.item && <img src={slot.item.sprite} alt={slot.label} className="pixelated" style={{ width: 28, height: 28 }} />}
                    </button>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 8, color: 'var(--sand)' }}>{slot.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <MolimoDivider />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              <MetricCard label="Ataque" value={atk} />
              <MetricCard label="Defesa" value="112" />
              <MetricCard label="Resson." value="40" />
              <MetricCard label="Agil." value={spd} color="var(--champagne)" />
            </div>
          </div>

          <div style={{ borderLeft: '1px solid rgba(122,94,59,0.32)', paddingLeft: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 10, letterSpacing: '1.4px', color: 'var(--gold)' }}>ENCAIXE: {selected.label.toUpperCase()}</div>
            {selected.item && (
              <>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <img src={selected.item.sprite} alt={selected.item.name} className="pixelated" style={{ width: 44, height: 44, padding: 6, background: 'var(--void)', border: '1px solid rgba(200,162,90,0.6)' }} />
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, color: 'var(--ivory)', fontWeight: 600 }}>{selected.item.name}</div>
                    <div style={{ fontSize: 10, color: 'var(--gold)' }}>{selected.item.rarity}</div>
                  </div>
                </div>
                <p style={{ fontSize: 11, color: 'var(--parchment)', lineHeight: 1.5 }}>{selected.item.description}</p>
              </>
            )}
            {compatible.length > 0 && (
              <>
                <MolimoDivider />
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 9, letterSpacing: '1.2px', color: 'var(--sand)' }}>ALTERNATIVAS NA MOCHILA</div>
                {compatible.map((alt: MolimoItem) => (
                  <div key={alt.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0' }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <img src={alt.sprite} alt={alt.name} className="pixelated" style={{ width: 24, height: 24 }} />
                      <div>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: 10, color: 'var(--ivory)' }}>{alt.name}</div>
                        <div style={{ fontSize: 9, color: 'var(--sand)' }}>{alt.stats[0]?.label}: {alt.stats[0]?.value}</div>
                      </div>
                    </div>
                    <MolimoButton compact onClick={() => { playUiSound('enter'); setSlots((prev) => prev.map((s) => (s.id === selected.id ? { ...s, item: alt } : s))); }}>Trocar</MolimoButton>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </MolimoPanel>
    </div>
  );
};

/* ── SHOP ──────────────────────────────────────────────────────────────────── */
export const ShopView: React.FC<{ showGrid: boolean; showVeins: boolean }> = ({ showGrid, showVeins }) => {
  const [mode, setMode] = useState<'buy' | 'sell'>('buy');
  const [balance, setBalance] = useState(1450);
  const [stock, setStock] = useState(SHOP_STOCK);
  const [bag, setBag] = useState(INVENTORY_ITEMS.slice(8, 14));
  const [selectedId, setSelectedId] = useState(SHOP_STOCK[0].id);
  const [notice, setNotice] = useState<string | null>(null);

  const list = mode === 'buy' ? stock : bag;
  const selected = list.find((i) => i.id === selectedId) ?? list[0];
  const unitPrice = selected ? (mode === 'buy' ? selected.price : Math.floor(selected.price * 0.6)) : 0;

  const transact = () => {
    if (!selected) return;
    if (mode === 'buy' && balance >= unitPrice && (selected.stock ?? 0) > 0) {
      playUiSound('enter');
      setBalance((b) => b - unitPrice);
      setStock((prev) => prev.map((i) => (i.id === selected.id ? { ...i, stock: Math.max(0, (i.stock ?? 1) - 1) } : i)));
      setNotice(`Adquirido: ${selected.name} (-${unitPrice} Aurum)`);
    } else if (mode === 'sell' && selected.quantity > 0) {
      playUiSound('enter');
      setBalance((b) => b + unitPrice);
      setBag((prev) => prev.map((i) => (i.id === selected.id ? { ...i, quantity: i.quantity - 1 } : i)).filter((i) => i.quantity > 0));
      setNotice(`Vendido: ${selected.name} (+${unitPrice} Aurum)`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader title="04. Loja & Confirmação" subtitle="Split 7:5 — catálogo hairline à esquerda e inspetor de transação à direita." />
      <MolimoPanel tabTitle="LOJA · RELICÁRIO DO NÔMADE" tabRight={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ivory)' }}>{balance} AURUM</span>} tier="ancestral" showVeins={showVeins}>
        <div className="split-2" style={{ position: 'relative' }}>
          {showGrid && <div className="pixel-grid-layer" />}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 11, color: 'var(--ivory)' }}>Comerciante das Ruínas de Solis</span>
              <div style={{ display: 'flex' }}>
                <ArchTab active={mode === 'buy'} onClick={() => { playUiSound('select'); setMode('buy'); }}>Comprar</ArchTab>
                <ArchTab active={mode === 'sell'} onClick={() => { playUiSound('select'); setMode('sell'); }}>Vender</ArchTab>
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
                  onClick={() => { playUiSound('select'); setSelectedId(item.id); }}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '6px 9px',
                    background: selected?.id === item.id ? 'rgba(230,211,163,0.1)' : 'rgba(11,9,7,0.35)',
                    border: selected?.id === item.id ? '1px solid var(--champagne)' : '1px solid transparent',
                    borderBottom: '1px solid rgba(122,94,59,0.2)',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', gap: 9, alignItems: 'center' }}>
                    <img src={item.sprite} alt={item.name} className="pixelated" style={{ width: 26, height: 26 }} />
                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: 11, color: 'var(--ivory)' }}>{item.name}</div>
                      <div style={{ fontSize: 9, color: 'var(--sand)' }}>{item.category} · Estoque: {count}</div>
                    </div>
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: mode === 'buy' && balance < price ? 'var(--danger)' : 'var(--champagne)' }}>{price}</span>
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
                    <div style={{ fontSize: 10, color: 'var(--gold)' }}>{selected.category} · {selected.rarity}</div>
                  </div>
                </div>
                <p style={{ fontSize: 11, color: 'var(--parchment)', lineHeight: 1.5 }}>{selected.description}</p>
                <MolimoDivider />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10 }}>
                  <span style={{ color: 'var(--sand)' }}>Saldo após operação</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--champagne)' }}>{mode === 'buy' ? balance - unitPrice : balance + unitPrice} Aurum</span>
                </div>
                <MolimoButton
                  compact
                  fullWidth
                  variant="primary"
                  diamond
                  disabled={mode === 'buy' ? balance < unitPrice || (selected.stock ?? 0) <= 0 : selected.quantity <= 0}
                  onClick={transact}
                >
                  {mode === 'buy' ? `Comprar (${unitPrice} Aurum)` : `Vender (${unitPrice} Aurum)`}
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
  const [copied, setCopied] = useState<string | null>(null);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <SectionHeader
        title="05. Paleta Cromática — 60/30/10"
        subtitle="Clique em qualquer amostra para copiar o código HEX."
        trailing={copied && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--champagne)' }}>Copiado: {copied}</span>}
      />
      {PALETTE_GROUPS.map((group) => (
        <div key={group} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 10, letterSpacing: '1.5px', color: 'var(--champagne)' }}>{group.toUpperCase()}</span>
          <div className="split-2-even">
            {PALETTE_SWATCHES.filter((s) => s.group === group).map((sw) => (
              <button
                key={sw.hex}
                type="button"
                onClick={() => { playUiSound('select'); navigator.clipboard?.writeText(sw.hex).catch(() => {}); setCopied(sw.hex); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: 8,
                  background: 'rgba(20,17,14,0.88)',
                  border: '1px solid rgba(122,94,59,0.45)',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{ width: 32, height: 32, background: sw.hex, border: '1px solid rgba(122,94,59,0.45)', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong style={{ fontFamily: 'var(--font-display)', fontSize: 11, color: 'var(--ivory)', fontWeight: 500 }}>{sw.name}</strong>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--parchment)' }}>{sw.hex}</span>
                  </div>
                  <div style={{ fontSize: 9, color: 'var(--sand)' }}>{sw.role}</div>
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
  const [tab, setTab] = useState<'ASMDEF' | 'ASSETS' | 'SETUP'>('ASMDEF');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader title="Pacote Único · Unity 6.5 (6000.5)" subtitle="UI_Kit_Molimo_LulucaGamedev — compatível com Unity 6.5, Input System (New) e uGUI/TMP." />
      <MolimoPanel tabTitle="UNITY 6.5 · PACKAGE HUB" tier="ancestral" showVeins={showVeins}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            <MetricCard label="Sprites" value="92 PNG + 3 WAV" color="var(--champagne)" />
            <MetricCard label="Código" value="11 .anim · 71 C#" />
            <MetricCard label="Scenes" value="4 · 16 Prefabs" />
            <MetricCard label="Target" value="Unity 6.5 FHD" color="var(--gold)" />
          </div>
          <div style={{ display: 'flex', gap: 2 }}>
            <ArchTab active={tab === 'ASMDEF'} onClick={() => { playUiSound('select'); setTab('ASMDEF'); }}>asmdef / Manifest</ArchTab>
            <ArchTab active={tab === 'ASSETS'} onClick={() => { playUiSound('select'); setTab('ASSETS'); }}>Assets & Áudio</ArchTab>
            <ArchTab active={tab === 'SETUP'} onClick={() => { playUiSound('select'); setTab('SETUP'); }}>Instalação</ArchTab>
          </div>
          <MolimoDivider />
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
                ['hud_compact_frame / hp_fill / hp_trail', 'HUD compacto 236×58 px'],
                ['desolate_solar_ruins_bg.png', 'Fundo atmosférico 960×540 px'],
                ['veins_kingdom_tile.png', 'Padrão geométrico The Veins'],
                ['UI_Select / UI_Enter / UI_Exit.wav', '3 WAVs 48kHz 24-bit oficiais'],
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
              1. Copie <code>Assets/MOLIMO/UI/</code> para o projeto Unity 6.5.<br />
              2. Ative <strong>Input System Package (New)</strong> e <strong>uGUI / TextMeshPro (2.0+)</strong>.<br />
              3. Execute <em>Molimo &gt; UI Kit v2 &gt; Validar GUIDs &amp; Integridade</em>.<br />
              4. Abra <code>Scenes/MainMenu/MainMenu.unity</code> em Game View <strong>1920×1080 (16:9)</strong>.
            </p>
          )}
        </div>
      </MolimoPanel>
    </div>
  );
};
