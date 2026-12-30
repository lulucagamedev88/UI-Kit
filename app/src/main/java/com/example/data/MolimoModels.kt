package com.example.data

import androidx.annotation.DrawableRes
import com.example.R

enum class SectionView(val label: String, val navShort: String? = null) {
    ALL("Visão Completa"),
    MAIN_MENU("Main Menu", "Menu"),
    REGISTRATION("Registration"),
    CUTSCENE("Cutscene System", "Cutscene"),
    WORLD_MAP("Mapa", "Mapa"),
    TRANSITIONS("Transition Canvas"),
    SOUND_KIT("Sound Kit", "Áudio"),
    HUD("HUD & Diálogo", "HUD"),
    INVENTORY("Inventário"),
    EQUIPMENT("Equipamento"),
    SHOP("Loja"),
    SYSTEM("Paleta & Silhuetas"),
    UNITY("Unity 6.5", "Unity")
}

enum class SpriteKey(@DrawableRes val drawableRes: Int) {
    SWORD_AURORA(R.drawable.icon_sword_aurora),
    SWORD_SOLSTICE(R.drawable.icon_sword_solstice),
    DAGGER_OBSIDIAN(R.drawable.icon_dagger_obsidian),
    SHIELD_AEGIS(R.drawable.icon_shield_aegis),
    SHIELD_BRONZE(R.drawable.icon_shield_bronze),
    CROWN_FILIGREE(R.drawable.icon_crown_filigree),
    CHEST_IVORY(R.drawable.icon_chest_ivory),
    CLOAK_DESERT(R.drawable.icon_cloak_desert),
    RING_SOLAR(R.drawable.icon_ring_solar),
    AMULET_GODDESS(R.drawable.icon_amulet_goddess),
    GREAVES_BRONZE(R.drawable.icon_greaves_bronze),
    ELIXIR_SAP(R.drawable.icon_elixir_sap),
    AMBER_SHARD(R.drawable.icon_amber_shard),
    RELIC_LIGHT(R.drawable.icon_relic_light),
    SEAL_ROYAL(R.drawable.icon_seal_royal)
}

enum class ItemCategory(val label: String) {
    TODOS("Todos"),
    ARMAS("Armas"),
    ESCUDOS("Escudos"),
    ARMADURAS("Armaduras"),
    RELIQUIAS("Relíquias"),
    CONSUMIVEIS("Consumíveis")
}

enum class ItemRarity(val label: String) {
    COMUM("Comum"),
    NOBRE("Nobre"),
    SAGRADO("Sagrado")
}

data class ItemStat(val label: String, val value: String)

data class MolimoItem(
    val id: String,
    val name: String,
    val category: ItemCategory,
    val rarity: ItemRarity,
    val sprite: SpriteKey,
    val quantity: Int,
    val price: Int,
    val stock: Int? = null,
    val description: String,
    val stats: List<ItemStat>,
    val equipSlot: String? = null
)

data class PaletteSwatch(
    val name: String,
    val role: String,
    val hex: String,
    val colorLong: Long,
    val group: String,
    val contrastNote: String
)

data class EquipSlotDef(
    val id: String,
    val label: String,
    val item: MolimoItem?,
    val isLeft: Boolean
)

data class SaveSlotData(
    val slotId: Int,
    val isOccupied: Boolean,
    val playerName: String,
    val currentLevelDisplayName: String = "Santuário Exterior de Solis",
    val playtimeSeconds: Int = 0,
    val lastSavedIso: String = "",
    val progressPercent: Int = 0,
    val aurumBalance: Int = 0
)

enum class DisplayResolution(val label: String) {
    FHD("1920x1080"),
    UW_FHD("2560x1080"),
    UW_QHD("3440x1440")
}

enum class DisplayMode(val label: String) {
    FULLSCREEN("Fullscreen"),
    WINDOWED("Windowed"),
    BORDERLESS("Borderless")
}

data class ControlSettings(
    val deadzone: Float = 0.15f,
    val sensitivity: Float = 1.0f,
    val vibration: Boolean = true
)

data class AudioSettings(
    val masterVolume: Int = 85,
    val musicVolume: Int = 75,
    val sfxVolume: Int = 85,
    val uiVolume: Int = 85
)

data class DisplaySettings(
    val resolution: DisplayResolution = DisplayResolution.FHD,
    val displayMode: DisplayMode = DisplayMode.FULLSCREEN,
    val vSync: Boolean = true
)

data class MolimoSettingsState(
    val control: ControlSettings = ControlSettings(),
    val audio: AudioSettings = AudioSettings(),
    val display: DisplaySettings = DisplaySettings()
)

