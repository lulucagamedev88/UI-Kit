import React, { useCallback, useEffect, useRef, useState } from 'react';
import { configureUiAudio, playUiSound } from '../audio/uiAudio';
import {
  LabeledSlider,
  LabeledToggle,
  MetricCard,
  MolimoButton,
  MolimoDivider,
  MolimoPanel,
  SectionHeader,
} from '../components/MolimoPrimitives';
import { useI18n } from '../i18n/translations';

/* ── HUD ───────────────────────────────────────────────────────────────────── */
export const HUD_PRESETS = [
  { key: 'exploracao', label: 'Exploração', hp: 100, stamina: 100, xp: 42 },
  { key: 'combate', label: 'Em Combate', hp: 78, stamina: 62, xp: 65 },
  { key: 'critico', label: 'Vida Crítica', hp: 20, stamina: 48, xp: 65 },
  { key: 'stamina_baixa', label: 'Stamina Baixa', hp: 82, stamina: 18, xp: 78 },
];

export const HudView: React.FC<{
  showGrid: boolean;
  showVeins: boolean;
  hp: number;
  stamina: number;
  xp: number;
  aspectLabel?: string;
  fill?: boolean;
}> = ({ showGrid, hp, stamina, xp, aspectLabel = '16:9', fill = false }) => {
  const { t } = useI18n();
  const player = 'KIM';
  const [trailHp, setTrailHp] = useState(hp);
  const critical = hp <= 25;

  useEffect(() => {
    if (hp >= trailHp) {
      setTrailHp(hp);
      return;
    }
    const t = setTimeout(() => setTrailHp(hp), 360);
    return () => clearTimeout(t);
  }, [hp, trailHp]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, ...(fill ? { flex: 1, minHeight: 0 } : {}) }}>
      <SectionHeader
        title={t.hud.headerTitle}
        subtitle={t.hud.headerSubtitle(aspectLabel)}
      />

      <MolimoPanel
        tabTitle={`HUD IN-GAME · ${aspectLabel.toUpperCase()}`}
        tabRight={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: critical ? 'var(--ruby-highlight)' : 'var(--champagne)' }}>{critical ? t.hud.critical : t.hud.stable}</span>}
        tier="ancestral"
        flush
        fill={fill}
      >
        <div
          className="backdrop-ruins"
          style={{
            flex: fill ? 1 : undefined,
            minHeight: 300,
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            alignItems: 'flex-start',
          }}
        >
          {showGrid && <div className="pixel-grid-layer" />}

          {/* Compact outline-free Hyper Light Drifter-inspired HUD cluster */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 8px',
            background: 'rgba(11, 9, 7, 0.54)',
            backdropFilter: 'blur(2px)',
          }}>
            {/* Retrato pequeno à esquerda */}
            <div style={{
              width: 38,
              height: 38,
              flexShrink: 0,
              background: 'rgba(13, 11, 9, 0.86)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <img src="/assets/molimo/hud_kim_portrait_demo.png" alt="Kim" className="pixelated" style={{ width: 34, height: 34, objectFit: 'contain' }} />
            </div>

            {/* Cluster curto de segmentos HP (Ruby), Stamina (Champanhe) e XP (Gold) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
              <strong style={{
                fontFamily: 'var(--font-display)',
                fontSize: 9,
                lineHeight: 1,
                letterSpacing: '1.8px',
                color: critical ? 'var(--ruby-highlight)' : 'var(--ivory)',
              }}>
                {player}
              </strong>

              {/* HP: 4 segmentos curtos com rastro de dano retardado */}
              <div style={{ display: 'flex', gap: 2 }} aria-label="HP">
                {[0, 1, 2, 3].map((idx) => {
                  const segMin = idx * 25;
                  const trailFill = Math.max(0, Math.min(100, ((trailHp - segMin) / 25) * 100));
                  const hpFill = Math.max(0, Math.min(100, ((hp - segMin) / 25) * 100));
                  return (
                    <div key={idx} style={{ position: 'relative', width: 18, height: 6, background: 'rgba(13, 11, 9, 0.88)', overflow: 'hidden' }}>
                      <div style={{ position: 'absolute', inset: '0 auto 0 0', width: `${trailFill}%`, background: 'var(--ruby-trail)', transition: 'width 480ms ease' }} />
                      <div style={{ position: 'absolute', inset: '0 auto 0 0', width: `${hpFill}%`, background: critical ? 'var(--ruby-highlight)' : 'var(--ruby)', transition: 'width 150ms ease' }} />
                    </div>
                  );
                })}
              </div>

              {/* Stamina: 3 micro-blocos menores que a barra de vida logo abaixo do HP */}
              <div style={{ display: 'flex', gap: 2 }} aria-label="Stamina">
                {[0, 1, 2].map((idx) => {
                  const segSpan = 100 / 3;
                  const segMin = idx * segSpan;
                  const stamFill = Math.max(0, Math.min(100, ((stamina - segMin) / segSpan) * 100));
                  return (
                    <div key={idx} style={{ width: 12, height: 3.5, background: 'rgba(13, 11, 9, 0.88)', overflow: 'hidden' }}>
                      <div style={{ width: `${stamFill}%`, height: '100%', background: '#dfcfa6', transition: 'width 160ms ease' }} />
                    </div>
                  );
                })}
              </div>

              {/* XP: 3 micro-blocos menores logo abaixo da Stamina, com mesmo comportamento de esgotamento e preenchimento */}
              <div style={{ display: 'flex', gap: 2 }} aria-label="XP">
                {[0, 1, 2].map((idx) => {
                  const segSpan = 100 / 3;
                  const segMin = idx * segSpan;
                  const xpFill = Math.max(0, Math.min(100, ((xp - segMin) / segSpan) * 100));
                  return (
                    <div key={idx} style={{ width: 12, height: 2.5, background: 'rgba(13, 11, 9, 0.88)', overflow: 'hidden' }}>
                      <div style={{ width: `${xpFill}%`, height: '100%', background: 'var(--gold)', transition: 'width 160ms ease' }} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </MolimoPanel>
    </div>
  );
};

/* ── WORLD MAP (HYPER LIGHT DRIFTER INTERACTIVE CARTOGRAPHY) ───────────────── */
type ExploreState = 'Descoberto' | 'Em Progresso' | 'Bloqueado';
type MapFilter = 'Todos' | ExploreState;

interface MapRegionNode {
  id: string;
  name: string;
  code: string;
  state: ExploreState;
  objective: string;
  desc: string;
  x: number;
  y: number;
  isKimHere?: boolean;
  hasObjective?: boolean;
}

const INIT_REGIONS: MapRegionNode[] = [
  {
    id: 'central',
    name: 'Santuário Exterior',
    code: 'SEC-01',
    state: 'Descoberto',
    objective: 'Ativar o monólito central de Molimo',
    desc: 'Setor central estabilizado com rota direta para o norte e arquivo de bronze.',
    x: 50,
    y: 52,
    isKimHere: true,
  },
  {
    id: 'north',
    name: 'Cidadela do Norte',
    code: 'SEC-02',
    state: 'Em Progresso',
    objective: 'Restaurar 2 veias solares da torre',
    desc: 'Setor elevado com sinal ativo do objetivo principal.',
    x: 50,
    y: 20,
    hasObjective: true,
  },
  {
    id: 'east',
    name: 'Arquivo de Bronze',
    code: 'SEC-03',
    state: 'Descoberto',
    objective: 'Recuperar o selo antigo de passagem',
    desc: 'Câmara de registos e relíquias ligada ao corredor oriental.',
    x: 78,
    y: 46,
  },
  {
    id: 'west',
    name: 'Abismo Ocidental',
    code: 'SEC-04',
    state: 'Bloqueado',
    objective: 'Acesso selado · requer Selo Real',
    desc: 'Passagem bloqueada por comporta ancestral.',
    x: 20,
    y: 44,
  },
  {
    id: 'south',
    name: 'Jardim Submerso',
    code: 'SEC-05',
    state: 'Em Progresso',
    objective: 'Drenar a câmara inferior de Solis',
    desc: 'Ruínas alagadas em reconhecimento tático.',
    x: 52,
    y: 80,
  },
  {
    id: 'observatory',
    name: 'Observatório Solar',
    code: 'SEC-06',
    state: 'Bloqueado',
    objective: 'Sinal fraco · região não visitada',
    desc: 'Setor exterior ainda fora do alcance cartográfico.',
    x: 78,
    y: 78,
  },
];

const MAP_ROUTES: Array<[string, string]> = [
  ['central', 'north'],
  ['central', 'east'],
  ['central', 'west'],
  ['central', 'south'],
  ['east', 'observatory'],
  ['south', 'observatory'],
];

const MAP_FILTERS: MapFilter[] = ['Todos', 'Descoberto', 'Em Progresso', 'Bloqueado'];

export const WorldMapView: React.FC<{ showGrid: boolean; showVeins: boolean }> = ({ showGrid, showVeins }) => {
  const { t } = useI18n();
  const [regions, setRegions] = useState<MapRegionNode[]>(INIT_REGIONS);
  const [selectedId, setSelectedId] = useState<string>('central');
  const [hasInteracted, setHasInteracted] = useState(false);
  const [filter, setFilter] = useState<MapFilter>('Todos');
  const [showRoutes, setShowRoutes] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragOriginRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const selected = regions.find((r) => r.id === selectedId) ?? regions[0];

  const focusRegion = useCallback((reg: MapRegionNode, nextZoom?: number) => {
    const z = nextZoom ?? Math.max(1.12, zoom);
    setPan({
      x: Math.max(-140, Math.min(140, (50 - reg.x) * 3.1)),
      y: Math.max(-110, Math.min(110, (50 - reg.y) * 2.1)),
    });
    if (nextZoom !== undefined) setZoom(z);
  }, [zoom]);

  const selectAndFocus = useCallback((reg: MapRegionNode) => {
    playUiSound('select');
    setHasInteracted(true);
    setSelectedId(reg.id);
    focusRegion(reg, Math.max(1.1, zoom));
  }, [focusRegion, zoom]);

  const cycleState = useCallback((id: string) => {
    playUiSound('enter');
    setRegions((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const next: ExploreState =
          r.state === 'Bloqueado' ? 'Descoberto' : r.state === 'Descoberto' ? 'Em Progresso' : 'Bloqueado';
        return { ...r, state: next };
      }),
    );
  }, []);

  useEffect(() => {
    const onGamepadCmd = (ev: Event) => {
      const detail = (ev as CustomEvent<{ type: string; rx?: number; ry?: number; zoomDelta?: number }>).detail;
      if (!detail) return;
      if (detail.type === 'LB') {
        playUiSound('select');
        setFilter((prev) => MAP_FILTERS[(MAP_FILTERS.indexOf(prev) - 1 + MAP_FILTERS.length) % MAP_FILTERS.length]);
      } else if (detail.type === 'RB') {
        playUiSound('select');
        setFilter((prev) => MAP_FILTERS[(MAP_FILTERS.indexOf(prev) + 1) % MAP_FILTERS.length]);
      } else if (detail.type === 'Y') {
        playUiSound('select');
        setShowRoutes((v) => !v);
      } else if (detail.type === 'X') {
        cycleState(selectedId);
      } else if (detail.type === 'RIGHT_STICK') {
        const rx = detail.rx ?? 0;
        const ry = detail.ry ?? 0;
        const zd = detail.zoomDelta ?? 0;
        if (rx !== 0 || ry !== 0) {
          setPan((p) => ({
            x: Math.max(-160, Math.min(160, p.x - rx * 8)),
            y: Math.max(-120, Math.min(120, p.y - ry * 8)),
          }));
        }
        if (zd !== 0) {
          setZoom((z) => Math.max(0.75, Math.min(2.2, +(z + zd).toFixed(2))));
        }
      }
    };
    window.addEventListener('molimo-gamepad-cmd', onGamepadCmd);
    return () => window.removeEventListener('molimo-gamepad-cmd', onGamepadCmd);
  }, [cycleState, selectedId]);

  const stateColor = (state: ExploreState) =>
    state === 'Descoberto' ? '#dfcfa6' : state === 'Em Progresso' ? '#c99848' : '#c94e4e';

  return (
    <div data-gp-scope="map" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader
        title={t.worldMap.headerTitle}
        subtitle={t.worldMap.headerSubtitle}
        trailing={
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--champagne)' }}>
            {t.worldMap.zoom} {Math.round(zoom * 100)}%
          </span>
        }
      />
      <MolimoPanel
        tabTitle={t.worldMap.tabTitle}
        tabRight={<span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--gold)' }}>{selected.code}</span>}
        tier="ancestral"
        showVeins={showVeins}
      >
        <div className="split-2-wide">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {/* Filtro rápido por legenda */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {MAP_FILTERS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    data-gp-id={`map-filter-${f}`}
                    className={`hld-map-filter-btn ${filter === f ? 'active' : ''}`}
                    onClick={() => {
                      playUiSound('select');
                      setFilter(f);
                    }}
                  >
                    {f === 'Todos' ? t.worldMap.all : t.worldMap.states[f]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                data-gp-id="map-layer-toggle"
                className={`hld-map-filter-btn ${showRoutes ? 'active' : ''}`}
                onClick={() => {
                  playUiSound('select');
                  setShowRoutes((v) => !v);
                }}
              >
                {t.worldMap.routes}
              </button>
            </div>

            {/* Canvas interativo sem contornos pesados */}
            <div
              className="hld-map-viewport"
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest('button')) return;
                setDragging(true);
                dragOriginRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
              }}
              onPointerMove={(e) => {
                if (!dragging || !dragOriginRef.current) return;
                const dx = e.clientX - dragOriginRef.current.x;
                const dy = e.clientY - dragOriginRef.current.y;
                setPan({
                  x: Math.max(-160, Math.min(160, dragOriginRef.current.panX + dx)),
                  y: Math.max(-120, Math.min(120, dragOriginRef.current.panY + dy)),
                });
              }}
              onPointerUp={() => {
                setDragging(false);
                dragOriginRef.current = null;
              }}
              onPointerLeave={() => {
                setDragging(false);
                dragOriginRef.current = null;
              }}
              onWheel={(e) => {
                e.preventDefault();
                const delta = e.deltaY < 0 ? 0.12 : -0.12;
                setZoom((z) => Math.max(0.75, Math.min(2.2, +(z + delta).toFixed(2))));
              }}
            >
              <div
                className="hld-map-canvas"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transition: dragging ? 'none' : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <div className="pixel-grid-layer" />

                {/* Linhas de rota discretas */}
                {showRoutes && (
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
                  >
                    {MAP_ROUTES.map(([aId, bId]) => {
                      const a = regions.find((r) => r.id === aId);
                      const b = regions.find((r) => r.id === bId);
                      if (!a || !b) return null;
                      const isBlocked = a.state === 'Bloqueado' || b.state === 'Bloqueado';
                      return (
                        <line
                          key={`${aId}-${bId}`}
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={isBlocked ? 'rgba(140, 45, 45, 0.45)' : 'rgba(223, 207, 166, 0.35)'}
                          strokeWidth={isBlocked ? '0.45' : '0.6'}
                          strokeDasharray={isBlocked ? '1.6 1.4' : undefined}
                        />
                      );
                    })}
                  </svg>
                )}

                {/* Marcadores geométricos por região */}
                {regions.map((reg) => {
                  const isSel = hasInteracted && reg.id === selectedId;
                  const stateCls =
                    reg.state === 'Descoberto' ? 'descoberto' : reg.state === 'Em Progresso' ? 'em-progresso' : 'bloqueado';
                  const dimmed = filter !== 'Todos' && reg.state !== filter;
                  return (
                    <button
                      key={reg.id}
                      type="button"
                      data-gp-id={`map-node-${reg.id}`}
                      className={`hld-map-node ${stateCls} ${isSel ? 'selected' : ''} ${dimmed ? 'dimmed' : ''}`}
                      style={{ left: `${reg.x}%`, top: `${reg.y}%` }}
                      onClick={() => selectAndFocus(reg)}
                    >
                      <span className="hld-node-diamond" />
                      <span className="hld-node-label">{reg.state === 'Bloqueado' ? '???' : reg.code}</span>
                    </button>
                  );
                })}

                {/* Indicador pulsante da posição atual de Kim / Molimo */}
                {regions
                  .filter((r) => r.isKimHere)
                  .map((kimReg) => (
                    <React.Fragment key={`kim-${kimReg.id}`}>
                      <span className="hld-kim-pulse" style={{ left: `${kimReg.x}%`, top: `${kimReg.y - 7}%` }} />
                      <img
                        src="/assets/molimo/map_marker_kim.png"
                        alt="Posição de Kim"
                        className="pixelated"
                        style={{ position: 'absolute', left: `${kimReg.x}%`, top: `${kimReg.y - 7}%`, width: 16, height: 16, transform: 'translate(-50%,-50%)', pointerEvents: 'none' }}
                      />
                    </React.Fragment>
                  ))}

                {/* Marcador geométrico de objetivo */}
                {regions
                  .filter((r) => r.hasObjective)
                  .map((objReg) => (
                    <img
                      key={`obj-${objReg.id}`}
                      src="/assets/molimo/map_marker_objective.png"
                      alt="Objetivo"
                      className="pixelated"
                      style={{ position: 'absolute', left: `${objReg.x + 6}%`, top: `${objReg.y - 6}%`, width: 14, height: 14, transform: 'translate(-50%,-50%)', pointerEvents: 'none' }}
                    />
                  ))}
              </div>
              {showGrid && <div className="pixel-grid-layer" />}
              <img
                src="/assets/molimo/map_compass_rose_base.png"
                alt="Rosa dos ventos"
                className="pixelated"
                style={{ position: 'absolute', top: 10, right: 10, width: 30, height: 30, opacity: 0.78, pointerEvents: 'none' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                <MolimoButton gpId="map-zoom-in" compact onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.2).toFixed(2)))}>{t.worldMap.zoomIn}</MolimoButton>
                <MolimoButton gpId="map-zoom-out" compact onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.2).toFixed(2)))}>{t.worldMap.zoomOut}</MolimoButton>
                <MolimoButton
                  gpId="map-center-kim"
                  compact
                  variant="ghost"
                  onClick={() => {
                    playUiSound('select');
                    const kimReg = regions.find((r) => r.isKimHere) ?? regions[0];
                    setSelectedId(kimReg.id);
                    setHasInteracted(true);
                    setPan({ x: 0, y: 0 });
                    setZoom(1);
                  }}
                >
                  {t.worldMap.centerKim}
                </MolimoButton>
              </div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, color: 'var(--sand-muted)' }}>
                {t.worldMap.hint}
              </span>
            </div>
          </div>

          {/* Painel lateral compacto outline-free */}
          <div className="hld-map-inspector">
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--sand-muted)', letterSpacing: '1.2px' }}>
                {selected.code} {selected.isKimHere ? t.worldMap.currentPos : ''}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 13.5, fontWeight: 600, color: 'var(--ivory)', marginTop: 2 }}>
                {t.worldMap.regions[selected.id]?.name ?? selected.name}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, transform: 'rotate(45deg)', background: stateColor(selected.state) }} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: stateColor(selected.state) }}>
                {t.worldMap.states[selected.state].toUpperCase()}
              </span>
            </div>

            <div style={{ borderTop: '1px solid rgba(122,94,59,0.22)', paddingTop: 8 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 8.5, letterSpacing: '1.4px', color: 'var(--gold)' }}>
                {t.worldMap.objective}
              </div>
              <div style={{ fontSize: 11, color: 'var(--champagne)', marginTop: 3, lineHeight: 1.45 }}>
                {t.worldMap.regions[selected.id]?.objective ?? selected.objective}
              </div>
            </div>

            <p style={{ fontSize: 10.5, color: 'var(--parchment)', lineHeight: 1.5 }}>{t.worldMap.regions[selected.id]?.desc ?? selected.desc}</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
              <MolimoButton gpId="map-focus-btn" compact variant="primary" diamond fullWidth onClick={() => selectAndFocus(selected)}>
                {t.worldMap.focusRegion}
              </MolimoButton>
              <MolimoButton gpId="map-cycle-state-btn" compact fullWidth onClick={() => cycleState(selected.id)}>
                {t.worldMap.cycleState}
              </MolimoButton>
            </div>
          </div>
        </div>
      </MolimoPanel>
    </div>
  );
};

