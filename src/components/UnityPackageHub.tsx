import React, { useState } from 'react';
import { ArchitecturalTabButton, PixelDivider, PixelPanel } from './PixelFrame';
import { PixelAurumCoin, PixelCrestEmblem } from './PixelSprites';

type HubTab = 'assets' | 'scripts' | 'setup';

const EXPORTED_ASSETS = [
  { name: 'Art/Buttons/btn_scifi_normal / hover / selected / primary / pressed / danger / disabled.png', category: 'Botões Sci-Fi v2', dims: 'RGBA Crisp', border: 'TL + BR 9px', usage: 'Recorte retangular assimétrico oficial idêntico a "Validar Pacote"' },
  { name: 'Art/Buttons/btn_scifi_sweep.png & btn_scifi_scanline.png', category: 'Efeitos Sci-Fi', dims: 'Gradient / Repeat', border: 'Simple / Repeat', usage: 'Varrimento diagonal (420ms) e scanline sutil ao selecionar/passar o rato' },
  { name: 'Art/HUD/hud_compact_frame / hud_portrait_frame / hud_portrait_critical / hud_portrait_demo.png', category: 'HUD Compacto v2', dims: '236×58 / 44×44', border: '9-slice / Simple', usage: 'Bloco único no canto superior esquerdo (Retrato + Vida + Stamina + XP)' },
  { name: 'Art/HUD/hud_bar_bg / hp_fill / hp_critical / hp_trail / stamina_fill / xp_fill.png', category: 'Barras HUD v2', dims: 'RGBA Crisp', border: 'Filled Horiz.', usage: 'Vida rubi + rasto de dano (#4A1212), Stamina e XP dourado' },
  { name: 'Animations/HUD_HealthBar_Drain.anim & HUD_HealthBar_CriticalPulse.anim', category: 'Animações HUD', dims: '150 / 360 / 500ms', border: 'Unity .anim', usage: 'Queda frontal 150ms, retenção 360ms e esgotamento suave do rasto em 500ms' },
  { name: 'Animations/HUD_StaminaBar_Recover.anim & HUD_XPBar_LevelUp.anim', category: 'Animações HUD', dims: 'Unity .anim', border: 'Unity .anim', usage: 'Recuperação progressiva de stamina e flash dourado de subida de nível' },
  { name: 'Animations/UI_Button_SciFi_Select / Deselect / Press.anim & Animator', category: 'Animações Botão', dims: 'Controller', border: 'Unity .anim', usage: 'Sweep, lock rail esquerdo, deslocamento +6px e retração limpa' },
  { name: 'Animations/UI_Dialogue_FadeToggle.anim & UI_Caret_Blink / Panel_Reveal / Veins_Transition', category: 'Animações UI', dims: 'Unity .anim', border: 'Unity .anim', usage: 'Diálogo oculto por padrão com toggle suave sob demanda' },
  { name: 'Backgrounds/desolate_solar_ruins_bg.png & hud_ruins_backdrop.png', category: 'Atmosfera', dims: '960×540', border: 'Simple (100 PPU)', usage: 'Silhuetas de ruínas douradas & pó atmosférico atrás da UI' },
  { name: 'vkb_key_normal/focus, vkb_ent_*, vkb_action_pill & vkb_input_frame.png', category: 'Registo', dims: '20×20 / 48×16', border: '3.. / 6,4,6,4', usage: 'Teclado virtual ENTER NAME e campo chanfrado da guardiã' },
  { name: 'panel_simple / royal / ancestral / chamber / inspector.png', category: 'Painéis', dims: '24×24..40×40', border: '6..10', usage: 'Image (Sliced) · Hairlines 1px em Ouro Antigo + Obsidiana' },
  { name: 'veins_kingdom_tile.png & map_*', category: 'Veins & Mapa', dims: '480×274 / 40×40', border: 'Repeat / 10..', usage: 'Padrão geométrico The Veins e artefacto cartográfico' },
  { name: 'Audio/UI_Select.wav · UI_Enter.wav · UI_Exit.wav', category: 'Áudio (3 WAVs)', dims: '48kHz 24-bit', border: 'N/A', usage: 'Únicos 3 sons do UI Kit (ZERO som em transições The Veins)' },
];