fun formatPlaytime(totalSeconds: Int): String {
    val mins = totalSeconds / 60
    val hrs = mins / 60
    val remMins = mins % 60
    return "%02dh %02dm".format(hrs, remMins)
}

object MolimoCatalog {
    val DEFAULT_SAVE_SLOTS: List<SaveSlotData> = (1..4).map { id ->
        SaveSlotData(slotId = id, isOccupied = false, playerName = "")
    }

    val DEFAULT_SETTINGS = MolimoSettingsState()

    val PALETTE_GROUPS = listOf(
        "60% Fundos & Pedra",
        "30% Marfim, Bronze & Terra",
        "10% Ouro Real & Acentos Naturais"
    )

    val PALETTE: List<PaletteSwatch> = listOf(
        PaletteSwatch("Obsidiana Profunda", "Fundo base & contornos externos", "#0D0B09", 0xFF0D0B09, "60% Fundos & Pedra", "Contraste máximo para dourados e marfim"),
        PaletteSwatch("Basalto Carvão", "Superfície principal dos painéis", "#14110E", 0xFF14110E, "60% Fundos & Pedra", "Leitura limpa sobre atmosfera desolada"),
        PaletteSwatch("Umbra Desolada", "Sub-painéis & molduras internas", "#1D1712", 0xFF1D1712, "60% Fundos & Pedra", "Separação sutil por valor tonal"),
        PaletteSwatch("Pedra Ancestral", "Slots rebaixados & áreas inativas", "#282119", 0xFF282119, "60% Fundos & Pedra", "Textura terrosa discreta"),
        PaletteSwatch("Marfim Real", "Tipografia nobre & seleções principais", "#EFE3C8", 0xFFEFE3C8, "30% Marfim, Bronze & Terra", "14.8:1 sobre Obsidiana Profunda"),
        PaletteSwatch("Pergaminho Antigo", "Textos descritivos & rótulos médios", "#D8C7A4", 0xFFD8C7A4, "30% Marfim, Bronze & Terra", "10.9:1 sobre Basalto Carvão"),
        PaletteSwatch("Areia Desolada", "Metadados, legendas & valores secundários", "#A69578", 0xFFA69578, "30% Marfim, Bronze & Terra", "6.1:1 sobre Basalto Carvão"),
        PaletteSwatch("Terra Sombria", "Linhas secundárias & divisores subtis", "#5B4732", 0xFF5B4732, "30% Marfim, Bronze & Terra", "Separação estrutural discreta"),
        PaletteSwatch("Bronze Antigo", "Hairlines 1px, cantoneiras & ornamentos", "#7A5E3B", 0xFF7A5E3B, "30% Marfim, Bronze & Terra", "Transição metálica entre sépia e ouro"),
        PaletteSwatch("Ouro Antigo", "Molduras reais, ícones & destaques", "#C8A25A", 0xFFC8A25A, "10% Ouro Real & Acentos Naturais", "Assinatura visual da realeza de Molimo"),
        PaletteSwatch("Ouro Champanhe", "Foco ativo, abas superiores & brilho solar", "#E6D3A3", 0xFFE6D3A3, "10% Ouro Real & Acentos Naturais", "Preenchimento claro para seleção ativa"),
        PaletteSwatch("Rubi Escuro", "Barra de vida contínua & selo real", "#8C2D2D", 0xFF8C2D2D, "10% Ouro Real & Acentos Naturais", "Carmesim sóbrio da referência oficial"),
        PaletteSwatch("Champanhe Stamina", "Barra de energia / vigor ancestral", "#DFCFA6", 0xFFDFCFA6, "10% Ouro Real & Acentos Naturais", "Preenchimento luminoso e contido"),
        PaletteSwatch("Âmbar Solar", "Foco cerimonial & aura solar", "#C99848", 0xFFC99848, "10% Ouro Real & Acentos Naturais", "Luz eterna contida, nunca neon"),
        PaletteSwatch("Carmesim Crítico", "Estado crítico & saída/descarte", "#A83B3B", 0xFFA83B3B, "10% Ouro Real & Acentos Naturais", "Alerta coerente com ruínas desoladas")
    )

