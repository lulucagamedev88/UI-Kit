package com.example.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.GenericShape
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.material3.ripple
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.ItemRarity
import com.example.ui.theme.CinzelFontFamily
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.ui.theme.MolimoColors

enum class PanelTier { SIMPLE, ROYAL, ANCESTRAL }
enum class ButtonVariant { PRIMARY, SECONDARY, DANGER, GHOST }
enum class ButtonSigil { NONE, DIAMOND, CHEVRON }

@Composable
fun rememberAsymmetricChamferShape(cut: Dp = 9.dp): GenericShape {
    val cutPx = with(LocalDensity.current) { cut.toPx() }
    return remember(cutPx) {
        GenericShape { size, _ ->
            moveTo(cutPx, 0f)
            lineTo(size.width, 0f)
            lineTo(size.width, size.height - cutPx)
            lineTo(size.width - cutPx, size.height)
            lineTo(0f, size.height)
            lineTo(0f, cutPx)
            close()
        }
    }
}

@Composable
fun rememberAllChamferShape(cut: Dp = 6.dp): GenericShape {
    val cutPx = with(LocalDensity.current) { cut.toPx() }
    return remember(cutPx) {
        GenericShape { size, _ ->
            moveTo(cutPx, 0f)
            lineTo(size.width - cutPx, 0f)
            lineTo(size.width, cutPx)
            lineTo(size.width, size.height - cutPx)
            lineTo(size.width - cutPx, size.height)
            lineTo(cutPx, size.height)
            lineTo(0f, size.height - cutPx)
            lineTo(0f, cutPx)
            close()
        }
    }
}

@Composable
fun rememberHeaderTabShape(): GenericShape {
    val cutPx = with(LocalDensity.current) { 6.dp.toPx() }
    val slopePx = with(LocalDensity.current) { 14.dp.toPx() }
    return remember(cutPx, slopePx) {
        GenericShape { size, _ ->
            moveTo(cutPx, 0f)
            lineTo(size.width - slopePx, 0f)
            lineTo(size.width, size.height)
            lineTo(0f, size.height)
            lineTo(0f, cutPx)
            close()
        }
    }
}

@Composable
fun MolimoPanel(
    modifier: Modifier = Modifier,
    tier: PanelTier = PanelTier.ROYAL,
    tabTitle: String? = null,
    tabRight: (@Composable () -> Unit)? = null,
    showVeins: Boolean = true,
    veinsOpacity: Float = 0.045f,
    contentPadding: PaddingValues = PaddingValues(16.dp),
    content: @Composable BoxScope.() -> Unit
) {
    val borderColor = when (tier) {
        PanelTier.SIMPLE -> MolimoColors.Bronze.copy(alpha = 0.50f)
        PanelTier.ROYAL -> MolimoColors.Gold.copy(alpha = 0.55f)
        PanelTier.ANCESTRAL -> MolimoColors.Gold.copy(alpha = 0.70f)
    }
    val bgColor = when (tier) {
        PanelTier.SIMPLE -> MolimoColors.ObsidianDeep.copy(alpha = 0.86f)
        PanelTier.ROYAL -> MolimoColors.Void.copy(alpha = 0.90f)
        PanelTier.ANCESTRAL -> MolimoColors.Void.copy(alpha = 0.94f)
    }
    val tabShape = rememberHeaderTabShape()

    Column(modifier = modifier) {
        if (tabTitle != null || tabRight != null) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Bottom
            ) {
                if (tabTitle != null) {
                    Box(
                        modifier = Modifier
                            .clip(tabShape)
                            .background(MolimoColors.Void.copy(alpha = 0.96f))
                            .border(1.dp, borderColor, tabShape)
                            .padding(start = 12.dp, end = 22.dp, top = 5.dp, bottom = 5.dp)
                    ) {
                        Text(
                            text = tabTitle.uppercase(),
                            fontFamily = CinzelFontFamily,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 10.sp,
                            letterSpacing = 1.6.sp,
                            color = MolimoColors.Champagne,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                } else {
                    Spacer(Modifier.width(1.dp))
                }
                if (tabRight != null) {
                    Box(modifier = Modifier.padding(end = 6.dp, bottom = 4.dp)) {
                        tabRight()
                    }
                }
            }
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(bgColor)
                .border(1.dp, borderColor)
        ) {
            if (showVeins) {
                VeinsOverlay(
                    opacity = veinsOpacity,
                    modifier = Modifier.matchParentSize()
                )
            }
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(contentPadding),
                content = content
            )
        }
    }
}

