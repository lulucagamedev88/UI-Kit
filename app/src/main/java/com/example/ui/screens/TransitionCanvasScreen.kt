package com.example.ui.screens

import androidx.compose.foundation.Canvas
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
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.components.ButtonSigil
import com.example.ui.components.ButtonVariant
import com.example.ui.components.MetricStripCard
import com.example.ui.components.MolimoButton
import com.example.ui.components.MolimoDivider
import com.example.ui.components.MolimoLabeledSlider
import com.example.ui.components.MolimoPanel
import com.example.ui.components.PanelTier
import com.example.ui.components.PixelGridOverlay
import com.example.ui.components.SectionHeaderBlock
import com.example.ui.components.VeinsOverlay
import com.example.ui.theme.CinzelFontFamily
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.ui.theme.MolimoColors
import kotlinx.coroutines.delay

private enum class TransPhase { OPEN, CLOSING, CLOSED_HOLD, OPENING }
private enum class PropDirection(val label: String) {
    EDGES_TO_CENTER("Extremidades → Centro"),
    CENTER_TO_EDGES("Centro → Extremidades"),
    LEFT_TO_RIGHT("Esquerda → Direita"),
    RIGHT_TO_LEFT("Direita → Esquerda"),
    TOP_TO_BOTTOM("Cima → Baixo"),
    BOTTOM_TO_TOP("Baixo → Cima")
}

private val GOLD_PRESETS = listOf(
    "Ouro Antigo" to Color(0xFFC8A25A),
    "Ouro Champanhe" to Color(0xFFE6D3A3),
    "Bronze" to Color(0xFF7A5E3B)
)

private val BG_PRESETS = listOf(
    "Obsidiana" to Color(0xFF0B0907),
    "Castanho" to Color(0xFF14110E),
    "Marrom" to Color(0xFF1B1510),
    "Preto" to Color(0xFF070605)
)

