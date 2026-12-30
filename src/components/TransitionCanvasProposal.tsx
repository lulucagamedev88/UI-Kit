import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArchitecturalTabButton, PixelButton, PixelDivider, PixelPanel } from './PixelFrame';
import { PixelCrestEmblem } from './PixelSprites';

type TransitionPhase = 'OPEN' | 'CLOSING' | 'CLOSED_HOLD' | 'OPENING';
type PropagationDirection =
  | 'edges_to_center'
  | 'center_to_edges'
  | 'left_to_right'
  | 'right_to_left'
  | 'top_to_bottom'
  | 'bottom_to_top';
type TransitionResolution = '1920x1080' | '2560x1080' | '3440x1440';
type TransitionTab = 'ciclo' | 'responsividade' | 'parametros' | 'unity';

interface TransitionConfig {
  durationMs: number;
  propagationSpeed: number;
  textureScale: number;
  veinsOpacity: number;
  contrastIntensity: number;
  goldColor: string;
  backgroundColor: string;
  direction: PropagationDirection;
}

const GOLD_PRESETS = [
  { label: 'Ouro Antigo', hex: '#C8A25A' },
  { label: 'Ouro Champanhe', hex: '#E6D3A3' },
  { label: 'Bronze', hex: '#7A5E3B' },
];

const BG_PRESETS = [
  { label: 'Obsidiana', hex: '#0B0907' },
  { label: 'Castanho Escuro', hex: '#14110E' },
  { label: 'Marrom Profundo', hex: '#1B1510' },
  { label: 'Preto', hex: '#070605' },
];

const DIRECTION_OPTIONS: { id: PropagationDirection; label: string }[] = [
  { id: 'edges_to_center', label: 'Extremidades → Centro' },
  { id: 'center_to_edges', label: 'Centro → Extremidades' },
  { id: 'left_to_right', label: 'Esquerda → Direita' },
  { id: 'right_to_left', label: 'Direita → Esquerda' },
  { id: 'top_to_bottom', label: 'Cima → Baixo' },
  { id: 'bottom_to_top', label: 'Baixo → Cima' },
];

const GRID_COLS = 16;
const GRID_ROWS = 9;

interface MaskCell {
  col: number;
  row: number;
  order: number;
}

function buildMaskCells(direction: PropagationDirection): MaskCell[] {
  const cells: MaskCell[] = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const nx = (col + 0.5) / GRID_COLS;
      const ny = (row + 0.5) / GRID_ROWS;
      const edgeDist = Math.min(nx, 1 - nx, ny, 1 - ny) * 2;
      const jitter = (((col * 37 + row * 19 + col * row * 7) % 13) / 13) * 0.16;

      let baseOrder = edgeDist;
      if (direction === 'center_to_edges') baseOrder = 1 - edgeDist;
      else if (direction === 'left_to_right') baseOrder = nx;
      else if (direction === 'right_to_left') baseOrder = 1 - nx;
      else if (direction === 'top_to_bottom') baseOrder = ny;
      else if (direction === 'bottom_to_top') baseOrder = 1 - ny;

      const order = Math.max(0, Math.min(1, baseOrder * 0.84 + jitter));
      cells.push({ col, row, order });
    }
  }
  return cells;
}

/**
 * Curtain renderer reusing exclusively the original Artfact/Alert_Health_copy_237dfec9.png pattern
 * ("As Veias do Reino" — linhas, quadrados e retângulos interligados) without inventing new branches.
 */
