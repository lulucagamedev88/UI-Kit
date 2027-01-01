# MolimoUIInputActions — Gamepad UI (MOLIMO UI Kit)

Asset de Input Actions criado para o Gamepad do UI Kit, action map `UI`,
namespace `MolimoByLulucaGameDev`, Unity 6.5 + New Input System.

## Ficheiros

- `Assets/UI_Kit/Data/MolimoUIInputActions.inputactions` — Input Action Asset (JSON).
- `Assets/UI_Kit/Scripts/Runtime/UIKitGamepadRouter.cs` — router de foco, ecrãs e Sound Kit.
- `Assets/UI_Kit/Data/MolimoUIInputActions.md` — este documento.

## Action map `UI`

| Ação | Tipo | Gamepad |
|------|------|---------|
| `Navigate` | Value (Vector2) | `<Gamepad>/dpad`, `<Gamepad>/leftStick` |
| `Submit` | Button | `<Gamepad>/buttonSouth` (A / Cruz) |
| `Cancel` | Button | `<Gamepad>/buttonEast` (B / Círculo) |
| `TabPrev` | Button | `<Gamepad>/leftShoulder` (L1) |
| `TabNext` | Button | `<Gamepad>/rightShoulder` (R1) |
| `ActionWest` | Button | `<Gamepad>/buttonWest` (X / Quadrado) |
| `ActionNorth` | Button | `<Gamepad>/buttonNorth` (Y / Triângulo) |
| `MapCenter` | Button | `<Gamepad>/leftStickPress` (L3) |
| `Zoom` | Value (Vector2) | `<Gamepad>/rightStick` |
| `Pause` | Button | `<Gamepad>/start`, `<Gamepad>/select` |

Control scheme: `Gamepad` (binding group `Gamepad`).
`Pause` agrega Start + Select para cobrir o requisito "Start/Select = Pausa" do HUD.

## Mapeamento contextual por ecrã

Os flags já vêm pré-definidos no array `screens` do `UIKitGamepadRouter`
(Inspector). Basta ligar cada `windowRoot`.

| Ecrã | Navigate | Submit | Cancel | L1/R1 | West [X] | North [Y] | MapCenter (L3) | Zoom (Right Stick) | Pause |
|------|----------|--------|--------|-------|----------|-----------|----------------|--------------------|-------|
| MainMenu | D-Pad / Left Stick | Confirmar | — | — | — | — | — | — | — |
| Registration | D-Pad / Left Stick | Tecla / Confirmar | Voltar | — | Apagar | — | — | — | — |
| Cutscene | — | Saltar | — | — | — | — | — | — | — |
| HUD | Left Stick (8 direções) | — | — | — | Ataque / Interação | — | — | Câmara / alvo | Pausa (Start/Select) |
| WorldMap | Pan (Left Stick) | Focar Região [A] | Voltar | Zoom | Alternar Estado [X] | Rotas [Y] | Centrar em Kim | Pan (Right Stick) | — |
| Inventory | D-Pad / Left Stick | Equipar | Voltar | Abas | Descartar [X] | Detalhes [Y] | — | — | — |
| Equipment | D-Pad / Left Stick | Trocar | Voltar | — | Quick-Swap [X] | — | — | — | — |
| Shop | D-Pad / Left Stick | Comprar / Vender | Voltar | Comprar / Vender | — | — | — | — | — |

## Configuração no Unity

1. Importar o asset `.inputactions` (gera-se automaticamente em `Data/`).
2. Criar um GameObject com `UIKitGamepadRouter`.
3. Ligar `actionAsset` = `MolimoUIInputActions`. As referências de ações
   (`navigateAction` … `pauseAction`) são resolvidas automaticamente por
   `FindAction("UI/<nome>")` se оставidas vazias.
4. Ligar `eventSystem` (ou dejar vazio para usar `EventSystem.current`) e
   `defaultSelected` (botão inicial).
5. Em `screens`, ligar o `windowRoot` de cada janela (MainMenu, Registration,
   Cutscene, HUD, WorldMap, Inventory, Equipment, Shop). Os flags por ecrã já
   estão preenchidos; ajustar se necessário. `autoDetectScreens` ativa/desativa
   as ações conforme a janela activa.
6. Em `modals`, ligar `root` + `initialFocus` de cada modal. Ao abrir, o router
   faz push do foco actual; ao fechar, restaura o último botão selecionado
   (pilha de foco). Também exposto via `OpenModal()`/`CloseModal()`.
7. Subscrever os eventos (`Submitted`, `Cancelled`, `WestAction`,
   `NorthAction`, `MapCentered`, `PauseRequested`, `Navigated`, `Zoomed`,
   `TabPrevious`, `TabNext`) nos controllers de cada janela para ligar as
   acções contextuais (ex.: `WestAction` → ataque no HUD, `MapCentered` →
   centrar mapa em Kim).
8. EventSystem: usar `InputSystemUIInputModule` com um Player Input que aponte
   para `MolimoUIInputActions` (mapa `UI`) para que D-Pad/Left Stick movam o
   foco pelos Selectables. O router não move o foco por si — apenas o mantém
   estável e restaura-o.

## Sons (anti-duplicação)

- Navigate/hover: `UIKitSoundId.Hover` apenas quando o objecto selecionado **não**
  tem `UIKitButtonFX` (que já toca `Select` em `OnSelect`).
- Confirm: `UIKitSoundId.Enter` apenas quando o botão actual **não** tem
  `UIKitButtonFX` (que já toca o click em `OnSubmit`/`onClick`).
- Cancel: `UIKitSoundId.Exit`; L1/R1: `UIKitSoundId.TabSwitch`.
- Guarda por frame (`PlayExclusive`) evita sons duplicados no mesmo frame.
