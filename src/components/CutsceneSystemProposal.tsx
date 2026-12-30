import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArchitecturalTabButton, PixelButton, PixelDivider, PixelPanel } from './PixelFrame';
import { DesolateBackdrop } from './DesolateBackdrop';
import { VeinsOverlay } from './VeinsOverlay';

type CutsceneResolution = '1920x1080' | '2560x1080' | '3440x1440';
type CutsceneMediaMode = 'image_sequence' | 'video_slot';
type SubtitleSize = 'sm' | 'md' | 'lg';
type CutscenePhase = 'IDLE' | 'VEINS_ENTER' | 'PLAYING' | 'VEINS_EXIT' | 'COMPLETE_TO_GAMEPLAY';
type CutsceneTab = 'fluxo' | 'responsividade' | 'media' | 'unity';

interface CutsceneCue {
  id: string;
  startSec: number;
  endSec: number;
  backdropAlign: 'center' | 'right';
  imageLabel: string;
  subtitle: string;
}

const REPLACEABLE_SEQUENCE_CUES: CutsceneCue[] = [
  {
    id: 'seq_01',
    startSec: 0,
    endSec: 4,
    backdropAlign: 'right',
    imageLabel: 'Frame Demo 01 / Sequência Substituível',
    subtitle: 'Onde o sol antigo tombou, apenas as veias de ouro ainda recordam o juramento.',
  },
  {
    id: 'seq_02',
    startSec: 4,
    endSec: 8,
    backdropAlign: 'center',
    imageLabel: 'Frame Demo 02 / Sequência Substituível',
    subtitle: 'Kim desperta entre as ruínas silenciosas — carregando a última centelha de Molimo.',
  },
  {
    id: 'seq_03',
    startSec: 8,
    endSec: 12,
    backdropAlign: 'right',
    imageLabel: 'Frame Demo 03 / Sequência Substituível',
    subtitle: 'A travessia começa além do santuário esquecido.',
  },
];

const TOTAL_CUTSCENE_SECONDS = 12;

const CUTSCENE_ASSETS = [
  {
    name: 'MolimoCutsceneDataSO (ScriptableObject)',
    mode: 'VideoClip ou Sprite[]',
    role: 'Permite substituir vídeo MP4/WebM ou sequência de imagens sem tocar no código.',
  },
  {
    name: 'AudioClip (Cutscene Track Própria)',
    mode: 'AudioSource Dedicado',
    role: 'Faixa independente da cutscene; transições de entrada/saída mantêm silêncio.',
  },
  {
    name: 'SubtitlesTrack[] (Temporizado)',
    mode: 'Configurável (On/Off + Tamanho)',
    role: 'Exibe legendas sincronizadas por timestamp ou oculta totalmente se desativado.',
  },
  {
    name: 'TransitionCanvas (The Veins)',
    mode: 'Artfact / veins_kingdom_tile.png',
    role: 'Fecha e abre a tela suavemente na entrada (Menu → Cutscene) e saída (Cutscene → Gameplay).',
  },
];

/**
 * Cutscene Curtain Overlay reusing the exact original Artfact/Alert_Health_copy_237dfec9.png pattern
 * for Cutscene entry and exit transitions (silent, zero transition audio).
 */
const CutsceneVeinsCurtain: React.FC<{ coverage: number }> = ({ coverage }) => {
  if (coverage <= 0.01) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 bg-[#0B0907]"
      style={{ opacity: Math.min(1, Math.max(0, coverage)) }}
    >
      <VeinsOverlay opacity={Math.min(0.82, 0.25 + coverage * 0.58)} />
    </div>
  );
};

