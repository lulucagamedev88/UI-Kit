/**
 * MOLIMO — A Luz Eterna
 * Centralized Web Preview UI Audio Driver
 * Strict 3-sound policy: UI_Select.wav, UI_Enter.wav, UI_Exit.wav
 * ZERO audio on UI transitions, Level transitions, or Loading screens.
 */

export type UiAudioId = 'select' | 'enter' | 'exit';

export const UI_SOUND_PATHS: Record<UiAudioId, string> = {
  select: '/MOLIMO_UI_SoundKit/Audio/UI_Select.wav',
  enter: '/MOLIMO_UI_SoundKit/Audio/UI_Enter.wav',
  exit: '/MOLIMO_UI_SoundKit/Audio/UI_Exit.wav',
};

let masterVol = 0.85;
let uiVol = 0.85;
let isMuted = false;
let lastSelectTimestamp = 0;

export function configureUiAudio(opts: { master?: number; ui?: number; muted?: boolean }) {
  if (typeof opts.master === 'number') {
    masterVol = Math.max(0, Math.min(1, opts.master));
  }
  if (typeof opts.ui === 'number') {
    uiVol = Math.max(0, Math.min(1, opts.ui));
  }
  if (typeof opts.muted === 'boolean') {
    isMuted = opts.muted;
  }
}

export function getUiAudioState() {
  return { masterVol, uiVol, isMuted };
}

export function playUiSound(id: UiAudioId, gainMultiplier = 1): void {
  if (isMuted || typeof window === 'undefined') return;

  const now = performance.now();
  if (id === 'select') {
    if (now - lastSelectTimestamp < 55) return;
    lastSelectTimestamp = now;
  }

  const finalVolume = Math.max(0, Math.min(1, masterVol * uiVol * gainMultiplier));
  if (finalVolume <= 0.001) return;

  try {
    const audio = new Audio(UI_SOUND_PATHS[id]);
    audio.volume = finalVolume;
    void audio.play().catch(() => {
      // Ignore browser autoplay restrictions when triggered without prior gesture
    });
  } catch {
    // No-op in headless/restricted environments
  }
}
