import {
  CutsceneSlide,
  EquipmentSlotType,
  InventoryEntry,
  ItemCategory,
  ItemRarity,
  MapMarkerData,
  MapRegionData,
  MolimoItem,
  MolimoSettingsData,
  SaveSlotData,
  ShopStockEntry,
} from '../types/molimo';

export const CATEGORY_LABELS: Record<ItemCategory, string> = {
  [ItemCategory.Todos]: 'Todos',
  [ItemCategory.Armas]: 'Armas',
  [ItemCategory.Escudos]: 'Escudos',
  [ItemCategory.Armaduras]: 'Armaduras',
  [ItemCategory.Reliquias]: 'Relíquias',
  [ItemCategory.Consumiveis]: 'Consumíveis',
};

export const RARITY_LABELS: Record<ItemRarity, string> = {
  [ItemRarity.Comum]: 'Comum',
  [ItemRarity.Nobre]: 'Nobre',
  [ItemRarity.Sagrado]: 'Sagrado',
};

export const RARITY_ACCENT: Record<ItemRarity, string> = {
  [ItemRarity.Sagrado]: '#E6D3A3',
  [ItemRarity.Nobre]: '#C8A25A',
  [ItemRarity.Comum]: '#D8C7A4',
};

export const RARITY_FRAME: Record<ItemRarity, string> = {
  [ItemRarity.Sagrado]: '/Art/Borders/slot_sacred.png',
  [ItemRarity.Nobre]: '/Art/Borders/slot_noble.png',
  [ItemRarity.Comum]: '/Art/Borders/slot_common.png',
};

export const SLOT_LABELS: Record<EquipmentSlotType, string> = {
  [EquipmentSlotType.None]: 'Nenhum',
  [EquipmentSlotType.Diadema]: 'Diadema',
  [EquipmentSlotType.Peitoral]: 'Peitoral',
  [EquipmentSlotType.Manto]: 'Manto',
  [EquipmentSlotType.Grevas]: 'Grevas',
  [EquipmentSlotType.ArmaPrincipal]: 'Arma Principal',
  [EquipmentSlotType.EscudoAncestral]: 'Escudo',
  [EquipmentSlotType.Amuleto]: 'Amuleto',
  [EquipmentSlotType.Anel]: 'Anel',
};

export const EQUIPMENT_SLOTS_ORDER: EquipmentSlotType[] = [
  EquipmentSlotType.Diadema,
  EquipmentSlotType.Peitoral,
  EquipmentSlotType.Manto,
  EquipmentSlotType.Grevas,
  EquipmentSlotType.ArmaPrincipal,
  EquipmentSlotType.EscudoAncestral,
  EquipmentSlotType.Amuleto,
  EquipmentSlotType.Anel,
];

