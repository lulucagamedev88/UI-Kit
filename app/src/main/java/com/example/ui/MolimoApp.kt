package com.example.ui

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.R
import com.example.audio.UiAudioId
import com.example.data.SectionView
import com.example.ui.components.ArchitecturalTabButton
import com.example.ui.components.BackdropTone
import com.example.ui.components.ButtonSigil
import com.example.ui.components.ButtonVariant
import com.example.ui.components.DesolateBackdrop
import com.example.ui.components.MolimoButton
import com.example.ui.components.MolimoDivider
import com.example.ui.components.MolimoPanel
import com.example.ui.components.PanelTier
import com.example.ui.components.VeinsOverlay
import com.example.ui.screens.CutsceneSystemScreen
import com.example.ui.screens.EquipmentScreen
import com.example.ui.screens.HudScreen
import com.example.ui.screens.InventoryScreen
import com.example.ui.screens.MainMenuScreen
import com.example.ui.screens.PaletteAndSystemScreen
import com.example.ui.screens.PlayerRegistrationScreen
import com.example.ui.screens.ShopScreen
import com.example.ui.screens.SoundKitScreen
import com.example.ui.screens.TransitionCanvasScreen
import com.example.ui.screens.UnityPackageHubScreen
import com.example.ui.screens.WorldMapScreen
import com.example.ui.theme.CinzelFontFamily
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.ui.theme.MolimoColors
import kotlinx.coroutines.launch

