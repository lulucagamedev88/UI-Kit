# RELATÓRIO TÉCNICO — MOLIMO UI-Kit (Exportação Unity 6.5 URP)

**Data:** 2027-01-01  
**Namespace:** `MolimoByLulucaGameDev`  
**Destino previsto no Unity:** `Assets/UI_Kit_Molimo_LulucaGamedev/UI_Kit/`  
**Assemblies:** `Molimo.UIKit.Runtime` (21 scripts `.cs`) e `Molimo.UIKit.Editor` (3 scripts `.cs`)

---

## 1. Inventário do Pacote Auditado
Verificação executada diretamente sobre o sistema de ficheiros do projeto antes do empacotamento:
- **Scripts C# Runtime (`Scripts/Runtime/`):** 21 ficheiros `.cs` + `Molimo.UIKit.Runtime.asmdef`
- **Scripts C# Editor (`Scripts/Editor/`):** 3 ficheiros `.cs` + `Molimo.UIKit.Editor.asmdef`
- **Prefabs (`Prefabs/`):** 10 prefabs (`UIKit_CoreSystems`, `UIKit_PauseMenu`, `UIKit_MainMenu`, `UIKit_Registration`, `UIKit_Cutscene`, `UIKit_HUD`, `UIKit_WorldMap`, `UIKit_Inventory`, `UIKit_Equipment`, `UIKit_Shop`)
- **Cenas (`Scenes/`):** 8 cenas `.unity`
- **Dados (`Data/`):** `items.json`, `shop.json`, `map_regions.json`, `cutscene_cues.json`, `palette.json`, `Molimo_UIKit.inputactions`
- **Fontes (`Fonts/`):** 8 ficheiros `.ttf` (Cinzel, Plus Jakarta Sans, JetBrains Mono) + `FONTS_SETUP.md`
- **Arte (`Art/`):** Todos os sprites de Backgrounds, Equipment, HUD, Icons, Map, Ornaments, UI e Veins
- **Documentação:** `README.md` e `RELATORIO_TECNICO.md`

---

## 2. Correções Aplicadas para Portabilidade e Integridade
1. **Pacote `.unitypackage` desatualizado corrigido:**  
   O ficheiro anterior (`MOLIMO_UI_Kit_Unity65_URP.unitypackage`) estava desatualizado e **não incluía** `UIKitWorldMapToggle.cs` nem `UIKitInventoryToggle.cs`, nem as últimas alterações dos controladores. Foi **reconstruído integralmente** com todos os ficheiros atuais e com caminho interno alinhado a `Assets/UI_Kit_Molimo_LulucaGamedev/UI_Kit/`.
2. **Eliminação de caminhos fixos `Assets/UI_Kit/` nos scripts:**  
   - `UIKitAssetCatalog.cs`: `FindSprite()` agora resolve tanto o caminho completo como o caminho relativo após `/UI_Kit/` (compatível com `items.json` em qualquer subpasta de `Assets/`).
   - `UIKitSession.cs`: `ResolveEditorScenePath()` descobre automaticamente o caminho das cenas via `AssetDatabase` em modo Editor.
   - `UIKitAutoBuildSettings.cs`: `ResolveScenesDir()` deteta automaticamente a pasta `UI_Kit/Scenes/` a partir da localização do script.
   - `UIKitSpriteImportPostprocessor.cs`: aplica configurações apenas a texturas cujo caminho normalizado contenha `/UI_Kit/Art/`, sem afetar outros assets do projeto.
   - `UIKitBuilder.cs`: `RootDir` é resolvido dinamicamente a partir da localização do próprio `UIKitBuilder.cs`, `ValidateIntegrity()` resolve caminhos relativos de `items.json` e `ExportUnityPackage()` grava dentro da própria pasta `UI_Kit/`.
3. **Preservação integral das regras e controlos já definidos:**  
   Nenhuma ação de botão, ligação de Gamepad ou teclado foi alterada durante esta exportação. Foram preservados:
   - `D-Pad ↑` / `M` → World Map (apenas no HUD)
   - `View/Select` / `I` → Inventário (apenas no HUD)
   - `Start` / `Esc` → Pause Menu (apenas no HUD)
   - Pause Menu com botões chanfrados iguais ao Main Menu e opção `EQUIPMENT`
   - Modais com botões chanfrados (`Cancel` e `Restart` interativos, sem ícone `◆`)

