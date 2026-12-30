package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.audio.UiAudioId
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

@Composable
fun ShopScreen(
    showGrid: Boolean,
    showVeins: Boolean,
    onPlaySound: (UiAudioId) -> Unit
) {
    var mode by remember { mutableStateOf("buy") }
    var balance by remember { mutableIntStateOf(1450) }
    var stock by remember { mutableStateOf(MolimoCatalog.SHOP_STOCK) }
    var sellBag by remember { mutableStateOf(MolimoCatalog.INVENTORY_ITEMS.subList(8, 14)) }
    var selectedId by remember { mutableStateOf(MolimoCatalog.SHOP_STOCK.first().id) }
    var confirmOpen by remember { mutableStateOf(false) }
    var notice by remember { mutableStateOf<String?>(null) }

    val activeList = if (mode == "buy") stock else sellBag
    val selectedItem = activeList.firstOrNull { it.id == selectedId } ?: activeList.firstOrNull()
    val unitPrice = selectedItem?.let { if (mode == "buy") it.price else (it.price * 0.6f).toInt() } ?: 0
    val canAfford = mode == "sell" || balance >= unitPrice
    val hasStock = selectedItem?.let { if (mode == "buy") (it.stock ?: 0) > 0 else it.quantity > 0 } ?: false

    fun confirmTransaction() {
        val item = selectedItem ?: return
        if (mode == "buy" && canAfford && hasStock) {
            onPlaySound(UiAudioId.ENTER)
            balance -= unitPrice
            stock = stock.map {
                if (it.id == item.id) it.copy(stock = ((it.stock ?: 1) - 1).coerceAtLeast(0)) else it
            }
            notice = "Adquirido: ${item.name} (-$unitPrice Aurum)"
        } else if (mode == "sell" && hasStock) {
            onPlaySound(UiAudioId.ENTER)
            balance += unitPrice
            sellBag = sellBag.mapNotNull {
                if (it.id == item.id) {
                    val nextQty = it.quantity - 1
                    if (nextQty > 0) it.copy(quantity = nextQty) else null
                } else it
            }
            notice = "Vendido: ${item.name} (+$unitPrice Aurum)"
        }
        confirmOpen = false
    }

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        SectionHeaderBlock(
            title = "04. Loja & Confirmação",
            subtitle = "Balcão minimalista em ouro antigo e obsidiana com Comprar/Vender e modal silencioso."
        )

        MolimoPanel(
            tier = PanelTier.ANCESTRAL,
            tabTitle = "LOJA",
            tabRight = {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    MolimoCrestIcon(size = 13.dp, tint = MolimoColors.Champagne)
                    Text("$balance", fontFamily = JetBrainsMonoFontFamily, fontSize = 11.sp, color = MolimoColors.Ivory)
                }
            },
            showVeins = showVeins
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .background(MolimoColors.Void)
                                .border(1.dp, MolimoColors.Gold.copy(alpha = 0.55f)),
                            contentAlignment = Alignment.Center
                        ) {
                            MolimoAurumCoin(size = 18.dp)
                        }
                        Column {
                            Text("RELICÁRIO DO NÔMADE", fontFamily = CinzelFontFamily, fontSize = 13.sp, color = MolimoColors.Ivory)
                            Text("Comerciante das Ruínas de Solis", fontSize = 11.sp, color = MolimoColors.Sand)
                        }
                    }

                    Row {
                        ArchitecturalTabButton("Comprar", mode == "buy", {
                            onPlaySound(UiAudioId.SELECT)
                            mode = "buy"
                            stock.firstOrNull()?.let { selectedId = it.id }
                        })
                        ArchitecturalTabButton("Vender", mode == "sell", {
                            onPlaySound(UiAudioId.SELECT)
                            mode = "sell"
                            sellBag.firstOrNull()?.let { selectedId = it.id }
                        })
                    }
                }

                MolimoDivider()

                if (activeList.isEmpty()) {
                    Text("Nenhum item disponível para venda nesta aba.", fontSize = 12.sp, color = MolimoColors.Sand)
                } else {
                    Column {
                        activeList.forEach { item ->
                            val isSelected = selectedItem?.id == item.id
                            val price = if (mode == "buy") item.price else (item.price * 0.6f).toInt()
                            val count = if (mode == "buy") item.stock ?: 0 else item.quantity
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .background(if (isSelected) MolimoColors.Champagne.copy(alpha = 0.08f) else MolimoColors.Void.copy(alpha = 0.25f))
                                    .border(
                                        width = if (isSelected) 1.dp else 0.dp,
                                        color = if (isSelected) MolimoColors.Champagne else MolimoColors.Void
                                    )
                                    .clickable {
                                        onPlaySound(UiAudioId.SELECT)
                                        selectedId = item.id
                                    }
                                    .padding(horizontal = 10.dp, vertical = 8.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                                    MolimoSlot(size = 44.dp, rarity = item.rarity) {
                                        MolimoItemSprite(item.sprite, item.name, size = 26.dp)
                                    }
                                    Column {
                                        Text(item.name, fontFamily = CinzelFontFamily, fontSize = 13.sp, color = MolimoColors.Ivory)
                                        Text("${item.category.label} · Estoque: $count", fontSize = 11.sp, color = MolimoColors.Sand)
                                    }
                                }
                                Row(horizontalArrangement = Arrangement.spacedBy(5.dp), verticalAlignment = Alignment.CenterVertically) {
                                    MolimoAurumCoin(size = 12.dp)
                                    Text(
                                        text = "$price",
                                        fontFamily = JetBrainsMonoFontFamily,
                                        fontSize = 13.sp,
                                        color = if (mode == "buy" && balance < price) MolimoColors.ClayDanger else MolimoColors.Champagne
                                    )
                                }
                            }
                            Box(Modifier.fillMaxWidth().height(1.dp).background(MolimoColors.Bronze.copy(alpha = 0.2f)))
                        }
                    }
                }

                selectedItem?.let { item ->
                    MolimoDivider()
                    Text(item.name, fontFamily = CinzelFontFamily, fontWeight = FontWeight.SemiBold, fontSize = 15.sp, color = MolimoColors.Ivory)
                    Text(item.description, fontSize = 12.sp, color = MolimoColors.Parchment, lineHeight = 18.sp)
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Saldo após operação", fontSize = 12.sp, color = MolimoColors.Sand)
                        val after = if (mode == "buy") balance - unitPrice else balance + unitPrice
                        Text("$after Aurum", fontFamily = JetBrainsMonoFontFamily, fontSize = 12.sp, color = MolimoColors.Champagne)
                    }
                    MolimoButton(
                        text = when {
                            !hasStock -> "Esgotado"
                            !canAfford -> "Aurum Insuficiente"
                            mode == "buy" -> "Comprar ($unitPrice)"
                            else -> "Vender ($unitPrice)"
                        },
                        enabled = canAfford && hasStock,
                        variant = ButtonVariant.PRIMARY,
                        sigil = ButtonSigil.DIAMOND,
                        modifier = Modifier.fillMaxWidth(),
                        onClick = {
                            onPlaySound(UiAudioId.SELECT)
                            confirmOpen = true
                        }
                    )
                }

                notice?.let {
                    Text(it, fontFamily = CinzelFontFamily, fontSize = 12.sp, color = MolimoColors.Champagne)
                }
            }
        }
    }

    if (confirmOpen && selectedItem != null) {
        Dialog(onDismissRequest = { confirmOpen = false }) {
            MolimoPanel(tier = PanelTier.ANCESTRAL, tabTitle = "CONFIRMAÇÃO", showVeins = showVeins) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text(
                        text = if (mode == "buy") "DESEJA CONTINUAR?" else "CONFIRMAR VENDA",
                        fontFamily = CinzelFontFamily,
                        fontSize = 15.sp,
                        letterSpacing = 1.6.sp,
                        color = MolimoColors.Champagne
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                        MolimoSlot(size = 52.dp, rarity = selectedItem.rarity) {
                            MolimoItemSprite(selectedItem.sprite, selectedItem.name, size = 32.dp)
                        }
                        Text(
                            text = "Deseja ${if (mode == "buy") "adquirir" else "vender"} ${selectedItem.name} por $unitPrice Aurum?",
                            fontSize = 12.sp,
                            color = MolimoColors.Parchment
                        )
                    }
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                        MolimoButton("Não", compact = true, onClick = {
                            onPlaySound(UiAudioId.EXIT)
                            confirmOpen = false
                        })
                        Spacer(Modifier.width(8.dp))
                        MolimoButton("Sim", compact = true, variant = ButtonVariant.PRIMARY, sigil = ButtonSigil.DIAMOND, onClick = { confirmTransaction() })
                    }
                }
            }
        }
    }
}
