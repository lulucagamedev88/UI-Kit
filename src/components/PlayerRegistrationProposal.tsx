import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArchitecturalTabButton,
  PixelButton,
  PixelDivider,
  PixelPanel,
} from './PixelFrame';
import { DesolateBackdrop } from './DesolateBackdrop';
import { VeinsOverlay } from './VeinsOverlay';
import { playUiSound } from '../utils/uiAudio';

type InspectorTab = 'flow' | 'integrity' | 'audio';

interface PlayerRegistrationProposalProps {
  showGrid?: boolean;
  showVeins?: boolean;
  activeSlotId?: 1 | 2 | 3 | 4;
  sessionPlayerName: string;
  hasActiveSave: boolean;
  onBackToMainMenu: () => void;
  onConfirmNewGame: (playerName: string, slotId?: 1 | 2 | 3 | 4) => void;
  onContinueExisting: () => void;
  onOpenSceneTab: (view: 'main_menu' | 'cutscene' | 'hud' | 'world_map' | 'inventory' | 'equipment' | 'shop') => void;
}

const VKB_ROWS: string[][] = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '-', 'ENT'],
];

const SCENE_BUILD_PROFILES = [
  {
    index: '00',
    name: 'MainMenu.unity',
    controllers: 'MolimoMainMenuController · SaveSlotSelection · Settings · QuitModal',
    role: 'NEW GAME → Save Slots → PlayerRegistration · CONTINUE → GameplayUI (The Veins)',
  },
  {
    index: '01',
    name: 'PlayerRegistration.unity',
    controllers: 'PlayerRegistrationController · VirtualKeyboardController · MolimoVirtualKeyboardInput',
    role: 'Ecrã "ENTER NAME" (Q–P / A–L / Z–M,-,ENT · Híbrido Gamepad + Teclado + Rato) → Cutscene',
  },
  {
    index: '02',
    name: 'Cutscene.unity',
    controllers: 'MolimoCutsceneController · LevelTransitionController (The Veins)',
    role: 'Sequência cinematográfica ecrã inteiro (vídeo ou imagens), áudio próprio, legendas e Skip → GameplayUI',
  },
  {
    index: '03',
    name: 'GameplayUI.unity',
    controllers: 'MolimoUIManager · HUD · WorldMap · Inv · Equip · Shop · PauseMenu',
    role: 'HUD minimalista com nome da guardiã e módulos de exploração/combate',
  },
];

const AUDIO_REUSE_MAP = [
  { event: 'Navegação / Hover em Teclas, Botões e Slots', id: 'UISoundId.UI_Select', file: 'Assets/MOLIMO/UI/Audio/UI_Select.wav' },
  { event: 'Seleção de Letra / Confirmar / Aplicar / Abrir Menu', id: 'UISoundId.UI_Enter', file: 'Assets/MOLIMO/UI/Audio/UI_Enter.wav' },
  { event: 'Apagar (Delete) / Cancelar / Back / Erro / Sair', id: 'UISoundId.UI_Exit', file: 'Assets/MOLIMO/UI/Audio/UI_Exit.wav' },
  { event: 'Transições UI (Fade) & Nível (The Veins)', id: 'SILÊNCIO OBRIGATÓRIO', file: 'Zero som de transição (Cutscene usa faixa dedicada)' },
];

