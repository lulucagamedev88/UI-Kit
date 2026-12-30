package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.audio.UiAudioId
import com.example.data.ItemCategory
import com.example.data.ItemRarity
import com.example.data.MolimoCatalog
import com.example.ui.components.ArchitecturalTabButton
import com.example.ui.components.ButtonSigil
import com.example.ui.components.ButtonVariant
import com.example.ui.components.MolimoAurumCoin
import com.example.ui.components.MolimoButton
import com.example.ui.components.MolimoCrestIcon
import com.example.ui.components.MolimoDivider
import com.example.ui.components.MolimoItemSprite
import com.example.ui.components.MolimoPanel
import com.example.ui.components.MolimoSlot
import com.example.ui.components.PanelTier
import com.example.ui.components.SectionHeaderBlock
import com.example.ui.theme.CinzelFontFamily
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.ui.theme.MolimoColors

private const val TOTAL_SLOTS = 20

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun InventoryScreen(
    showGrid: Boolean,
    showVeins: Boolean,
    onPlaySound: (UiAudioId) -> Unit
) {
    var category by remember { mutableStateOf(ItemCategory.TODOS) }
    var selectedId by remember { mutableStateOf(MolimoCatalog.INVENTORY_ITEMS.first().id) }
    var feedback by remember { mutableStateOf<String?>(null) }

    val filtered = remember(category) {
        if (category == ItemCategory.TODOS) MolimoCatalog.INVENTORY_ITEMS
        else MolimoCatalog.INVENTORY_ITEMS.filter { it.category == category }
    }
    val selectedItem = filtered.firstOrNull { it.id == selectedId } ?: filtered.firstOrNull() ?: MolimoCatalog.INVENTORY_ITEMS.first()

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        SectionHeaderBlock(
            title = "02. Inventário",
            subtitle = "Grelha aérea com contornos finos em ouro antigo e inspetor tático despojado.",
            trailing = {
                Text(
                    text = "${MolimoCatalog.INVENTORY_ITEMS.size} / $TOTAL_SLOTS espaços",
                    fontFamily = JetBrainsMonoFontFamily,
                    fontSize = 11.sp,
                    color = MolimoColors.Gold
                )
            }
        )

        MolimoPanel(
            tier = PanelTier.ANCESTRAL,
            tabTitle = "INVENTÁRIO",
            tabRight = {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    MolimoCrestIcon(size = 13.dp, tint = MolimoColors.Champagne)
                    Text("1.450", fontFamily = JetBrainsMonoFontFamily, fontSize = 11.sp, color = MolimoColors.Ivory)
                }
            },
            showVeins = showVeins
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                FlowRow(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    ItemCategory.entries.forEach { cat ->
                        ArchitecturalTabButton(
                            text = cat.label,
                            active = category == cat,
                            onClick = {
                                onPlaySound(UiAudioId.SELECT)
                                category = cat
                                val first = if (cat == ItemCategory.TODOS) MolimoCatalog.INVENTORY_ITEMS.first()
                                else MolimoCatalog.INVENTORY_ITEMS.firstOrNull { it.category == cat }
                                if (first != null) selectedId = first.id
                            }
                        )
                    }
                }
                MolimoDivider()

                // 5x4 Responsive Slot Grid
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    val cols = 5
                    for (r in 0 until (TOTAL_SLOTS / cols)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally)
                        ) {
                            for (c in 0 until cols) {
                                val index = r * cols + c
                                val item = filtered.getOrNull(index)
                                if (item == null) {
                                    MolimoSlot(size = 58.dp) {
                                        Text("◇", fontSize = 8.sp, color = MolimoColors.Bronze.copy(alpha = 0.4f))
                                    }
                                } else {
                                    MolimoSlot(
                                        size = 58.dp,
                                        rarity = item.rarity,
                                        selected = selectedItem.id == item.id,
                                        quantity = item.quantity,
                                        onClick = {
                                            onPlaySound(UiAudioId.SELECT)
                                            selectedId = item.id
                                            feedback = null
                                        }
                                    ) {
                                        MolimoItemSprite(item.sprite, item.name, size = 34.dp)
                                    }
                                }
                            }
                        }
                    }
                }

                MolimoDivider()

                // Selected Item Inspector
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(64.dp)
                            .background(MolimoColors.Void)
                            .border(1.dp, MolimoColors.Gold.copy(alpha = 0.55f)),
                        contentAlignment = Alignment.Center
                    ) {
                        MolimoItemSprite(selectedItem.sprite, selectedItem.name, size = 42.dp)
                    }
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(selectedItem.name, fontFamily = CinzelFontFamily, fontWeight = FontWeight.SemiBold, fontSize = 15.sp, color = MolimoColors.Ivory)
                        Text(
                            text = "${selectedItem.category.label} · ${selectedItem.rarity.label}",
                            fontSize = 11.sp,
                            color = when (selectedItem.rarity) {
                                ItemRarity.SAGRADO -> MolimoColors.Champagne
                                ItemRarity.NOBRE -> MolimoColors.Gold
                                ItemRarity.COMUM -> MolimoColors.Parchment
                            }
                        )
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                            MolimoAurumCoin(size = 12.dp)
                            Text("Valor: ${selectedItem.price}", fontFamily = JetBrainsMonoFontFamily, fontSize = 11.sp, color = MolimoColors.Parchment)
                        }
                    }
                }

                Text(selectedItem.description, fontSize = 12.sp, color = MolimoColors.Parchment, lineHeight = 18.sp)

                // Stats
                Column {
                    selectedItem.stats.forEach { stat ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 5.dp),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(stat.label, fontSize = 12.sp, color = MolimoColors.Sand)
                            Text(stat.value, fontFamily = JetBrainsMonoFontFamily, fontSize = 12.sp, color = MolimoColors.Ivory)
                        }
                        Box(Modifier.fillMaxWidth().height(1.dp).background(MolimoColors.Bronze.copy(alpha = 0.2f)))
                    }
                }

                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    MolimoButton(
                        text = if (selectedItem.category == ItemCategory.CONSUMIVEIS) "Usar Item" else "Equipar",
                        compact = true,
                        variant = ButtonVariant.PRIMARY,
                        sigil = ButtonSigil.DIAMOND,
                        onClick = {
                            onPlaySound(UiAudioId.ENTER)
                            val verb = if (selectedItem.category == ItemCategory.CONSUMIVEIS) "Consumido" else "Equipado"
                            feedback = "$verb: ${selectedItem.name}"
                        }
                    )
                    MolimoButton("Detalhes", compact = true, onClick = {
                        onPlaySound(UiAudioId.SELECT)
                        feedback = "Inspecionado: ${selectedItem.name}"
                    })
                    MolimoButton("Descartar", compact = true, variant = ButtonVariant.DANGER, onClick = {
                        onPlaySound(UiAudioId.EXIT)
                        feedback = "Marcado para descarte: ${selectedItem.name}"
                    })
                }

                feedback?.let {
                    Text(it, fontFamily = CinzelFontFamily, fontSize = 11.sp, color = MolimoColors.Champagne)
                }
            }
        }
    }
}
