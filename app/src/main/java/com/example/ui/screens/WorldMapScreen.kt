package com.example.ui.screens

import androidx.annotation.DrawableRes
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.audio.UiAudioId
import com.example.ui.components.ArchitecturalTabButton
import com.example.ui.components.ButtonSigil
import com.example.ui.components.ButtonVariant
import com.example.ui.components.CrispDrawableImage
import com.example.ui.components.MolimoButton
import com.example.ui.components.MolimoDivider
import com.example.ui.components.MolimoPanel
import com.example.ui.components.PanelTier
import com.example.ui.components.PixelGridOverlay
import com.example.ui.components.SectionHeaderBlock
import com.example.ui.theme.CinzelFontFamily
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.ui.theme.MolimoColors
import kotlin.math.roundToInt

private enum class ExplorationState(val label: String) {
    EXPLORED("Explorada"),
    DISCOVERED("Descoberta"),
    UNKNOWN("Desconhecida")
}

private data class MapRegion(
    val id: String,
    val name: String,
    val code: String,
    val state: ExplorationState,
    val description: String,
    val xPct: Float,
    val yPct: Float,
    val wPct: Float,
    val hPct: Float
)

private data class MapMarker(
    val id: String,
    val label: String,
    val kind: String,
    @DrawableRes val iconRes: Int,
    val regionId: String,
    val xPct: Float,
    val yPct: Float,
    val description: String
)

private data class LegendItem(val id: String, val label: String, val kind: String, val visible: Boolean)

private val INITIAL_REGIONS = listOf(
    MapRegion("reg-central", "Setor Cartográfico 01 (Centro)", "SEC-01", ExplorationState.EXPLORED, "Área demonstrativa explorada. Pronta para receber a cartografia definitiva.", 0.37f, 0.36f, 0.26f, 0.28f),
    MapRegion("reg-north", "Setor Cartográfico 02 (Norte)", "SEC-02", ExplorationState.DISCOVERED, "Zona descoberta a norte, com marcadores preliminares ainda por confirmar.", 0.38f, 0.10f, 0.24f, 0.22f),
    MapRegion("reg-east", "Setor Cartográfico 03 (Este)", "SEC-03", ExplorationState.EXPLORED, "Quadrante este explorado com pontos de interesse configuráveis.", 0.68f, 0.34f, 0.23f, 0.28f),
    MapRegion("reg-west", "Setor Cartográfico 04 (Oeste)", "SEC-04", ExplorationState.UNKNOWN, "Registo oculto reservado para futura descoberta durante a exploração.", 0.09f, 0.33f, 0.24f, 0.30f),
    MapRegion("reg-south", "Setor Cartográfico 05 (Sul)", "SEC-05", ExplorationState.DISCOVERED, "Área descoberta com passagem atualmente bloqueada até progressão futura.", 0.39f, 0.68f, 0.24f, 0.22f)
)

private val INITIAL_MARKERS = listOf(
    MapMarker("mk-objective", "Objetivo Principal (Demo)", "objective", R.drawable.map_marker_objective, "reg-north", 0.50f, 0.21f, "Marcador genérico configurável para o objetivo principal ativo."),
    MapMarker("mk-important", "Área Importante (Demo)", "important", R.drawable.map_marker_important, "reg-central", 0.44f, 0.46f, "Ponto estrutural demonstrativo dentro do setor explorado."),
    MapMarker("mk-poi-east", "Ponto de Interesse A (Demo)", "poi", R.drawable.map_marker_poi, "reg-east", 0.79f, 0.47f, "Marco genérico configurável para locais secundários ou santuários."),
    MapMarker("mk-poi-west", "Ponto de Interesse B (Demo)", "poi", R.drawable.map_marker_poi, "reg-west", 0.20f, 0.48f, "Marcador oculto enquanto a região permanecer no estado Desconhecida."),
    MapMarker("mk-locked", "Região Bloqueada (Demo)", "locked", R.drawable.map_marker_locked, "reg-south", 0.51f, 0.78f, "Acesso restrito demonstrativo aguardando condição de desbloqueio.")
)

