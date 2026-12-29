import { DEFAULT_SAVE_SLOTS, DEFAULT_SETTINGS } from '../data/molimoData';
import { MolimoSettingsData, SaveSlotData } from '../types/molimo';

const SLOTS_KEY = 'molimo_save_slots_v2';
const SETTINGS_KEY = 'molimo_settings_v2';

export function loadSaveSlots(): SaveSlotData[] {
  try {
    const raw = localStorage.getItem(SLOTS_KEY);
    if (!raw) return DEFAULT_SAVE_SLOTS.map((s) => ({ ...s }));
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === 4) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SAVE_SLOTS.map((s) => ({ ...s }));
}

export function persistSaveSlots(slots: SaveSlotData[]) {
  try {
    localStorage.setItem(SLOTS_KEY, JSON.stringify(slots));
  } catch {
    // ignore storage errors
  }
}

export function loadSettings(): MolimoSettingsData {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function persistSettings(settings: MolimoSettingsData) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function formatPlaytime(seconds: number): string {
  const totalSec = Math.max(0, Math.floor(seconds));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
