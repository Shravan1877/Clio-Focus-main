// CLAUDE.md 21.5: two short sounds, loaded once, replayed by seeking to 0. They mix with other audio
// (never pause or duck the user's music) and never play in the background. No-ops when `sounds` is off.
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { useSettings } from '../store/settings';

let popPlayer: AudioPlayer | null = null;
let chingPlayer: AudioPlayer | null = null;

function load(src: number) {
  try { return createAudioPlayer(src); } catch { return null; } // a missing or broken file: skip silently
}

export async function initSound() {
  try {
    await setAudioModeAsync({ interruptionMode: 'mixWithOthers', shouldPlayInBackground: false, playsInSilentMode: false });
  } catch { /* keep the system default */ }
  popPlayer = load(require('../../assets/sounds/pop.wav'));
  chingPlayer = load(require('../../assets/sounds/ching.wav'));
}

function play(p: AudioPlayer | null) {
  if (!p || !useSettings.getState().settings.sounds) return;
  try {
    p.seekTo(0).catch(() => {});
    p.play();
  } catch { /* ignore */ }
}

export const pop = () => play(popPlayer);
export const ching = () => play(chingPlayer);