private val REVIEW_PILLARS = listOf(
    "hud" to "01. HUD & Diálogo sobre o cenário atmosférico desolado",
    "inventory" to "02. Inventário leve com contornos finos de 1px",
    "equipment" to "03. Silhueta da Guardiã e encaixes de Equipamento",
    "shop" to "04. Loja minimalista e Janela de Confirmação",
    "palette" to "05. Cutscene System (sem barras de loading visíveis)",
    "borders" to "06. Artfact The Veins restaurado & botões de silhueta"
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MolimoApp(viewModel: MolimoViewModel) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    val scrollState = rememberScrollState()
    val tabScrollState = rememberScrollState()
    val scope = rememberCoroutineScope()

    BackHandler(enabled = state.activeView != SectionView.MAIN_MENU && !state.reviewModalOpen) {
        viewModel.playUi(UiAudioId.EXIT)
        viewModel.selectView(SectionView.MAIN_MENU)
        scope.launch { scrollState.animateScrollTo(0) }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(MolimoColors.Void)
    ) {
        if (state.showVeins) {
            VeinsOverlay(
                opacity = 0.075f,
                modifier = Modifier.fillMaxSize()
            )
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .windowInsetsPadding(WindowInsets.safeDrawing)
        ) {
            // Sticky Obsidian Header Bar
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(MolimoColors.Void.copy(alpha = 0.94f))
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = stringResource(id = R.string.app_name),
                    fontFamily = CinzelFontFamily,
                    fontWeight = FontWeight.Bold,
                    fontSize = 20.sp,
                    letterSpacing = 4.5.sp,
                    color = MolimoColors.Ivory,
                    modifier = Modifier
                        .clickable {
                            viewModel.playUi(UiAudioId.SELECT)
                            viewModel.selectView(SectionView.ALL)
                            scope.launch { scrollState.animateScrollTo(0) }
                        }
                        .padding(vertical = 8.dp, horizontal = 4.dp)
                )

                MolimoButton(
                    text = stringResource(id = R.string.action_validate),
                    variant = ButtonVariant.PRIMARY,
                    sigil = ButtonSigil.DIAMOND,
                    compact = true,
                    modifier = Modifier.testTag("validate_package_button"),
                    onClick = {
                        viewModel.playUi(UiAudioId.ENTER)
                        viewModel.setReviewModalOpen(true)
                    }
                )
            }
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(1.dp)
                    .background(MolimoColors.Bronze.copy(alpha = 0.35f))
            )

            // Main scrollable workspace
            Column(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .verticalScroll(scrollState)
                    .padding(horizontal = 16.dp, vertical = 14.dp)
                    .navigationBarsPadding(),
                verticalArrangement = Arrangement.spacedBy(20.dp)
            ) {
                // Hero Art Direction Banner
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .border(1.dp, MolimoColors.Gold.copy(alpha = 0.45f))
                ) {
                    DesolateBackdrop(
                        tone = BackdropTone.AMBIENT,
                        alignRight = true,
                        modifier = Modifier.matchParentSize()
                    )
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 18.dp, vertical = 18.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = "MOLIMO",
                            fontFamily = CinzelFontFamily,
                            fontWeight = FontWeight.Bold,
                            fontSize = 26.sp,
                            letterSpacing = 6.5.sp,
                            color = MolimoColors.Ivory
                        )
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Box(Modifier.width(20.dp).height(1.dp).background(MolimoColors.Gold.copy(alpha = 0.6f)))
                            Text("◆", color = MolimoColors.Champagne, fontSize = 7.sp)
                            Text(
                                text = stringResource(id = R.string.brand_subtitle),
                                fontFamily = CinzelFontFamily,
                                fontSize = 10.sp,
                                letterSpacing = 2.5.sp,
                                color = MolimoColors.Parchment
                            )
                            Text("◆", color = MolimoColors.Champagne, fontSize = 7.sp)
                            Box(Modifier.width(20.dp).height(1.dp).background(MolimoColors.Gold.copy(alpha = 0.6f)))
                        }
                        Text(
                            text = stringResource(id = R.string.brand_tagline),
                            fontFamily = CinzelFontFamily,
                            fontSize = 10.sp,
                            letterSpacing = 1.6.sp,
                            color = MolimoColors.Champagne
                        )
                        Text(
                            text = "UI_Kit_Molimo_LulucaGamedev · 107 PNG · 11 .anim · 3 WAV · 71 C# · 3 Scenes · 15 Prefabs",
                            fontFamily = JetBrainsMonoFontFamily,
                            fontSize = 10.sp,
                            color = MolimoColors.Sand
                        )
                    }
                }

                // Workspace Toolbar: Tabs + Veins/Grid toggles
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .horizontalScroll(tabScrollState),
                        horizontalArrangement = Arrangement.spacedBy(2.dp)
                    ) {
                        SectionView.entries.forEach { tab ->
                            ArchitecturalTabButton(
                                text = tab.label,
                                active = state.activeView == tab,
                                onClick = {
                                    viewModel.playUi(UiAudioId.SELECT)
                                    viewModel.selectView(tab)
                                }
                            )
                        }
                    }

                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        ArchitecturalTabButton(
                            text = if (state.showVeins) "The Veins: Ativas" else "The Veins: Ocultas",
                            active = state.showVeins,
                            onClick = {
                                viewModel.playUi(UiAudioId.SELECT)
                                viewModel.toggleVeins()
                            }
                        )
                        ArchitecturalTabButton(
                            text = if (state.showGrid) "Ocultar Grade" else "Inspecionar Grade",
                            active = state.showGrid,
                            onClick = {
                                viewModel.playUi(UiAudioId.SELECT)
                                viewModel.toggleGrid()
                            }
                        )
                    }
                    Box(Modifier.fillMaxWidth().height(1.dp).background(MolimoColors.Bronze.copy(alpha = 0.28f)))
                }

                // Active Modules
                val showAll = state.activeView == SectionView.ALL

                if (showAll || state.activeView == SectionView.MAIN_MENU) {
                    MainMenuScreen(
                        showGrid = state.showGrid,
                        showVeins = state.showVeins,
                        saveSlots = state.saveSlots,
                        activeSlotId = state.activeSlotId,
                        settings = state.settings,
                        onUpdateSettings = viewModel::updateSettings,
                        onSelectEmptySlotForNewGame = { slotId ->
                            viewModel.setActiveSlot(slotId)
                            viewModel.selectView(SectionView.REGISTRATION)
                        },
                        onOverwriteSlotForNewGame = { slotId ->
                            viewModel.setActiveSlot(slotId)
                            viewModel.selectView(SectionView.REGISTRATION)
                        },
                        onContinueFromSlot = { slotId ->
                            viewModel.setActiveSlot(slotId)
                            viewModel.selectView(SectionView.HUD)
                        },
                        onSeedDemoSave = viewModel::seedDemoSave,
                        onClearAllSaves = viewModel::clearAllSaves,
                        onPlaySound = { viewModel.playUi(it) }
                    )
                }

                if (showAll || state.activeView == SectionView.REGISTRATION) {
                    PlayerRegistrationScreen(
                        showGrid = state.showGrid,
                        showVeins = state.showVeins,
                        activeSlotId = state.activeSlotId,
                        sessionPlayerName = state.sessionPlayerName,
                        hasActiveSave = state.sessionHasSave,
                        onBackToMainMenu = { viewModel.selectView(SectionView.MAIN_MENU) },
                        onConfirmNewGame = { name, slotId ->
                            viewModel.saveIntoSlot(name, slotId)
                            viewModel.selectView(SectionView.CUTSCENE)
                        },
                        onContinueExisting = { viewModel.selectView(SectionView.HUD) },
                        onPlaySound = { viewModel.playUi(it) }
                    )
                }

                if (showAll || state.activeView == SectionView.CUTSCENE) {
                    CutsceneSystemScreen(
                        showGrid = state.showGrid,
                        showVeins = state.showVeins,
                        activePlayerName = state.sessionPlayerName,
                        activeSlotId = state.activeSlotId,
                        audioManager = viewModel.audio,
                        onCompleteToGameplay = { viewModel.selectView(SectionView.HUD) },
                        onPlaySound = { viewModel.playUi(it) }
                    )
                }

                if (showAll || state.activeView == SectionView.WORLD_MAP) {
                    WorldMapScreen(
                        showGrid = state.showGrid,
                        showVeins = state.showVeins,
                        onPlaySound = { viewModel.playUi(it) }
                    )
                }

                if (showAll || state.activeView == SectionView.TRANSITIONS) {
                    TransitionCanvasScreen(
                        showGrid = state.showGrid,
                        showVeins = state.showVeins
                    )
                }

                if (showAll || state.activeView == SectionView.SOUND_KIT) {
                    SoundKitScreen(
                        showVeins = state.showVeins,
                        muted = state.soundKitMuted,
                        onUpdateAudio = viewModel::updateAudioQuick,
                        onPlaySound = { id, gain -> viewModel.playUi(id, gain) }
                    )
                }

                if (showAll || state.activeView == SectionView.UNITY) {
                    UnityPackageHubScreen(
                        showVeins = state.showVeins,
                        onPlaySound = { viewModel.playUi(it) }
                    )
                }

                if (showAll || state.activeView == SectionView.HUD) {
                    HudScreen(
                        showGrid = state.showGrid,
                        showVeins = state.showVeins,
                        activePlayerName = state.sessionPlayerName,
                        onPlaySound = { viewModel.playUi(it) }
                    )
                }

                if (showAll || state.activeView == SectionView.INVENTORY) {
                    InventoryScreen(
                        showGrid = state.showGrid,
                        showVeins = state.showVeins,
                        onPlaySound = { viewModel.playUi(it) }
                    )
                }

                if (showAll || state.activeView == SectionView.EQUIPMENT) {
                    EquipmentScreen(
                        showGrid = state.showGrid,
                        showVeins = state.showVeins,
                        onPlaySound = { viewModel.playUi(it) }
                    )
                }

                if (showAll || state.activeView == SectionView.SHOP) {
                    ShopScreen(
                        showGrid = state.showGrid,
                        showVeins = state.showVeins,
                        onPlaySound = { viewModel.playUi(it) }
                    )
                }

                if (showAll || state.activeView == SectionView.SYSTEM) {
                    PaletteAndSystemScreen(
                        showGrid = state.showGrid,
                        showVeins = state.showVeins,
                        onPlaySound = { viewModel.playUi(it) }
                    )
                }

                // Quiet Footer
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 12.dp, bottom = 18.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Box(Modifier.fillMaxWidth().height(1.dp).background(MolimoColors.Bronze.copy(alpha = 0.28f)))
                    Spacer(Modifier.height(6.dp))
                    Text(
                        text = "MOLIMO — A Luz Eterna · Unity 6.5 UI Kit (MolimoByLulucaGameDev)",
                        fontFamily = CinzelFontFamily,
                        fontSize = 10.sp,
                        letterSpacing = 1.2.sp,
                        color = MolimoColors.Parchment
                    )
                    Text(
                        text = "Desolate Futuristic Fantasy · Artfact The Veins · Cutscene System",
                        fontSize = 11.sp,
                        color = MolimoColors.Sand
                    )
                }
            }
        }
    }

    // Art Direction Checklist Modal
    if (state.reviewModalOpen) {
        Dialog(onDismissRequest = { viewModel.setReviewModalOpen(false) }) {
            MolimoPanel(tier = PanelTier.ANCESTRAL, tabTitle = "VALIDAÇÃO", showVeins = state.showVeins) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "CHECKLIST ARTÍSTICA",
                            fontFamily = CinzelFontFamily,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 14.sp,
                            letterSpacing = 1.6.sp,
                            color = MolimoColors.Champagne
                        )
                        ArchitecturalTabButton("Fechar", active = false, onClick = {
                            viewModel.playUi(UiAudioId.EXIT)
                            viewModel.setReviewModalOpen(false)
                        })
                    }
                    MolimoDivider()
                    Text(
                        text = "Valide os seis pilares da identidade visual Desolate Futuristic Fantasy — Minimalist Royal UI:",
                        fontSize = 12.sp,
                        color = MolimoColors.Parchment
                    )

                    REVIEW_PILLARS.forEach { (key, label) ->
                        val checked = state.approvedPillars[key] ?: false
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    viewModel.playUi(UiAudioId.SELECT)
                                    viewModel.togglePillar(key)
                                }
                                .padding(vertical = 8.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(label, fontSize = 11.sp, color = MolimoColors.Ivory, modifier = Modifier.weight(1f).padding(end = 8.dp))
                            Text(
                                text = if (checked) "APROVADO" else "REVER",
                                fontFamily = CinzelFontFamily,
                                fontSize = 9.sp,
                                letterSpacing = 1.2.sp,
                                color = if (checked) MolimoColors.ApprovedText else MolimoColors.Sand,
                                modifier = Modifier
                                    .background(if (checked) MolimoColors.ApprovedBg.copy(alpha = 0.85f) else Color.Transparent)
                                    .border(1.dp, if (checked) MolimoColors.ApprovedBorder else MolimoColors.Earth)
                                    .padding(horizontal = 8.dp, vertical = 4.dp)
                            )
                        }
                        Box(Modifier.fillMaxWidth().height(1.dp).background(MolimoColors.Bronze.copy(alpha = 0.2f)))
                    }

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                        MolimoButton("Fechar", compact = true, onClick = {
                            viewModel.playUi(UiAudioId.EXIT)
                            viewModel.setReviewModalOpen(false)
                        })
                        Spacer(Modifier.width(8.dp))
                        MolimoButton(
                            text = "Concluir",
                            compact = true,
                            variant = ButtonVariant.PRIMARY,
                            sigil = ButtonSigil.DIAMOND,
                            onClick = {
                                viewModel.playUi(UiAudioId.ENTER)
                                viewModel.setReviewModalOpen(false)
                            }
                        )
                    }
                }
            }
        }
    }
}