private val INITIAL_LEGEND = listOf(
    LegendItem("leg-kim", "Kim — Posição atual", "kim", true),
    LegendItem("leg-obj", "Objetivo principal", "objective", true),
    LegendItem("leg-poi", "Ponto de interesse", "poi", true),
    LegendItem("leg-imp", "Área importante", "important", true),
    LegendItem("leg-lock", "Região bloqueada", "locked", true)
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun WorldMapScreen(
    showGrid: Boolean,
    showVeins: Boolean,
    onPlaySound: (UiAudioId) -> Unit
) {
    var regions by remember { mutableStateOf(INITIAL_REGIONS) }
    var selectedRegionId by remember { mutableStateOf("reg-central") }
    var selectedMarkerId by remember { mutableStateOf<String?>(null) }
    var panX by remember { mutableFloatStateOf(0f) }
    var panY by remember { mutableFloatStateOf(0f) }
    var zoom by remember { mutableFloatStateOf(1f) }
    var showLegend by remember { mutableStateOf(true) }
    var legendItems by remember { mutableStateOf(INITIAL_LEGEND) }

    val selectedRegion = regions.firstOrNull { it.id == selectedRegionId } ?: regions.first()
    val selectedMarker = INITIAL_MARKERS.firstOrNull { it.id == selectedMarkerId }

    fun isKindVisible(kind: String): Boolean {
        return legendItems.firstOrNull { it.kind == kind }?.visible ?: true
    }

    fun cycleRegionState(regionId: String) {
        onPlaySound(UiAudioId.ENTER)
        regions = regions.map { reg ->
            if (reg.id == regionId) {
                val nextState = when (reg.state) {
                    ExplorationState.UNKNOWN -> ExplorationState.DISCOVERED
                    ExplorationState.DISCOVERED -> ExplorationState.EXPLORED
                    ExplorationState.EXPLORED -> ExplorationState.UNKNOWN
                }
                reg.copy(state = nextState)
            } else reg
        }
    }

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        SectionHeaderBlock(
            title = "03. Mapa do Mundo",
            subtitle = "Artefacto cartográfico com pan/zoom, regiões exploradas/descobertas/ocultas e legenda configurável.",
            trailing = {
                Text(
                    text = "${(zoom * 100).roundToInt()}%",
                    fontFamily = JetBrainsMonoFontFamily,
                    fontSize = 11.sp,
                    color = MolimoColors.Champagne
                )
            }
        )

        MolimoPanel(
            tier = PanelTier.ANCESTRAL,
            tabTitle = "WORLD MAP",
            tabRight = {
                Text(
                    text = selectedRegion.code,
                    fontFamily = JetBrainsMonoFontFamily,
                    fontSize = 10.sp,
                    color = MolimoColors.Gold
                )
            },
            showVeins = showVeins,
            veinsOpacity = 0.04f,
            contentPadding = PaddingValues(12.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                // Interactive Cartography Viewport
                BoxWithConstraints(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(300.dp)
                        .clipToBounds()
                        .background(MolimoColors.Basalt)
                        .border(1.dp, MolimoColors.Gold.copy(alpha = 0.55f))
                        .pointerInput(Unit) {
                            detectDragGestures { change, dragAmount ->
                                change.consume()
                                panX = (panX + dragAmount.x).coerceIn(-140f, 140f)
                                panY = (panY + dragAmount.y).coerceIn(-100f, 100f)
                            }
                        }
                ) {
                    val density = LocalDensity.current
                    val mapW = maxWidth
                    val mapH = maxHeight
                    val wPx = with(density) { mapW.toPx() }
                    val hPx = with(density) { mapH.toPx() }

                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .graphicsLayer(
                                scaleX = zoom,
                                scaleY = zoom,
                                translationX = panX,
                                translationY = panY
                            )
                    ) {
                        // Subtle cartographic grid lines
                        PixelGridOverlay(modifier = Modifier.fillMaxSize())

                        // Regions
                        regions.forEach { reg ->
                            val isSelected = reg.id == selectedRegionId
                            val borderColor = when {
                                isSelected -> MolimoColors.ChampagneWarm
                                reg.state == ExplorationState.EXPLORED -> MolimoColors.Gold.copy(alpha = 0.65f)
                                reg.state == ExplorationState.DISCOVERED -> MolimoColors.Bronze.copy(alpha = 0.6f)
                                else -> MolimoColors.Earth.copy(alpha = 0.5f)
                            }
                            val bgColor = when (reg.state) {
                                ExplorationState.EXPLORED -> MolimoColors.Gold.copy(alpha = 0.12f)
                                ExplorationState.DISCOVERED -> MolimoColors.Bronze.copy(alpha = 0.10f)
                                ExplorationState.UNKNOWN -> Color(0xFF060504).copy(alpha = 0.88f)
                            }
                            Box(
                                modifier = Modifier
                                    .offset {
                                        IntOffset((reg.xPct * wPx).roundToInt(), (reg.yPct * hPx).roundToInt())
                                    }
                                    .size(mapW * reg.wPct, mapH * reg.hPct)
                                    .background(bgColor)
                                    .border(if (isSelected) 1.5.dp else 1.dp, borderColor)
                                    .clickable {
                                        onPlaySound(UiAudioId.SELECT)
                                        selectedRegionId = reg.id
                                        selectedMarkerId = null
                                    }
                                    .padding(6.dp)
                            ) {
                                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Text(
                                        text = if (reg.state == ExplorationState.UNKNOWN) "???" else reg.code,
                                        fontFamily = JetBrainsMonoFontFamily,
                                        fontSize = 9.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = if (reg.state == ExplorationState.UNKNOWN) MolimoColors.SandMuted else MolimoColors.Champagne
                                    )
                                    Text(
                                        text = reg.state.label,
                                        fontSize = 8.sp,
                                        color = MolimoColors.Sand
                                    )
                                }
                            }
                        }

                        // Markers
                        INITIAL_MARKERS.forEach { mk ->
                            val reg = regions.firstOrNull { it.id == mk.regionId }
                            if (reg != null && reg.state != ExplorationState.UNKNOWN && isKindVisible(mk.kind)) {
                                Box(
                                    modifier = Modifier
                                        .offset {
                                            IntOffset(
                                                (mk.xPct * wPx - 12.dp.toPx()).roundToInt(),
                                                (mk.yPct * hPx - 12.dp.toPx()).roundToInt()
                                            )
                                        }
                                        .size(28.dp)
                                        .clickable {
                                            onPlaySound(UiAudioId.ENTER)
                                            selectedMarkerId = mk.id
                                            selectedRegionId = mk.regionId
                                        },
                                    contentAlignment = Alignment.Center
                                ) {
                                    CrispDrawableImage(
                                        drawableRes = mk.iconRes,
                                        contentDescription = mk.label,
                                        modifier = Modifier.size(if (selectedMarkerId == mk.id) 24.dp else 18.dp)
                                    )
                                }
                            }
                        }

                        // Kim Marker
                        if (isKindVisible("kim")) {
                            Box(
                                modifier = Modifier
                                    .offset {
                                        IntOffset(
                                            (0.52f * wPx - 12.dp.toPx()).roundToInt(),
                                            (0.50f * hPx - 12.dp.toPx()).roundToInt()
                                        )
                                    }
                                    .size(24.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                CrispDrawableImage(
                                    drawableRes = R.drawable.map_marker_kim,
                                    contentDescription = "Posição de Kim",
                                    modifier = Modifier.size(20.dp)
                                )
                            }
                        }
                    }

                    if (showGrid) PixelGridOverlay(Modifier.fillMaxSize())

                    // Compass rose overlay top-right
                    CrispDrawableImage(
                        drawableRes = R.drawable.map_compass_rose_base,
                        contentDescription = "Rosa dos ventos",
                        modifier = Modifier
                            .align(Alignment.TopEnd)
                            .padding(10.dp)
                            .size(38.dp)
                    )
                }

                // Controls strip: Pan + Zoom + Legend toggle
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    MolimoButton(text = "↑", compact = true, onClick = { onPlaySound(UiAudioId.SELECT); panY = (panY + 32f).coerceIn(-100f, 100f) })
                    MolimoButton(text = "↓", compact = true, onClick = { onPlaySound(UiAudioId.SELECT); panY = (panY - 32f).coerceIn(-100f, 100f) })
                    MolimoButton(text = "←", compact = true, onClick = { onPlaySound(UiAudioId.SELECT); panX = (panX + 40f).coerceIn(-140f, 140f) })
                    MolimoButton(text = "→", compact = true, onClick = { onPlaySound(UiAudioId.SELECT); panX = (panX - 40f).coerceIn(-140f, 140f) })
                    MolimoButton(text = "Zoom +", compact = true, onClick = { onPlaySound(UiAudioId.SELECT); zoom = (zoom + 0.15f).coerceAtMost(2.2f) })
                    MolimoButton(text = "Zoom −", compact = true, onClick = { onPlaySound(UiAudioId.SELECT); zoom = (zoom - 0.15f).coerceAtLeast(0.75f) })
                    MolimoButton(text = "Centrar", compact = true, variant = ButtonVariant.GHOST, onClick = {
                        onPlaySound(UiAudioId.SELECT)
                        panX = 0f; panY = 0f; zoom = 1f
                    })
                    MolimoButton(
                        text = if (showLegend) "Ocultar Legenda" else "Mostrar Legenda",
                        compact = true,
                        onClick = { onPlaySound(UiAudioId.SELECT); showLegend = !showLegend }
                    )
                }

                MolimoDivider()

                // Info Panel for selected region or marker
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        text = selectedMarker?.label ?: selectedRegion.name,
                        fontFamily = CinzelFontFamily,
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 15.sp,
                        color = MolimoColors.Champagne
                    )
                    Text(
                        text = "Estado: ${selectedRegion.state.label} · ${selectedRegion.code}",
                        fontFamily = JetBrainsMonoFontFamily,
                        fontSize = 11.sp,
                        color = MolimoColors.Gold
                    )
                    Text(
                        text = selectedMarker?.description ?: selectedRegion.description,
                        fontSize = 12.sp,
                        color = MolimoColors.Parchment,
                        lineHeight = 18.sp
                    )
                    Spacer(Modifier.height(4.dp))
                    MolimoButton(
                        text = "Alternar Estado da Região",
                        compact = true,
                        variant = ButtonVariant.PRIMARY,
                        sigil = ButtonSigil.DIAMOND,
                        onClick = { cycleRegionState(selectedRegion.id) }
                    )
                }

                if (showLegend) {
                    MolimoDivider()
                    Text(
                        text = "LEGENDA INTERATIVA (TOQUE PARA FILTRAR)",
                        fontFamily = CinzelFontFamily,
                        fontSize = 10.sp,
                        letterSpacing = 1.4.sp,
                        color = MolimoColors.Sand
                    )
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        legendItems.forEach { item ->
                            ArchitecturalTabButton(
                                text = "${if (item.visible) "●" else "○"} ${item.label}",
                                active = item.visible,
                                onClick = {
                                    onPlaySound(UiAudioId.SELECT)
                                    legendItems = legendItems.map {
                                        if (it.id == item.id) it.copy(visible = !it.visible) else it
                                    }
                                }
                            )
                        }
                    }
                }
            }
        }
    }
}
