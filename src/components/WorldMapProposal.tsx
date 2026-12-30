import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArchitecturalTabButton, PixelButton, PixelDivider, PixelPanel } from './PixelFrame';
import {
  MapMarkerKind,
  PixelCornerOrnament,
  PixelMapMarker,
} from './PixelSprites';
import { VeinsOverlay } from './VeinsOverlay';

type ExplorationState = 'EXPLORED' | 'DISCOVERED' | 'UNKNOWN';
type CompassDirection = 'NORTH' | 'SOUTH' | 'EAST' | 'WEST';
type MapResolution = '1920x1080' | '2560x1080' | '3440x1440';
type WorldMapTab = 'estados' | 'responsividade' | 'recursos' | 'unity';

interface MapRegionDemo {
  id: string;
  name: string;
  code: string;
  state: ExplorationState;
  description: string;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  iconKind: MapMarkerKind;
}

interface MapMarkerDemo {
  id: string;
  label: string;
  kind: MapMarkerKind;
  regionId: string;
  xPct: number;
  yPct: number;
  description: string;
}

interface LegendConfigItem {
  id: string;
  label: string;
  kind: MapMarkerKind | 'explored' | 'unknown';
  visible: boolean;
}

const INITIAL_REGIONS: MapRegionDemo[] = [
  {
    id: 'reg-central',
    name: 'Setor Cartográfico 01 (Centro)',
    code: 'SEC-01',
    state: 'EXPLORED',
    description: 'Área demonstrativa explorada. Pronta para receber a cartografia definitiva.',
    xPct: 37,
    yPct: 36,
    wPct: 26,
    hPct: 28,
    iconKind: 'important',
  },
  {
    id: 'reg-north',
    name: 'Setor Cartográfico 02 (Norte)',
    code: 'SEC-02',
    state: 'DISCOVERED',
    description: 'Zona descoberta a norte, com marcadores preliminares ainda por confirmar.',
    xPct: 38,
    yPct: 10,
    wPct: 24,
    hPct: 22,
    iconKind: 'objective',
  },
  {
    id: 'reg-east',
    name: 'Setor Cartográfico 03 (Este)',
    code: 'SEC-03',
    state: 'EXPLORED',
    description: 'Quadrante este explorado com pontos de interesse configuráveis.',
    xPct: 68,
    yPct: 34,
    wPct: 23,
    hPct: 28,
    iconKind: 'poi',
  },
  {
    id: 'reg-west',
    name: 'Setor Cartográfico 04 (Oeste)',
    code: 'SEC-04',
    state: 'UNKNOWN',
    description: 'Registo oculto reservado para futura descoberta durante a exploração.',
    xPct: 9,
    yPct: 33,
    wPct: 24,
    hPct: 30,
    iconKind: 'poi',
  },
  {
    id: 'reg-south',
    name: 'Setor Cartográfico 05 (Sul)',
    code: 'SEC-05',
    state: 'DISCOVERED',
    description: 'Área descoberta com passagem atualmente bloqueada até progressão futura.',
    xPct: 39,
    yPct: 68,
    wPct: 24,
    hPct: 22,
    iconKind: 'locked',
  },
];

const INITIAL_MARKERS: MapMarkerDemo[] = [
  {
    id: 'mk-objective',
    label: 'Objetivo Principal (Demo)',
    kind: 'objective',
    regionId: 'reg-north',
    xPct: 50,
    yPct: 21,
    description: 'Marcador genérico configurável para o objetivo principal ativo.',
  },
  {
    id: 'mk-important',
    label: 'Área Importante (Demo)',
    kind: 'important',
    regionId: 'reg-central',
    xPct: 43,
    yPct: 46,
    description: 'Ponto estrutural demonstrativo dentro do setor explorado.',
  },
  {
    id: 'mk-poi-east',
    label: 'Ponto de Interesse A (Demo)',
    kind: 'poi',
    regionId: 'reg-east',
    xPct: 79,
    yPct: 47,
    description: 'Marco genérico configurável para locais secundários ou santuários.',
  },
  {
    id: 'mk-poi-west',
    label: 'Ponto de Interesse B (Demo)',
    kind: 'poi',
    regionId: 'reg-west',
    xPct: 20,
    yPct: 48,
    description: 'Marcador oculto enquanto a região permanecer no estado Desconhecida.',
  },
  {
    id: 'mk-locked',
    label: 'Região Bloqueada (Demo)',
    kind: 'locked',
    regionId: 'reg-south',
    xPct: 51,
    yPct: 78,
    description: 'Acesso restrito demonstrativo aguardando condição de desbloqueio.',
  },
];

const INITIAL_LEGEND: LegendConfigItem[] = [
  { id: 'leg-kim', label: 'Kim — Posição atual', kind: 'kim', visible: true },
  { id: 'leg-obj', label: 'Objetivo principal', kind: 'objective', visible: true },
  { id: 'leg-poi', label: 'Ponto de interesse', kind: 'poi', visible: true },
  { id: 'leg-imp', label: 'Área importante', kind: 'important', visible: true },
  { id: 'leg-lock', label: 'Região bloqueada', kind: 'locked', visible: true },
  { id: 'leg-exp', label: 'Região explorada', kind: 'explored', visible: true },
  { id: 'leg-unk', label: 'Região desconhecida', kind: 'unknown', visible: true },
];