const SCRIPT_MODULES = [
  { folder: 'Scripts/HUD (4 · Novo Upgrade v2)', files: 'MolimoHealthDrainBar.cs (150ms queda + 360ms espera + 500ms rasto #4A1212) · MolimoStaminaBar.cs · MolimoXPBar.cs · MolimoHudController.cs (compacto, diálogo oculto)' },
  { folder: 'Scripts/Utilities (5 · Botões Sci-Fi & Marca)', files: 'MolimoSciFiButtonAnimator.cs (sweep, scanlines, lock rail, nudge) · MolimoWatermark.cs ("Luluca GameDev 2027") · MolimoConfirmationModal.cs · MolimoTooltipController.cs · VeinsPatternController.cs' },
  { folder: 'Scripts/Editor (3 · Builder & Validador v2)', files: 'MolimoUIKitBuilder.cs (Import Moderno + Prefabs) · MolimoUIKitValidator.cs (GUIDs únicos & 0 legado) · MolimoAudioSetupWindow.cs' },
  { folder: 'Scripts/Core (9)', files: 'MolimoEnums.cs · MolimoPalette.cs · MolimoItemSO.cs · MolimoDemoDatabaseSO.cs · MolimoUIConfigSO.cs · MolimoUIManager.cs · UIResolutionManager.cs · UISafeAreaController.cs · UIAnimationController.cs' },
  { folder: 'Scripts/Navigation (15)', files: 'GameSessionManager.cs · UINavigator.cs · SaveSlotData.cs · SaveSystemManager.cs · SaveSlotSelectionController.cs · SaveSlotController.cs · MolimoMainMenuController.cs · SettingsManager.cs · SettingsNavigationController.cs · MolimoSettingsPanel.cs · AudioSettingsController.cs · DisplaySettingsController.cs · MolimoCreditsPanel.cs · MolimoQuitConfirmModal.cs · MolimoPauseMenuController.cs' },
  { folder: 'Scripts/Input (8 · Híbrido)', files: 'MolimoInputSettings.cs · MolimoInputStateManager.cs · MolimoGamepadHandler.cs · MolimoInputManager.cs · MolimoUIInputController.cs · MolimoPlayerInputController.cs · MolimoVirtualKeyboardInput.cs · MolimoInputPromptBinder.cs' },
  { folder: 'Scripts/Registration (3) & Cutscene (2)', files: 'PlayerRegistrationController.cs · PlayerNameEntryController.cs · VirtualKeyboardController.cs · MolimoCutsceneDataSO.cs · MolimoCutsceneController.cs' },
  { folder: 'Scripts/Audio (5) & Transitions (4)', files: 'UIAudioEnums.cs · UIAudioLibrary.cs · UIAudioSettings.cs · UIAudioManager.cs · UIAudioButtonBinder.cs · UITransitionController.cs · LevelTransitionController.cs · MolimoTransitionCanvasController.cs · MolimoTransitionEnums.cs' },
  { folder: 'Scripts/Inventory, Equipment, Shop & Map (12)', files: 'MolimoInventoryController.cs · MolimoInventorySlotView.cs · MolimoItemInspectorView.cs · IKimStatsProvider.cs · MolimoEquipmentController.cs · MolimoEquipmentSlotView.cs · MolimoShopController.cs · MolimoShopRowView.cs · MolimoWorldMapController.cs · MolimoWorldMapInfoPanel.cs · MolimoWorldMapLegendView.cs · MolimoWorldMapModels.cs' },
];

const PACKAGE_FILENAME = 'UI_Kit_Molimo_LulucaGamedev.zip';
const PACKAGE_URL = `/${PACKAGE_FILENAME}`;

