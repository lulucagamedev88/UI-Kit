package com.example.ui.screens

import androidx.compose.animation.animateColorAsState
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
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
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
import com.example.ui.components.BackdropTone
import com.example.ui.components.ButtonSigil
import com.example.ui.components.ButtonVariant
import com.example.ui.components.DesolateBackdrop
import com.example.ui.components.MolimoButton
import com.example.ui.components.MolimoDivider
import com.example.ui.components.MolimoKimPortrait
import com.example.ui.components.MolimoLabeledToggle
import com.example.ui.components.MolimoPanel
import com.example.ui.components.PanelTier
import com.example.ui.components.PixelGridOverlay
import com.example.ui.components.SectionHeaderBlock
import com.example.ui.components.rememberAsymmetricChamferShape
import com.example.ui.theme.CinzelFontFamily
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.ui.theme.MolimoColors
import kotlinx.coroutines.delay

private data class HudPreset(val key: String, val label: String, val hp: Int, val stamina: Int, val xp: Int, val level: Int)

private val HUD_PRESETS = listOf(
    HudPreset("exploracao", "Exploração", 100, 100, 42, 12),
    HudPreset("combate", "Em Combate", 78, 62, 65, 12),
    HudPreset("critico", "Vida Crítica", 20, 48, 65, 12),
    HudPreset("stamina_baixa", "Stamina Baixa", 82, 18, 78, 12)
)

