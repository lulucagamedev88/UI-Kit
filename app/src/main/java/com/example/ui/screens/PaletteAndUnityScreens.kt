package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.audio.UiAudioId
import com.example.data.MolimoCatalog
import com.example.ui.components.ArchitecturalTabButton
import com.example.ui.components.ButtonSigil
import com.example.ui.components.ButtonVariant
import com.example.ui.components.MenuListButton
import com.example.ui.components.MetricStripCard
import com.example.ui.components.MolimoButton
import com.example.ui.components.MolimoCrestIcon
import com.example.ui.components.MolimoDivider
import com.example.ui.components.MolimoKimPortrait
import com.example.ui.components.MolimoPanel
import com.example.ui.components.MolimoProgressBar
import com.example.ui.components.PanelTier
import com.example.ui.components.PixelGridOverlay
import com.example.ui.components.SectionHeaderBlock
import com.example.ui.theme.CinzelFontFamily
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.ui.theme.MolimoColors

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun PaletteAndSystemScreen(
    showGrid: Boolean,
    showVeins: Boolean,
    onPlaySound: (UiAudioId) -> Unit
) {
    val clipboard = LocalClipboardManager.current
    var copiedHex by remember { mutableStateOf<String?>(null) }
    var dialogueStep by remember { mutableIntStateOf(0) }
    val dialogues = listOf(
        "Esta luz... ainda persiste.",
        "As veias antigas acordaram sob a pedra esquecida."
    )

    Column(verticalArrangement = Arrangement.spacedBy(18.dp)) {
        SectionHeaderBlock(
            title = "05. Paleta Cromática — 60/30/10",
            subtitle = "Obsidiana e carvão para silêncio visual; ouro antigo, marfim e bronze sem saturação artificial.",
            trailing = copiedHex?.let { hex ->
                {
                    Text("Copiado: $hex", fontFamily = JetBrainsMonoFontFamily, fontSize = 11.sp, color = MolimoColors.Champagne)
                }
            }
        )

        MolimoCatalog.PALETTE_GROUPS.forEach { group ->
            val swatches = MolimoCatalog.PALETTE.filter { it.group == group }
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = group.uppercase(),
                    fontFamily = CinzelFontFamily,
                    fontSize = 12.sp,
                    letterSpacing = 1.6.sp,
                    color = MolimoColors.Champagne
                )
                Box(Modifier.fillMaxWidth().height(1.dp).background(MolimoColors.Earth.copy(alpha = 0.5f)))
                swatches.forEach { swatch ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(MolimoColors.Basalt.copy(alpha = 0.85f))
                            .border(1.dp, MolimoColors.Bronze.copy(alpha = 0.45f))
                            .clickable {
                                onPlaySound(UiAudioId.SELECT)
                                clipboard.setText(AnnotatedString(swatch.hex))
                                copiedHex = swatch.hex
                            }
                            .padding(10.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .size(44.dp)
                                .background(Color(swatch.colorLong))
                                .border(1.dp, MolimoColors.Bronze.copy(alpha = 0.4f))
                        )
                        Column(modifier = Modifier.weight(1f)) {
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text(swatch.name, fontFamily = CinzelFontFamily, fontSize = 13.sp, color = MolimoColors.Ivory)
                                Text(swatch.hex, fontFamily = JetBrainsMonoFontFamily, fontSize = 11.sp, color = MolimoColors.Parchment)
                            }
                            Text(swatch.role, fontSize = 11.sp, color = MolimoColors.Sand)
                            Text(swatch.contrastNote, fontSize = 10.sp, color = MolimoColors.SandMuted)
                        }
                    }
                }
            }
        }

        SectionHeaderBlock(
            title = "06. Bordas Finas, Botões & Diálogo",
            subtitle = "Contornos delicados chanfrados (TL+BR 9dp), estados de botões e diálogo cinematográfico."
        )

        MolimoPanel(tier = PanelTier.ROYAL, tabTitle = "SILHUETAS & ESTADOS", showVeins = showVeins) {
            Box {
                if (showGrid) PixelGridOverlay(Modifier.matchParentSize())
                Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        MolimoButton("Confirmar", variant = ButtonVariant.PRIMARY, sigil = ButtonSigil.DIAMOND, onClick = { onPlaySound(UiAudioId.ENTER) })
                        MolimoButton("Normal", onClick = { onPlaySound(UiAudioId.SELECT) })
                        MolimoButton("Foco", sigil = ButtonSigil.CHEVRON, onClick = { onPlaySound(UiAudioId.SELECT) })
                        MolimoButton("Desativado", enabled = false, onClick = {})
                        MolimoButton("Cancelar", variant = ButtonVariant.DANGER, onClick = { onPlaySound(UiAudioId.EXIT) })
                    }

                    MolimoDivider()

                    MenuListButton("Novo Jogo", selected = true, onClick = { onPlaySound(UiAudioId.ENTER) })
                    MenuListButton("Configurações", selected = false, onClick = { onPlaySound(UiAudioId.SELECT) })
                    MenuListButton("Bloqueado", selected = false, enabled = false, onClick = {})

                    MolimoDivider()

                    MolimoProgressBar("Vitalidade", 160, 200, MolimoColors.Ruby, trailCurrent = 185, statusText = "ESTÁVEL")
                    MolimoProgressBar("Stamina", 75, 100, MolimoColors.ChampagneStamina, statusText = "PRONTA")
                    MolimoProgressBar("Foco Solar", 60, 100, MolimoColors.Gold, statusText = "HARMONIA")
                }
            }
        }

        MolimoPanel(tier = PanelTier.SIMPLE, tabTitle = "DIÁLOGO CINEMATOGRÁFICO", showVeins = showVeins) {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Apresentação", fontFamily = CinzelFontFamily, fontSize = 12.sp, color = MolimoColors.Champagne)
                    ArchitecturalTabButton("Alternar Fala", active = true, onClick = {
                        onPlaySound(UiAudioId.SELECT)
                        dialogueStep = (dialogueStep + 1) % dialogues.size
                    })
                }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(MolimoColors.Void)
                        .border(1.dp, MolimoColors.Gold.copy(alpha = 0.55f))
                        .padding(12.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(48.dp)
                            .background(MolimoColors.Basalt)
                            .border(1.dp, MolimoColors.Bronze),
                        contentAlignment = Alignment.Center
                    ) {
                        MolimoKimPortrait(size = 40.dp)
                    }
                    Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text("KIM", fontFamily = CinzelFontFamily, fontSize = 10.sp, letterSpacing = 1.6.sp, color = MolimoColors.Gold)
                        Text(dialogues[dialogueStep], fontSize = 13.sp, color = MolimoColors.Ivory)
                    }
                }
            }
        }
    }
}

