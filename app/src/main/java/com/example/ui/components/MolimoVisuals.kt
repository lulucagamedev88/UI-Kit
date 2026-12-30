package com.example.ui.components

import android.graphics.BitmapFactory
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.ShaderBrush
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.ImageShader
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.SpriteKey
import com.example.ui.theme.MolimoColors

enum class BackdropTone {
    MENU,
    LOADING,
    REGISTRATION,
    MODAL,
    HUD,
    AMBIENT
}

private data class DustMote(val xFrac: Float, val yFrac: Float, val radiusDp: Float, val phase: Float)

private val DUST_MOTES = listOf(
    DustMote(0.14f, 0.26f, 1.5f, 0.0f),
    DustMote(0.28f, 0.62f, 1.4f, 0.18f),
    DustMote(0.44f, 0.38f, 1.5f, 0.35f),
    DustMote(0.61f, 0.22f, 1.3f, 0.52f),
    DustMote(0.72f, 0.54f, 1.8f, 0.66f),
    DustMote(0.84f, 0.34f, 1.4f, 0.80f),
    DustMote(0.36f, 0.78f, 1.3f, 0.25f),
    DustMote(0.54f, 0.71f, 1.5f, 0.90f)
)

@Composable
fun DesolateBackdrop(
    modifier: Modifier = Modifier,
    tone: BackdropTone = BackdropTone.MENU,
    alignRight: Boolean = true,
    showDust: Boolean = true
) {
    val infinite = rememberInfiniteTransition(label = "dust_motes")
    val drift by infinite.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 12000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "drift"
    )

    Box(modifier = modifier.fillMaxSize()) {
        Image(
            painter = painterResource(id = R.drawable.desolate_solar_ruins_bg),
            contentDescription = stringResource(id = R.string.desc_ruins_backdrop),
            contentScale = ContentScale.Crop,
            alignment = if (alignRight) Alignment.CenterEnd else Alignment.Center,
            modifier = Modifier.fillMaxSize()
        )

        Canvas(modifier = Modifier.fillMaxSize()) {
            // Directional sepia haze & contrast scrim
            when (tone) {
                BackdropTone.LOADING -> drawRect(
                    brush = Brush.verticalGradient(
                        0f to MolimoColors.Void.copy(alpha = 0.28f),
                        0.46f to MolimoColors.Void.copy(alpha = 0.08f),
                        1f to MolimoColors.Void.copy(alpha = 0.62f)
                    )
                )
                BackdropTone.REGISTRATION -> drawRect(
                    brush = Brush.radialGradient(
                        colors = listOf(
                            MolimoColors.Void.copy(alpha = 0.38f),
                            MolimoColors.Void.copy(alpha = 0.68f),
                            Color(0xFF080605).copy(alpha = 0.88f)
                        ),
                        center = Offset(size.width * 0.5f, size.height * 0.42f),
                        radius = maxOf(size.width, size.height) * 0.85f
                    )
                )
                BackdropTone.MODAL -> drawRect(
                    brush = Brush.radialGradient(
                        colors = listOf(
                            MolimoColors.Void.copy(alpha = 0.54f),
                            Color(0xFF090706).copy(alpha = 0.84f)
                        ),
                        center = Offset(size.width * 0.5f, size.height * 0.5f),
                        radius = maxOf(size.width, size.height) * 0.8f
                    )
                )
                BackdropTone.HUD -> drawRect(
                    brush = Brush.verticalGradient(
                        0f to MolimoColors.Void.copy(alpha = 0.30f),
                        0.55f to MolimoColors.Void.copy(alpha = 0.12f),
                        1f to MolimoColors.Void.copy(alpha = 0.52f)
                    )
                )
                BackdropTone.AMBIENT -> drawRect(
                    brush = Brush.verticalGradient(
                        0f to MolimoColors.Void.copy(alpha = 0.72f),
                        0.55f to MolimoColors.Void.copy(alpha = 0.84f),
                        1f to MolimoColors.Void.copy(alpha = 0.96f)
                    )
                )
                BackdropTone.MENU -> drawRect(
                    brush = Brush.horizontalGradient(
                        0f to MolimoColors.Void.copy(alpha = 0.78f),
                        0.46f to MolimoColors.Void.copy(alpha = 0.38f),
                        1f to MolimoColors.Void.copy(alpha = 0.10f)
                    )
                )
            }

            // Warm diffused solar atmospheric bloom
            val sunCenter = Offset(
                x = size.width * if (alignRight) 0.74f else 0.56f,
                y = size.height * if (alignRight) 0.46f else 0.42f
            )
            drawRect(
                brush = Brush.radialGradient(
                    colors = listOf(
                        MolimoColors.Champagne.copy(alpha = 0.18f),
                        MolimoColors.Gold.copy(alpha = 0.06f),
                        Color.Transparent
                    ),
                    center = sunCenter,
                    radius = maxOf(size.width, size.height) * 0.55f
                )
            )

            // Subtle floating dust motes
            if (showDust) {
                DUST_MOTES.forEach { mote ->
                    val t = (drift + mote.phase) % 1f
                    val yShift = -t * 28f * density
                    val xShift = kotlin.math.sin(t * 6.28318f).toFloat() * 8f * density
                    val alpha = (0.16f + 0.38f * kotlin.math.sin(t * 3.14159f).toFloat()).coerceIn(0.1f, 0.55f)
                    drawCircle(
                        color = MolimoColors.Ivory.copy(alpha = alpha),
                        radius = mote.radiusDp * density,
                        center = Offset(
                            x = size.width * mote.xFrac + xShift,
                            y = size.height * mote.yFrac + yShift
                        )
                    )
                }
            }
        }
    }
}