export const PlayerRegistrationProposal: React.FC<PlayerRegistrationProposalProps> = ({
  showGrid = false,
  showVeins = true,
  activeSlotId = 1,
  sessionPlayerName,
  hasActiveSave,
  onBackToMainMenu,
  onConfirmNewGame,
  onContinueExisting,
  onOpenSceneTab,
}) => {
  const [nameValue, setNameValue] = useState<string>('KIM');
  const maxChars = 16;
  const [physicalKbActive, setPhysicalKbActive] = useState<boolean>(true);
  const [focusPos, setFocusPos] = useState<{ row: number; col: number }>({ row: 0, col: 0 });
  const [feedback, setFeedback] = useState<{ text: string; tone: 'neutral' | 'error' | 'valid' }>({
    text: 'Gamepad [D-Pad/Stick + A/X/B], Teclado físico ou Rato.',
    tone: 'neutral',
  });
  const [tab, setTab] = useState<InspectorTab>('flow');
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);

  const fadeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    };
  }, []);

  const validateCandidate = useCallback((candidate: string): { valid: boolean; message: string } => {
    const trimmed = candidate.trim();
    if (!trimmed) {
      return { valid: false, message: 'Introduza pelo menos 2 caracteres para a guardiã.' };
    }
    if (trimmed.length < 2) {
      return { valid: false, message: 'Mínimo de 2 caracteres.' };
    }
    if (!/^[A-Z0-9\- ]+$/.test(trimmed)) {
      return { valid: false, message: 'Apenas letras A–Z, dígitos, hífen (-) ou espaço.' };
    }
    return { valid: true, message: `Nome válido para Slot 0${activeSlotId}: ${trimmed}` };
  }, [activeSlotId]);

  const appendChar = useCallback(
    (char: string) => {
      const upper = char.toUpperCase();
      if (!/^[A-Z0-9\- ]$/.test(upper)) {
        playUiSound('exit');
        setFeedback({ text: 'Caractere não suportado.', tone: 'error' });
        return;
      }
      setNameValue((prev) => {
        if (prev.length >= maxChars) {
          playUiSound('exit');
          setFeedback({ text: `Limite máximo de ${maxChars} caracteres atingido.`, tone: 'error' });
          return prev;
        }
        if (upper === ' ' && (prev.length === 0 || prev.endsWith(' '))) {
          playUiSound('exit');
          return prev;
        }
        playUiSound('enter');
        const next = prev + upper;
        const check = validateCandidate(next);
        setFeedback({ text: check.message, tone: check.valid ? 'valid' : 'neutral' });
        return next;
      });
    },
    [validateCandidate]
  );

  const handleDeleteChar = useCallback(() => {
    playUiSound('exit');
    setNameValue((prev) => {
      if (prev.length === 0) {
        setFeedback({ text: 'Campo vazio.', tone: 'neutral' });
        return prev;
      }
      const next = prev.slice(0, -1);
      if (!next) {
        setFeedback({ text: 'Introduza o nome da guardiã.', tone: 'neutral' });
      } else {
        const check = validateCandidate(next);
        setFeedback({ text: check.message, tone: check.valid ? 'valid' : 'neutral' });
      }
      return next;
    });
  }, [validateCandidate]);

  const handleConfirm = useCallback(() => {
    const check = validateCandidate(nameValue);
    if (!check.valid) {
      playUiSound('exit');
      setFeedback({ text: check.message, tone: 'error' });
      return;
    }

    const finalName = nameValue.trim();
    playUiSound('enter');
    // Preserved silent UI Fade transition to Loading (NO transition sound)
    setIsFadingOut(true);
    fadeTimerRef.current = window.setTimeout(() => {
      setIsFadingOut(false);
      onConfirmNewGame(finalName, activeSlotId);
    }, 280);
  }, [activeSlotId, nameValue, onConfirmNewGame, validateCandidate]);

  const handleCancel = useCallback(() => {
    playUiSound('exit');
    setIsFadingOut(true);
    fadeTimerRef.current = window.setTimeout(() => {
      setIsFadingOut(false);
      onBackToMainMenu();
    }, 240);
  }, [onBackToMainMenu]);

  const activateKey = useCallback(
    (keyId: string, row: number, col: number) => {
      setFocusPos({ row, col });
      if (keyId === 'ENT') {
        handleConfirm();
      } else {
        appendChar(keyId);
      }
    },
    [appendChar, handleConfirm]
  );

  const moveFocus = useCallback((dRow: number, dCol: number) => {
    playUiSound('select');
    setFocusPos((prev) => {
      const nextRow = (prev.row + dRow + VKB_ROWS.length) % VKB_ROWS.length;
      const targetRowLen = VKB_ROWS[nextRow].length;
      const nextCol =
        dRow !== 0
          ? Math.min(prev.col, targetRowLen - 1)
          : (prev.col + dCol + targetRowLen) % targetRowLen;
      return { row: nextRow, col: nextCol };
    });
  }, []);

  // Hybrid Physical Keyboard Support
  useEffect(() => {
    if (!physicalKbActive || isFadingOut) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        moveFocus(-1, 0);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        moveFocus(1, 0);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveFocus(0, -1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveFocus(0, 1);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleDeleteChar();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleCancel();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleConfirm();
      } else if (e.key === ' ') {
        e.preventDefault();
        appendChar(' ');
      } else if (/^[a-zA-Z0-9\-]$/.test(e.key)) {
        e.preventDefault();
        const upper = e.key.toUpperCase();
        for (let r = 0; r < VKB_ROWS.length; r++) {
          const c = VKB_ROWS[r].indexOf(upper);
          if (c !== -1) {
            setFocusPos({ row: r, col: c });
            break;
          }
        }
        appendChar(upper);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendChar, handleCancel, handleConfirm, handleDeleteChar, isFadingOut, moveFocus, physicalKbActive]);

  const spacedName = nameValue.split('').join(' ');

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-royal text-xl tracking-wide text-[#EFE3C8]">
            Player Registration — &ldquo;ENTER NAME&rdquo; (Slot 0{activeSlotId})
          </h3>
          <p className="text-sm text-[#A69578]">
            Ecrã arquitetónico com teclado virtual de 3 linhas (Q–P · A–L · Z–M — ENT), destaque #F4E4BC e botões estritamente tipográficos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ArchitecturalTabButton
            active={physicalKbActive}
            onClick={() => setPhysicalKbActive((v) => !v)}
          >
            {physicalKbActive ? 'Teclado Físico: Ativo' : 'Teclado Físico: Pausado'}
          </ArchitecturalTabButton>

          <PixelButton size="sm" variant="secondary" soundRole="exit" onClick={handleCancel}>
            VOLTAR
          </PixelButton>
        </div>
      </div>

      {/* Main Interactive Reference Viewport (16:9) */}
      <PixelPanel variant="ancestral" tabTitle="REGISTO DA GUARDIÃ" className="overflow-hidden">
        <div className="relative w-full aspect-[16/9] min-h-[520px] bg-[#0C0A08] flex items-center justify-center overflow-hidden select-none">
          {/* Official Desolate Sunlit Ruins Environmental Backdrop + Subtle Veins */}
          <DesolateBackdrop tone="registration" align="center" />
          {showVeins && <VeinsOverlay opacity={0.04} offsetX={16} offsetY={20} className="z-[1]" />}

          {/* Delicate side architectural hairlines & solar halo ring */}
          <div
            aria-hidden="true"
            className="absolute inset-y-6 left-6 w-px bg-gradient-to-b from-transparent via-[#C8A25A]/35 to-transparent pointer-events-none z-[2]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-6 right-6 w-px bg-gradient-to-b from-transparent via-[#C8A25A]/35 to-transparent pointer-events-none z-[2]"
          />
          <div
            aria-hidden="true"
            className="absolute top-6 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full border border-[#C8A25A]/15 pointer-events-none z-[2]"
          />

          {showGrid && <div className="absolute inset-0 pixel-grid-overlay pointer-events-none z-20" />}

          {/* Centered Reference Registration Stack */}
          <div className="relative z-10 w-full max-w-[780px] px-4 sm:px-8 py-6 flex flex-col items-center gap-5">
            {/* 1. Architectural "E N T E R   N A M E" Header */}
            <div className="w-full max-w-[660px] flex flex-col items-center">
              <div className="w-full flex items-center justify-center gap-4">
                <div className="h-px flex-1 max-w-[160px] bg-gradient-to-r from-transparent to-[#C8A25A]" />
                <h2 className="font-royal text-xl sm:text-2xl md:text-3xl font-bold text-[#EFE3C8] tracking-[0.42em] pl-[0.42em] whitespace-nowrap">
                  ENTER NAME
                </h2>
                <div className="h-px flex-1 max-w-[160px] bg-gradient-to-l from-transparent to-[#C8A25A]" />
              </div>

              <div className="mt-2 flex items-center gap-3 w-full max-w-[340px]">
                <div className="h-px flex-1 bg-[#7A5E3B]/75" />
                <span className="font-mono text-[10px] tracking-[0.25em] text-[#C8A25A]">
                  SLOT 0{activeSlotId}
                </span>
                <div className="h-px flex-1 bg-[#7A5E3B]/75" />
              </div>
            </div>

            {/* 2. Minimalist Chamfered Name Input Field (open light border) */}
            <div className="relative w-full max-w-[490px] bg-[#0B0907]/80 px-6 py-3 border-t border-b border-[#C8A25A]/75">
              <div className="flex items-center justify-between gap-4 min-h-[30px]">
                <div className="font-royal text-xl sm:text-2xl tracking-[0.16em] text-[#EFE3C8] flex items-center overflow-hidden">
                  {spacedName ? (
                    <span>{spacedName}</span>
                  ) : (
                    <span className="text-[#6B5F4F] text-base tracking-[0.22em]">NAME</span>
                  )}
                  <span
                    className="inline-block w-[2px] h-6 bg-[#E6D3A3] ml-2 animate-pulse"
                    aria-hidden="true"
                  />
                </div>
                <span className="font-mono text-[11px] text-[#A69578] tabular-nums shrink-0">
                  {nameValue.length}/{maxChars}
                </span>
              </div>
            </div>

            {/* 3. Exact 3-Row Virtual Keyboard (Q-P / A-L / Z-M, -, ENT) */}
            <div className="w-full flex flex-col items-center gap-2.5 pt-1">
              {VKB_ROWS.map((rowKeys, rIdx) => (
                <div key={rIdx} className="flex items-center justify-center gap-2 sm:gap-2.5">
                  {rowKeys.map((keyId, cIdx) => {
                    const isFocused = focusPos.row === rIdx && focusPos.col === cIdx;
                    const isEnt = keyId === 'ENT';

                    return (
                      <button
                        key={keyId}
                        type="button"
                        onMouseEnter={() => {
                          setFocusPos({ row: rIdx, col: cIdx });
                          playUiSound('select', 0.72);
                        }}
                        onFocus={() => {
                          setFocusPos({ row: rIdx, col: cIdx });
                          playUiSound('select', 0.72);
                        }}
                        onClick={() => activateKey(keyId, rIdx, cIdx)}
                        aria-label={keyId === 'ENT' ? 'Confirmar nome (ENT)' : `Tecla ${keyId}`}
                        className={`relative font-royal flex items-center justify-center transition-colors duration-75 cursor-pointer molimo-chamfer-sm focus:outline-none ${
                          isEnt
                            ? 'w-[78px] sm:w-[92px] h-[42px] sm:h-[46px] text-xs sm:text-sm tracking-[0.18em]'
                            : 'w-[40px] sm:w-[46px] h-[42px] sm:h-[46px] text-base sm:text-lg'
                        } ${
                          isFocused
                            ? 'bg-gradient-to-b from-[#F4E4BC] to-[#DFC896] text-[#120F0C] font-bold border border-[#EFE3C8] shadow-[inset_0_0_0_2px_rgba(18,15,12,0.22)]'
                            : isEnt
                            ? 'bg-[#15110D] text-[#EFE3C8] border border-[#C8A25A] hover:bg-[#231D15] shadow-[inset_0_0_0_2px_rgba(122,94,59,0.28)]'
                            : 'bg-[#13100D] text-[#EFE3C8] border border-[#5B4732] hover:border-[#C8A25A] shadow-[inset_0_0_0_2px_rgba(12,9,7,0.75)]'
                        }`}
                      >
                        {isFocused && (
                          <>
                            <span aria-hidden="true" className="absolute -top-1 -left-1 w-2 h-2 border-t border-l border-[#F4E4BC]" />
                            <span aria-hidden="true" className="absolute -top-1 -right-1 w-2 h-2 border-t border-r border-[#F4E4BC]" />
                            <span aria-hidden="true" className="absolute -bottom-1 -left-1 w-2 h-2 border-b border-l border-[#F4E4BC]" />
                            <span aria-hidden="true" className="absolute -bottom-1 -right-1 w-2 h-2 border-b border-r border-[#F4E4BC]" />
                          </>
                        )}
                        <span>{keyId === '-' ? '—' : keyId}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* 4. Bottom Action Row: Minimalist Silhouette Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <PixelButton variant="primary" size="md" sigil="diamond" onClick={handleConfirm} className="min-w-[144px]">
                CONFIRM
              </PixelButton>
              <PixelButton variant="secondary" size="md" soundRole="exit" onClick={handleDeleteChar} className="min-w-[136px]">
                DELETE
              </PixelButton>
              <PixelButton variant="danger" size="md" soundRole="exit" onClick={handleCancel} className="min-w-[136px]">
                CANCEL
              </PixelButton>
            </div>

            {/* Subtle status & gamepad prompt line below buttons */}
            <div className="text-center space-y-1">
              <div className="font-mono text-[10px] tracking-[0.18em] text-[#A69578]">
                [A] CONFIRM · [X] DELETE · [B] CANCEL
              </div>
              <div
                className={`text-[11px] font-mono ${
                  feedback.tone === 'error'
                    ? 'text-[#E07A68]'
                    : feedback.tone === 'valid'
                    ? 'text-[#DFCFA6]'
                    : 'text-[#A69578]'
                }`}
              >
                {feedback.text}
              </div>
            </div>
          </div>

          {/* Preserved Silent UI Fade Overlay (UITransitionController — ZERO Audio) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-30 bg-[#0A0807] transition-opacity duration-200 ${
              isFadingOut ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
      </PixelPanel>

      {/* Unity 6.5 Technical Flow, Meta Integrity & 3-Sound Audio Inspector */}
      <PixelPanel variant="royal" veins={showVeins} veinsOpacity={0.055} veinsOffset={[22, 14]} className="p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#3A2E22]">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'flow' as InspectorTab, label: 'Fluxo das 4 Scenes & Save Slots' },
              { id: 'integrity' as InspectorTab, label: 'Metas, GUIDs & Prefabs' },
              { id: 'audio' as InspectorTab, label: 'Sistema de Áudio (3 WAVs)' },
            ].map((item) => (
              <ArchitecturalTabButton
                key={item.id}
                active={tab === item.id}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </ArchitecturalTabButton>
            ))}
          </div>

          <div className="text-xs font-mono text-[#E6D3A3] tabular-nums">
            Sessão Ativa: {hasActiveSave && sessionPlayerName ? `${sessionPlayerName} (Slot 0${activeSlotId})` : 'Sem gravação carregada'}
          </div>
        </div>

        {tab === 'flow' && (
          <div className="pt-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {SCENE_BUILD_PROFILES.map((sc) => (
                <div key={sc.name} className="p-3.5 border-b border-[#5B4732]/50 space-y-1.5">
                  <div className="font-mono text-xs text-[#C8A25A]">Build Index {sc.index}</div>
                  <div className="font-royal text-sm text-[#EFE3C8]">{sc.name}</div>
                  <div className="text-xs text-[#A69578] leading-snug">{sc.role}</div>
                  <div className="text-[11px] font-mono text-[#D8C7A4]/85 pt-1">{sc.controllers}</div>
                </div>
              ))}
            </div>

            <PixelDivider />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#D8C7A4]">
                Testar navegação: confirmar nome grava no Save Slot 0{activeSlotId} e avança por The Veins para a Cutscene inicial.
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <PixelButton size="sm" variant="secondary" onClick={() => onOpenSceneTab('main_menu')}>
                  MAIN MENU
                </PixelButton>
                <PixelButton size="sm" variant="secondary" disabled={!hasActiveSave} onClick={onContinueExisting}>
                  CONTINUE
                </PixelButton>
                <PixelButton size="sm" variant="secondary" sigil="play" onClick={() => onOpenSceneTab('cutscene')}>
                  CUTSCENE
                </PixelButton>
                <PixelButton size="sm" variant="secondary" onClick={() => onOpenSceneTab('hud')}>
                  HUD
                </PixelButton>
              </div>
            </div>
          </div>
        )}

        {tab === 'integrity' && (
          <div className="pt-5 space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-[#0D0A08] p-3.5 border border-[#5B4732]/70">
                <div className="text-xs text-[#A69578]">Ficheiros .meta Únicos</div>
                <div className="font-mono text-lg font-bold text-[#E6D3A3] tabular-nums">308 GUIDs</div>
              </div>
              <div className="bg-[#0D0A08] p-3.5 border border-[#5B4732]/70">
                <div className="text-xs text-[#A69578]">Scenes &amp; Prefabs</div>
                <div className="font-mono text-lg font-bold text-[#EFE3C8] tabular-nums">4 Scenes · 16 Prefabs</div>
              </div>
              <div className="bg-[#0D0A08] p-3.5 border border-[#5B4732]/70">
                <div className="text-xs text-[#A69578]">GUIDs Duplicados</div>
                <div className="font-mono text-lg font-bold text-[#DFCFA6] tabular-nums">0 Duplicados</div>
              </div>
              <div className="bg-[#0D0A08] p-3.5 border border-[#5B4732]/70">
                <div className="text-xs text-[#A69578]">Entrada Híbrida</div>
                <div className="font-mono text-lg font-bold text-[#DFCFA6]">Gamepad + KB + Rato</div>
              </div>
            </div>
            <p className="text-xs text-[#A69578] leading-relaxed">
              Todos os scripts C# (71 ficheiros), sprites (117 PNGs), áudios (3 WAVs) e metas (306 dentro de <code className="font-mono">Assets/MOLIMO/UI/</code> + 2 metas de raiz) possuem GUIDs únicos e zero referências YAML quebradas.
            </p>
          </div>
        )}

        {tab === 'audio' && (
          <div className="pt-5 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#5B4732] text-[#E6D3A3] font-royal">
                  <th className="py-2 pr-4">Interação</th>
                  <th className="py-2 pr-4">UISoundId</th>
                  <th className="py-2">Asset Único Centralizado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#282119] text-[#D8C7A4]">
                {AUDIO_REUSE_MAP.map((row) => (
                  <tr key={row.event}>
                    <td className="py-2 pr-4 text-[#EFE3C8]">{row.event}</td>
                    <td className="py-2 pr-4 font-mono text-[#C8A25A]">{row.id}</td>
                    <td className="py-2 font-mono text-[#A69578]">{row.file}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PixelPanel>
    </div>
  );
};
