import bagPouchIcon from '../assets/images/bag_pouch_icon_1798605586174.jpg';
import letterItemIcon from '../assets/images/letter_item_icon_1798605587383.jpg';
import letterForKimImg from '../assets/images/letter_for_kim_1798605585355.jpg';
import basicHealthKitIcon from '../assets/images/basic_health_kit_icon_1798605586613.jpg';

export type SectionView =
  | 'ALL'
  | 'MAIN_MENU'
  | 'REGISTRATION'
  | 'CUTSCENE'
  | 'HUD'
  | 'WORLD_MAP'
  | 'SOUND_KIT'
  | 'INVENTORY'
  | 'EQUIPMENT'
  | 'SHOP'
  | 'SYSTEM'
  | 'UNITY';

export const SECTION_LABELS: Record<SectionView, string> = {
  ALL: 'Visão Completa',
  MAIN_MENU: 'Main Menu',
  REGISTRATION: 'Registration',
  CUTSCENE: 'Cutscene System',
  HUD: 'HUD',
  WORLD_MAP: 'Mapa',
  SOUND_KIT: 'Sound Kit',
  INVENTORY: 'Inventário',
  EQUIPMENT: 'Equipamento',
  SHOP: 'Loja',
  SYSTEM: 'Paleta & Silhuetas',
  UNITY: 'Unity 6.5',
};

export type ItemCategory = 'Todos' | 'Armas' | 'Escudos' | 'Armaduras' | 'Relíquias' | 'Consumíveis';
export type ItemRarity = 'Comum' | 'Nobre' | 'Sagrado';

export interface MolimoItem {
  id: string;
  name: string;
  category: Exclude<ItemCategory, 'Todos'>;
  rarity: ItemRarity;
  sprite: string;
  quantity: number;
  price: number;
  stock?: number;
  description: string;
  stats: Array<{ label: string; value: string }>;
  equipSlot?: string;
}

export interface SaveSlotData {
  slotId: number;
  isOccupied: boolean;
  playerName: string;
  currentLevelDisplayName: string;
  playtimeSeconds: number;
  lastSavedIso: string;
  progressPercent: number;
  aurumBalance: number;
}

export type MolimoResolution =
  | '1920x1080'
  | '1366x768'
  | '2560x1440'
  | '3840x2160'
  | '3440x1440'
  | '2560x1080';

export type MolimoLanguageCode = 'pt-PT' | 'en-US' | 'es-ES';

export interface MolimoSettings {
  control: {
    scheme: 'Teclado + Rato' | 'Gamepad';
    deadzone: number;
    sensitivity: number;
    vibration: boolean;
  };
  audio: {
    muted: boolean;
    masterVolume: number;
    musicVolume: number;
    sfxVolume: number;
    uiVolume: number;
  };
  language: {
    code: MolimoLanguageCode;
  };
  display: {
    resolution: MolimoResolution;
    mode: 'Fullscreen' | 'Windowed' | 'Borderless';
    vSync: boolean;
  };
}

export type GameViewPresetId =
  | 'FREE_ASPECT'
  | 'ASPECT_16_9'
  | 'ASPECT_16_10'
  | 'FHD_1920_1080'
  | 'WXGA_1366_768'
  | 'QHD_2560_1440'
  | 'UHD_3840_2160'
  | 'ULTRAWIDE_3440_1440'
  | 'ULTRAWIDE_2560_1080';

export interface GameViewPreset {
  id: GameViewPresetId;
  label: string;
  kind: 'free' | 'aspect' | 'fixed';
  width: number;
  height: number;
  aspectLabel: string;
  safeAreaKind: 'standard' | 'aspect_16_10' | 'ultrawide_21_9';
  resolutionSetting?: MolimoResolution;
}

