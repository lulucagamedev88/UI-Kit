package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.audio.UiAudioId
import com.example.ui.components.ArchitecturalTabButton
import com.example.ui.components.ButtonSigil
import com.example.ui.components.ButtonVariant
import com.example.ui.components.MetricStripCard
import com.example.ui.components.MolimoButton
import com.example.ui.components.MolimoCrestIcon
import com.example.ui.components.MolimoDivider
import com.example.ui.components.MolimoLabeledSlider
import com.example.ui.components.MolimoPanel
import com.example.ui.components.PanelTier
import com.example.ui.components.SectionHeaderBlock
import com.example.ui.theme.CinzelFontFamily
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.ui.theme.MolimoColors

private enum class SoundTab(val label: String) {
    AUDITION("3 Sons Centrais"),
    MAPPING("Regras de Evento"),
    UNITY("Estrutura Unity 6.5")
}

private data class CoreSoundSpec(
    val id: String,
    val audioId: UiAudioId,
    val enumName: String,
    val channels: String,
    val durationMs: Int,
    val recVolume: Float,
    val events: String,
    val notes: String
)

private val CORE_SOUNDS = listOf(
    CoreSoundSpec("UI_Select", UiAudioId.SELECT, "UISoundId.UI_Select", "Mono", 75, 0.72f, "Navegação / foco / hover / troca de tecla VKB", "Pulso curto metálico em bronze/pedra; cooldown ~55ms."),
    CoreSoundSpec("UI_Enter", UiAudioId.ENTER, "UISoundId.UI_Enter", "Estéreo", 185, 0.85f, "Confirmar botão / inserir letra VKB / aplicar Settings", "Ressonância ascendente em ouro champanhe + pedra polida."),
    CoreSoundSpec("UI_Exit", UiAudioId.EXIT, "UISoundId.UI_Exit", "Mono", 165, 0.80f, "Cancelar / Back / Delete VKB / Quit Modal / erro", "Descida contida em basalto e bronze para saída ou recuo.")
)

