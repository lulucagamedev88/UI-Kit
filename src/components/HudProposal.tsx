import React, { useEffect, useRef, useState } from 'react';
import { ArchitecturalTabButton, PixelButton, PixelDivider, PixelPanel } from './PixelFrame';
import { PixelKimDemoPortrait } from './PixelSprites';
import { DesolateBackdrop } from './DesolateBackdrop';
import { VeinsOverlay } from './VeinsOverlay';

type HudStateKey = 'exploracao' | 'combate' | 'critico' | 'stamina_baixa';

type AspectPreview = '16:9' | '16:10' | '21:9';
type SpecTab = 'componentes' | 'paleta' | 'dimensoes' | 'unity';

interface HudPreset {
  label: string;
  hp: number;
  stamina: number;
  xp: number;
  level: number;
}

const HUD_PRESETS: Record<HudStateKey, HudPreset> = {
  exploracao: {
    label: 'Exploração',
    hp: 100,
    stamina: 100,
    xp: 42,
    level: 12,
  },
  combate: {
    label: 'Em Combate',
    hp: 78,
    stamina: 62,
    xp: 65,
    level: 12,
  },
  critico: {
    label: 'Vida Crítica',
    hp: 20,
    stamina: 48,
    xp: 65,
    level: 12,
  },
  stamina_baixa: {
    label: 'Stamina Baixa',
    hp: 82,
    stamina: 18,
    xp: 78,
    level: 12,
  },
};

const HUD_PALETTE_SWATCHES = [
  { name: 'Vermelho Rubi Escuro', hex: '#8C2D2D', role: 'Barra de Vida (Base)' },
  { name: 'Realce Rubi', hex: '#A83B3B', role: 'Estado Crítico / Realce Vida' },
  { name: 'Sombra Rubi / Rasto', hex: '#4A1212', role: 'Rasto de Dano Temporário' },
  { name: 'Champanhe Suave', hex: '#DFCFA6', role: 'Barra de Stamina' },
  { name: 'Ouro Antigo', hex: '#C8A25A', role: 'Barra de XP & Molduras' },
  { name: 'Ouro Champanhe', hex: '#E6D3A3', role: 'Realce XP & Nível' },
  { name: 'Branco Marfim', hex: '#EFE3C8', role: 'Números & Destaque Discreto' },
  { name: 'Obsidiana / Basalto', hex: '#0B0907', role: 'Fundo Translúcido Compacto' },
];

const HUD_DIMENSIONS = [
  { element: 'Conjunto HUD Completo (Top-Left)', nativePx: '236 × 58 px', scaledPx: '≈ 12% larg. × 5% alt. (1080p)', asset: 'Compacto · Não invasivo' },
  { element: 'Moldura Retrato do Jogador', nativePx: '48 × 48 px', scaledPx: 'Chanfro TL + BR (9px)', asset: 'hud_kim_portrait_frame.png' },
  { element: 'Retrato do Jogador', nativePx: '44 × 44 px', scaledPx: 'Substituível em runtime', asset: 'hud_kim_portrait_demo.png' },
  { element: 'Barra de Vida (Rubi + Rasto)', nativePx: '164 × 7 px', scaledPx: 'Contínua / blocos discretos', asset: 'hud_health_fill_ruby.png' },
  { element: 'Barra de Stamina', nativePx: '164 × 5 px', scaledPx: 'Recuperação suave', asset: 'bar_fill_olive.png' },
  { element: 'Barra de XP + Nível', nativePx: '164 × 4 px', scaledPx: 'Progresso contínuo dourado', asset: 'bar_fill_amber.png' },
];

const DIALOGUE_LINES = [
  'Esta luz... ainda persiste.',
  'As veias de ouro guiam os últimos passos entre as ruínas.',
  'Nenhuma sombra apagará a memória do reino.',
];