export const UnityPackageHub: React.FC<{ showVeins?: boolean }> = ({ showVeins = true }) => {
  const [tab, setTab] = useState<HubTab>('assets');
  const [downloading, setDownloading] = useState<boolean>(false);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);

  const handleZipDownload = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (downloading) return;

    setDownloading(true);
    setDownloadFeedback(null);

    try {
      const response = await fetch(PACKAGE_URL, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = PACKAGE_FILENAME;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 15000);
      setDownloadFeedback(`Transferência iniciada: ${PACKAGE_FILENAME} (${(blob.size / (1024 * 1024)).toFixed(2)} MB)`);
    } catch {
      const fallbackLink = document.createElement('a');
      fallbackLink.href = PACKAGE_URL;
      fallbackLink.download = PACKAGE_FILENAME;
      document.body.appendChild(fallbackLink);
      fallbackLink.click();
      document.body.removeChild(fallbackLink);
      setDownloadFeedback(`A tentar transferência direta de ${PACKAGE_FILENAME}...`);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-royal text-xl tracking-wide text-[#EFE3C8]">Pacote Único · UI_Kit_Molimo_LulucaGamedev (Unity 6.5)</h3>
          <p className="text-sm text-[#A69578]">
            Exclusivamente a nova versão atualizada: HUD compacto, animação de esgotamento da vida, botões Sci-Fi chanfrados (TL+BR 9px) e marca "Luluca GameDev 2027". Sem ficheiros antigos.
          </p>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <a
            href={PACKAGE_URL}
            download={PACKAGE_FILENAME}
            onClick={handleZipDownload}
            className="group font-royal relative overflow-hidden inline-flex items-center justify-center px-5 py-2.5 text-xs tracking-[0.14em] uppercase min-h-[38px] bg-[#DFCFA6] hover:bg-[#F2E5C4] text-[#120F0C] font-semibold molimo-silhouette-btn transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 molimo-scifi-scan opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 molimo-scifi-sweep" />
            <span aria-hidden="true" className="pointer-events-none absolute top-0 left-[9px] right-0 h-px bg-[#EFE3C8]/85 group-hover:bg-white transition-colors duration-200" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 right-[9px] h-px bg-[#EFE3C8]/85 group-hover:bg-white transition-colors duration-200" />
            <span aria-hidden="true" className="pointer-events-none absolute left-0 top-[9px] bottom-0 w-px bg-[#EFE3C8]/85 group-hover:bg-white transition-colors duration-200" />
            <span aria-hidden="true" className="pointer-events-none absolute right-0 top-0 bottom-[9px] w-px bg-[#EFE3C8]/85 group-hover:bg-white transition-colors duration-200" />
            <svg aria-hidden="true" width="10" height="10" viewBox="0 0 9 9" className="pointer-events-none absolute top-0 left-0">
              <line x1="0" y1="9" x2="9" y2="0" stroke="#FFF5DC" strokeWidth="1" />
            </svg>
            <svg aria-hidden="true" width="10" height="10" viewBox="0 0 9 9" className="pointer-events-none absolute bottom-0 right-0">
              <line x1="0" y1="9" x2="9" y2="0" stroke="#FFF5DC" strokeWidth="1" />
            </svg>
            <span className="relative z-10">
              {downloading ? 'A preparar ZIP...' : 'Baixar UI_Kit_Molimo_LulucaGamedev.zip'}
            </span>
          </a>
          {downloadFeedback && (
            <span className="text-[11px] font-mono text-[#E6D3A3]">{downloadFeedback}</span>
          )}
        </div>
      </div>

      <PixelPanel
        variant="ancestral"
        tabTitle="UNITY 6.5"
        veins={showVeins}
        veinsOpacity={0.12}
        veinsOffset={[42, 18]}
        className="p-5 md:p-6 bg-[#0E0B09]/92"
      >
        {/* Top Metrics Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pb-5">
          <div className="bg-[#0D0B09] p-3.5 border border-[#7A5E3B]/70">
            <div className="text-xs text-[#A69578]">Sprites PNG + Áudio WAV</div>
            <div className="font-mono text-lg font-bold text-[#E6D3A3] tabular-nums">92 PNG + 3 WAV</div>
          </div>
          <div className="bg-[#0D0B09] p-3.5 border border-[#7A5E3B]/70">
            <div className="text-xs text-[#A69578]">Animações &amp; Scripts C#</div>
            <div className="font-mono text-lg font-bold text-[#EFE3C8] tabular-nums">11 .anim · 71 C#</div>
          </div>
          <div className="bg-[#0D0B09] p-3.5 border border-[#7A5E3B]/70">
            <div className="text-xs text-[#A69578]">Scenes &amp; Prefabs Unity 6.5</div>
            <div className="font-mono text-lg font-bold text-[#EFE3C8] tabular-nums">4 Scenes · 16 Prefabs</div>
          </div>
          <div className="bg-[#0D0B09] p-3.5 border border-[#7A5E3B]/70">
            <div className="text-xs text-[#A69578]">Integridade .meta GUIDs</div>
            <div className="font-mono text-lg font-bold text-[#E6D3A3] tabular-nums">268 Únicos · 0 Dup</div>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pb-5">
          {[
            { id: 'assets' as HubTab, label: 'Assets, Animações & Áudio' },
            { id: 'scripts' as HubTab, label: '71 Scripts C# & Arquitetura' },
            { id: 'setup' as HubTab, label: 'Instalação Unity 6.5' },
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

        {tab === 'assets' && (
          <div className="bg-[#0D0B09] p-4 border border-[#7A5E3B]/70 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#5B4732] text-[#E6D3A3] font-royal">
                  <th className="py-2 pr-4">Recurso PNG / Animação / WAV</th>
                  <th className="py-2 pr-4">Categoria</th>
                  <th className="py-2 pr-4">Dimensões / Tempo</th>
                  <th className="py-2 pr-4">Formato</th>
                  <th className="py-2">Utilização Unity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#282119] text-[#D8C7A4]">
                {EXPORTED_ASSETS.map((row) => (
                  <tr key={row.name}>
                    <td className="py-2 pr-4 font-mono text-[#EFE3C8]">{row.name}</td>
                    <td className="py-2 pr-4 text-[#A69578]">{row.category}</td>
                    <td className="py-2 pr-4 font-mono tabular-nums">{row.dims}</td>
                    <td className="py-2 pr-4 font-mono tabular-nums text-[#C8A25A]">{row.border}</td>
                    <td className="py-2">{row.usage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'scripts' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-[#0D0B09] p-4 border border-[#7A5E3B]/70 space-y-3">
              <div className="font-royal text-sm text-[#E6D3A3]">71 Scripts C# · Namespace `MolimoByLulucaGameDev`</div>
              {SCRIPT_MODULES.map((mod) => (
                <div key={mod.folder} className="p-3 bg-[#14110E] border border-[#3E3224]">
                  <div className="font-mono text-xs text-[#C8A25A] font-semibold">{mod.folder}</div>
                  <div className="text-xs text-[#D8C7A4] mt-1 leading-relaxed">{mod.files}</div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 bg-[#120E0B] p-5 border border-[#C8A25A]/70 space-y-4">
              <div className="flex items-center gap-3">
                <PixelCrestEmblem size={32} />
                <div>
                  <div className="font-royal text-base text-[#EFE3C8]">Pacote Limpo v2</div>
                  <div className="text-xs text-[#A69578]">UI_Kit_Molimo_LulucaGamedev</div>
                </div>
              </div>
              <PixelDivider />
              <ul className="text-xs text-[#D8C7A4] space-y-2 leading-relaxed list-disc pl-4">
                <li><strong>Esgotamento da Barra de Vida:</strong> `MolimoHealthDrainBar.cs` + `HUD_HealthBar_Drain.anim` (queda frontal 150ms, flash 120ms, hold 360ms e drenagem do rasto `#4A1212` em 500ms).</li>
                <li><strong>HUD Compacto (236×58 px):</strong> apenas Retrato, Vida, Stamina e XP (`NV.X`). Diálogo oculto por padrão; sem Estado, Espada/Égide/Seiva ou Luz da Guardiã.</li>
                <li><strong>Botões Sci-Fi Uniformizados:</strong> todos os 16 prefabs e 4 cenas já referenciam `btn_scifi_*.png` e `MolimoSciFiButtonAnimator` (recorte TL+BR 9px, sweep, scanlines e lock rail).</li>
                <li><strong>Marca de Água Atualizada:</strong> `DeveloperAttribution` no canto inferior direito do Menu Principal com texto `"Luluca GameDev 2027"`.</li>
                <li><strong>Zero Design Antigo:</strong> `PixelButtonVisuals`, ícones `btn_sil_*`, cantos pixel `ornament_corner_tl`, `menu_logo_crest`, `equip_guardian_diagram`, `UI_PixelArt_Crisp.mat` e `UI_PIXEL_ART_SETTINGS.txt` removidos por completo.</li>
              </ul>
            </div>
          </div>
        )}

        {tab === 'setup' && (
          <div className="bg-[#0D0B09] p-5 border border-[#7A5E3B]/70 space-y-4 text-sm text-[#D8C7A4]">
            <div className="flex items-center gap-2 font-royal text-base text-[#E6D3A3]">
              <PixelAurumCoin size={16} />
              <span>Passos de Instalação na Unity 6.5</span>
            </div>
            <ol className="list-decimal pl-5 space-y-2.5 text-xs sm:text-sm leading-relaxed">
              <li>
                Extraia <code className="font-mono text-[#EFE3C8]">UI_Kit_Molimo_LulucaGamedev.zip</code> e coloque a pasta{' '}
                <code className="font-mono text-[#EFE3C8]">UI_Kit_Molimo_LulucaGamedev</code> diretamente em{' '}
                <code className="font-mono text-[#EFE3C8]">Assets/UI_Kit_Molimo_LulucaGamedev/</code> no seu projeto Unity 6.5 (todos os 268 ficheiros <code className="font-mono text-[#E6D3A3]">.meta</code> possuem GUIDs únicos).
              </li>
              <li>
                Certifique-se de que <strong>Input System</strong> (`UnityEngine.InputSystem`) e <strong>TextMeshPro</strong> estão instalados, com <strong>Active Input Handling = Input System Package (New)</strong>.
              </li>
              <li>
                No menu superior do Unity Editor execute:{' '}
                <code className="font-mono text-[#E6D3A3]">Molimo &gt; UI Kit v2 &gt; 3. Validar GUIDs &amp; Integridade</code> para confirmar 0 duplicados e 0 referências antigas.
              </li>
              <li>
                Abra <code className="font-mono text-[#EFE3C8]">Scenes/MainMenu/MainMenu.unity</code>, <code className="font-mono text-[#EFE3C8]">Scenes/GameplayHUD/GameplayHUD.unity</code>, <code className="font-mono text-[#EFE3C8]">Scenes/PlayerRegistration/PlayerRegistration.unity</code> ou <code className="font-mono text-[#EFE3C8]">Scenes/Cutscene/Cutscene.unity</code> (ou arraste <code className="font-mono text-[#EFE3C8]">Prefabs/HUD/Molimo_HUD.prefab</code> para a sua cena).
              </li>
            </ol>
            <div className="pt-2 text-xs text-[#A69578]">
              Documentação completa incluída em <code className="font-mono">UI_Kit_Molimo_LulucaGamedev/README.md</code> e <code className="font-mono">Documentation/ANIMATIONS_GUIDE.md</code>.
            </div>
          </div>
        )}
      </PixelPanel>
    </div>
  );
};
