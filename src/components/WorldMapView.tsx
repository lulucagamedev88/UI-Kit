import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Crosshair,
  List,
  Minus,
  Plus,
} from 'lucide-react';
import { MAP_MARKERS, MAP_REGIONS } from '../data/molimoData';
import { MapMarkerData, MapRegionData } from '../types/molimo';
import { audioManager } from '../utils/audioManager';
import { SciFiButton } from './SciFiButton';

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 2.25;
const PAN_STEP = 110;

export const WorldMapView: React.FC = () => {
  const [zoom, setZoom] = useState(1.0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [selectedMarker, setSelectedMarker] = useState<MapMarkerData | null>(
    MAP_MARKERS[0]
  );
  const [selectedRegion, setSelectedRegion] = useState<MapRegionData | null>(
    MAP_REGIONS[0]
  );
  const [showLegend, setShowLegend] = useState(true);
  const dragStart = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const clampOffset = (x: number, y: number) => ({
    x: Math.max(-280, Math.min(280, x)),
    y: Math.max(-220, Math.min(220, y)),
  });

  const panBy = (dx: number, dy: number) => {
    audioManager.playSelect();
    setOffset((prev) => clampOffset(prev.x + dx, prev.y + dy));
  };

  const centerOnKim = () => {
    audioManager.playEnter();
    setOffset({ x: 0, y: 0 });
    setZoom(1.0);
    setSelectedMarker(MAP_MARKERS[0]);
    setSelectedRegion(MAP_REGIONS[0]);
  };

  const handleZoom = (delta: number) => {
    audioManager.playSelect();
    setZoom((z) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((z + delta).toFixed(2)))));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStart.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setOffset(clampOffset(dragStart.current.ox + dx, dragStart.current.oy + dy));
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStart.current = null;
  };

  return (
    <div className="mx-auto grid h-full w-full max-w-6xl grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-[1fr_320px]">
      {/* Map Viewport */}
      <div className="relative min-h-[380px] overflow-hidden border border-[#7A5E3B]/80 bg-[#0D0B09] clip-scifi">
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onWheel={(e) => {
            handleZoom(e.deltaY < 0 ? 0.15 : -0.15);
          }}
          className={`relative h-full w-full select-none ${
            dragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Transformable Cartography Layer */}
          <div
            className="absolute inset-0 origin-center transition-transform duration-150"
            style={{
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
              transitionDuration: dragging ? '0ms' : '180ms',
            }}
          >
            <img
              src="/Art/Backgrounds/map_canvas_placeholder_bg.png"
              alt="Mapa de Molimo"
              draggable={false}
              className="h-full w-full object-cover opacity-80"
            />

            {/* Regions */}
            {MAP_REGIONS.map((reg) => {
              const isSelected = selectedRegion?.regionId === reg.regionId;
              const styleClass =
                reg.explorationState === 'Explored'
                  ? 'border-[#C8A25A]/75 bg-[#C8A25A]/12'
                  : reg.explorationState === 'Discovered'
                    ? 'border-[#A69578]/70 bg-[#282119]/45 border-dashed'
                    : 'border-[#5B4732]/60 bg-[#0D0B09]/70';
              return (
                <button
                  key={reg.regionId}
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => {
                    audioManager.playSelect();
                    setSelectedRegion(reg);
                  }}
                  style={{
                    left: `${reg.x * 100}%`,
                    top: `${reg.y * 100}%`,
                    width: `${reg.width * 100}%`,
                    height: `${reg.height * 100}%`,
                  }}
                  className={`absolute flex cursor-pointer items-end justify-center border p-2 transition-colors clip-chamfer-sm ${styleClass} ${
                    isSelected ? 'ring-1 ring-[#EFE3C8]' : ''
                  }`}
                >
                  <span className="font-display text-[10px] font-semibold tracking-[0.12em] text-[#EFE3C8]/90 uppercase drop-shadow">
                    {reg.displayName}
                  </span>
                </button>
              );
            })}

            {/* Markers */}
            {MAP_MARKERS.map((marker) => {
              const isSelected = selectedMarker?.markerId === marker.markerId;
              return (
                <button
                  key={marker.markerId}
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => {
                    audioManager.playSelect();
                    setSelectedMarker(marker);
                    const reg = MAP_REGIONS.find(
                      (r) => r.regionId === marker.regionId
                    );
                    if (reg) setSelectedRegion(reg);
                  }}
                  style={{
                    left: `${marker.x * 100}%`,
                    top: `${marker.y * 100}%`,
                  }}
                  title={marker.displayName}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-125 ${
                    isSelected ? 'scale-125 z-20' : 'z-10'
                  }`}
                >
                  <img
                    src={marker.icon}
                    alt={marker.displayName}
                    className={`h-8 w-8 object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] ${
                      isSelected ? 'ring-2 ring-[#EFE3C8] rounded-full' : ''
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Minimalist directional arrows */}
        <button
          type="button"
          onClick={() => panBy(0, PAN_STEP)}
          aria-label="Pan North"
          className="absolute top-3 left-1/2 -translate-x-1/2 cursor-pointer border border-[#7A5E3B]/70 bg-[#14110E]/85 p-1.5 text-[#E6D3A3] hover:border-[#EFE3C8] clip-chamfer-sm"
        >
          <ChevronUp className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => panBy(0, -PAN_STEP)}
          aria-label="Pan South"
          className="absolute bottom-3 left-1/2 -translate-x-1/2 cursor-pointer border border-[#7A5E3B]/70 bg-[#14110E]/85 p-1.5 text-[#E6D3A3] hover:border-[#EFE3C8] clip-chamfer-sm"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => panBy(PAN_STEP, 0)}
          aria-label="Pan West"
          className="absolute top-1/2 left-3 -translate-y-1/2 cursor-pointer border border-[#7A5E3B]/70 bg-[#14110E]/85 p-1.5 text-[#E6D3A3] hover:border-[#EFE3C8] clip-chamfer-sm"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => panBy(-PAN_STEP, 0)}
          aria-label="Pan East"
          className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer border border-[#7A5E3B]/70 bg-[#14110E]/85 p-1.5 text-[#E6D3A3] hover:border-[#EFE3C8] clip-chamfer-sm"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        {/* Bottom-right zoom bar */}
        <div className="absolute right-3 bottom-3 flex items-center gap-1.5 border border-[#7A5E3B]/70 bg-[#14110E]/92 px-2 py-1 clip-chamfer-sm">
          <button
            type="button"
            onClick={() => handleZoom(-0.15)}
            className="cursor-pointer p-1 text-[#D8C7A4] hover:text-[#EFE3C8]"
            aria-label="Zoom Out"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-10 text-center font-mono-tab text-[10px] text-[#E6D3A3]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => handleZoom(0.15)}
            className="cursor-pointer p-1 text-[#D8C7A4] hover:text-[#EFE3C8]"
            aria-label="Zoom In"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Bottom-left Legend Toggle */}
        <button
          type="button"
          onClick={() => {
            audioManager.playSelect();
            setShowLegend((v) => !v);
          }}
          className="absolute bottom-3 left-3 flex cursor-pointer items-center gap-1.5 border border-[#7A5E3B]/70 bg-[#14110E]/92 px-2.5 py-1.5 font-mono-tab text-[10px] tracking-[0.14em] text-[#E6D3A3] uppercase hover:border-[#EFE3C8] clip-chamfer-sm"
        >
          <List className="h-3.5 w-3.5" />
          <span>Legenda</span>
        </button>
      </div>

      {/* Right Info Panel + Legend */}
      <div className="flex flex-col justify-between gap-4 border border-[#7A5E3B]/75 bg-[#17130F]/95 p-5 clip-scifi">
        <div className="space-y-4">
          <div>
            <p className="font-mono-tab text-[10px] tracking-[0.2em] text-[#C8A25A] uppercase">
              Cartografia ·{' '}
              {selectedRegion ? selectedRegion.explorationState : 'Desconhecido'}
            </p>
            <h3 className="mt-1 font-display text-lg font-bold tracking-[0.12em] text-[#EFE3C8]">
              {selectedRegion?.displayName ?? 'Molimo'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#D8C7A4]">
              {selectedRegion?.shortDescription}
            </p>
          </div>

          {selectedMarker && (
            <div className="border border-[#5B4732]/65 bg-[#120E0B] p-3.5 clip-chamfer-sm">
              <div className="flex items-center gap-2.5">
                <img
                  src={selectedMarker.icon}
                  alt={selectedMarker.displayName}
                  className="h-7 w-7 object-contain"
                />
                <span className="font-display text-xs font-bold tracking-[0.1em] text-[#E6D3A3] uppercase">
                  {selectedMarker.displayName}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#D8C7A4]">
                {selectedMarker.description}
              </p>
            </div>
          )}

          {showLegend && (
            <div className="border-t border-[#5B4732]/50 pt-4">
              <p className="mb-2.5 font-mono-tab text-[10px] tracking-[0.18em] text-[#A69578] uppercase">
                Legenda do Mapa
              </p>
              <div className="space-y-2">
                {MAP_MARKERS.map((m) => (
                  <div key={m.markerId} className="flex items-center gap-2.5 text-xs text-[#D8C7A4]">
                    <img src={m.icon} alt="" aria-hidden="true" className="h-5 w-5 object-contain" />
                    <span>{m.displayName}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <SciFiButton
          size="sm"
          variant="primary"
          align="center"
          showChevron={false}
          onClick={centerOnKim}
        >
          <Crosshair className="h-3.5 w-3.5" />
          <span>Centrar em Kim</span>
        </SciFiButton>
      </div>
    </div>
  );
};
