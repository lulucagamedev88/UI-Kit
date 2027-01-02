# MOLIMO — `UI_Kit` (Unity 6.5 URP)

Namespace: **`MolimoByLulucaGameDev`**  
Resolução de referência: **`1920×1080` (16:9)** · Canvas Scaler `Scale With Screen Size` · Match **`0.5`**  
Input System: **New Input System** (`Data/Molimo_UIKit.inputactions`)  
Pasta de destino prevista no projeto Unity:  
`Assets/UI_Kit_Molimo_LulucaGamedev/UI_Kit/`

> **Total autonomia:** Todo o conteúdo do UI-Kit está contido dentro da pasta `UI_Kit/`. Nenhum script escreve ou espalha ficheiros fora desta pasta. Os scripts detetam automaticamente a localização real de `UI_Kit/` dentro de `Assets/` (funciona em `Assets/UI_Kit_Molimo_LulucaGamedev/UI_Kit/` ou em qualquer outra subpasta de `Assets/`).

---

## Estrutura da Pasta `UI_Kit/`
- `Art/Backgrounds/` — Fundo `desolate_solar_ruins_bg.png` (`Bilinear`, `Clamp`, PPU `100`)
- `Art/Equipment/` — Imagens da Sacola, Carta e Kit de Saúde (`Bilinear`, `Clamp`, PPU `100`)
- `Art/HUD/` — Ícones de HUD em pixel art + `ui_white_pixel.png`
- `Art/Icons/` — Ícones de armas, escudos, relíquias e consumíveis (`Point`, `Uncompressed`, PPU `16`)
- `Art/Map/` — Rosa dos ventos e marcadores cartográficos (`Point`, `Uncompressed`, PPU `16`)
- `Art/Ornaments/` — Diagrama da Guardiã (`equip_guardian_diagram.png`)
- `Art/UI/` — Sprites geométricos 9-slice (`btn_chamfer_*`, `panel_tab_*`), `route_dashed.png`, `map_radial_bg.png`, `backdrop_gradient.png`, `pixel_grid_tile.png`, `circle_badge.png`, diagramas de Gamepad/Teclado
- `Art/Veins/` — Textura decorativa opcional (`veins_kingdom_tile.png`)
- `Data/` — `items.json`, `shop.json`, `map_regions.json`, `cutscene_cues.json`, `palette.json`, `Molimo_UIKit.inputactions`
- `Fonts/` — Fontes **SIL OFL** incluídas (`Cinzel`, `Plus Jakarta Sans`, `JetBrains Mono`) + `FONTS_SETUP.md`
- `Prefabs/` — 10 Prefabs (`UIKit_CoreSystems`, `UIKit_PauseMenu` e as 8 janelas `UIKit_*.prefab`)
- `Scenes/` — 8 Scenes (`UIKit_MainMenu`, `UIKit_Registration`, `UIKit_Cutscene`, `UIKit_HUD`, `UIKit_WorldMap`, `UIKit_Inventory`, `UIKit_Equipment`, `UIKit_Shop`)
- `Scripts/Runtime/` — 21 scripts C# (`Molimo.UIKit.Runtime.asmdef`) incluindo `UIKitWorldMapToggle`, `UIKitInventoryToggle`, `UIKitPauseController`, `UIKitEquipmentController`, `UIKitAssetCatalog`, `UIKitAudioManager`, `UIKitFontManager`, `UIKitButtonFX`, `UIKitWindowTransition`, `UIKitWindowManager`, `UIKitSession`, `UIKitPalette`, `UIKitModels` e controladores das 8 janelas
- `Scripts/Editor/` — 3 scripts C# (`Molimo.UIKit.Editor.asmdef`): `UIKitBuilder`, `UIKitAutoBuildSettings`, `UIKitSpriteImportPostprocessor`
- `README.md` — Este guia de instalação e utilização
- `RELATORIO_TECNICO.md` — Relatório de auditoria estática, validações efetuadas e limitações

---

## Instalação no Projeto `Molimo_The_Eternal_Light_v1`

### Opção A — Ficheiro ZIP (pasta direta no destino exato)
1. Descompacte `MOLIMO_UI_Kit_Unity65_URP.zip` diretamente em:
   ```
   C:\Users\rgvan\Documents\Game Dev\04_Project_Unity\Molimo_The_Eternal_Light_v1\Assets\UI_Kit_Molimo_LulucaGamedev\
   ```