const WORLD_MAP_ASSETS = [
  { name: 'map_main_frame.png', dims: '40×40 px', slice: '10, 10, 10, 10', usage: 'Moldura principal do artefacto cartográfico' },
  { name: 'map_canvas_placeholder_bg.png', dims: '64×64 px', slice: 'Wrap: Repeat', usage: 'Base cartográfica neutra substituível' },
  { name: 'map_dir_btn_normal / active / disabled.png', dims: '20×20 px', slice: '4, 4, 4, 4', usage: 'Botões direcionais minimalistas (< > ↑ ↓) nas extremidades' },
  { name: 'map_marker_kim.png', dims: '16×16 px', slice: 'Simple', usage: 'Marcador exclusivo de Kim (Champanhe/Marfim)' },
  { name: 'map_marker_objective / poi / important / locked.png', dims: '16×16 px', slice: 'Simple', usage: 'Marcadores configuráveis de mapa (ciclo Q/E · LB/RB)' },
  { name: 'map_region_explored / discovered_frame.png', dims: '24×24 px', slice: '5, 5, 5, 5', usage: 'Molduras de estados Explorada e Descoberta' },
  { name: 'map_region_unknown_veil.png', dims: '24×24 px', slice: '4, 4, 4, 4', usage: 'Véu escurecido de região Desconhecida' },
  { name: 'map_info_panel_bg.png & map_legend_bg.png', dims: '32×32 / 24×24', slice: '8.. / 6..', usage: 'Painel informativo e Legenda configurável' },
];

const PAN_BASE_X = 28;
const PAN_BASE_Y = 26;
const PAN_STEP = 12;
const MIN_ZOOM = 0.75;
const MAX_ZOOM = 2.25;
const ZOOM_STEP = 0.15;

