export type SceneId =
  | 'main_menu'
  | 'save_slots'
  | 'registration'
  | 'cutscene'
  | 'gameplay';

export type GameplayTab =
  | 'hud'
  | 'inventory'
  | 'equipment'
  | 'shop'
  | 'map';

export enum ItemCategory {
  Todos = 'Todos',
  Armas = 'Armas',
  Escudos = 'Escudos',
  Armaduras = 'Armaduras',
  Reliquias = 'Reliquias',
  Consumiveis = 'Consumiveis',
}

export enum ItemRarity {
  Comum = 'Comum',
  Nobre = 'Nobre',
  Sagrado = 'Sagrado',
}

export enum EquipmentSlotType {
  None = 'None',
  Diadema = 'Diadema',
  Peitoral = 'Peitoral',
  Manto = 'Manto',
  Grevas = 'Grevas',
  ArmaPrincipal = 'ArmaPrincipal',
  EscudoAncestral = 'EscudoAncestral',
  Amuleto = 'Amuleto',
  Anel = 'Anel',
}

export interface ItemStatEntry {
  label: string;
  value: string;
  numericAttackBonus?: number;
  numericDefenseBonus?: number;
  numericResonanceBonus?: number;
  numericSpeedMultiplier?: number;
}

export interface MolimoItem {
  itemId: string;
  displayName: string;
  category: ItemCategory;
  rarity: ItemRarity;
  icon: string;
  price: number;
  maxStack: number;
  sellMultiplier: number;
  equipSlot: EquipmentSlotType;
  isConsumable: boolean;
  description: string;
  stats: ItemStatEntry[];
}

export interface InventoryEntry {
  itemId: string;
  quantity: number;
}

export interface ShopStockEntry {
  itemId: string;
  stock: number;
}

export interface SaveSlotData {
  slotId: number;
  isOccupied: boolean;
  playerName: string;
  currentLevelSceneName: string;
  currentLevelDisplayName: string;
  playtimeSeconds: number;
  lastSavedIso: string;
  progressPercent: number;
  aurumBalance: number;
}

export type SettingsCategory = 'control' | 'audio' | 'display' | 'language';

export interface MolimoSettingsData {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  uiVolume: number;
  leftDeadzone: number;
  sensitivity: number;
  vibration: boolean;
  resolutionIndex: number;
  displayMode: 'Fullscreen' | 'Windowed' | 'Borderless';
  vsync: boolean;
  languageIndex: number;
}

export interface CutsceneSlide {
  cueId: string;
  image: string;
  durationSeconds: number;
  subtitleText: string;
}

export type ExplorationState = 'Explored' | 'Discovered' | 'Unknown';
export type MapMarkerType =
  | 'KimCurrentPosition'
  | 'MainObjective'
  | 'PointOfInterest'
  | 'ImportantArea'
  | 'LockedRegion';

export interface MapRegionData {
  regionId: string;
  displayName: string;
  explorationState: ExplorationState;
  shortDescription: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isLocked?: boolean;
}

export interface MapMarkerData {
  markerId: string;
  displayName: string;
  markerType: MapMarkerType;
  regionId: string;
  x: number;
  y: number;
  description: string;
  icon: string;
}
