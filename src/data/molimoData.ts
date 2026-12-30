export type SpriteKey =
  | 'sword_aurora'
  | 'sword_solstice'
  | 'dagger_obsidian'
  | 'shield_aegis'
  | 'shield_bronze'
  | 'crown_filigree'
  | 'chest_ivory'
  | 'cloak_desert'
  | 'ring_solar'
  | 'amulet_goddess'
  | 'greaves_bronze'
  | 'elixir_sap'
  | 'amber_shard'
  | 'relic_light'
  | 'seal_royal';

export type ItemCategory = 'Todos' | 'Armas' | 'Escudos' | 'Armaduras' | 'Relíquias' | 'Consumíveis';
export type ItemRarity = 'Comum' | 'Nobre' | 'Sagrado';

export interface MolimoItem {
  id: string;
  name: string;
  category: Exclude<ItemCategory, 'Todos'>;
  rarity: ItemRarity;
  sprite: SpriteKey;
  quantity: number;
  price: number;
  stock?: number;
  description: string;
  stats: { label: string; value: string }[];
  equipSlot?: string;
}

export interface PaletteSwatch {
  name: string;
  role: string;
  hex: string;
  group: '60% Fundos & Pedra' | '30% Marfim, Bronze & Terra' | '10% Ouro Real & Acentos Naturais';
  contrastNote: string;
}

export const MOLIMO_PALETTE: PaletteSwatch[] = [
  {
    name: 'Obsidiana Profunda',
    role: 'Fundo base & contornos externos',
    hex: '#0D0B09',
    group: '60% Fundos & Pedra',
    contrastNote: 'Contraste máximo para dourados e marfim',
  },
  {
    name: 'Basalto Carvão',
    role: 'Superfície principal dos painéis',
    hex: '#14110E',
    group: '60% Fundos & Pedra',
    contrastNote: 'Leitura limpa sobre atmosfera desolada',
  },
  {
    name: 'Umbra Desolada',
    role: 'Sub-painéis & molduras internas',
    hex: '#1D1712',
    group: '60% Fundos & Pedra',
    contrastNote: 'Separação sutil por valor tonal',
  },
  {
    name: 'Pedra Ancestral',
    role: 'Slots rebaixados & áreas inativas',
    hex: '#282119',
    group: '60% Fundos & Pedra',
    contrastNote: 'Textura terrosa discreta',
  },
  {
    name: 'Marfim Real',
    role: 'Tipografia nobre & seleções principais',
    hex: '#EFE3C8',
    group: '30% Marfim, Bronze & Terra',
    contrastNote: '14.8:1 sobre Obsidiana Profunda',
  },
  {
    name: 'Pergaminho Antigo',
    role: 'Textos descritivos & rótulos médios',
    hex: '#D8C7A4',
    group: '30% Marfim, Bronze & Terra',
    contrastNote: '10.9:1 sobre Basalto Carvão',
  },
  {
    name: 'Areia Desolada',
    role: 'Metadados, legendas & valores secundários',
    hex: '#A69578',
    group: '30% Marfim, Bronze & Terra',
    contrastNote: '6.1:1 sobre Basalto Carvão',
  },
  {
    name: 'Terra Sombria',
    role: 'Linhas secundárias & divisores subtis',
    hex: '#5B4732',
    group: '30% Marfim, Bronze & Terra',
    contrastNote: 'Separação estrutural discreta',
  },
  {
    name: 'Bronze Antigo',
    role: 'Hairlines 1px, cantoneiras & ornamentos',
    hex: '#7A5E3B',
    group: '30% Marfim, Bronze & Terra',
    contrastNote: 'Transição metálica entre sépia e ouro',
  },
  {
    name: 'Ouro Antigo',
    role: 'Molduras reais, ícones & destaques',
    hex: '#C8A25A',
    group: '10% Ouro Real & Acentos Naturais',
    contrastNote: 'Assinatura visual da realeza de Molimo',
  },
  {
    name: 'Ouro Champanhe',
    role: 'Foco ativo, abas superiores & brilho solar',
    hex: '#E6D3A3',
    group: '10% Ouro Real & Acentos Naturais',
    contrastNote: 'Preenchimento claro para seleção ativa (#EBD8AE)',
  },
  {
    name: 'Rubi Escuro (Vitalidade)',
    role: 'Barra de vida contínua & selo real',
    hex: '#8C2D2D',
    group: '10% Ouro Real & Acentos Naturais',
    contrastNote: 'Carmesim sóbrio da referência visual oficial',
  },
  {
    name: 'Champanhe Stamina',
    role: 'Barra de energia / vigor ancestral',
    hex: '#DFCFA6',
    group: '10% Ouro Real & Acentos Naturais',
    contrastNote: 'Preenchimento luminoso e contido',
  },
  {
    name: 'Âmbar Solar',
    role: 'Foco cerimonial & aura solar',
    hex: '#C99848',
    group: '10% Ouro Real & Acentos Naturais',
    contrastNote: 'Luz eterna contida, nunca neon',
  },
  {
    name: 'Carmesim Crítico',
    role: 'Estado crítico & confirmação de saída/descarte',
    hex: '#A83B3B',
    group: '10% Ouro Real & Acentos Naturais',
    contrastNote: 'Alerta coerente com ruínas desoladas',
  },
];

