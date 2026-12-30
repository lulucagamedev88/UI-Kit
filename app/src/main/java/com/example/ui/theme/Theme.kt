package com.example.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp

private val MolimoDarkColorScheme = darkColorScheme(
    primary = MolimoColors.Gold,
    onPrimary = MolimoColors.ObsidianDeep,
    primaryContainer = MolimoColors.ChampagneStamina,
    onPrimaryContainer = MolimoColors.Void,
    secondary = MolimoColors.Champagne,
    onSecondary = MolimoColors.Void,
    secondaryContainer = MolimoColors.Umber,
    onSecondaryContainer = MolimoColors.Ivory,
    tertiary = MolimoColors.SolarAmber,
    onTertiary = MolimoColors.Void,
    background = MolimoColors.Void,
    onBackground = MolimoColors.Ivory,
    surface = MolimoColors.Basalt,
    onSurface = MolimoColors.Ivory,
    surfaceVariant = MolimoColors.Umber,
    onSurfaceVariant = MolimoColors.Parchment,
    outline = MolimoColors.Bronze,
    outlineVariant = MolimoColors.Earth,
    error = MolimoColors.RubyHighlight,
    onError = MolimoColors.Ivory
)

val MolimoShapes = Shapes(
    small = RoundedCornerShape(0.dp),
    medium = RoundedCornerShape(0.dp),
    large = RoundedCornerShape(0.dp)
)

@Composable
fun MolimoTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = MolimoDarkColorScheme,
        typography = MolimoTypography,
        shapes = MolimoShapes,
        content = content
    )
}
