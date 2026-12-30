using System.Collections.Generic;
using System.IO;
using TMPro;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.UI;
using UnityEngine.SceneManagement;
using UnityEngine.UI;

namespace MolimoByLulucaGameDev
{
    /// <summary>
    /// Builder automático do MOLIMO UI_Kit para Unity 6.5 (URP).
    /// Menu: Molimo > Build UI_Kit (Prefabs & Scenes)
    /// Configura sprites de pixel art (Point, Uncompressed, PPU adequado) e gera todos os 9 Prefabs e 9 Scenes.
    /// </summary>
    public static class UIKitBuilder
    {
        private const string RootDir     = "Assets/UI_Kit";
        private const string ArtDir      = RootDir + "/Art";
        private const string AudioDir    = RootDir + "/Audio";
        private const string DataDir     = RootDir + "/Data";
        private const string PrefabsDir  = RootDir + "/Prefabs";
        private const string ScenesDir   = RootDir + "/Scenes";
        private const string WhitePng    = ArtDir + "/HUD/ui_white_pixel.png";

        private static readonly Vector2 RefRes = new Vector2(1920f, 1080f);
        private static Sprite _whiteSprite;

        [MenuItem("Molimo/Build UI_Kit (Prefabs & Scenes)", false, 10)]
        public static void BuildAll()
        {
            EnsureFolder(PrefabsDir);
            EnsureFolder(ScenesDir);
            EnsureWhitePixelSprite();

            ConfigureAllSprites();
            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();

            _whiteSprite = AssetDatabase.LoadAssetAtPath<Sprite>(WhitePng);

            var corePrefab = BuildCoreSystemsPrefab();
            var builtScenes = new List<EditorBuildSettingsScene>();

            builtScenes.Add(BuildModule("UIKit_MainMenu",     corePrefab, BuildMainMenu));
            builtScenes.Add(BuildModule("UIKit_Registration", corePrefab, BuildRegistration));
            builtScenes.Add(BuildModule("UIKit_Cutscene",     corePrefab, BuildCutscene));
            builtScenes.Add(BuildModule("UIKit_HUD",          corePrefab, BuildHud));
            builtScenes.Add(BuildModule("UIKit_WorldMap",     corePrefab, BuildWorldMap));
            builtScenes.Add(BuildModule("UIKit_Inventory",    corePrefab, BuildInventory));
            builtScenes.Add(BuildModule("UIKit_Equipment",    corePrefab, BuildEquipment));
            builtScenes.Add(BuildModule("UIKit_Shop",         corePrefab, BuildShop));
            builtScenes.Add(BuildModule("UIKit_SoundKit",     corePrefab, BuildSoundKit));

            // Regista todas as 9 cenas no Build Settings preservando outras cenas existentes
            var merged = new List<EditorBuildSettingsScene>();
            var existing = EditorBuildSettings.scenes;
            for (int i = 0; i < existing.Length; i++)
            {
                if (!existing[i].path.StartsWith(ScenesDir + "/"))
                    merged.Add(existing[i]);
            }
            merged.AddRange(builtScenes);
            EditorBuildSettings.scenes = merged.ToArray();

            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();
            Debug.Log("[MOLIMO UI_Kit] Build concluído com sucesso! 9 Prefabs e 9 Scenes criados em Assets/UI_Kit/.");
        }

        [MenuItem("Molimo/Configure UI_Kit Pixel Art Sprites Only", false, 20)]
        public static void ConfigureAllSprites()
        {
            EnsureWhitePixelSprite();
            string[] guids = AssetDatabase.FindAssets("t:Texture2D", new[] { ArtDir });
            int count = 0;
            AssetDatabase.StartAssetEditing();
            try
            {
                for (int i = 0; i < guids.Length; i++)
                {
                    string path = AssetDatabase.GUIDToAssetPath(guids[i]);
                    var importer = AssetImporter.GetAtPath(path) as TextureImporter;
                    if (importer == null) continue;

                    bool isBg = path.Contains("/Backgrounds/");
                    bool isPhotoJpg = path.EndsWith(".jpg") || path.EndsWith(".jpeg");
                    bool isTile = path.Contains("/Veins/");

                    importer.textureType = TextureImporterType.Sprite;
                    importer.spriteImportMode = SpriteImportMode.Single;
                    importer.mipmapEnabled = false;
                    importer.alphaIsTransparency = !isPhotoJpg;
                    importer.textureCompression = TextureImporterCompression.Uncompressed;
                    importer.maxTextureSize = isBg ? 2048 : 1024;
                    importer.wrapMode = isTile ? TextureWrapMode.Repeat : TextureWrapMode.Clamp;

                    if (isBg || isPhotoJpg)
                    {
                        importer.filterMode = FilterMode.Bilinear;
                        importer.spritePixelsPerUnit = 100f;
                    }
                    else
                    {
                        // Pixel art nítido sem borrão (Point filter, sem compressão)
                        importer.filterMode = FilterMode.Point;
                        importer.spritePixelsPerUnit = 16f;
                    }

                    importer.SaveAndReimport();
                    count++;
                }
            }
            finally
            {
                AssetDatabase.StopAssetEditing();
            }
            Debug.Log($"[MOLIMO UI_Kit] {count} sprites configurados (Pixel Art: Point / Uncompressed / Mipmaps Off).");
        }

        private static void EnsureWhitePixelSprite()
        {
            if (File.Exists(WhitePng)) return;
            EnsureFolder(Path.GetDirectoryName(WhitePng).Replace('\\', '/'));
            var tex = new Texture2D(4, 4, TextureFormat.RGBA32, false);
            var cols = new Color[16];
            for (int i = 0; i < cols.Length; i++) cols[i] = Color.white;
            tex.SetPixels(cols);
            tex.Apply();
            File.WriteAllBytes(WhitePng, tex.EncodeToPNG());
            Object.DestroyImmediate(tex);
            AssetDatabase.ImportAsset(WhitePng, ImportAssetOptions.ForceUpdate);
        }

        private static void EnsureFolder(string path)
        {
            if (AssetDatabase.IsValidFolder(path)) return;
            string parent = Path.GetDirectoryName(path).Replace('\\', '/');
            string leaf = Path.GetFileName(path);
            if (!AssetDatabase.IsValidFolder(parent))
                EnsureFolder(parent);
            AssetDatabase.CreateFolder(parent, leaf);
        }

        private static Sprite LoadSprite(string path)
        {
            return AssetDatabase.LoadAssetAtPath<Sprite>(path);
        }

        private static AudioClip LoadClip(string path)
        {
            return AssetDatabase.LoadAssetAtPath<AudioClip>(path);
        }

        /* ── CORE SYSTEMS PREFAB ────────────────────────────────────────────── */
        private static GameObject BuildCoreSystemsPrefab()
        {
            var go = new GameObject("UIKit_CoreSystems");

            var catalog = go.AddComponent<UIKitAssetCatalog>();
            catalog.itemsJson = AssetDatabase.LoadAssetAtPath<TextAsset>(DataDir + "/items.json");
            catalog.shopJson = AssetDatabase.LoadAssetAtPath<TextAsset>(DataDir + "/shop.json");
            catalog.mapRegionsJson = AssetDatabase.LoadAssetAtPath<TextAsset>(DataDir + "/map_regions.json");
            catalog.cutsceneCuesJson = AssetDatabase.LoadAssetAtPath<TextAsset>(DataDir + "/cutscene_cues.json");

            string[] spriteGuids = AssetDatabase.FindAssets("t:Sprite", new[] { ArtDir });
            for (int i = 0; i < spriteGuids.Length; i++)
            {
                string path = AssetDatabase.GUIDToAssetPath(spriteGuids[i]);
                var sp = AssetDatabase.LoadAssetAtPath<Sprite>(path);
                if (sp != null)
                    catalog.sprites.Add(new UIKitSpriteEntry { path = path, sprite = sp });
            }

            var audio = go.AddComponent<UIKitAudioManager>();
            audio.uiSelect = LoadClip(AudioDir + "/Core/UI_Select.wav");
            audio.uiEnter = LoadClip(AudioDir + "/Core/UI_Enter.wav");
            audio.uiExit = LoadClip(AudioDir + "/Core/UI_Exit.wav");
            audio.buttonHover = LoadClip(AudioDir + "/SoundKit/Buttons/UI_Button_Hover.wav");
            audio.buttonClick = LoadClip(AudioDir + "/SoundKit/Buttons/UI_Button_Click.wav");
            audio.buttonDisabled = LoadClip(AudioDir + "/SoundKit/Buttons/UI_Button_Disabled.wav");
            audio.windowOpen = LoadClip(AudioDir + "/SoundKit/Menus/UI_Panel_Open.wav");
            audio.windowClose = LoadClip(AudioDir + "/SoundKit/Menus/UI_Panel_Close.wav");
            audio.tabSwitch = LoadClip(AudioDir + "/SoundKit/Menus/UI_Tab_Switch.wav");
            audio.itemEquip = LoadClip(AudioDir + "/SoundKit/Equipment/UI_Item_Equip.wav");
            audio.shopPurchase = LoadClip(AudioDir + "/SoundKit/Shop/UI_Purchase.wav");
            audio.shopPurchaseFailed = LoadClip(AudioDir + "/SoundKit/Shop/UI_Purchase_Failed.wav");
            audio.shopSell = LoadClip(AudioDir + "/SoundKit/Shop/UI_Sell.wav");
            audio.mapOpen = LoadClip(AudioDir + "/SoundKit/WorldMap/UI_Map_Open.wav");
            audio.mapClose = LoadClip(AudioDir + "/SoundKit/WorldMap/UI_Map_Close.wav");
            audio.mapRegionSelect = LoadClip(AudioDir + "/SoundKit/WorldMap/UI_Map_Region_Select.wav");
            audio.healthRestored = LoadClip(AudioDir + "/SoundKit/HUD/UI_Health_Restored.wav");
            audio.healthLow = LoadClip(AudioDir + "/SoundKit/HUD/UI_Health_Low.wav");

            var session = go.AddComponent<UIKitSession>();
            session.catalog = catalog;

            string prefabPath = $"{PrefabsDir}/UIKit_CoreSystems.prefab";
            var prefab = PrefabUtility.SaveAsPrefabAsset(go, prefabPath);
            Object.DestroyImmediate(go);
            return prefab;
        }

        /* ── SCENE & PREFAB WRAPPER ─────────────────────────────────────────── */
        private delegate void WindowBuilderFn(RectTransform canvasRoot);

        private static EditorBuildSettingsScene BuildModule(string name, GameObject corePrefab, WindowBuilderFn buildFn)
        {
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            // Câmara URP/2D simples com fundo Void
            var camGo = new GameObject("Main Camera");
            camGo.tag = "MainCamera";
            var cam = camGo.AddComponent<Camera>();
            cam.clearFlags = CameraClearFlags.SolidColor;
            cam.backgroundColor = UIKitPalette.Void;
            cam.orthographic = true;
            camGo.AddComponent<AudioListener>();

            // Instancia sistemas partilhados
            if (corePrefab != null)
                PrefabUtility.InstantiatePrefab(corePrefab);

            // EventSystem (New Input System)
            var esGo = new GameObject("EventSystem");
            esGo.AddComponent<EventSystem>();
            var inputModule = esGo.AddComponent<InputSystemUIInputModule>();
            inputModule.AssignDefaultActions();
            var actionsAsset = AssetDatabase.LoadAssetAtPath<InputActionAsset>(DataDir + "/Molimo_UIKit.inputactions");
            if (actionsAsset != null)
            {
                inputModule.actionsAsset = actionsAsset;
            }

            // Canvas raiz (1920x1080, Match 0.5)
            var canvasGo = new GameObject($"{name}_Canvas");
            var canvas = canvasGo.AddComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            var scaler = canvasGo.AddComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = RefRes;
            scaler.screenMatchMode = CanvasScaler.ScreenMatchMode.MatchWidthOrHeight;
            scaler.matchWidthOrHeight = 0.5f;
            canvasGo.AddComponent<GraphicRaycaster>();

            // Conteúdo do módulo (salvo como Prefab)
            var rootRt = CreateRect(name, canvasGo.transform, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);
            buildFn(rootRt);

            string prefabPath = $"{PrefabsDir}/{name}.prefab";
            PrefabUtility.SaveAsPrefabAsset(rootRt.gameObject, prefabPath);

            string scenePath = $"{ScenesDir}/{name}.unity";
            EditorSceneManager.SaveScene(scene, scenePath);
            return new EditorBuildSettingsScene(scenePath, true);
        }

        /* ── 01. MAIN MENU ──────────────────────────────────────────────────── */
        private static void BuildMainMenu(RectTransform root)
        {
            var ctrl = root.gameObject.AddComponent<UIKitMainMenuController>();

            AddBackdrop(root, withVeins: true);

            // Topo discreto com resolução
            var resMeta = CreateText("ResolutionMeta", root, "1920x1080 · Ecrã Inteiro", 18, UIKitPalette.Gold, TextAlignmentOptions.Right);
            SetAnchors(resMeta.rectTransform, new Vector2(1f, 1f), new Vector2(1f, 1f), new Vector2(-48f, -36f), new Vector2(360f, 34f), new Vector2(1f, 1f));
            ctrl.resolutionMetaText = resMeta;

            // Painel Principal (Esquerda)
            var mainWin = CreateWindowGroup("MainPanel", root, startOpen: true, playAudio: false);
            ctrl.mainPanel = mainWin;
            var leftStack = CreateRect("LeftColumn", mainWin.transform, new Vector2(0f, 0.5f), new Vector2(0f, 0.5f), new Vector2(280f, 0f), new Vector2(440f, 520f));

            var title = CreateText("Title_MOLIMO", leftStack, "MOLIMO", 62, UIKitPalette.Ivory, TextAlignmentOptions.Left, FontStyles.Bold);
            title.characterSpacing = 14f;
            SetAnchors(title.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, -10f), new Vector2(0f, 76f), new Vector2(0.5f, 1f));