    val INVENTORY_ITEMS: List<MolimoItem> = listOf(
        MolimoItem(
            id = "lamina-aurora", name = "Lâmina da Aurora", category = ItemCategory.ARMAS, rarity = ItemRarity.SAGRADO,
            sprite = SpriteKey.SWORD_AURORA, quantity = 1, price = 680, equipSlot = "Arma Principal",
            description = "Espada cerimonial forjada em liga de marfim temperado com canais de bronze que amplificam o impacto cinético sem emitir feixes artificiais.",
            stats = listOf(ItemStat("Corte Físico", "48"), ItemStat("Impulso Cinético", "+14"), ItemStat("Velocidade", "1.25x"))
        ),
        MolimoItem(
            id = "egide-guardia", name = "Égide da Guardiã", category = ItemCategory.ESCUDOS, rarity = ItemRarity.SAGRADO,
            sprite = SpriteKey.SHIELD_AEGIS, quantity = 1, price = 620, equipSlot = "Escudo Ancestral",
            description = "Escudo hexagonal de placas articuladas em marfim e ouro antigo. Seu núcleo âmbar dissipa choques de combate corpo a corpo.",
            stats = listOf(ItemStat("Bloqueio", "62"), ItemStat("Estabilidade", "+20%"), ItemStat("Aparar Perfeito", "180 ms"))
        ),
        MolimoItem(
            id = "espada-solsticio", name = "Espada do Solstício", category = ItemCategory.ARMAS, rarity = ItemRarity.NOBRE,
            sprite = SpriteKey.SWORD_SOLSTICE, quantity = 1, price = 420, equipSlot = "Arma Principal",
            description = "Lâmina larga equilibrada com contrapeso solar em bronze. Ideal para golpes em arco contra sentinelas das ruínas.",
            stats = listOf(ItemStat("Corte Físico", "56"), ItemStat("Alcance", "+12%"), ItemStat("Velocidade", "0.95x"))
        ),
        MolimoItem(
            id = "adaga-obsidiana", name = "Punhal de Basalto", category = ItemCategory.ARMAS, rarity = ItemRarity.COMUM,
            sprite = SpriteKey.DAGGER_OBSIDIAN, quantity = 1, price = 190, equipSlot = "Arma Principal",
            description = "Arma secundária leve utilizada por batedores reais do deserto para investidas rápidas entre colunas.",
            stats = listOf(ItemStat("Corte Físico", "29"), ItemStat("Crítico", "+18%"), ItemStat("Velocidade", "1.50x"))
        ),
        MolimoItem(
            id = "escudo-bronze", name = "Broquel de Bronze", category = ItemCategory.ESCUDOS, rarity = ItemRarity.COMUM,
            sprite = SpriteKey.SHIELD_BRONZE, quantity = 1, price = 210, equipSlot = "Escudo Ancestral",
            description = "Escudo circular leve com anéis concêntricos gravados segundo a geometria do Primeiro Reino.",
            stats = listOf(ItemStat("Bloqueio", "38"), ItemStat("Peso", "Leve"), ItemStat("Aparar Perfeito", "150 ms"))
        ),
        MolimoItem(
            id = "peitoral-marfim", name = "Peitoral de Marfim", category = ItemCategory.ARMADURAS, rarity = ItemRarity.SAGRADO,
            sprite = SpriteKey.CHEST_IVORY, quantity = 1, price = 740, equipSlot = "Peitoral",
            description = "Armadura segmentada da linhagem das guardiãs. Combina placas cerâmicas brancas e malha interna de bronze flexível.",
            stats = listOf(ItemStat("Defesa", "54"), ItemStat("Ressonância", "+18"), ItemStat("Mobilidade", "Alta"))
        ),
        MolimoItem(
            id = "coroa-filigrana", name = "Diadema de Filigrana", category = ItemCategory.ARMADURAS, rarity = ItemRarity.NOBRE,
            sprite = SpriteKey.CROWN_FILIGREE, quantity = 1, price = 490, equipSlot = "Diadema",
            description = "Tiara de ouro antigo com micro-resonadores ancestrais que estabilizam a percepção em combate.",
            stats = listOf(ItemStat("Defesa", "16"), ItemStat("Energia Máx.", "+25"), ItemStat("Foco", "+12%"))
        ),
        MolimoItem(
            id = "manto-deserto", name = "Manto de Areia e Oliva", category = ItemCategory.ARMADURAS, rarity = ItemRarity.NOBRE,
            sprite = SpriteKey.CLOAK_DESERT, quantity = 1, price = 340, equipSlot = "Manto",
            description = "Tecido pesado tingido em folhas de oliveira seca e areia fina, com fecho dourado para travessias em tempestades.",
            stats = listOf(ItemStat("Defesa", "22"), ItemStat("Esquiva", "+10%"), ItemStat("Resist. Poeira", "100%"))
        ),
        MolimoItem(
            id = "grevas-bronze", name = "Grevas Articuladas", category = ItemCategory.ARMADURAS, rarity = ItemRarity.COMUM,
            sprite = SpriteKey.GREAVES_BRONZE, quantity = 1, price = 260, equipSlot = "Grevas",
            description = "Proteções de bronze batido com juntas mecânicas silenciosas que absorvem quedas e impulsos.",
            stats = listOf(ItemStat("Defesa", "20"), ItemStat("Velocidade", "+8%"), ItemStat("Postura", "+12"))
        ),
        MolimoItem(
            id = "anel-solar", name = "Anel do Núcleo Solar", category = ItemCategory.RELIQUIAS, rarity = ItemRarity.SAGRADO,
            sprite = SpriteKey.RING_SOLAR, quantity = 1, price = 540, equipSlot = "Anel",
            description = "Relíquia mecânica de bolso que recicla energia cinética durante o bloqueio para acelerar a regeneração ancestral.",
            stats = listOf(ItemStat("Regen. Energia", "+3 /s"), ItemStat("Ressonância", "+10"))
        ),
        MolimoItem(
            id = "amuleto-deusa", name = "Talismã da Deusa", category = ItemCategory.RELIQUIAS, rarity = ItemRarity.SAGRADO,
            sprite = SpriteKey.AMULET_GODDESS, quantity = 1, price = 890, equipSlot = "Amuleto",
            description = "Emblema hereditário da corte de Molimo. Sua luz calma orienta o portador nas zonas devastadas.",
            stats = listOf(ItemStat("Vitalidade Máx.", "+40"), ItemStat("Aura Real", "+15%"))
        ),
        MolimoItem(
            id = "fragmento-luz", name = "Fragmento de Luz Eterna", category = ItemCategory.RELIQUIAS, rarity = ItemRarity.NOBRE,
            sprite = SpriteKey.RELIC_LIGHT, quantity = 3, price = 310,
            description = "Cristal fóssil de civilização antiga utilizado para despertar altares adormecidos e forjar ligas reais.",
            stats = listOf(ItemStat("Pureza", "94%"), ItemStat("Uso", "Forja / Altar"))
        ),
        MolimoItem(
            id = "seiva-real", name = "Frasco de Seiva Real", category = ItemCategory.CONSUMIVEIS, rarity = ItemRarity.NOBRE,
            sprite = SpriteKey.ELIXIR_SAP, quantity = 4, price = 85,
            description = "Infusão botânica rara extraída das raízes sobreviventes do bosque sagrado. Restaura vitalidade gradualmente.",
            stats = listOf(ItemStat("Cura", "+90 PV"), ItemStat("Duração", "3 s"))
        ),
        MolimoItem(
            id = "ambar-restauracao", name = "Âmbar de Restauração", category = ItemCategory.CONSUMIVEIS, rarity = ItemRarity.COMUM,
            sprite = SpriteKey.AMBER_SHARD, quantity = 6, price = 55,
            description = "Cápsula mineral seca que liberta calor ancestral imediato, recuperando a barra de energia em combate.",
            stats = listOf(ItemStat("Energia", "+45 EN"), ItemStat("Ativação", "Imediata"))
        ),
        MolimoItem(
            id = "selo-real", name = "Selo de Passagem Real", category = ItemCategory.RELIQUIAS, rarity = ItemRarity.NOBRE,
            sprite = SpriteKey.SEAL_ROYAL, quantity = 2, price = 240,
            description = "Chave geométrica gravada em ouro e bronze que destranca câmaras seladas dos antigos templos.",
            stats = listOf(ItemStat("Acesso", "Cripta Solis"), ItemStat("Cargas", "2"))
        )
    )