@Composable
fun MolimoButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    variant: ButtonVariant = ButtonVariant.SECONDARY,
    sigil: ButtonSigil = ButtonSigil.NONE,
    enabled: Boolean = true,
    compact: Boolean = false
) {
    val shape = rememberAsymmetricChamferShape(cut = 9.dp)
    val bgColor = when {
        !enabled -> MolimoColors.Basalt.copy(alpha = 0.55f)
        variant == ButtonVariant.PRIMARY -> MolimoColors.ChampagneStamina
        variant == ButtonVariant.DANGER -> MolimoColors.Ruby.copy(alpha = 0.30f)
        variant == ButtonVariant.GHOST -> Color.Transparent
        else -> Color(0xFF0F0C09).copy(alpha = 0.85f)
    }
    val contentColor = when {
        !enabled -> MolimoColors.SandMuted
        variant == ButtonVariant.PRIMARY -> MolimoColors.ObsidianDeep
        variant == ButtonVariant.DANGER -> MolimoColors.Ivory
        else -> MolimoColors.Ivory
    }
    val strokeColor = when {
        !enabled -> MolimoColors.Earth.copy(alpha = 0.45f)
        variant == ButtonVariant.PRIMARY -> MolimoColors.Ivory.copy(alpha = 0.90f)
        variant == ButtonVariant.DANGER -> MolimoColors.RubyHighlight.copy(alpha = 0.85f)
        variant == ButtonVariant.GHOST -> MolimoColors.Bronze.copy(alpha = 0.45f)
        else -> MolimoColors.Gold.copy(alpha = 0.72f)
    }

    val minH = 48.dp
    val hPad = if (compact) 14.dp else 20.dp
    val vPad = if (compact) 8.dp else 11.dp
    val interactionSource = remember { MutableInteractionSource() }

    Box(
        modifier = modifier
            .minimumInteractiveComponentSize()
            .heightIn(min = minH)
            .clip(shape)
            .background(bgColor)
            .drawBehind {
                val cut = 9.dp.toPx()
                val path = Path().apply {
                    moveTo(cut, 0f)
                    lineTo(size.width, 0f)
                    lineTo(size.width, size.height - cut)
                    lineTo(size.width - cut, size.height)
                    lineTo(0f, size.height)
                    lineTo(0f, cut)
                    close()
                }
                drawPath(path, color = strokeColor, style = Stroke(width = 1.dp.toPx()))
                // Subtle diagonal sheen
                if (enabled && variant == ButtonVariant.PRIMARY) {
                    drawRect(
                        brush = Brush.linearGradient(
                            colors = listOf(Color.Transparent, Color.White.copy(alpha = 0.14f), Color.Transparent),
                            start = Offset(0f, 0f),
                            end = Offset(size.width, size.height)
                        )
                    )
                }
            }
            .clickable(
                enabled = enabled,
                role = Role.Button,
                interactionSource = interactionSource,
                indication = ripple(color = if (variant == ButtonVariant.PRIMARY) MolimoColors.Void else MolimoColors.Champagne),
                onClick = onClick
            )
            .padding(horizontal = hPad, vertical = vPad),
        contentAlignment = Alignment.Center
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            if (sigil == ButtonSigil.DIAMOND) {
                Canvas(modifier = Modifier.size(6.dp)) {
                    val path = Path().apply {
                        moveTo(size.width / 2f, 0f)
                        lineTo(size.width, size.height / 2f)
                        lineTo(size.width / 2f, size.height)
                        lineTo(0f, size.height / 2f)
                        close()
                    }
                    drawPath(path, color = if (variant == ButtonVariant.PRIMARY) MolimoColors.Void else MolimoColors.Champagne)
                }
            } else if (sigil == ButtonSigil.CHEVRON) {
                Text(
                    text = "›",
                    fontFamily = CinzelFontFamily,
                    fontSize = 14.sp,
                    color = contentColor,
                    fontWeight = FontWeight.Bold
                )
            }
            Text(
                text = text.uppercase(),
                fontFamily = CinzelFontFamily,
                fontWeight = if (variant == ButtonVariant.PRIMARY) FontWeight.Bold else FontWeight.SemiBold,
                fontSize = if (compact) 10.sp else 11.sp,
                letterSpacing = 1.5.sp,
                color = contentColor,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
fun ArchitecturalTabButton(
    text: String,
    active: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val textColor by animateColorAsState(
        targetValue = if (active) MolimoColors.Champagne else MolimoColors.Sand,
        animationSpec = tween(160),
        label = "tab_text"
    )
    val interactionSource = remember { MutableInteractionSource() }

    Column(
        modifier = modifier
            .minimumInteractiveComponentSize()
            .heightIn(min = 48.dp)
            .clickable(
                role = Role.Tab,
                interactionSource = interactionSource,
                indication = ripple(color = MolimoColors.Gold.copy(alpha = 0.25f)),
                onClick = onClick
            )
            .padding(horizontal = 10.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            text = text.uppercase(),
            fontFamily = CinzelFontFamily,
            fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
            fontSize = 10.sp,
            letterSpacing = 1.3.sp,
            color = textColor,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
        Spacer(Modifier.height(4.dp))
        Box(
            modifier = Modifier
                .width(if (active) 28.dp else 0.dp)
                .height(1.5.dp)
                .background(if (active) MolimoColors.Champagne else Color.Transparent)
        )
    }
}

@Composable
fun MenuListButton(
    label: String,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    subtitle: String? = null
) {
    val shape = rememberAsymmetricChamferShape(cut = 9.dp)
    val offsetX by animateDpAsState(targetValue = if (selected && enabled) 6.dp else 0.dp, label = "menu_nudge")
    val interactionSource = remember { MutableInteractionSource() }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .offset(x = offsetX)
            .minimumInteractiveComponentSize()
            .heightIn(min = 48.dp)
            .clip(shape)
            .background(
                when {
                    !enabled -> Color.Transparent
                    selected -> MolimoColors.Gold.copy(alpha = 0.14f)
                    else -> Color(0xFF0E0B08).copy(alpha = 0.45f)
                }
            )
            .drawBehind {
                if (selected && enabled) {
                    val cut = 9.dp.toPx()
                    val path = Path().apply {
                        moveTo(cut, 0f)
                        lineTo(size.width, 0f)
                        lineTo(size.width, size.height - cut)
                        lineTo(size.width - cut, size.height)
                        lineTo(0f, size.height)
                        lineTo(0f, cut)
                        close()
                    }
                    drawPath(path, MolimoColors.Champagne.copy(alpha = 0.72f), style = Stroke(1.dp.toPx()))
                    drawRect(
                        color = MolimoColors.Champagne,
                        topLeft = Offset(0f, cut),
                        size = androidx.compose.ui.geometry.Size(3.dp.toPx(), size.height - cut)
                    )
                } else {
                    drawLine(
                        color = MolimoColors.Bronze.copy(alpha = if (enabled) 0.25f else 0.12f),
                        start = Offset(0f, size.height - 1f),
                        end = Offset(size.width, size.height - 1f),
                        strokeWidth = 1f
                    )
                }
            }
            .clickable(
                enabled = enabled,
                role = Role.Button,
                interactionSource = interactionSource,
                indication = ripple(color = MolimoColors.Champagne),
                onClick = onClick
            )
            .padding(horizontal = 16.dp, vertical = 10.dp),
        contentAlignment = Alignment.CenterStart
    ) {
        Column {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text(
                    text = if (selected && enabled) "▸" else "·",
                    fontFamily = CinzelFontFamily,
                    color = when {
                        !enabled -> MolimoColors.Earth
                        selected -> MolimoColors.Champagne
                        else -> MolimoColors.Bronze
                    },
                    fontSize = 13.sp
                )
                Text(
                    text = label.uppercase(),
                    fontFamily = CinzelFontFamily,
                    fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                    fontSize = 13.sp,
                    letterSpacing = 2.sp,
                    color = when {
                        !enabled -> MolimoColors.SandMuted.copy(alpha = 0.55f)
                        selected -> MolimoColors.ChampagneWarm
                        else -> MolimoColors.Ivory
                    },
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
            if (subtitle != null) {
                Text(
                    text = subtitle,
                    fontFamily = JetBrainsMonoFontFamily,
                    fontSize = 10.sp,
                    color = MolimoColors.Sand,
                    modifier = Modifier.padding(start = 16.dp, top = 2.dp)
                )
            }
        }
    }
}

@Composable
fun MolimoSlot(
    modifier: Modifier = Modifier,
    size: Dp = 60.dp,
    rarity: ItemRarity? = null,
    selected: Boolean = false,
    quantity: Int? = null,
    onClick: (() -> Unit)? = null,
    content: @Composable BoxScope.() -> Unit
) {
    val shape = rememberAllChamferShape(cut = 5.dp)
    val bgColor = when (rarity) {
        ItemRarity.SAGRADO -> Color(0xFF1A140E).copy(alpha = 0.92f)
        ItemRarity.NOBRE -> Color(0xFF14100C).copy(alpha = 0.90f)
        else -> MolimoColors.ObsidianDeep.copy(alpha = 0.85f)
    }
    val borderColor = when {
        selected -> MolimoColors.ChampagneWarm
        rarity == ItemRarity.SAGRADO -> MolimoColors.Champagne.copy(alpha = 0.80f)
        rarity == ItemRarity.NOBRE -> MolimoColors.Gold.copy(alpha = 0.65f)
        else -> MolimoColors.Bronze.copy(alpha = 0.42f)
    }
    val baseMod = modifier
        .size(size)
        .clip(shape)
        .background(bgColor)
        .border(BorderStroke(if (selected) 1.5.dp else 1.dp, borderColor), shape)
    val finalMod = if (onClick != null) {
        baseMod.clickable(
            role = Role.Button,
            interactionSource = remember { MutableInteractionSource() },
            indication = ripple(color = MolimoColors.Champagne),
            onClick = onClick
        )
    } else baseMod

    Box(modifier = finalMod, contentAlignment = Alignment.Center) {
        content()
        if (quantity != null && quantity > 1) {
            Text(
                text = quantity.toString(),
                fontFamily = JetBrainsMonoFontFamily,
                fontWeight = FontWeight.Bold,
                fontSize = 10.sp,
                color = MolimoColors.Ivory,
                modifier = Modifier
                    .align(Alignment.BottomEnd)
                    .padding(end = 5.dp, bottom = 3.dp)
            )
        }
    }
}

@Composable
fun MolimoDivider(modifier: Modifier = Modifier) {
    Row(
        modifier = modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Box(
            modifier = Modifier
                .weight(1f)
                .height(1.dp)
                .background(MolimoColors.Bronze.copy(alpha = 0.40f))
        )
        Canvas(modifier = Modifier.size(6.dp)) {
            val path = Path().apply {
                moveTo(size.width / 2f, 0f)
                lineTo(size.width, size.height / 2f)
                lineTo(size.width / 2f, size.height)
                lineTo(0f, size.height / 2f)
                close()
            }
            drawPath(path, MolimoColors.Gold.copy(alpha = 0.85f))
        }
        Box(
            modifier = Modifier
                .weight(1f)
                .height(1.dp)
                .background(MolimoColors.Bronze.copy(alpha = 0.40f))
        )
    }
}

@Composable
fun MolimoProgressBar(
    label: String,
    current: Int,
    max: Int,
    fillColor: Color,
    modifier: Modifier = Modifier,
    trailCurrent: Int? = null,
    statusText: String? = null,
    height: Dp = 8.dp
) {
    val safeMax = max.coerceAtLeast(1)
    val frac = (current.toFloat() / safeMax).coerceIn(0f, 1f)
    val trailFrac = ((trailCurrent ?: current).toFloat() / safeMax).coerceIn(0f, 1f)

    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = label.uppercase(),
                fontFamily = CinzelFontFamily,
                fontSize = 10.sp,
                letterSpacing = 1.4.sp,
                color = MolimoColors.Champagne
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (statusText != null) {
                    Text(
                        text = statusText,
                        fontFamily = CinzelFontFamily,
                        fontSize = 9.sp,
                        letterSpacing = 1.2.sp,
                        color = MolimoColors.Sand
                    )
                }
                Text(
                    text = "$current / $safeMax",
                    fontFamily = JetBrainsMonoFontFamily,
                    fontSize = 10.sp,
                    color = MolimoColors.Ivory
                )
            }
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(height)
                .background(MolimoColors.ObsidianDeep)
                .border(1.dp, MolimoColors.Bronze.copy(alpha = 0.65f))
        ) {
            if (trailFrac > frac) {
                Box(
                    modifier = Modifier
                        .fillMaxHeight()
                        .fillMaxWidth(trailFrac)
                        .background(MolimoColors.RubyTrail)
                )
            }
            Box(
                modifier = Modifier
                    .fillMaxHeight()
                    .fillMaxWidth(frac)
                    .background(fillColor)
            )
        }
    }
}

@Composable
fun MolimoLabeledSlider(
    label: String,
    value: Float,
    valueRange: ClosedFloatingPointRange<Float>,
    onValueChange: (Float) -> Unit,
    displayValue: String,
    modifier: Modifier = Modifier
) {
    Column(modifier = modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(
                text = label,
                fontFamily = CinzelFontFamily,
                fontSize = 11.sp,
                letterSpacing = 1.2.sp,
                color = MolimoColors.Champagne
            )
            Text(
                text = displayValue,
                fontFamily = JetBrainsMonoFontFamily,
                fontSize = 11.sp,
                color = MolimoColors.Ivory
            )
        }
        Slider(
            value = value,
            onValueChange = onValueChange,
            valueRange = valueRange,
            colors = SliderDefaults.colors(
                thumbColor = MolimoColors.Champagne,
                activeTrackColor = MolimoColors.Gold,
                inactiveTrackColor = MolimoColors.Stone
            )
        )
    }
}