private val EVENT_POLICY = listOf(
    "Botões Arquitetónicos (Hover / Foco)" to "UI_Select.wav",
    "Botões Arquitetónicos (Click / Submit)" to "UI_Enter.wav",
    "Virtual Keyboard (Mover foco)" to "UI_Select.wav",
    "Virtual Keyboard (Inserir / Confirmar)" to "UI_Enter.wav",
    "Virtual Keyboard (Apagar / Cancelar)" to "UI_Exit.wav",
    "Transições UI (Fade Out / Fade In)" to "SILÊNCIO OBRIGATÓRIO",
    "Transições The Veins & Loading" to "SILÊNCIO OBRIGATÓRIO",
    "Cutscene System" to "AudioClip Dedicado"
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SoundKitScreen(
    showVeins: Boolean,
    muted: Boolean,
    onUpdateAudio: (Float, Float, Boolean) -> Unit,
    onPlaySound: (UiAudioId, Float) -> Unit
) {
    var tab by remember { mutableStateOf(SoundTab.AUDITION) }
    var masterVol by remember { mutableFloatStateOf(0.85f) }
    var uiVol by remember { mutableFloatStateOf(0.85f) }
    var lastPlayed by remember { mutableStateOf<String?>(null) }

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        SectionHeaderBlock(
            title = "06. Áudio UI & Cutscene",
            subtitle = "Audição direta via SoundPool dos 3 WAVs oficiais (UI_Select, UI_Enter, UI_Exit) 48kHz/24-bit."
        )

        MolimoPanel(tier = PanelTier.ROYAL, showVeins = showVeins, veinsOpacity = 0.04f) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    MetricStripCard("WAVs UI", "3 Oficiais", MolimoColors.Champagne, Modifier.weight(1f))
                    MetricStripCard("Formato", "48kHz · 24b", MolimoColors.Ivory, Modifier.weight(1f))
                    MetricStripCard("Transições", "Silenciosas", MolimoColors.ChampagneStamina, Modifier.weight(1f))
                }
                MolimoDivider()
                MolimoLabeledSlider("Master Volume", masterVol, 0f..1f, {
                    masterVol = it
                    onUpdateAudio(it, uiVol, muted)
                }, "${(masterVol * 100).toInt()}%")
                MolimoLabeledSlider("UI Volume", uiVol, 0f..1f, {
                    uiVol = it
                    onUpdateAudio(masterVol, it, muted)
                }, "${(uiVol * 100).toInt()}%")
                MolimoButton(
                    text = if (muted) "Silenciado (Toque para Ativar)" else "Áudio Ativo (Toque para Silenciar)",
                    variant = if (muted) ButtonVariant.DANGER else ButtonVariant.SECONDARY,
                    onClick = { onUpdateAudio(masterVol, uiVol, !muted) }
                )
            }
        }

        MolimoPanel(tier = PanelTier.ANCESTRAL, tabTitle = "MOLIMO_UI_SOUNDKIT", showVeins = showVeins) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    MolimoCrestIcon(size = 24.dp, tint = MolimoColors.Champagne)
                    Column {
                        Text("MOLIMO_UI_SoundKit", fontFamily = CinzelFontFamily, fontSize = 15.sp, color = MolimoColors.Ivory)
                        Text("Reprodução nativa com Android SoundPool (res/raw).", fontSize = 11.sp, color = MolimoColors.Sand)
                    }
                }

                FlowRow(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    SoundTab.entries.forEach { t ->
                        ArchitecturalTabButton(t.label, tab == t, { tab = t })
                    }
                }
                MolimoDivider()

                when (tab) {
                    SoundTab.AUDITION -> {
                        CORE_SOUNDS.forEach { spec ->
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .background(MolimoColors.ObsidianDeep)
                                    .border(
                                        1.dp,
                                        if (lastPlayed == spec.id) MolimoColors.Champagne else MolimoColors.Bronze.copy(alpha = 0.5f)
                                    )
                                    .padding(14.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column {
                                        Text(spec.id, fontFamily = CinzelFontFamily, fontWeight = FontWeight.SemiBold, fontSize = 14.sp, color = MolimoColors.Champagne)
                                        Text("${spec.channels} · ${spec.durationMs}ms · ${spec.enumName}", fontFamily = JetBrainsMonoFontFamily, fontSize = 10.sp, color = MolimoColors.Sand)
                                    }
                                    MolimoButton(
                                        text = "Ouvir",
                                        compact = true,
                                        variant = ButtonVariant.PRIMARY,
                                        sigil = ButtonSigil.DIAMOND,
                                        enabled = !muted,
                                        onClick = {
                                            lastPlayed = spec.id
                                            onPlaySound(spec.audioId, spec.recVolume)
                                        }
                                    )
                                }
                                Text(spec.events, fontSize = 12.sp, color = MolimoColors.Ivory)
                                Text(spec.notes, fontSize = 11.sp, color = MolimoColors.Sand)
                            }
                        }
                    }

                    SoundTab.MAPPING -> {
                        EVENT_POLICY.forEach { (ctx, rule) ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 6.dp),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text(ctx, fontSize = 12.sp, color = MolimoColors.Ivory, modifier = Modifier.weight(1f))
                                Text(rule, fontFamily = JetBrainsMonoFontFamily, fontSize = 10.sp, color = if (rule.startsWith("SIL")) MolimoColors.ChampagneStamina else MolimoColors.Gold)
                            }
                        }
                    }

                    SoundTab.UNITY -> {
                        Text(
                            text = "Scripts/Audio/: UIAudioEnums.cs · UIAudioLibrary.cs · UIAudioSettings.cs · UIAudioManager.cs · UIAudioButtonBinder.cs\nAssets/MOLIMO/UI/Audio/: UI_Select.wav · UI_Enter.wav · UI_Exit.wav",
                            fontFamily = JetBrainsMonoFontFamily,
                            fontSize = 11.sp,
                            color = MolimoColors.Parchment,
                            lineHeight = 18.sp
                        )
                    }
                }
            }
        }
    }
}
