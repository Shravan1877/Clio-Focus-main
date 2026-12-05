// The cosmetics kit inside Cliocus (PHASES 8, CLAUDE 21.3). Fully offline: no storage URL, no Supabase, no sign-in.
// The kit's catalog is swapped for docs/cosmetics/catalog.cliocus.json in metro.config.js, and the art for those 24
// items comes from assets/cosmetics/art (scripts/build-cosmetics-art.mjs → cosmeticArt.generated.ts).
//
// Reveals never interrupt a focus round (PHASES 8.5): the kit plays a reveal the moment it grants an item, so achievements
// are held here while the timer is in focus (running or paused) and reported once it isn't (T4, T5, rest or idle).
// On every app start every achievement on record is reported again; the kit ignores repeats, so one earned just before
// the app was killed, or brought back by an import, still gets its prize.
import { addArt, initCosmetics, reportAchievement } from 'clio-cosmetics';
import { clio } from '../clio/registry';
import { loopStillFrame } from '../clio/segments';
import { ACHIEVEMENT_KEYS, achievementText, type AchievementKey } from '../core/achievements';
import { LOTTIE_ART, SVG_ART } from '../cosmetics/cosmeticArt.generated';
import { listAchievementKeys } from '../db/progress';
import { useSettings } from '../store/settings';
import { useTimer } from '../store/timer';
import { setAchievementSink } from './achievements';

let started = false;
const held = new Set<AchievementKey>();
let chain: Promise<void> = Promise.resolve();

const focusing = () => useTimer.getState().t.phase === 'focus';

function flush() {
  if (focusing() || held.size === 0) return;
  const keys = [...held];
  held.clear();
  chain = chain.then(async () => {
    for (const key of keys) {
      try {
        await reportAchievement(key, achievementText(key, useSettings.getState().settings.language));
      } catch (e) {
        // tried again on the next app start
        if (__DEV__) console.warn(`[cosmetics] ${key}: ${(e as Error).message}`);
      }
    }
  });
}

// First thing at app start, so the kit is ready before anything reports to it.
export function initCosmeticsKit() {
  if (started) return;
  started = true;
  // Clio in the wardrobe and the reveal is ours: the neutral mood, held on the first frame of its loop (Sravan,
  // 6 Dec 2026). It fills the kit's base box (350 × 328 at 175, 230 on the 700 canvas), the same size as our Lotties.
  const neutral = clio.neutral;
  addArt({ svg: SVG_ART, lottie: LOTTIE_ART, baseLottie: { json: neutral.anim, frame: loopStillFrame(neutral.segments) } });
  initCosmetics({ app: 'cliocus', storageBaseUrl: '' }).catch((e: Error) => {
    if (__DEV__) console.warn(`[cosmetics] init: ${e.message}`);
  });
}

// After the timer has hydrated (its phase is known).
export async function startRevealGate() {
  setAchievementSink((key) => { held.add(key); flush(); });
  const known = new Set<string>(ACHIEVEMENT_KEYS);
  for (const key of await listAchievementKeys()) if (known.has(key)) held.add(key as AchievementKey);
  flush();
  useTimer.subscribe((s, prev) => {
    if (prev.t.phase === 'focus' && s.t.phase !== 'focus') flush();
  });
}