private const val COLS = 16
private const val ROWS = 9

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun TransitionCanvasScreen(
    showGrid: Boolean,
    showVeins: Boolean
) {
    var phase by remember { mutableStateOf(TransPhase.OPEN) }
    var activeScene by remember { mutableStateOf("A") }
    var progress by remember { mutableFloatStateOf(0f) }
    var direction by remember { mutableStateOf(PropDirection.EDGES_TO_CENTER) }
    var goldIndex by remember { mutableStateOf(0) }
    var bgIndex by remember { mutableStateOf(0) }
    var durationMs by remember { mutableFloatStateOf(720f) }
    var veinsOpacity by remember { mutableFloatStateOf(0.65f) }

    val goldColor = GOLD_PRESETS[goldIndex].second
    val bgColor = BG_PRESETS[bgIndex].second

    val cellOrders = remember(direction) {
        FloatArray(COLS * ROWS) { idx ->
            val col = idx % COLS
            val row = idx / COLS
            val nx = (col + 0.5f) / COLS
            val ny = (row + 0.5f) / ROWS
            val edgeDist = minOf(nx, 1f - nx, ny, 1f - ny) * 2f
            val jitter = (((col * 37 + row * 19 + col * row * 7) % 13) / 13f) * 0.16f
            val base = when (direction) {
                PropDirection.EDGES_TO_CENTER -> edgeDist
                PropDirection.CENTER_TO_EDGES -> 1f - edgeDist
                PropDirection.LEFT_TO_RIGHT -> nx
                PropDirection.RIGHT_TO_LEFT -> 1f - nx
                PropDirection.TOP_TO_BOTTOM -> ny
                PropDirection.BOTTOM_TO_TOP -> 1f - ny
            }
            (base * 0.84f + jitter).coerceIn(0f, 1f)
        }
    }

    LaunchedEffect(phase) {
        when (phase) {
            TransPhase.CLOSING -> {
                val steps = 24
                val stepDelay = (durationMs / steps).toLong().coerceAtLeast(16L)
                for (i in 0..steps) {
                    progress = i / steps.toFloat()
                    delay(stepDelay)
                }
                phase = TransPhase.CLOSED_HOLD
            }
            TransPhase.CLOSED_HOLD -> {
                activeScene = if (activeScene == "A") "B" else "A"
                delay(280)
                phase = TransPhase.OPENING
            }
            TransPhase.OPENING -> {
                val steps = 24
                val stepDelay = (durationMs / steps).toLong().coerceAtLeast(16L)
                for (i in 0..steps) {
                    progress = 1f - (i / steps.toFloat())
                    delay(stepDelay)
                }
                progress = 0f
                phase = TransPhase.OPEN
            }
            TransPhase.OPEN -> Unit
        }
    }

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        SectionHeaderBlock(
            title = "04. Transition Canvas — The Veins",
            subtitle = "Cortina silenciosa progressiva 16×9 com padrão original As Veias do Reino. Zero áudio em transições."
        )

        MolimoPanel(
            tier = PanelTier.ANCESTRAL,
            tabTitle = "TRANSITION CANVAS",
            tabRight = {
                Text(
                    text = "CENA $activeScene · ${(progress * 100).toInt()}%",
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
                    .height(220.dp)
                    .background(if (activeScene == "A") Color(0xFF17130F) else Color(0xFF100E0C))
            ) {
                // Active Demo Scene Backdrop
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(18.dp),
                    verticalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = if (activeScene == "A") "CENA A · MENU PRINCIPAL / CUTSCENE" else "CENA B · GAMEPLAY / REGIÃO",
                            fontFamily = CinzelFontFamily,
                            fontSize = 11.sp,
                            letterSpacing = 1.6.sp,
                            color = if (activeScene == "A") MolimoColors.Champagne else MolimoColors.Ivory
                        )
                        Text(
                            text = "SILENCIOSA",
                            fontFamily = JetBrainsMonoFontFamily,
                            fontSize = 10.sp,
                            color = MolimoColors.Sand
                        )
                    }

                    // Minimalist ruin pillar motif
                    Canvas(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(80.dp)
                    ) {
                        val floorY = size.height * 0.85f
                        drawRect(Color(0xFF221C16), Offset(0f, floorY), Size(size.width, size.height - floorY))
                        drawRect(if (activeScene == "A") Color(0xFF5E4B38) else MolimoColors.Gold.copy(alpha = 0.55f), Offset(0f, floorY - 2.dp.toPx()), Size(size.width, 2.dp.toPx()))
                        val cx = size.width / 2f
                        drawRect(Color(0xFF2E2720), Offset(cx - 60.dp.toPx(), floorY - 56.dp.toPx()), Size(18.dp.toPx(), 56.dp.toPx()))
                        drawRect(Color(0xFF2E2720), Offset(cx + 42.dp.toPx(), floorY - 56.dp.toPx()), Size(18.dp.toPx(), 56.dp.toPx()))
                        drawRect(Color(0xFF5E4B38), Offset(cx - 42.dp.toPx(), floorY - 62.dp.toPx()), Size(84.dp.toPx(), 8.dp.toPx()))
                        drawRect(goldColor, Offset(cx - 8.dp.toPx(), floorY - 72.dp.toPx()), Size(16.dp.toPx(), 12.dp.toPx()))
                    }

                    Text(
                        text = if (activeScene == "A") "Estado: Cena Atual Ativa" else "Nova cena revelada",
                        fontSize = 11.sp,
                        color = MolimoColors.Sand
                    )
                }

                if (showGrid) PixelGridOverlay(Modifier.fillMaxSize())

                // Progressive Curtain Overlay
                if (progress > 0.002f) {
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        val cw = size.width / COLS
                        val ch = size.height / ROWS
                        val full = progress >= 0.995f
                        for (row in 0 until ROWS) {
                            for (col in 0 until COLS) {
                                val order = cellOrders[row * COLS + col]
                                val threshold = order * 0.72f
                                val local = if (full) 1f else ((progress - threshold) / 0.22f).coerceIn(0f, 1f)
                                if (local > 0.001f) {
                                    drawRect(
                                        color = bgColor.copy(alpha = local),
                                        topLeft = Offset(col * cw, row * ch),
                                        size = Size(cw + 1f, ch + 1f)
                                    )
                                }
                            }
                        }
                    }

                    VeinsOverlay(
                        opacity = (veinsOpacity * progress).coerceIn(0f, 1f),
                        tintColor = goldColor,
                        modifier = Modifier.fillMaxSize()
                    )

                    val sigilAlpha = ((progress - 0.38f) / 0.45f).coerceIn(0f, 1f)
                    if (sigilAlpha > 0.02f) {
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .alpha(sigilAlpha),
                            contentAlignment = Alignment.Center
                        ) {
                            Canvas(modifier = Modifier.size(180.dp, 40.dp)) {
                                val cy = size.height / 2f
                                val cx = size.width / 2f
                                drawLine(goldColor.copy(alpha = 0.55f), Offset(0f, cy), Offset(cx - 22.dp.toPx(), cy), 1.dp.toPx())
                                drawLine(goldColor.copy(alpha = 0.55f), Offset(cx + 22.dp.toPx(), cy), Offset(size.width, cy), 1.dp.toPx())
                                val outer = Path().apply {
                                    moveTo(cx, cy - 14.dp.toPx())
                                    lineTo(cx + 14.dp.toPx(), cy)
                                    lineTo(cx, cy + 14.dp.toPx())
                                    lineTo(cx - 14.dp.toPx(), cy)
                                    close()
                                }
                                drawPath(outer, bgColor)
                                drawPath(outer, goldColor, style = Stroke(1.5.dp.toPx()))
                                val inner = Path().apply {
                                    moveTo(cx, cy - 5.dp.toPx())
                                    lineTo(cx + 5.dp.toPx(), cy)
                                    lineTo(cx, cy + 5.dp.toPx())
                                    lineTo(cx - 5.dp.toPx(), cy)
                                    close()
                                }
                                drawPath(inner, goldColor)
                            }
                        }
                    }
                }
            }
        }

        MolimoPanel(tier = PanelTier.ROYAL, tabTitle = "PARÂMETROS THE VEINS", showVeins = showVeins) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    MolimoButton(
                        text = if (phase == TransPhase.OPEN) "Executar Transição (Cena A ↔ B)" else "A Transitar...",
                        enabled = phase == TransPhase.OPEN,
                        variant = ButtonVariant.PRIMARY,
                        sigil = ButtonSigil.DIAMOND,
                        onClick = { phase = TransPhase.CLOSING }
                    )
                }

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    MetricStripCard("Fase", phase.name, MolimoColors.Champagne, Modifier.weight(1f))
                    MetricStripCard("Cobertura", "${(progress * 100).toInt()}%", MolimoColors.Ivory, Modifier.weight(1f))
                    MetricStripCard("Áudio", "Silêncio", MolimoColors.ChampagneStamina, Modifier.weight(1f))
                }

                MolimoDivider()

                Text("DIREÇÃO DE PROPAGAÇÃO", fontFamily = CinzelFontFamily, fontSize = 10.sp, letterSpacing = 1.4.sp, color = MolimoColors.Sand)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    PropDirection.entries.forEach { dir ->
                        MolimoButton(
                            text = dir.label,
                            compact = true,
                            variant = if (direction == dir) ButtonVariant.PRIMARY else ButtonVariant.SECONDARY,
                            onClick = { direction = dir }
                        )
                    }
                }

                MolimoLabeledSlider("Duração", durationMs, 300f..1400f, { durationMs = it }, "${durationMs.toInt()} ms")
                MolimoLabeledSlider("Opacidade The Veins", veinsOpacity, 0.2f..1f, { veinsOpacity = it }, "${(veinsOpacity * 100).toInt()}%")

                Text("COR DOURADA", fontFamily = CinzelFontFamily, fontSize = 10.sp, letterSpacing = 1.4.sp, color = MolimoColors.Sand)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    GOLD_PRESETS.forEachIndexed { idx, (label, _) ->
                        MolimoButton(label, compact = true, variant = if (goldIndex == idx) ButtonVariant.PRIMARY else ButtonVariant.SECONDARY, onClick = { goldIndex = idx })
                    }
                }

                Text("COR DE FUNDO", fontFamily = CinzelFontFamily, fontSize = 10.sp, letterSpacing = 1.4.sp, color = MolimoColors.Sand)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    BG_PRESETS.forEachIndexed { idx, (label, _) ->
                        MolimoButton(label, compact = true, variant = if (bgIndex == idx) ButtonVariant.PRIMARY else ButtonVariant.SECONDARY, onClick = { bgIndex = idx })
                    }
                }
            }
        }
    }
}