@Composable
fun VeinsOverlay(
    modifier: Modifier = Modifier,
    opacity: Float = 0.08f,
    tintColor: Color = MolimoColors.Gold
) {
    val context = LocalContext.current
    val veinsBitmap = remember(context) {
        BitmapFactory.decodeResource(context.resources, R.drawable.veins_kingdom_tile)?.asImageBitmap()
    }
    if (veinsBitmap == null || opacity <= 0.002f) return

    val shaderBrush = remember(veinsBitmap) {
        ShaderBrush(
            ImageShader(
                image = veinsBitmap,
                tileModeX = TileMode.Repeated,
                tileModeY = TileMode.Repeated
            )
        )
    }

    Canvas(modifier = modifier.fillMaxSize()) {
        drawRect(
            brush = shaderBrush,
            alpha = opacity.coerceIn(0f, 1f),
            colorFilter = ColorFilter.tint(tintColor)
        )
    }
}

@Composable
fun PixelGridOverlay(modifier: Modifier = Modifier) {
    Canvas(modifier = modifier.fillMaxSize()) {
        val step = 8.dp.toPx()
        val lineColor = MolimoColors.Champagne.copy(alpha = 0.07f)
        var x = 0f
        while (x < size.width) {
            drawLine(lineColor, Offset(x, 0f), Offset(x, size.height), strokeWidth = 1f)
            x += step
        }
        var y = 0f
        while (y < size.height) {
            drawLine(lineColor, Offset(0f, y), Offset(size.width, y), strokeWidth = 1f)
            y += step
        }
    }
}

@Composable
fun CrispDrawableImage(
    drawableRes: Int,
    contentDescription: String?,
    modifier: Modifier = Modifier,
    contentScale: ContentScale = ContentScale.Fit,
    colorFilter: ColorFilter? = null
) {
    val context = LocalContext.current
    val bitmap: ImageBitmap? = remember(context, drawableRes) {
        BitmapFactory.decodeResource(context.resources, drawableRes)?.asImageBitmap()
    }
    if (bitmap != null) {
        Image(
            bitmap = bitmap,
            contentDescription = contentDescription,
            modifier = modifier,
            contentScale = contentScale,
            filterQuality = FilterQuality.None,
            colorFilter = colorFilter
        )
    }
}

@Composable
fun MolimoItemSprite(
    sprite: SpriteKey,
    contentDescription: String?,
    size: Dp = 36.dp,
    modifier: Modifier = Modifier
) {
    CrispDrawableImage(
        drawableRes = sprite.drawableRes,
        contentDescription = contentDescription,
        modifier = modifier.size(size)
    )
}

@Composable
fun MolimoAurumCoin(size: Dp = 14.dp, modifier: Modifier = Modifier) {
    CrispDrawableImage(
        drawableRes = R.drawable.icon_aurum_coin,
        contentDescription = stringResource(id = R.string.desc_aurum_coin),
        modifier = modifier.size(size)
    )
}

@Composable
fun MolimoCrestIcon(size: Dp = 16.dp, tint: Color? = null, modifier: Modifier = Modifier) {
    CrispDrawableImage(
        drawableRes = R.drawable.hud_guardian_crest,
        contentDescription = stringResource(id = R.string.desc_royal_crest),
        colorFilter = tint?.let { ColorFilter.tint(it) },
        modifier = modifier.size(size)
    )
}

@Composable
fun MolimoKimPortrait(size: Dp = 44.dp, modifier: Modifier = Modifier) {
    CrispDrawableImage(
        drawableRes = R.drawable.hud_kim_portrait_demo,
        contentDescription = stringResource(id = R.string.desc_guardian_portrait),
        modifier = modifier.size(size)
    )
}

@Composable
fun MolimoGuardianSilhouette(
    modifier: Modifier = Modifier,
    width: Dp = 136.dp,
    height: Dp = 188.dp
) {
    Box(modifier = modifier.size(width, height), contentAlignment = Alignment.Center) {
        // Subtle solar halo behind silhouette
        Canvas(modifier = Modifier.fillMaxSize()) {
            val center = Offset(size.width / 2f, size.height * 0.42f)
            val rOuter = minOf(size.width, size.height) * 0.46f
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(
                        MolimoColors.Gold.copy(alpha = 0.22f),
                        Color.Transparent
                    ),
                    center = center,
                    radius = rOuter * 1.15f
                ),
                center = center,
                radius = rOuter * 1.15f
            )
            drawCircle(
                color = MolimoColors.Gold.copy(alpha = 0.36f),
                radius = rOuter * 0.78f,
                center = center,
                style = androidx.compose.ui.graphics.drawscope.Stroke(width = 1.dp.toPx())
            )
            drawCircle(
                color = MolimoColors.Champagne.copy(alpha = 0.20f),
                radius = rOuter * 0.94f,
                center = center,
                style = androidx.compose.ui.graphics.drawscope.Stroke(width = 1.dp.toPx())
            )
        }
        CrispDrawableImage(
            drawableRes = R.drawable.equip_guardian_diagram,
            contentDescription = stringResource(id = R.string.desc_guardian_silhouette),
            modifier = Modifier.size(width = width * 0.85f, height = height * 0.92f)
        )
    }
}
