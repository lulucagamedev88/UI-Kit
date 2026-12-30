# MOLIMO — `Assets/UI_Kit/` (Unity 6.5 URP)

Namespace obrigatório: **`MolimoByLulucaGameDev`**  
Resolução de referência: **`1920×1080` (16:9)** · Canvas Scaler `Scale With Screen Size` · Match **`0.5`**  
Input System: **New Input System** (`Data/Molimo_UIKit.inputactions`)

## Estrutura da Pasta
- `Art/` — Sprites PNG em pixel art (sem contornos pesados), fundo `desolate_solar_ruins_bg.png`, textura `veins_kingdom_tile.png` e imagens da Sacola/Carta/Kit de Saúde
- `Audio/Core/` — 3 WAVs oficiais (`UI_Select.wav`, `UI_Enter.wav`, `UI_Exit.wav`)
- `Audio/SoundKit/` — Coleção completa categorizada de SFX (Buttons, Menus, HUD, WorldMap, Inventory, Equipment, Shop, Navigation, LoadingScreen, TransitionCanvas)
- `Data/` — `items.json`, `shop.json`, `map_regions.json`, `cutscene_cues.json`, `palette.json`, `Molimo_UIKit.inputactions`
- `Fonts/` — Guia de importação TMP (`FONTS_SETUP.md`: Cinzel, Plus Jakarta Sans, JetBrains Mono)
- `Scripts/Runtime/` — Controladores C# de todas as 9 janelas + `UIKitAudioManager`, `UIKitButtonFX`, `UIKitWindowTransition`, `UIKitSession`, `UIKitPalette`, `UIKitModels`
- `Scripts/Editor/UIKitBuilder.cs` — Builder automático que configura os sprites e gera todos os Prefabs & Scenes no Unity

## Como Usar no Unity 6.5 (URP)
1. Copie a pasta `Assets/UI_Kit/` para o diretório `Assets/` do seu projeto Unity 6.5 URP.
2. Garanta que os pacotes **Input System** e **uGUI / TextMeshPro (2.0+)** estão instalados e com **Active Input Handling = Input System Package (New)**.
3. No menu superior do Unity, clique em: **`Molimo > Build UI_Kit (Prefabs & Scenes)`**.
4. O Builder irá:
   - Configurar todos os sprites de pixel art (`FilterMode.Point`, `Uncompressed`, sem mipmaps, PPU `16` para ícones/HUD/mapa e `100` para fundos/imagens JPG).
   - Criar `Assets/UI_Kit/Prefabs/UIKit_CoreSystems.prefab` com todos os JSONs, Sprites e AudioClips ligados.
   - Gerar os **9 Prefabs** e **9 Scenes** e adicioná-los ao **Build Settings**:
     1. `UIKit_MainMenu` (`LULUCAGAMEDEV 2027`, Novo Jogo, Continuar, Definições, Créditos editáveis, Sair)
     2. `UIKit_Registration` (`INSERIR NOME · SLOT 01`, `0/16`, QWERTY + `—` + `ENT`, `CONFIRMAR`/`APAGAR`/`CANCELAR` em Português)
     3. `UIKit_Cutscene` (`Slot 01`, temporizador `1.8s / 12s`, legendas e `Saltar ›`)
     4. `UIKit_HUD` (`KIM`, barras segmentadas de Vida Rubi com rastro retardado + lerp, Stamina Champanhe, XP Ouro e indicador `ESTÁVEL`/`CRÍTICO`)
     5. `UIKit_WorldMap` (filtros, `Rotas [Y]`, nós `SEC-01..SEC-06`/`???`, zoom/pan suave, `Focar Região [A]`, `Alternar Estado [X]`)
     6. `UIKit_Inventory` (`1.450 AURUM`, 6 abas, grelha `5×4`, inspetor e ações)
     7. `UIKit_Equipment` (`KIM · GUARDIÃ`, Escudo Ancestral, Arma Principal, Sacola, stats, troca rápida `[X]`, modal da Carta)
     8. `UIKit_Shop` (`LOJA · RELICÁRIO DO NÔMADE`, Comprar/Vender, cálculo de saldo após operação)
     9. `UIKit_SoundKit` (`UI_Select`, `UI_Enter`, `UI_Exit` + Mixer UI)
