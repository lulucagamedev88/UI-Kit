import React, { useEffect, useState } from 'react';
import { configureUiAudio, playUiSound } from '../audio/uiAudio';
import {
  ArchTab,
  LabeledSlider,
  LabeledToggle,
  MetricCard,
  MolimoButton,
  MolimoDivider,
  MolimoPanel,
  SectionHeader,
} from '../components/MolimoPrimitives';

/* ── HUD & DIALOGUE ────────────────────────────────────────────────────────── */
const HUD_PRESETS = [
  { key: 'exploracao', label: 'Exploração', hp: 100, stamina: 100, xp: 42, level: 12 },
  { key: 'combate', label: 'Em Combate', hp: 78, stamina: 62, xp: 65, level: 12 },
  { key: 'critico', label: 'Vida Crítica', hp: 20, stamina: 48, xp: 65, level: 12 },
  { key: 'stamina_baixa', label: 'Stamina Baixa', hp: 82, stamina: 18, xp: 78, level: 12 },
];

const DIALOGUE_LINES = [
  'Esta luz... ainda persiste.',
  'As veias de ouro guiam os últimos passos entre as ruínas.',
  'Nenhuma sombra apagará a memória do reino.',
];

export const HudView: React.FC<{
  showGrid: boolean;
  showVeins: boolean;
  activePlayerName: string;
}> = ({ showGrid, showVeins, activePlayerName }) => {
  const player = (activePlayerName || 'Kim').toUpperCase();
  const [presetKey, setPresetKey] = useState('combate');
  const [hp, setHp] = useState(78);
  const [trailHp, setTrailHp] = useState(78);
  const [stamina, setStamina] = useState(62);
  const [xp, setXp] = useState(65);
  const [level, setLevel] = useState(12);
  const [showNumbers, setShowNumbers] = useState(true);
  const [autoRecover, setAutoRecover] = useState(true);
  const [showDialogue, setShowDialogue] = useState(false);
  const [dialogueIdx, setDialogueIdx] = useState(0);
  const [showSafe, setShowSafe] = useState(false);
  const critical = hp <= 25;

  useEffect(() => {
    if (hp >= trailHp) {
      setTrailHp(hp);
      return;
    }
    const t = setTimeout(() => setTrailHp(hp), 360);
    return () => clearTimeout(t);
  }, [hp, trailHp]);

  useEffect(() => {
    if (!autoRecover || stamina >= 100) return;
    const t = setTimeout(() => setStamina((s) => Math.min(100, s + 2)), 650);
    return () => clearTimeout(t);
  }, [autoRecover, stamina]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader
        title="01. HUD & Diálogo"
        subtitle="Viewport 16:9 ao vivo à esquerda e controles de combate/telemetria à direita."
        trailing={
          <div style={{ display: 'flex', gap: 2 }}>
            {HUD_PRESETS.map((p) => (
              <ArchTab key={p.key} active={presetKey === p.key} onClick={() => {
                playUiSound('select');
                setPresetKey(p.key);
                setHp(p.hp);
                setTrailHp(p.hp);
                setStamina(p.stamina);
                setXp(p.xp);
                setLevel(p.level);
              }}>
                {p.label}
              </ArchTab>
            ))}
          </div>
        }
      />

      <div className="split-2-wide">
        <MolimoPanel tabTitle="HUD IN-GAME · 16:9" tabRight={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: critical ? 'var(--ruby-highlight)' : 'var(--champagne)' }}>{critical ? 'CRÍTICO' : 'ESTÁVEL'}</span>} tier="ancestral" flush>
          <div className="backdrop-ruins" style={{ height: 300, padding: 14, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            {showGrid && <div className="pixel-grid-layer" />}
            {showSafe && <div style={{ position: 'absolute', inset: 14, border: '1px solid rgba(230,211,163,0.3)', pointerEvents: 'none' }} />}

            <div style={{
              width: 248,
              display: 'flex',
              gap: 10,
              alignItems: 'center',
              background: 'rgba(11,9,7,0.82)',
              border: `1px solid ${critical ? 'var(--ruby-highlight)' : 'rgba(200,162,90,0.72)'}`,
              padding: 8,
              clipPath: 'polygon(7px 0, 100% 0, 100% calc(100% - 7px), calc(100% - 7px) 100%, 0 100%, 0 7px)',
            }}>
              <div style={{ width: 44, height: 44, background: 'var(--obsidian)', border: `1px solid ${critical ? 'var(--ruby-highlight)' : 'rgba(200,162,90,0.72)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src="/assets/molimo/hud_kim_portrait_demo.png" alt="Kim" className="pixelated" style={{ width: 38, height: 38, objectFit: 'contain' }} />
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9 }}>
                  <strong style={{ fontFamily: 'var(--font-display)', color: 'var(--ivory)' }}>{player}</strong>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--champagne)' }}>NV.{level}</span>
                </div>
                <div style={{ position: 'relative', height: 8, background: 'var(--obsidian)', border: '1px solid rgba(122,94,59,0.6)' }}>
                  <div style={{ position: 'absolute', inset: '0 auto 0 0', width: `${trailHp}%`, background: 'var(--ruby-trail)', transition: 'width 480ms ease' }} />
                  <div style={{ position: 'absolute', inset: '0 auto 0 0', width: `${hp}%`, background: critical ? 'var(--ruby-highlight)' : 'var(--ruby)', transition: 'width 150ms ease' }} />
                </div>
                <div style={{ height: 4, background: 'var(--obsidian)' }}>
                  <div style={{ height: '100%', width: `${stamina}%`, background: '#dfcfa6', transition: 'width 180ms ease' }} />
                </div>
                <div style={{ height: 3, background: 'var(--obsidian)' }}>
                  <div style={{ height: '100%', width: `${xp}%`, background: 'var(--gold)', transition: 'width 200ms ease' }} />
                </div>
                {showNumbers && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--sand)' }}>PV {hp} · ST {stamina} · XP {xp}%</span>}
              </div>
            </div>

            {showDialogue && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(11,9,7,0.9)', border: '1px solid rgba(200,162,90,0.65)', padding: 10 }}>
                <img src="/assets/molimo/hud_kim_portrait_demo.png" alt="Kim" className="pixelated" style={{ width: 38, height: 38, border: '1px solid var(--bronze)', background: 'var(--obsidian)' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 9, letterSpacing: '1.4px', color: 'var(--gold)' }}>{player}</div>
                  <div style={{ fontSize: 12, color: 'var(--ivory)', marginTop: 2 }}>{DIALOGUE_LINES[dialogueIdx % DIALOGUE_LINES.length]}</div>
                </div>
                <MolimoButton compact onClick={() => { playUiSound('select'); setDialogueIdx((i) => i + 1); }}>Próxima</MolimoButton>
              </div>
            )}
          </div>
        </MolimoPanel>

        <MolimoPanel tabTitle="SIMULAÇÃO & OPÇÕES" tier="royal" showVeins={showVeins}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <MolimoButton compact variant="danger" onClick={() => { playUiSound('exit'); setHp((h) => Math.max(0, h - 15)); }}>Dano -15</MolimoButton>
              <MolimoButton compact variant="primary" diamond onClick={() => { playUiSound('enter'); setHp((h) => Math.min(100, h + 20)); }}>Curar +20</MolimoButton>
              <MolimoButton compact onClick={() => { playUiSound('select'); setStamina((s) => Math.max(0, s - 25)); }}>Stamina -25</MolimoButton>
              <MolimoButton compact onClick={() => {
                playUiSound('enter');
                const next = xp + 40;
                if (next >= 100) { setLevel((l) => l + Math.floor(next / 100)); setXp(next % 100); }
                else setXp(next);
              }}>+40 XP</MolimoButton>
            </div>
            <MolimoDivider />
            <LabeledToggle label="Valores Numéricos" checked={showNumbers} onChange={setShowNumbers} />
            <LabeledToggle label="Auto-Recup. Stamina" checked={autoRecover} onChange={setAutoRecover} />
            <LabeledToggle label="Diálogo Cinematográfico" checked={showDialogue} onChange={(v) => { playUiSound('select'); setShowDialogue(v); }} />
            <LabeledToggle label="Margens Seguras" checked={showSafe} onChange={setShowSafe} />
          </div>
        </MolimoPanel>
      </div>
    </div>
  );
};

/* ── WORLD MAP ─────────────────────────────────────────────────────────────── */
type ExploreState = 'Explorada' | 'Descoberta' | 'Desconhecida';

const INIT_REGIONS = [
  { id: 'central', name: 'Setor Cartográfico 01 (Centro)', code: 'SEC-01', state: 'Explorada' as ExploreState, desc: 'Área demonstrativa explorada pronta para cartografia definitiva.', x: 37, y: 36, w: 26, h: 28 },
  { id: 'north', name: 'Setor Cartográfico 02 (Norte)', code: 'SEC-02', state: 'Descoberta' as ExploreState, desc: 'Zona descoberta a norte com marcadores preliminares.', x: 38, y: 10, w: 24, h: 22 },
  { id: 'east', name: 'Setor Cartográfico 03 (Este)', code: 'SEC-03', state: 'Explorada' as ExploreState, desc: 'Quadrante este explorado com pontos configuráveis.', x: 68, y: 34, w: 23, h: 28 },
  { id: 'west', name: 'Setor Cartográfico 04 (Oeste)', code: 'SEC-04', state: 'Desconhecida' as ExploreState, desc: 'Registo oculto reservado para futura descoberta.', x: 9, y: 33, w: 24, h: 30 },
  { id: 'south', name: 'Setor Cartográfico 05 (Sul)', code: 'SEC-05', state: 'Descoberta' as ExploreState, desc: 'Área descoberta com passagem bloqueada.', x: 39, y: 68, w: 24, h: 22 },
];

export const WorldMapView: React.FC<{ showGrid: boolean; showVeins: boolean }> = ({ showGrid, showVeins }) => {
  const [regions, setRegions] = useState(INIT_REGIONS);
  const [selectedId, setSelectedId] = useState('central');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const selected = regions.find((r) => r.id === selectedId) ?? regions[0];

  const cycleState = (id: string) => {
    playUiSound('enter');
    setRegions((prev) => prev.map((r) => {
      if (r.id !== id) return r;
      const next: ExploreState = r.state === 'Desconhecida' ? 'Descoberta' : r.state === 'Descoberta' ? 'Explorada' : 'Desconhecida';
      return { ...r, state: next };
    }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader
        title="03. Mapa do Mundo"
        subtitle="Viewport cartográfico com pan/zoom e regiões configuráveis."
        trailing={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--champagne)' }}>Zoom {Math.round(zoom * 100)}%</span>}
      />
      <MolimoPanel tabTitle="WORLD MAP · CARTOGRAPHY" tabRight={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--gold)' }}>{selected.code}</span>} tier="ancestral" showVeins={showVeins}>
        <div className="split-2-wide">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ position: 'relative', height: 290, background: 'var(--basalt)', border: '1px solid rgba(200,162,90,0.55)', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: 0, transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transition: 'transform 140ms ease' }}>
                <div className="pixel-grid-layer" />
                {regions.map((reg) => {
                  const isSel = reg.id === selectedId;
                  return (
                    <button
                      key={reg.id}
                      type="button"
                      onClick={() => { playUiSound('select'); setSelectedId(reg.id); }}
                      style={{
                        position: 'absolute',
                        left: `${reg.x}%`,
                        top: `${reg.y}%`,
                        width: `${reg.w}%`,
                        height: `${reg.h}%`,
                        background: reg.state === 'Explorada' ? 'rgba(200,162,90,0.13)' : reg.state === 'Descoberta' ? 'rgba(122,94,59,0.12)' : 'rgba(6,5,4,0.88)',
                        border: `${isSel ? 2 : 1}px solid ${isSel ? 'var(--champagne-warm)' : reg.state === 'Explorada' ? 'rgba(200,162,90,0.65)' : 'rgba(122,94,59,0.55)'}`,
                        cursor: 'pointer',
                        padding: 6,
                        textAlign: 'left',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                      }}
                    >
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, color: reg.state === 'Desconhecida' ? 'var(--sand-muted)' : 'var(--champagne)' }}>
                        {reg.state === 'Desconhecida' ? '???' : reg.code}
                      </span>
                      <span style={{ fontSize: 8, color: 'var(--sand)' }}>{reg.state}</span>
                    </button>
                  );
                })}
                <img src="/assets/molimo/map_marker_kim.png" alt="Kim" className="pixelated" style={{ position: 'absolute', left: '50%', top: '48%', width: 18, height: 18, transform: 'translate(-50%,-50%)' }} />
                <img src="/assets/molimo/map_marker_objective.png" alt="Objetivo" className="pixelated" style={{ position: 'absolute', left: '50%', top: '21%', width: 18, height: 18, transform: 'translate(-50%,-50%)' }} />
              </div>
              {showGrid && <div className="pixel-grid-layer" />}
              <img src="/assets/molimo/map_compass_rose_base.png" alt="Rosa dos ventos" className="pixelated" style={{ position: 'absolute', top: 10, right: 10, width: 34, height: 34 }} />
            </div>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              <MolimoButton compact onClick={() => setPan((p) => ({ ...p, y: Math.min(80, p.y + 24) }))}>↑</MolimoButton>
              <MolimoButton compact onClick={() => setPan((p) => ({ ...p, y: Math.max(-80, p.y - 24) }))}>↓</MolimoButton>
              <MolimoButton compact onClick={() => setPan((p) => ({ ...p, x: Math.min(100, p.x + 28) }))}>←</MolimoButton>
              <MolimoButton compact onClick={() => setPan((p) => ({ ...p, x: Math.max(-100, p.x - 28) }))}>→</MolimoButton>
              <MolimoButton compact onClick={() => setZoom((z) => Math.min(2.2, z + 0.15))}>Zoom +</MolimoButton>
              <MolimoButton compact onClick={() => setZoom((z) => Math.max(0.75, z - 0.15))}>Zoom −</MolimoButton>
              <MolimoButton compact variant="ghost" onClick={() => { setPan({ x: 0, y: 0 }); setZoom(1); }}>Centrar</MolimoButton>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, borderLeft: '1px solid rgba(122,94,59,0.32)', paddingLeft: 14 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 600, color: 'var(--champagne)' }}>{selected.name}</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--gold)' }}>Estado: {selected.state} · {selected.code}</div>
            <p style={{ fontSize: 11, color: 'var(--parchment)', lineHeight: 1.5 }}>{selected.desc}</p>
            <MolimoButton compact variant="primary" diamond fullWidth onClick={() => cycleState(selected.id)}>
              Alternar Estado da Região
            </MolimoButton>
          </div>
        </div>
      </MolimoPanel>
    </div>
  );
};

/* ── TRANSITION CANVAS ─────────────────────────────────────────────────────── */
export const TransitionsView: React.FC<{ showGrid: boolean; showVeins: boolean }> = ({ showGrid, showVeins }) => {
  const [scene, setScene] = useState<'A' | 'B'>('A');
  const [opacity, setOpacity] = useState(0);
  const [duration, setDuration] = useState(720);
  const [veinsAlpha, setVeinsAlpha] = useState(0.7);
  const [busy, setBusy] = useState(false);

  const runTransition = () => {
    if (busy) return;
    setBusy(true);
    setOpacity(1);
    setTimeout(() => {
      setScene((s) => (s === 'A' ? 'B' : 'A'));
      setTimeout(() => {
        setOpacity(0);
        setBusy(false);
      }, 280);
    }, duration);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader title="04. Transition Canvas — The Veins" subtitle="Cortina silenciosa progressiva com padrão original As Veias do Reino." />
      <div className="split-2-wide">
        <MolimoPanel tabTitle="TRANSITION CANVAS" tabRight={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--champagne)' }}>CENA {scene}</span>} tier="ancestral" flush>
          <div style={{ position: 'relative', height: 270, background: scene === 'A' ? '#17130f' : '#100e0c', padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-display)', fontSize: 10, letterSpacing: '1.5px', color: 'var(--champagne)' }}>
              <span>{scene === 'A' ? 'CENA A · MENU PRINCIPAL / CUTSCENE' : 'CENA B · GAMEPLAY / REGIÃO'}</span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--sand)' }}>SILENCIOSA</span>
            </div>
            <div style={{ alignSelf: 'center', fontFamily: 'var(--font-display)', fontSize: 22, letterSpacing: '4px', color: 'rgba(230,211,163,0.35)' }}>◆ MOLIMO ◆</div>
            <span style={{ fontSize: 10, color: 'var(--sand)' }}>{scene === 'A' ? 'Estado: Cena Atual Ativa' : 'Nova cena revelada'}</span>
            {showGrid && <div className="pixel-grid-layer" />}
            <div style={{ position: 'absolute', inset: 0, background: 'var(--void)', opacity, transition: `opacity ${duration}ms ease`, pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="veins-layer" style={{ opacity: veinsAlpha }} />
              <span style={{ position: 'relative', color: 'var(--gold)', fontSize: 26 }}>◆</span>
            </div>
          </div>
        </MolimoPanel>

        <MolimoPanel tabTitle="PARÂMETROS THE VEINS" tier="royal" showVeins={showVeins}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <MolimoButton compact variant="primary" diamond fullWidth disabled={busy} onClick={runTransition}>
              {busy ? 'A Transitar...' : 'Executar Transição (A ↔ B)'}
            </MolimoButton>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <MetricCard label="Fase" value={busy ? 'TRANSIT' : 'OPEN'} color="var(--champagne)" />
              <MetricCard label="Cena" value={scene} />
              <MetricCard label="Áudio" value="Silêncio" color="var(--champagne-stamina)" />
            </div>
            <MolimoDivider />
            <LabeledSlider label="Duração" value={duration} min={300} max={1400} displayValue={`${duration} ms`} onChange={setDuration} />
            <LabeledSlider label="Opacidade Veins" value={veinsAlpha} min={0.2} max={1} step={0.05} displayValue={`${Math.round(veinsAlpha * 100)}%`} onChange={setVeinsAlpha} />
          </div>
        </MolimoPanel>
      </div>
    </div>
  );
};

/* ── SOUND KIT ─────────────────────────────────────────────────────────────── */
export const SoundKitView: React.FC<{ showVeins: boolean }> = ({ showVeins }) => {
  const [master, setMaster] = useState(0.85);
  const [ui, setUi] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [last, setLast] = useState<string | null>(null);

  useEffect(() => configureUiAudio(master, ui, muted), [master, ui, muted]);

  const sounds = [
    { id: 'UI_Select', sound: 'select' as const, meta: 'Mono · 75ms · UISoundId.UI_Select', desc: 'Navegação / foco / hover / troca de tecla VKB' },
    { id: 'UI_Enter', sound: 'enter' as const, meta: 'Estéreo · 185ms · UISoundId.UI_Enter', desc: 'Confirmar botão / inserir letra / aplicar Settings' },
    { id: 'UI_Exit', sound: 'exit' as const, meta: 'Mono · 165ms · UISoundId.UI_Exit', desc: 'Cancelar / Back / Delete / Quit Modal / erro' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader title="06. Áudio UI & Cutscene" subtitle="Audição direta dos 3 WAVs oficiais (48kHz/24-bit) via Web Audio." />
      <div className="split-2">
        <MolimoPanel tabTitle="MOLIMO_UI_SOUNDKIT" tier="ancestral" showVeins={showVeins}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {sounds.map((s) => (
              <div key={s.id} style={{ padding: 10, background: 'var(--obsidian)', border: `1px solid ${last === s.id ? 'var(--champagne)' : 'rgba(122,94,59,0.45)'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 12, color: 'var(--champagne)', fontWeight: 600 }}>{s.id}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--sand)' }}>{s.meta}</div>
                  <div style={{ fontSize: 10, color: 'var(--ivory)', marginTop: 2 }}>{s.desc}</div>
                </div>
                <MolimoButton compact variant="primary" diamond disabled={muted} onClick={() => { setLast(s.id); playUiSound(s.sound); }}>
                  Ouvir
                </MolimoButton>
              </div>
            ))}
          </div>
        </MolimoPanel>

        <MolimoPanel tabTitle="MIXER UI" tier="royal" showVeins={showVeins}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <MetricCard label="WAVs" value="3" color="var(--champagne)" />
              <MetricCard label="Taxa" value="48kHz" />
              <MetricCard label="Trans." value="0 Som" color="var(--champagne-stamina)" />
            </div>
            <MolimoDivider />
            <LabeledSlider label="Master Volume" value={master} min={0} max={1} step={0.01} displayValue={`${Math.round(master * 100)}%`} onChange={setMaster} />
            <LabeledSlider label="UI Volume" value={ui} min={0} max={1} step={0.01} displayValue={`${Math.round(ui * 100)}%`} onChange={setUi} />
            <MolimoButton compact fullWidth variant={muted ? 'danger' : 'secondary'} onClick={() => setMuted(!muted)}>
              {muted ? 'Silenciado (Ativar)' : 'Áudio Ativo (Silenciar)'}
            </MolimoButton>
          </div>
        </MolimoPanel>
      </div>
    </div>
  );
};