const VeinsTransitionCurtain: React.FC<{
  progress: number; // 0 = open, 1 = full coverage
  config: TransitionConfig;
  className?: string;
}> = ({ progress, config, className = '' }) => {
  const cells = useMemo(() => buildMaskCells(config.direction), [config.direction]);

  if (progress <= 0.001) return null;

  const shaped = Math.min(1, Math.max(0, Math.pow(progress, 1 / config.propagationSpeed)));
  const isFullHold = progress >= 0.995;
  const tileW = Math.round(480 * config.textureScale);
  const tileH = Math.round(274 * config.textureScale);
  const maskUrl = "url('/assets/aistudio/Alert_Health_copy_237dfec9.png')";
  const veinsOpacity = Math.min(1, config.veinsOpacity * config.contrastIntensity);
  const sigilOpacity = Math.max(0, Math.min(1, (shaped - 0.38) / 0.45));

  return (
    <div className={`pointer-events-none select-none overflow-hidden ${className}`}>
      {/* Progressive curtain tiles */}
      <div
        className="absolute inset-0 grid"
        style={{
          gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${GRID_ROWS}, minmax(0, 1fr))`,
        }}
      >
        {cells.map((cell) => {
          const threshold = cell.order * 0.72;
          const local = isFullHold ? 1 : Math.max(0, Math.min(1, (shaped - threshold) / 0.22));
          return (
            <div
              key={`${cell.col}-${cell.row}`}
              style={{
                backgroundColor: config.backgroundColor,
                opacity: local,
              }}
            />
          );
        })}
      </div>

      {/* Exact Original Artfact / The Veins Pattern masked to reveal progress */}
      <div
        className="absolute inset-0"
        style={{
          opacity: isFullHold ? veinsOpacity : veinsOpacity * Math.min(1, shaped * 1.25),
          backgroundColor: config.goldColor,
          WebkitMaskImage: maskUrl,
          maskImage: maskUrl,
          WebkitMaskRepeat: 'repeat',
          maskRepeat: 'repeat',
          WebkitMaskSize: `${tileW}px ${tileH}px`,
          maskSize: `${tileW}px ${tileH}px`,
          maskMode: 'luminance',
        }}
      />

      {/* Restrained Central Diamond Sigil */}
      {sigilOpacity > 0.02 && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ opacity: sigilOpacity }}
        >
          <svg viewBox="0 0 280 56" className="w-[260px] sm:w-[340px] h-14" aria-hidden="true">
            <line x1="16" y1="28" x2="118" y2="28" stroke={config.goldColor} strokeOpacity="0.45" strokeWidth="1" />
            <line x1="162" y1="28" x2="264" y2="28" stroke={config.goldColor} strokeOpacity="0.45" strokeWidth="1" />
            <polygon
              points="140,10 158,28 140,46 122,28"
              fill={config.backgroundColor}
              stroke={config.goldColor}
              strokeWidth="1.2"
            />
            <polygon points="140,22 146,28 140,34 134,28" fill={config.goldColor} />
          </svg>
        </div>
      )}
    </div>
  );
};

const DemoSceneBackdrop: React.FC<{ scene: 'scene_a' | 'scene_b' }> = ({ scene }) => {
  if (scene === 'scene_a') {
    return (
      <div className="absolute inset-0 bg-[#17130F] flex flex-col justify-between p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#5B4732]/40 pb-2">
          <span className="font-royal text-xs tracking-[0.16em] text-[#E6D3A3]">
            CENA A · MENU PRINCIPAL / CUTSCENE
          </span>
          <span className="font-mono text-[11px] text-[#A69578]">Transição silenciosa</span>
        </div>

        <svg viewBox="0 0 320 120" shapeRendering="crispEdges" className="w-full max-w-[620px] mx-auto pixel-art opacity-85" aria-hidden="true">
          <rect x="0" y="96" width="320" height="24" fill="#221C16" />
          <rect x="0" y="94" width="320" height="2" fill="#5E4B38" />
          <rect x="110" y="34" width="16" height="60" fill="#2E2720" />
          <rect x="194" y="34" width="16" height="60" fill="#2E2720" />
          <rect x="126" y="28" width="68" height="8" fill="#5E4B38" />
          <rect x="152" y="18" width="16" height="14" fill="#C8A25A" />
        </svg>

        <div className="flex items-center justify-between text-xs text-[#A69578]">
          <span>Estado: Cena Atual Ativa</span>
          <span className="font-mono">0% Cobertura</span>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 bg-[#100E0C] flex flex-col justify-between p-6 sm:p-8">
      <div className="flex items-center justify-between border-b border-[#C8A25A]/45 pb-2">
        <span className="font-royal text-xs tracking-[0.16em] text-[#EFE3C8]">
          CENA B · GAMEPLAY / REGIÃO DO REINO
        </span>
        <span className="font-mono text-[11px] text-[#E6D3A3]">Nova cena revelada</span>
      </div>

      <svg viewBox="0 0 320 120" shapeRendering="crispEdges" className="w-full max-w-[620px] mx-auto pixel-art opacity-90" aria-hidden="true">
        <rect x="0" y="96" width="320" height="24" fill="#1A1714" />
        <rect x="0" y="94" width="320" height="2" fill="#7A5E3B" />
        <rect x="44" y="16" width="232" height="78" fill="#14110E" />
        <rect x="92" y="24" width="12" height="70" fill="#2B231C" />
        <rect x="216" y="24" width="12" height="70" fill="#2B231C" />
        <rect x="150" y="40" width="20" height="20" fill="#C8A25A" />
        <rect x="154" y="44" width="12" height="12" fill="#E6D3A3" />
      </svg>

      <div className="flex items-center justify-between text-xs text-[#E6D3A3]">
        <span>Estado: Próxima Cena Ativa</span>
        <span className="font-mono">Transição concluída</span>
      </div>
    </div>
  );
};

export const TransitionCanvasProposal: React.FC<{
  showGrid?: boolean;
  showVeins?: boolean;
}> = ({ showGrid = false }) => {
  const [config, setConfig] = useState<TransitionConfig>({
    durationMs: 1200,
    propagationSpeed: 1.0,
    textureScale: 1.0,
    veinsOpacity: 0.72,
    contrastIntensity: 1.0,
    goldColor: '#C8A25A',
    backgroundColor: '#0B0907',
    direction: 'edges_to_center',
  });

  const [progress, setProgress] = useState<number>(0);
  const [phase, setPhase] = useState<TransitionPhase>('OPEN');
  const [activeScene, setActiveScene] = useState<'scene_a' | 'scene_b'>('scene_a');
  const [statusMessage, setStatusMessage] = useState<string>('Cena pronta e visível.');
  const [viewportRes, setViewportRes] = useState<TransitionResolution>('1920x1080');
  const [showSafeMargins, setShowSafeMargins] = useState<boolean>(false);
  const [fullscreenTest, setFullscreenTest] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<TransitionTab>('ciclo');

  const rafRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);

  const stopAnimations = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopAnimations();
  }, [stopAnimations]);

  const animateProgress = useCallback(
    (from: number, to: number, onComplete: () => void) => {
      stopAnimations();
      const startTime = performance.now();
      const duration = Math.max(250, config.durationMs);

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const value = from + (to - from) * t;
        setProgress(value);

        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          setProgress(to);
          onComplete();
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [config.durationMs, stopAnimations]
  );

  const handleCloseTransition = () => {
    setPhase('CLOSING');
    setStatusMessage('A fechar a tela com o padrão original As Veias do Reino...');
    animateProgress(progress >= 0.99 ? 0 : progress, 1, () => {
      setPhase('CLOSED_HOLD');
      setStatusMessage('Cobertura total ativa. A aguardar troca silenciosa de cena.');
    });
  };

  const handleOpenTransition = () => {
    const startFrom = progress <= 0.01 ? 1 : progress;
    if (progress <= 0.01) setProgress(1);
    setPhase('OPENING');
    setStatusMessage('A abrir a cortina para revelar a cena...');
    animateProgress(startFrom, 0, () => {
      setPhase('OPEN');
      setStatusMessage('Cena totalmente visível.');
    });
  };

  const handlePlayFullTransition = (useFullscreen = false) => {
    if (useFullscreen) setFullscreenTest(true);
    setPhase('CLOSING');
    setStatusMessage('1/3 · A fechar cena atual...');

    animateProgress(0, 1, () => {
      setPhase('CLOSED_HOLD');
      setStatusMessage('2/3 · Cobertura total: troca silenciosa nos bastidores...');

      holdTimerRef.current = window.setTimeout(() => {
        setActiveScene((prev) => (prev === 'scene_a' ? 'scene_b' : 'scene_a'));
        setPhase('OPENING');
        setStatusMessage('3/3 · Próxima cena pronta — a abrir As Veins...');

        animateProgress(1, 0, () => {
          setPhase('OPEN');
          setStatusMessage('Transição completa concluída.');
          if (useFullscreen) setFullscreenTest(false);
        });
      }, 550);
    });
  };

  const handleManualScrub = (val: number) => {
    stopAnimations();
    setProgress(val);
    if (val >= 0.995) {
      setPhase('CLOSED_HOLD');
      setStatusMessage('Cobertura total (100%) — troca oculta antes da abertura.');
    } else if (val <= 0.005) {
      setPhase('OPEN');
      setStatusMessage('Cena pronta e visível (0%).');
    } else {
      setPhase('CLOSING');
      setStatusMessage(`Pré-visualização manual (${Math.round(val * 100)}%).`);
    }
  };

  const isUltrawide = viewportRes === '2560x1080' || viewportRes === '3440x1440';

  const phaseLabel =
    phase === 'CLOSED_HOLD'
      ? 'COBERTURA TOTAL'
      : phase === 'CLOSING'
      ? 'A FECHAR'
      : phase === 'OPENING'
      ? 'A ABRIR'
      : 'ABERTA';

  return (
    <div className="space-y-6">
      {fullscreenTest && (
        <div className="fixed inset-0 z-50 pointer-events-auto" role="status" aria-live="polite" aria-label="Transition Canvas em ecrã inteiro">
          <VeinsTransitionCurtain progress={progress} config={config} className="w-full h-full" />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-royal text-xl tracking-wide text-[#EFE3C8]">05. Transition Canvas — The Veins</h3>
          <p className="text-sm text-[#A69578]">
            Reutiliza exclusivamente o recurso original Artfact/The Veins nas transições Menu → Cutscene, Cutscene → Gameplay, Mudança de Região e Regresso ao Menu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PixelButton size="sm" variant="secondary" soundRole="none" onClick={handleCloseTransition}>
            CLOSE TRANSITION
          </PixelButton>
          <PixelButton size="sm" variant="secondary" soundRole="none" onClick={handleOpenTransition}>
            OPEN TRANSITION
          </PixelButton>
          <PixelButton size="sm" variant="primary" sigil="diamond" soundRole="none" onClick={() => handlePlayFullTransition(false)}>
            PLAY FULL TRANSITION
          </PixelButton>
        </div>
      </div>

      {/* Real-Time Transition Viewport */}
      <PixelPanel
        variant="ancestral"
        tabTitle="TRANSITION CANVAS"
        tabRight={<span className="font-mono text-[11px] tabular-nums text-[#E6D3A3]">{Math.round(progress * 100)}%</span>}
        className="overflow-hidden"
      >
        <div className={`relative w-full ${isUltrawide ? 'aspect-[21/9]' : 'aspect-[16/9]'} min-h-[460px] bg-[#0B0907] overflow-hidden select-none`}>
          <DemoSceneBackdrop scene={activeScene} />
          <VeinsTransitionCurtain progress={progress} config={config} className="absolute inset-0 z-20" />

          {phase === 'CLOSED_HOLD' && (
            <div className="absolute inset-x-0 bottom-4 z-30 flex items-center justify-center pointer-events-none px-4">
              <div className="bg-[#0B0907]/90 px-5 py-2 border-t border-b border-[#C8A25A]/70 flex items-center gap-3">
                <PixelCrestEmblem size={20} />
                <span className="font-royal text-xs tracking-wider text-[#E6D3A3]">COBERTURA COMPLETA · 100%</span>
              </div>
            </div>
          )}

          {showGrid && <div className="absolute inset-0 pixel-grid-overlay pointer-events-none z-40" />}

          {showSafeMargins && (
            <div className="absolute inset-4 sm:inset-6 border border-dashed border-[#E6D3A3]/30 pointer-events-none z-40" aria-hidden="true">
              <span className="absolute top-1 right-2 font-mono text-[10px] text-[#E6D3A3]">
                {viewportRes.replace('x', ' × ')} ({isUltrawide ? '21:9' : '16:9'})
              </span>
            </div>
          )}
        </div>

        <div className="bg-[#110D0A] border-t border-[#7A5E3B]/45 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-royal tracking-wider text-[#E6D3A3] text-[10px] border-r border-[#5B4732] pr-3">
              {phaseLabel}
            </span>
            <span className="text-[#D8C7A4]">{statusMessage}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {phase === 'CLOSED_HOLD' && (
              <ArchitecturalTabButton active soundRole="none" onClick={() => setActiveScene((s) => (s === 'scene_a' ? 'scene_b' : 'scene_a'))}>
                Trocar Cena Oculta ({activeScene === 'scene_a' ? 'A → B' : 'B → A'})
              </ArchitecturalTabButton>
            )}
            <ArchitecturalTabButton soundRole="none" onClick={() => handlePlayFullTransition(true)}>
              Testar em Ecrã Inteiro
            </ArchitecturalTabButton>
            <span className="font-mono tabular-nums text-[#E6D3A3]">{Math.round(progress * 100)}%</span>
          </div>
        </div>
      </PixelPanel>

      {/* Parameter Sliders & Controls */}
      <PixelPanel variant="royal" className="p-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="tc-duration" className="font-royal tracking-wider text-[#E6D3A3]">Duração da Animação</label>
                <span className="font-mono tabular-nums text-[#EFE3C8]">{config.durationMs} ms</span>
              </div>
              <input id="tc-duration" type="range" min={600} max={3000} step={100} value={config.durationMs} onChange={(e) => setConfig((c) => ({ ...c, durationMs: Number(e.target.value) }))} className="w-full accent-[#C8A25A]" />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="tc-speed" className="font-royal tracking-wider text-[#E6D3A3]">Velocidade de Propagação</label>
                <span className="font-mono tabular-nums text-[#EFE3C8]">{config.propagationSpeed.toFixed(1)}×</span>
              </div>
              <input id="tc-speed" type="range" min={0.5} max={2.5} step={0.1} value={config.propagationSpeed} onChange={(e) => setConfig((c) => ({ ...c, propagationSpeed: Number(e.target.value) }))} className="w-full accent-[#C8A25A]" />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="tc-scale" className="font-royal tracking-wider text-[#E6D3A3]">Escala da Textura (The Veins)</label>
                <span className="font-mono tabular-nums text-[#EFE3C8]">{config.textureScale.toFixed(2)}×</span>
              </div>
              <input id="tc-scale" type="range" min={0.75} max={2.0} step={0.25} value={config.textureScale} onChange={(e) => setConfig((c) => ({ ...c, textureScale: Number(e.target.value) }))} className="w-full accent-[#C8A25A]" />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="tc-opacity" className="font-royal tracking-wider text-[#E6D3A3]">Opacidade das Veias</label>
                <span className="font-mono tabular-nums text-[#EFE3C8]">{Math.round(config.veinsOpacity * 100)}%</span>
              </div>
              <input id="tc-opacity" type="range" min={0.25} max={1.0} step={0.05} value={config.veinsOpacity} onChange={(e) => setConfig((c) => ({ ...c, veinsOpacity: Number(e.target.value) }))} className="w-full accent-[#C8A25A]" />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="tc-contrast" className="font-royal tracking-wider text-[#E6D3A3]">Intensidade do Contraste</label>
                <span className="font-mono tabular-nums text-[#EFE3C8]">{config.contrastIntensity.toFixed(2)}×</span>
              </div>
              <input id="tc-contrast" type="range" min={0.6} max={1.6} step={0.05} value={config.contrastIntensity} onChange={(e) => setConfig((c) => ({ ...c, contrastIntensity: Number(e.target.value) }))} className="w-full accent-[#C8A25A]" />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="tc-scrub" className="font-royal tracking-wider text-[#EFE3C8]">Inspeção Manual</label>
                <span className="font-mono tabular-nums text-[#E6D3A3]">{Math.round(progress * 100)}%</span>
              </div>
              <input id="tc-scrub" type="range" min={0} max={1} step={0.01} value={progress} onChange={(e) => handleManualScrub(Number(e.target.value))} className="w-full accent-[#E6D3A3]" />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3.5 lg:border-l lg:border-[#5B4732]/45 lg:pl-5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-royal tracking-wider text-[#E6D3A3]">Cor Dourada</span>
                <span className="font-mono text-[11px] text-[#A69578]">{config.goldColor}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {GOLD_PRESETS.map((g) => (
                  <ArchitecturalTabButton key={g.hex} active={config.goldColor === g.hex} soundRole="none" onClick={() => setConfig((c) => ({ ...c, goldColor: g.hex }))}>
                    {g.label}
                  </ArchitecturalTabButton>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-royal tracking-wider text-[#E6D3A3]">Cor da Cortina</span>
                <span className="font-mono text-[11px] text-[#A69578]">{config.backgroundColor}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {BG_PRESETS.map((bg) => (
                  <ArchitecturalTabButton key={bg.hex} active={config.backgroundColor === bg.hex} soundRole="none" onClick={() => setConfig((c) => ({ ...c, backgroundColor: bg.hex }))}>
                    {bg.label}
                  </ArchitecturalTabButton>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tc-dir" className="block font-royal text-xs tracking-wider text-[#E6D3A3]">Direção de Propagação</label>
              <select id="tc-dir" value={config.direction} onChange={(e) => setConfig((c) => ({ ...c, direction: e.target.value as PropagationDirection }))} className="w-full bg-[#0B0907] text-[#EFE3C8] px-2.5 py-1.5 text-xs border-b border-[#7A5E3B]/75 focus:border-[#E6D3A3] focus:outline-none">
                {DIRECTION_OPTIONS.map((d) => (
                  <option key={d.id} value={d.id}>{d.label}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {(['1920x1080', '2560x1080', '3440x1440'] as TransitionResolution[]).map((res) => (
                  <ArchitecturalTabButton key={res} active={viewportRes === res} soundRole="none" onClick={() => setViewportRes(res)}>
                    {res.replace('x', '×')}
                  </ArchitecturalTabButton>
                ))}
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs text-[#D8C7A4] cursor-pointer">
                <input type="checkbox" checked={showSafeMargins} onChange={(e) => setShowSafeMargins(e.target.checked)} className="accent-[#C8A25A]" />
                <span>Margens</span>
              </label>
            </div>
          </div>
        </div>
      </PixelPanel>

      {/* Deliverables Panel */}
      <PixelPanel variant="ancestral" className="p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
          <div>
            <h4 className="font-royal text-lg tracking-wide text-[#EFE3C8]">Entregáveis &amp; Casos de Uso</h4>
            <p className="text-xs text-[#A69578]">
              Menu → Cutscene, Cutscene → Gameplay, Mudanças de Região e Regresso ao Menu utilizando a textura Artfact original.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'ciclo', label: 'Ciclo de Transição' },
                { id: 'responsividade', label: '16:9 & 21:9' },
                { id: 'parametros', label: 'Fluxos Ligados' },
                { id: 'unity', label: 'Integração Unity 6.5' },
              ] as { id: TransitionTab; label: string }[]
            ).map((t) => (
              <ArchitecturalTabButton key={t.id} active={activeTab === t.id} soundRole="none" onClick={() => setActiveTab(t.id)}>
                {t.label}
              </ArchitecturalTabButton>
            ))}
          </div>
        </div>

        <PixelDivider className="mb-5" />

        {activeTab === 'ciclo' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: '1. Cena Atual (0%)', pct: 0, desc: 'Overlay inativo; cena visível sem interferência.' },
              { title: '2. Fechar (50%)', pct: 0.5, desc: 'As Veias do Reino fecham progressivamente a tela.' },
              { title: '3. Cobertura Total (100%)', pct: 1, desc: 'Troca oculta entre Cutscene, Regiões ou Gameplay.' },
              { title: '4. Abrir (40%)', pct: 0.4, desc: 'Cortina retrai-se silenciosamente revelando o destino.' },
            ].map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => handleManualScrub(item.pct)}
                className="text-left p-3.5 border-b border-[#7A5E3B]/50 hover:border-[#C8A25A] space-y-2.5 cursor-pointer"
              >
                <div className="font-royal text-xs tracking-wider text-[#E6D3A3]">{item.title}</div>
                <div className="relative h-20 w-full bg-[#13100D] border border-[#5E4B38]/60 overflow-hidden">
                  <VeinsTransitionCurtain progress={item.pct} config={config} className="absolute inset-0" />
                </div>
                <p className="text-[11px] text-[#A69578] leading-snug">{item.desc}</p>
              </button>
            ))}
          </div>
        )}

        {activeTab === 'responsividade' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[
              { title: '1920 × 1080 (16:9)', aspectClass: 'aspect-[16/9]', note: 'Padrão Artfact/Veins em tiling 1:1 sem distorção.' },
              { title: '2560 × 1080 & 3440 × 1440 (21:9)', aspectClass: 'aspect-[21/9]', note: 'Expansão horizontal limpa em ecrãs ultrawide.' },
            ].map((item) => (
              <div key={item.title} className="space-y-3">
                <div className="font-royal text-sm text-[#E6D3A3]">{item.title}</div>
                <div className={`relative w-full ${item.aspectClass} bg-[#13100D] border border-[#5E4B38]/60 overflow-hidden`}>
                  <VeinsTransitionCurtain progress={0.68} config={config} className="absolute inset-0" />
                </div>
                <p className="text-xs text-[#A69578]">{item.note}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'parametros' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[#D8C7A4]">
            <div className="space-y-2">
              <div className="font-royal text-sm text-[#E6D3A3]">Transições Obrigatórias (The Veins)</div>
              <ul className="list-disc pl-4 space-y-1.5">
                <li><strong>Menu → Cutscene:</strong> fecha após Player Registration e revela a Cutscene.</li>
                <li><strong>Cutscene → Gameplay:</strong> fecha no fim ou no Skip e revela o GameplayUI.</li>
                <li><strong>Mudanças de Região:</strong> cobre trocas entre áreas sem áudio intrusivo.</li>
                <li><strong>Regresso ao Menu:</strong> fecha do Gameplay para MainMenu limpando o tempo.</li>
              </ul>
            </div>
            <div className="space-y-2">
              <div className="font-royal text-sm text-[#E6D3A3]">Política de Áudio Zero</div>
              <p className="leading-relaxed">
                O Transition Canvas permanece sempre silencioso. Apenas a própria Cutscene reproduz a sua faixa dedicada enquanto decorre.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'unity' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs text-[#D8C7A4]">
            <div className="lg:col-span-7 space-y-2">
              <div className="font-royal text-sm text-[#E6D3A3]">Organização Unity 6.5</div>
              <pre className="font-mono text-[11px] text-[#EFE3C8] bg-[#0B0907] border-l border-[#7A5E3B]/60 p-3 overflow-x-auto leading-relaxed">
{`Assets/MOLIMO/UI/
├── Art/Veins/veins_kingdom_tile.png        (Artfact original restaurado)
├── Scripts/Transitions/
│   ├── MolimoTransitionEnums.cs
│   ├── MolimoTransitionCanvasController.cs (Sorting Order 32000)
│   ├── UITransitionController.cs           (Fade UI silencioso)
│   └── LevelTransitionController.cs        (The Veins · Cutscene / Regiões / Menu)`}
              </pre>
            </div>
            <div className="lg:col-span-5 space-y-2 leading-relaxed">
              <div className="font-royal text-sm text-[#E6D3A3]">DontDestroyOnLoad</div>
              <p>
                Gerido por <code className="font-mono text-[#EFE3C8]">GameSessionManager</code> e <code className="font-mono text-[#EFE3C8]">LevelTransitionController</code> em todas as 4 Scenes oficiais.
              </p>
            </div>
          </div>
        )}
      </PixelPanel>
    </div>
  );
};