export const INVENTORY_ITEMS: MolimoItem[] = [
  {
    id: 'lamina-aurora',
    name: 'Lâmina da Aurora',
    category: 'Armas',
    rarity: 'Sagrado',
    sprite: 'sword_aurora',
    quantity: 1,
    price: 680,
    equipSlot: 'Arma Principal',
    description:
      'Espada cerimonial forjada em liga de marfim temperado com canais de bronze que amplificam o impacto cinético sem emitir feixes artificiais.',
    stats: [
      { label: 'Corte Físico', value: '48' },
      { label: 'Impulso Cinético', value: '+14' },
      { label: 'Velocidade', value: '1.25x' },
    ],
  },
  {
    id: 'egide-guardia',
    name: 'Égide da Guardiã',
    category: 'Escudos',
    rarity: 'Sagrado',
    sprite: 'shield_aegis',
    quantity: 1,
    price: 620,
    equipSlot: 'Escudo Ancestral',
    description:
      'Escudo hexagonal de placas articuladas em marfim e ouro antigo. Seu núcleo âmbar dissipa choques de combate corpo a corpo.',
    stats: [
      { label: 'Bloqueio', value: '62' },
      { label: 'Estabilidade', value: '+20%' },
      { label: 'Aparar Perfeito', value: '180 ms' },
    ],
  },
  {
    id: 'espada-solsticio',
    name: 'Espada do Solstício',
    category: 'Armas',
    rarity: 'Nobre',
    sprite: 'sword_solstice',
    quantity: 1,
    price: 420,
    equipSlot: 'Arma Principal',
    description:
      'Lâmina larga equilibrada com contrapeso solar em bronze. Ideal para golpes em arco contra sentinelas das ruínas.',
    stats: [
      { label: 'Corte Físico', value: '56' },
      { label: 'Alcance', value: '+12%' },
      { label: 'Velocidade', value: '0.95x' },
    ],
  },
  {
    id: 'adaga-obsidiana',
    name: 'Punhal de Basalto',
    category: 'Armas',
    rarity: 'Comum',
    sprite: 'dagger_obsidian',
    quantity: 1,
    price: 190,
    equipSlot: 'Arma Principal',
    description:
      'Arma secundária leve utilizada por batedores reais do deserto para investidas rápidas entre colunas.',
    stats: [
      { label: 'Corte Físico', value: '29' },
      { label: 'Crítico', value: '+18%' },
      { label: 'Velocidade', value: '1.50x' },
    ],
  },
  {
    id: 'escudo-bronze',
    name: 'Broquel de Bronze',
    category: 'Escudos',
    rarity: 'Comum',
    sprite: 'shield_bronze',
    quantity: 1,
    price: 210,
    equipSlot: 'Escudo Ancestral',
    description:
      'Escudo circular leve com anéis concêntricos gravados segundo a geometria do Primeiro Reino.',
    stats: [
      { label: 'Bloqueio', value: '38' },
      { label: 'Peso', value: 'Leve' },
      { label: 'Aparar Perfeito', value: '150 ms' },
    ],
  },
  {
    id: 'peitoral-marfim',
    name: 'Peitoral de Marfim',
    category: 'Armaduras',
    rarity: 'Sagrado',
    sprite: 'chest_ivory',
    quantity: 1,
    price: 740,
    equipSlot: 'Peitoral',
    description:
      'Armadura segmentada da linhagem das guardiãs. Combina placas cerâmicas brancas e malha interna de bronze flexível.',
    stats: [
      { label: 'Defesa', value: '54' },
      { label: 'Ressonância', value: '+18' },
      { label: 'Mobilidade', value: 'Alta' },
    ],
  },
  {
    id: 'coroa-filigrana',
    name: 'Diadema de Filigrana',
    category: 'Armaduras',
    rarity: 'Nobre',
    sprite: 'crown_filigree',
    quantity: 1,
    price: 490,
    equipSlot: 'Diadema',
    description:
      'Tiara de ouro antigo com micro-resonadores ancestrais que estabilizam a percepção em combate.',
    stats: [
      { label: 'Defesa', value: '16' },
      { label: 'Energia Máx.', value: '+25' },
      { label: 'Foco', value: '+12%' },
    ],
  },
  {
    id: 'manto-deserto',
    name: 'Manto de Areia e Oliva',
    category: 'Armaduras',
    rarity: 'Nobre',
    sprite: 'cloak_desert',
    quantity: 1,
    price: 340,
    equipSlot: 'Manto',
    description:
      'Tecido pesado tingido em folhas de oliveira seca e areia fina, com fecho dourado para travessias em tempestades.',
    stats: [
      { label: 'Defesa', value: '22' },
      { label: 'Esquiva', value: '+10%' },
      { label: 'Resist. Poeira', value: '100%' },
    ],
  },
  {
    id: 'grevas-bronze',
    name: 'Grevas Articuladas',
    category: 'Armaduras',
    rarity: 'Comum',
    sprite: 'greaves_bronze',
    quantity: 1,
    price: 260,
    equipSlot: 'Grevas',
    description:
      'Proteções de bronze batido com juntas mecânicas silenciosas que absorvem quedas e impulsos.',
    stats: [
      { label: 'Defesa', value: '20' },
      { label: 'Velocidade', value: '+8%' },
      { label: 'Postura', value: '+12' },
    ],
  },
  {
    id: 'anel-solar',
    name: 'Anel do Núcleo Solar',
    category: 'Relíquias',
    rarity: 'Sagrado',
    sprite: 'ring_solar',
    quantity: 1,
    price: 540,
    equipSlot: 'Anel',
    description:
      'Relíquia mecânica de bolso que recicla energia cinética durante o bloqueio para acelerar a regeneração ancestral.',
    stats: [
      { label: 'Regen. Energia', value: '+3 /s' },
      { label: 'Ressonância', value: '+10' },
    ],
  },
  {
    id: 'amuleto-deusa',
    name: 'Talismã da Deusa',
    category: 'Relíquias',
    rarity: 'Sagrado',
    sprite: 'amulet_goddess',
    quantity: 1,
    price: 890,
    equipSlot: 'Amuleto',
    description:
      'Emblema hereditário da corte de Molimo. Sua luz calma orienta o portador nas zonas devastadas.',
    stats: [
      { label: 'Vitalidade Máx.', value: '+40' },
      { label: 'Aura Real', value: '+15%' },
    ],
  },
  {
    id: 'fragmento-luz',
    name: 'Fragmento de Luz Eterna',
    category: 'Relíquias',
    rarity: 'Nobre',
    sprite: 'relic_light',
    quantity: 3,
    price: 310,
    description:
      'Cristal fóssil de civilização antiga utilizado para despertar altares adormecidos e forjar ligas reais.',
    stats: [
      { label: 'Pureza', value: '94%' },
      { label: 'Uso', value: 'Forja / Altar' },
    ],
  },
  {
    id: 'seiva-real',
    name: 'Frasco de Seiva Real',
    category: 'Consumíveis',
    rarity: 'Nobre',
    sprite: 'elixir_sap',
    quantity: 4,
    price: 85,
    description:
      'Infusão botânica rara extraída das raízes sobreviventes do bosque sagrado. Restaura vitalidade gradualmente.',
    stats: [
      { label: 'Cura', value: '+90 PV' },
      { label: 'Duração', value: '3 s' },
    ],
  },
  {
    id: 'ambar-restauracao',
    name: 'Âmbar de Restauração',
    category: 'Consumíveis',
    rarity: 'Comum',
    sprite: 'amber_shard',
    quantity: 6,
    price: 55,
    description:
      'Cápsula mineral seca que liberta calor ancestral imediato, recuperando a barra de energia em combate.',
    stats: [
      { label: 'Energia', value: '+45 EN' },
      { label: 'Ativação', value: 'Imediata' },
    ],
  },
  {
    id: 'selo-real',
    name: 'Selo de Passagem Real',
    category: 'Relíquias',
    rarity: 'Nobre',
    sprite: 'seal_royal',
    quantity: 2,
    price: 240,
    description:
      'Chave geométrica gravada em ouro e bronze que destranca câmaras seladas dos antigos templos.',
    stats: [
      { label: 'Acesso', value: 'Cripta Solis' },
      { label: 'Cargas', value: '2' },
    ],
  },
];

