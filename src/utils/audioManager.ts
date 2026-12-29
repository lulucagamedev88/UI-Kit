export type UISoundId = 'select' | 'enter' | 'exit';

const SOUND_PATHS: Record<UISoundId, string> = {
  select: '/Audio/UI_Select.wav',
  enter: '/Audio/UI_Enter.wav',
  exit: '/Audio/UI_Exit.wav',
};

class MolimoAudioManager {
  private cache: Partial<Record<UISoundId, HTMLAudioElement>> = {};
  private masterVolume = 0.85;
  private uiVolume = 0.9;

  public setVolumes(master: number, ui: number) {
    this.masterVolume = Math.max(0, Math.min(1, master));
    this.uiVolume = Math.max(0, Math.min(1, ui));
  }

  public play(id: UISoundId) {
    if (typeof window === 'undefined') return;
    const effective = this.masterVolume * this.uiVolume;
    if (effective <= 0.001) return;

    try {
      let base = this.cache[id];
      if (!base) {
        base = new Audio(SOUND_PATHS[id]);
        base.preload = 'auto';
        this.cache[id] = base;
      }
      const clone = base.cloneNode(true) as HTMLAudioElement;
      clone.volume = effective;
      const playPromise = clone.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Ignore browser autoplay restrictions before first gesture
        });
      }
    } catch {
      // Silent fallback if audio playback is unavailable
    }
  }

  public playSelect() {
    this.play('select');
  }

  public playEnter() {
    this.play('enter');
  }

  public playExit() {
    this.play('exit');
  }
}

export const audioManager = new MolimoAudioManager();
