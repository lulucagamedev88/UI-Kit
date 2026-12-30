package com.example.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.R
import com.example.audio.UiAudioId
import com.example.data.DisplayMode
import com.example.data.DisplayResolution
import com.example.data.MolimoCatalog
import com.example.data.MolimoSettingsState
import com.example.data.SaveSlotData
import com.example.data.formatPlaytime
import com.example.ui.components.ArchitecturalTabButton
import com.example.ui.components.BackdropTone
import com.example.ui.components.ButtonSigil
import com.example.ui.components.ButtonVariant
import com.example.ui.components.DesolateBackdrop
import com.example.ui.components.MenuListButton
import com.example.ui.components.MolimoButton
import com.example.ui.components.MolimoDivider
import com.example.ui.components.MolimoLabeledSlider
import com.example.ui.components.MolimoLabeledToggle
import com.example.ui.components.MolimoPanel
import com.example.ui.components.PanelTier
import com.example.ui.components.PixelGridOverlay
import com.example.ui.components.SectionHeaderBlock
import com.example.ui.theme.CinzelFontFamily
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.ui.theme.MolimoColors
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private enum class MenuSubView { MAIN, SAVE_SLOTS, SETTINGS, CREDITS }
private enum class SettingsTab(val label: String) {
    CONTROL("Controlo"),
    AUDIO("Áudio"),
    LANGUAGE("Idioma"),
    DISPLAY("Ecrã")
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MainMenuScreen(
    showGrid: Boolean,
    showVeins: Boolean,
    saveSlots: List<SaveSlotData>,
    activeSlotId: Int,
    settings: MolimoSettingsState,
    onUpdateSettings: (MolimoSettingsState) -> Unit,
    onSelectEmptySlotForNewGame: (Int) -> Unit,
    onOverwriteSlotForNewGame: (Int) -> Unit,
    onContinueFromSlot: (Int) -> Unit,
    onSeedDemoSave: () -> Unit,
    onClearAllSaves: () -> Unit,
    onPlaySound: (UiAudioId) -> Unit
) {
    var subView by remember { mutableStateOf(MenuSubView.MAIN) }
    var selectedMenuKey by remember { mutableStateOf("new_game") }
    var settingsTab by remember { mutableStateOf(SettingsTab.CONTROL) }
    var draftSettings by remember { mutableStateOf(settings) }
    var settingsNotice by remember { mutableStateOf<String?>(null) }
    var quitModalOpen by remember { mutableStateOf(false) }
    var overwriteTarget by remember { mutableStateOf<SaveSlotData?>(null) }
    var fading by remember { mutableStateOf(false) }
    var statusNote by remember { mutableStateOf("Silhuetas minimalistas · NEW GAME → Save Slots → ENTER NAME → Cutscene → Gameplay.") }

    var editingCredits by remember { mutableStateOf(false) }
    var creditProg by remember { mutableStateOf("Luluca GameDev") }
    var creditArt by remember { mutableStateOf("Desolate Royal Fantasy") }
    var creditAudio by remember { mutableStateOf("Molimo Audio Team (3-Sound System)") }
    var creditThanks by remember { mutableStateOf("Comunidade Molimo") }

    val scope = rememberCoroutineScope()
    val fadeAlpha by animateFloatAsState(
        targetValue = if (fading) 0f else 1f,
        animationSpec = tween(durationMillis = 150),
        label = "menu_fade"
    )

    LaunchedEffect(settings) {
        draftSettings = settings
    }

    val occupiedSlots = saveSlots.filter { it.isOccupied }
    val hasAnySave = occupiedSlots.isNotEmpty()
    val latestSlot = occupiedSlots.firstOrNull { it.slotId == activeSlotId }
        ?: occupiedSlots.maxByOrNull { it.lastSavedIso }

    fun fadeTo(next: MenuSubView, note: String? = null) {
        scope.launch {
            fading = true
            delay(150)
            subView = next
            if (note != null) statusNote = note
            fading = false
        }
    }

    BackHandler(enabled = subView != MenuSubView.MAIN || quitModalOpen || overwriteTarget != null) {
        when {
            overwriteTarget != null -> overwriteTarget = null
            quitModalOpen -> quitModalOpen = false
            else -> {
                onPlaySound(UiAudioId.EXIT)
                fadeTo(MenuSubView.MAIN, "Regresso ao Main Menu.")
            }
        }
    }

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        SectionHeaderBlock(
            title = "00. Main Menu & Fluxo Inicial",
            subtitle = "Menu principal minimalista com Save Slots persistentes, definições em 4 abas e créditos editáveis."
        )

        MolimoPanel(
            tier = PanelTier.ANCESTRAL,
            tabTitle = "MAIN MENU",
            tabRight = {
                Text(
                    text = draftSettings.display.resolution.label,
                    fontFamily = JetBrainsMonoFontFamily,
                    fontSize = 10.sp,
                    color = MolimoColors.Sand
                )
            },
            showVeins = false,
            contentPadding = PaddingValues(0.dp)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 430.dp)
                    .background(MolimoColors.Void)
            ) {
                DesolateBackdrop(
                    tone = BackdropTone.MENU,
                    alignRight = true,
                    modifier = Modifier.matchParentSize()
                )
                if (showGrid) {
                    PixelGridOverlay(modifier = Modifier.matchParentSize())
                }

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .alpha(fadeAlpha)
                        .padding(20.dp)
                ) {
                    when (subView) {
                        MenuSubView.MAIN -> {
                            Column(
                                modifier = Modifier.fillMaxWidth(),
                                verticalArrangement = Arrangement.spacedBy(20.dp)
                            ) {
                                // Title lockup
                                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Text(
                                        text = "MOLIMO",
                                        fontFamily = CinzelFontFamily,
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 30.sp,
                                        letterSpacing = 7.sp,
                                        color = MolimoColors.Ivory
                                    )
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        Box(Modifier.width(24.dp).height(1.dp).background(MolimoColors.Gold.copy(alpha = 0.65f)))
                                        Text("◆", color = MolimoColors.Champagne, fontSize = 8.sp)
                                        Text(
                                            text = "A LUZ ETERNA",
                                            fontFamily = CinzelFontFamily,
                                            fontSize = 11.sp,
                                            letterSpacing = 3.sp,
                                            color = MolimoColors.Parchment
                                        )
                                        Text("◆", color = MolimoColors.Champagne, fontSize = 8.sp)
                                        Box(Modifier.width(24.dp).height(1.dp).background(MolimoColors.Gold.copy(alpha = 0.65f)))
                                    }
                                }

                                // Vertical menu list
                                Column(
                                    modifier = Modifier.fillMaxWidth(0.92f),
                                    verticalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    MenuListButton(
                                        label = "New Game",
                                        selected = selectedMenuKey == "new_game",
                                        modifier = Modifier.testTag("menu_new_game"),
                                        onClick = {
                                            selectedMenuKey = "new_game"
                                            onPlaySound(UiAudioId.ENTER)
                                            fadeTo(MenuSubView.SAVE_SLOTS, "Seleção de Save Slots (4 espaços).")
                                        }
                                    )
                                    if (hasAnySave && latestSlot != null) {
                                        MenuListButton(
                                            label = "Continue",
                                            subtitle = "Slot 0${latestSlot.slotId} · ${latestSlot.playerName} · ${latestSlot.progressPercent}%",
                                            selected = selectedMenuKey == "continue",
                                            modifier = Modifier.testTag("menu_continue"),
                                            onClick = {
                                                selectedMenuKey = "continue"
                                                onPlaySound(UiAudioId.ENTER)
                                                onContinueFromSlot(latestSlot.slotId)
                                            }
                                        )
                                    }
                                    MenuListButton(
                                        label = "Settings",
                                        selected = selectedMenuKey == "settings",
                                        modifier = Modifier.testTag("menu_settings"),
                                        onClick = {
                                            selectedMenuKey = "settings"
                                            draftSettings = settings
                                            settingsNotice = null
                                            onPlaySound(UiAudioId.ENTER)
                                            fadeTo(MenuSubView.SETTINGS, "Settings v2: Controlo, Áudio, Idioma e Ecrã.")
                                        }
                                    )
                                    MenuListButton(
                                        label = "Credits",
                                        selected = selectedMenuKey == "credits",
                                        modifier = Modifier.testTag("menu_credits"),
                                        onClick = {
                                            selectedMenuKey = "credits"
                                            onPlaySound(UiAudioId.ENTER)
                                            fadeTo(MenuSubView.CREDITS, "Submenu CREDITS aberto.")
                                        }
                                    )
                                    MenuListButton(
                                        label = "Quit",
                                        selected = selectedMenuKey == "quit",
                                        modifier = Modifier.testTag("menu_quit"),
                                        onClick = {
                                            selectedMenuKey = "quit"
                                            onPlaySound(UiAudioId.EXIT)
                                            quitModalOpen = true
                                        }
                                    )
                                }

                                Spacer(Modifier.height(8.dp))

                                // Footer row with demo utilities + developer watermark
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.Bottom
                                ) {
                                    FlowRow(
                                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                                        verticalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        MolimoButton(
                                            text = "Simular Save (Kim)",
                                            compact = true,
                                            variant = ButtonVariant.GHOST,
                                            onClick = {
                                                onPlaySound(UiAudioId.ENTER)
                                                onSeedDemoSave()
                                                statusNote = "Save demonstrativo criado no Slot 01 (KIM)."
                                            }
                                        )
                                        if (hasAnySave) {
                                            MolimoButton(
                                                text = "Limpar Saves",
                                                compact = true,
                                                variant = ButtonVariant.DANGER,
                                                onClick = {
                                                    onPlaySound(UiAudioId.EXIT)
                                                    onClearAllSaves()
                                                    statusNote = "Todos os slots foram limpos."
                                                }
                                            )
                                        }
                                    }
                                    Text(
                                        text = stringResource(id = R.string.watermark_developer),
                                        fontFamily = CinzelFontFamily,
                                        fontSize = 9.sp,
                                        letterSpacing = 1.6.sp,
                                        color = MolimoColors.Sand.copy(alpha = 0.72f)
                                    )
                                }
                            }
                        }

                        MenuSubView.SAVE_SLOTS -> {
                            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = "SELECIONAR SAVE SLOT",
                                        fontFamily = CinzelFontFamily,
                                        fontWeight = FontWeight.SemiBold,
                                        fontSize = 15.sp,
                                        letterSpacing = 2.sp,
                                        color = MolimoColors.Champagne
                                    )
                                    MolimoButton(
                                        text = "Voltar",
                                        compact = true,
                                        onClick = {
                                            onPlaySound(UiAudioId.EXIT)
                                            fadeTo(MenuSubView.MAIN)
                                        }
                                    )
                                }
                                MolimoDivider()
                                saveSlots.forEach { slot ->
                                    SaveSlotRow(
                                        slot = slot,
                                        isActive = slot.slotId == activeSlotId,
                                        onClick = {
                                            onPlaySound(UiAudioId.ENTER)
                                            if (!slot.isOccupied) {
                                                onSelectEmptySlotForNewGame(slot.slotId)
                                            } else {
                                                overwriteTarget = slot
                                            }
                                        }
                                    )
                                }
                            }
                        }

                        MenuSubView.SETTINGS -> {
                            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = "SETTINGS",
                                        fontFamily = CinzelFontFamily,
                                        fontWeight = FontWeight.SemiBold,
                                        fontSize = 15.sp,
                                        letterSpacing = 2.sp,
                                        color = MolimoColors.Champagne
                                    )
                                    FlowRow(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                        SettingsTab.entries.forEach { tab ->
                                            ArchitecturalTabButton(
                                                text = tab.label,
                                                active = settingsTab == tab,
                                                onClick = {
                                                    onPlaySound(UiAudioId.SELECT)
                                                    settingsTab = tab
                                                }
                                            )
                                        }
                                    }
                                }
                                MolimoDivider()

                                when (settingsTab) {
                                    SettingsTab.CONTROL -> {
                                        MolimoLabeledSlider(
                                            label = "Deadzone",
                                            value = draftSettings.control.deadzone,
                                            valueRange = 0.05f..0.40f,
                                            displayValue = "%.2f".format(draftSettings.control.deadzone),
                                            onValueChange = {
                                                draftSettings = draftSettings.copy(
                                                    control = draftSettings.control.copy(deadzone = it)
                                                )
                                            }
                                        )
                                        MolimoLabeledSlider(
                                            label = "Sensibilidade",
                                            value = draftSettings.control.sensitivity,
                                            valueRange = 0.5f..2.0f,
                                            displayValue = "%.2fx".format(draftSettings.control.sensitivity),
                                            onValueChange = {
                                                draftSettings = draftSettings.copy(
                                                    control = draftSettings.control.copy(sensitivity = it)
                                                )
                                            }
                                        )
                                        MolimoLabeledToggle(
                                            label = "Vibração Háptica",
                                            checked = draftSettings.control.vibration,
                                            onCheckedChange = {
                                                onPlaySound(UiAudioId.SELECT)
                                                draftSettings = draftSettings.copy(
                                                    control = draftSettings.control.copy(vibration = it)
                                                )
                                            }
                                        )
                                    }

                                    SettingsTab.AUDIO -> {
                                        MolimoLabeledSlider(
                                            label = "Master Volume",
                                            value = draftSettings.audio.masterVolume.toFloat(),
                                            valueRange = 0f..100f,
                                            displayValue = "${draftSettings.audio.masterVolume}%",
                                            onValueChange = {
                                                draftSettings = draftSettings.copy(
                                                    audio = draftSettings.audio.copy(masterVolume = it.toInt())
                                                )
                                            }
                                        )
                                        MolimoLabeledSlider(
                                            label = "Música",
                                            value = draftSettings.audio.musicVolume.toFloat(),
                                            valueRange = 0f..100f,
                                            displayValue = "${draftSettings.audio.musicVolume}%",
                                            onValueChange = {
                                                draftSettings = draftSettings.copy(
                                                    audio = draftSettings.audio.copy(musicVolume = it.toInt())
                                                )
                                            }
                                        )
                                        MolimoLabeledSlider(
                                            label = "SFX",
                                            value = draftSettings.audio.sfxVolume.toFloat(),
                                            valueRange = 0f..100f,
                                            displayValue = "${draftSettings.audio.sfxVolume}%",
                                            onValueChange = {
                                                draftSettings = draftSettings.copy(
                                                    audio = draftSettings.audio.copy(sfxVolume = it.toInt())
                                                )
                                            }
                                        )
                                        MolimoLabeledSlider(
                                            label = "UI Volume",
                                            value = draftSettings.audio.uiVolume.toFloat(),
                                            valueRange = 0f..100f,
                                            displayValue = "${draftSettings.audio.uiVolume}%",
                                            onValueChange = {
                                                draftSettings = draftSettings.copy(
                                                    audio = draftSettings.audio.copy(uiVolume = it.toInt())
                                                )
                                            }
                                        )
                                    }

                                    SettingsTab.LANGUAGE -> {
                                        Column(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .padding(vertical = 24.dp),
                                            horizontalAlignment = Alignment.CenterHorizontally,
                                            verticalArrangement = Arrangement.spacedBy(6.dp)
                                        ) {
                                            Text(
                                                text = "IDIOMA · INDISPONÍVEL",
                                                fontFamily = CinzelFontFamily,
                                                fontSize = 14.sp,
                                                letterSpacing = 2.sp,
                                                color = MolimoColors.Gold
                                            )
                                            Text(
                                                text = "Português (Base) — Localização adicional planeada para versão futura.",
                                                fontSize = 12.sp,
                                                color = MolimoColors.Sand,
                                                textAlign = TextAlign.Center
                                            )
                                        }
                                    }

                                    SettingsTab.DISPLAY -> {
                                        Text(
                                            text = "RESOLUÇÃO",
                                            fontFamily = CinzelFontFamily,
                                            fontSize = 10.sp,
                                            letterSpacing = 1.4.sp,
                                            color = MolimoColors.Sand
                                        )
                                        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                            DisplayResolution.entries.forEach { res ->
                                                MolimoButton(
                                                    text = res.label,
                                                    compact = true,
                                                    variant = if (draftSettings.display.resolution == res) ButtonVariant.PRIMARY else ButtonVariant.SECONDARY,
                                                    onClick = {
                                                        onPlaySound(UiAudioId.SELECT)
                                                        draftSettings = draftSettings.copy(
                                                            display = draftSettings.display.copy(resolution = res)
                                                        )
                                                    }
                                                )
                                            }
                                        }
                                        Spacer(Modifier.height(6.dp))
                                        Text(
                                            text = "MODO DE ECRÃ",
                                            fontFamily = CinzelFontFamily,
                                            fontSize = 10.sp,
                                            letterSpacing = 1.4.sp,
                                            color = MolimoColors.Sand
                                        )
                                        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                            DisplayMode.entries.forEach { dm ->
                                                MolimoButton(
                                                    text = dm.label,
                                                    compact = true,
                                                    variant = if (draftSettings.display.displayMode == dm) ButtonVariant.PRIMARY else ButtonVariant.SECONDARY,
                                                    onClick = {
                                                        onPlaySound(UiAudioId.SELECT)
                                                        draftSettings = draftSettings.copy(
                                                            display = draftSettings.display.copy(displayMode = dm)
                                                        )
                                                    }
                                                )
                                            }
                                        }
                                        MolimoLabeledToggle(
                                            label = "VSync",
                                            checked = draftSettings.display.vSync,
                                            onCheckedChange = {
                                                onPlaySound(UiAudioId.SELECT)
                                                draftSettings = draftSettings.copy(
                                                    display = draftSettings.display.copy(vSync = it)
                                                )
                                            }
                                        )
                                    }
                                }

                                settingsNotice?.let {
                                    Text(
                                        text = it,
                                        fontFamily = CinzelFontFamily,
                                        fontSize = 11.sp,
                                        color = MolimoColors.Champagne
                                    )
                                }

                                FlowRow(
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    MolimoButton(
                                        text = "Restaurar",
                                        compact = true,
                                        variant = ButtonVariant.GHOST,
                                        onClick = {
                                            onPlaySound(UiAudioId.SELECT)
                                            draftSettings = MolimoCatalog.DEFAULT_SETTINGS
                                            settingsNotice = "Valores predefinidos restaurados (prima Aplicar para gravar)."
                                        }
                                    )
                                    MolimoButton(
                                        text = "Cancelar",
                                        compact = true,
                                        onClick = {
                                            onPlaySound(UiAudioId.EXIT)
                                            draftSettings = settings
                                            settingsNotice = null
                                            fadeTo(MenuSubView.MAIN, "Alterações canceladas.")
                                        }
                                    )
                                    MolimoButton(
                                        text = "Aplicar",
                                        compact = true,
                                        variant = ButtonVariant.PRIMARY,
                                        sigil = ButtonSigil.DIAMOND,
                                        onClick = {
                                            onPlaySound(UiAudioId.ENTER)
                                            onUpdateSettings(draftSettings)
                                            settingsNotice = "Definições guardadas com sucesso."
                                            statusNote = "Settings aplicadas: ${draftSettings.display.resolution.label} · ${draftSettings.display.displayMode.label}."
                                        }
                                    )
                                }
                            }
                        }

                        MenuSubView.CREDITS -> {
                            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = "CREDITS",
                                        fontFamily = CinzelFontFamily,
                                        fontWeight = FontWeight.SemiBold,
                                        fontSize = 15.sp,
                                        letterSpacing = 2.sp,
                                        color = MolimoColors.Champagne
                                    )
                                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        MolimoButton(
                                            text = if (editingCredits) "Concluir" else "Editar",
                                            compact = true,
                                            onClick = {
                                                onPlaySound(UiAudioId.ENTER)
                                                editingCredits = !editingCredits
                                            }
                                        )
                                        MolimoButton(
                                            text = "Voltar",
                                            compact = true,
                                            onClick = {
                                                onPlaySound(UiAudioId.EXIT)
                                                fadeTo(MenuSubView.MAIN)
                                            }
                                        )
                                    }
                                }
                                MolimoDivider()
                                CreditFieldRow("Programação", creditProg, editingCredits) { creditProg = it }
                                CreditFieldRow("Direção Artística", creditArt, editingCredits) { creditArt = it }
                                CreditFieldRow("Música & Som", creditAudio, editingCredits) { creditAudio = it }
                                CreditFieldRow("Agradecimentos", creditThanks, editingCredits) { creditThanks = it }
                            }
                        }
                    }
                }
            }
        }

        // Quiet status note bar
        Text(
            text = statusNote,
            fontFamily = JetBrainsMonoFontFamily,
            fontSize = 11.sp,
            color = MolimoColors.Sand
        )
    }

    // Overwrite or Continue modal for occupied slot
    overwriteTarget?.let { target ->
        Dialog(onDismissRequest = { overwriteTarget = null }) {
            MolimoPanel(tier = PanelTier.ANCESTRAL, tabTitle = "SLOT 0${target.slotId}", showVeins = showVeins) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text(
                        text = "${target.playerName} · ${target.progressPercent}%",
                        fontFamily = CinzelFontFamily,
                        fontSize = 16.sp,
                        color = MolimoColors.Champagne
                    )
                    Text(
                        text = "${target.currentLevelDisplayName} · Tempo: ${formatPlaytime(target.playtimeSeconds)} · ${target.aurumBalance} Aurum",
                        fontSize = 12.sp,
                        color = MolimoColors.Parchment
                    )
                    MolimoDivider()
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        MolimoButton(
                            text = "Continuar",
                            compact = true,
                            variant = ButtonVariant.PRIMARY,
                            sigil = ButtonSigil.DIAMOND,
                            onClick = {
                                onPlaySound(UiAudioId.ENTER)
                                overwriteTarget = null
                                onContinueFromSlot(target.slotId)
                            }
                        )
                        MolimoButton(
                            text = "Sobrescrever",
                            compact = true,
                            variant = ButtonVariant.DANGER,
                            onClick = {
                                onPlaySound(UiAudioId.EXIT)
                                overwriteTarget = null
                                onOverwriteSlotForNewGame(target.slotId)
                            }
                        )
                        MolimoButton(
                            text = "Fechar",
                            compact = true,
                            variant = ButtonVariant.GHOST,
                            onClick = {
                                onPlaySound(UiAudioId.EXIT)
                                overwriteTarget = null
                            }
                        )
                    }
                }
            }
        }
    }

    if (quitModalOpen) {
        Dialog(onDismissRequest = { quitModalOpen = false }) {
            MolimoPanel(tier = PanelTier.ANCESTRAL, tabTitle = "CONFIRMAÇÃO", showVeins = showVeins) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text(
                        text = "DESEJA SAIR?",
                        fontFamily = CinzelFontFamily,
                        fontSize = 15.sp,
                        letterSpacing = 1.6.sp,
                        color = MolimoColors.Champagne
                    )
                    Text(
                        text = "Este é o preview interativo do UI Kit MOLIMO. Nenhum progresso gravado será perdido.",
                        fontSize = 12.sp,
                        color = MolimoColors.Parchment
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.End
                    ) {
                        MolimoButton(
                            text = "Não",
                            compact = true,
                            onClick = {
                                onPlaySound(UiAudioId.EXIT)
                                quitModalOpen = false
                            }
                        )
                        Spacer(Modifier.width(8.dp))
                        MolimoButton(
                            text = "Confirmar",
                            compact = true,
                            variant = ButtonVariant.DANGER,
                            onClick = {
                                onPlaySound(UiAudioId.EXIT)
                                quitModalOpen = false
                                statusNote = "Ação de saída confirmada (no jogo real encerra a aplicação)."
                            }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SaveSlotRow(slot: SaveSlotData, isActive: Boolean, onClick: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(min = 58.dp)
            .background(if (isActive) MolimoColors.Gold.copy(alpha = 0.08f) else MolimoColors.ObsidianDeep.copy(alpha = 0.78f))
            .border(1.dp, if (isActive) MolimoColors.Champagne.copy(alpha = 0.70f) else MolimoColors.Bronze.copy(alpha = 0.45f))
            .clickable(onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 10.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(
                text = if (slot.isOccupied) "SLOT 0${slot.slotId} · ${slot.playerName}" else "SLOT 0${slot.slotId} · VAZIO",
                fontFamily = CinzelFontFamily,
                fontWeight = FontWeight.SemiBold,
                fontSize = 13.sp,
                color = if (slot.isOccupied) MolimoColors.Ivory else MolimoColors.Sand
            )
            Text(
                text = if (slot.isOccupied) {
                    "${slot.currentLevelDisplayName} · ${formatPlaytime(slot.playtimeSeconds)}"
                } else {
                    "Toque para registar nova guardiã"
                },
                fontSize = 11.sp,
                color = MolimoColors.Sand
            )
        }
        Text(
            text = if (slot.isOccupied) "${slot.progressPercent}%" else "+",
            fontFamily = JetBrainsMonoFontFamily,
            fontSize = 13.sp,
            color = MolimoColors.Champagne
        )
    }
}

@Composable
private fun CreditFieldRow(label: String, value: String, editing: Boolean, onChange: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(
            text = label.uppercase(),
            fontFamily = CinzelFontFamily,
            fontSize = 10.sp,
            letterSpacing = 1.4.sp,
            color = MolimoColors.Gold
        )
        if (editing) {
            OutlinedTextField(
                value = value,
                onValueChange = onChange,
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = MolimoColors.Champagne,
                    unfocusedBorderColor = MolimoColors.Bronze,
                    focusedTextColor = MolimoColors.Ivory,
                    unfocusedTextColor = MolimoColors.Parchment,
                    focusedContainerColor = MolimoColors.Void,
                    unfocusedContainerColor = MolimoColors.Void
                )
            )
        } else {
            Text(
                text = value,
                fontSize = 13.sp,
                color = MolimoColors.Ivory
            )
            Box(Modifier.fillMaxWidth().height(1.dp).background(MolimoColors.Bronze.copy(alpha = 0.22f)))
        }
    }
}