export const GAME_VIEW_PRESETS: GameViewPreset[] = [
  { id: 'FREE_ASPECT', label: 'Free Aspect', kind: 'free', width: 1920, height: 1080, aspectLabel: 'Free', safeAreaKind: 'standard' },
  { id: 'ASPECT_16_9', label: '16:9 Aspect', kind: 'aspect', width: 1920, height: 1080, aspectLabel: '16:9', safeAreaKind: 'standard' },
  { id: 'ASPECT_16_10', label: '16:10 Aspect', kind: 'aspect', width: 1920, height: 1200, aspectLabel: '16:10', safeAreaKind: 'aspect_16_10' },
  { id: 'FHD_1920_1080', label: 'Full HD (1920x1080)', kind: 'fixed', width: 1920, height: 1080, aspectLabel: '16:9', safeAreaKind: 'standard', resolutionSetting: '1920x1080' },
  { id: 'WXGA_1366_768', label: 'WXGA (1366x768)', kind: 'fixed', width: 1366, height: 768, aspectLabel: '16:9', safeAreaKind: 'standard', resolutionSetting: '1366x768' },
  { id: 'QHD_2560_1440', label: 'QHD (2560x1440)', kind: 'fixed', width: 2560, height: 1440, aspectLabel: '16:9', safeAreaKind: 'standard', resolutionSetting: '2560x1440' },
  { id: 'UHD_3840_2160', label: '4K UHD (3840x2160)', kind: 'fixed', width: 3840, height: 2160, aspectLabel: '16:9', safeAreaKind: 'standard', resolutionSetting: '3840x2160' },
  { id: 'ULTRAWIDE_3440_1440', label: '21:9 (3440x1440)', kind: 'fixed', width: 3440, height: 1440, aspectLabel: '21:9', safeAreaKind: 'ultrawide_21_9', resolutionSetting: '3440x1440' },
  { id: 'ULTRAWIDE_2560_1080', label: '21:9_01 (2560x1080)', kind: 'fixed', width: 2560, height: 1080, aspectLabel: '21:9', safeAreaKind: 'ultrawide_21_9', resolutionSetting: '2560x1080' },
];

export const DEFAULT_SAVE_SLOTS: SaveSlotData[] = [1, 2, 3, 4].map((slotId) => ({
  slotId,
  isOccupied: false,
  playerName: '',
  currentLevelDisplayName: 'Santuário Exterior de Solis',
  playtimeSeconds: 0,
  lastSavedIso: '',
  progressPercent: 0,
  aurumBalance: 0,
}));

export const DEFAULT_SETTINGS: MolimoSettings = {
  control: { scheme: 'Teclado + Rato', deadzone: 0.15, sensitivity: 1.0, vibration: true },
  audio: { muted: false, masterVolume: 85, musicVolume: 75, sfxVolume: 85, uiVolume: 85 },
  language: { code: 'pt-PT' },
  display: { resolution: '1920x1080', mode: 'Fullscreen', vSync: true },
};