            var tagline = CreateText("Tagline", leftStack, "◆  THE ETERNAL LIGHT  ◆", 18, UIKitPalette.Parchment, TextAlignmentOptions.Left);
            tagline.characterSpacing = 5f;
            SetAnchors(tagline.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, -86f), new Vector2(0f, 32f), new Vector2(0.5f, 1f));

            var btnGroup = CreateRect("MenuButtons", leftStack, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, -148f), new Vector2(0f, 340f), new Vector2(0.5f, 1f));
            var vlg = btnGroup.gameObject.AddComponent<VerticalLayoutGroup>();
            vlg.spacing = 12f;
            vlg.childControlWidth = true;
            vlg.childControlHeight = false;
            vlg.childForceExpandWidth = true;

            ctrl.newGameButton  = CreateMenuButton("Btn_NovoJogo",   btnGroup, "Novo Jogo",   false, UIKitSoundId.Enter);
            ctrl.continueButton = CreateMenuButton("Btn_Continuar",  btnGroup, "Continuar",   false, UIKitSoundId.Enter);
            ctrl.settingsButton = CreateMenuButton("Btn_Definicoes", btnGroup, "Definições",  false, UIKitSoundId.Enter);
            ctrl.creditsButton  = CreateMenuButton("Btn_Creditos",   btnGroup, "Créditos",    false, UIKitSoundId.Enter);
            ctrl.quitButton     = CreateMenuButton("Btn_Sair",       btnGroup, "Sair",        true,  UIKitSoundId.Exit);
            ctrl.continueButton.gameObject.SetActive(false);

            // Botão Limpar Saves (canto inferior direito acima do rodapé)
            ctrl.clearSavesButton = CreateOutlineButton("Btn_LimparSaves", mainWin.transform, "Limpar Saves", 180f, 40f, isDanger: true);
            SetAnchors((RectTransform)ctrl.clearSavesButton.transform, new Vector2(1f, 0f), new Vector2(1f, 0f), new Vector2(-48f, 68f), new Vector2(180f, 40f), new Vector2(1f, 0f));
            ctrl.clearSavesButton.gameObject.SetActive(false);

            // Rodapé obrigatório LULUCAGAMEDEV 2027
            var footer = CreateText("Footer", mainWin.transform, "LULUCAGAMEDEV 2027", 15, new Color(0.651f, 0.584f, 0.471f, 0.52f), TextAlignmentOptions.Right);
            footer.characterSpacing = 4f;
            SetAnchors(footer.rectTransform, new Vector2(1f, 0f), new Vector2(1f, 0f), new Vector2(-48f, 26f), new Vector2(360f, 28f), new Vector2(1f, 0f));

            // Painel Save Slots (01..04)
            var slotsWin = CreateWindowGroup("SaveSlotsPanel", root, startOpen: false, playAudio: true);
            ctrl.saveSlotsPanel = slotsWin;
            var slotsCard = CreateSurfacePanel("SlotsCard", slotsWin.transform, new Vector2(960f, 620f));
            var slotsTitle = CreateText("Title", slotsCard, "SELECIONAR SAVE SLOT", 26, UIKitPalette.Champagne, TextAlignmentOptions.Center, FontStyles.Bold);
            SetAnchors(slotsTitle.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, -26f), new Vector2(-60f, 40f), new Vector2(0.5f, 1f));
            AddHairline(slotsCard, new Vector2(0f, 1f), -76f, 60f);

            var slotsStack = CreateRect("SlotsStack", slotsCard, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0f, -4f), new Vector2(820f, 380f));
            var svlg = slotsStack.gameObject.AddComponent<VerticalLayoutGroup>();
            svlg.spacing = 12f;
            svlg.childControlWidth = true;
            svlg.childControlHeight = false;
            svlg.childForceExpandWidth = true;

            for (int i = 1; i <= 4; i++)
            {
                var rowBtn = CreateOutlineButton($"Slot_0{i}", slotsStack, "", 820f, 82f);
                var rowLbl = rowBtn.GetComponentInChildren<TextMeshProUGUI>();
                if (rowLbl != null) Object.DestroyImmediate(rowLbl.gameObject);

                var st = CreateText("SlotTitle", rowBtn.transform, $"SLOT 0{i} · VAZIO", 20, UIKitPalette.Ivory, TextAlignmentOptions.Left, FontStyles.Bold);
                SetAnchors(st.rectTransform, new Vector2(0f, 0.5f), new Vector2(0.75f, 1f), new Vector2(24f, -4f), new Vector2(-24f, -4f), new Vector2(0f, 0.5f));
                var sm = CreateText("SlotMeta", rowBtn.transform, "", 14, UIKitPalette.Sand, TextAlignmentOptions.Left);
                SetAnchors(sm.rectTransform, new Vector2(0f, 0f), new Vector2(0.75f, 0.5f), new Vector2(24f, 4f), new Vector2(-24f, -4f), new Vector2(0f, 0.5f));
                var sp = CreateText("SlotPct", rowBtn.transform, "", 22, UIKitPalette.Champagne, TextAlignmentOptions.Right, FontStyles.Bold);
                SetAnchors(sp.rectTransform, new Vector2(0.78f, 0f), new Vector2(1f, 1f), new Vector2(0f, 0f), new Vector2(-24f, 0f), new Vector2(1f, 0.5f));

                ctrl.slotButtons.Add(rowBtn);
                ctrl.slotTitleTexts.Add(st);
                ctrl.slotMetaTexts.Add(sm);
                ctrl.slotPctTexts.Add(sp);
            }

            ctrl.saveSlotsBackButton = CreateOutlineButton("Btn_Voltar", slotsCard, "Voltar [B]", 180f, 42f);
            SetAnchors((RectTransform)ctrl.saveSlotsBackButton.transform, new Vector2(0f, 0f), new Vector2(0f, 0f), new Vector2(70f, 28f), new Vector2(180f, 42f), new Vector2(0f, 0f));

            // Painel Definições (4 Secções: Controlo, Áudio, Idioma, Ecrã)
            var setWin = CreateWindowGroup("SettingsPanel", root, startOpen: false, playAudio: true);
            ctrl.settingsPanel = setWin;
            var setCard = CreateSurfacePanel("SettingsCard", setWin.transform, new Vector2(1180f, 680f));
            var setTitle = CreateText("Title", setCard, "Definições", 28, UIKitPalette.Champagne, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(setTitle.rectTransform, new Vector2(0f, 1f), new Vector2(0.5f, 1f), new Vector2(40f, -24f), new Vector2(0f, 42f), new Vector2(0f, 1f));
            ctrl.settingsMetaText = CreateText("Meta", setCard, "1920x1080 · Ecrã Inteiro", 16, UIKitPalette.Gold, TextAlignmentOptions.Right);
            SetAnchors(ctrl.settingsMetaText.rectTransform, new Vector2(0.5f, 1f), new Vector2(1f, 1f), new Vector2(-40f, -30f), new Vector2(0f, 34f), new Vector2(1f, 1f));
            AddHairline(setCard, new Vector2(0f, 1f), -76f, 40f);

            string[] navNames = { "Controlo", "Áudio", "Idioma", "Ecrã" };
            var navCol = CreateRect("NavCol", setCard, new Vector2(0f, 0f), new Vector2(0f, 1f), new Vector2(40f, -96f), new Vector2(240f, -180f), new Vector2(0f, 1f));
            var navVlg = navCol.gameObject.AddComponent<VerticalLayoutGroup>();
            navVlg.spacing = 10f;
            navVlg.childControlWidth = true;
            navVlg.childControlHeight = false;
            navVlg.childForceExpandWidth = true;

            for (int i = 0; i < 4; i++)
            {
                ctrl.settingsNavButtons[i] = CreateOutlineButton($"Nav_{navNames[i]}", navCol, navNames[i], 240f, 52f);
                var secPanel = CreateRect($"Section_{navNames[i]}", setCard, new Vector2(0f, 0f), new Vector2(1f, 1f), new Vector2(310f, -96f), new Vector2(-350f, -180f), new Vector2(0f, 1f));
                ctrl.settingsSectionPanels[i] = secPanel.gameObject;
                secPanel.gameObject.SetActive(i == 0);
            }

            // Secção Controlo
            var cText = CreateText("ControlInfo", ctrl.settingsSectionPanels[0].transform,
                "Esquema Ativo: Teclado + Rato / Gamepad (New Input System)\n\n" +
                "• Mover / Navegar: WASD / Setas / D-Pad / Left Stick\n" +
                "• Confirmar: Enter / Gamepad A\n" +
                "• Voltar / Cancelar: Esc / Gamepad B\n" +
                "• Alternar Abas: Q / E / LB / RB\n" +
                "• Ação Rápida / Troca: X    • Rotas / Detalhes: Y\n" +
                "• Mapa: M / Select", 18, UIKitPalette.Parchment, TextAlignmentOptions.TopLeft);
            SetAnchors(cText.rectTransform, Vector2.zero, Vector2.one, new Vector2(20f, -20f), new Vector2(-40f, -40f), new Vector2(0.5f, 0.5f));

            // Secção Áudio
            var aStack = ctrl.settingsSectionPanels[1].gameObject.AddComponent<VerticalLayoutGroup>();
            aStack.spacing = 18f;
            aStack.padding = new RectOffset(16, 16, 16, 16);
            aStack.childControlWidth = true;
            aStack.childControlHeight = false;
            ctrl.mutedToggle  = CreateLabeledToggle("MuteToggle", ctrl.settingsSectionPanels[1].transform, "Silenciar Áudio");
            ctrl.masterSlider = CreateLabeledSlider("MasterSlider", ctrl.settingsSectionPanels[1].transform, "Master", 0f, 100f, 85f, out ctrl.masterValueText);
            ctrl.musicSlider  = CreateLabeledSlider("MusicSlider",  ctrl.settingsSectionPanels[1].transform, "Música", 0f, 100f, 75f, out ctrl.musicValueText);
            ctrl.sfxSlider    = CreateLabeledSlider("SfxSlider",    ctrl.settingsSectionPanels[1].transform, "SFX",    0f, 100f, 85f, out ctrl.sfxValueText);
            ctrl.uiSlider     = CreateLabeledSlider("UiSlider",     ctrl.settingsSectionPanels[1].transform, "UI",     0f, 100f, 85f, out ctrl.uiValueText);

            // Secção Idioma
            var lText = CreateText("LangInfo", ctrl.settingsSectionPanels[2].transform,
                "Idioma: Português (pt-PT)\n\n" +
                "Suporte completo a acentuação portuguesa (á, é, í, ó, ú, ã, õ, ç)\n" +
                "e tipografia Cinzel / Plus Jakarta Sans / JetBrains Mono.", 18, UIKitPalette.Parchment, TextAlignmentOptions.TopLeft);
            SetAnchors(lText.rectTransform, Vector2.zero, Vector2.one, new Vector2(20f, -20f), new Vector2(-40f, -40f), new Vector2(0.5f, 0.5f));

            // Secção Ecrã
            var dStack = ctrl.settingsSectionPanels[3].gameObject.AddComponent<VerticalLayoutGroup>();
            dStack.spacing = 18f;
            dStack.padding = new RectOffset(16, 16, 16, 16);
            dStack.childControlWidth = true;
            dStack.childControlHeight = false;
            var resLbl = CreateText("ResInfo", ctrl.settingsSectionPanels[3].transform, "Resolução Base: 1920 × 1080 (16:9) · Canvas Scaler Match 0.5", 18, UIKitPalette.Ivory, TextAlignmentOptions.Left);
            AddLayoutEl(resLbl.gameObject, 36f);
            ctrl.vsyncToggle = CreateLabeledToggle("VSyncToggle", ctrl.settingsSectionPanels[3].transform, "VSync Ativo");

            ctrl.settingsResetButton = CreateOutlineButton("Btn_Restaurar", setCard, "RESTAURAR", 180f, 44f);
            SetAnchors((RectTransform)ctrl.settingsResetButton.transform, new Vector2(1f, 0f), new Vector2(1f, 0f), new Vector2(-240f, 24f), new Vector2(180f, 44f), new Vector2(1f, 0f));
            ctrl.settingsBackButton = CreateOutlineButton("Btn_VoltarSet", setCard, "VOLTAR", 180f, 44f);
            SetAnchors((RectTransform)ctrl.settingsBackButton.transform, new Vector2(1f, 0f), new Vector2(1f, 0f), new Vector2(-40f, 24f), new Vector2(180f, 44f), new Vector2(1f, 0f));

            // Painel Créditos Editáveis
            var credWin = CreateWindowGroup("CreditsPanel", root, startOpen: false, playAudio: true);
            ctrl.creditsPanel = credWin;
            var credCard = CreateSurfacePanel("CreditsCard", credWin.transform, new Vector2(960f, 520f));
            var credTitle = CreateText("Title", credCard, "CRÉDITOS", 26, UIKitPalette.Champagne, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(credTitle.rectTransform, new Vector2(0f, 1f), new Vector2(0.5f, 1f), new Vector2(40f, -24f), new Vector2(0f, 40f), new Vector2(0f, 1f));
            ctrl.creditsEditButton = CreateOutlineButton("Btn_EditarCred", credCard, "Editar", 140f, 38f);
            SetAnchors((RectTransform)ctrl.creditsEditButton.transform, new Vector2(1f, 1f), new Vector2(1f, 1f), new Vector2(-190f, -24f), new Vector2(140f, 38f), new Vector2(1f, 1f));
            ctrl.creditsEditButtonLabel = ctrl.creditsEditButton.GetComponentInChildren<TextMeshProUGUI>();
            ctrl.creditsBackButton = CreateOutlineButton("Btn_VoltarCred", credCard, "Voltar", 140f, 38f);
            SetAnchors((RectTransform)ctrl.creditsBackButton.transform, new Vector2(1f, 1f), new Vector2(1f, 1f), new Vector2(-40f, -24f), new Vector2(140f, 38f), new Vector2(1f, 1f));
            AddHairline(credCard, new Vector2(0f, 1f), -76f, 40f);

            string[] credLabels = { "PROGRAMAÇÃO", "DIREÇÃO ARTÍSTICA", "MÚSICA & SOM", "AGRADECIMENTOS" };
            string[] credDefaults = { "Luluca GameDev", "Desolate Royal Fantasy", "Molimo Audio Team (3-Sound System)", "Comunidade Molimo" };
            var credGrid = CreateRect("CredGrid", credCard, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0f, -20f), new Vector2(860f, 320f));
            var glg = credGrid.gameObject.AddComponent<GridLayoutGroup>();
            glg.cellSize = new Vector2(415f, 120f);
            glg.spacing = new Vector2(30f, 24f);
            glg.constraint = GridLayoutGroup.Constraint.FixedColumnCount;
            glg.constraintCount = 2;

            for (int i = 0; i < 4; i++)
            {
                var box = CreateRect($"Cred_{i}", credGrid, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);
                var lbl = CreateText("Label", box, credLabels[i], 14, UIKitPalette.Gold, TextAlignmentOptions.Left, FontStyles.Bold);
                SetAnchors(lbl.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, 0f), new Vector2(0f, 26f), new Vector2(0.5f, 1f));
                var inp = CreateInputField($"Input_{i}", box, credDefaults[i], 18);
                SetAnchors((RectTransform)inp.transform, new Vector2(0f, 0f), new Vector2(1f, 1f), new Vector2(0f, -32f), new Vector2(0f, -44f), new Vector2(0.5f, 1f));
                ctrl.creditInputs[i] = inp;
            }

            // Modal Confirmar Sair
            ctrl.quitModal = CreateModalBackdrop("QuitModal", root, new Vector2(560f, 280f), out RectTransform quitCard);
            var qTitle = CreateText("Title", quitCard, "DESEJA SAIR?", 24, UIKitPalette.Champagne, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(qTitle.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(32f, -28f), new Vector2(-64f, 36f), new Vector2(0.5f, 1f));
            var qBody = CreateText("Body", quitCard, "Tem a certeza que deseja sair do MOLIMO — The Eternal Light?", 17, UIKitPalette.Parchment, TextAlignmentOptions.Left);
            SetAnchors(qBody.rectTransform, new Vector2(0f, 0.5f), new Vector2(1f, 0.5f), new Vector2(32f, 4f), new Vector2(-64f, 70f), new Vector2(0.5f, 0.5f));
            ctrl.quitNoButton = CreateOutlineButton("Btn_Nao", quitCard, "Não", 140f, 44f);
            SetAnchors((RectTransform)ctrl.quitNoButton.transform, new Vector2(1f, 0f), new Vector2(1f, 0f), new Vector2(-188f, 28f), new Vector2(140f, 44f), new Vector2(1f, 0f));
            ctrl.quitYesButton = CreateOutlineButton("Btn_ConfirmarSair", quitCard, "Confirmar", 148f, 44f, isDanger: true);
            SetAnchors((RectTransform)ctrl.quitYesButton.transform, new Vector2(1f, 0f), new Vector2(1f, 0f), new Vector2(-32f, 28f), new Vector2(148f, 44f), new Vector2(1f, 0f));

            // Modal Sobrescrever Save
            ctrl.overwriteModal = CreateModalBackdrop("OverwriteModal", root, new Vector2(620f, 300f), out RectTransform ovCard);
            ctrl.overwriteTitleText = CreateText("Title", ovCard, "SLOT 01", 24, UIKitPalette.Champagne, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(ctrl.overwriteTitleText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(32f, -28f), new Vector2(-64f, 36f), new Vector2(0.5f, 1f));
            ctrl.overwriteMetaText = CreateText("Meta", ovCard, "", 16, UIKitPalette.Parchment, TextAlignmentOptions.Left);
            SetAnchors(ctrl.overwriteMetaText.rectTransform, new Vector2(0f, 0.5f), new Vector2(1f, 0.5f), new Vector2(32f, 8f), new Vector2(-64f, 60f), new Vector2(0.5f, 0.5f));
            ctrl.overwriteContinueButton = CreateOutlineButton("Btn_OvCont", ovCard, "Continuar", 160f, 44f, isPrimary: true);
            SetAnchors((RectTransform)ctrl.overwriteContinueButton.transform, new Vector2(0f, 0f), new Vector2(0f, 0f), new Vector2(32f, 28f), new Vector2(160f, 44f), new Vector2(0f, 0f));
            ctrl.overwriteConfirmButton = CreateOutlineButton("Btn_OvSobr", ovCard, "Sobrescrever", 170f, 44f, isDanger: true);
            SetAnchors((RectTransform)ctrl.overwriteConfirmButton.transform, new Vector2(0.5f, 0f), new Vector2(0.5f, 0f), new Vector2(0f, 28f), new Vector2(170f, 44f), new Vector2(0.5f, 0f));
            ctrl.overwriteCloseButton = CreateOutlineButton("Btn_OvFechar", ovCard, "Fechar", 140f, 44f);
            SetAnchors((RectTransform)ctrl.overwriteCloseButton.transform, new Vector2(1f, 0f), new Vector2(1f, 0f), new Vector2(-32f, 28f), new Vector2(140f, 44f), new Vector2(1f, 0f));
        }

        /* ── 02. REGISTO / INSERIR NOME (PORTUGUÊS) ─────────────────────────── */
        private static void BuildRegistration(RectTransform root)
        {
            var ctrl = root.gameObject.AddComponent<UIKitRegistrationController>();
            AddBackdrop(root, withVeins: true);

            var card = CreateSurfacePanel("RegistrationCard", root, new Vector2(1180f, 700f));
            ctrl.tabTitleText = CreateText("TabTitle", card, "INSERIR NOME · SLOT 01", 20, UIKitPalette.Champagne, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(ctrl.tabTitleText.rectTransform, new Vector2(0f, 1f), new Vector2(0.6f, 1f), new Vector2(40f, -20f), new Vector2(0f, 34f), new Vector2(0f, 1f));
            ctrl.charCountText = CreateText("CharCount", card, "0 / 16", 18, UIKitPalette.Champagne, TextAlignmentOptions.Right);
            SetAnchors(ctrl.charCountText.rectTransform, new Vector2(0.6f, 1f), new Vector2(1f, 1f), new Vector2(-40f, -20f), new Vector2(0f, 34f), new Vector2(1f, 1f));
            AddHairline(card, new Vector2(0f, 1f), -64f, 40f);

            var heading = CreateText("Heading", card, "INSERIR NOME", 40, UIKitPalette.Ivory, TextAlignmentOptions.Center, FontStyles.Bold);
            heading.characterSpacing = 10f;
            SetAnchors(heading.rectTransform, new Vector2(0.5f, 1f), new Vector2(0.5f, 1f), new Vector2(0f, -100f), new Vector2(700f, 52f), new Vector2(0.5f, 1f));

            // Campo de texto
            ctrl.nameInput = CreateInputField("NameInput", card, "", 30);
            ctrl.nameInput.textComponent.alignment = TextAlignmentOptions.Center;
            ctrl.nameInput.textComponent.characterSpacing = 6f;
            SetAnchors((RectTransform)ctrl.nameInput.transform, new Vector2(0.5f, 1f), new Vector2(0.5f, 1f), new Vector2(0f, -172f), new Vector2(560f, 68f), new Vector2(0.5f, 1f));

            // Cursor em bloco piscante
            var caretImg = CreateImage("BlockCaret", ctrl.nameInput.transform, UIKitPalette.Champagne);
            SetAnchors(caretImg.rectTransform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), Vector2.zero, new Vector2(18f, 34f));
            ctrl.blockCaret = caretImg;

            // Teclado Virtual QWERTY + — + ENT
            string[][] rows =
            {
                new[] { "Q","W","E","R","T","Y","U","I","O","P" },
                new[] { "A","S","D","F","G","H","J","K","L" },
                new[] { "Z","X","C","V","B","N","M","—","ENT" }
            };

            var kbWrap = CreateRect("VirtualKeyboard", card, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0f, -58f), new Vector2(920f, 250f));
            var kvlg = kbWrap.gameObject.AddComponent<VerticalLayoutGroup>();
            kvlg.spacing = 10f;
            kvlg.childAlignment = TextAnchor.MiddleCenter;
            kvlg.childControlWidth = false;
            kvlg.childControlHeight = false;

            for (int r = 0; r < rows.Length; r++)
            {
                var rowGo = CreateRect($"Row_{r}", kbWrap, Vector2.zero, Vector2.one, Vector2.zero, new Vector2(900f, 68f));
                AddLayoutEl(rowGo.gameObject, 68f, 900f);
                var hlg = rowGo.gameObject.AddComponent<HorizontalLayoutGroup>();
                hlg.spacing = 10f;
                hlg.childAlignment = TextAnchor.MiddleCenter;
                hlg.childControlWidth = false;
                hlg.childControlHeight = false;

                for (int k = 0; k < rows[r].Length; k++)
                {
                    string key = rows[r][k];
                    bool isEnt = key == "ENT";
                    var kBtn = CreateOutlineButton($"Key_{key}", rowGo, key, isEnt ? 128f : 72f, 64f, isPrimary: isEnt);
                    ctrl.keyButtons.Add(kBtn);
                    ctrl.keyValues.Add(key);
                }
            }

            // Ações em Português
            var actRow = CreateRect("Actions", card, new Vector2(0.5f, 0f), new Vector2(0.5f, 0f), new Vector2(0f, 44f), new Vector2(720f, 54f), new Vector2(0.5f, 0f));
            var ahlg = actRow.gameObject.AddComponent<HorizontalLayoutGroup>();
            ahlg.spacing = 18f;
            ahlg.childAlignment = TextAnchor.MiddleCenter;
            ahlg.childControlWidth = false;
            ahlg.childControlHeight = false;

            ctrl.confirmButton = CreateOutlineButton("Btn_Confirmar", actRow, "CONFIRMAR", 210f, 50f, isPrimary: true);
            ctrl.deleteButton  = CreateOutlineButton("Btn_Apagar",    actRow, "APAGAR",    190f, 50f);
            ctrl.cancelButton  = CreateOutlineButton("Btn_Cancelar",  actRow, "CANCELAR",  190f, 50f);
        }

        /* ── 03. CUTSCENE SYSTEM ────────────────────────────────────────────── */
        private static void BuildCutscene(RectTransform root)
        {
            var ctrl = root.gameObject.AddComponent<UIKitCutsceneController>();
            AddBackdrop(root, withVeins: false);

            // Barra superior discreta
            var topBar = CreateImage("TopBar", root, new Color(0.043f, 0.035f, 0.027f, 0.72f));
            SetAnchors(topBar.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), Vector2.zero, new Vector2(0f, 58f), new Vector2(0.5f, 1f));
            ctrl.tabTitleText = CreateText("TabTitle", topBar.transform, "CUTSCENE · SLOT 01", 18, UIKitPalette.Champagne, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(ctrl.tabTitleText.rectTransform, new Vector2(0f, 0f), new Vector2(0.4f, 1f), new Vector2(36f, 0f), new Vector2(0f, 0f), new Vector2(0f, 0.5f));
            ctrl.timerText = CreateText("Timer", topBar.transform, "1.8s / 12s", 18, UIKitPalette.Champagne, TextAlignmentOptions.Right);
            SetAnchors(ctrl.timerText.rectTransform, new Vector2(0.6f, 0f), new Vector2(1f, 1f), new Vector2(-36f, 0f), new Vector2(0f, 0f), new Vector2(1f, 0.5f));

            // Cue label + Controlos
            ctrl.cueLabelText = CreateText("CueLabel", root, "Frame Demo 01 / Sequência Substituível", 15, UIKitPalette.Champagne, TextAlignmentOptions.Left);
            SetAnchors(ctrl.cueLabelText.rectTransform, new Vector2(0f, 1f), new Vector2(0.5f, 1f), new Vector2(40f, -84f), new Vector2(0f, 30f), new Vector2(0f, 1f));

            ctrl.playPauseButton = CreateOutlineButton("Btn_PlayPause", root, "Reproduzir", 160f, 40f);
            SetAnchors((RectTransform)ctrl.playPauseButton.transform, new Vector2(1f, 1f), new Vector2(1f, 1f), new Vector2(-216f, -78f), new Vector2(160f, 40f), new Vector2(1f, 1f));
            ctrl.playPauseLabel = ctrl.playPauseButton.GetComponentInChildren<TextMeshProUGUI>();

            ctrl.skipButton = CreateOutlineButton("Btn_Skip", root, "Saltar ›", 148f, 40f, isPrimary: true);
            SetAnchors((RectTransform)ctrl.skipButton.transform, new Vector2(1f, 1f), new Vector2(1f, 1f), new Vector2(-40f, -78f), new Vector2(148f, 40f), new Vector2(1f, 1f));

            // Caixa de legendas inferior (sem barras de loading)
            var subBg = CreateImage("SubtitleContainer", root, UIKitPalette.SubtitleBg);
            SetAnchors(subBg.rectTransform, new Vector2(0.5f, 0f), new Vector2(0.5f, 0f), new Vector2(0f, 64f), new Vector2(1380f, 92f), new Vector2(0.5f, 0f));
            ctrl.subtitleContainer = subBg.gameObject;
            ctrl.subtitleText = CreateText("SubtitleText", subBg.transform,
                "Onde o sol antigo tombou, apenas as veias de ouro ainda recordam o juramento.",
                24, UIKitPalette.Ivory, TextAlignmentOptions.Center);
            SetAnchors(ctrl.subtitleText.rectTransform, Vector2.zero, Vector2.one, new Vector2(36f, 0f), new Vector2(-72f, 0f));
        }

        /* ── 04. HUD IN-GAME ────────────────────────────────────────────────── */
        private static void BuildHud(RectTransform root)
        {
            var ctrl = root.gameObject.AddComponent<UIKitHudController>();
            AddBackdrop(root, withVeins: false);

            // Indicador discreto topo direito (ESTÁVEL / CRÍTICO)
            ctrl.statusText = CreateText("StatusLabel", root, "ESTÁVEL", 16, UIKitPalette.Champagne, TextAlignmentOptions.Right, FontStyles.Bold);
            ctrl.statusText.characterSpacing = 3f;
            SetAnchors(ctrl.statusText.rectTransform, new Vector2(1f, 1f), new Vector2(1f, 1f), new Vector2(-36f, -28f), new Vector2(220f, 28f), new Vector2(1f, 1f));

            // Cluster compacto outline-free estilo Hyper Light Drifter (canto superior esquerdo)
            var cluster = CreateImage("HudCluster", root, UIKitPalette.HudClusterBg);
            SetAnchors(cluster.rectTransform, new Vector2(0f, 1f), new Vector2(0f, 1f), new Vector2(32f, -32f), new Vector2(304f, 96f), new Vector2(0f, 1f));

            // Retrato Kim
            var portraitBg = CreateImage("PortraitBg", cluster.transform, new Color(0.051f, 0.043f, 0.035f, 0.88f));
            SetAnchors(portraitBg.rectTransform, new Vector2(0f, 0.5f), new Vector2(0f, 0.5f), new Vector2(12f, 0f), new Vector2(72f, 72f), new Vector2(0f, 0.5f));
            ctrl.portraitImage = CreateImage("KimPortrait", portraitBg.transform, Color.white);
            ctrl.portraitImage.sprite = LoadSprite(ArtDir + "/HUD/hud_kim_portrait_demo.png");
            ctrl.portraitImage.preserveAspect = true;
            SetAnchors(ctrl.portraitImage.rectTransform, Vector2.zero, Vector2.one, new Vector2(4f, 4f), new Vector2(-8f, -8f));

            // Coluna Nome + 4 HP + 3 Stamina + 3 XP
            var barsCol = CreateRect("BarsColumn", cluster.transform, new Vector2(0f, 0.5f), new Vector2(1f, 0.5f), new Vector2(98f, 0f), new Vector2(-110f, 74f), new Vector2(0f, 0.5f));
            ctrl.playerNameText = CreateText("PlayerName", barsCol, "KIM", 17, UIKitPalette.Ivory, TextAlignmentOptions.Left, FontStyles.Bold);
            ctrl.playerNameText.characterSpacing = 3f;
            SetAnchors(ctrl.playerNameText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), Vector2.zero, new Vector2(0f, 22f), new Vector2(0.5f, 1f));

            // HP: 4 segmentos com rastro retardado
            for (int i = 0; i < 4; i++)
            {
                float x = i * 44f;
                var track = CreateImage($"HP_Track_{i}", barsCol, UIKitPalette.BarTrackBg);
                SetAnchors(track.rectTransform, new Vector2(0f, 1f), new Vector2(0f, 1f), new Vector2(x, -29f), new Vector2(40f, 14f), new Vector2(0f, 1f));

                var trail = CreateFilledBar($"HP_Trail_{i}", track.transform, UIKitPalette.RubyTrail);
                var fill  = CreateFilledBar($"HP_Fill_{i}",  track.transform, UIKitPalette.Ruby);
                ctrl.hpTrailSegments[i] = trail;
                ctrl.hpSegments[i] = fill;
            }

            // Stamina: 3 micro-blocos menores logo abaixo do HP
            for (int i = 0; i < 3; i++)
            {
                float x = i * 32f;
                var track = CreateImage($"STAM_Track_{i}", barsCol, UIKitPalette.BarTrackBg);
                SetAnchors(track.rectTransform, new Vector2(0f, 1f), new Vector2(0f, 1f), new Vector2(x, -49f), new Vector2(28f, 9f), new Vector2(0f, 1f));
                ctrl.staminaSegments[i] = CreateFilledBar($"STAM_Fill_{i}", track.transform, UIKitPalette.ChampagneStam);
            }

            // XP: 3 micro-blocos menores logo abaixo da Stamina
            for (int i = 0; i < 3; i++)
            {
                float x = i * 32f;
                var track = CreateImage($"XP_Track_{i}", barsCol, UIKitPalette.BarTrackBg);
                SetAnchors(track.rectTransform, new Vector2(0f, 1f), new Vector2(0f, 1f), new Vector2(x, -63f), new Vector2(28f, 6f), new Vector2(0f, 1f));
                ctrl.xpSegments[i] = CreateFilledBar($"XP_Fill_{i}", track.transform, UIKitPalette.Gold);
            }

            // Painel de simulação rápido no canto inferior direito (para testar Lerp/Rastro no Play Mode)
            var simRow = CreateRect("HudSimBar", root, new Vector2(1f, 0f), new Vector2(1f, 0f), new Vector2(-28f, 24f), new Vector2(610f, 44f), new Vector2(1f, 0f));
            var shlg = simRow.gameObject.AddComponent<HorizontalLayoutGroup>();
            shlg.spacing = 8f;
            shlg.childAlignment = TextAnchor.MiddleRight;
            shlg.childControlWidth = false;
            shlg.childControlHeight = false;

            ctrl.damageButton      = CreateOutlineButton("Btn_Dmg",  simRow, "Dano -15",    132f, 38f, isDanger: true);
            ctrl.healButton        = CreateOutlineButton("Btn_Heal", simRow, "Cura +20",    132f, 38f);
            ctrl.staminaCostButton = CreateOutlineButton("Btn_Stam", simRow, "Stamina -25", 152f, 38f);
            ctrl.xpGainButton      = CreateOutlineButton("Btn_Xp",   simRow, "XP +25",      120f, 38f, isPrimary: true);
        }

        /* ── 05. MAPA DO MUNDO · CARTOGRAFIA ────────────────────────────────── */
        private static void BuildWorldMap(RectTransform root)
        {
            var ctrl = root.gameObject.AddComponent<UIKitWorldMapController>();

            AddBackdrop(root, withVeins: true);

            var card = CreateSurfacePanel("WorldMapCard", root, new Vector2(1620f, 860f));
            var tabTitle = CreateText("TabTitle", card, "MAPA DO MUNDO · CARTOGRAFIA", 20, UIKitPalette.Champagne, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(tabTitle.rectTransform, new Vector2(0f, 1f), new Vector2(0.6f, 1f), new Vector2(36f, -20f), new Vector2(0f, 34f), new Vector2(0f, 1f));
            ctrl.tabCodeText = CreateText("TabCode", card, "SEC-01", 18, UIKitPalette.Gold, TextAlignmentOptions.Right);
            SetAnchors(ctrl.tabCodeText.rectTransform, new Vector2(0.6f, 1f), new Vector2(1f, 1f), new Vector2(-36f, -20f), new Vector2(0f, 34f), new Vector2(1f, 1f));
            AddHairline(card, new Vector2(0f, 1f), -64f, 36f);

            // Filtros (Todos / Descoberto / Em Progresso / Bloqueado / Rotas [Y])
            string[] filterLabels = { "Todos", "Descoberto", "Em Progresso", "Bloqueado" };
            var filterRow = CreateRect("FilterRow", card, new Vector2(0f, 1f), new Vector2(0.68f, 1f), new Vector2(36f, -80f), new Vector2(-20f, 40f), new Vector2(0f, 1f));
            var fhlg = filterRow.gameObject.AddComponent<HorizontalLayoutGroup>();
            fhlg.spacing = 8f;
            fhlg.childControlWidth = false;
            fhlg.childControlHeight = false;
            for (int i = 0; i < 4; i++)
                ctrl.filterButtons[i] = CreateOutlineButton($"Filter_{filterLabels[i]}", filterRow, filterLabels[i], 148f, 36f);
            ctrl.routesToggleButton = CreateOutlineButton("Btn_Routes", filterRow, "Rotas [Y]", 132f, 36f);

            ctrl.zoomText = CreateText("ZoomText", card, "Zoom 100%", 15, UIKitPalette.Champagne, TextAlignmentOptions.Right);
            SetAnchors(ctrl.zoomText.rectTransform, new Vector2(0.55f, 1f), new Vector2(0.68f, 1f), new Vector2(-12f, -84f), new Vector2(0f, 32f), new Vector2(1f, 1f));

            // Viewport do mapa com RectMask2D
            var vpImg = CreateImage("MapViewport", card, UIKitPalette.VoidDeep);
            SetAnchors(vpImg.rectTransform, new Vector2(0f, 0f), new Vector2(0.68f, 1f), new Vector2(36f, 84f), new Vector2(-48f, -216f), new Vector2(0f, 0f));
            vpImg.gameObject.AddComponent<RectMask2D>();
            ctrl.mapViewport = vpImg.rectTransform;

            var canvasRt = CreateRect("MapCanvas", vpImg.transform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), Vector2.zero, new Vector2(1000f, 620f));
            ctrl.mapCanvas = canvasRt;

            // Rotas dinâmicas
            var routesGo = CreateRect("Routes", canvasRt, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);
            ctrl.routesContainer = routesGo.gameObject;

            var mapTextAsset = AssetDatabase.LoadAssetAtPath<TextAsset>(DataDir + "/map_regions.json");
            var mapDb = mapTextAsset != null ? JsonUtility.FromJson<UIKitMapDatabase>(mapTextAsset.text) : new UIKitMapDatabase();

            Vector2 ToCanvasPos(float px, float py)
            {
                return new Vector2((px - 50f) * 8.6f, (50f - py) * 5.2f);
            }

            UIKitMapRegionData FindReg(string id)
            {
                return mapDb.regions.Find(r => r.id == id);
            }

            foreach (var rt in mapDb.routes)
            {
                var a = FindReg(rt.from);
                var b = FindReg(rt.to);
                if (a == null || b == null) continue;
                Vector2 pa = ToCanvasPos(a.x, a.y);
                Vector2 pb = ToCanvasPos(b.x, b.y);
                Vector2 diff = pb - pa;
                float dist = diff.magnitude;
                float angle = Mathf.Atan2(diff.y, diff.x) * Mathf.Rad2Deg;

                var line = CreateImage($"Route_{rt.from}_{rt.to}", routesGo, new Color(0.875f, 0.812f, 0.651f, 0.36f));
                line.raycastTarget = false;
                SetAnchors(line.rectTransform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), (pa + pb) * 0.5f, new Vector2(dist, 2f));
                line.rectTransform.localRotation = Quaternion.Euler(0f, 0f, angle);
                ctrl.routeLines.Add(line.rectTransform);
                ctrl.routePairs.Add(rt);
            }

            // Nós SEC-01..SEC-06
            foreach (var reg in mapDb.regions)
            {
                Vector2 pos = ToCanvasPos(reg.x, reg.y);
                var nodeGo = CreateRect($"Node_{reg.id}", canvasRt, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), pos, new Vector2(110f, 64f));
                var nodeBtn = nodeGo.gameObject.AddComponent<Button>();
                var fx = nodeGo.gameObject.AddComponent<UIKitButtonFX>();
                fx.animateScale = true;
                fx.hoverScale = 1.12f;
                fx.clickSound = UIKitSoundId.MapRegionSelect;
                fx.targetBackground = null;
                fx.targetBorder = null;

                var diamond = CreateImage("Diamond", nodeGo, UIKitPalette.ForMapState(reg.state));
                SetAnchors(diamond.rectTransform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0f, 8f), new Vector2(18f, 18f));
                diamond.rectTransform.localRotation = Quaternion.Euler(0f, 0f, 45f);
                nodeBtn.targetGraphic = diamond;

                var label = CreateText("Label", nodeGo, reg.state == "Bloqueado" ? "???" : reg.code, 13, UIKitPalette.ForMapState(reg.state), TextAlignmentOptions.Center, FontStyles.Bold);
                SetAnchors(label.rectTransform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(0f, -18f), new Vector2(110f, 22f));

                if (reg.isKimHere)
                {
                    var pulse = CreateImage("KimPulseRing", canvasRt, new Color(0.902f, 0.827f, 0.639f, 0.55f));
                    pulse.raycastTarget = false;
                    SetAnchors(pulse.rectTransform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), pos + new Vector2(0f, 34f), new Vector2(22f, 22f));
                    pulse.rectTransform.localRotation = Quaternion.Euler(0f, 0f, 45f);
                    ctrl.kimPulseRing = pulse.rectTransform;

                    var kimIcon = CreateImage("KimMarker", canvasRt, Color.white);
                    kimIcon.raycastTarget = false;
                    kimIcon.sprite = LoadSprite(ArtDir + "/Map/map_marker_kim.png");
                    kimIcon.preserveAspect = true;
                    SetAnchors(kimIcon.rectTransform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), pos + new Vector2(0f, 34f), new Vector2(22f, 22f));
                }

                if (reg.hasObjective)
                {
                    var objIcon = CreateImage("ObjectiveMarker", canvasRt, Color.white);
                    objIcon.raycastTarget = false;
                    objIcon.sprite = LoadSprite(ArtDir + "/Map/map_marker_objective.png");
                    objIcon.preserveAspect = true;
                    SetAnchors(objIcon.rectTransform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), pos + new Vector2(36f, 28f), new Vector2(20f, 20f));
                }

                ctrl.nodeButtons.Add(nodeBtn);
                ctrl.nodeDiamonds.Add(diamond);
                ctrl.nodeLabels.Add(label);
                ctrl.nodeRegionIds.Add(reg.id);
            }

            // Rosa dos ventos no canto superior direito do viewport
            var compass = CreateImage("CompassRose", vpImg.transform, new Color(1f, 1f, 1f, 0.78f));
            compass.raycastTarget = false;
            compass.sprite = LoadSprite(ArtDir + "/Map/map_compass_rose_base.png");
            compass.preserveAspect = true;
            SetAnchors(compass.rectTransform, new Vector2(1f, 1f), new Vector2(1f, 1f), new Vector2(-18f, -18f), new Vector2(46f, 46f), new Vector2(1f, 1f));

            // Barra inferior de zoom
            var zoomRow = CreateRect("ZoomRow", card, new Vector2(0f, 0f), new Vector2(0.68f, 0f), new Vector2(36f, 28f), new Vector2(-48f, 42f), new Vector2(0f, 0f));
            var zhlg = zoomRow.gameObject.AddComponent<HorizontalLayoutGroup>();
            zhlg.spacing = 10f;
            zhlg.childControlWidth = false;
            zhlg.childControlHeight = false;
            ctrl.zoomInButton    = CreateOutlineButton("Btn_ZoomIn",    zoomRow, "Zoom +",          120f, 40f);
            ctrl.zoomOutButton   = CreateOutlineButton("Btn_ZoomOut",   zoomRow, "Zoom −",          120f, 40f);
            ctrl.centerKimButton = CreateOutlineButton("Btn_CenterKim", zoomRow, "Centrar em Kim",  180f, 40f);

            // Inspetor lateral direito
            var insp = CreateRect("MapInspector", card, new Vector2(0.68f, 0f), new Vector2(1f, 1f), new Vector2(20f, 28f), new Vector2(-56f, -110f), new Vector2(0f, 0f));
            var ivLine = CreateImage("Divider", insp, UIKitPalette.HairlineBronze);
            SetAnchors(ivLine.rectTransform, new Vector2(0f, 0f), new Vector2(0f, 1f), new Vector2(-18f, 0f), new Vector2(1f, 0f), new Vector2(0f, 0.5f));

            ctrl.inspectorCodeText = CreateText("Code", insp, "SEC-01 · POSIÇÃO ATUAL: KIM", 14, UIKitPalette.SandMuted, TextAlignmentOptions.Left);
            SetAnchors(ctrl.inspectorCodeText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, -8f), new Vector2(0f, 24f), new Vector2(0.5f, 1f));
            ctrl.inspectorNameText = CreateText("Name", insp, "Santuário Exterior", 28, UIKitPalette.Ivory, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(ctrl.inspectorNameText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, -38f), new Vector2(0f, 42f), new Vector2(0.5f, 1f));

            ctrl.inspectorStateDiamond = CreateImage("StateDiamond", insp, UIKitPalette.ChampagneStam);
            SetAnchors(ctrl.inspectorStateDiamond.rectTransform, new Vector2(0f, 1f), new Vector2(0f, 1f), new Vector2(8f, -100f), new Vector2(12f, 12f), new Vector2(0.5f, 0.5f));
            ctrl.inspectorStateDiamond.rectTransform.localRotation = Quaternion.Euler(0f, 0f, 45f);
            ctrl.inspectorStateText = CreateText("StateText", insp, "DESCOBERTO", 15, UIKitPalette.ChampagneStam, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(ctrl.inspectorStateText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(26f, -88f), new Vector2(-26f, 24f), new Vector2(0f, 1f));

            AddHairline(insp, new Vector2(0f, 1f), -130f, 0f);
            var objLbl = CreateText("ObjLabel", insp, "OBJETIVO", 14, UIKitPalette.Gold, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(objLbl.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, -148f), new Vector2(0f, 24f), new Vector2(0.5f, 1f));
            ctrl.inspectorObjectiveText = CreateText("ObjText", insp, "Ativar o monólito central de Molimo", 17, UIKitPalette.Champagne, TextAlignmentOptions.TopLeft);
            SetAnchors(ctrl.inspectorObjectiveText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, -176f), new Vector2(0f, 64f), new Vector2(0.5f, 1f));
            ctrl.inspectorDescText = CreateText("DescText", insp, "", 16, UIKitPalette.Parchment, TextAlignmentOptions.TopLeft);
            SetAnchors(ctrl.inspectorDescText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, -256f), new Vector2(0f, 120f), new Vector2(0.5f, 1f));

            ctrl.focusRegionButton = CreateOutlineButton("Btn_FocusRegion", insp, "Focar Região [A]", 400f, 48f, isPrimary: true);
            SetAnchors((RectTransform)ctrl.focusRegionButton.transform, new Vector2(0f, 0f), new Vector2(1f, 0f), new Vector2(0f, 66f), new Vector2(0f, 48f), new Vector2(0.5f, 0f));
            ctrl.cycleStateButton = CreateOutlineButton("Btn_CycleState", insp, "Alternar Estado [X]", 400f, 48f);
            SetAnchors((RectTransform)ctrl.cycleStateButton.transform, new Vector2(0f, 0f), new Vector2(1f, 0f), new Vector2(0f, 8f), new Vector2(0f, 48f), new Vector2(0.5f, 0f));
        }

        /* ── 06. INVENTÁRIO ─────────────────────────────────────────────────── */
        private static void BuildInventory(RectTransform root)
        {
            var ctrl = root.gameObject.AddComponent<UIKitInventoryController>();
            AddBackdrop(root, withVeins: true);

            var card = CreateSurfacePanel("InventoryCard", root, new Vector2(1580f, 820f));
            var tabTitle = CreateText("TabTitle", card, "INVENTÁRIO · 1920×1080", 20, UIKitPalette.Champagne, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(tabTitle.rectTransform, new Vector2(0f, 1f), new Vector2(0.5f, 1f), new Vector2(36f, -20f), new Vector2(0f, 34f), new Vector2(0f, 1f));
            ctrl.slotsCountText = CreateText("SlotsCount", card, "16 / 20 espaços", 15, UIKitPalette.Gold, TextAlignmentOptions.Center);
            SetAnchors(ctrl.slotsCountText.rectTransform, new Vector2(0.35f, 1f), new Vector2(0.65f, 1f), new Vector2(0f, -20f), new Vector2(0f, 34f), new Vector2(0.5f, 1f));
            ctrl.aurumText = CreateText("AurumBalance", card, "1.450 AURUM", 18, UIKitPalette.Ivory, TextAlignmentOptions.Right, FontStyles.Bold);
            SetAnchors(ctrl.aurumText.rectTransform, new Vector2(0.6f, 1f), new Vector2(1f, 1f), new Vector2(-36f, -20f), new Vector2(0f, 34f), new Vector2(1f, 1f));
            AddHairline(card, new Vector2(0f, 1f), -64f, 36f);

            // Abas de categoria
            string[] cats = { "Todos", "Armas", "Escudos", "Armaduras", "Relíquias", "Consumíveis" };
            var tabRow = CreateRect("CategoryTabs", card, new Vector2(0f, 1f), new Vector2(0.60f, 1f), new Vector2(36f, -82f), new Vector2(-24f, 40f), new Vector2(0f, 1f));
            var thlg = tabRow.gameObject.AddComponent<HorizontalLayoutGroup>();
            thlg.spacing = 6f;
            thlg.childControlWidth = false;
            thlg.childControlHeight = false;
            for (int i = 0; i < cats.Length; i++)
                ctrl.categoryButtons[i] = CreateOutlineButton($"Tab_{cats[i]}", tabRow, cats[i], 138f, 36f);

            // Grelha 5×4 (20 espaços)
            var gridGo = CreateRect("ItemGrid", card, new Vector2(0f, 0f), new Vector2(0.60f, 1f), new Vector2(36f, 40f), new Vector2(-48f, -190f), new Vector2(0f, 0f));
            var glg = gridGo.gameObject.AddComponent<GridLayoutGroup>();
            glg.cellSize = new Vector2(158f, 134f);
            glg.spacing = new Vector2(12f, 12f);
            glg.constraint = GridLayoutGroup.Constraint.FixedColumnCount;
            glg.constraintCount = 5;

            for (int i = 0; i < 20; i++)
            {
                var slotBorder = CreateImage($"Slot_{i}", gridGo, UIKitPalette.HairlineBronze);
                var slotBg = CreateImage("Bg", slotBorder.transform, UIKitPalette.Basalt);
                SetAnchors(slotBg.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, new Vector2(-2f, -2f));
                var btn = slotBorder.gameObject.AddComponent<Button>();
                btn.targetGraphic = slotBg;
                var fx = slotBorder.gameObject.AddComponent<UIKitButtonFX>();
                fx.targetBackground = slotBg;
                fx.targetBorder = slotBorder;
                fx.hoverScale = 1.04f;

                var icon = CreateImage("Icon", slotBg.transform, Color.white);
                icon.preserveAspect = true;
                SetAnchors(icon.rectTransform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), Vector2.zero, new Vector2(68f, 68f));

                var qty = CreateText("Qty", slotBg.transform, "", 16, UIKitPalette.Champagne, TextAlignmentOptions.Right, FontStyles.Bold);
                SetAnchors(qty.rectTransform, new Vector2(0.5f, 0f), new Vector2(1f, 0f), new Vector2(-8f, 6f), new Vector2(0f, 24f), new Vector2(1f, 0f));

                var empty = CreateText("EmptyDiamond", slotBg.transform, "◇", 20, new Color(0.478f, 0.369f, 0.231f, 0.35f), TextAlignmentOptions.Center);
                SetAnchors(empty.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);

                ctrl.slotButtons.Add(btn);
                ctrl.slotBorderImages.Add(slotBorder);
                ctrl.slotIconImages.Add(icon);
                ctrl.slotQtyTexts.Add(qty);
                ctrl.slotEmptyDiamonds.Add(empty);
            }

            // Inspetor Lateral
            var insp = CreateRect("Inspector", card, new Vector2(0.60f, 0f), new Vector2(1f, 1f), new Vector2(24f, 40f), new Vector2(-60f, -128f), new Vector2(0f, 0f));
            var vLine = CreateImage("VLine", insp, UIKitPalette.HairlineBronze);
            SetAnchors(vLine.rectTransform, new Vector2(0f, 0f), new Vector2(0f, 1f), new Vector2(-20f, 0f), new Vector2(1f, 0f), new Vector2(0f, 0.5f));

            var iconBox = CreateImage("IconBox", insp, UIKitPalette.Void);
            SetAnchors(iconBox.rectTransform, new Vector2(0f, 1f), new Vector2(0f, 1f), new Vector2(0f, -10f), new Vector2(96f, 96f), new Vector2(0f, 1f));
            ctrl.inspectorIcon = CreateImage("InspIcon", iconBox.transform, Color.white);
            ctrl.inspectorIcon.preserveAspect = true;
            SetAnchors(ctrl.inspectorIcon.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, new Vector2(-18f, -18f));

            ctrl.inspectorNameText = CreateText("Name", insp, "Lâmina da Aurora", 24, UIKitPalette.Ivory, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(ctrl.inspectorNameText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(114f, -10f), new Vector2(-114f, 32f), new Vector2(0f, 1f));
            ctrl.inspectorMetaText = CreateText("Meta", insp, "Armas · Sagrado", 16, UIKitPalette.Gold, TextAlignmentOptions.Left);
            SetAnchors(ctrl.inspectorMetaText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(114f, -46f), new Vector2(-114f, 24f), new Vector2(0f, 1f));
            ctrl.inspectorValueText = CreateText("Value", insp, "Valor: 680 Aurum", 15, UIKitPalette.Parchment, TextAlignmentOptions.Left);
            SetAnchors(ctrl.inspectorValueText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(114f, -74f), new Vector2(-114f, 24f), new Vector2(0f, 1f));

            ctrl.inspectorDescText = CreateText("Desc", insp, "", 16, UIKitPalette.Parchment, TextAlignmentOptions.TopLeft);
            SetAnchors(ctrl.inspectorDescText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, -128f), new Vector2(0f, 110f), new Vector2(0.5f, 1f));
            AddHairline(insp, new Vector2(0f, 1f), -250f, 0f);
            ctrl.inspectorStatsText = CreateText("Stats", insp, "", 16, UIKitPalette.Sand, TextAlignmentOptions.TopLeft);
            SetAnchors(ctrl.inspectorStatsText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, -268f), new Vector2(0f, 150f), new Vector2(0.5f, 1f));

            var actRow = CreateRect("Actions", insp, new Vector2(0f, 0f), new Vector2(1f, 0f), new Vector2(0f, 52f), new Vector2(0f, 48f), new Vector2(0.5f, 0f));
            var ahlg = actRow.gameObject.AddComponent<HorizontalLayoutGroup>();
            ahlg.spacing = 10f;
            ahlg.childControlWidth = false;
            ahlg.childControlHeight = false;
            ctrl.primaryActionButton = CreateOutlineButton("Btn_Equipar", actRow, "Equipar", 168f, 44f, isPrimary: true);
            ctrl.primaryActionLabel = ctrl.primaryActionButton.GetComponentInChildren<TextMeshProUGUI>();
            ctrl.detailsButton = CreateOutlineButton("Btn_Detalhes", actRow, "Detalhes [Y]", 168f, 44f);
            ctrl.discardButton = CreateOutlineButton("Btn_Descartar", actRow, "Descartar [X]", 176f, 44f, isDanger: true);

            ctrl.feedbackText = CreateText("Feedback", insp, "", 15, UIKitPalette.Champagne, TextAlignmentOptions.Left);
            SetAnchors(ctrl.feedbackText.rectTransform, new Vector2(0f, 0f), new Vector2(1f, 0f), new Vector2(0f, 10f), new Vector2(0f, 32f), new Vector2(0.5f, 0f));
        }

        /* ── 07. EQUIPAMENTO ────────────────────────────────────────────────── */
        private static void BuildEquipment(RectTransform root)
        {
            var ctrl = root.gameObject.AddComponent<UIKitEquipmentController>();
            AddBackdrop(root, withVeins: true);

            var card = CreateSurfacePanel("EquipmentCard", root, new Vector2(1580f, 820f));
            var tabTitle = CreateText("TabTitle", card, "EQUIPAMENTO · KIM", 20, UIKitPalette.Champagne, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(tabTitle.rectTransform, new Vector2(0f, 1f), new Vector2(0.5f, 1f), new Vector2(36f, -20f), new Vector2(0f, 34f), new Vector2(0f, 1f));
            ctrl.hpHeaderText = CreateText("HpHeader", card, "KIM · 78/100 PV", 16, UIKitPalette.Champagne, TextAlignmentOptions.Right);
            SetAnchors(ctrl.hpHeaderText.rectTransform, new Vector2(0.5f, 1f), new Vector2(1f, 1f), new Vector2(-36f, -20f), new Vector2(0f, 34f), new Vector2(1f, 1f));
            AddHairline(card, new Vector2(0f, 1f), -64f, 36f);

            // Área esquerda: Escudo | Silhueta + Sacola | Arma Principal + 4 Stats
            var leftArea = CreateRect("LeftArea", card, new Vector2(0f, 0f), new Vector2(0.62f, 1f), new Vector2(36f, 40f), new Vector2(-48f, -120f), new Vector2(0f, 0f));

            // Diagrama central da Guardiã
            var diagram = CreateImage("GuardianDiagram", leftArea, Color.white);
            diagram.sprite = LoadSprite(ArtDir + "/Ornaments/equip_guardian_diagram.png");
            diagram.preserveAspect = true;
            SetAnchors(diagram.rectTransform, new Vector2(0.5f, 0.58f), new Vector2(0.5f, 0.58f), Vector2.zero, new Vector2(260f, 340f));
            var guardianLbl = CreateText("GuardianLabel", leftArea, "KIM · GUARDIÃ", 14, UIKitPalette.Sand, TextAlignmentOptions.Center, FontStyles.Bold);
            guardianLbl.characterSpacing = 3f;
            SetAnchors(guardianLbl.rectTransform, new Vector2(0.5f, 0.58f), new Vector2(0.5f, 0.58f), new Vector2(0f, -188f), new Vector2(280f, 24f));

            // Escudo Ancestral (esquerda)
            ctrl.shieldSlotButton = CreateEquipSlot("Slot_Shield", leftArea, new Vector2(-270f, 80f), "ESCUDO ANCESTRAL", null, out ctrl.shieldBorder, out ctrl.shieldIcon, out _);
            // Arma Principal (direita)
            ctrl.weaponSlotButton = CreateEquipSlot("Slot_Weapon", leftArea, new Vector2(270f, 80f), "ARMA PRINCIPAL", null, out ctrl.weaponBorder, out ctrl.weaponIcon, out _);
            // Sacola (centro inferior)
            ctrl.bagSlotButton = CreateEquipSlot("Slot_Bag", leftArea, new Vector2(0f, -155f), "SACOLA", LoadSprite(ArtDir + "/Equipment/icon_bag_pouch.jpg"), out ctrl.bagBorder, out _, out ctrl.bagCountText);

            // 4 Cards de Stats
            var statsRow = CreateRect("StatsRow", leftArea, new Vector2(0f, 0f), new Vector2(1f, 0f), new Vector2(0f, 10f), new Vector2(0f, 92f), new Vector2(0.5f, 0f));
            var stgl = statsRow.gameObject.AddComponent<HorizontalLayoutGroup>();
            stgl.spacing = 12f;
            stgl.childControlWidth = true;
            stgl.childControlHeight = true;
            stgl.childForceExpandWidth = true;
            ctrl.attackValueText  = CreateMetricCard("Stat_Atk",   statsRow, "Ataque",   "48",    UIKitPalette.Ivory);
            ctrl.blockValueText   = CreateMetricCard("Stat_Block", statsRow, "Bloqueio", "62",    UIKitPalette.Ivory);
            ctrl.healthValueText  = CreateMetricCard("Stat_Hp",    statsRow, "Saúde",    "78 PV", UIKitPalette.Ivory);
            ctrl.agilityValueText = CreateMetricCard("Stat_Agil",  statsRow, "Agil.",    "118%",  UIKitPalette.Champagne);

            // Inspetor lateral
            var insp = CreateRect("Inspector", card, new Vector2(0.62f, 0f), new Vector2(1f, 1f), new Vector2(24f, 40f), new Vector2(-60f, -120f), new Vector2(0f, 0f));
            var vLine = CreateImage("VLine", insp, UIKitPalette.HairlineBronze);
            SetAnchors(vLine.rectTransform, new Vector2(0f, 0f), new Vector2(0f, 1f), new Vector2(-20f, 0f), new Vector2(1f, 0f), new Vector2(0f, 0.5f));

            ctrl.inspectorTitleText = CreateText("InspTitle", insp, "ENCAIXE: ARMA PRINCIPAL", 15, UIKitPalette.Gold, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(ctrl.inspectorTitleText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, -8f), new Vector2(0f, 26f), new Vector2(0.5f, 1f));

            var iconBox = CreateImage("IconBox", insp, UIKitPalette.Void);
            SetAnchors(iconBox.rectTransform, new Vector2(0f, 1f), new Vector2(0f, 1f), new Vector2(0f, -48f), new Vector2(82f, 82f), new Vector2(0f, 1f));
            ctrl.inspectorIcon = CreateImage("Icon", iconBox.transform, Color.white);
            ctrl.inspectorIcon.preserveAspect = true;
            SetAnchors(ctrl.inspectorIcon.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, new Vector2(-14f, -14f));

            ctrl.inspectorNameText = CreateText("Name", insp, "Lâmina da Aurora", 22, UIKitPalette.Ivory, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(ctrl.inspectorNameText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(98f, -52f), new Vector2(-98f, 30f), new Vector2(0f, 1f));
            ctrl.inspectorMetaText = CreateText("Meta", insp, "Sagrado", 15, UIKitPalette.Gold, TextAlignmentOptions.Left);
            SetAnchors(ctrl.inspectorMetaText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(98f, -86f), new Vector2(-98f, 24f), new Vector2(0f, 1f));
            ctrl.inspectorDescText = CreateText("Desc", insp, "", 15, UIKitPalette.Parchment, TextAlignmentOptions.TopLeft);
            SetAnchors(ctrl.inspectorDescText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, -144f), new Vector2(0f, 92f), new Vector2(0.5f, 1f));

            ctrl.quickSwapButton = CreateOutlineButton("Btn_QuickSwap", insp, "Troca Rápida [X]", 220f, 42f, isPrimary: true);
            SetAnchors((RectTransform)ctrl.quickSwapButton.transform, new Vector2(0f, 1f), new Vector2(0f, 1f), new Vector2(0f, -244f), new Vector2(220f, 42f), new Vector2(0f, 1f));
            ctrl.primaryActionButton = CreateOutlineButton("Btn_BagAction", insp, "Abrir Carta", 240f, 42f, isPrimary: true);
            SetAnchors((RectTransform)ctrl.primaryActionButton.transform, new Vector2(0f, 1f), new Vector2(0f, 1f), new Vector2(0f, -244f), new Vector2(240f, 42f), new Vector2(0f, 1f));
            ctrl.primaryActionLabel = ctrl.primaryActionButton.GetComponentInChildren<TextMeshProUGUI>();
            ctrl.primaryActionButton.gameObject.SetActive(false);

            AddHairline(insp, new Vector2(0f, 1f), -306f, 0f);
            var altList = CreateRect("AltList", insp, new Vector2(0f, 0f), new Vector2(1f, 1f), new Vector2(0f, 46f), new Vector2(0f, -370f), new Vector2(0.5f, 0f));
            var avlg = altList.gameObject.AddComponent<VerticalLayoutGroup>();
            avlg.spacing = 10f;
            avlg.childControlWidth = true;
            avlg.childControlHeight = false;

            for (int i = 0; i < 4; i++)
            {
                var row = CreateOutlineButton($"Alt_{i}", altList, "", 480f, 62f);
                var oldLbl = row.GetComponentInChildren<TextMeshProUGUI>();
                if (oldLbl != null) Object.DestroyImmediate(oldLbl.gameObject);
                var ic = CreateImage("Icon", row.transform, Color.white);
                ic.preserveAspect = true;
                SetAnchors(ic.rectTransform, new Vector2(0f, 0.5f), new Vector2(0f, 0.5f), new Vector2(14f, 0f), new Vector2(36f, 36f), new Vector2(0f, 0.5f));
                var nm = CreateText("Name", row.transform, "", 16, UIKitPalette.Ivory, TextAlignmentOptions.Left, FontStyles.Bold);
                SetAnchors(nm.rectTransform, new Vector2(0f, 0.5f), new Vector2(1f, 1f), new Vector2(62f, -2f), new Vector2(-74f, -4f), new Vector2(0f, 0.5f));
                var mt = CreateText("Meta", row.transform, "", 13, UIKitPalette.Sand, TextAlignmentOptions.Left);
                SetAnchors(mt.rectTransform, new Vector2(0f, 0f), new Vector2(1f, 0.5f), new Vector2(62f, 2f), new Vector2(-74f, -4f), new Vector2(0f, 0.5f));

                ctrl.altButtons.Add(row);
                ctrl.altIcons.Add(ic);
                ctrl.altNames.Add(nm);
                ctrl.altMetas.Add(mt);
            }

            ctrl.noticeText = CreateText("Notice", insp, "", 14, UIKitPalette.Champagne, TextAlignmentOptions.Left);
            SetAnchors(ctrl.noticeText.rectTransform, new Vector2(0f, 0f), new Vector2(1f, 0f), new Vector2(0f, 8f), new Vector2(0f, 32f), new Vector2(0.5f, 0f));

            // Modal da Carta
            ctrl.letterModal = CreateModalBackdrop("LetterModal", root, new Vector2(620f, 820f), out RectTransform letterCard);
            ctrl.letterFullImage = CreateImage("LetterImage", letterCard, Color.white);
            ctrl.letterFullImage.sprite = LoadSprite(ArtDir + "/Equipment/letter_for_kim.jpg");
            ctrl.letterFullImage.preserveAspect = true;
            SetAnchors(ctrl.letterFullImage.rectTransform, Vector2.zero, Vector2.one, new Vector2(0f, 24f), new Vector2(-48f, -110f));
            ctrl.letterZoomButton = ctrl.letterFullImage.gameObject.AddComponent<Button>();
            ctrl.letterZoomButton.targetGraphic = ctrl.letterFullImage;
            ctrl.letterCloseButton = CreateOutlineButton("Btn_FecharCarta", letterCard, "Fechar Carta [B]", 220f, 44f);
            SetAnchors((RectTransform)ctrl.letterCloseButton.transform, new Vector2(0.5f, 0f), new Vector2(0.5f, 0f), new Vector2(0f, 18f), new Vector2(220f, 44f), new Vector2(0.5f, 0f));
        }

        /* ── 08. LOJA · RELICÁRIO DO NÔMADE ─────────────────────────────────── */
        private static void BuildShop(RectTransform root)
        {
            var ctrl = root.gameObject.AddComponent<UIKitShopController>();
            AddBackdrop(root, withVeins: true);

            var card = CreateSurfacePanel("ShopCard", root, new Vector2(1580f, 820f));
            var tabTitle = CreateText("TabTitle", card, "LOJA · RELICÁRIO DO NÔMADE", 20, UIKitPalette.Champagne, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(tabTitle.rectTransform, new Vector2(0f, 1f), new Vector2(0.6f, 1f), new Vector2(36f, -20f), new Vector2(0f, 34f), new Vector2(0f, 1f));
            ctrl.balanceHeaderText = CreateText("AurumHeader", card, "1450 AURUM", 18, UIKitPalette.Ivory, TextAlignmentOptions.Right, FontStyles.Bold);
            SetAnchors(ctrl.balanceHeaderText.rectTransform, new Vector2(0.6f, 1f), new Vector2(1f, 1f), new Vector2(-36f, -20f), new Vector2(0f, 34f), new Vector2(1f, 1f));
            AddHairline(card, new Vector2(0f, 1f), -64f, 36f);

            var merch = CreateText("Merchant", card, "Comerciante das Ruínas de Solis", 18, UIKitPalette.Ivory, TextAlignmentOptions.Left);
            SetAnchors(merch.rectTransform, new Vector2(0f, 1f), new Vector2(0.4f, 1f), new Vector2(36f, -84f), new Vector2(0f, 32f), new Vector2(0f, 1f));
            ctrl.buyTabButton  = CreateOutlineButton("Tab_Comprar", card, "Comprar", 142f, 36f);
            SetAnchors((RectTransform)ctrl.buyTabButton.transform,  new Vector2(0.58f, 1f), new Vector2(0.58f, 1f), new Vector2(-154f, -80f), new Vector2(142f, 36f), new Vector2(1f, 1f));
            ctrl.sellTabButton = CreateOutlineButton("Tab_Vender",  card, "Vender",  142f, 36f);
            SetAnchors((RectTransform)ctrl.sellTabButton.transform, new Vector2(0.58f, 1f), new Vector2(0.58f, 1f), new Vector2(0f, -80f),    new Vector2(142f, 36f), new Vector2(1f, 1f));

            // Lista de 8 linhas
            var rowsWrap = CreateRect("CatalogRows", card, new Vector2(0f, 0f), new Vector2(0.58f, 1f), new Vector2(36f, 34f), new Vector2(-36f, -166f), new Vector2(0f, 0f));
            var rvlg = rowsWrap.gameObject.AddComponent<VerticalLayoutGroup>();
            rvlg.spacing = 8f;
            rvlg.childControlWidth = true;
            rvlg.childControlHeight = false;

            for (int i = 0; i < 8; i++)
            {
                var rowBorder = CreateImage($"ShopRow_{i}", rowsWrap, UIKitPalette.HairlineBronze);
                AddLayoutEl(rowBorder.gameObject, 70f);
                var rowBg = CreateImage("Bg", rowBorder.transform, UIKitPalette.Basalt);
                SetAnchors(rowBg.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, new Vector2(-2f, -2f));
                var btn = rowBorder.gameObject.AddComponent<Button>();
                btn.targetGraphic = rowBg;
                var fx = rowBorder.gameObject.AddComponent<UIKitButtonFX>();
                fx.targetBackground = rowBg;
                fx.targetBorder = rowBorder;
                fx.animateScale = false;

                var ic = CreateImage("Icon", rowBg.transform, Color.white);
                ic.preserveAspect = true;
                SetAnchors(ic.rectTransform, new Vector2(0f, 0.5f), new Vector2(0f, 0.5f), new Vector2(16f, 0f), new Vector2(40f, 40f), new Vector2(0f, 0.5f));
                var tt = CreateText("Title", rowBg.transform, "", 17, UIKitPalette.Ivory, TextAlignmentOptions.Left, FontStyles.Bold);
                SetAnchors(tt.rectTransform, new Vector2(0f, 0.5f), new Vector2(0.75f, 1f), new Vector2(70f, -2f), new Vector2(-70f, -4f), new Vector2(0f, 0.5f));
                var mt = CreateText("Meta", rowBg.transform, "", 13, UIKitPalette.Sand, TextAlignmentOptions.Left);
                SetAnchors(mt.rectTransform, new Vector2(0f, 0f), new Vector2(0.75f, 0.5f), new Vector2(70f, 2f), new Vector2(-70f, -4f), new Vector2(0f, 0.5f));
                var pr = CreateText("Price", rowBg.transform, "", 20, UIKitPalette.Champagne, TextAlignmentOptions.Right, FontStyles.Bold);
                SetAnchors(pr.rectTransform, new Vector2(0.78f, 0f), new Vector2(1f, 1f), new Vector2(0f, 0f), new Vector2(-18f, 0f), new Vector2(1f, 0.5f));

                ctrl.rowButtons.Add(btn);
                ctrl.rowBorders.Add(rowBorder);
                ctrl.rowIcons.Add(ic);
                ctrl.rowTitleTexts.Add(tt);
                ctrl.rowMetaTexts.Add(mt);
                ctrl.rowPriceTexts.Add(pr);
            }

            // Inspetor de Transação
            var insp = CreateRect("ShopInspector", card, new Vector2(0.58f, 0f), new Vector2(1f, 1f), new Vector2(30f, 34f), new Vector2(-66f, -124f), new Vector2(0f, 0f));
            var vLine = CreateImage("VLine", insp, UIKitPalette.HairlineBronze);
            SetAnchors(vLine.rectTransform, new Vector2(0f, 0f), new Vector2(0f, 1f), new Vector2(-18f, 0f), new Vector2(1f, 0f), new Vector2(0f, 0.5f));

            var iconBox = CreateImage("IconBox", insp, UIKitPalette.Void);
            SetAnchors(iconBox.rectTransform, new Vector2(0f, 1f), new Vector2(0f, 1f), new Vector2(0f, -16f), new Vector2(90f, 90f), new Vector2(0f, 1f));
            ctrl.inspectorIcon = CreateImage("Icon", iconBox.transform, Color.white);
            ctrl.inspectorIcon.preserveAspect = true;
            SetAnchors(ctrl.inspectorIcon.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, new Vector2(-16f, -16f));

            ctrl.inspectorNameText = CreateText("Name", insp, "Lâmina da Aurora", 24, UIKitPalette.Ivory, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(ctrl.inspectorNameText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(108f, -24f), new Vector2(-108f, 34f), new Vector2(0f, 1f));
            ctrl.inspectorMetaText = CreateText("Meta", insp, "Armas · Sagrado", 16, UIKitPalette.Gold, TextAlignmentOptions.Left);
            SetAnchors(ctrl.inspectorMetaText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(108f, -62f), new Vector2(-108f, 26f), new Vector2(0f, 1f));
            ctrl.inspectorDescText = CreateText("Desc", insp, "", 16, UIKitPalette.Parchment, TextAlignmentOptions.TopLeft);
            SetAnchors(ctrl.inspectorDescText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, -130f), new Vector2(0f, 120f), new Vector2(0.5f, 1f));

            AddHairline(insp, new Vector2(0f, 1f), -268f, 0f);
            var balLbl = CreateText("BalanceAfterLbl", insp, "Saldo após operação", 16, UIKitPalette.Sand, TextAlignmentOptions.Left);
            SetAnchors(balLbl.rectTransform, new Vector2(0f, 1f), new Vector2(0.6f, 1f), new Vector2(0f, -288f), new Vector2(0f, 30f), new Vector2(0f, 1f));
            ctrl.balanceAfterText = CreateText("BalanceAfterVal", insp, "770 Aurum", 18, UIKitPalette.Champagne, TextAlignmentOptions.Right, FontStyles.Bold);
            SetAnchors(ctrl.balanceAfterText.rectTransform, new Vector2(0.55f, 1f), new Vector2(1f, 1f), new Vector2(0f, -288f), new Vector2(0f, 30f), new Vector2(1f, 1f));

            ctrl.transactButton = CreateOutlineButton("Btn_Transact", insp, "Comprar (680 Aurum)", 420f, 52f, isPrimary: true);
            SetAnchors((RectTransform)ctrl.transactButton.transform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, -342f), new Vector2(0f, 52f), new Vector2(0.5f, 1f));
            ctrl.transactButtonLabel = ctrl.transactButton.GetComponentInChildren<TextMeshProUGUI>();

            ctrl.noticeText = CreateText("Notice", insp, "", 15, UIKitPalette.Champagne, TextAlignmentOptions.TopLeft);
            SetAnchors(ctrl.noticeText.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(0f, -412f), new Vector2(0f, 64f), new Vector2(0.5f, 1f));
        }

        /* ── 09. SOUND KIT & MIXER UI ───────────────────────────────────────── */
        private static void BuildSoundKit(RectTransform root)
        {
            var ctrl = root.gameObject.AddComponent<UIKitSoundKitController>();
            AddBackdrop(root, withVeins: true);

            // Esquerda: MOLIMO_UI_SOUNDKIT
            var leftCard = CreateSurfacePanel("SoundKitCard", root, new Vector2(760f, 560f));
            leftCard.anchoredPosition = new Vector2(-395f, 0f);
            var lt = CreateText("Title", leftCard, "MOLIMO_UI_SOUNDKIT", 20, UIKitPalette.Champagne, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(lt.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(32f, -20f), new Vector2(-64f, 34f), new Vector2(0.5f, 1f));
            AddHairline(leftCard, new Vector2(0f, 1f), -64f, 32f);

            var list = CreateRect("SoundsList", leftCard, new Vector2(0f, 0f), new Vector2(1f, 1f), new Vector2(32f, 32f), new Vector2(-64f, -120f), new Vector2(0.5f, 0f));
            var vlg = list.gameObject.AddComponent<VerticalLayoutGroup>();
            vlg.spacing = 16f;
            vlg.childControlWidth = true;
            vlg.childControlHeight = false;

            ctrl.playSelectButton = CreateSoundRow(list, "UI_Select", "Mono · 75ms · Navegação / foco / hover", out ctrl.selectCardBorder);
            ctrl.playEnterButton  = CreateSoundRow(list, "UI_Enter",  "Estéreo · 185ms · Confirmar / inserir letra / aplicar", out ctrl.enterCardBorder);
            ctrl.playExitButton   = CreateSoundRow(list, "UI_Exit",   "Mono · 165ms · Cancelar / Voltar / Apagar / erro", out ctrl.exitCardBorder);

            // Direita: MIXER UI
            var rightCard = CreateSurfacePanel("MixerCard", root, new Vector2(680f, 560f));
            rightCard.anchoredPosition = new Vector2(380f, 0f);
            var rt = CreateText("Title", rightCard, "MIXER UI", 20, UIKitPalette.Champagne, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(rt.rectTransform, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(32f, -20f), new Vector2(-64f, 34f), new Vector2(0.5f, 1f));
            AddHairline(rightCard, new Vector2(0f, 1f), -64f, 32f);

            var mRow = CreateRect("Metrics", rightCard, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(32f, -86f), new Vector2(-64f, 88f), new Vector2(0.5f, 1f));
            var mhlg = mRow.gameObject.AddComponent<HorizontalLayoutGroup>();
            mhlg.spacing = 12f;
            mhlg.childControlWidth = true;
            mhlg.childControlHeight = true;
            mhlg.childForceExpandWidth = true;
            CreateMetricCard("M_Wavs",  mRow, "WAVs",   "3",     UIKitPalette.Champagne);
            CreateMetricCard("M_Rate",  mRow, "Taxa",   "48kHz", UIKitPalette.Ivory);
            CreateMetricCard("M_Trans", mRow, "Trans.", "0 Som", UIKitPalette.ChampagneStam);

            var slStack = CreateRect("Sliders", rightCard, new Vector2(0f, 1f), new Vector2(1f, 1f), new Vector2(32f, -210f), new Vector2(-64f, 200f), new Vector2(0.5f, 1f));
            var svlg = slStack.gameObject.AddComponent<VerticalLayoutGroup>();
            svlg.spacing = 24f;
            svlg.childControlWidth = true;
            svlg.childControlHeight = false;
            ctrl.masterSlider = CreateLabeledSlider("MasterVol", slStack, "Master Volume", 0f, 1f, 0.85f, out ctrl.masterValueText);
            ctrl.uiSlider     = CreateLabeledSlider("UiVol",     slStack, "UI Volume",     0f, 1f, 0.85f, out ctrl.uiValueText);

            ctrl.muteToggleButton = CreateOutlineButton("Btn_Mute", rightCard, "Áudio Ativo (Silenciar)", 616f, 50f);
            SetAnchors((RectTransform)ctrl.muteToggleButton.transform, new Vector2(0.5f, 0f), new Vector2(0.5f, 0f), new Vector2(0f, 44f), new Vector2(616f, 50f), new Vector2(0.5f, 0f));
            ctrl.muteToggleLabel = ctrl.muteToggleButton.GetComponentInChildren<TextMeshProUGUI>();
        }

        /* ── UI FACTORY HELPERS ─────────────────────────────────────────────── */
        private static void AddBackdrop(RectTransform root, bool withVeins)
        {
            var bg = CreateImage("Backdrop_Ruins", root, Color.white);
            bg.sprite = LoadSprite(ArtDir + "/Backgrounds/desolate_solar_ruins_bg.png");
            bg.raycastTarget = false;
            SetAnchors(bg.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);

            var tint = CreateImage("Backdrop_Tint", root, new Color(0.043f, 0.035f, 0.027f, 0.56f));
            tint.raycastTarget = false;
            SetAnchors(tint.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);

            if (withVeins)
            {
                var veins = CreateImage("Backdrop_Veins", root, new Color(1f, 1f, 1f, 0.055f));
                veins.sprite = LoadSprite(ArtDir + "/Veins/veins_kingdom_tile.png");
                veins.type = Image.Type.Tiled;
                veins.raycastTarget = false;
                SetAnchors(veins.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);
            }
        }

        private static UIKitWindowTransition CreateWindowGroup(string name, Transform parent, bool startOpen, bool playAudio)
        {
            var rt = CreateRect(name, parent, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);
            rt.gameObject.AddComponent<CanvasGroup>();
            var wt = rt.gameObject.AddComponent<UIKitWindowTransition>();
            wt.startOpen = startOpen;
            wt.playAudio = playAudio;
            return wt;
        }

        private static RectTransform CreateSurfacePanel(string name, Transform parent, Vector2 size)
        {
            var border = CreateImage(name, parent, UIKitPalette.HairlineGold);
            SetAnchors(border.rectTransform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), Vector2.zero, size);
            var fill = CreateImage("Surface", border.transform, new Color(0.078f, 0.067f, 0.055f, 0.96f));
            SetAnchors(fill.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, new Vector2(-2f, -2f));
            return border.rectTransform;
        }

        private static UIKitWindowTransition CreateModalBackdrop(string name, Transform parent, Vector2 cardSize, out RectTransform cardRt)
        {
            var bd = CreateImage(name, parent, UIKitPalette.ModalBackdrop);
            SetAnchors(bd.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);
            bd.gameObject.AddComponent<CanvasGroup>();
            var wt = bd.gameObject.AddComponent<UIKitWindowTransition>();
            wt.startOpen = false;
            wt.playAudio = true;
            cardRt = CreateSurfacePanel("ModalCard", bd.transform, cardSize);
            return wt;
        }

        private static void AddHairline(Transform parent, Vector2 anchorY, float yOffset, float sidePad)
        {
            var line = CreateImage("Hairline", parent, UIKitPalette.HairlineBronze);
            line.raycastTarget = false;
            SetAnchors(line.rectTransform, new Vector2(0f, anchorY.y), new Vector2(1f, anchorY.y), new Vector2(0f, yOffset), new Vector2(-sidePad * 2f, 1f), new Vector2(0.5f, 0.5f));
        }

        private static Button CreateMenuButton(string name, Transform parent, string label, bool isDanger, UIKitSoundId clickSound)
        {
            var btn = CreateOutlineButton(name, parent, label, 440f, 56f, isDanger: isDanger);
            var fx = btn.GetComponent<UIKitButtonFX>();
            if (fx != null) fx.clickSound = clickSound;
            var txt = btn.GetComponentInChildren<TextMeshProUGUI>();
            if (txt != null)
            {
                txt.alignment = TextAlignmentOptions.Left;
                txt.fontSize = 20f;
                txt.margin = new Vector4(24f, 0f, 0f, 0f);
            }
            return btn;
        }

        private static Button CreateOutlineButton(string name, Transform parent, string label, float width, float height, bool isPrimary = false, bool isDanger = false)
        {
            Color borderNorm = isDanger ? UIKitPalette.Danger : (isPrimary ? UIKitPalette.Gold : UIKitPalette.HairlineBronze);
            Color borderHover = isDanger ? UIKitPalette.RubyHighlight : UIKitPalette.ChampagneWarm;
            Color bgNorm = isPrimary ? new Color(0.145f, 0.114f, 0.075f, 0.96f) : UIKitPalette.Basalt;
            Color bgHover = isDanger ? new Color(0.24f, 0.09f, 0.09f, 0.96f) : UIKitPalette.Umbra;
            Color txtNorm = isDanger ? UIKitPalette.RubyHighlight : (isPrimary ? UIKitPalette.ChampagneBright : UIKitPalette.Ivory);

            var borderImg = CreateImage(name, parent, borderNorm);
            SetAnchors(borderImg.rectTransform, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), Vector2.zero, new Vector2(width, height));
            AddLayoutEl(borderImg.gameObject, height, width);

            var bgImg = CreateImage("Bg", borderImg.transform, bgNorm);
            SetAnchors(bgImg.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, new Vector2(-2f, -2f));

            var btn = borderImg.gameObject.AddComponent<Button>();
            btn.targetGraphic = bgImg;

            var tmp = CreateText("Label", bgImg.transform, label, 16, txtNorm, TextAlignmentOptions.Center, FontStyles.Bold);
            SetAnchors(tmp.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);

            var fx = borderImg.gameObject.AddComponent<UIKitButtonFX>();
            fx.targetBackground = bgImg;
            fx.targetBorder = borderImg;
            fx.targetLabel = tmp;
            fx.SetColors(bgNorm, bgHover, borderNorm, borderHover, txtNorm, UIKitPalette.ChampagneBright);
            fx.clickSound = isDanger ? UIKitSoundId.Exit : (isPrimary ? UIKitSoundId.Enter : UIKitSoundId.Click);
            return btn;
        }

        private static Button CreateEquipSlot(string name, Transform parent, Vector2 pos, string caption, Sprite initialIcon, out Image border, out Image icon, out TextMeshProUGUI badgeText)
        {
            var wrap = CreateRect(name, parent, new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), pos, new Vector2(120f, 134f));
            border = CreateImage("Border", wrap, UIKitPalette.Gold);
            SetAnchors(border.rectTransform, new Vector2(0.5f, 1f), new Vector2(0.5f, 1f), Vector2.zero, new Vector2(96f, 96f), new Vector2(0.5f, 1f));
            var bg = CreateImage("Bg", border.transform, UIKitPalette.Basalt);
            SetAnchors(bg.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, new Vector2(-2f, -2f));

            var btn = border.gameObject.AddComponent<Button>();
            btn.targetGraphic = bg;
            var fx = border.gameObject.AddComponent<UIKitButtonFX>();
            fx.targetBackground = bg;
            fx.targetBorder = border;

            icon = CreateImage("Icon", bg.transform, Color.white);
            icon.sprite = initialIcon;
            icon.enabled = initialIcon != null;
            icon.preserveAspect = true;
            SetAnchors(icon.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, new Vector2(-18f, -18f));

            badgeText = CreateText("Badge", bg.transform, "", 16, UIKitPalette.Champagne, TextAlignmentOptions.Right, FontStyles.Bold);
            SetAnchors(badgeText.rectTransform, new Vector2(0.5f, 0f), new Vector2(1f, 0f), new Vector2(-6f, 4f), new Vector2(0f, 22f), new Vector2(1f, 0f));

            var cap = CreateText("Caption", wrap, caption, 11, UIKitPalette.Sand, TextAlignmentOptions.Center, FontStyles.Bold);
            SetAnchors(cap.rectTransform, new Vector2(0f, 0f), new Vector2(1f, 0f), new Vector2(0f, 0f), new Vector2(40f, 30f), new Vector2(0.5f, 0f));
            return btn;
        }

        private static Button CreateSoundRow(Transform parent, string title, string desc, out Image border)
        {
            border = CreateImage($"Row_{title}", parent, UIKitPalette.HairlineBronze);
            AddLayoutEl(border.gameObject, 126f);
            var bg = CreateImage("Bg", border.transform, UIKitPalette.Obsidian);
            SetAnchors(bg.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, new Vector2(-2f, -2f));

            var t = CreateText("Title", bg.transform, title, 20, UIKitPalette.Champagne, TextAlignmentOptions.Left, FontStyles.Bold);
            SetAnchors(t.rectTransform, new Vector2(0f, 0.5f), new Vector2(0.72f, 1f), new Vector2(24f, -8f), new Vector2(0f, -8f), new Vector2(0f, 0.5f));
            var d = CreateText("Desc", bg.transform, desc, 15, UIKitPalette.Ivory, TextAlignmentOptions.Left);
            SetAnchors(d.rectTransform, new Vector2(0f, 0f), new Vector2(0.72f, 0.5f), new Vector2(24f, 8f), new Vector2(0f, -8f), new Vector2(0f, 0.5f));

            var btn = CreateOutlineButton($"Btn_Listen_{title}", bg.transform, "Ouvir", 140f, 44f, isPrimary: true);
            SetAnchors((RectTransform)btn.transform, new Vector2(1f, 0.5f), new Vector2(1f, 0.5f), new Vector2(-24f, 0f), new Vector2(140f, 44f), new Vector2(1f, 0.5f));
            return btn;
        }

        private static TextMeshProUGUI CreateMetricCard(string name, Transform parent, string label, string value, Color valueColor)
        {
            var bg = CreateImage(name, parent, UIKitPalette.Obsidian);
            var border = CreateImage("Border", bg.transform, UIKitPalette.HairlineBronze);
            border.raycastTarget = false;
            SetAnchors(border.rectTransform, new Vector2(0f, 0f), new Vector2(1f, 0f), Vector2.zero, new Vector2(0f, 1f), new Vector2(0.5f, 0f));

            var l = CreateText("Label", bg.transform, label.ToUpperInvariant(), 12, UIKitPalette.Sand, TextAlignmentOptions.Center, FontStyles.Bold);
            SetAnchors(l.rectTransform, new Vector2(0f, 0.55f), new Vector2(1f, 1f), Vector2.zero, Vector2.zero);
            var v = CreateText("Value", bg.transform, value, 24, valueColor, TextAlignmentOptions.Center, FontStyles.Bold);
            SetAnchors(v.rectTransform, new Vector2(0f, 0f), new Vector2(1f, 0.62f), Vector2.zero, Vector2.zero);
            return v;
        }

        private static Slider CreateLabeledSlider(string name, Transform parent, string label, float min, float max, float defaultVal, out TextMeshProUGUI valText)
        {
            var row = CreateRect(name, parent, Vector2.zero, Vector2.one, Vector2.zero, new Vector2(600f, 52f));
            AddLayoutEl(row.gameObject, 52f);

            var lbl = CreateText("Label", row, label, 17, UIKitPalette.Parchment, TextAlignmentOptions.Left);
            SetAnchors(lbl.rectTransform, new Vector2(0f, 0.5f), new Vector2(0.7f, 1f), Vector2.zero, Vector2.zero);
            valText = CreateText("Val", row, max > 1f ? $"{Mathf.RoundToInt(defaultVal)}%" : $"{Mathf.RoundToInt(defaultVal * 100f)}%", 16, UIKitPalette.Champagne, TextAlignmentOptions.Right, FontStyles.Bold);
            SetAnchors(valText.rectTransform, new Vector2(0.7f, 0.5f), new Vector2(1f, 1f), Vector2.zero, Vector2.zero);

            var slGo = CreateRect("Slider", row, new Vector2(0f, 0f), new Vector2(1f, 0.45f), Vector2.zero, Vector2.zero);
            var track = CreateImage("Background", slGo, UIKitPalette.Stone);
            SetAnchors(track.rectTransform, new Vector2(0f, 0.5f), new Vector2(1f, 0.5f), Vector2.zero, new Vector2(0f, 6f));

            var fillArea = CreateRect("Fill Area", slGo, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);
            var fill = CreateImage("Fill", fillArea, UIKitPalette.Gold);
            SetAnchors(fill.rectTransform, new Vector2(0f, 0.5f), new Vector2(0f, 0.5f), Vector2.zero, new Vector2(0f, 6f));

            var handleArea = CreateRect("Handle Slide Area", slGo, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);
            var handle = CreateImage("Handle", handleArea, UIKitPalette.ChampagneBright);
            SetAnchors(handle.rectTransform, new Vector2(0f, 0.5f), new Vector2(0f, 0.5f), Vector2.zero, new Vector2(16f, 16f));

            var slider = slGo.gameObject.AddComponent<Slider>();
            slider.fillRect = fill.rectTransform;
            slider.handleRect = handle.rectTransform;
            slider.targetGraphic = handle;
            slider.minValue = min;
            slider.maxValue = max;
            slider.value = defaultVal;
            return slider;
        }

        private static Toggle CreateLabeledToggle(string name, Transform parent, string label)
        {
            var row = CreateRect(name, parent, Vector2.zero, Vector2.one, Vector2.zero, new Vector2(600f, 44f));
            AddLayoutEl(row.gameObject, 44f);
            var lbl = CreateText("Label", row, label, 17, UIKitPalette.Parchment, TextAlignmentOptions.Left);
            SetAnchors(lbl.rectTransform, new Vector2(0f, 0f), new Vector2(0.8f, 1f), Vector2.zero, Vector2.zero);

            var bg = CreateImage("Background", row, UIKitPalette.Stone);
            SetAnchors(bg.rectTransform, new Vector2(1f, 0.5f), new Vector2(1f, 0.5f), new Vector2(-18f, 0f), new Vector2(32f, 32f), new Vector2(1f, 0.5f));
            var check = CreateImage("Checkmark", bg.transform, UIKitPalette.Gold);
            SetAnchors(check.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, new Vector2(-10f, -10f));

            var toggle = row.gameObject.AddComponent<Toggle>();
            toggle.targetGraphic = bg;
            toggle.graphic = check;
            return toggle;
        }

        private static TMP_InputField CreateInputField(string name, Transform parent, string defaultText, float fontSize)
        {
            var bg = CreateImage(name, parent, UIKitPalette.Void);
            var border = CreateImage("BottomLine", bg.transform, UIKitPalette.Gold);
            border.raycastTarget = false;
            SetAnchors(border.rectTransform, new Vector2(0f, 0f), new Vector2(1f, 0f), Vector2.zero, new Vector2(0f, 2f), new Vector2(0.5f, 0f));

            var textArea = CreateRect("Text Area", bg.transform, Vector2.zero, Vector2.one, Vector2.zero, new Vector2(-24f, -10f));
            textArea.gameObject.AddComponent<RectMask2D>();
            var tmp = CreateText("Text", textArea, defaultText, fontSize, UIKitPalette.Ivory, TextAlignmentOptions.Left);
            SetAnchors(tmp.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);

            var inp = bg.gameObject.AddComponent<TMP_InputField>();
            inp.textViewport = textArea;
            inp.textComponent = tmp;
            inp.text = defaultText;
            inp.caretColor = UIKitPalette.Champagne;
            return inp;
        }

        private static Image CreateFilledBar(string name, Transform parent, Color color)
        {
            var img = CreateImage(name, parent, color);
            img.sprite = _whiteSprite;
            img.type = Image.Type.Filled;
            img.fillMethod = Image.FillMethod.Horizontal;
            img.fillOrigin = (int)Image.OriginHorizontal.Left;
            img.fillAmount = 1f;
            img.raycastTarget = false;
            SetAnchors(img.rectTransform, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);
            return img;
        }

        private static Image CreateImage(string name, Transform parent, Color color)
        {
            var go = new GameObject(name, typeof(RectTransform), typeof(CanvasRenderer), typeof(Image));
            go.transform.SetParent(parent, false);
            var img = go.GetComponent<Image>();
            img.color = color;
            return img;
        }

        private static TextMeshProUGUI CreateText(string name, Transform parent, string text, float size, Color color, TextAlignmentOptions align, FontStyles style = FontStyles.Normal)
        {
            var go = new GameObject(name, typeof(RectTransform), typeof(CanvasRenderer), typeof(TextMeshProUGUI));
            go.transform.SetParent(parent, false);
            var tmp = go.GetComponent<TextMeshProUGUI>();
            tmp.text = text;
            tmp.fontSize = size;
            tmp.color = color;
            tmp.alignment = align;
            tmp.fontStyle = style;
            tmp.raycastTarget = false;
            tmp.textWrappingMode = TextWrappingModes.Normal;
            return tmp;
        }

        private static RectTransform CreateRect(string name, Transform parent, Vector2 anchorMin, Vector2 anchorMax, Vector2 anchoredPos, Vector2 sizeDelta, Vector2? pivot = null)
        {
            var go = new GameObject(name, typeof(RectTransform));
            go.transform.SetParent(parent, false);
            var rt = go.GetComponent<RectTransform>();
            rt.anchorMin = anchorMin;
            rt.anchorMax = anchorMax;
            if (pivot.HasValue) rt.pivot = pivot.Value;
            rt.anchoredPosition = anchoredPos;
            rt.sizeDelta = sizeDelta;
            return rt;
        }

        private static void SetAnchors(RectTransform rt, Vector2 anchorMin, Vector2 anchorMax, Vector2 anchoredPos, Vector2 sizeDelta, Vector2? pivot = null)
        {
            rt.anchorMin = anchorMin;
            rt.anchorMax = anchorMax;
            if (pivot.HasValue) rt.pivot = pivot.Value;
            rt.anchoredPosition = anchoredPos;
            rt.sizeDelta = sizeDelta;
        }

        private static void AddLayoutEl(GameObject go, float height, float width = -1f)
        {
            var le = go.AddComponent<LayoutElement>();
            le.preferredHeight = height;
            le.minHeight = height;
            if (width > 0f)
            {
                le.preferredWidth = width;
                le.minWidth = width;
            }
        }
    }
}