@Composable
fun MolimoLabeledToggle(
    label: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier
) {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = 48.dp)
            .clickable(
                role = Role.Switch,
                onClick = { onCheckedChange(!checked) }
            )
            .padding(vertical = 4.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = label,
            fontFamily = CinzelFontFamily,
            fontSize = 11.sp,
            letterSpacing = 1.2.sp,
            color = MolimoColors.Champagne
        )
        Switch(
            checked = checked,
            onCheckedChange = onCheckedChange,
            colors = SwitchDefaults.colors(
                checkedThumbColor = MolimoColors.Void,
                checkedTrackColor = MolimoColors.Champagne,
                uncheckedThumbColor = MolimoColors.Sand,
                uncheckedTrackColor = MolimoColors.Stone,
                uncheckedBorderColor = MolimoColors.Bronze
            )
        )
    }
}

@Composable
fun SectionHeaderBlock(
    title: String,
    subtitle: String,
    trailing: (@Composable () -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.Bottom
        ) {
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(
                    text = title.uppercase(),
                    fontFamily = CinzelFontFamily,
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 17.sp,
                    letterSpacing = 2.sp,
                    color = MolimoColors.Ivory
                )
                Text(
                    text = subtitle,
                    fontSize = 12.sp,
                    color = MolimoColors.Sand,
                    lineHeight = 16.sp
                )
            }
            if (trailing != null) {
                Spacer(Modifier.width(12.dp))
                trailing()
            }
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(1.dp)
                .background(MolimoColors.Bronze.copy(alpha = 0.28f))
        )
    }
}

@Composable
fun MetricStripCard(label: String, value: String, valueColor: Color = MolimoColors.Ivory, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier
            .drawBehind {
                drawLine(
                    color = MolimoColors.Bronze.copy(alpha = 0.45f),
                    start = Offset(0f, 4.dp.toPx()),
                    end = Offset(0f, size.height - 4.dp.toPx()),
                    strokeWidth = 1.5.dp.toPx()
                )
            }
            .padding(start = 10.dp, top = 4.dp, bottom = 4.dp)
    ) {
        Text(
            text = label.uppercase(),
            fontFamily = CinzelFontFamily,
            fontSize = 9.sp,
            letterSpacing = 1.2.sp,
            color = MolimoColors.Sand
        )
        Text(
            text = value,
            fontFamily = JetBrainsMonoFontFamily,
            fontWeight = FontWeight.Medium,
            fontSize = 13.sp,
            color = valueColor
        )
    }
}