2. Confirme que ficou:
   ```
   Assets\UI_Kit_Molimo_LulucaGamedev\UI_Kit\
   ```
   *(com todos os ficheiros `.meta` preservados)*.

### Opção B — Custom Package (`.unitypackage`)
1. No Unity 6.5, vá a **`Assets > Import Package > Custom Package...`**
2. Selecione **`MOLIMO_UI_Kit_Unity65_URP.unitypackage`**.
3. O pacote importa automaticamente todo o conteúdo para **`Assets/UI_Kit_Molimo_LulucaGamedev/UI_Kit/`** com os GUIDs originais preservados.

---

## Pré-requisitos e Configuração Inicial no Unity 6.5 (URP)
1. Pacotes Unity necessários:
   - **Input System** (`com.unity.inputsystem`)
   - **uGUI / TextMeshPro** (`com.unity.ugui`)
2. Em **`Project Settings > Player > Other Settings > Active Input Handling`**, selecione **`Input System Package (New)`** (ou `Both`).
3. Na primeira abertura, se o Unity solicitar **Import TMP Essentials**, clique em **Import**.
4. **Passo obrigatório após importar (para sincronizar Prefabs e Cenas com as últimas alterações):**
   Execute no menu do Unity:
   ```
   Molimo > Build UI_Kit (Prefabs & Scenes)
   ```
   *(Este passo é necessário porque as últimas atualizações — `UIKitWorldMapToggle`, `UIKitInventoryToggle`, opção `EQUIPMENT` no Pause Menu, botões chanfrados no Pause Menu, botão `Restart` interativo sem ponto `◆` e restrição dos atalhos de Inventário/Mapa/Pause ao HUD — foram aplicadas nos scripts C# e no `UIKitBuilder.cs`, e a re-serialização binária/YAML de Prefabs e Cenas requer o Editor Unity.)*
5. Depois execute **`Molimo > Validate UI_Kit Integrity (Unity 6.5 URP)`** para confirmar 0 erros no Console.

---

## Mapeamento de Controlos (Preservado Integralmente)
- **D-Pad ↑ (`<Gamepad>/dpad/up`) / Tecla `M`** → Abre e fecha o **World Map** *(funciona apenas na janela do **HUD**, pausando a gameplay enquanto aberto; fecha de volta ao HUD; nunca abre através do Pause Menu).*
- **Botão Center Esquerdo / View (`<Gamepad>/select`) / Tecla `I`** → Abre e fecha o **Inventário** *(funciona apenas na janela do **HUD**, pausando a gameplay enquanto aberto; fecha de volta ao HUD; nunca abre através do Pause Menu).*
- **Start (`<Gamepad>/start`) / Tecla `Esc`** → Abre e fecha o **Pause Menu** *(funciona apenas na janela do **HUD** e quando não há overlay/modal externo aberto; fecha de volta ao HUD).*
- **Pause Menu** contém os botões com o mesmo estilo chanfrado do Main Menu: **RETOMAR**, **EQUIPMENT**, **REINICIAR** (modal com `Cancel` e `Restart` chanfrados interativos, sem ícone `◆`), **DEFINIÇÕES** e **MENU PRINCIPAL**.

---

## Menus Utilitários no Unity
- **`Molimo > Build UI_Kit (Prefabs & Scenes)`** — Reconfigura sprites, cria os 10 Prefabs + 8 Scenes dentro da pasta `UI_Kit/` atual e regista as cenas em Build Settings.
- **`Molimo > Configure UI_Kit Sprites`** — Reaplica padrões de importação (9-slice / Point / Bilinear / Repeat).
- **`Molimo > Register UI_Kit Scenes in Build Settings`** — Regista as 8 cenas da pasta `UI_Kit/Scenes/`.
- **`Molimo > Validate UI_Kit Integrity (Unity 6.5 URP)`** — Valida JSONs, sprites de UI, fontes e caminhos de `items.json` relativos à pasta `UI_Kit/`.
- **`Molimo > Export UI_Kit .unitypackage`** — Reexporta o pacote `.unitypackage` dentro da pasta `UI_Kit/`.