export const SHOP_STOCK: MolimoItem[] = [
  { ...INVENTORY_ITEMS[2], stock: 1 },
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
  position: 'left' | 'right';
}

export const INITIAL_EQUIPMENT: EquipSlotDef[] = [
  { id: 'Diadema', label: 'Diadema', item: INVENTORY_ITEMS[6], position: 'left' },
  { id: 'Peitoral', label: 'Peitoral', item: INVENTORY_ITEMS[5], position: 'left' },
  { id: 'Manto', label: 'Manto', item: INVENTORY_ITEMS[7], position: 'left' },
  { id: 'Grevas', label: 'Grevas', item: INVENTORY_ITEMS[8], position: 'left' },
  { id: 'Arma Principal', label: 'Arma Principal', item: INVENTORY_ITEMS[0], position: 'right' },
  { id: 'Escudo Ancestral', label: 'Escudo', item: INVENTORY_ITEMS[1], position: 'right' },
  { id: 'Amuleto', label: 'Amuleto', item: INVENTORY_ITEMS[10], position: 'right' },
  { id: 'Anel', label: 'Anel', item: INVENTORY_ITEMS[9], position: 'right' },
];

export interface SaveSlotData {
  slotId: 1 | 2 | 3 | 4;
  isOccupied: boolean;
  playerName: string;
  currentLevelDisplayName: string;
  playtimeSeconds: number;
  lastSavedIso: string;
  progressPercent: number;
  aurumBalance: number;
}