export const HudProposal: React.FC<{
  showGrid?: boolean;
  showVeins?: boolean;
  activePlayerName?: string;
}> = ({
  showGrid = false,
  showVeins = true,
  activePlayerName,
}) => {
  const hudPlayerLabel = (activePlayerName?.trim() || 'Kim').toUpperCase();
  const maxHp = 100;
  const maxStamina = 100;
  const maxXp = 100;

  const [presetKey, setPresetKey] = useState<HudStateKey>('combate');
  const [hp, setHp] = useState<number>(78);
  const [trailHp, setTrailHp] = useState<number>(78);
  const [stamina, setStamina] = useState<number>(62);
  const [xp, setXp] = useState<number>(65);
  const [level, setLevel] = useState<number>(12);
  const [criticalThreshold, setCriticalThreshold] = useState<number>(25);

  const [showNumbers, setShowNumbers] = useState<boolean>(true);
  const [autoRecoverStamina, setAutoRecoverStamina] = useState<boolean>(true);
  const [aspect, setAspect] = useState<AspectPreview>('16:9');
  const [showSafeMargins, setShowSafeMargins] = useState<boolean>(false);
  const [showDialogue, setShowDialogue] = useState<boolean>(false);
  const [dialogueIndex, setDialogueIndex] = useState<number>(0);
  const [specTab, setSpecTab] = useState<SpecTab>('componentes');
  const [actionFeedback, setActionFeedback] = useState<string>(
    'HUD minimalista ativo: apenas retrato, vida, stamina e XP em escala compacta.'
  );

  const trailTimerRef = useRef<number | null>(null);

  const isCriticalHp = (hp / maxHp) * 100 <= criticalThreshold;

  useEffect(() => {
    if (hp >= trailHp) {
      setTrailHp(hp);
      return;
    }
    if (trailTimerRef.current) window.clearTimeout(trailTimerRef.current);
    trailTimerRef.current = window.setTimeout(() => {
      setTrailHp(hp);
    }, 360);
    return () => {
      if (trailTimerRef.current) window.clearTimeout(trailTimerRef.current);
    };
  }, [hp, trailHp]);

  useEffect(() => {
    if (!autoRecoverStamina || stamina >= maxStamina) return;
    const interval = window.setInterval(() => {
      setStamina((prev) => Math.min(maxStamina, prev + 2));
    }, 650);
    return () => window.clearInterval(interval);
  }, [autoRecoverStamina, stamina]);

  const applyPreset = (key: HudStateKey) => {
    const p = HUD_PRESETS[key];
    setPresetKey(key);
    setHp(p.hp);
    setTrailHp(p.hp);
    setStamina(p.stamina);
    setXp(p.xp);
    setLevel(p.level);
    setActionFeedback(`Estado visual aplicado: ${p.label}.`);
  };

  const handleSimulateDamage = () => {
    setHp((prev) => Math.max(0, prev - 15));
    setActionFeedback('Dano recebido (-15 Vida).');
  };

  const handleHeal = () => {
    setHp((prev) => Math.min(maxHp, prev + 20));
    setActionFeedback('Vida recuperada (+20 Vida).');
  };

  const handleConsumeStamina = () => {
    setStamina((prev) => Math.max(0, prev - 25));
    setActionFeedback('Stamina consumida (-25).');
  };

  const handleRecoverStamina = () => {
    setStamina((prev) => Math.min(maxStamina, prev + 30));
    setActionFeedback('Stamina recuperada (+30).');
  };

  const handleGainXp = (amount: number) => {
    setXp((prev) => {
      const total = prev + amount;
      if (total >= maxXp) {
        const levelsGained = Math.floor(total / maxXp);
        setLevel((lvl) => lvl + levelsGained);
        setActionFeedback(`Subiu de nível! Agora Nível ${level + levelsGained}.`);
        return total % maxXp;
      }
      setActionFeedback(`+${amount} XP ganho (${total}/${maxXp}).`);
      return total;
    });
  };

  const handleLevelUp = () => {
    setLevel((lvl) => {
      const next = lvl + 1;
      setActionFeedback(`Nível aumentado para NV.${next}.`);
      return next;
    });
    setXp(0);
  };

  const aspectClass =
    aspect === '21:9'
      ? 'aspect-[21/9]'
      : aspect === '16:10'
      ? 'aspect-[16/10]'
      : 'aspect-[16/9]';

  const hpPct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const trailPct = Math.max(0, Math.min(100, (trailHp / maxHp) * 100));
  const staminaPct = Math.max(0, Math.min(100, (stamina / maxStamina) * 100));
  const xpPct = Math.max(0, Math.min(100, (xp / maxXp) * 100));

  return (
    <div className="space-y-6">
      {/* Header & Presets */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#7A5E3B]/25 pb-3">
        <div>
          <h3 className="font-royal text-xl tracking-[0.12em] text-[#EFE3C8]">01. HUD</h3>
          <p className="text-xs sm:text-sm text-[#A69578] mt-0.5">
            HUD compacta e discreta: apenas retrato do jogador, vida, stamina e XP sem obstruir o cenário.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <span className="text-[11px] font-royal tracking-wider text-[#A69578] mr-1">Estados:</span>
          {(Object.keys(HUD_PRESETS) as HudStateKey[]).map((key) => (
            <ArchitecturalTabButton
              key={key}
              active={presetKey === key}
              onClick={() => applyPreset(key)}
            >
              {HUD_PRESETS[key].label}
            </ArchitecturalTabButton>
          ))}
        </div>
      </div>

      {/* Main Game Viewport Preview (Compact Focused HUD) */}
      <PixelPanel variant="ancestral" tabTitle="HUD IN-GAME" className="overflow-hidden">
        <div className={`relative w-full ${aspectClass} min-h-[460px] bg-[#0B0907] overflow-hidden select-none`}>
          {/* Desolate Atmospheric Sanctuary Ruins Backdrop */}
          <DesolateBackdrop tone="hud" align="center" />

          {showGrid && <div className="absolute inset-0 pixel-grid-overlay pointer-events-none z-20" />}

          {/* Safe Area Margins Guide */}
          {showSafeMargins && (
            <div
              className="absolute inset-3 sm:inset-4 border border-dashed border-[#E6D3A3]/15 pointer-events-none z-20"
              aria-hidden="true"
            >
              <span className="absolute -top-0.5 right-2 bg-[#0B0907]/85 px-1.5 py-0.5 font-mono text-[9px] text-[#E6D3A3]/70">
                Margem Segura · {aspect === '16:9' ? '1920×1080 (16:9)' : aspect}
              </span>
            </div>
          )}

          {/* TOP-LEFT COMPACT HUD: ONLY Portrait + Vida + Stamina + XP */}
          <div
            className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 flex items-center gap-2.5 bg-[#0B0907]/72 backdrop-blur-[2px] px-2.5 py-2 molimo-silhouette-btn"
            style={{ width: '236px' }}
          >
            {/* Perimeter hairlines matching TL+BR chamfer */}
            <span aria-hidden="true" className="pointer-events-none absolute top-0 left-[9px] right-0 h-px bg-[#C8A25A]/50" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 right-[9px] h-px bg-[#C8A25A]/50" />
            <span aria-hidden="true" className="pointer-events-none absolute left-0 top-[9px] bottom-0 w-px bg-[#C8A25A]/50" />
            <span aria-hidden="true" className="pointer-events-none absolute right-0 top-0 bottom-[9px] w-px bg-[#C8A25A]/50" />
            <svg aria-hidden="true" width="10" height="10" viewBox="0 0 9 9" className="pointer-events-none absolute top-0 left-0">
              <line x1="0" y1="9" x2="9" y2="0" stroke="#E6D3A3" strokeWidth="1" opacity="0.7" />
            </svg>
            <svg aria-hidden="true" width="10" height="10" viewBox="0 0 9 9" className="pointer-events-none absolute bottom-0 right-0">
              <line x1="0" y1="9" x2="9" y2="0" stroke="#E6D3A3" strokeWidth="1" opacity="0.7" />
            </svg>

            {/* Portrait */}
            <div
              className={`relative w-11 h-11 shrink-0 bg-[#0E0B09] border overflow-hidden flex items-center justify-center transition-colors duration-200 ${
                isCriticalHp ? 'border-[#A83B3B]' : 'border-[#C8A25A]/65'
              }`}
            >
              <PixelKimDemoPortrait size={44} critical={isCriticalHp} />
            </div>

            {/* Bars Stack: Vida + Stamina + XP */}
            <div className="flex-1 min-w-0 space-y-1.5">
              {/* Vida (Health) */}
              <div className="space-y-0.5">
                <div className="flex items-center justify-between text-[9px] leading-none">
                  <span className="font-royal tracking-[0.14em] text-[#D8C7A4]">VIDA</span>
                  {showNumbers && (
                    <span className={`font-mono tabular-nums ${isCriticalHp ? 'text-[#E07A68]' : 'text-[#EFE3C8]'}`}>
                      {hp}/{maxHp}
                    </span>
                  )}
                </div>
                <div
                  className={`relative h-[7px] w-full bg-[#120E0B] border overflow-hidden ${
                    isCriticalHp ? 'border-[#A83B3B]/90' : 'border-[#7A5E3B]/60'
                  }`}
                  role="progressbar"
                  aria-label="Vida"
                  aria-valuenow={hp}
                  aria-valuemin={0}
                  aria-valuemax={maxHp}
                >
                  <div
                    className="absolute inset-y-0 left-0 bg-[#4A1212] transition-all duration-500 ease-out"
                    style={{ width: `${trailPct}%` }}
                  />
                  <div
                    className="absolute inset-y-0 left-0 transition-all duration-150"
                    style={{
                      width: `${hpPct}%`,
                      backgroundColor: isCriticalHp ? '#A83B3B' : '#8C2D2D',
                      boxShadow: `inset 0 1px 0 0 ${isCriticalHp ? '#E07A68' : '#B54848'}`,
                    }}
                  />
                </div>
              </div>

              {/* Stamina */}
              <div className="space-y-0.5">
                <div className="flex items-center justify-between text-[9px] leading-none">
                  <span className="font-royal tracking-[0.14em] text-[#A69578]">STAMINA</span>
                  {showNumbers && (
                    <span className="font-mono tabular-nums text-[#D8C7A4]">
                      {stamina}/{maxStamina}
                    </span>
                  )}
                </div>
                <div
                  className="relative h-[5px] w-full bg-[#120E0B] border border-[#7A5E3B]/50 overflow-hidden"
                  role="progressbar"
                  aria-label="Stamina"
                  aria-valuenow={stamina}
                  aria-valuemin={0}
                  aria-valuemax={maxStamina}
                >
                  <div
                    className="absolute inset-y-0 left-0 bg-[#DFCFA6] transition-all duration-150"
                    style={{
                      width: `${staminaPct}%`,
                      boxShadow: 'inset 0 1px 0 0 #F4EFE4',
                    }}
                  />
                </div>
              </div>

              {/* XP */}
              <div className="space-y-0.5">
                <div className="flex items-center justify-between text-[8px] leading-none">
                  <span className="font-royal tracking-[0.14em] text-[#C8A25A]">
                    XP · <span className="font-mono text-[#EFE3C8]">NV.{level}</span>
                  </span>
                  {showNumbers && (
                    <span className="font-mono tabular-nums text-[#C8A25A]">
                      {xp}/{maxXp}
                    </span>
                  )}
                </div>
                <div
                  className="relative h-[4px] w-full bg-[#120E0B] border border-[#7A5E3B]/45 overflow-hidden"
                  role="progressbar"
                  aria-label="XP"
                  aria-valuenow={xp}
                  aria-valuemin={0}
                  aria-valuemax={maxXp}
                >
                  <div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#A6813E] to-[#E6D3A3] transition-all duration-200"
                    style={{ width: `${xpPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Optional Dialogue Preview (HIDDEN by default — only shown if toggled in simulation controls) */}
          {showDialogue && (
            <button
              type="button"
              onClick={() => setDialogueIndex((i) => (i + 1) % DIALOGUE_LINES.length)}
              title="Avançar linha de diálogo"
              className="hidden md:block absolute bottom-5 left-1/2 -translate-x-1/2 z-10 w-[370px] text-left cursor-pointer group"
            >
              <PixelPanel variant="royal" tabTitle="DIÁLOGO" className="p-2.5 bg-[#0B0907]/90 group-hover:border-[#E6D3A3]/70">
                <div className="flex items-start gap-3">
                  <div className="w-13 h-13 border border-[#C8A25A]/65 bg-[#0D0B09] overflow-hidden shrink-0">
                    <PixelKimDemoPortrait size={52} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-royal text-xs tracking-wider text-[#C8A25A]">{hudPlayerLabel}:</div>
                    <p className="font-sans text-xs text-[#EFE3C8] mt-0.5 leading-snug">
                      {DIALOGUE_LINES[dialogueIndex]}
                    </p>
                    <div className="text-right text-[10px] text-[#E6D3A3] mt-1 leading-none">▼</div>
                  </div>
                </div>
              </PixelPanel>
            </button>
          )}
        </div>
      </PixelPanel>

      {/* Interactive Simulation Controls Panel */}
      <PixelPanel variant="royal" veins={showVeins} veinsOpacity={0.04} veinsOffset={[60, 20]} className="p-5 bg-[#0B0907]/90">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#7A5E3B]/25">
          <div>
            <h4 className="font-royal text-sm tracking-[0.14em] text-[#E6D3A3]">CONTROLOS DE SIMULAÇÃO DO HUD</h4>
            <p className="text-xs text-[#A69578] mt-0.5">{actionFeedback}</p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <ArchitecturalTabButton
              active={showDialogue}
              soundRole="none"
              onClick={() => setShowDialogue((d) => !d)}
            >
              {showDialogue ? 'Diálogo: Visível' : 'Diálogo: Oculto'}
            </ArchitecturalTabButton>
            {(['16:9', '16:10', '21:9'] as AspectPreview[]).map((ratio) => (
              <ArchitecturalTabButton
                key={ratio}
                active={aspect === ratio}
                soundRole="none"
                onClick={() => setAspect(ratio)}
              >
                {ratio === '16:9' ? '1920×1080 (16:9)' : ratio}
              </ArchitecturalTabButton>
            ))}
            <ArchitecturalTabButton
              active={showSafeMargins}
              soundRole="none"
              onClick={() => setShowSafeMargins((s) => !s)}
            >
              {showSafeMargins ? 'Margens: Visíveis' : 'Margens: Ocultas'}
            </ArchitecturalTabButton>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4">
          {/* Vida & Stamina controls */}
          <div className="lg:col-span-6 space-y-2.5">
            <div className="font-royal text-xs tracking-wider text-[#D8C7A4]">Vida &amp; Stamina</div>
            <div className="flex flex-wrap gap-2">
              <PixelButton size="sm" variant="danger" onClick={handleSimulateDamage}>
                Simular Dano (-15)
              </PixelButton>
              <PixelButton size="sm" variant="secondary" onClick={handleHeal}>
                Recuperar Vida (+20)
              </PixelButton>
              <PixelButton size="sm" variant="secondary" onClick={handleConsumeStamina}>
                Consumir Stamina (-25)
              </PixelButton>
              <PixelButton size="sm" variant="secondary" onClick={handleRecoverStamina}>
                Recuperar Stamina (+30)
              </PixelButton>
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#A69578]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoRecoverStamina}
                  onChange={(e) => setAutoRecoverStamina(e.target.checked)}
                  className="accent-[#C8A25A]"
                />
                <span>Recuperação progressiva da Stamina</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showNumbers}
                  onChange={(e) => setShowNumbers(e.target.checked)}
                  className="accent-[#C8A25A]"
                />
                <span>Indicadores numéricos</span>
              </label>
            </div>
          </div>

          {/* XP Controls */}
          <div className="lg:col-span-6 space-y-2.5 lg:border-l lg:border-[#5B4732]/60 lg:pl-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-royal text-xs tracking-wider text-[#E6D3A3]">
                Experiência (XP) &amp; Nível
              </span>
              <span className="font-mono text-xs text-[#D8C7A4] tabular-nums">
                NV.{level} · {xp}/{maxXp} XP · Limiar Crítico: {criticalThreshold}%
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <PixelButton size="sm" variant="primary" onClick={() => handleGainXp(25)}>
                Ganhar XP (+25)
              </PixelButton>
              <PixelButton size="sm" variant="secondary" onClick={handleLevelUp}>
                Subir Nível
              </PixelButton>
              <PixelButton
                size="sm"
                variant="secondary"
                onClick={() => {
                  setXp(0);
                  setActionFeedback('XP zerado para 0/' + maxXp + '.');
                }}
              >
                Zerar XP
              </PixelButton>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#A69578]">
              <span>Limiar crítico Vida:</span>
              {[20, 25, 35].map((pct) => (
                <ArchitecturalTabButton
                  key={pct}
                  active={criticalThreshold === pct}
                  soundRole="none"
                  onClick={() => setCriticalThreshold(pct)}
                >
                  {pct}%
                </ArchitecturalTabButton>
              ))}
            </div>
          </div>
        </div>
      </PixelPanel>

      {/* Deliverables & Technical Breakdown Tabs */}
      <PixelPanel variant="ancestral" veins={showVeins} veinsOpacity={0.05} veinsOffset={[18, 42]} className="p-5 md:p-6 bg-[#0E0B09]/92">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
          <div>
            <h4 className="font-royal text-lg tracking-wide text-[#EFE3C8]">Entregáveis Técnicos do Módulo HUD</h4>
            <p className="text-xs text-[#A69578]">
              Componentes isolados (Retrato, Vida, Stamina e XP), paleta cromática e dimensões compactas para 1920×1080.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'componentes', label: 'Componentes Separados' },
                { id: 'paleta', label: 'Paleta do HUD' },
                { id: 'dimensoes', label: 'Dimensões (px)' },
                { id: 'unity', label: 'Assets & Unity 6.5' },
              ] as { id: SpecTab; label: string }[]
            ).map((t) => (
              <ArchitecturalTabButton
                key={t.id}
                active={specTab === t.id}
                soundRole="none"
                onClick={() => setSpecTab(t.id)}
              >
                {t.label}
              </ArchitecturalTabButton>
            ))}
          </div>
        </div>

        <PixelDivider className="mb-5" />

        {specTab === 'componentes' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#14110E] p-4 border border-[#3E3429] space-y-3">
              <div className="font-royal text-xs text-[#E8CD8A] tracking-wider">1. Retrato Compacto</div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[#110F0D] border border-[#C99E4C] flex items-center justify-center shrink-0">
                  <PixelKimDemoPortrait size={44} />
                </div>
                <div className="text-[11px] text-[#D6CCB8] space-y-0.5">
                  <div className="font-mono text-[#F4EFE4]">48×48 px</div>
                  <p className="text-[#A89B82]">Substituível pelo retrato oficial.</p>
                </div>
              </div>
            </div>

            <div className="bg-[#14110E] p-4 border border-[#3E3429] space-y-3">
              <div className="font-royal text-xs text-[#E8CD8A] tracking-wider">2. Barra de Vida (Rubi)</div>
              <div className="relative h-2 bg-[#120E0B] border border-[#7A5E3B]/60 overflow-hidden">
                <div className="absolute inset-y-0 left-0 w-[90%] bg-[#4A1212]" />
                <div className="absolute inset-y-0 left-0 w-[78%] bg-[#8C2D2D]" />
              </div>
              <div className="text-[11px] text-[#A89B82] font-mono">hud_health_fill_ruby.png · 7px alt.</div>
            </div>

            <div className="bg-[#14110E] p-4 border border-[#3E3429] space-y-3">
              <div className="font-royal text-xs text-[#E8CD8A] tracking-wider">3. Barra de Stamina</div>
              <div className="relative h-[6px] bg-[#120E0B] border border-[#7A5E3B]/50 overflow-hidden">
                <div className="absolute inset-y-0 left-0 w-[62%] bg-[#DFCFA6]" />
              </div>
              <div className="text-[11px] text-[#A89B82] font-mono">bar_fill_olive.png · 5px alt.</div>
            </div>

            <div className="bg-[#14110E] p-4 border border-[#3E3429] space-y-3">
              <div className="font-royal text-xs text-[#E8CD8A] tracking-wider">4. Barra de XP &amp; Nível</div>
              <div className="relative h-[5px] bg-[#120E0B] border border-[#7A5E3B]/45 overflow-hidden">
                <div className="absolute inset-y-0 left-0 w-[65%] bg-gradient-to-r from-[#A6813E] to-[#E6D3A3]" />
              </div>
              <div className="text-[11px] text-[#A89B82] font-mono">bar_fill_amber.png · 4px alt.</div>
            </div>
          </div>
        )}

        {specTab === 'paleta' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {HUD_PALETTE_SWATCHES.map((swatch) => (
              <div key={swatch.name} className="bg-[#14110E] p-3 border border-[#3E3429] space-y-2">
                <div
                  className="h-9 w-full border border-[#EFE3C8]/15"
                  style={{ backgroundColor: swatch.hex }}
                />
                <div className="font-royal text-xs text-[#F4EFE4]">{swatch.name}</div>
                <div className="font-mono text-[11px] text-[#E8CD8A]">{swatch.hex}</div>
                <div className="text-[11px] text-[#A89B82]">{swatch.role}</div>
              </div>
            ))}
          </div>
        )}

        {specTab === 'dimensoes' && (
          <div className="bg-[#14110E] p-4 border border-[#3E3429] overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#26211B] text-[#E8CD8A] font-royal">
                  <th className="py-2 pr-4">Elemento do HUD</th>
                  <th className="py-2 pr-4">Tamanho Compacto</th>
                  <th className="py-2 pr-4">Comportamento</th>
                  <th className="py-2">Asset PNG</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26211B] text-[#D6CCB8]">
                {HUD_DIMENSIONS.map((row) => (
                  <tr key={row.element}>
                    <td className="py-2 pr-4 text-[#F4EFE4]">{row.element}</td>
                    <td className="py-2 pr-4 font-mono tabular-nums">{row.nativePx}</td>
                    <td className="py-2 pr-4 text-[#E8CD8A]">{row.scaledPx}</td>
                    <td className="py-2 font-mono text-[#A89B82]">{row.asset}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {specTab === 'unity' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs text-[#D6CCB8]">
            <div className="lg:col-span-7 bg-[#14110E] p-4 border border-[#3E3429] space-y-2.5">
              <div className="font-royal text-sm text-[#E8CD8A]">Organização de Assets &amp; Scripts (Unity 6.5)</div>
              <pre className="font-mono text-[11px] text-[#F4EFE4] bg-[#110F0D] p-3 overflow-x-auto leading-relaxed">
{`Assets/MOLIMO/UI/
├── Art/
│   ├── Portraits/hud_kim_portrait_demo.png
│   ├── Borders/hud_kim_portrait_frame.png
│   └── Textures/
│       ├── hud_health_fill_ruby.png
│       ├── hud_health_damage_trail.png
│       ├── bar_fill_olive.png
│       └── bar_fill_amber.png
└── Scripts/HUD/
    ├── MolimoHudController.cs
    └── MolimoSegmentedBar.cs`}
              </pre>
            </div>

            <div className="lg:col-span-5 bg-[#14110E] p-4 border border-[#3E3429] space-y-2.5 leading-relaxed">
              <div className="font-royal text-sm text-[#E8CD8A]">Notas de Integração</div>
              <ul className="list-disc pl-4 space-y-1.5">
                <li>
                  <strong>Escala Compacta:</strong> manter o cluster superior esquerdo em torno de <code className="font-mono text-[#F4EFE4]">236×58 px</code> para máxima visibilidade do cenário.
                </li>
                <li>
                  <strong>Retrato Oficial:</strong> chame <code className="font-mono text-[#F4EFE4]">hudController.SetPortraitSprite(sprite)</code> para substituir a silhueta demo.
                </li>
                <li>
                  <strong>Diálogo Sob Demanda:</strong> o painel de diálogo permanece oculto durante gameplay e só abre durante falas ativas.
                </li>
              </ul>
            </div>
          </div>
        )}
      </PixelPanel>
    </div>
  );
};