private enum class UnityTab(val label: String) {
    ASSETS("Assets & Áudio"),
    SCRIPTS("71 Scripts C#"),
    SETUP("Instalação")
}

private val UNITY_MODULES = listOf(
    "Scripts/HUD (4)" to "MolimoHealthDrainBar.cs · MolimoStaminaBar.cs · MolimoXPBar.cs · MolimoHudController.cs",
    "Scripts/Utilities (5)" to "MolimoSciFiButtonAnimator.cs · MolimoWatermark.cs · MolimoConfirmationModal.cs · VeinsPatternController.cs",
    "Scripts/Core (9)" to "MolimoEnums.cs · MolimoPalette.cs · MolimoItemSO.cs · MolimoUIManager.cs · UIResolutionManager.cs",
    "Scripts/Navigation (15)" to "GameSessionManager.cs · SaveSystemManager.cs · MolimoMainMenuController.cs · SettingsManager.cs",
    "Scripts/Input (8)" to "MolimoInputManager.cs · MolimoGamepadHandler.cs · MolimoVirtualKeyboardInput.cs",
    "Scripts/Audio (5) & Transitions (4)" to "UIAudioManager.cs · UIAudioButtonBinder.cs · LevelTransitionController.cs",
    "Scripts/Inventory, Equip, Shop & Map (12)" to "MolimoInventoryController.cs · MolimoEquipmentController.cs · MolimoShopController.cs · MolimoWorldMapController.cs"
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun UnityPackageHubScreen(showVeins: Boolean, onPlaySound: (UiAudioId) -> Unit) {
    var tab by remember { mutableStateOf(UnityTab.ASSETS) }

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        SectionHeaderBlock(
            title = "Pacote Único · Unity 6.5",
            subtitle = "UI_Kit_Molimo_LulucaGamedev — HUD compacto, botões Sci-Fi (TL+BR 9px) e marca Luluca GameDev 2027."
        )

        MolimoPanel(tier = PanelTier.ANCESTRAL, tabTitle = "UNITY 6.5", showVeins = showVeins) {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    MetricStripCard("Sprites", "92 PNG + 3 WAV", MolimoColors.Champagne, Modifier.weight(1f))
                    MetricStripCard("Código", "11 .anim · 71 C#", MolimoColors.Ivory, Modifier.weight(1f))
                    MetricStripCard("Scenes", "4 · 16 Prefabs", MolimoColors.Ivory, Modifier.weight(1f))
                }

                FlowRow(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    UnityTab.entries.forEach { t ->
                        ArchitecturalTabButton(t.label, tab == t, {
                            onPlaySound(UiAudioId.SELECT)
                            tab = t
                        })
                    }
                }
                MolimoDivider()

                when (tab) {
                    UnityTab.ASSETS -> {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf(
                                "btn_scifi_*.png" to "Botões Sci-Fi assimétricos (TL+BR 9px)",
                                "hud_compact_frame / hp_fill / hp_trail" to "HUD compacto 236×58 px com rasto #4A1212",
                                "desolate_solar_ruins_bg.png" to "Fundo atmosférico 960×540 px",
                                "veins_kingdom_tile.png" to "Padrão geométrico The Veins 480×274 px",
                                "UI_Select / UI_Enter / UI_Exit.wav" to "3 WAVs 48kHz 24-bit oficiais"
                            ).forEach { (asset, desc) ->
                                Column(Modifier.fillMaxWidth().padding(vertical = 3.dp)) {
                                    Text(asset, fontFamily = JetBrainsMonoFontFamily, fontSize = 11.sp, color = MolimoColors.Champagne)
                                    Text(desc, fontSize = 11.sp, color = MolimoColors.Sand)
                                }
                            }
                        }
                    }

                    UnityTab.SCRIPTS -> {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            UNITY_MODULES.forEach { (folder, files) ->
                                Column(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .background(MolimoColors.ObsidianDeep)
                                        .border(1.dp, MolimoColors.Earth.copy(alpha = 0.6f))
                                        .padding(10.dp),
                                    verticalArrangement = Arrangement.spacedBy(3.dp)
                                ) {
                                    Text(folder, fontFamily = JetBrainsMonoFontFamily, fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = MolimoColors.Gold)
                                    Text(files, fontSize = 11.sp, color = MolimoColors.Parchment)
                                }
                            }
                        }
                    }

                    UnityTab.SETUP -> {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                MolimoCrestIcon(size = 18.dp, tint = MolimoColors.Champagne)
                                Text("Passos de Instalação na Unity 6.5", fontFamily = CinzelFontFamily, fontSize = 14.sp, color = MolimoColors.Champagne)
                            }
                            Text(
                                text = "1. Copie UI_Kit_Molimo_LulucaGamedev para Assets/ no Unity 6.5.\n" +
                                    "2. Ative Input System Package (New) e TextMeshPro.\n" +
                                    "3. Execute Molimo > UI Kit v2 > 3. Validar GUIDs & Integridade.\n" +
                                    "4. Abra Scenes/MainMenu/MainMenu.unity para testar o fluxo completo.",
                                fontSize = 12.sp,
                                color = MolimoColors.Parchment,
                                lineHeight = 20.sp
                            )
                        }
                    }
                }
            }
        }
    }
}