private val DIALOGUE_LINES = listOf(
    "Esta luz... ainda persiste.",
    "As veias de ouro guiam os últimos passos entre as ruínas.",
    "Nenhuma sombra apagará a memória do reino."
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun HudScreen(
    showGrid: Boolean,
    showVeins: Boolean,
    activePlayerName: String,
    onPlaySound: (UiAudioId) -> Unit
) {
    val playerLabel = activePlayerName.ifBlank { "Kim" }.uppercase()
    var presetKey by remember { mutableStateOf("combate") }
    var hp by remember { mutableIntStateOf(78) }
    var trailHp by remember { mutableIntStateOf(78) }
    var stamina by remember { mutableIntStateOf(62) }
    var xp by remember { mutableIntStateOf(65) }
    var level by remember { mutableIntStateOf(12) }
    var showNumbers by remember { mutableStateOf(true) }
    var autoRecover by remember { mutableStateOf(true) }
    var showSafeMargins by remember { mutableStateOf(false) }
    var showDialogue by remember { mutableStateOf(false) }
    var dialogueIndex by remember { mutableIntStateOf(0) }
    var feedback by remember { mutableStateOf("HUD minimalista ativo: retrato, vida, stamina e XP.") }

    val isCritical = hp <= 25

    // Delayed damage trail drain
    LaunchedEffect(hp) {
        if (hp >= trailHp) {
            trailHp = hp
        } else {
            delay(360)
            trailHp = hp
        }
    }

    // Stamina auto-recovery
    LaunchedEffect(autoRecover, stamina) {
        if (autoRecover && stamina < 100) {
            delay(650)
            stamina = (stamina + 2).coerceAtMost(100)
        }
    }

    val hpAnim by animateFloatAsState(hp / 100f, tween(150), label = "hp_anim")
    val trailAnim by animateFloatAsState(trailHp / 100f, tween(500), label = "trail_anim")
    val stamAnim by animateFloatAsState(stamina / 100f, tween(200), label = "stam_anim")
    val xpAnim by animateFloatAsState(xp / 100f, tween(250), label = "xp_anim")
    val portraitBorder by animateColorAsState(
        if (isCritical) MolimoColors.RubyHighlight else MolimoColors.Gold.copy(alpha = 0.72f),
        tween(200),
        label = "portrait_border"
    )
    val hudShape = rememberAsymmetricChamferShape(cut = 7.dp)

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        SectionHeaderBlock(
            title = "01. HUD & Diálogo",
            subtitle = "HUD compacta e discreta: apenas retrato do jogador, vida com rasto de dano, stamina e XP."
        )

        FlowRow(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            HUD_PRESETS.forEach { preset ->
                ArchitecturalTabButton(
                    text = preset.label,
                    active = presetKey == preset.key,
                    onClick = {
                        onPlaySound(UiAudioId.SELECT)
                        presetKey = preset.key
                        hp = preset.hp
                        trailHp = preset.hp
                        stamina = preset.stamina
                        xp = preset.xp
                        level = preset.level
                        feedback = "Estado visual aplicado: ${preset.label}."
                    }
                )
            }
        }

        MolimoPanel(
            tier = PanelTier.ANCESTRAL,
            tabTitle = "HUD IN-GAME",
            tabRight = {
                Text(
                    text = if (isCritical) "CRÍTICO" else "ESTÁVEL",
                    fontFamily = JetBrainsMonoFontFamily,
                    fontSize = 10.sp,
                    color = if (isCritical) MolimoColors.RubyHighlight else MolimoColors.Champagne
                )
            },
            showVeins = false,
            contentPadding = PaddingValues(0.dp)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(300.dp)
                    .background(MolimoColors.Void)
            ) {
                DesolateBackdrop(tone = BackdropTone.HUD, alignRight = false, modifier = Modifier.fillMaxSize())
                if (showGrid) PixelGridOverlay(Modifier.fillMaxSize())

                if (showSafeMargins) {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(14.dp)
                            .border(1.dp, MolimoColors.Champagne.copy(alpha = 0.28f))
                    )
                }

                // Compact Top-Left HUD
                Row(
                    modifier = Modifier
                        .align(Alignment.TopStart)
                        .padding(12.dp)
                        .width(248.dp)
                        .background(MolimoColors.Void.copy(alpha = 0.78f), hudShape)
                        .border(1.dp, portraitBorder, hudShape)
                        .padding(8.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(46.dp)
                            .background(MolimoColors.ObsidianDeep)
                            .border(1.dp, portraitBorder),
                        contentAlignment = Alignment.Center
                    ) {
                        MolimoKimPortrait(size = 40.dp)
                    }

                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(playerLabel, fontFamily = CinzelFontFamily, fontWeight = FontWeight.Bold, fontSize = 10.sp, color = MolimoColors.Ivory)
                            Text("NV.$level", fontFamily = JetBrainsMonoFontFamily, fontSize = 9.sp, color = MolimoColors.Champagne)
                        }

                        // Ruby Health Bar + Trail
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(8.dp)
                                .background(MolimoColors.ObsidianDeep)
                                .border(0.5.dp, MolimoColors.Bronze.copy(alpha = 0.6f))
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxHeight()
                                    .fillMaxWidth(trailAnim)
                                    .background(MolimoColors.RubyTrail)
                            )
                            Box(
                                modifier = Modifier
                                    .fillMaxHeight()
                                    .fillMaxWidth(hpAnim)
                                    .background(if (isCritical) MolimoColors.RubyHighlight else MolimoColors.Ruby)
                            )
                        }

                        // Stamina Bar
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(5.dp)
                                .background(MolimoColors.ObsidianDeep)
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxHeight()
                                    .fillMaxWidth(stamAnim)
                                    .background(MolimoColors.ChampagneStamina)
                            )
                        }

                        // XP Bar
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(4.dp)
                                .background(MolimoColors.ObsidianDeep)
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxHeight()
                                    .fillMaxWidth(xpAnim)
                                    .background(MolimoColors.Gold)
                            )
                        }

                        if (showNumbers) {
                            Text(
                                text = "PV $hp · ST $stamina · XP $xp%",
                                fontFamily = JetBrainsMonoFontFamily,
                                fontSize = 8.sp,
                                color = MolimoColors.Sand
                            )
                        }
                    }
                }

                // Optional Cinematic Dialogue Overlay
                if (showDialogue) {
                    Row(
                        modifier = Modifier
                            .align(Alignment.BottomCenter)
                            .fillMaxWidth()
                            .padding(14.dp)
                            .background(MolimoColors.Void.copy(alpha = 0.90f))
                            .border(1.dp, MolimoColors.Gold.copy(alpha = 0.65f))
                            .padding(12.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .size(44.dp)
                                .background(MolimoColors.ObsidianDeep)
                                .border(1.dp, MolimoColors.Bronze),
                            contentAlignment = Alignment.Center
                        ) {
                            MolimoKimPortrait(size = 38.dp)
                        }
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(playerLabel, fontFamily = CinzelFontFamily, fontSize = 10.sp, letterSpacing = 1.6.sp, color = MolimoColors.Gold)
                            Text(DIALOGUE_LINES[dialogueIndex % DIALOGUE_LINES.size], fontSize = 12.sp, color = MolimoColors.Ivory)
                        }
                        MolimoButton(
                            text = "Próxima",
                            compact = true,
                            onClick = {
                                onPlaySound(UiAudioId.SELECT)
                                dialogueIndex = (dialogueIndex + 1) % DIALOGUE_LINES.size
                            }
                        )
                    }
                }
            }
        }

        // Simulation controls
        MolimoPanel(tier = PanelTier.ROYAL, tabTitle = "SIMULAÇÃO DE COMBATE", showVeins = showVeins) {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    MolimoButton("Dano -15", compact = true, variant = ButtonVariant.DANGER, onClick = {
                        onPlaySound(UiAudioId.EXIT)
                        hp = (hp - 15).coerceAtLeast(0)
                        feedback = "Dano recebido (-15 Vida)."
                    })
                    MolimoButton("Curar +20", compact = true, variant = ButtonVariant.PRIMARY, sigil = ButtonSigil.DIAMOND, onClick = {
                        onPlaySound(UiAudioId.ENTER)
                        hp = (hp + 20).coerceAtMost(100)
                        feedback = "Vida recuperada (+20 Vida)."
                    })
                    MolimoButton("Stamina -25", compact = true, onClick = {
                        onPlaySound(UiAudioId.SELECT)
                        stamina = (stamina - 25).coerceAtLeast(0)
                        feedback = "Stamina consumida (-25)."
                    })
                    MolimoButton("+40 XP", compact = true, onClick = {
                        onPlaySound(UiAudioId.ENTER)
                        val total = xp + 40
                        if (total >= 100) {
                            level += total / 100
                            xp = total % 100
                            feedback = "Subiu de nível! Agora NV.$level."
                        } else {
                            xp = total
                            feedback = "+40 XP ganho ($xp/100)."
                        }
                    })
                }
                MolimoDivider()
                MolimoLabeledToggle("Mostrar Valores Numéricos", showNumbers, { showNumbers = it })
                MolimoLabeledToggle("Recuperação Automática de Stamina", autoRecover, { autoRecover = it })
                MolimoLabeledToggle("Exibir Diálogo Cinematográfico", showDialogue, {
                    onPlaySound(UiAudioId.SELECT)
                    showDialogue = it
                })
                MolimoLabeledToggle("Margens Seguras", showSafeMargins, { showSafeMargins = it })
                Spacer(Modifier.height(2.dp))
                Text(feedback, fontFamily = JetBrainsMonoFontFamily, fontSize = 11.sp, color = MolimoColors.Sand)
            }
        }
    }
}
