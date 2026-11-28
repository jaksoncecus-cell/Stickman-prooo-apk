package com.stickmanpro.combat.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.stickmanpro.combat.R

private val ArenaObsidian = Color(0xFF050508)
private val ArenaSurface = Color(0xFF0F1422)
private val ArenaSurfaceVariant = Color(0xFF1A2236)
private val AmberStrike = Color(0xFFFBBF24)
private val CrimsonImpact = Color(0xFFEF4444)
private val CrispWhite = Color(0xFFF8FAFC)
private val MutedSlate = Color(0xFF94A3B8)
private val BorderSlate = Color(0xFF334155)

private val StickmanDarkColorScheme = darkColorScheme(
    primary = AmberStrike,
    onPrimary = ArenaObsidian,
    secondary = CrimsonImpact,
    onSecondary = CrispWhite,
    background = ArenaObsidian,
    onBackground = CrispWhite,
    surface = ArenaSurface,
    onSurface = CrispWhite,
    surfaceVariant = ArenaSurfaceVariant,
    onSurfaceVariant = MutedSlate,
    outline = BorderSlate,
    error = CrimsonImpact,
    onError = CrispWhite,
)

val DisplayFontFamily = FontFamily(
    Font(R.font.barlow_condensed, FontWeight.Bold)
)

val BodyFontFamily = FontFamily(
    Font(R.font.plus_jakarta_sans, FontWeight.Normal)
)

val MonoFontFamily = FontFamily(
    Font(R.font.jetbrains_mono, FontWeight.Bold)
)

val StickmanTypography = Typography(
    headlineMedium = TextStyle(
        fontFamily = DisplayFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 28.sp,
        lineHeight = 32.sp,
        letterSpacing = 1.2.sp,
    ),
    titleLarge = TextStyle(
        fontFamily = DisplayFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 22.sp,
        lineHeight = 26.sp,
        letterSpacing = 0.8.sp,
    ),
    bodyMedium = TextStyle(
        fontFamily = BodyFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp,
    ),
    labelLarge = TextStyle(
        fontFamily = DisplayFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 16.sp,
        lineHeight = 20.sp,
        letterSpacing = 0.8.sp,
    ),
    labelSmall = TextStyle(
        fontFamily = MonoFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 11.sp,
        lineHeight = 16.sp,
        letterSpacing = 1.sp,
    ),
)

val StickmanShapes = Shapes(
    small = RoundedCornerShape(6.dp),
    medium = RoundedCornerShape(12.dp),
    large = RoundedCornerShape(18.dp),
)

@Composable
fun StickmanCombatTheme(
    content: @Composable () -> Unit,
) {
    MaterialTheme(
        colorScheme = StickmanDarkColorScheme,
        typography = StickmanTypography,
        shapes = StickmanShapes,
        content = content,
    )
}