/* ── SOUND KIT ─────────────────────────────────────────────────────────────── */
export const SoundKitView: React.FC<{ showVeins: boolean }> = ({ showVeins }) => {
  const { t } = useI18n();
  const [master, setMaster] = useState(0.85);
  const [ui, setUi] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [last, setLast] = useState<string | null>(null);

  useEffect(() => configureUiAudio(master, ui, muted), [master, ui, muted]);

  const sounds = [
    { id: 'UI_Select' as const, sound: 'select' as const, meta: 'Mono · 75ms · UISoundId.UI_Select', desc: t.soundKit.descs.UI_Select },
    { id: 'UI_Enter' as const, sound: 'enter' as const, meta: 'Estéreo · 185ms · UISoundId.UI_Enter', desc: t.soundKit.descs.UI_Enter },
    { id: 'UI_Exit' as const, sound: 'exit' as const, meta: 'Mono · 165ms · UISoundId.UI_Exit', desc: t.soundKit.descs.UI_Exit },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <SectionHeader title={t.soundKit.headerTitle} subtitle={t.soundKit.headerSubtitle} />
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
                  {t.soundKit.listen}
                </MolimoButton>
              </div>
            ))}
          </div>
        </MolimoPanel>

        <MolimoPanel tabTitle={t.soundKit.mixerTab} tier="royal" showVeins={showVeins}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <MetricCard label="WAVs" value="3" color="var(--champagne)" />
              <MetricCard label={t.soundKit.rate} value="48kHz" />
              <MetricCard label={t.soundKit.transition} value={t.soundKit.zeroSound} color="var(--champagne-stamina)" />
            </div>
            <MolimoDivider />
            <LabeledSlider label={t.soundKit.masterVol} value={master} min={0} max={1} step={0.01} displayValue={`${Math.round(master * 100)}%`} onChange={setMaster} />
            <LabeledSlider label={t.soundKit.uiVol} value={ui} min={0} max={1} step={0.01} displayValue={`${Math.round(ui * 100)}%`} onChange={setUi} />
            <MolimoButton compact fullWidth variant={muted ? 'danger' : 'secondary'} onClick={() => setMuted(!muted)}>
              {muted ? t.soundKit.mutedBtn : t.soundKit.activeBtn}
            </MolimoButton>
          </div>
        </MolimoPanel>
      </div>
    </div>
  );
};
