package com.example.ui.screens

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.audio.MolimoAudioManager
import com.example.audio.UiAudioId
import com.example.ui.components.ArchitecturalTabButton
import com.example.ui.components.BackdropTone
import com.example.ui.components.ButtonSigil
import com.example.ui.components.ButtonVariant
import com.example.ui.components.DesolateBackdrop
import com.example.ui.components.MetricStripCard
import com.example.ui.components.MolimoButton
import com.example.ui.components.MolimoDivider
import com.example.ui.components.MolimoLabeledSlider
import com.example.ui.components.MolimoLabeledToggle
import com.example.ui.components.MolimoPanel
import com.example.ui.components.PanelTier
import com.example.ui.components.PixelGridOverlay
import com.example.ui.components.SectionHeaderBlock
import com.example.ui.components.VeinsOverlay
import com.example.ui.theme.CinzelFontFamily
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.ui.theme.MolimoColors
import kotlinx.coroutines.delay

private enum class CutscenePhase { IDLE, VEINS_ENTER, PLAYING, VEINS_EXIT, COMPLETE }
private enum class CutsceneTab(val label: String) { FLOW("Fluxo"), MEDIA("Media"), UNITY("Unity") }
private enum class SubtitleSize(val label: String, val sp: Float) {
    SM("Pequena", 12f),
    MD("Média", 14f),
    LG("Grande", 16f)
}

private data class CutsceneCue(
    val id: String,
    val startSec: Float,
    val endSec: Float,
    val alignRight: Boolean,
    val frameLabel: String,
    val subtitle: String
)