export const CutsceneSystemProposal: React.FC<{
  showGrid?: boolean;
  showVeins?: boolean;
  activePlayerName?: string;
  activeSlotId?: 1 | 2 | 3 | 4;
  onCompleteToGameplay?: () => void;
  onBackToMainMenu?: () => void;
}> = ({
  showGrid = false,
  showVeins = true,
  activePlayerName,
  activeSlotId = 1,
  onCompleteToGameplay,
  onBackToMainMenu,
}) => {
  const [phase, setPhase] = useState<CutscenePhase>('IDLE');
  const [mediaMode, setMediaMode] = useState<CutsceneMediaMode>('image_sequence');
  const [elapsedSec, setElapsedSec] = useState<number>(1.8);
  const [veinsCoverage, setVeinsCoverage] = useState<number>(0);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState<boolean>(true);
  const [subtitleSize, setSubtitleSize] = useState<SubtitleSize>('md');
  const [cutsceneAudioEnabled, setCutsceneAudioEnabled] = useState<boolean>(true);
  const [cutsceneVolume, setCutsceneVolume] = useState<number>(65);
  const [viewportRes, setViewportRes] = useState<CutsceneResolution>('1920x1080');
  const [showSafeMargins, setShowSafeMargins] = useState<boolean>(false);
  const [fullscreenMode, setFullscreenMode] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<CutsceneTab>('fluxo');
  const [statusMessage, setStatusMessage] = useState<string>(
    'Fluxo oficial: NEW GAME → CUTSCENE → GAMEPLAY. Recurso demonstrativo substituível.'
  );

  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const stopAmbientAudio = useCallback(() => {
    try {
      if (gainNodeRef.current && audioCtxRef.current) {
        gainNodeRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.08);
      }
      if (audioCtxRef.current) {
        const ctx = audioCtxRef.current;
        audioCtxRef.current = null;
        gainNodeRef.current = null;
        window.setTimeout(() => {
          ctx.close().catch(() => {});
        }, 160);
      }
    } catch {
      // ignore AudioContext cleanup errors
    }
  }, []);

  const startAmbientAudio = useCallback(() => {
    if (!cutsceneAudioEnabled || cutsceneVolume <= 0) return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      stopAmbientAudio();
      const ctx = new Ctx();
      const master = ctx.createGain();
      const targetVol = (cutsceneVolume / 100) * 0.045;
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(Math.max(0.001, targetVol), ctx.currentTime + 0.6);

      // Subdued desolate royal chord drone (D2 + A2 + F3 gentle sine/triangle blend)
      [73.42, 110.0, 174.61].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        oscGain.gain.setValueAtTime(idx === 0 ? 0.45 : 0.25, ctx.currentTime);
        osc.connect(oscGain);
        oscGain.connect(master);
        osc.start();
      });

      master.connect(ctx.destination);
      audioCtxRef.current = ctx;
      gainNodeRef.current = master;
    } catch {
      // ignore autoplay block
    }
  }, [cutsceneAudioEnabled, cutsceneVolume, stopAmbientAudio]);

  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      const targetVol = cutsceneAudioEnabled ? (cutsceneVolume / 100) * 0.045 : 0;
      gainNodeRef.current.gain.setTargetAtTime(targetVol, audioCtxRef.current.currentTime, 0.08);
    }
  }, [cutsceneAudioEnabled, cutsceneVolume]);

  const stopPlayback = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    stopAmbientAudio();
  }, [stopAmbientAudio]);

  useEffect(() => {
    return () => stopPlayback();
  }, [stopPlayback]);

  const runExitToGameplay = useCallback(
    (skipped: boolean) => {
      stopPlayback();
      setPhase('VEINS_EXIT');
      setStatusMessage(
        skipped
          ? 'Cutscene saltada (Skip). A fechar com The Veins e iniciar Gameplay...'
          : 'Cutscene concluída. A fechar com The Veins e iniciar Gameplay...'
      );

      const start = performance.now();
      const closeDuration = 550;

      const stepClose = (now: number) => {
        const t = Math.min(1, (now - start) / closeDuration);
        setVeinsCoverage(t);
        if (t < 1) {
          rafRef.current = requestAnimationFrame(stepClose);
        } else {
          setPhase('COMPLETE_TO_GAMEPLAY');
          setFullscreenMode(false);
          setStatusMessage('Preparação interna concluída → Gameplay iniciado.');
          if (onCompleteToGameplay) {
            window.setTimeout(() => {
              setVeinsCoverage(0);
              setPhase('IDLE');
              onCompleteToGameplay();
            }, 340);
          } else {
            window.setTimeout(() => {
              setVeinsCoverage(0);
            }, 650);
          }
        }
      };

      rafRef.current = requestAnimationFrame(stepClose);
    },
    [onCompleteToGameplay, stopPlayback]
  );

  const startCutsceneSequence = useCallback(
    (inFullscreen = false) => {
      stopPlayback();
      if (inFullscreen) setFullscreenMode(true);
      setElapsedSec(0);
      setVeinsCoverage(1);
      setPhase('VEINS_ENTER');
      setStatusMessage('Entrada via Transition Canvas (The Veins) → a revelar sequência...');

      const enterStart = performance.now();
      const enterDuration = 520;

      const stepEnter = (now: number) => {
        const t = Math.min(1, (now - enterStart) / enterDuration);
        setVeinsCoverage(1 - t);
        if (t < 1) {
          rafRef.current = requestAnimationFrame(stepEnter);
        } else {
          setVeinsCoverage(0);
          setPhase('PLAYING');
          setStatusMessage('Cutscene em reprodução (áudio dedicado ativo · Skip disponível).');
          startAmbientAudio();

          let lastTick = performance.now();
          let acc = 0;

          const stepPlay = (playNow: number) => {
            const dt = Math.min(0.1, (playNow - lastTick) / 1000);
            lastTick = playNow;
            acc += dt;
            setElapsedSec(Math.min(TOTAL_CUTSCENE_SECONDS, acc));
            if (acc >= TOTAL_CUTSCENE_SECONDS) {
              runExitToGameplay(false);
              return;
            }
            rafRef.current = requestAnimationFrame(stepPlay);
          };

          rafRef.current = requestAnimationFrame(stepPlay);
        }
      };

      rafRef.current = requestAnimationFrame(stepEnter);
    },
    [runExitToGameplay, startAmbientAudio, stopPlayback]
  );

  // Skip via Escape while playing
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        runExitToGameplay(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, runExitToGameplay]);

  const activeCue =
    REPLACEABLE_SEQUENCE_CUES.find((c) => elapsedSec >= c.startSec && elapsedSec < c.endSec) ??
    REPLACEABLE_SEQUENCE_CUES[REPLACEABLE_SEQUENCE_CUES.length - 1];

  const isUltrawide = viewportRes === '2560x1080' || viewportRes === '3440x1440';
  const subtitleTextSizeClass =
    subtitleSize === 'sm' ? 'text-xs sm:text-sm' : subtitleSize === 'lg' ? 'text-base sm:text-lg' : 'text-sm sm:text-base';

  const renderViewportContent = (isOverlayFullscreen: boolean) => (
    <div
      className={`relative w-full ${
        isOverlayFullscreen ? 'h-full' : isUltrawide ? 'aspect-[21/9] min-h-[460px]' : 'aspect-[16/9] min-h-[460px]'
      } bg-[#090705] overflow-hidden select-none`}
    >
      {/* Replaceable Media Layer: Image Sequence Demo OR Replaceable Video Slot */}
      {mediaMode === 'image_sequence' ? (
        <div className="absolute inset-0 transition-all duration-700">
          <DesolateBackdrop tone="hud" align={activeCue.backdropAlign} showDust />
          {showVeins && <VeinsOverlay opacity={0.045} offsetX={18} offsetY={10} className="z-[1]" />}
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0B0907]">
          <DesolateBackdrop tone="modal" align="center" showDust={false} />
          <div className="relative z-10 text-center space-y-2 px-6 max-w-md">
            <div className="font-royal text-xs tracking-[0.22em] text-[#C8A25A] uppercase">
              VideoPlayer / Replaceable Clip Slot
            </div>
            <p className="text-xs text-[#D8C7A4] leading-relaxed">
              Preparado para ficheiro de vídeo final (.mp4 / .webm) em Unity <code className="font-mono text-[#EFE3C8]">VideoPlayer</code> mantendo legendas, áudio e Skip idênticos.
            </p>
          </div>
        </div>
      )}

      {/* Subtle Cinematic Letterbox Bars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-8 sm:h-10 bg-gradient-to-b from-[#060504] to-transparent z-10" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#060504] via-[#060504]/75 to-transparent z-10" />

      {showGrid && <div className="absolute inset-0 pixel-grid-overlay pointer-events-none z-20" />}

      {showSafeMargins && (
        <div className="absolute inset-5 border border-dashed border-[#E6D3A3]/25 pointer-events-none z-20" aria-hidden="true">
          <span className="absolute top-1 right-2 font-mono text-[10px] text-[#E6D3A3]/75">
            {viewportRes.replace('x', ' × ')} ({isUltrawide ? '21:9' : '16:9'})
          </span>
        </div>
      )}

      {/* Quiet Top-Left Replaceable Demo Marker + Top-Right Skip Control */}
      <div className="relative z-20 flex items-center justify-between gap-4 px-6 pt-5">
        <div className="space-y-0.5">
          <div className="font-mono text-[10px] tracking-[0.16em] text-[#A69578] uppercase">
            {mediaMode === 'image_sequence' ? activeCue.imageLabel : 'VideoClip Demo Substituível'}
            {activePlayerName ? ` · ${activePlayerName} (Slot 0${activeSlotId})` : ''}
          </div>
        </div>

        <PixelButton
          size="sm"
          variant="secondary"
          sigil="skip"
          soundRole="exit"
          onClick={() => runExitToGameplay(true)}
        >
          SKIP
        </PixelButton>
      </div>

      {/* Configurable Subtitles & Minimal Scrub Indicator */}
      <div className="absolute inset-x-0 bottom-5 z-20 px-6 flex flex-col items-center gap-3">
        {subtitlesEnabled && (
          <div className="max-w-2xl text-center px-5 py-2 bg-[#090705]/70 border-b border-[#C8A25A]/35">
            <p className={`font-sans text-[#EFE3C8] leading-relaxed ${subtitleTextSizeClass}`}>
              {activeCue.subtitle}
            </p>
          </div>
        )}

        <div className="w-full max-w-xl flex items-center justify-between gap-4 text-[11px] font-mono text-[#A69578]">
          <span>
            {phase === 'PLAYING'
              ? 'A REPRODUZIR SEQUÊNCIA'
              : phase === 'VEINS_ENTER'
              ? 'ENTRADA THE VEINS'
              : phase === 'VEINS_EXIT'
              ? 'SAÍDA PARA GAMEPLAY'
              : 'PRÉ-VISUALIZAÇÃO'}
          </span>
          <span className="tabular-nums text-[#E6D3A3]">
            {elapsedSec.toFixed(1)}s / {TOTAL_CUTSCENE_SECONDS.toFixed(1)}s
          </span>
        </div>
      </div>

      {/* Transition Canvas Curtain Overlay */}
      <CutsceneVeinsCurtain coverage={veinsCoverage} />
    </div>
  );

  return (
    <div className="space-y-6">
      {fullscreenMode && (
        <div className="fixed inset-0 z-50 bg-[#080605]" role="dialog" aria-modal="true" aria-label="Cutscene em ecrã inteiro">
          {renderViewportContent(true)}
        </div>
      )}

      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-royal text-xl tracking-wide text-[#EFE3C8]">
            03. Cutscene System — Fluxo NEW GAME → CUTSCENE → GAMEPLAY
          </h3>
          <p className="text-sm text-[#A69578]">{statusMessage}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PixelButton
            size="sm"
            variant="primary"
            sigil="play"
            soundRole="none"
            onClick={() => startCutsceneSequence(false)}
          >
            REPRODUZIR CUTSCENE
          </PixelButton>
          <PixelButton
            size="sm"
            variant="secondary"
            soundRole="none"
            onClick={() => startCutsceneSequence(true)}
          >
            ECRÃ INTEIRO
          </PixelButton>
          <PixelButton
            size="sm"
            variant="ghost"
            sigil="skip"
            soundRole="exit"
            onClick={() => runExitToGameplay(true)}
          >
            SKIP → GAMEPLAY
          </PixelButton>
        </div>
      </div>

      {/* Main Cutscene Viewport */}
      <PixelPanel variant="ancestral" tabTitle="CUTSCENE SYSTEM" className="overflow-hidden">
        {renderViewportContent(false)}

        {/* Quiet Configuration Bar below viewport (No loading bar anywhere!) */}
        <div className="border-t border-[#7A5E3B]/45 bg-[#0D0A08]/95 px-5 py-3 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <ArchitecturalTabButton
              active={mediaMode === 'image_sequence'}
              onClick={() => setMediaMode('image_sequence')}
            >
              Sequência de Imagens
            </ArchitecturalTabButton>
            <ArchitecturalTabButton
              active={mediaMode === 'video_slot'}
              onClick={() => setMediaMode('video_slot')}
            >
              Slot de Vídeo
            </ArchitecturalTabButton>
            <ArchitecturalTabButton
              active={subtitlesEnabled}
              onClick={() => setSubtitlesEnabled((s) => !s)}
            >
              {subtitlesEnabled ? 'Legendas: Ativas' : 'Legendas: Ocultas'}
            </ArchitecturalTabButton>
            {subtitlesEnabled && (
              <div className="flex items-center gap-1 border-l border-[#5B4732]/50 pl-2">
                {(['sm', 'md', 'lg'] as SubtitleSize[]).map((sz) => (
                  <ArchitecturalTabButton
                    key={sz}
                    active={subtitleSize === sz}
                    onClick={() => setSubtitleSize(sz)}
                  >
                    {sz === 'sm' ? 'Peq' : sz === 'md' ? 'Méd' : 'Grd'}
                  </ArchitecturalTabButton>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <ArchitecturalTabButton
                active={cutsceneAudioEnabled}
                onClick={() => setCutsceneAudioEnabled((a) => !a)}
              >
                {cutsceneAudioEnabled ? 'Áudio Cutscene: On' : 'Áudio Cutscene: Mudo'}
              </ArchitecturalTabButton>
              <input
                type="range"
                min={0}
                max={100}
                value={cutsceneVolume}
                onChange={(e) => setCutsceneVolume(Number(e.target.value))}
                aria-label="Volume da Cutscene"
                className="w-20 accent-[#C8A25A] cursor-pointer"
              />
            </div>

            {onBackToMainMenu && (
              <PixelButton size="sm" variant="ghost" soundRole="exit" onClick={onBackToMainMenu}>
                VOLTAR MENU
              </PixelButton>
            )}
          </div>
        </div>
      </PixelPanel>

      {/* Architecture & Replacement Details */}
      <PixelPanel variant="royal" veins={showVeins} veinsOpacity={0.055} veinsOffset={[20, 14]} className="p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
          <div>
            <h4 className="font-royal text-lg text-[#EFE3C8]">Arquitetura do Cutscene System (Sem Barra de Loading)</h4>
            <p className="text-xs text-[#A69578]">
              Carregamento técnico de cena ocorre em segundo plano enquanto a cutscene decorre ou durante a cortina The Veins.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'fluxo', label: 'Fluxo & Cues' },
                { id: 'responsividade', label: '16:9 & 21:9' },
                { id: 'media', label: 'Substituição de Media' },
                { id: 'unity', label: 'Integração Unity 6.5' },
              ] as { id: CutsceneTab; label: string }[]
            ).map((t) => (
              <ArchitecturalTabButton key={t.id} active={activeTab === t.id} onClick={() => setActiveTab(t.id)}>
                {t.label}
              </ArchitecturalTabButton>
            ))}
          </div>
        </div>

        <PixelDivider className="mb-5" />

        {activeTab === 'fluxo' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {REPLACEABLE_SEQUENCE_CUES.map((cue, idx) => (
                <button
                  key={cue.id}
                  type="button"
                  onClick={() => {
                    stopPlayback();
                    setPhase('IDLE');
                    setElapsedSec(cue.startSec + 0.5);
                    setMediaMode('image_sequence');
                  }}
                  className="text-left p-4 bg-[#0D0A08]/80 border-b border-[#7A5E3B]/55 hover:border-[#E6D3A3] hover:bg-[#17120E] transition-colors cursor-pointer space-y-1.5"
                >
                  <div className="font-mono text-[11px] text-[#C8A25A] tabular-nums">
                    Cue 0{idx + 1} · {cue.startSec}s–{cue.endSec}s
                  </div>
                  <div className="font-royal text-sm text-[#EFE3C8]">{cue.imageLabel}</div>
                  <p className="text-xs text-[#A69578] leading-snug">{cue.subtitle}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'responsividade' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {(['1920x1080', '2560x1080', '3440x1440'] as CutsceneResolution[]).map((res) => (
                <ArchitecturalTabButton key={res} active={viewportRes === res} onClick={() => setViewportRes(res)}>
                  {res.replace('x', ' × ')}
                </ArchitecturalTabButton>
              ))}
              <ArchitecturalTabButton active={showSafeMargins} onClick={() => setShowSafeMargins((v) => !v)}>
                {showSafeMargins ? 'Margens: Visíveis' : 'Margens: Ocultas'}
              </ArchitecturalTabButton>
            </div>
            <p className="text-xs text-[#A69578]">
              Em 16:9 e 21:9 (2560×1080 / 3440×1440), as legendas mantêm largura máxima segura e o botão Skip fixa-se na zona segura superior direita.
            </p>
          </div>
        )}

        {activeTab === 'media' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#5B4732] text-[#E6D3A3] font-royal">
                  <th className="py-2 pr-4">Componente / Campo</th>
                  <th className="py-2 pr-4">Suporte</th>
                  <th className="py-2">Finalidade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#282119] text-[#D8C7A4]">
                {CUTSCENE_ASSETS.map((row) => (
                  <tr key={row.name}>
                    <td className="py-2.5 pr-4 font-mono text-[#EFE3C8]">{row.name}</td>
                    <td className="py-2.5 pr-4 text-[#C8A25A]">{row.mode}</td>
                    <td className="py-2.5">{row.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'unity' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs text-[#D8C7A4]">
            <div className="lg:col-span-7 space-y-2">
              <div className="font-royal text-sm text-[#E6D3A3]">Controladores Unity 6.5 (Cutscene System)</div>
              <pre className="font-mono text-[11px] text-[#EFE3C8] bg-[#0B0907] border-l border-[#7A5E3B]/60 p-3 overflow-x-auto leading-relaxed">
{`Assets/MOLIMO/UI/
├── Scenes/Cutscene/Cutscene.unity         (Build Index 02)
├── Prefabs/Cutscene/Molimo_CutsceneSystem.prefab
├── ScriptableObjects/MolimoCutsceneData.asset
└── Scripts/Cutscene/
    ├── MolimoCutsceneDataSO.cs            (VideoClip / Sprite[] + Subtitles + Audio)
    └── MolimoCutsceneController.cs        (Reprodução, Skip, Preload assíncrono oculto)`}
              </pre>
            </div>
            <div className="lg:col-span-5 space-y-2 leading-relaxed">
              <div className="font-royal text-sm text-[#E6D3A3]">Comportamento Integrado</div>
              <ul className="list-disc pl-4 space-y-1.5">
                <li><strong>Entrada &amp; Saída:</strong> utiliza <code className="font-mono text-[#E6D3A3]">LevelTransitionController</code> (*The Veins*) silencioso.</li>
                <li><strong>Carregamento Oculto:</strong> <code className="font-mono text-[#EFE3C8]">SceneManager.LoadSceneAsync</code> decorre nos bastidores sem barra de loading.</li>
                <li><strong>Skip:</strong> suportado via botão Skip, tecla <code className="font-mono">Escape</code> ou Gamepad <code className="font-mono">Start / East</code>.</li>
              </ul>
            </div>
          </div>
        )}
      </PixelPanel>
    </div>
  );
};
