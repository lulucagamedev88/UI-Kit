import React, { useState } from 'react';
import { MOLIMO_PALETTE } from '../data/molimoData';
import {
  ArchitecturalTabButton,
  MenuListButton,
  PixelButton,
  PixelDivider,
  PixelPanel,
  PixelProgressBar,
  PixelSlot,
} from './PixelFrame';
import { PixelCornerOrnament, PixelCrestEmblem, PixelItemSprite, PixelKimDemoPortrait } from './PixelSprites';
import { VeinsOverlay } from './VeinsOverlay';

export const PaletteAndComponents: React.FC<{ showGrid?: boolean; showVeins?: boolean }> = ({
  showGrid = false,
  showVeins = true,
}) => {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [tooltipVisible, setTooltipVisible] = useState(true);
  const [dialogueStep, setDialogueStep] = useState(0);

  const DIALOGUE_LINES = [
    { speaker: 'Kim', line: 'Esta luz... ainda persiste.', options: ['Seguir o rasto', 'Examinar o altar'] },
    { speaker: 'Kim', line: 'As veias antigas acordaram sob a pedra esquecida.', options: ['Avançar'] },
  ];

  const copyHex = (hex: string) => {
    navigator.clipboard?.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1600);
  };

  const groups: Array<'60% Fundos & Pedra' | '30% Marfim, Bronze & Terra' | '10% Ouro Real & Acentos Naturais'> = [
    '60% Fundos & Pedra',
    '30% Marfim, Bronze & Terra',
    '10% Ouro Real & Acentos Naturais',
  ];

  const currentDialogue = DIALOGUE_LINES[dialogueStep % DIALOGUE_LINES.length];

  return (
    <div className="space-y-12">
      {/* 5. Consolidated Color Palette */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-royal text-xl tracking-wide text-[#EFE3C8]">
              05. Paleta Cromática — Desolate Futuristic Fantasy
            </h3>
            <p className="text-sm text-[#A69578]">
              Disciplina 60-30-10: obsidiana e carvão para silêncio visual; ouro champanhe, ouro antigo, marfim e bronze envelhecido sem saturação artificial.
            </p>
          </div>
          {copiedHex && (
            <span className="font-mono text-xs text-[#E6D3A3] px-3 py-1 border-b border-[#C8A25A]">
              Copiado: {copiedHex}
            </span>
          )}
        </div>

        <div className="space-y-6">
          {groups.map((groupName) => {
            const swatches = MOLIMO_PALETTE.filter((s) => s.group === groupName);
            return (
              <div key={groupName} className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#5B4732]/45 pb-2">
                  <h4 className="font-royal text-sm tracking-[0.14em] uppercase text-[#E6D3A3]">{groupName}</h4>
                  <span className="font-mono text-xs text-[#A69578] tabular-nums">{swatches.length} tons</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                  {swatches.map((swatch) => (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => copyHex(swatch.hex)}
                      className="text-left bg-[#120F0C]/80 p-3 border-b border-[#7A5E3B]/50 hover:bg-[#1A1510] hover:border-[#E6D3A3] transition-colors cursor-pointer group"
                    >
                      <div
                        className="w-full h-12 mb-3 border border-[#000000]/45"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-royal text-sm text-[#EFE3C8] group-hover:text-[#E6D3A3]">
                          {swatch.name}
                        </span>
                        <span className="font-mono text-xs text-[#D8C7A4] tabular-nums">{swatch.hex}</span>
                      </div>
                      <p className="text-xs text-[#A69578] mt-1 leading-snug">{swatch.role}</p>
                      <p className="text-[11px] text-[#7A6A54] mt-1">{swatch.contrastNote}</p>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Minimalist Borders, Silhouette Buttons, Dialogue & Restored Artfact Veins */}
      <section className="space-y-6 relative">
        {showGrid && <div className="absolute inset-0 pixel-grid-overlay pointer-events-none z-20" />}

        <div>
          <h3 className="font-royal text-xl tracking-wide text-[#EFE3C8]">
            06. Bordas Finas, Botões em Silhueta, Diálogo &amp; Veias Originais
          </h3>
          <p className="text-sm text-[#A69578]">
            Contornos delicados com interrupções assimétricas, botões minimalistas sem molduras pesadas e padrão Artfact preservado nos fundos.
          </p>
        </div>

        {/* 6A. Panel Framing Tiers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <PixelPanel
            variant="simple"
            tabTitle="NÍVEL 1 · DISCRETO"
            veins={showVeins}
            veinsOpacity={0.07}
            veinsOffset={[12, 18]}
            className="p-5 space-y-2"
          >
            <div className="font-royal text-base text-[#EFE3C8]">Contorno Aberto</div>
            <p className="text-xs text-[#A69578] leading-relaxed">
              Linhas interrompidas em bronze suave e fundo translúcido para resumos rápidos e confirmações leves.
            </p>
          </PixelPanel>

          <PixelPanel
            variant="royal"
            tabTitle="NÍVEL 2 · REAL"
            veins={showVeins}
            veinsOpacity={0.08}
            veinsOffset={[95, 40]}
            className="p-5 space-y-2"
          >
            <div className="font-royal text-base text-[#E6D3A3]">Moldura Minimalista</div>
            <p className="text-xs text-[#D8C7A4] leading-relaxed">
              Filete de 1px com chanfros a 45° e aba trapezoidal, priorizando espaço vazio e legibilidade.
            </p>
          </PixelPanel>

          <PixelPanel
            variant="ancestral"
            tabTitle="NÍVEL 3 · ANCESTRAL"
            veins={showVeins}
            veinsOpacity={0.09}
            veinsOffset={[170, 80]}
            className="p-5 space-y-2"
          >
            <div className="font-royal text-base text-[#EFE3C8]">Superfície Principal</div>
            <p className="text-xs text-[#D8C7A4] leading-relaxed">
              Patina obsidiana discreta com pequenos filetes angulares para os módulos centrais do jogo.
            </p>
          </PixelPanel>
        </div>

        {/* 6B. Silhouette Buttons & Dialogue Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <PixelPanel
            variant="royal"
            tabTitle="SILHUETAS & ESTADOS"
            veins={showVeins}
            veinsOpacity={0.07}
            veinsOffset={[30, 50]}
            className="lg:col-span-6 p-5 sm:p-6 space-y-5"
          >
            <div className="space-y-4">
              <div className="font-royal text-xs tracking-[0.14em] uppercase text-[#E6D3A3]">
                Botões — Silhuetas Geométricas &amp; Estados
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <PixelButton variant="primary" sigil="diamond">
                  Confirmar
                </PixelButton>
                <PixelButton variant="secondary" forceState="normal">
                  Normal
                </PixelButton>
                <PixelButton variant="secondary" forceState="hover" sigil="chevron">
                  Hover / Foco
                </PixelButton>
                <PixelButton variant="secondary" forceState="pressed">
                  Pressed
                </PixelButton>
                <PixelButton disabled>Disabled</PixelButton>
                <PixelButton variant="danger">Cancelar</PixelButton>
              </div>

              <div className="pt-2 space-y-2 border-t border-[#5B4732]/40">
                <div className="font-royal text-[11px] tracking-[0.14em] uppercase text-[#A69578]">
                  Lista de Menu (Sem Moldura Pesada)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <MenuListButton label="Novo Jogo" forceState="hover" />
                  <MenuListButton label="Configurações" forceState="normal" />
                  <MenuListButton label="Bloqueado" forceState="disabled" />
                </div>
              </div>
            </div>

            <PixelDivider />

            <div className="space-y-3">
              <PixelProgressBar label="VITALIDADE" current={160} max={200} tone="ruby" statusText="ESTÁVEL" />
              <PixelProgressBar label="STAMINA" current={75} max={100} tone="champagne" statusText="PRONTA" />
              <PixelProgressBar label="FOCO SOLAR" current={60} max={100} tone="gold" statusText="HARMONIA" />
            </div>
          </PixelPanel>

          {/* Cinematic Dialogue & Artfact Veins Tile Inspection */}
          <PixelPanel
            variant="royal"
            tabTitle="DIÁLOGO & ARTFact VEINS"
            veins={showVeins}
            veinsOpacity={0.07}
            veinsOffset={[140, 20]}
            className="lg:col-span-6 p-5 sm:p-6 space-y-5"
          >
            {/* Cinematic Dialogue Box */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="font-royal text-xs tracking-[0.14em] uppercase text-[#E6D3A3]">
                  Apresentação de Diálogo Cinematográfico
                </span>
                <ArchitecturalTabButton
                  onClick={() => setDialogueStep((s) => (s + 1) % DIALOGUE_LINES.length)}
                >
                  Alternar Fala
                </ArchitecturalTabButton>
              </div>

              <div className="bg-[#0B0907]/90 border-t border-b border-[#C8A25A]/55 p-4 flex items-start gap-4">
                <div className="w-14 h-14 bg-[#120E0B] border border-[#7A5E3B]/70 shrink-0 flex items-center justify-center">
                  <PixelKimDemoPortrait size={44} />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-royal text-xs tracking-[0.16em] text-[#C8A25A] uppercase">
                      {currentDialogue.speaker}
                    </span>
                    <span className="font-mono text-[10px] text-[#7A6A54]">▼ Continuar</span>
                  </div>
                  <p className="text-sm text-[#EFE3C8] leading-relaxed">{currentDialogue.line}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {currentDialogue.options.map((opt) => (
                      <PixelButton
                        key={opt}
                        size="sm"
                        variant="ghost"
                        sigil="chevron"
                        onClick={() => setDialogueStep((s) => (s + 1) % DIALOGUE_LINES.length)}
                      >
                        {opt}
                      </PixelButton>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <PixelDivider />

            {/* Tooltip & Slot Tiers */}
            <div className="flex items-center justify-between gap-4">
              <h4 className="font-royal text-xs tracking-[0.14em] uppercase text-[#E6D3A3]">
                Slots &amp; Tooltip Minimalista
              </h4>
              <ArchitecturalTabButton
                active={tooltipVisible}
                onClick={() => setTooltipVisible((v) => !v)}
              >
                {tooltipVisible ? 'Ocultar Tooltip' : 'Mostrar Tooltip'}
              </ArchitecturalTabButton>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <PixelSlot rarity="Comum" sizeClass="w-12 h-12">
                <PixelItemSprite sprite="shield_bronze" size={28} />
              </PixelSlot>
              <PixelSlot rarity="Nobre" sizeClass="w-12 h-12">
                <PixelItemSprite sprite="crown_filigree" size={28} />
              </PixelSlot>
              <PixelSlot rarity="Sagrado" selected sizeClass="w-12 h-12">
                <PixelItemSprite sprite="sword_aurora" size={28} />
              </PixelSlot>

              {tooltipVisible && (
                <div className="flex-1 min-w-[180px] bg-[#0B0907]/90 px-3 py-2 border-l border-[#C8A25A]/75">
                  <div className="font-royal text-xs text-[#EFE3C8]">Lâmina da Aurora · +48 Corte</div>
                  <p className="text-[11px] text-[#A69578] mt-0.5 leading-snug">
                    Conduz luz ancestral sem emissões saturadas.
                  </p>
                </div>
              )}
            </div>

            {/* Restored Original Artfact Veins Tile Inspector */}
            <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#5B4732]/40">
              <div className="relative w-28 h-14 bg-[#0B0907] border border-[#7A5E3B]/60 overflow-hidden shrink-0">
                <VeinsOverlay opacity={0.42} tileWidth={140} tileHeight={80} />
              </div>
              <div className="text-xs text-[#A69578] leading-snug flex-1 min-w-[180px]">
                <div className="text-[#E6D3A3] font-royal">The Veins — Recurso Original Preservado</div>
                <span>Textura geométrica original (linhas, quadrados e retângulos) reutilizada sem redesenho.</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <PixelCornerOrnament corner="tl" size={16} />
                <PixelCrestEmblem size={26} />
              </div>
            </div>
          </PixelPanel>
        </div>
      </section>
    </div>
  );
};