export const WorldMapProposal: React.FC<{
  showGrid?: boolean;
  showVeins?: boolean;
}> = ({ showGrid = false, showVeins = true }) => {
  const [regions, setRegions] = useState<MapRegionDemo[]>(INITIAL_REGIONS);
  const [selectedRegionId, setSelectedRegionId] = useState<string>('reg-central');
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [kimPos, setKimPos] = useState<{ xPct: number; yPct: number }>({ xPct: 52, yPct: 50 });

  // Pan offsets relative to centered cartography & smooth zoom
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1.0);
  const [activeDir, setActiveDir] = useState<CompassDirection | null>(null);
  const [isDraggingMap, setIsDraggingMap] = useState<boolean>(false);
  const [keyboardEnabled, setKeyboardEnabled] = useState<boolean>(true);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originPanX: number;
    originPanY: number;
  } | null>(null);

  // Replaceable background & legend config
  const [showLegend, setShowLegend] = useState<boolean>(true);
  const [legendItems, setLegendItems] = useState<LegendConfigItem[]>(INITIAL_LEGEND);
  const [customMapMode, setCustomMapMode] = useState<'neutral' | 'slot_preview'>('neutral');
  const [viewportRes, setViewportRes] = useState<MapResolution>('1920x1080');
  const [showSafeMargins, setShowSafeMargins] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<WorldMapTab>('estados');

  const isUltrawide = viewportRes === '2560x1080' || viewportRes === '3440x1440';

  const getPanLimits = useCallback((z: number) => {
    const scaleFactor = Math.max(0.45, z);
    return {
      maxX: Math.round(PAN_BASE_X * scaleFactor),
      maxY: Math.round(PAN_BASE_Y * scaleFactor),
    };
  }, []);

  const limits = getPanLimits(zoom);
  const canNorth = panY < limits.maxY - 0.5;
  const canSouth = panY > -limits.maxY + 0.5;
  const canWest = panX < limits.maxX - 0.5;
  const canEast = panX > -limits.maxX + 0.5;

  const clampPan = useCallback(
    (x: number, y: number, z: number) => {
      const b = getPanLimits(z);
      return {
        x: Math.max(-b.maxX, Math.min(b.maxX, x)),
        y: Math.max(-b.maxY, Math.min(b.maxY, y)),
      };
    },
    [getPanLimits]
  );

  const adjustZoom = useCallback(
    (delta: number) => {
      setZoom((prev) => {
        const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round((prev + delta) * 100) / 100));
        const b = getPanLimits(next);
        setPanX((px) => Math.max(-b.maxX, Math.min(b.maxX, px)));
        setPanY((py) => Math.max(-b.maxY, Math.min(b.maxY, py)));
        return next;
      });
    },
    [getPanLimits]
  );

  const panMap = useCallback(
    (dir: CompassDirection) => {
      setActiveDir(dir);
      const b = getPanLimits(zoom);
      if (dir === 'NORTH') setPanY((y) => Math.min(b.maxY, y + PAN_STEP));
      if (dir === 'SOUTH') setPanY((y) => Math.max(-b.maxY, y - PAN_STEP));
      if (dir === 'WEST') setPanX((x) => Math.min(b.maxX, x + PAN_STEP));
      if (dir === 'EAST') setPanX((x) => Math.max(-b.maxX, x - PAN_STEP));
    },
    [getPanLimits, zoom]
  );

  const cycleMarker = useCallback(
    (step: 1 | -1) => {
      const visibleMarkers = INITIAL_MARKERS.filter((m) => {
        const reg = regions.find((r) => r.id === m.regionId);
        return !reg || reg.state !== 'UNKNOWN';
      });
      if (visibleMarkers.length === 0) return;
      const curIdx = visibleMarkers.findIndex((m) => m.id === selectedMarkerId);
      const nextIdx = curIdx < 0 ? 0 : (curIdx + step + visibleMarkers.length) % visibleMarkers.length;
      const target = visibleMarkers[nextIdx];
      setSelectedMarkerId(target.id);
      setSelectedRegionId(target.regionId);
    },
    [regions, selectedMarkerId]
  );

  // Clear pressed highlight after 200ms when not actively dragging
  useEffect(() => {
    if (!activeDir || isDraggingMap) return;
    const t = window.setTimeout(() => setActiveDir(null), 200);
    return () => window.clearTimeout(t);
  }, [activeDir, isDraggingMap]);

  // Keyboard navigation: Arrows/WASD pan, +/- zoom, Q/E marker cycle (never moves Kim)
  useEffect(() => {
    if (!keyboardEnabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        panMap('NORTH');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        panMap('SOUTH');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        panMap('EAST');
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        panMap('WEST');
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        adjustZoom(ZOOM_STEP);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        adjustZoom(-ZOOM_STEP);
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        cycleMarker(1);
      } else if (e.key === 'q' || e.key === 'Q') {
        e.preventDefault();
        cycleMarker(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [keyboardEnabled, panMap, adjustZoom, cycleMarker]);

  const centerOnKim = () => {
    const clamped = clampPan(
      Math.round((50 - kimPos.xPct) * 0.7),
      Math.round((50 - kimPos.yPct) * 0.7),
      zoom
    );
    setPanX(clamped.x);
    setPanY(clamped.y);
    setActiveDir(null);
    setSelectedMarkerId('mk-kim');
  };

  const selectedRegion = regions.find((r) => r.id === selectedRegionId) ?? regions[0];
  const selectedMarker =
    selectedMarkerId === 'mk-kim'
      ? {
          id: 'mk-kim',
          label: 'Kim — Posição Atual',
          kind: 'kim' as MapMarkerKind,
          regionId: selectedRegion.id,
          xPct: kimPos.xPct,
          yPct: kimPos.yPct,
          description:
            'Marcador exclusivo da protagonista Kim, posicionado de forma independente da imagem cartográfica.',
        }
      : INITIAL_MARKERS.find((m) => m.id === selectedMarkerId) ?? null;

  const markerParentRegion = selectedMarker
    ? regions.find((r) => r.id === selectedMarker.regionId) ?? selectedRegion
    : selectedRegion;

  const isInfoUnknown =
    selectedMarkerId === 'mk-kim' ? false : markerParentRegion.state === 'UNKNOWN';

  const updateSelectedRegion = (patch: Partial<MapRegionDemo>) => {
    setRegions((prev) =>
      prev.map((r) => (r.id === selectedRegion.id ? { ...r, ...patch } : r))
    );
  };

  const moveKimToPreset = (xPct: number, yPct: number) => {
    setKimPos({ xPct, yPct });
    setSelectedMarkerId('mk-kim');
  };

  const toggleLegendRow = (id: string) => {
    setLegendItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, visible: !item.visible } : item))
    );
  };

  const stateBadge = (state: ExplorationState) => {
    if (state === 'EXPLORED') {
      return {
        label: 'EXPLORADA · EXPLORED',
        textClass: 'text-[#E6D3A3]',
        bgClass: 'bg-[#1D1712] border border-[#C8A25A]/80',
      };
    }
    if (state === 'DISCOVERED') {
      return {
        label: 'DESCOBERTA · DISCOVERED',
        textClass: 'text-[#DFCFA6]',
        bgClass: 'bg-[#17130F] border border-[#7A5E3B]/80',
      };
    }
    return {
      label: 'DESCONHECIDA · UNKNOWN',
      textClass: 'text-[#A69578]',
      bgClass: 'bg-[#0D0B09] border border-[#3E3224]',
    };
  };

  const renderEdgeButton = (
    dir: CompassDirection,
    symbol: string,
    fullLabel: string,
    enabled: boolean,
    posClass: string
  ) => {
    const isPressed = activeDir === dir && enabled;
    return (
      <button
        type="button"
        disabled={!enabled}
        onClick={(e) => {
          e.stopPropagation();
          panMap(dir);
        }}
        aria-label={`Navegar mapa para ${fullLabel}`}
        title={enabled ? `Deslocar mapa para ${fullLabel}` : `Limite ${fullLabel} atingido`}
        className={`absolute ${posClass} z-20 w-8 h-8 flex items-center justify-center font-mono text-sm transition-colors molimo-chamfer-sm focus-visible:outline-2 focus-visible:outline-[#EFE3C8] ${
          !enabled
            ? 'bg-[#0E0B09]/70 text-[#4A3E31] border border-[#2C241B]/70 cursor-not-allowed opacity-55'
            : isPressed
            ? 'bg-gradient-to-b from-[#EDE0BC] to-[#DCC48E] text-[#120F0C] font-bold border border-[#EFE3C8] cursor-pointer'
            : 'bg-[#0D0B09]/82 text-[#EFE3C8] hover:bg-[#221B14] hover:border-[#C8A25A] border border-[#7A5E3B]/75 cursor-pointer'
        }`}
      >
        {symbol}
      </button>
    );
  };

  const activeBadge = stateBadge(markerParentRegion.state);

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#7A5E3B]/25 pb-3">
        <div>
          <h3 className="font-royal text-xl tracking-[0.12em] text-[#EFE3C8]">04. MAPA — ARTEFACTO CARTOGRÁFICO</h3>
          <p className="text-xs sm:text-sm text-[#A69578] mt-0.5">
            Setas minimalistas (&lt; &gt; ↑ ↓) nas extremidades, drag direto sem interferir nos marcadores, scroll zoom e ciclo de marcadores (Q/E).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <ArchitecturalTabButton
            active={customMapMode === 'slot_preview'}
            onClick={() =>
              setCustomMapMode((m) => (m === 'neutral' ? 'slot_preview' : 'neutral'))
            }
          >
            {customMapMode === 'neutral'
              ? 'Camada: Base Neutra'
              : 'Camada: Slot Arte Substituível'}
          </ArchitecturalTabButton>

          <ArchitecturalTabButton
            active={showLegend}
            onClick={() => setShowLegend((v) => !v)}
          >
            {showLegend ? 'Legenda: Visível' : 'Legenda: Oculta'}
          </ArchitecturalTabButton>

          <PixelButton size="sm" variant="primary" sigil="diamond" onClick={centerOnKim}>
            Centrar em Kim
          </PixelButton>
        </div>
      </div>

      {/* Main World Map Viewport (Dominant Cartographic Artifact) */}
      <PixelPanel
        variant="ancestral"
        tabTitle="MAPA"
        tabRight={
          <span className="font-mono text-[11px] tabular-nums text-[#A69578]">
            X {panX > 0 ? `+${panX}` : panX}% · Y {panY > 0 ? `+${panY}` : panY}%
          </span>
        }
        className="overflow-hidden"
      >
        <div
          className={`relative w-full ${
            isUltrawide ? 'aspect-[21/9]' : 'aspect-[16/9]'
          } min-h-[540px] bg-[#0B0907] overflow-hidden select-none`}
        >
          {/* Outer Dark Obsidian + The Veins Backdrop */}
          {showVeins && <VeinsOverlay opacity={0.075} offsetX={12} offsetY={16} className="z-0" />}
          {showGrid && <div className="absolute inset-0 pixel-grid-overlay pointer-events-none z-30" />}

          {/* Top Bar Inside Artifact: Title + Zoom + Pan Coordinates */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-2.5 bg-[#0D0B09]/92 border-b border-[#7A5E3B]/35">
            <div className="flex items-center gap-2.5">
              <PixelMapMarker kind="important" size={16} />
              <span className="font-royal text-xs tracking-[0.16em] text-[#E6D3A3]">
                MAPA DO REINO — ARTEFACTO CARTOGRÁFICO
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums text-[#A69578]">
              <span>
                X {panX > 0 ? `+${Math.round(panX)}` : Math.round(panX)}% · Y {panY > 0 ? `+${Math.round(panY)}` : Math.round(panY)}%
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#E6D3A3]">Zoom {Math.round(zoom * 100)}%</span>
              <span aria-hidden="true">·</span>
              <span>Drag / Scroll / Q-E</span>
            </div>
          </div>

          {/* Central Cartographic Viewport + Direct Pointer Drag + Scroll Zoom */}
          <div
            ref={viewportRef}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              const hit = e.target as HTMLElement | null;
              if (hit && hit.closest('button, input, a')) return;
              dragStateRef.current = {
                active: true,
                pointerId: e.pointerId,
                startX: e.clientX,
                startY: e.clientY,
                originPanX: panX,
                originPanY: panY,
              };
              setIsDraggingMap(true);
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const drag = dragStateRef.current;
              if (!drag || !drag.active || drag.pointerId !== e.pointerId) return;
              const rect = viewportRef.current?.getBoundingClientRect();
              const dx = e.clientX - drag.startX;
              const dy = e.clientY - drag.startY;
              const pctX = rect && rect.width > 0 ? (dx / rect.width) * 100 : dx * 0.1;
              const pctY = rect && rect.height > 0 ? (dy / rect.height) * 100 : dy * 0.1;
              const clamped = clampPan(drag.originPanX + pctX, drag.originPanY + pctY, zoom);
              setPanX(clamped.x);
              setPanY(clamped.y);
              if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
                if (Math.abs(dy) >= Math.abs(dx)) {
                  setActiveDir(dy > 0 ? 'NORTH' : 'SOUTH');
                } else {
                  setActiveDir(dx > 0 ? 'WEST' : 'EAST');
                }
              }
            }}
            onPointerUp={(e) => {
              if (dragStateRef.current?.pointerId === e.pointerId) {
                dragStateRef.current = null;
                setIsDraggingMap(false);
                setActiveDir(null);
              }
            }}
            onPointerCancel={() => {
              dragStateRef.current = null;
              setIsDraggingMap(false);
              setActiveDir(null);
            }}
            onWheel={(e) => {
              e.preventDefault();
              adjustZoom(e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP);
            }}
            className={`relative h-[calc(100%-44px)] w-full overflow-hidden ${
              isDraggingMap ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {/* Minimalist Edge Directional Controls (< > ↑ ↓) — Highlight Only Active Direction */}
            {renderEdgeButton('NORTH', '↑', 'Norte', canNorth, 'top-3 left-1/2 -translate-x-1/2')}
            {renderEdgeButton('SOUTH', '↓', 'Sul', canSouth, 'bottom-3 left-1/2 -translate-x-1/2')}
            {renderEdgeButton('WEST', '<', 'Oeste', canWest, 'left-3 top-1/2 -translate-y-1/2')}
            {renderEdgeButton('EAST', '>', 'Este', canEast, 'right-3 top-1/2 -translate-y-1/2')}

            {/* Pannable & Zoomable Virtual Cartographic Plane */}
            <div
              className={`absolute left-1/2 top-1/2 w-[155%] h-[155%] ${
                isDraggingMap ? '' : 'transition-transform duration-200 ease-out'
              }`}
              style={{
                transform: `translate(calc(-50% + ${panX}%), calc(-50% + ${panY}%)) scale(${zoom})`,
              }}
            >
              {/* Layer 1: Neutral Replaceable Cartographic Surface + Sepia Chamber Silhouette */}
              <div
                className="absolute inset-0 bg-[#0E0B09]"
                style={{
                  backgroundImage:
                    customMapMode === 'neutral'
                      ? 'linear-gradient(to right, rgba(122,94,59,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(122,94,59,0.09) 1px, transparent 1px)'
                      : 'radial-gradient(circle at 52% 48%, rgba(200,162,90,0.14) 0%, rgba(122,94,59,0.07) 38%, rgba(11,9,7,0.96) 75%), linear-gradient(to right, rgba(200,162,90,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(200,162,90,0.12) 1px, transparent 1px)',
                  backgroundSize: '64px 64px',
                }}
              />

              {/* Subtle Labyrinthine Chamber Geometry */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full opacity-40"
              >
                <g fill="#2A2218" stroke="#5B4732" strokeWidth="0.3">
                  <rect x="26" y="22" width="16" height="18" />
                  <rect x="42" y="27" width="18" height="8" />
                  <rect x="58" y="20" width="18" height="22" />
                  <rect x="33" y="40" width="8" height="18" />
                  <rect x="41" y="45" width="22" height="12" />
                  <rect x="63" y="42" width="10" height="20" />
                  <rect x="26" y="58" width="22" height="18" />
                  <rect x="52" y="60" width="20" height="16" />
                </g>
              </svg>

              {showVeins && <VeinsOverlay opacity={0.055} offsetX={44} offsetY={28} className="z-[1]" />}

              <div className="absolute inset-8 border border-[#3E3224]/50 pointer-events-none z-[2]">
                <div className="absolute top-2 left-3 font-mono text-[10px] text-[#7A6A54]">
                  {customMapMode === 'neutral'
                    ? 'ÁREA CARTOGRÁFICA NEUTRA · PRONTA PARA ILUSTRAÇÃO DEFINITIVA'
                    : 'CAMADA SUBSTITUÍVEL (Cartography_Base Sprite / RawImage)'}
                </div>
                <div className="absolute bottom-2 right-3 font-mono text-[10px] text-[#7A6A54]">
                  NO · NE · SO · SE (Camada de Fundo Independente)
                </div>
              </div>

              {/* Layer 2: Demonstrative Regions (EXPLORED / DISCOVERED / UNKNOWN) */}
              {regions.map((region) => {
                const isSelected = selectedRegionId === region.id && selectedMarkerId === null;
                const stateStyles =
                  region.state === 'EXPLORED'
                    ? 'bg-[#1B1610]/50 border border-[#C8A25A]/65 hover:bg-[#251E16]/65'
                    : region.state === 'DISCOVERED'
                    ? 'bg-[#15120E]/60 border border-dashed border-[#A69578]/70 hover:bg-[#1E1913]/65'
                    : 'bg-[#090706]/85 border border-[#3E3224]/70 hover:border-[#7A5E3B]/70';

                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => {
                      setSelectedRegionId(region.id);
                      setSelectedMarkerId(null);
                    }}
                    style={{
                      left: `${region.xPct}%`,
                      top: `${region.yPct}%`,
                      width: `${region.wPct}%`,
                      height: `${region.hPct}%`,
                    }}
                    className={`absolute z-10 p-3 flex flex-col justify-between text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E6D3A3] ${stateStyles} ${
                      isSelected ? 'ring-1 ring-[#EFE3C8]' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-[10px] text-[#A69578] tracking-wider">
                        {region.code}
                      </span>
                      <span
                        className={`font-royal text-[9px] tracking-wider px-1.5 py-0.5 ${
                          region.state === 'EXPLORED'
                            ? 'bg-[#E6D3A3]/18 text-[#EFE3C8] border border-[#C8A25A]/70'
                            : region.state === 'DISCOVERED'
                            ? 'bg-[#2B231A]/75 text-[#DFCFA6] border border-[#7A5E3B]/60'
                            : 'bg-[#120E0B]/80 text-[#A69578] border border-[#3E3224]/60'
                        }`}
                      >
                        {region.state === 'EXPLORED'
                          ? 'EXPLORADA'
                          : region.state === 'DISCOVERED'
                          ? 'DESCOBERTA'
                          : 'DESCONHECIDA'}
                      </span>
                    </div>

                    <div>
                      <div
                        className={`font-royal text-xs sm:text-sm ${
                          region.state === 'UNKNOWN' ? 'text-[#7A6A54]' : 'text-[#EFE3C8]'
                        }`}
                      >
                        {region.state === 'UNKNOWN' ? 'Área Não Revelada' : region.name}
                      </div>
                      {region.state === 'UNKNOWN' && (
                        <div className="text-[10px] text-[#7A6A54] mt-0.5">
                          Informação oculta até exploração
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}

              {/* Layer 3: Configurable Markers */}
              {INITIAL_MARKERS.map((marker) => {
                const parent = regions.find((r) => r.id === marker.regionId);
                if (parent && parent.state === 'UNKNOWN') {
                  return null;
                }
                const isSelected = selectedMarkerId === marker.id;
                return (
                  <button
                    key={marker.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedRegionId(marker.regionId);
                      setSelectedMarkerId(marker.id);
                    }}
                    style={{ left: `${marker.xPct}%`, top: `${marker.yPct}%` }}
                    aria-label={marker.label}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-1 p-1 cursor-pointer transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#E6D3A3] ${
                      isSelected ? 'scale-110' : ''
                    }`}
                  >
                    <span
                      className={`p-1 bg-[#0B0907]/90 border ${
                        isSelected ? 'border-[#EFE3C8]' : 'border-[#7A5E3B]/70'
                      }`}
                    >
                      <PixelMapMarker kind={marker.kind} size={20} />
                    </span>
                    <span className="font-royal text-[10px] bg-[#0B0907]/90 text-[#D8C7A4] px-1.5 py-0.5 border border-[#5B4732]/65 whitespace-nowrap">
                      {marker.label}
                    </span>
                  </button>
                );
              })}

              {/* Layer 4: Exclusive Kim Current Position Marker */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedMarkerId('mk-kim');
                }}
                style={{ left: `${kimPos.xPct}%`, top: `${kimPos.yPct}%` }}
                aria-label="Kim — Posição Atual"
                className="absolute -translate-x-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-1 cursor-pointer transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#EFE3C8]"
              >
                <span
                  className={`p-1.5 bg-[#0D0B09] border border-[#E6D3A3] ${
                    selectedMarkerId === 'mk-kim' ? 'ring-1 ring-[#EFE3C8]' : ''
                  }`}
                >
                  <PixelMapMarker kind="kim" size={24} />
                </span>
                <span className="font-royal text-[10px] tracking-wider bg-[#E6D3A3]/90 text-[#120F0C] font-bold px-2 py-0.5 border border-[#EFE3C8] whitespace-nowrap">
                  KIM · POSIÇÃO ATUAL
                </span>
              </button>
            </div>

            {/* Overlay Top-Left: Configurable Legend */}
            {showLegend && (
              <div className="absolute top-3 left-3 z-20 w-[224px] bg-[#0B0907]/88 border border-[#7A5E3B]/45 molimo-chamfer-sm p-3">
                <div className="relative z-10 space-y-2">
                  <div className="flex items-center justify-between border-b border-[#7A5E3B]/25 pb-1.5">
                    <span className="font-royal text-xs text-[#E6D3A3] tracking-[0.14em]">LEGENDA</span>
                    <button
                      type="button"
                      onClick={() => setShowLegend(false)}
                      className="font-mono text-[10px] text-[#A69578] hover:text-[#EFE3C8] cursor-pointer"
                    >
                      Ocultar
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {legendItems
                      .filter((i) => i.visible)
                      .map((item) => (
                        <div key={item.id} className="flex items-center gap-2 text-[11px] text-[#D8C7A4]">
                          {item.kind === 'explored' ? (
                            <span className="w-4 h-4 shrink-0 bg-[#1B1610] border border-[#C8A25A]/70" />
                          ) : item.kind === 'unknown' ? (
                            <span className="w-4 h-4 shrink-0 bg-[#090706] border border-[#3E3224]" />
                          ) : (
                            <PixelMapMarker kind={item.kind} size={15} />
                          )}
                          <span className="truncate">{item.label}</span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {/* Subtle Bottom-Right Zoom & Center Kim Strip (Replaces Heavy CompassRose) */}
            <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5 bg-[#0B0907]/88 border border-[#7A5E3B]/45 molimo-chamfer-sm p-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  adjustZoom(-ZOOM_STEP);
                }}
                disabled={zoom <= MIN_ZOOM}
                aria-label="Reduzir zoom"
                className="w-7 h-7 bg-[#14110E] text-[#EFE3C8] hover:border-[#C8A25A] border border-[#7A5E3B]/70 font-mono text-xs disabled:opacity-40 cursor-pointer"
              >
                -
              </button>
              <span className="font-mono text-[10px] text-[#E6D3A3] px-1 tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  adjustZoom(ZOOM_STEP);
                }}
                disabled={zoom >= MAX_ZOOM}
                aria-label="Aumentar zoom"
                className="w-7 h-7 bg-[#14110E] text-[#EFE3C8] hover:border-[#C8A25A] border border-[#7A5E3B]/70 font-mono text-xs disabled:opacity-40 cursor-pointer"
              >
                +
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  centerOnKim();
                }}
                title="Centrar em Kim"
                aria-label="Centrar em Kim"
                className="w-7 h-7 bg-[#14110E] text-[#E6D3A3] hover:bg-[#221B14] border border-[#C8A25A]/70 font-mono text-xs cursor-pointer"
              >
                ◎
              </button>
            </div>

            {/* Overlay Top-Right: Compact Region & Marker Info Panel */}
            <div className="absolute top-3 right-3 z-20 w-[250px] sm:w-[278px] bg-[#0B0907]/88 border border-[#C8A25A]/50 molimo-chamfer-sm p-3.5">
              <span className="absolute top-0 left-0 pointer-events-none">
                <PixelCornerOrnament corner="tl" size={10} />
              </span>
              <span className="absolute top-0 right-0 pointer-events-none">
                <PixelCornerOrnament corner="tr" size={10} />
              </span>
              <span className="absolute bottom-0 left-0 pointer-events-none">
                <PixelCornerOrnament corner="bl" size={10} />
              </span>
              <span className="absolute bottom-0 right-0 pointer-events-none">
                <PixelCornerOrnament corner="br" size={10} />
              </span>

              <div className="relative z-10 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <div className="w-10 h-10 bg-[#0D0B09] border border-[#7A5E3B]/65 flex items-center justify-center shrink-0">
                    <PixelMapMarker
                      kind={
                        isInfoUnknown
                          ? 'locked'
                          : selectedMarker
                          ? selectedMarker.kind
                          : selectedRegion.iconKind
                      }
                      size={22}
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="font-royal text-sm text-[#EFE3C8] leading-snug">
                      {isInfoUnknown
                        ? 'Região Desconhecida'
                        : selectedMarker
                        ? selectedMarker.label
                        : selectedRegion.name}
                    </div>
                    <div
                      className={`inline-block font-royal text-[10px] tracking-wider px-1.5 py-0.5 ${
                        selectedMarkerId === 'mk-kim'
                          ? 'bg-[#E6D3A3]/20 text-[#EFE3C8] border border-[#C8A25A]'
                          : `${activeBadge.bgClass} ${activeBadge.textClass}`
                      }`}
                    >
                      {selectedMarkerId === 'mk-kim'
                        ? 'LOCALIZAÇÃO ATUAL · KIM'
                        : activeBadge.label}
                    </div>
                  </div>
                </div>

                <PixelDivider />

                <p className="text-xs text-[#D8C7A4] leading-relaxed">
                  {isInfoUnknown
                    ? 'Informação ainda não revelada. A exploração desta zona é necessária para desbloquear dados e marcadores.'
                    : selectedMarker
                    ? selectedMarker.description
                    : selectedRegion.description}
                </p>

                <div className="pt-1 flex items-center justify-between text-[10px] font-mono text-[#A69578] border-t border-[#7A5E3B]/25">
                  <span>
                    {selectedMarkerId === 'mk-kim'
                      ? `Coord. Kim: ${kimPos.xPct}%, ${kimPos.yPct}%`
                      : `Setor: ${markerParentRegion.code}`}
                  </span>
                  <span>Dados demonstrativos</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </PixelPanel>

      {/* Interactive Configuration & Prototype Testing Bar */}
      <PixelPanel
        variant="royal"
        veins={showVeins}
        veinsOpacity={0.07}
        veinsOffset={[24, 18]}
        className="p-5 bg-[#0E0B09]/92"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Region State & Editable Info Demo */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-royal text-xs tracking-wider text-[#E6D3A3]">
                Testar Estado &amp; Dados de: {selectedRegion.code}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(['EXPLORED', 'DISCOVERED', 'UNKNOWN'] as ExplorationState[]).map((st) => (
                  <ArchitecturalTabButton
                    key={st}
                    active={selectedRegion.state === st}
                    soundRole="none"
                    onClick={() => updateSelectedRegion({ state: st })}
                  >
                    {st === 'EXPLORED'
                      ? 'Explorada'
                      : st === 'DISCOVERED'
                      ? 'Descoberta'
                      : 'Desconhecida'}
                  </ArchitecturalTabButton>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="map-region-name" className="block text-[11px] text-[#A69578] mb-1">
                  Nome demonstrativo (editável)
                </label>
                <input
                  id="map-region-name"
                  type="text"
                  value={selectedRegion.name}
                  onChange={(e) => updateSelectedRegion({ name: e.target.value })}
                  className="w-full bg-[#0D0B09] text-[#EFE3C8] px-2.5 py-1.5 text-xs border border-[#7A5E3B]/75 focus:border-[#E6D3A3] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="map-region-desc" className="block text-[11px] text-[#A69578] mb-1">
                  Descrição curta (editável)
                </label>
                <input
                  id="map-region-desc"
                  type="text"
                  value={selectedRegion.description}
                  onChange={(e) => updateSelectedRegion({ description: e.target.value })}
                  className="w-full bg-[#0D0B09] text-[#EFE3C8] px-2.5 py-1.5 text-xs border border-[#7A5E3B]/75 focus:border-[#E6D3A3] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Right: Reposition Kim + Resolution & Keyboard Toggles */}
          <div className="lg:col-span-6 space-y-3 lg:border-l lg:border-[#5B4732]/60 lg:pl-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-royal text-xs tracking-wider text-[#E6D3A3]">
                Reposicionar Marcador de Kim (Independente do Fundo)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Centro', x: 52, y: 50 },
                  { label: 'Norte', x: 50, y: 24 },
                  { label: 'Este', x: 75, y: 49 },
                  { label: 'Sul', x: 48, y: 74 },
                ].map((pos) => (
                  <ArchitecturalTabButton
                    key={pos.label}
                    active={kimPos.xPct === pos.x && kimPos.yPct === pos.y}
                    soundRole="none"
                    onClick={() => moveKimToPreset(pos.x, pos.y)}
                  >
                    {pos.label}
                  </ArchitecturalTabButton>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['1920x1080', '2560x1080', '3440x1440'] as MapResolution[]).map((res) => (
                  <ArchitecturalTabButton
                    key={res}
                    active={viewportRes === res}
                    soundRole="none"
                    onClick={() => setViewportRes(res)}
                  >
                    {res === '1920x1080'
                      ? '1920×1080 (16:9)'
                      : res === '2560x1080'
                      ? '2560×1080 (21:9)'
                      : '3440×1440 (21:9)'}
                  </ArchitecturalTabButton>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[#D8C7A4]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={keyboardEnabled}
                    onChange={(e) => setKeyboardEnabled(e.target.checked)}
                    className="accent-[#C8A25A]"
                  />
                  <span>Teclado (Setas/WASD)</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showSafeMargins}
                    onChange={(e) => setShowSafeMargins(e.target.checked)}
                    className="accent-[#C8A25A]"
                  />
                  <span>Margens</span>
                </label>
              </div>
            </div>

            {/* Configurable Legend Toggles */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 border-t border-[#5B4732]/40 text-[11px] text-[#A69578]">
              <span className="font-royal text-[#E6D3A3]">Legenda configurável:</span>
              {legendItems.map((item) => (
                <label key={item.id} className="inline-flex items-center gap-1 cursor-pointer hover:text-[#EFE3C8]">
                  <input
                    type="checkbox"
                    checked={item.visible}
                    onChange={() => toggleLegendRow(item.id)}
                    className="accent-[#C8A25A]"
                  />
                  <span>{item.label.split(' — ')[0]}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </PixelPanel>

      {/* Deliverables Breakdown */}
      <PixelPanel
        variant="ancestral"
        veins={showVeins}
        veinsOpacity={0.065}
        veinsOffset={[14, 30]}
        className="p-5 md:p-6 bg-[#0E0B09]/92"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
          <div>
            <h4 className="font-royal text-lg tracking-wide text-[#EFE3C8]">Entregáveis do World Map</h4>
            <p className="text-xs text-[#A69578]">
              Estados de exploração, controlos direcionais, adaptação 16:9 / 21:9, sprites PNG individuais e estrutura Unity 6.5.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'estados', label: 'Estados & Navegação' },
                { id: 'responsividade', label: '16:9 & 21:9' },
                { id: 'recursos', label: 'Recursos PNG' },
                { id: 'unity', label: 'Integração Unity 6.5' },
              ] as { id: WorldMapTab; label: string }[]
            ).map((t) => (
              <ArchitecturalTabButton
                key={t.id}
                active={activeTab === t.id}
                soundRole="none"
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </ArchitecturalTabButton>
            ))}
          </div>
        </div>

        <PixelDivider className="mb-5" />

        {activeTab === 'estados' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-[#0D0B09] p-4 border border-[#C8A25A]/80 shadow-[inset_0_0_0_1px_rgba(230,211,163,0.1)] space-y-2">
              <div className="font-royal text-xs tracking-wider text-[#E6D3A3]">EXPLORED — EXPLORADA</div>
              <p className="text-xs text-[#D8C7A4] leading-relaxed">
                Região visitada com moldura em Ouro Antigo, visibilidade total de marcadores e descrição desbloqueada no painel informativo.
              </p>
            </div>
            <div className="bg-[#0D0B09] p-4 border border-[#5B6E43] shadow-[inset_0_0_0_1px_rgba(123,148,86,0.12)] space-y-2">
              <div className="font-royal text-xs tracking-wider text-[#9BB772]">DISCOVERED — DESCOBERTA</div>
              <p className="text-xs text-[#D8C7A4] leading-relaxed">
                Região conhecida no mapa com contorno tracejado em Verde-oliva/Areia, diferenciada das áreas já exploradas.
              </p>
            </div>
            <div className="bg-[#0A0807] p-4 border border-[#5B4732]/75 space-y-2">
              <div className="font-royal text-xs tracking-wider text-[#A69578]">UNKNOWN — DESCONHECIDA</div>
              <p className="text-xs text-[#A69578] leading-relaxed">
                Região escurecida pelo véu cartográfico; oculta marcadores e omite detalhes não revelados no painel informativo.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'responsividade' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[
              {
                title: '1920 × 1080 (16:9)',
                aspectClass: 'aspect-[16/9]',
                note: 'Setas minimalistas (< > ↑ ↓) ancoradas nas extremidades do mapa, Legenda superior e Painel Informativo à direita.',
              },
              {
                title: '2560 × 1080 & 3440 × 1440 (21:9)',
                aspectClass: 'aspect-[21/9]',
                note: 'Em ultrawide, o drag direto e o zoom adaptam os limites sem esticar a cartografia nem afastar as setas das margens.',
              },
            ].map((item) => (
              <div key={item.title} className="bg-[#14110E] p-4 shadow-[inset_0_0_0_2px_#3E3429] space-y-3">
                <div className="font-pixel text-sm text-[#E8CD8A]">{item.title}</div>
                <div className={`relative w-full ${item.aspectClass} bg-[#110F0D] overflow-hidden border border-[#5E4B38] p-2`}>
                  {showVeins && <VeinsOverlay opacity={0.09} offsetX={8} offsetY={8} />}
                  <div className="relative z-10 h-full border border-dashed border-[#E8CD8A]/30 flex flex-col justify-between p-2">
                    <div className="flex justify-between items-start">
                      <div className="bg-[#14110E] border border-[#5E4B38] px-1.5 py-0.5 font-pixel text-[8px] text-[#E8CD8A]">
                        LEGENDA
                      </div>
                      <div className="bg-[#14110E] border border-[#C99E4C] px-2 py-1 font-pixel text-[8px] text-[#F4EFE4]">
                        PAINEL INFO
                      </div>
                    </div>
                    <div className="self-center flex items-center gap-1.5 bg-[#110F0D]/90 border border-[#E8CD8A] px-2 py-0.5">
                      <PixelMapMarker kind="kim" size={12} />
                      <span className="font-pixel text-[8px] text-[#E8CD8A]">KIM</span>
                    </div>
                    <div className="flex items-end justify-between">
                      <div className="bg-[#14110E] border border-[#C99E4C] px-1.5 py-0.5 font-pixel text-[8px] text-[#F4EFE4]">
                        &lt; &gt; ↑ ↓
                      </div>
                      <span className="font-mono text-[8px] text-[#A89B82]">Drag + Scroll Zoom</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[#A89B82]">{item.note}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'recursos' && (
          <div className="bg-[#14110E] p-4 shadow-[inset_0_0_0_2px_#3E3429] overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b-2 border-[#26211B] text-[#E8CD8A] font-pixel">
                  <th className="py-2 pr-4">Sprite PNG</th>
                  <th className="py-2 pr-4">Dimensões</th>
                  <th className="py-2 pr-4">9-Slice (L,B,R,T)</th>
                  <th className="py-2">Utilização uGUI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26211B] text-[#D6CCB8]">
                {WORLD_MAP_ASSETS.map((row) => (
                  <tr key={row.name}>
                    <td className="py-1.5 pr-4 font-mono text-[#F4EFE4]">{row.name}</td>
                    <td className="py-1.5 pr-4 font-mono tabular-nums">{row.dims}</td>
                    <td className="py-1.5 pr-4 font-mono tabular-nums text-[#C99E4C]">{row.slice}</td>
                    <td className="py-1.5">{row.usage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'unity' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs text-[#D6CCB8]">
            <div className="lg:col-span-7 bg-[#14110E] p-4 shadow-[inset_0_0_0_2px_#3E3429] space-y-2.5">
              <div className="font-pixel text-sm text-[#E8CD8A]">Organização dos Novos Ficheiros</div>
              <pre className="font-mono text-[11px] text-[#F4EFE4] bg-[#110F0D] p-3 overflow-x-auto leading-relaxed">
{`Assets/MolimoByLulucaGameDev/
├── Art/UI/WorldMap/
│   ├── map_main_frame.png                 (40×40 · 9-slice 10,10,10,10)
│   ├── map_canvas_placeholder_bg.png      (64×64 · Repeat)
│   ├── map_compass_rose_base.png          (40×40 · Simple)
│   ├── map_dir_btn_normal/active/disabled (20×20 · 9-slice 4,4,4,4)
│   ├── map_marker_kim / objective / poi / important / locked.png (16×16)
│   ├── map_region_explored / discovered / unknown_veil.png (24×24)
│   └── map_info_panel_bg.png & map_legend_bg.png
├── Scripts/WorldMap/
│   ├── MolimoWorldMapModels.cs
│   ├── MolimoWorldMapController.cs
│   ├── MolimoWorldMapInfoPanel.cs
│   └── MolimoWorldMapLegendView.cs
└── Documentation/WORLD_MAP_INTEGRATION.md`}
              </pre>
            </div>

            <div className="lg:col-span-5 bg-[#14110E] p-4 shadow-[inset_0_0_0_2px_#3E3429] space-y-2.5 leading-relaxed">
              <div className="font-pixel text-sm text-[#E8CD8A]">Orientações para Unity 6.5</div>
              <ul className="list-disc pl-4 space-y-1.5">
                <li>
                  <strong>Protótipo Web Interativo:</strong> este ecrã valida a arquitetura visual, navegação N/S/E/O, marcador de Kim e estados sem ligação ao motor Unity nem criação de prefabs/cenas no Editor.
                </li>
                <li>
                  <strong>Ilustração Substituível:</strong> em Unity 6.5, passe o sprite definitivo para{' '}
                  <code className="font-mono text-[#F4EFE4]">MolimoWorldMapController.SetCartographyArtwork(Sprite)</code> sem reconstruir os marcadores nem os painéis.
                </li>
                <li>
                  <strong>Posição de Kim:</strong> atualize{' '}
                  <code className="font-mono text-[#E8CD8A]">SetKimNormalizedPosition(Vector2)</code> diretamente a partir dos dados de posição do mundo no jogo.
                </li>
              </ul>
            </div>
          </div>
        )}
      </PixelPanel>
    </div>
  );
};