private const val TOTAL_CUTSCENE_SECONDS = 12f

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun CutsceneSystemScreen(
    showGrid: Boolean,
    showVeins: Boolean,
    activePlayerName: String,
    activeSlotId: Int,
    audioManager: MolimoAudioManager,
    onCompleteToGameplay: () -> Unit,
    onPlaySound: (UiAudioId) -> Unit
) {
    val displayName = activePlayerName.ifBlank { "Kim" }
    val cues = remember(displayName) {
        listOf(
            CutsceneCue("seq_01", 0f, 4f, true, "Frame Demo 01 / Sequência Substituível", "Onde o sol antigo tombou, apenas as veias de ouro ainda recordam o juramento."),
            CutsceneCue("seq_02", 4f, 8f, false, "Frame Demo 02 / Sequência Substituível", "$displayName desperta entre as ruínas silenciosas — carregando a última centelha de Molimo."),
            CutsceneCue("seq_03", 8f, 12f, true, "Frame Demo 03 / Sequência Substituível", "A travessia começa além do santuário esquecido.")
        )
    }

    var phase by remember { mutableStateOf(CutscenePhase.IDLE) }
    var elapsedSec by remember { mutableFloatStateOf(1.8f) }
    var veinsCoverage by remember { mutableFloatStateOf(0f) }
    var subtitlesEnabled by remember { mutableStateOf(true) }
    var subtitleSize by remember { mutableStateOf(SubtitleSize.MD) }
    var audioEnabled by remember { mutableStateOf(true) }
    var cutsceneVolume by remember { mutableFloatStateOf(65f) }
    var showSafeMargins by remember { mutableStateOf(false) }
    var mediaIsVideo by remember { mutableStateOf(false) }
    var activeTab by remember { mutableStateOf(CutsceneTab.FLOW) }
    var statusMessage by remember { mutableStateOf("Fluxo oficial: NEW GAME → CUTSCENE → GAMEPLAY. Recurso demonstrativo substituível.") }

    DisposableEffect(Unit) {
        onDispose { audioManager.stopCutsceneDrone() }
    }

    LaunchedEffect(phase, audioEnabled, cutsceneVolume) {
        when (phase) {
            CutscenePhase.VEINS_ENTER -> {
                statusMessage = "Entrada via Transition Canvas (The Veins) → a revelar sequência..."
                val steps = 16
                for (i in 0..steps) {
                    veinsCoverage = 1f - (i / steps.toFloat())
                    delay(32)
                }
                phase = CutscenePhase.PLAYING
                elapsedSec = 0f
                if (audioEnabled) audioManager.startCutsceneDrone(cutsceneVolume.toInt())
                statusMessage = "Reprodução ativa · Áudio dedicado (${if (audioEnabled) "ON" else "OFF"})."
            }
            CutscenePhase.PLAYING -> {
                if (audioEnabled) audioManager.startCutsceneDrone(cutsceneVolume.toInt()) else audioManager.stopCutsceneDrone()
                while (elapsedSec < TOTAL_CUTSCENE_SECONDS && phase == CutscenePhase.PLAYING) {
                    delay(50)
                    elapsedSec = (elapsedSec + 0.05f).coerceAtMost(TOTAL_CUTSCENE_SECONDS)
                }
                if (phase == CutscenePhase.PLAYING) {
                    phase = CutscenePhase.VEINS_EXIT
                }
            }
            CutscenePhase.VEINS_EXIT -> {
                audioManager.stopCutsceneDrone()
                statusMessage = "A fechar com The Veins e iniciar Gameplay..."
                val steps = 16
                for (i in 0..steps) {
                    veinsCoverage = i / steps.toFloat()
                    delay(32)
                }
                phase = CutscenePhase.COMPLETE
                delay(280)
                veinsCoverage = 0f
                phase = CutscenePhase.IDLE
                onCompleteToGameplay()
            }
            else -> {
                if (phase != CutscenePhase.PLAYING) audioManager.stopCutsceneDrone()
            }
        }
    }

    val activeCue = cues.firstOrNull { elapsedSec >= it.startSec && elapsedSec < it.endSec } ?: cues.last()
    val curtainAlpha by animateFloatAsState(veinsCoverage.coerceIn(0f, 1f), tween(60), label = "veins_curtain")

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        SectionHeaderBlock(
            title = "02. Cutscene System",
            subtitle = "Sequência cinematográfica ecrã inteiro sem barras de loading visíveis, áudio dedicado e transição The Veins."
        )

        MolimoPanel(
            tier = PanelTier.ANCESTRAL,
            tabTitle = "CUTSCENE · SLOT 0$activeSlotId",
            tabRight = {
                Text(
                    text = "%.1fs / %.0fs".format(elapsedSec, TOTAL_CUTSCENE_SECONDS),
                    fontFamily = JetBrainsMonoFontFamily,
                    fontSize = 10.sp,
                    color = MolimoColors.Champagne
                )
            },
            showVeins = false,
            contentPadding = PaddingValues(0.dp)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(270.dp)
                    .background(MolimoColors.Void)
            ) {
                DesolateBackdrop(
                    tone = BackdropTone.LOADING,
                    alignRight = activeCue.alignRight,
                    modifier = Modifier.fillMaxSize()
                )
                if (showGrid) PixelGridOverlay(Modifier.fillMaxSize())

                if (showSafeMargins) {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(14.dp)
                            .border(1.dp, MolimoColors.Champagne.copy(alpha = 0.28f))
                    )
                }

                // Frame label top-left
                Text(
                    text = if (mediaIsVideo) "VIDEO SLOT (MP4/WebM Substituível)" else activeCue.frameLabel,
                    fontFamily = JetBrainsMonoFontFamily,
                    fontSize = 10.sp,
                    color = MolimoColors.Champagne.copy(alpha = 0.8f),
                    modifier = Modifier
                        .align(Alignment.TopStart)
                        .padding(12.dp)
                        .background(MolimoColors.Void.copy(alpha = 0.65f))
                        .padding(horizontal = 8.dp, vertical = 4.dp)
                )

                // Subtitles
                if (subtitlesEnabled) {
                    Box(
                        modifier = Modifier
                            .align(Alignment.BottomCenter)
                            .padding(horizontal = 18.dp, vertical = 22.dp)
                            .background(MolimoColors.Void.copy(alpha = 0.72f))
                            .padding(horizontal = 14.dp, vertical = 8.dp)
                    ) {
                        Text(
                            text = activeCue.subtitle,
                            fontFamily = CinzelFontFamily,
                            fontSize = subtitleSize.sp.sp,
                            color = MolimoColors.Ivory,
                            textAlign = TextAlign.Center,
                            lineHeight = (subtitleSize.sp + 5f).sp
                        )
                    }
                }

                // Skip button when playing
                if (phase == CutscenePhase.PLAYING) {
                    MolimoButton(
                        text = "Skip ›",
                        compact = true,
                        modifier = Modifier
                            .align(Alignment.TopEnd)
                            .padding(8.dp),
                        onClick = {
                            statusMessage = "Cutscene saltada (Skip)..."
                            phase = CutscenePhase.VEINS_EXIT
                        }
                    )
                }

                // Silent The Veins Curtain Overlay
                if (curtainAlpha > 0.01f) {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .alpha(curtainAlpha)
                            .background(MolimoColors.Void)
                    ) {
                        VeinsOverlay(opacity = (0.25f + curtainAlpha * 0.58f).coerceAtMost(0.82f))
                    }
                }
            }
        }

        // Playback controls & metrics
        MolimoPanel(tier = PanelTier.ROYAL, tabTitle = "CONTROLO", showVeins = showVeins) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    MolimoButton(
                        text = if (phase == CutscenePhase.IDLE) "Iniciar Cutscene" else "Reiniciar",
                        compact = true,
                        variant = ButtonVariant.PRIMARY,
                        sigil = ButtonSigil.DIAMOND,
                        onClick = {
                            onPlaySound(UiAudioId.ENTER)
                            phase = CutscenePhase.VEINS_ENTER
                        }
                    )
                    MolimoButton(
                        text = "Saltar para HUD",
                        compact = true,
                        onClick = {
                            onPlaySound(UiAudioId.EXIT)
                            audioManager.stopCutsceneDrone()
                            phase = CutscenePhase.IDLE
                            onCompleteToGameplay()
                        }
                    )
                    MolimoButton(
                        text = if (mediaIsVideo) "Modo: Video" else "Modo: Imagens",
                        compact = true,
                        onClick = {
                            onPlaySound(UiAudioId.SELECT)
                            mediaIsVideo = !mediaIsVideo
                        }
                    )
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    MetricStripCard("Fase", phase.name, MolimoColors.Champagne, Modifier.weight(1f))
                    MetricStripCard("Cue Atual", activeCue.id.uppercase(), MolimoColors.Ivory, Modifier.weight(1f))
                    MetricStripCard("Transição", "Silenciosa", MolimoColors.ChampagneStamina, Modifier.weight(1f))
                }

                MolimoDivider()

                MolimoLabeledToggle("Legendas Ativas", subtitlesEnabled, { subtitlesEnabled = it })
                if (subtitlesEnabled) {
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        SubtitleSize.entries.forEach { sz ->
                            MolimoButton(
                                text = sz.label,
                                compact = true,
                                variant = if (subtitleSize == sz) ButtonVariant.PRIMARY else ButtonVariant.SECONDARY,
                                onClick = {
                                    onPlaySound(UiAudioId.SELECT)
                                    subtitleSize = sz
                                }
                            )
                        }
                    }
                }
                MolimoLabeledToggle("Áudio Dedicado (Drone D2/A2/F3)", audioEnabled, { audioEnabled = it })
                MolimoLabeledSlider(
                    label = "Volume da Cutscene",
                    value = cutsceneVolume,
                    valueRange = 0f..100f,
                    displayValue = "${cutsceneVolume.toInt()}%",
                    onValueChange = { cutsceneVolume = it }
                )
                MolimoLabeledToggle("Margens Seguras", showSafeMargins, { showSafeMargins = it })

                Text(
                    text = statusMessage,
                    fontFamily = JetBrainsMonoFontFamily,
                    fontSize = 11.sp,
                    color = MolimoColors.Sand
                )
            }
        }

        // Info Tabs
        MolimoPanel(tier = PanelTier.SIMPLE, tabTitle = "ARQUITETURA", showVeins = showVeins) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                FlowRow(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    CutsceneTab.entries.forEach { tab ->
                        ArchitecturalTabButton(tab.label, activeTab == tab, {
                            onPlaySound(UiAudioId.SELECT)
                            activeTab = tab
                        })
                    }
                }
                MolimoDivider()
                when (activeTab) {
                    CutsceneTab.FLOW -> Text(
                        text = "Menu → PlayerRegistration → The Veins (Silencioso) → Cutscene (Áudio Próprio) → The Veins (Silencioso) → Gameplay HUD.",
                        fontSize = 12.sp,
                        color = MolimoColors.Parchment
                    )
                    CutsceneTab.MEDIA -> Text(
                        text = "MolimoCutsceneDataSO suporta troca direta entre sequência Sprite[] ou VideoClip MP4/WebM sem alterar código.",
                        fontSize = 12.sp,
                        color = MolimoColors.Parchment
                    )
                    CutsceneTab.UNITY -> Text(
                        text = "Zero barras de loading visíveis. O pré-carregamento da cena ocorre durante a abertura da cortina The Veins.",
                        fontSize = 12.sp,
                        color = MolimoColors.Parchment
                    )
                }
            }
        }
    }
}
