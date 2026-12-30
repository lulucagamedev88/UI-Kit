package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.audio.UiAudioId
import com.example.data.MolimoCatalog
import com.example.data.MolimoItem
import com.example.ui.components.ButtonSigil
import com.example.ui.components.MetricStripCard
import com.example.ui.components.MolimoButton
import com.example.ui.components.MolimoDivider
import com.example.ui.components.MolimoGuardianSilhouette
import com.example.ui.components.MolimoItemSprite
import com.example.ui.components.MolimoPanel
import com.example.ui.components.MolimoSlot
import com.example.ui.components.PanelTier
import com.example.ui.components.SectionHeaderBlock
import com.example.ui.theme.CinzelFontFamily
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.ui.theme.MolimoColors

@Composable
fun EquipmentScreen(
    showGrid: Boolean,
    showVeins: Boolean,
    onPlaySound: (UiAudioId) -> Unit
) {
    var slots by remember { mutableStateOf(MolimoCatalog.INITIAL_EQUIPMENT) }
    var selectedSlotId by remember { mutableStateOf("Arma Principal") }

    val selectedSlot = slots.firstOrNull { it.id == selectedSlotId } ?: slots.first()
    val leftSlots = slots.filter { it.isLeft }
    val rightSlots = slots.filter { !it.isLeft }
    val compatible = MolimoCatalog.INVENTORY_ITEMS.filter {
        it.equipSlot == selectedSlot.id && it.id != selectedSlot.item?.id
    }

    val weapon = slots.firstOrNull { it.id == "Arma Principal" }?.item
    val attackScore = when (weapon?.id) {
        "espada-solsticio" -> "56"
        "adaga-obsidiana" -> "29"
        else -> "48"
    }
    val speedScore = when (weapon?.id) {
        "espada-solsticio" -> "95%"
        "adaga-obsidiana" -> "135%"
        else -> "118%"
    }

    fun equipAlternative(item: MolimoItem) {
        onPlaySound(UiAudioId.ENTER)
        slots = slots.map { if (it.id == selectedSlot.id) it.copy(item = item) else it }
    }

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        SectionHeaderBlock(
            title = "03. Equipamento",
            subtitle = "Silhueta central da Guardiã sob halo solar ancestral com encaixes e troca rápida.",
            trailing = {
                Text("Herança de Marfim (5/8)", fontFamily = JetBrainsMonoFontFamily, fontSize = 11.sp, color = MolimoColors.Champagne)
            }
        )

        MolimoPanel(tier = PanelTier.ANCESTRAL, tabTitle = "EQUIPAMENTO", showVeins = showVeins) {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        leftSlots.forEach { slot ->
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                MolimoSlot(
                                    size = 54.dp,
                                    rarity = slot.item?.rarity,
                                    selected = selectedSlotId == slot.id,
                                    onClick = {
                                        onPlaySound(UiAudioId.SELECT)
                                        selectedSlotId = slot.id
                                    }
                                ) {
                                    slot.item?.let { MolimoItemSprite(it.sprite, slot.label, size = 30.dp) }
                                }
                                Text(slot.label, fontFamily = CinzelFontFamily, fontSize = 8.sp, color = MolimoColors.Sand)
                            }
                        }
                    }

                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        MolimoGuardianSilhouette(width = 132.dp, height = 180.dp)
                        Text(
                            text = "SILHUETA DA GUARDIÃ",
                            fontFamily = CinzelFontFamily,
                            fontSize = 9.sp,
                            letterSpacing = 1.4.sp,
                            color = MolimoColors.Sand,
                            textAlign = TextAlign.Center
                        )
                    }

                    Column(verticalArrangement = Arrangement.spacedBy(10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        rightSlots.forEach { slot ->
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                MolimoSlot(
                                    size = 54.dp,
                                    rarity = slot.item?.rarity,
                                    selected = selectedSlotId == slot.id,
                                    onClick = {
                                        onPlaySound(UiAudioId.SELECT)
                                        selectedSlotId = slot.id
                                    }
                                ) {
                                    slot.item?.let { MolimoItemSprite(it.sprite, slot.label, size = 30.dp) }
                                }
                                Text(slot.label, fontFamily = CinzelFontFamily, fontSize = 8.sp, color = MolimoColors.Sand)
                            }
                        }
                    }
                }

                MolimoDivider()

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    MetricStripCard("Ataque", attackScore, MolimoColors.Ivory, Modifier.weight(1f))
                    MetricStripCard("Defesa", "112", MolimoColors.Ivory, Modifier.weight(1f))
                    MetricStripCard("Resson.", "40", MolimoColors.Ivory, Modifier.weight(1f))
                    MetricStripCard("Agil.", speedScore, MolimoColors.Champagne, Modifier.weight(1f))
                }

                MolimoDivider()

                Text("ENCAIXE: ${selectedSlot.label.uppercase()}", fontFamily = CinzelFontFamily, fontSize = 11.sp, letterSpacing = 1.5.sp, color = MolimoColors.Gold)

                selectedSlot.item?.let { item ->
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(58.dp)
                                .background(MolimoColors.Void)
                                .border(1.dp, MolimoColors.Gold.copy(alpha = 0.6f)),
                            contentAlignment = Alignment.Center
                        ) {
                            MolimoItemSprite(item.sprite, item.name, size = 36.dp)
                        }
                        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(item.name, fontFamily = CinzelFontFamily, fontWeight = FontWeight.SemiBold, fontSize = 15.sp, color = MolimoColors.Ivory)
                            Text(item.rarity.label, fontSize = 11.sp, color = MolimoColors.Gold)
                        }
                    }
                    Text(item.description, fontSize = 12.sp, color = MolimoColors.Parchment, lineHeight = 18.sp)
                    item.stats.forEach { st ->
                        Row(Modifier.fillMaxWidth().padding(vertical = 4.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(st.label, fontSize = 12.sp, color = MolimoColors.Sand)
                            Text(st.value, fontFamily = JetBrainsMonoFontFamily, fontSize = 12.sp, color = MolimoColors.Ivory)
                        }
                        Box(Modifier.fillMaxWidth().height(1.dp).background(MolimoColors.Bronze.copy(alpha = 0.2f)))
                    }
                }

                if (compatible.isNotEmpty()) {
                    MolimoDivider()
                    Text("ALTERNATIVAS NA MOCHILA", fontFamily = CinzelFontFamily, fontSize = 10.sp, letterSpacing = 1.4.sp, color = MolimoColors.Sand)
                    compatible.forEach { alt ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 6.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                                MolimoItemSprite(alt.sprite, alt.name, size = 28.dp)
                                Column {
                                    Text(alt.name, fontFamily = CinzelFontFamily, fontSize = 12.sp, color = MolimoColors.Ivory)
                                    Text("${alt.stats.firstOrNull()?.label}: ${alt.stats.firstOrNull()?.value}", fontSize = 10.sp, color = MolimoColors.Sand)
                                }
                            }
                            MolimoButton("Trocar", compact = true, sigil = ButtonSigil.CHEVRON, onClick = { equipAlternative(alt) })
                        }
                    }
                }
            }
        }
    }
}