export const MOLIMO_ITEMS: MolimoItem[] = [
  {
    itemId: 'espada-solsticio',
    displayName: 'Espada do Solstício',
    category: ItemCategory.Armas,
    rarity: ItemRarity.Nobre,
    icon: '/Art/Icons/icon_sword_solstice.png',
    price: 420,
    maxStack: 1,
    sellMultiplier: 0.6,
    equipSlot: EquipmentSlotType.ArmaPrincipal,
    isConsumable: false,
    description:
      'Lâmina larga equilibrada com contrapeso solar em bronze. Ideal para golpes em arco contra sentinelas das ruínas.',
    stats: [
      { label: 'Corte Físico', value: '56', numericAttackBonus: 56 },
      { label: 'Alcance', value: '+12%' },
      { label: 'Velocidade', value: '0.95x', numericSpeedMultiplier: 0.95 },
    ],
  },
  {
    itemId: 'adaga-obsidiana',
    displayName: 'Punhal de Basalto',
    category: ItemCategory.Armas,
    rarity: ItemRarity.Comum,
    icon: '/Art/Icons/icon_dagger_obsidian.png',
    price: 190,
    maxStack: 1,
    sellMultiplier: 0.6,
    equipSlot: EquipmentSlotType.ArmaPrincipal,
    isConsumable: false,
    description:
      'Arma secundária leve utilizada por batedores reais do deserto para investidas rápidas entre colunas.',
    stats: [
      { label: 'Corte Físico', value: '29', numericAttackBonus: 29 },
      { label: 'Crítico', value: '+18%' },
      { label: 'Velocidade', value: '1.50x', numericSpeedMultiplier: 1.5 },
    ],
  },
  {
    itemId: 'egide-guardia',
    displayName: 'Égide da Guardiã',
    category: ItemCategory.Escudos,
    rarity: ItemRarity.Sagrado,
    icon: '/Art/Icons/icon_shield_aegis.png',
    price: 620,
    maxStack: 1,
    sellMultiplier: 0.6,
    equipSlot: EquipmentSlotType.EscudoAncestral,
    isConsumable: false,
    description:
      'Escudo hexagonal de placas articuladas em marfim e ouro antigo. Seu núcleo âmbar dissipa choques de combate corpo a corpo.',
    stats: [
      { label: 'Bloqueio', value: '62', numericDefenseBonus: 62 },
      { label: 'Estabilidade', value: '+20%' },
      { label: 'Aparar Perfeito', value: '180 ms' },
    ],
  },
  {
    itemId: 'escudo-bronze',
    displayName: 'Broquel de Bronze',
    category: ItemCategory.Escudos,
    rarity: ItemRarity.Comum,
    icon: '/Art/Icons/icon_shield_bronze.png',
    price: 210,
    maxStack: 1,
    sellMultiplier: 0.6,
    equipSlot: EquipmentSlotType.EscudoAncestral,
    isConsumable: false,
    description:
      'Escudo circular leve com anéis concêntricos gravados segundo a geometria do Primeiro Reino.',
    stats: [
      { label: 'Bloqueio', value: '38', numericDefenseBonus: 38 },
      { label: 'Peso', value: 'Leve' },
      { label: 'Aparar Perfeito', value: '150 ms' },
    ],
  },
  {
    itemId: 'coroa-filigrana',
    displayName: 'Diadema de Filigrana',
    category: ItemCategory.Armaduras,
    rarity: ItemRarity.Nobre,
    icon: '/Art/Icons/icon_crown_filigree.png',
    price: 490,
    maxStack: 1,
    sellMultiplier: 0.6,
    equipSlot: EquipmentSlotType.Diadema,
    isConsumable: false,
    description:
      'Tiara de ouro antigo com micro-resonadores ancestrais que estabilizam a percepção em combate.',
    stats: [
      { label: 'Defesa', value: '16', numericDefenseBonus: 16 },
      { label: 'Energia Máx.', value: '+25' },
      { label: 'Foco', value: '+12%' },
    ],
  },
  {
    itemId: 'amuleto-deusa',
    displayName: 'Talismã da Deusa',
    category: ItemCategory.Reliquias,
    rarity: ItemRarity.Sagrado,
    icon: '/Art/Icons/icon_amulet_goddess.png',
    price: 890,
    maxStack: 1,
    sellMultiplier: 0.6,
    equipSlot: EquipmentSlotType.Amuleto,
    isConsumable: false,
    description:
      'Emblema hereditário da corte de Molimo. Sua luz calma orienta o portador nas zonas devastadas.',
    stats: [
      { label: 'Vitalidade Máx.', value: '+40' },
      { label: 'Aura Real', value: '+15%', numericResonanceBonus: 12 },
    ],
  },
  {
    itemId: 'anel-solar',
    displayName: 'Anel do Núcleo Solar',
    category: ItemCategory.Reliquias,
    rarity: ItemRarity.Sagrado,
    icon: '/Art/Icons/icon_ring_solar.png',
    price: 540,
    maxStack: 1,
    sellMultiplier: 0.6,
    equipSlot: EquipmentSlotType.Anel,
    isConsumable: false,
    description:
      'Relíquia mecânica de bolso que recicla energia cinética durante o bloqueio para acelerar a regeneração ancestral.',
    stats: [
      { label: 'Regen. Energia', value: '+3 /s' },
      { label: 'Ressonância', value: '+10', numericResonanceBonus: 10 },
    ],
  },
  {
    itemId: 'fragmento-luz',
    displayName: 'Fragmento de Luz Eterna',
    category: ItemCategory.Reliquias,
    rarity: ItemRarity.Nobre,
    icon: '/Art/Icons/icon_relic_light.png',
    price: 310,
    maxStack: 99,
    sellMultiplier: 0.6,
    equipSlot: EquipmentSlotType.None,
    isConsumable: false,
    description:
      'Cristal fóssil de civilização antiga utilizado para despertar altares adormecidos e forjar ligas reais.',
    stats: [
      { label: 'Pureza', value: '94%' },
      { label: 'Uso', value: 'Forja / Altar' },
    ],
  },
  {
    itemId: 'ambar-restauracao',
    displayName: 'Âmbar de Restauração',
    category: ItemCategory.Consumiveis,
    rarity: ItemRarity.Comum,
    icon: '/Art/Icons/icon_amber_shard.png',
    price: 55,
    maxStack: 20,
    sellMultiplier: 0.6,
    equipSlot: EquipmentSlotType.None,
    isConsumable: true,
    description:
      'Cápsula mineral seca que liberta calor ancestral imediato, recuperando a barra de energia em combate.',
    stats: [
      { label: 'Energia', value: '+45 EN' },
      { label: 'Ativação', value: 'Imediata' },
    ],
  },
];