export type DisplayResolution = '1920x1080' | '2560x1080' | '3440x1440';
export type DisplayMode = 'Fullscreen' | 'Windowed' | 'Borderless';

export interface MolimoSettingsState {
  control: {
    deadzone: number;
    sensitivity: number;
    vibration: boolean;
  };
  audio: {
    masterVolume: number;
    musicVolume: number;
    sfxVolume: number;
    uiVolume: number;
  };
  display: {
    resolution: DisplayResolution;
    displayMode: DisplayMode;
    vSync: boolean;
  };
}

export const DEFAULT_SAVE_SLOTS: SaveSlotData[] = [
  {
    slotId: 1,
    isOccupied: false,
    playerName: '',
    currentLevelDisplayName: 'Santuário Exterior de Solis',
    playtimeSeconds: 0,
    lastSavedIso: '',
    progressPercent: 0,
    aurumBalance: 0,
  },
  {
    slotId: 2,
    isOccupied: false,
    playerName: '',
    currentLevelDisplayName: 'Santuário Exterior de Solis',
    playtimeSeconds: 0,
    lastSavedIso: '',
    progressPercent: 0,
    aurumBalance: 0,
  },
  {
    slotId: 3,
    isOccupied: false,
    playerName: '',
    currentLevelDisplayName: 'Santuário Exterior de Solis',
    playtimeSeconds: 0,
    lastSavedIso: '',
    progressPercent: 0,
    aurumBalance: 0,
  },
  {
    slotId: 4,
    isOccupied: false,
    playerName: '',
    currentLevelDisplayName: 'Santuário Exterior de Solis',
    playtimeSeconds: 0,
    lastSavedIso: '',
    progressPercent: 0,
    aurumBalance: 0,
  },
];

