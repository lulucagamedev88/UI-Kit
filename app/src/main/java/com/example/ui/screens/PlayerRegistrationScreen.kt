package com.example.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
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
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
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
import com.example.ui.components.MolimoPanel
import com.example.ui.components.PanelTier
import com.example.ui.components.PixelGridOverlay
import com.example.ui.components.SectionHeaderBlock
import com.example.ui.theme.CinzelFontFamily
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.ui.theme.MolimoColors
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private val VKB_ROWS: List<List<String>> = listOf(
    listOf("Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"),
    listOf("A", "S", "D", "F", "G", "H", "J", "K", "L"),
    listOf("Z", "X", "C", "V", "B", "N", "M", "-", "ENT")
)

private enum class RegTab(val label: String) {
    FLOW("Fluxo"),
    INTEGRITY("Validação"),
    AUDIO("Áudio")
}

private enum class FeedbackTone { NEUTRAL, ERROR, VALID }

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun PlayerRegistrationScreen(
    showGrid: Boolean,
    showVeins: Boolean,
    activeSlotId: Int,
    sessionPlayerName: String,
    hasActiveSave: Boolean,
    onBackToMainMenu: () -> Unit,
    onConfirmNewGame: (String, Int) -> Unit,
    onContinueExisting: () -> Unit,
    onPlaySound: (UiAudioId) -> Unit
) {
    var nameValue by remember { mutableStateOf("KIM") }
    val maxChars = 16
    var feedbackText by remember { mutableStateOf("Toque nas teclas virtuais para registar a guardiã.") }
    var feedbackTone by remember { mutableStateOf(FeedbackTone.NEUTRAL) }
    var selectedTab by remember { mutableStateOf(RegTab.FLOW) }
    var fadingOut by remember { mutableStateOf(false) }

    val scope = rememberCoroutineScope()
    val alpha by animateFloatAsState(if (fadingOut) 0f else 1f, tween(240), label = "reg_fade")

    val infinite = rememberInfiniteTransition(label = "caret")
    val caretAlpha by infinite.animateFloat(
        initialValue = 1f,
        targetValue = 0f,
        animationSpec = infiniteRepeatable(tween(520), RepeatMode.Reverse),
        label = "caret_blink"
    )

    BackHandler {
        onPlaySound(UiAudioId.EXIT)
        onBackToMainMenu()
    }

    fun validate(candidate: String): Pair<Boolean, String> {
        val trimmed = candidate.trim()
        return when {
            trimmed.isEmpty() -> false to "Introduza pelo menos 2 caracteres para a guardiã."
            trimmed.length < 2 -> false to "Mínimo de 2 caracteres."
            !Regex("^[A-Z0-9\\- ]+$").matches(trimmed) -> false to "Apenas letras A–Z, dígitos, hífen (-) ou espaço."
            else -> true to "Nome válido para Slot 0$activeSlotId: $trimmed"
        }
    }

    fun appendChar(ch: String) {
        val upper = ch.uppercase()
        if (nameValue.length >= maxChars) {
            onPlaySound(UiAudioId.EXIT)
            feedbackText = "Limite máximo de $maxChars caracteres atingido."
            feedbackTone = FeedbackTone.ERROR
            return
        }
        if (upper == " " && (nameValue.isEmpty() || nameValue.endsWith(" "))) {
            onPlaySound(UiAudioId.EXIT)
            return
        }
        onPlaySound(UiAudioId.ENTER)
        nameValue += upper
        val (valid, msg) = validate(nameValue)
        feedbackText = msg
        feedbackTone = if (valid) FeedbackTone.VALID else FeedbackTone.NEUTRAL
    }

    fun deleteChar() {
        onPlaySound(UiAudioId.EXIT)
        if (nameValue.isEmpty()) {
            feedbackText = "Campo vazio."
            feedbackTone = FeedbackTone.NEUTRAL
            return
        }
        nameValue = nameValue.dropLast(1)
        if (nameValue.isEmpty()) {
            feedbackText = "Introduza o nome da guardiã."
            feedbackTone = FeedbackTone.NEUTRAL
        } else {
            val (valid, msg) = validate(nameValue)
            feedbackText = msg
            feedbackTone = if (valid) FeedbackTone.VALID else FeedbackTone.NEUTRAL
        }
    }

    fun confirmName() {
        val (valid, msg) = validate(nameValue)
        if (!valid) {
            onPlaySound(UiAudioId.EXIT)
            feedbackText = msg
            feedbackTone = FeedbackTone.ERROR
            return
        }
        onPlaySound(UiAudioId.ENTER)
        scope.launch {
            fadingOut = true
            delay(260)
            fadingOut = false
            onConfirmNewGame(nameValue.trim(), activeSlotId)
        }
    }

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        SectionHeaderBlock(
            title = "01. Registo da Guardiã",
            subtitle = "Ecrã ENTER NAME com teclado virtual Q–P / A–L / Z–M, validação em tempo real e transição silenciosa."
        )

        MolimoPanel(
            tier = PanelTier.ANCESTRAL,
            tabTitle = "ENTER NAME · SLOT 0$activeSlotId",
            tabRight = {
                Text(
                    text = "${nameValue.length} / $maxChars",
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
                    .background(MolimoColors.Void)
            ) {
                DesolateBackdrop(
                    tone = BackdropTone.REGISTRATION,
                    alignRight = false,
                    modifier = Modifier.matchParentSize()
                )
                if (showGrid) PixelGridOverlay(Modifier.matchParentSize())

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .alpha(alpha)
                        .padding(18.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Text(
                        text = "ENTER NAME",
                        fontFamily = CinzelFontFamily,
                        fontWeight = FontWeight.Bold,
                        fontSize = 20.sp,
                        letterSpacing = 5.sp,
                        color = MolimoColors.Ivory
                    )

                    // Input readout frame with blinking caret
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 56.dp)
                            .background(MolimoColors.Void.copy(alpha = 0.88f))
                            .border(1.dp, MolimoColors.Champagne.copy(alpha = 0.72f))
                            .padding(horizontal = 16.dp, vertical = 12.dp),
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = nameValue.ifEmpty { " " },
                            fontFamily = CinzelFontFamily,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 22.sp,
                            letterSpacing = 4.sp,
                            color = MolimoColors.Ivory
                        )
                        Box(
                            modifier = Modifier
                                .padding(start = 3.dp)
                                .width(2.dp)
                                .height(22.dp)
                                .alpha(caretAlpha)
                                .background(MolimoColors.Champagne)
                        )
                    }

                    Text(
                        text = feedbackText,
                        fontSize = 11.sp,
                        color = when (feedbackTone) {
                            FeedbackTone.ERROR -> MolimoColors.ClayDanger
                            FeedbackTone.VALID -> MolimoColors.ApprovedText
                            FeedbackTone.NEUTRAL -> MolimoColors.Sand
                        },
                        textAlign = TextAlign.Center
                    )

                    // Virtual Keyboard Rows
                    Column(
                        modifier = Modifier.fillMaxWidth(),
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        VKB_ROWS.forEach { rowKeys ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(4.dp, Alignment.CenterHorizontally)
                            ) {
                                rowKeys.forEach { key ->
                                    val isEnter = key == "ENT"
                                    Box(
                                        modifier = Modifier
                                            .weight(if (isEnter) 1.6f else 1f)
                                            .minimumInteractiveComponentSize()
                                            .heightIn(min = 48.dp)
                                            .background(
                                                if (isEnter) MolimoColors.ChampagneStamina
                                                else MolimoColors.ObsidianDeep.copy(alpha = 0.88f)
                                            )
                                            .border(
                                                1.dp,
                                                if (isEnter) MolimoColors.Ivory else MolimoColors.Bronze.copy(alpha = 0.65f)
                                            )
                                            .clickable {
                                                if (isEnter) confirmName() else appendChar(key)
                                            },
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(
                                            text = key,
                                            fontFamily = JetBrainsMonoFontFamily,
                                            fontWeight = FontWeight.SemiBold,
                                            fontSize = if (isEnter) 11.sp else 13.sp,
                                            color = if (isEnter) MolimoColors.Void else MolimoColors.Ivory
                                        )
                                    }
                                }
                            }
                        }
                    }

                    // Action pills
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        MolimoButton(
                            text = "Espaço",
                            compact = true,
                            onClick = { appendChar(" ") }
                        )
                        MolimoButton(
                            text = "Apagar",
                            compact = true,
                            variant = ButtonVariant.DANGER,
                            modifier = Modifier.testTag("vkb_delete"),
                            onClick = { deleteChar() }
                        )
                        MolimoButton(
                            text = "Limpar",
                            compact = true,
                            variant = ButtonVariant.GHOST,
                            onClick = {
                                onPlaySound(UiAudioId.EXIT)
                                nameValue = ""
                                feedbackText = "Campo limpo."
                                feedbackTone = FeedbackTone.NEUTRAL
                            }
                        )
                    }

                    MolimoDivider()

                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        MolimoButton(
                            text = "Cancelar",
                            compact = true,
                            onClick = {
                                onPlaySound(UiAudioId.EXIT)
                                onBackToMainMenu()
                            }
                        )
                        if (hasActiveSave && sessionPlayerName.isNotEmpty()) {
                            MolimoButton(
                                text = "Continuar ($sessionPlayerName)",
                                compact = true,
                                onClick = {
                                    onPlaySound(UiAudioId.ENTER)
                                    onContinueExisting()
                                }
                            )
                        }
                        MolimoButton(
                            text = "Confirmar",
                            compact = true,
                            variant = ButtonVariant.PRIMARY,
                            sigil = ButtonSigil.DIAMOND,
                            modifier = Modifier.testTag("reg_confirm"),
                            onClick = { confirmName() }
                        )
                    }
                }
            }
        }

        // Specification inspector
        MolimoPanel(tier = PanelTier.ROYAL, tabTitle = "ESPECIFICAÇÃO", showVeins = showVeins) {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                FlowRow(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    RegTab.entries.forEach { tab ->
                        ArchitecturalTabButton(
                            text = tab.label,
                            active = selectedTab == tab,
                            onClick = {
                                onPlaySound(UiAudioId.SELECT)
                                selectedTab = tab
                            }
                        )
                    }
                }
                MolimoDivider()
                when (selectedTab) {
                    RegTab.FLOW -> Text(
                        text = "00 MainMenu.unity → 01 PlayerRegistration.unity → 02 Cutscene.unity → 03 GameplayUI.unity. O nome gravado persiste automaticamente no Slot 0$activeSlotId.",
                        fontSize = 12.sp,
                        color = MolimoColors.Parchment,
                        lineHeight = 18.sp
                    )
                    RegTab.INTEGRITY -> Text(
                        text = "Regras: 2 a 16 caracteres · apenas letras A–Z, dígitos, hífen (-) e espaço · impede espaços iniciais ou duplicados consecutivos.",
                        fontSize = 12.sp,
                        color = MolimoColors.Parchment,
                        lineHeight = 18.sp
                    )
                    RegTab.AUDIO -> Text(
                        text = "Inserção / Confirmar → UI_Enter.wav · Apagar / Cancelar / Erro → UI_Exit.wav · Navegação → UI_Select.wav. Transições permanecem em silêncio absoluto.",
                        fontSize = 12.sp,
                        color = MolimoColors.Parchment,
                        lineHeight = 18.sp
                    )
                }
            }
        }
    }
}