export const ITEMS_BY_ID: Record<string, MolimoItem> = Object.fromEntries(
  MOLIMO_ITEMS.map((item) => [item.itemId, item])
);

export const INITIAL_AURUM = 1450;

export const INITIAL_INVENTORY: InventoryEntry[] = [
  { itemId: 'adaga-obsidiana', quantity: 1 },
  { itemId: 'ambar-restauracao', quantity: 6 },
  { itemId: 'escudo-bronze', quantity: 1 },
  { itemId: 'fragmento-luz', quantity: 3 },
];

export const INITIAL_EQUIPMENT: Partial<Record<EquipmentSlotType, string>> = {
  [EquipmentSlotType.Diadema]: 'coroa-filigrana',
  [EquipmentSlotType.ArmaPrincipal]: 'espada-solsticio',
  [EquipmentSlotType.EscudoAncestral]: 'egide-guardia',
  [EquipmentSlotType.Amuleto]: 'amuleto-deusa',
  [EquipmentSlotType.Anel]: 'anel-solar',
};

export const INITIAL_SHOP_STOCK: ShopStockEntry[] = MOLIMO_ITEMS.map((item) => ({
  itemId: item.itemId,
  stock: 2,
}));

export const CUTSCENE_SLIDES: CutsceneSlide[] = [
  {
    cueId: 'seq_01',
    image: '/Art/Backgrounds/desolate_solar_ruins_bg.png',
    durationSeconds: 4,
    subtitleText:
      'Onde o sol antigo tombou, apenas as veias de ouro ainda recordam o juramento.',
  },
  {
    cueId: 'seq_02',
    image: '/Art/Backgrounds/hud_ruins_backdrop.png',
    durationSeconds: 4,
    subtitleText:
      'Kim desperta entre as ruínas silenciosas — carregando a última centelha de Molimo.',
  },
  {
    cueId: 'seq_03',
    image: '/Art/Backgrounds/desolate_solar_ruins_bg.png',
    durationSeconds: 4,
    subtitleText: 'A travessia começa além do santuário esquecido.',
  },
];

export const DEFAULT_SAVE_SLOTS: SaveSlotData[] = [
  {
    slotId: 1,
    isOccupied: false,
    playerName: '',
    currentLevelSceneName: 'GameplayHUD',
    currentLevelDisplayName: 'Santuário Interior',
    playtimeSeconds: 0,
    lastSavedIso: '',
    progressPercent: 0,
    aurumBalance: INITIAL_AURUM,
  },
  {
    slotId: 2,
    isOccupied: false,
    playerName: '',
    currentLevelSceneName: 'GameplayHUD',
    currentLevelDisplayName: 'Santuário Interior',
    playtimeSeconds: 0,
    lastSavedIso: '',
    progressPercent: 0,
    aurumBalance: INITIAL_AURUM,
  },
  {
    slotId: 3,
    isOccupied: false,
    playerName: '',
    currentLevelSceneName: 'GameplayHUD',
    currentLevelDisplayName: 'Santuário Interior',
    playtimeSeconds: 0,
    lastSavedIso: '',
    progressPercent: 0,
    aurumBalance: INITIAL_AURUM,
  },
  {
    slotId: 4,
    isOccupied: false,
    playerName: '',
    currentLevelSceneName: 'GameplayHUD',
    currentLevelDisplayName: 'Santuário Interior',
    playtimeSeconds: 0,
    lastSavedIso: '',
    progressPercent: 0,
    aurumBalance: INITIAL_AURUM,
  },
];

export const DEFAULT_SETTINGS: MolimoSettingsData = {
  masterVolume: 0.85,
  musicVolume: 0.7,
  sfxVolume: 0.8,
  uiVolume: 0.9,
  leftDeadzone: 0.15,
  sensitivity: 1.0,
  vibration: true,
  resolutionIndex: 0,
  displayMode: 'Fullscreen',
  vsync: true,
  languageIndex: 0,
};