    val SHOP_STOCK: List<MolimoItem> = listOf(
        INVENTORY_ITEMS[2].copy(stock = 1),
        INVENTORY_ITEMS[6].copy(stock = 1),
        INVENTORY_ITEMS[9].copy(stock = 1),
        INVENTORY_ITEMS[11].copy(stock = 3),
        INVENTORY_ITEMS[12].copy(stock = 5),
        INVENTORY_ITEMS[13].copy(stock = 8)
    )

    val INITIAL_EQUIPMENT: List<EquipSlotDef> = listOf(
        EquipSlotDef("Diadema", "Diadema", INVENTORY_ITEMS[6], true),
        EquipSlotDef("Peitoral", "Peitoral", INVENTORY_ITEMS[5], true),
        EquipSlotDef("Manto", "Manto", INVENTORY_ITEMS[7], true),
        EquipSlotDef("Grevas", "Grevas", INVENTORY_ITEMS[8], true),
        EquipSlotDef("Arma Principal", "Arma Principal", INVENTORY_ITEMS[0], false),
        EquipSlotDef("Escudo Ancestral", "Escudo", INVENTORY_ITEMS[1], false),
        EquipSlotDef("Amuleto", "Amuleto", INVENTORY_ITEMS[10], false),
        EquipSlotDef("Anel", "Anel", INVENTORY_ITEMS[9], false)
    )
}
