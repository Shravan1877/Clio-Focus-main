# Cliocus spec · part 07 · clio

## 7. Clio (`src/clio/`)

Moods (closed list, DESIGN §13.2): `neutral`, `focused`, `excited`, `flustered`, `unimpressed`, `peek`. Hard rules: never tint, crop (except the S1 peek window), stretch, outline or redraw Clio. Clio has no mouth. Clio's colours never change with theme.

**Files.** The six `assets/lottie/clio_<mood>.lottie` files are the masters. The app plays the same animation from `assets/lottie/json/clio_<mood>.json` (DESIGN §13.2's fallback JSON, extracted byte-for-byte; `segments.test.ts` checks they match), so code can read the markers. To update a mood: replace the `.lottie`, re-extract its `a/*.json` (or `animations/*.json`) to `json/clio_<mood>.json`, run `npx jest`. **No PNGs (Sravan, 5 Dec 2026):** every Clio, moving or still, comes from its own mood's Lottie. Never show one mood's art for another.

**`registry.ts`**: `clio[mood] = { anim, segments, ratio }` (`ratio = h / w` of the canvas, 15/16) and `REQUIRED[mood]`, the markers §13.3 asks for.

**`segments.ts`** (pure): `readSegments(anim)` maps the file's markers to §13.2 names. The delivered files use `intro` / `idle` for `in` / `loop`; both spellings are read. With no loop marker, `loop` = whatever follows `in`, or the whole file. `segmentMs(s, name)` gives a segment's length; code never hard-codes segment timings (only `HOP_AIR_FALLBACK_MS` when a file has no `hop_air`).

**`ClioStage.tsx`** (DESIGN §12.3) is the only way to show an animated Clio. **Every Lottie Clio hovers; never mount `ClioAnim` outside it.** Props `{ mood, width, tier: 'float' | 'ambient' | 'focus', surface: 'paper' | 'teal', intro?, pose?: 'stand' | 'lean', hopKey?, hold?, glow?, motionLines?, decorative? }`. The stage's box is the canvas (`width × width·ratio`); glow, shadow and lines overflow it. Stack (bottom → top): glow (teal) → shadow → motion lines (O1, O4) → Clio.
- Hover tiers `hover.float` (rise 10, 3.2 s, tilt ±1.5° over 6.4 s), `hover.ambient` (3, 4.0 s), `hover.focus` (2, 5.0 s). `lift = amp × (0.5 − 0.5 cos 2πφ)`; Clio `translateY −lift`, `rotate tilt × sin 2πφ₂`; shadow scale `1 − 0.02 lift`, opacity `1 − 0.035 lift`; glow scale `1 + 0.004 lift`; lines `translateY −0.6 lift`. All on `Animated` with the native driver. The phase is continuous across tier changes. On first appearance `amp` eases in over 800 ms, later changes 400 ms.
- `hold`: amp → 0 (400 ms; 0 ms for a hop) while the parent moves Clio, and automatically during one-shots (`in`, `out`, `hop_*`, `lean_in`, `lean_out`); back to the tier's rise after.
- Shadow: teal = ellipse 0.6 × width, 16 tall, `brand.oval` radial fade, top edge 14 below the canvas, plus `filter: shadow.clioDrop` on the canvas and, with `glow`, a radial glow (`tealGlow` 0% → `glowMid` 45% → transparent) of that diameter (O1 440 · O3 280 · O4 480 · G2 520). Paper / night = contact shadow, ellipse 0.45 × width, 6 tall, `contactShadow`, centred on the feet line.
- `motionLines` (O1 .40, O4 .36 of canvas height): two concentric arcs per side in a 28×40 box, stroke 3.5 `decoLine`, round caps, 40 outside each side, mirrored; opacity 1 → .6 → 1 over 2.4 s; fade in after Clio lands.
- Mood change: 120 ms crossfade, both players inside the same stage.
- App inactive: the clock and the Lottie pause and resume where they stopped. Reduce motion: no hover, no tilt, shadows at rest, Lottie holds the resting loop's first frame, one-shots are skipped. (Low Power Mode has no API without a new package; not done.)
- Feet: Clio's feet are at `FEET_Y` (91%) of the canvas height. Place a stage so its feet line sits on the surface (book top, shelf line, or on teal the ground above the oval): `feetInset(width)` = canvas bottom to feet.
- `hopKey` change: `hop_crouch` → `hop_air` → `hop_land`, with the canvas arc (up 14 and back) during `hop_air`. With no hop markers, only the arc plays (over `hop_air`'s length, or `HOP_AIR_FALLBACK_MS`). `pose="lean"`: `lean_in` → `lean_loop`; back to `stand`: `lean_out` → `loop`. Missing lean markers: the plain `loop` plays and only code moves the canvas.
- Accessibility label `clio, <mood>`; `decorative` repeats get none.

**`ClioAnim.tsx`** (internal): plays one mood with `lottie-react-native`. Starts with `in` when `intro` and the file has it, then the resting loop. A `loop` with a `loop_alt` is chained by hand (1–2 loops, then one `loop_alt`); other loops loop natively. Plays only after `onAnimationLoaded`; always 1× speed. If the file fails, the canvas stays empty (no PNG, no other mood).

**`ClioStill.tsx`**: the mood's Lottie held on the first frame of its resting loop, never moving. Only under 48 dp (G1 reply header, 24) and in exported images.

**Sizes** (canvas width, `clioSize`, DESIGN §3.4): G1 reply 24 (still) · S1 peek 84 · O3 120 · T2, T3 120 · T1, T4, T6, T7 130 · T5 170 · O1 220 · O4 240 · G2 260.

**Per screen** (file · segments · size · tier): O1 neutral · loop · 220 · float · glow 440 · lines .40. O3 neutral · 120 · float · glow 280. O4 flustered · in → loop · 240 · float · glow 480 · lines .36. T1 neutral · 130 · ambient. T2 focused · loop, hop per new book · 120 · focus. T2 paused neutral · ambient. T3 excited · lean · 120 · focus (no tilt). T4 excited · in → loop · 130 · ambient. T5 unimpressed · in → loop · 170 · ambient. S1 peek · in → loop · 84 · ambient. G2 excited · in → loop · 260 · float · glow 520. Sheets over the timer keep the timer's Clio at ambient.

`metro.config.js`: default Expo config plus `config.resolver.assetExts.push('lottie')`.

Timer screens show the mood Clio **without cosmetics** (`docs/spec/21-update-1-dec-2026.md` (21.2)). The kit's dressed-up Clio only appears in the wardrobe and the unlock reveal.