export const RESOLUTIONS = [
  '1920 × 1080 (16:9)',
  '2560 × 1440 (16:9)',
  '3440 × 1440 (21:9)',
  '1280 × 720 (16:9)',
];

export const MAP_REGIONS: MapRegionData[] = [
  {
    regionId: 'santuario-interior',
    displayName: 'Santuário Interior',
    explorationState: 'Explored',
    shortDescription:
      'Câmara inicial onde as veias de ouro convergem em torno do altar adormecido.',
    x: 0.34,
    y: 0.38,
    width: 0.28,
    height: 0.26,
  },
  {
    regionId: 'patio-solsticio',
    displayName: 'Pátio do Solstício',
    explorationState: 'Explored',
    shortDescription:
      'Colunata devastada pelo vento seco, marcada por estátuas erodidas do Primeiro Reino.',
    x: 0.12,
    y: 0.22,
    width: 0.2,
    height: 0.3,
  },
  {
    regionId: 'galeria-cinzas',
    displayName: 'Galeria das Cinzas',
    explorationState: 'Discovered',
    shortDescription:
      'Passagem subterrânea que liga o santuário às criptas de bronze.',
    x: 0.64,
    y: 0.2,
    width: 0.22,
    height: 0.28,
  },
  {
    regionId: 'cidadela-selada',
    displayName: 'Cidadela Selada',
    explorationState: 'Unknown',
    shortDescription:
      'Setor bloqueado por selos ancestrais. Requer o despertar do altar solar.',
    x: 0.56,
    y: 0.64,
    width: 0.3,
    height: 0.24,
    isLocked: true,
  },
  {
    regionId: 'dunas-esquecidas',
    displayName: 'Dunas Esquecidas',
    explorationState: 'Unknown',
    shortDescription:
      'Extensão árida além dos muros externos, ainda encoberta pela bruma.',
    x: 0.12,
    y: 0.62,
    width: 0.32,
    height: 0.25,
  },
];

export const MAP_MARKERS: MapMarkerData[] = [
  {
    markerId: 'kim',
    displayName: 'Posição de Kim',
    markerType: 'KimCurrentPosition',
    regionId: 'santuario-interior',
    x: 0.48,
    y: 0.51,
    description: 'Localização atual da Guardiã no Santuário Interior.',
    icon: '/Art/Icons/map_marker_kim.png',
  },
  {
    markerId: 'obj-altar',
    displayName: 'Altar da Luz Eterna',
    markerType: 'MainObjective',
    regionId: 'galeria-cinzas',
    x: 0.74,
    y: 0.34,
    description: 'Reacender o primeiro núcleo solar com um Fragmento de Luz Eterna.',
    icon: '/Art/Icons/map_marker_objective.png',
  },
  {
    markerId: 'poi-colunata',
    displayName: 'Relicário Partido',
    markerType: 'PointOfInterest',
    regionId: 'patio-solsticio',
    x: 0.22,
    y: 0.36,
    description: 'Baú antigo parcialmente soterrado entre as colunas de basalto.',
    icon: '/Art/Icons/map_marker_poi.png',
  },
  {
    markerId: 'imp-forja',
    displayName: 'Bigorna de Ouro Antigo',
    markerType: 'ImportantArea',
    regionId: 'santuario-interior',
    x: 0.41,
    y: 0.46,
    description: 'Permite reforjar armas e escudos usando fragmentos fósseis.',
    icon: '/Art/Icons/map_marker_important.png',
  },
  {
    markerId: 'lock-cidadela',
    displayName: 'Portão da Cidadela',
    markerType: 'LockedRegion',
    regionId: 'cidadela-selada',
    x: 0.69,
    y: 0.75,
    description: 'Selado. Exige 3 Fragmentos de Luz Eterna para romper a barreira.',
    icon: '/Art/Icons/map_marker_locked.png',
  },
];

export const CREDITS_INFO = {
  gameTitle: 'MOLIMO — A Luz Eterna',
  gameDeveloper: 'Luluca GameDev 2027',
  programming: 'Luluca GameDev',
  artDirection: 'Desolate Royal Fantasy',
  musicAndSound: 'Molimo Audio Team (3-Sound System)',
  specialThanks: 'Comunidade Molimo',
};
