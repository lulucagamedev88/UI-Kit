export type UiSoundId = 'select' | 'enter' | 'exit';

export function configureUiAudio(_master: number, _ui: number, _isMuted: boolean) {
  // Audio playback disabled; volume preferences are still stored in settings.
}

export function playUiSound(_id: UiSoundId, _gain = 1) {
  // Audio playback disabled.
}

export function startCutsceneDrone(_volumePct: number) {
  // Audio playback disabled.
}

export function stopCutsceneDrone() {
  // Audio playback disabled.
}

export function updateCutsceneDroneVolume(_volumePct: number) {
  // Audio playback disabled.
}