export const formatPlaytime = (totalSeconds: number) => {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m`;
};

export const PALETTE_GROUPS = [
  '60% Fundos & Pedra',
  '30% Marfim, Bronze & Terra',
  '10% Ouro Real & Acentos Naturais',
];

export const PALETTE_SWATCHES = [
  { name: 'Obsidiana Profunda', role: 'Fundo base & contornos externos', hex: '#0D0B09', group: PALETTE_GROUPS[0] },
  { name: 'Basalto Carvão', role: 'Superfície principal dos painéis', hex: '#14110E', group: PALETTE_GROUPS[0] },
  { name: 'Umbra Desolada', role: 'Sub-painéis & molduras internas', hex: '#1D1712', group: PALETTE_GROUPS[0] },
  { name: 'Pedra Ancestral', role: 'Slots rebaixados & áreas inativas', hex: '#282119', group: PALETTE_GROUPS[0] },
  { name: 'Marfim Real', role: 'Tipografia nobre & seleções principais', hex: '#EFE3C8', group: PALETTE_GROUPS[1] },
  { name: 'Pergaminho Antigo', role: 'Textos descritivos & rótulos médios', hex: '#D8C7A4', group: PALETTE_GROUPS[1] },
  { name: 'Areia Desolada', role: 'Metadados & valores secundários', hex: '#A69578', group: PALETTE_GROUPS[1] },
  { name: 'Terra Sombria', role: 'Linhas secundárias & divisores', hex: '#5B4732', group: PALETTE_GROUPS[1] },
  { name: 'Bronze Antigo', role: 'Hairlines 1px & cantoneiras', hex: '#7A5E3B', group: PALETTE_GROUPS[1] },
  { name: 'Ouro Antigo', role: 'Molduras reais, ícones & destaques', hex: '#C8A25A', group: PALETTE_GROUPS[2] },
  { name: 'Ouro Champanhe', role: 'Foco ativo & brilho solar', hex: '#E6D3A3', group: PALETTE_GROUPS[2] },
  { name: 'Rubi Escuro', role: 'Barra de vida contínua & selo real', hex: '#8C2D2D', group: PALETTE_GROUPS[2] },
  { name: 'Champanhe Stamina', role: 'Barra de energia / vigor', hex: '#DFCFA6', group: PALETTE_GROUPS[2] },
  { name: 'Âmbar Solar', role: 'Foco cerimonial & aura solar', hex: '#C99848', group: PALETTE_GROUPS[2] },
  { name: 'Carmesim Crítico', role: 'Estado crítico & descarte', hex: '#A83B3B', group: PALETTE_GROUPS[2] },
];

export const INVENTORY_ITEMS: MolimoItem[] = [
  {
    id: 'lamina-aurora', name: 'Lâmina da Aurora', category: 'Armas', rarity: 'Sagrado',
    sprite: '/assets/molimo/icon_sword_aurora.png', quantity: 1, price: 680, equipSlot: 'Arma Principal',
    description: 'Espada cerimonial forjada em liga de marfim temperado com canais de bronze que amplificam o impacto cinético.',
    stats: [{ label: 'Corte Físico', value: '48' }, { label: 'Impulso Cinético', value: '+14' }, { label: 'Velocidade', value: '1.25x' }],
  },
  {
    id: 'egide-guardia', name: 'Égide da Guardiã', category: 'Escudos', rarity: 'Sagrado',
    sprite: '/assets/molimo/icon_shield_aegis.png', quantity: 1, price: 620, equipSlot: 'Escudo Ancestral',
    description: 'Escudo hexagonal de placas articuladas em marfim e ouro antigo. Dissipa choques de combate.',
    stats: [{ label: 'Bloqueio', value: '62' }, { label: 'Estabilidade', value: '+20%' }, { label: 'Aparar Perfeito', value: '180 ms' }],
  },
  {
    id: 'espada-solsticio', name: 'Espada do Solstício', category: 'Armas', rarity: 'Nobre',
    sprite: '/assets/molimo/icon_sword_solstice.png', quantity: 1, price: 420, equipSlot: 'Arma Principal',
    description: 'Lâmina larga equilibrada com contrapeso solar em bronze para golpes em arco.',
    stats: [{ label: 'Corte Físico', value: '56' }, { label: 'Alcance', value: '+12%' }, { label: 'Velocidade', value: '0.95x' }],
  },
  {
    id: 'adaga-obsidiana', name: 'Punhal de Basalto', category: 'Armas', rarity: 'Comum',
    sprite: '/assets/molimo/icon_dagger_obsidian.png', quantity: 1, price: 190, equipSlot: 'Arma Principal',
    description: 'Arma secundária leve utilizada por batedores reais do deserto.',
    stats: [{ label: 'Corte Físico', value: '29' }, { label: 'Crítico', value: '+18%' }, { label: 'Velocidade', value: '1.50x' }],
  },
  {
    id: 'escudo-bronze', name: 'Broquel de Bronze', category: 'Escudos', rarity: 'Comum',
    sprite: '/assets/molimo/icon_shield_bronze.png', quantity: 1, price: 210, equipSlot: 'Escudo Ancestral',
    description: 'Escudo circular leve com anéis concêntricos gravados segundo o Primeiro Reino.',
    stats: [{ label: 'Bloqueio', value: '38' }, { label: 'Peso', value: 'Leve' }, { label: 'Aparar Perfeito', value: '150 ms' }],
  },
  {
    id: 'peitoral-marfim', name: 'Peitoral de Marfim', category: 'Armaduras', rarity: 'Sagrado',
    sprite: '/assets/molimo/icon_chest_ivory.png', quantity: 1, price: 740, equipSlot: 'Peitoral',
    description: 'Armadura segmentada da linhagem das guardiãs com malha interna de bronze flexível.',
    stats: [{ label: 'Defesa', value: '54' }, { label: 'Ressonância', value: '+18' }, { label: 'Mobilidade', value: 'Alta' }],
  },
  {
    id: 'coroa-filigrana', name: 'Diadema de Filigrana', category: 'Armaduras', rarity: 'Nobre',
    sprite: '/assets/molimo/icon_crown_filigree.png', quantity: 1, price: 490, equipSlot: 'Diadema',
    description: 'Tiara de ouro antigo com micro-resonadores ancestrais.',
    stats: [{ label: 'Defesa', value: '16' }, { label: 'Energia Máx.', value: '+25' }, { label: 'Foco', value: '+12%' }],
  },
  {
    id: 'manto-deserto', name: 'Manto de Areia e Oliva', category: 'Armaduras', rarity: 'Nobre',
    sprite: '/assets/molimo/icon_cloak_desert.png', quantity: 1, price: 340, equipSlot: 'Manto',
    description: 'Tecido pesado tingido em oliveira seca e areia fina com fecho dourado.',
    stats: [{ label: 'Defesa', value: '22' }, { label: 'Esquiva', value: '+10%' }, { label: 'Resist. Poeira', value: '100%' }],
  },
  {
    id: 'grevas-bronze', name: 'Grevas Articuladas', category: 'Armaduras', rarity: 'Comum',
    sprite: '/assets/molimo/icon_greaves_bronze.png', quantity: 1, price: 260, equipSlot: 'Grevas',
    description: 'Proteções de bronze batido com juntas mecânicas silenciosas.',
    stats: [{ label: 'Defesa', value: '20' }, { label: 'Velocidade', value: '+8%' }, { label: 'Postura', value: '+12' }],
  },
  {
    id: 'anel-solar', name: 'Anel do Núcleo Solar', category: 'Relíquias', rarity: 'Sagrado',
    sprite: '/assets/molimo/icon_ring_solar.png', quantity: 1, price: 540, equipSlot: 'Anel',
    description: 'Relíquia mecânica que recicla energia cinética durante o bloqueio.',
    stats: [{ label: 'Regen. Energia', value: '+3 /s' }, { label: 'Ressonância', value: '+10' }],
  },
  {
    id: 'amuleto-deusa', name: 'Talismã da Deusa', category: 'Relíquias', rarity: 'Sagrado',
    sprite: '/assets/molimo/icon_amulet_goddess.png', quantity: 1, price: 890, equipSlot: 'Amuleto',
    description: 'Emblema hereditário da corte de Molimo.',
    stats: [{ label: 'Vitalidade Máx.', value: '+40' }, { label: 'Aura Real', value: '+15%' }],
  },
  {
    id: 'fragmento-luz', name: 'Fragmento de Luz Eterna', category: 'Relíquias', rarity: 'Nobre',
    sprite: '/assets/molimo/icon_relic_light.png', quantity: 3, price: 310,
    description: 'Cristal fóssil de civilização antiga utilizado em altares e forja.',
    stats: [{ label: 'Pureza', value: '94%' }, { label: 'Uso', value: 'Forja / Altar' }],
  },
  {
    id: 'seiva-real', name: 'Frasco de Seiva Real', category: 'Consumíveis', rarity: 'Nobre',
    sprite: '/assets/molimo/icon_elixir_sap.png', quantity: 4, price: 85,
    description: 'Infusão botânica rara que restaura vitalidade gradualmente.',
    stats: [{ label: 'Cura', value: '+90 PV' }, { label: 'Duração', value: '3 s' }],
  },
  {
    id: 'ambar-restauracao', name: 'Âmbar de Restauração', category: 'Consumíveis', rarity: 'Comum',
    sprite: '/assets/molimo/icon_amber_shard.png', quantity: 6, price: 55,
    description: 'Cápsula mineral que recupera a barra de energia em combate.',
    stats: [{ label: 'Energia', value: '+45 EN' }, { label: 'Ativação', value: 'Imediata' }],
  },
  {
    id: 'selo-real', name: 'Selo de Passagem Real', category: 'Relíquias', rarity: 'Nobre',
    sprite: '/assets/molimo/icon_seal_royal.png', quantity: 2, price: 240,
    description: 'Chave geométrica que destranca câmaras seladas dos antigos templos.',
    stats: [{ label: 'Acesso', value: 'Cripta Solis' }, { label: 'Cargas', value: '2' }],
  },
  {
    id: 'orbe-chama-solar', name: 'Orbe da Chama Solar', category: 'Relíquias', rarity: 'Sagrado',
    sprite: '/assets/molimo/icon_relic_light.png', quantity: 1, price: 760,
    description: 'Magia de ataque ancestral que conjura lanças solares contra inimigos em área.',
    stats: [{ label: 'Dano Mágico', value: '68' }, { label: 'Custo Energia', value: '28 EN' }, { label: 'Elemento', value: 'Luz Solar' }],
  },
];

export const BAG_ICON_SRC = bagPouchIcon;
export const LETTER_ICON_SRC = letterItemIcon;
export const LETTER_IMAGE_SRC = letterForKimImg;
export const HEALTH_KIT_ICON_SRC = basicHealthKitIcon;

export interface BagItemDef {
  id: string;
  name: string;
  kind: 'letter' | 'health_kit' | 'loot';
  sprite: string;
  quantity: number;
  category: string;
  rarity: ItemRarity;
  description: string;
  stats?: Array<{ label: string; value: string }>;
  sourceItem?: MolimoItem;
}

export const INITIAL_BAG_ITEMS: BagItemDef[] = [
  {
    id: 'carta-para-kim',
    name: 'Carta',
    kind: 'letter',
    sprite: LETTER_ICON_SRC,
    quantity: 1,
    category: 'Documento',
    rarity: 'Nobre',
    description: 'Carta selada destinada a Kim. Clique para abrir e ler a imagem da carta.',
  },
  {
    id: 'kit-base-saude',
    name: 'Kit Base de Saúde',
    kind: 'health_kit',
    sprite: HEALTH_KIT_ICON_SRC,
    quantity: 1,
    category: 'Cura Básica',
    rarity: 'Comum',
    description: 'Kit médico básico da Guardiã. Só restaura vitalidade se a saúde estiver crítica (≤ 25 PV).',
    stats: [{ label: 'Restauração', value: '+35 PV' }, { label: 'Condição', value: 'Saúde Crítica (≤ 25 PV)' }],
  },
];

export const SHOP_STOCK: MolimoItem[] = [
  { ...INVENTORY_ITEMS[0], stock: 1 },
  { ...INVENTORY_ITEMS[2], stock: 1 },
  { ...INVENTORY_ITEMS[15], stock: 2 },
  { ...INVENTORY_ITEMS[6], stock: 1 },
  { ...INVENTORY_ITEMS[9], stock: 1 },
  { ...INVENTORY_ITEMS[11], stock: 3 },
  { ...INVENTORY_ITEMS[12], stock: 5 },
  { ...INVENTORY_ITEMS[13], stock: 8 },
];

export interface EquipSlotDef {
  id: string;
  label: string;
  item: MolimoItem | null;
  isLeft: boolean;
}

export const INITIAL_EQUIPMENT: EquipSlotDef[] = [
  { id: 'Escudo Ancestral', label: 'Escudo', item: INVENTORY_ITEMS[1], isLeft: true },
  { id: 'Arma Principal', label: 'Arma Principal', item: INVENTORY_ITEMS[0], isLeft: false },
];
