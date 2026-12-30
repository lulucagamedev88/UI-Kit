export type UiSoundId = 'select' | 'enter' | 'exit';

const SOUND_PATHS: Record<UiSoundId, string> = {
  select: '/MOLIMO_UI_SoundKit/Audio/UI_Select.wav',
  enter: '/MOLIMO_UI_SoundKit/Audio/UI_Enter.wav',
  exit: '/MOLIMO_UI_SoundKit/Audio/UI_Exit.wav',
};

let lastSelectAt = 0;
let masterVolume = 0.85;
let uiVolume = 0.85;
let muted = false;

export function configureUiAudio(master: number, ui: number, isMuted: boolean) {
  masterVolume = Math.max(0, Math.min(1, master));
  uiVolume = Math.max(0, Math.min(1, ui));
  muted = isMuted;
}

export function playUiSound(id: UiSoundId, gain = 1) {
  if (muted) return;
  const now = performance.now();
  if (id === 'select' && now - lastSelectAt < 55) return;
  if (id === 'select') lastSelectAt = now;
  try {
    const audio = new Audio(SOUND_PATHS[id]);
    audio.volume = Math.max(0, Math.min(1, masterVolume * uiVolume * gain));
    audio.play().catch(() => {});
  } catch {
    // Ignore autoplay errors before first user gesture
  }
}

let droneCtx: AudioContext | null = null;
let droneGain: GainNode | null = null;

export function startCutsceneDrone(volumePct: number) {
  stopCutsceneDrone();
  try {
    const ctx = new AudioContext();
    const gain = ctx.createGain();
    gain.gain.value = (volumePct / 100) * 0.08;
    gain.connect(ctx.destination);
    [73.42, 110.0, 174.61].forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(gain);
      osc.start();
    });
    droneCtx = ctx;
    droneGain = gain;
  } catch {
    // Ignore audio context issues
  }
}

export function stopCutsceneDrone() {
  if (droneCtx) {
    droneCtx.close().catch(() => {});
    droneCtx = null;
    droneGain = null;
  }
}

export function updateCutsceneDroneVolume(volumePct: number) {
  if (droneGain) {
    droneGain.gain.value = (volumePct / 100) * 0.08;
  }
}