export const DEFAULT_MOLIMO_SETTINGS: MolimoSettingsState = {
  control: {
    deadzone: 0.15,
    sensitivity: 1.0,
    vibration: true,
  },
  audio: {
    masterVolume: 85,
    musicVolume: 75,
    sfxVolume: 85,
    uiVolume: 85,
  },
  display: {
    resolution: '1920x1080',
    displayMode: 'Fullscreen',
    vSync: true,
  },
};

const SAVE_STORAGE_KEY = 'molimo_save_slots_v2';
const ACTIVE_SLOT_STORAGE_KEY = 'molimo_active_slot_v2';
const SETTINGS_STORAGE_KEY = 'molimo_settings_v2';

export function loadSaveSlots(): SaveSlotData[] {
  if (typeof window === 'undefined') return DEFAULT_SAVE_SLOTS;
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE_SLOTS;
    const parsed = JSON.parse(raw) as SaveSlotData[];
    if (!Array.isArray(parsed) || parsed.length !== 4) return DEFAULT_SAVE_SLOTS;
    return parsed;
  } catch {
    return DEFAULT_SAVE_SLOTS;
  }
}

export function persistSaveSlots(slots: SaveSlotData[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(slots));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadActiveSlotId(): 1 | 2 | 3 | 4 {
  if (typeof window === 'undefined') return 1;
  const raw = Number(window.localStorage.getItem(ACTIVE_SLOT_STORAGE_KEY));
  if (raw === 1 || raw === 2 || raw === 3 || raw === 4) return raw;
  return 1;
}

export function persistActiveSlotId(slotId: 1 | 2 | 3 | 4): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACTIVE_SLOT_STORAGE_KEY, String(slotId));
  } catch {
    // Ignore
  }
}

export function loadMolimoSettings(): MolimoSettingsState {
  if (typeof window === 'undefined') return DEFAULT_MOLIMO_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_MOLIMO_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<MolimoSettingsState>;
    return {
      control: { ...DEFAULT_MOLIMO_SETTINGS.control, ...(parsed.control ?? {}) },
      audio: { ...DEFAULT_MOLIMO_SETTINGS.audio, ...(parsed.audio ?? {}) },
      display: { ...DEFAULT_MOLIMO_SETTINGS.display, ...(parsed.display ?? {}) },
    };
  } catch {
    return DEFAULT_MOLIMO_SETTINGS;
  }
}

export function persistMolimoSettings(settings: MolimoSettingsState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

export function formatPlaytime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${String(hrs).padStart(2, '0')}h ${String(remMins).padStart(2, '0')}m`;
}