4. **Correções de layout, cabeçalhos, bordas e controlos Mapa/Inventário (Unity 6.5):**
   - **Remoção total de cabeçalhos (`HeaderTab`), linhas horizontais superiores e bordas externas** em todas as janelas (`MainMenu`/Save Slots/Créditos, `Registration`, `Cutscene`, `WorldMap`, `Inventory`, `Equipment`, `Shop` e `Settings`), tanto no `UIKitBuilder.cs` como nos `.prefab`/`.unity` pré-serializados.
   - **Pause Menu (`PAUSA`) e Definições (`DEFINIÇÕES`) sobrepostos/colapsados:** todos os `VerticalLayoutGroup` foram corrigidos para `childControlHeight = true` e `childForceExpandHeight = false` (com `flexibleHeight = 0f` em `AddLayoutEl` e dimensões explícitas nas linhas de Definições). Em Definições, o separador `NavSep` foi movido para fora de `NavCol` para não interferir no empilhamento das 4 abas laterais.
   - **`1920x1080 · Ecrã Inteiro` duplicado em Definições:** `ResolutionMeta` foi movido para dentro de `MainPanel` no `UIKitBuilder.cs` e passou a ser ocultado automaticamente em `UIKitMainMenuController.ShowSub()` quando qualquer sub-painel está aberto.
   - **Corte do texto `5%` em Save Slots e alinhamento de preços na Loja:** `SlotPct` e `Price` passaram a usar `offsetMax` explícito negativo (`-36f` / `-24f`) para nunca encostarem à borda chanfrada direita.
   - **Linha vertical `|` junto ao cursor `▌` em Inserir Nome:** o caret nativo do `TMP_InputField` (`caretWidth = 0` e `caretColor` transparente quando vazio) foi ocultado enquanto `BlockCaret` estiver ativo, e reativado (`caretWidth = 2`) ao digitar.
   - **Botões Mapa (`D-Pad ↑` / `M`) e Inventário (`View/Select` / `I`) inoperantes no Unity:** adicionados `UIKitWorldMapToggle` e `UIKitInventoryToggle` diretamente ao `UIKit_CoreSystems.prefab` (referenciando `UIKit_WorldMap.prefab` e `UIKit_Inventory.prefab`), auto-anexação segura em `UIKitSession.Awake()`, re-binding automático em `Update()` e leitura direta das mesmas teclas/botões do Unity Input System (com proteção `_lastToggleFrame` contra duplo disparo), preservando integralmente os bindings e a restrição exclusiva ao HUD.

---

## 3. Validações Efetivamente Executadas
| Verificação | Método | Resultado |
|---|---|---|
| Ficheiros `.meta` em falta | Auditoria Python sobre toda a árvore `UI_Kit/` | **OK** (0 em falta) |
| Ficheiros `.meta` órfãos | Auditoria Python | **OK** (0 órfãos) |
| GUIDs duplicados | Auditoria Python | **OK** (106 GUIDs únicos, 0 duplicados) |
| Sintaxe JSON / `.inputactions` / `.asmdef` | `json.load()` em todos os ficheiros | **OK** (todos válidos) |
| `HeaderTab`/`Border*`/`CharCount` ativos | Scanner YAML sobre Prefabs e Cenas | **OK** (0 ativos restantes) |
| `VerticalLayoutGroup` com `childControlHeight: 0` | Scanner YAML sobre Prefabs e Cenas | **OK** (0 restantes) |
| `UIKitWorldMapToggle`/`UIKitInventoryToggle` em `UIKit_CoreSystems.prefab` | Scanner YAML + GUID | **OK** (ambos presentes e ligados) |
| `NameInput` `m_CaretWidth: 0` em Registration | Scanner YAML | **OK** |
| Balanceamento sintático C# (`{ }`, `( )`, `[ ]`) | Parser Python (ignorando strings/comentários) nos 24 scripts `.cs` | **OK** (todos balanceados) |
| Vazamento de `UnityEditor` em `Scripts/Runtime/` | Scanner de diretivas `#if UNITY_EDITOR` | **OK** (0 usos desprotegidos) |
| Conteúdo do `.unitypackage` e `.zip` | Reconstrução e verificação de manifesto `tar.gz` / `zip` | **OK** (100% dos ficheiros atuais incluídos) |
| Compilação do app Web Preview | `compile_applet` (`tsc --noEmit && vite build`) | **OK** (sem erros) |

---

## 4. Limitações e Passos Não Executados Neste Ambiente
- **Sem Unity Editor instalado no ambiente atual:** Não foi possível executar compilação C# via Roslyn/Unity (`csc`/`dotnet`), abrir as cenas em Play Mode dentro do Unity 6.5 nem testar fisicamente com comando Gamepad ligado ao Editor Unity.
- **Re-serialização completa de Prefabs e Cenas (`.prefab` / `.unity`):**  
  Os `.prefab` e `.unity` pré-serializados receberam patches diretos para os cabeçalhos, bordas, `VerticalLayoutGroup`, `SlotPct`, `Price`, `NameInput` e `UIKit_CoreSystems.prefab`. Ainda assim, como a versão atual do Pause Menu (com 5 botões chanfrados incluindo `EQUIPMENT`) e do `NavSep` reposicionado reside no `UIKitBuilder.cs`, execute **`Molimo > Build UI_Kit (Prefabs & Scenes)`** uma única vez após importar o pacote para regenerar todos os 10 Prefabs e 8 Scenes diretamente pelo Unity 6.5.
- **Dependências nativas esperadas no projeto Unity de destino:** `Unity.InputSystem`, `Unity.TextMeshPro` e `UnityEngine.UI` (`uGUI`). Não há dependências de serviços Web ou do ambiente AI Studio Preview.
- **Acesso ao disco local Windows:** Não há acesso direto ao caminho local `C:\Users\rgvan\Documents\Game Dev\04_Project_Unity\Molimo_The_Eternal_Light_v1\...`; por isso os pacotes finais são disponibilizados para download direto pela interface (`MOLIMO_UI_Kit_Unity65_URP.unitypackage` e `MOLIMO_UI_Kit_Unity65_URP.zip`).
