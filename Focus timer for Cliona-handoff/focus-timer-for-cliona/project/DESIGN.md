# {app} — Design Spec

Sister app to Cliona. A free study/focus timer in Clio's voice.
Source mockup: `Focus Timer Mobile UI.dc.html`.
Parent system: Cliona `DESIGN.md`. Anything not covered here follows Cliona. Where the two disagree, this file wins for {app}.

Platform: iOS-first mobile, artboard **390 × 844 pt**.
App name is not decided. Use `{app}` wherever a name would appear.

---

## 1. Product & personality

- Free. No ads, no account, no paywall, no server. Everything stays on the phone.
- The user focuses; Clio stacks books while they do. One book = 5 focused minutes (a 25-minute round = 5 books).
- If the user leaves the app mid-focus, the stack falls over and Clio says something dry about it.
- Finished stacks go on **the shelf** (stats).
- Clio is a **coworker sitting next to you**, never a pet. It builds the stack; the user never feeds or looks after it.
- Clio is an "it". Never romantic, never needy.

### Voice & copy rules
- All lowercase, including buttons. Exceptions: the legal line, and copy the product owner has signed off in a different case (O1's headline: "Ohh so you wanna focus fr...").
- Dry, warm, short. One idea per line.
- Clio speaks in first person ("i"); the user is "you".
- Digits for numbers: "11 minutes", "2nd time today", "1h 40m", "9 pm".
- Time formats: timer `mm:ss` ("18:42"); durations "1h 40m", "52 min"; clock "11:42", "9 pm".
- No exclamation-mark spam. No pet names, no hearts.
- Clio never swears in default copy. "spicy" language is a user setting (P1) and is off by default.

### Sample lines
| Moment | Line |
|---|---|
| Rest starts | "rest. you earned it, apparently." |
| Round done | "25 minutes. clean." / "no wandering off. i'm almost impressed." |
| User left | "that's not a study session, that's a commercial break." |
| Goal pace | "26 hours in 48 days. even you can do that." |
| Goal won | "60 hours. i stacked every one of them." |
| Weak spot | "your 2 pm self needs a word." |
| Notification (left) | "you left. the books noticed." |

---

## 2. Mascot

Three source PNGs with transparent backgrounds:

| File | Mood | Used on |
|---|---|---|
| `assets/clio_neutral.png` | calm, closed eyes | O1, O3, T1, T2 (placeholder: focused), T6/T7 bg, S1 peek, G1 reply header, notification icon |
| `assets/clio_flustered.png` | blushing, sweat drops | O4, T5 (placeholder: unimpressed) |
| `assets/clio_excited.png` | happy eyes, burst lines | T3, T4, G2, W1 |

### Hard rules
- Source images only. Never redraw, recolour, tint, outline, stretch or crop.
- **Clio has no mouth.** Never add one, not even in placeholder art.
- Always `height: auto`.
- The only crop is the stats peek (84 × 40 window).
- Missing moods use the closest PNG and are labelled `art placeholder: <mood>` in mockups. Needed: **focused**, **unimpressed**, raised-eyebrow (peek).

### Size scale
| Context | Width |
|---|---|
| Reply header | 24 |
| Notification icon (inside 38 tile) | 28 |
| Stats peek | 84 (window 84 × 40, image top −6) |
| O3 set the win | 120 |
| T2 focusing (on stack) | 120 |
| T3 rest (leaning) | 120, rotated −8° from bottom-left |
| T1 ready / T4 round done | 130 |
| T5 you left | 140 |
| W1 wrapped | 140 |
| O4 notifications | 200 |
| O1 hello | 220 |
| G2 goal won | 236 |

### Floating treatment (brand teal screens only)
- `filter: drop-shadow(0 14px 28px rgba(0,50,60,.30))`
- Ground oval: 14px below the image, width ≈ 0.6 × Clio, 16px tall, `border-radius: 50%`, `rgba(0,50,60,.30)`, `filter: blur(5px)`
- Glow: circle ≈ 2 × Clio's width (440 for 220+, 280 for 120), centred 46% down Clio, `radial-gradient(closest-side, #029DA9 0%, rgba(2,157,169,.6) 45%, transparent 100%)`

On paper and night screens Clio has **no** shadow, glow or oval.

---

## 3. Themes

{app} has three surface families:

| Family | Screens | Light/dark? |
|---|---|---|
| **Brand teal** | Onboarding O1–O4, G2 goal won | **Fixed.** Identical in light and dark mode. Never themed. |
| **Paper** (light) | Timer, sheets, stats, goals, settings, W1 | Light mode |
| **Night** (dark) | Same screens as paper | Dark mode |

- Theme setting: `system` (default) | `light` | `dark` (P1 → screen → theme).
- **Onboarding has no light or dark mode.** It always renders on brand teal with paper cards, whatever the system setting. The status bar stays ink.
- G2 (goal won) is a celebration moment and uses the brand teal family, so it is also fixed.
- When "keep screen awake while focusing" is on, night sessions use the dark theme by default (T2-dark).
- W1 share images always render in light (paper), regardless of theme, so shared images look the same.
- Orange 500/700 are identical in every theme.

---

## 4. Colour tokens

### 4.1 Light — paper
| Token | Hex | Use |
|---|---|---|
| `paper` | `#F5F1E8` | App background, sheet background |
| `surface` | `#FFFFFF` | Info cards, chips, icon buttons, inputs |
| `line` | `#E5DFD0` | 2px borders, dividers, progress track, shelf line, card edges |
| `line-strong` | `#D6CEBC` | Grab handle, dashed "new subject" chip |
| `ink` | `#2B2622` | All primary text and glyphs |
| `ink-soft` | `#5C554B` | Secondary body, values in settings rows, unselected segments |
| `ink-muted` | `#766E62` | Meta, labels, phase label, notes |
| `icon-muted` | `#9A9284` | Chevrons, input icons. Never meaningful text. |
| `link-underline` | `#C9C1B0` | Quiet link underline |
| `scrim` | `rgba(43,38,34,.45)` | Dim behind bottom sheets |

### 4.2 Dark — night
| Token | Hex | Replaces |
|---|---|---|
| `night` | `#121722` | `paper` |
| `night-surface` | `#1A2030` | `surface` |
| `night-line` | `#2A3244` | `line` (borders, edges, track, shelf) |
| `night-line-strong` | `#2E3648` | `line-strong`, link underline |
| `ink-dark` | `#EDE9E0` | `ink` |
| `ink-soft-dark` | `#BFC3CC` | `ink-soft` |
| `muted-dark` | `#9AA0AD` | `ink-muted` |
| `icon-dark` | `#6F7686` | `icon-muted` |
| `scrim-dark` | `rgba(0,0,0,.55)` | `scrim` |

Dark teal (books, subject chips, selected segments):
| Token | Hex | Replaces |
|---|---|---|
| `teal-dark-face` | `#1D3333` | `teal-100` |
| `teal-dark-border` | `#2C5050` | `teal-200` |
| `teal-dark-edge` | `#3A6666` | `teal-300` |

Dark orange tint (win goal card, notification tile):
| Token | Hex | Replaces |
|---|---|---|
| `orange-100-dark` | `#2E2318` | `orange-100` |
| `orange-200-dark` | `#4A3420` | `orange-200` |
| `orange-300-dark` | `#6A4A28` | `orange-300` |

Unchanged in dark: `orange-500`, `orange-700`, `teal-500`, `teal-700`. Labels on those faces stay `ink` (`#2B2622`).

### 4.3 Orange — Clio, primary action, win goal
| Token | Hex | Use |
|---|---|---|
| `orange-500` | `#F5821F` | Primary button, check badges, selected icon tiles, "talk to clio" tile, win-goal progress fill |
| `orange-700` | `#C9650F` | 4px edge on buttons, 3px edge on tiles/badges, inset on win-goal fill |
| `orange-300` | `#EFAE73` | 5px edge on orange-tint cards |
| `orange-200` | `#F6C79C` | 2px border on orange-tint surfaces |
| `orange-100` | `#FDE6CF` | Selected goal card, win goal card, notification icon tile |

### 4.4 Teal — the user's time
| Token | Hex | Use |
|---|---|---|
| `teal-500` | `#39AAAA` | Progress fill, today dot, icon tiles, selected subject chip, toggle track, heatmap max |
| `teal-700` | `#2B8888` | 3px inset/edge on teal-500 elements |
| `teal-300` | `#8DBFB5` | Book edge, chip edge, heatmap step 3 |
| `teal-200` | `#A8D2CA` | Book border, chip border, rest panel border, heatmap step 2 |
| `teal-100` | `#DCEDE9` | Book face, subject chip, rest panel, selected segment, heatmap step 1 |
| `teal-ink` | `#2B5E5E` | Small labels on teal-100, if needed |

### 4.5 Brand teal — onboarding & goal won (fixed)
| Token | Value | Use |
|---|---|---|
| `brand-teal-bg` | `#02919C` | Background. Flat fill. |
| `brand-teal-glow` | `#029DA9` | Only as the radial glow behind Clio |
| `shadow-tone` | `rgba(0,50,60,α)` | Every shadow on teal. Never black or grey. |
| `deco-fill` | `rgba(255,255,255,.13)` | Bubble fill |
| `deco-ring` | `rgba(255,255,255,.22)` | Bubble 2px ring |
| `deco-line` | `rgba(255,255,255,.32)` | Motion-line stroke |
| `teal-track` | `rgba(0,50,60,.28)` | Onboarding progress track |

### 4.6 Colour rules
- Text is always `ink` / `ink-dark`. **Never orange or teal text.**
- Labels on orange and teal faces are `ink`, never white.
- **White text** only for ≥24px, weight 900 on brand teal: "you did it." (G2), lock-screen clock (N1). Text-shadow `0 2px 0 rgba(0,50,60,.25)`.
- Orange = Clio and the main action (and Clio's challenge: the win goal). Teal = the user's time and choices. Don't swap.
- Books are always teal: the focus time belongs to the user.

---

## 5. Typography

Family: **Nunito**, weights 500/600/700/800/900. Fallback `system-ui, sans-serif`.

| Style | Weight / size / lh | Use |
|---|---|---|
| **Timer digits** | 900 / 84 / 1, `tabular-nums` | "25:00". No seconds ring, no dial. |
| Wrapped hero | 900 / 64 / 1.05 | "4h 10m" (W1) |
| Display | 900 / 36 / 1.1 | "you did it." (G2, white) |
| H1 | 900 / 30 / 1.1 | "25 minutes. clean.", "11 minutes." |
| H1-card | 900 / 26 / 1.15 | Onboarding card headlines |
| Stat value | 900 / 24 / 1.15 | Info card values |
| Card title | 900 / 21 / 1.1 | Win goal title |
| Sheet title | 900 / 20 | "what are you on?" |
| Button | 900 / 19 / 1, ls .02em | All primary labels |
| Choice title (short card) | 900 / 18 / 1.15 | O2 goal cards |
| Header title | 900 / 18 | "stats", "goals", "settings" |
| Clio line | 600 / 18 / 1.45 | T5 line |
| Clio reply | 500 / 16.5 / 1.6 | G1 reply |
| Speech chip | 700 / 16 | Chips with Clio's lines |
| Onboarding sub | 700 / 19 / 1.4 `ink-soft` | O1 subline |
| Body | 600 / 15–16 / 1.45 | Supporting copy |
| Row label | 800 / 15–16 | Settings rows, menu rows, subject chips |
| Label | 800 / 13–14 | Chips, phase label, card labels |
| Micro | 800 / 11 | Heatmap axes, day labels |
| Note | 600 / 12 | "works once per session", data line, Cliona cross-link |

`text-wrap: pretty` on paragraphs, `balance` on multi-line headlines.

---

## 6. Shape, borders & elevation

### Radius
| Value | Use |
|---|---|
| 44 | Device frame (mockup only) |
| 26 | 52 round pause button (circle) |
| 22 | Lock-screen notification card (system) |
| 18 | Buttons, cards, inputs, sheet top corners, rest panel |
| 16 | Speech chip, toggle track |
| 14 | Icon buttons, icon tiles, segmented control |
| 12 | Chips, subject chips |
| 10 | Segment inside a segmented control, notification icon tile |
| 6 | Books, progress bars |
| 3 | Mini books, heatmap cells |

### Borders & edges
- All borders **2px**. Surfaces never go borderless.
- Pressable edge (darker `border-bottom`):
  - **5px**: tinted choice cards (300 tone)
  - **4px**: buttons, white info cards, pause button (`line`)
  - **3px**: books, icon tiles, check badges, subject chips, selected segments, toggle track
- Buttons get an inner highlight: `inset 0 2px 0 rgba(255,255,255,.28)`.
- **Pressed:** remove the bottom edge and shift down by the edge height.

### Elevation
- **Paper and night screens: no drop shadows.** Hierarchy from borders, edges and tint.
- **Brand teal screens float:**

| Token | Value |
|---|---|
| `elev-float` | mascot drop-shadow + ground oval |
| `elev-card` | `0 8px 24px rgba(0,50,60,.22)` |
| `elev-button` | `inset 0 2px 0 rgba(255,255,255,.28), 0 10px 20px rgba(0,50,60,.28)` |

---

## 7. Components

### 7.1 Primary button
h60, r18, full width (24 side padding), `orange-500`, 4px `orange-700` edge, inset highlight, label 900/19 `ink`. On teal add `elev-button`. **Max one per screen. Running screens (T2, T3) have none.**

### 7.2 Quiet link
800/15 `ink`, underline 2px `link-underline`, offset 4px. Dark: `ink-dark`, underline `night-line-strong`.

### 7.3 Icon button (40)
40 × 40, r14, 2px `line`, `surface`, 20px glyph `ink` at 2.4. On teal: `paper` + `elev-card`. Dark: `night-surface`, `night-line`.

### 7.4 Pause button (52)
52 circle, `surface`, 2px `line`, 4px `line` edge, pause glyph 22px at 2.8. Dark: `night-surface`, `night-line`.

### 7.5 Timer top bar
h56, side padding 20, 3-column grid `1fr auto 1fr`:
- left: menu icon button (7.3)
- centre: **subject chip** — h34, `teal-100`, 2px `teal-200`, r12, 800/14 + 16px chevron-down
- right: **today chip** — h34, `surface`, 2px `line`, r12, 8px `teal-500` dot + "1h 40m today" 800/13

### 7.6 Book (the stack)
- Rounded rectangle, r6, h26, `teal-100` face, 2px `teal-200`, 3px `teal-300` bottom edge. Plain spine, no text.
- Widths 142–176, each with a small horizontal offset (−8 to +8px) so the pile looks hand-stacked.
- Stacks sit on a **shelf line**: 2px `line`, ~260 wide.
- Clio sits on top of the stack (overlapping by 3–4px) or leans against its side.
- Fallen (T5): 3 books lying across the shelf at −19°, −5°, +11°.
- Mini book (shelf row): h10, r3, widths 34–44, same colours.
- Dark: `teal-dark-face/border/edge`, shelf `night-line`.

### 7.7 Timer block
Digits (5) → phase label 800/13 `ink-muted` ("focus · round 1 of 4", "rest · then round 2") → progress bar 250 wide, gap 8, bar margin-top 10.

### 7.8 Progress bar
- h12, r6.
- Paper: track `line`, fill `teal-500` + `inset 0 -3px 0 teal-700`.
- Win goal (timer-specific): fill `orange-500` + inset `orange-700`.
- Teal (onboarding): track `teal-track`, fill `paper` + inset `line`. No step-count text.
- Dark: track `night-line`, fill unchanged.

### 7.9 Cards
| Card | Spec |
|---|---|
| Info | `surface`, 2px `line`, 4px `line` edge, r18, pad 14/16. Label 800/13 `ink-muted`, value 900/24. |
| Choice (short) | h120, r18, pad 14/16, icon tile top, title bottom. Selected: `orange-100` face, 2px `orange-200`, 5px `orange-300`, orange tile, check badge. Unselected: `paper`, 2px `line`, 5px `line`, teal tile. On teal: `elev-card`. |
| Win goal | `orange-100`, 2px `orange-200`, 5px `orange-300`, r18, pad 18/16 |
| Speech (teal) | `paper`, 2px `line`, r18, pad 18/22, `elev-card`. Optional tail: 16px rotated square at top centre pointing at Clio. |
| Rest panel | `teal-100`, 2px `teal-200`, r18, behind the stack during rest only |

### 7.10 Chips
- Info chip: `surface`, 2px `line`, r12, h34, 16px icon + 800/14.
- Speech chip: `paper`, 2px `line`, r16, pad 9/16, 700/16. `elev-card` on teal only.
- Subject chip (sheet): h44, r12, pad 0/14, 800/15. Default `teal-100`/`teal-200`/3px `teal-300`. Selected `teal-500`/2px `teal-700`/3px `teal-700` + check. New: 2px dashed `line-strong`, transparent, `ink-soft`.

### 7.11 Check badge
26 circle, `orange-500`, 3px `orange-700` edge, check 14px at 3.4 stroke `ink`. Top-right, 12 inset.

### 7.12 Icon tile
44 × 44, r14, 500 face + 3px 700 edge, 22px glyph `ink` at 2.4. Teal by default; orange only for Clio-related rows ("talk to clio") and selected goal cards.

### 7.13 Segmented control
Container: 2px `line`, r14, pad 4 (3 for compact), gap 4. Segment h40 (h36 stats, h30 compact). Selected: `teal-100`, 2px `teal-200`, 3px `teal-300`, r10, 800 `ink`. Unselected: no fill, 800 `ink-soft`.

### 7.14 Inputs
- Field: `surface`, 2px `line`, r18, h60, pad 0/20, value 800/20 `ink`, leading icon 20px `icon-muted`, trailing label 800/13 `ink-muted`.
- Stepper: same shell, pad 0/8, 40 icon buttons (− / +) either side, value 800/20 + unit 600/15 `ink-soft`.

### 7.15 Toggle
52 × 32, r16. On: `teal-500` track, 3px `teal-700` edge, 24 `paper` knob right. Off: `line` track, 3px `line-strong` edge, knob left.

### 7.16 Bottom sheet
`paper`, r18 top corners, 2px `line` top border, pad 10/24/44. Grab handle 40 × 5, r3, `line-strong`. Behind: screen dimmed with `scrim`. No shadow.
Menu rows: h68, 44 tile + label 800/16 + 20px chevron `icon-muted`, 2px `line` dividers.

### 7.17 Back header (stats, goals, settings)
h64, 2px bottom `line`, side padding 20, back chevron 22 + title 900/18. No avatar, no quota chip.

### 7.18 Settings rows
Grouped info cards, group label 800/13 `ink-muted`, row h42 (h50 for rows with controls), label 800/15, value 700/15 `ink-soft`, chevron 18 `icon-muted`, 2px `line` dividers.

### 7.19 Heatmap
7 × 24 (mon–sun × 0–23). Cells 10 × 10, r3, 2px gaps. Steps: `line` → `teal-100` → `teal-200` → `teal-300` → `teal-500`. Day labels 800/11 `ink-muted` (24 wide); hour labels every 6h ("12a 6a 12p 6p").

### 7.20 Stats peek
`clio_neutral` 84 inside an 84 × 40 clip window (image top −6), sitting behind the top edge of a single-line `surface` card (2px `line`, r18). A 40px paper fade sits above it.

### 7.21 Onboarding decoration
- Bubbles: 4–6 circles, 10–30px, `deco-fill` + 2px `deco-ring`
- Motion lines: one pair of double arcs (28 × 40 box), 3.5 stroke `deco-line`, round caps, mirrored on either side of Clio
- Kept to corners and Clio's sides. **Never behind or touching text, cards or buttons.** Lowest z-layer, non-interactive.
- Bubbles are **animated in the app** (see 10.2). Mockups show them static.

### 7.22 Icons
Rounded line icons, round caps and joins, `fill: none`. Stroke 2.4 at 20–22px, 2.6–3.4 at 14–16px, 2.8 for the pause glyph. Set: menu, back, chevron down/right, pause, check, plus, minus, clock, calendar, cap (exams), book (studies), chart (biz), briefcase (work), bars (stats), target (goals), sliders (settings), chat bubble (talk to clio).

---

## 8. Layout & spacing

- Artboard 390 × 844. Status bar 54. Home indicator 134 × 5, r3, bottom 9 (`ink`; `ink-dark` on night).
- Side padding: 20 (timer, stats, headers), 24 (onboarding, primary button, sheets).
- Bottom padding under the primary CTA: 44. With a link + note underneath: 30.
- Vertical rhythm: 6 / 8 / 10 / 12 / 14 / 16 / 18 / 22 / 28.
- Timer screens: top bar → stack area (~300; 262–268 on T4/T5) → timer block → bottom action pinned.
- Onboarding: top bar (back + progress) → content vertically centred → CTA pinned bottom.
- Sibling groups use flex/grid `gap`.

---

## 9. Screens

### Onboarding (brand teal, fixed theme)
- **O1 · hello** — `clio_neutral` 220 floating + glow + decoration. Speech card with tail: "Ohh so you wanna focus fr..." / "fine. i'll watch. quietly. mostly." Primary "ok".
- **O2 · pick your goals** — back + progress 1/3. Speech chip "what are we doing this for? pick 1 or 2." 2 × 2 short choice cards: ace exams, better at studies, build a biz, work. Pick 1–2. Primary "next".
- **O3 · set the win** — back + progress 2/3. `clio_neutral` 120. Question card "what counts as winning?" / "pick one. you can change it later." Segmented "hours | exam date", date field "12 dec", stepper "60 hours before then". Primary "next".
- **O4 · notifications** — back + progress 3/3. `clio_flustered` 200. "i need to ping you when time's up." / "phone's locked, i can't exactly tap your shoulder." Primary "allow", quiet "not now".

### Timer (paper / night)
- **T1 · ready** — empty shelf, `clio_neutral` 130 on it. "25:00", round 1 of 4, empty bar. Primary "start".
- **T2 · focusing** — 3 books + Clio 120 on top. "11:18", bar 55%. Pause button + "give up". No primary.
- **T2-dark** — T2 in night tokens.
- **T3 · rest** — teal-100 panel behind 5 books, `clio_excited` 120 leaning. Chip "rest. you earned it, apparently." "04:12", "rest · then round 2", bar 20%. Quiet "skip rest".
- **T4 · round done** — 5 books + `clio_excited` 130 on top. "25 minutes. clean." Info cards today / win goal. Primary "next round", quiet "done for now", note "clio talks back in another app →" (only Cliona mention).
- **T5 · you left** — fallen books, `clio_flustered` 140. "11 minutes." + line, chip "left at 11:42 · 2nd time today". Primary "go again", quiet "it was a call, i swear" + "works once per session".
- **T6 · subject sheet** — subject chips, "+ new subject", primary "use biochem".
- **T7 · menu sheet** — stats, goals, settings (teal tiles), talk to clio (orange tile).

### Stats, goals, settings (paper / night)
- **S1 · stats** — week | month | all; heatmap (7–10 pm hot, 2 pm weak); longest stretch / this week; by subject bars; the shelf (bleeds off right edge, "142 stacks so far"); peek "your 2 pm self needs a word."
- **G1 · goals** — win goal card (orange fill progress), Clio reply, secondary goal card. Primary "change goals".
- **G2 · goal won** (brand teal, fixed) — `clio_excited` 236, "you did it.", chip, stats card. Primary "set the next one".
- **P1 · settings** — timer / clio / screen / your data / about groups. Scrolls.

### Outside the app
- **N1 · lock screen** — local notifications only, neutral system card, icon tile = `orange-100` with `clio_neutral` 28 (placeholder for app icon).
- **W1 · daily wrapped** — 1080 × 1920 share image, always paper.

---

## 10. Motion

Motion ships as `.lottie` files plus code-driven transitions. Mockups are static. All motion respects reduced motion (10.4).

### 10.1 Easing & duration
| Token | Value | Use |
|---|---|---|
| `ease-out` | `cubic-bezier(.2,.8,.2,1)` | Entrances, fades |
| `ease-in` | `cubic-bezier(.5,0,.9,.4)` | Falling books |
| `spring-pop` | overshoot to 1.05 then settle | Clio pops, check badge |
| `fast` | 160ms | Presses, badge pop |
| `base` | 240ms | Text/card fades |
| `slow` | 420–700ms | Wipes, panel fades, bar fills |

### 10.2 Onboarding background bubbles (animated, all brand teal screens)
- Each bubble drifts **up** slowly and continuously: 12–20px over 6–10s, ease-in-out, looping yoyo.
- Add a gentle horizontal sway of ±4px on a different period (7–11s) so bubbles don't move in sync.
- Each bubble gets a random start offset (0–100% of its loop) so they're never in phase.
- Opacity breathes subtly between 100% and 70% of its token value.
- Bubbles never cross text, cards or buttons: keep their drift range inside the decoration zones (corners, sides of Clio).
- Motion lines next to Clio pulse opacity (100% → 60%) on a 2.4s loop; they don't move.
- G2 only: on entry, bubbles drift up further (40–60px) and fade out over 1.2s, then the ambient loop resumes.
- Reduced motion: bubbles and lines are static.

### 10.3 Screen motion
| Screen | Motion |
|---|---|
| O1 | Clio drifts up 8px on a slow 3s loop; card fades up 240ms after Clio lands. |
| O2 | Card press: edge collapses, moves down 4px. Check badge pops in, 160ms scale 0.6 → 1. |
| T1 | Clio breathes (scale 1 → 1.02, 3s loop); blinks every 4–7s at random. |
| T2 | Every 5 min a new book slides in from the left and settles with a small squash; Clio hops onto the new top book. Digits change without animation. |
| T3 | On phase change the teal panel fades in over 600ms; Clio slides off the top and leans on the side. |
| T4 | Burst lines around Clio for 400ms; goal bar fills old → new over 700ms. |
| T5 | On return, books topple with a 40ms stagger, ease-in, 500ms total; Clio pops 0.9 → 1.05 → 1 after the last book lands; line fades up 240ms later. |
| G2 | Cliona's teal-to-paper wipe in reverse: a teal circle grows from the T4 goal card. Bubbles drift up and fade. |
| Sheets | Slide up 280ms ease-out; scrim fades in 200ms. |

### 10.4 Reduced motion
Every animation becomes an instant swap or a 150ms crossfade. Loops (breathing, drifting, bubbles) stop.

---

## 11. Accessibility
- Body text ≥ 4.5:1. `ink` on paper ≈ 14:1; `ink-muted` on paper ≈ 4.6:1; `ink` on `orange-500` ≈ 6.4:1.
- White only for ≥24px 900 headings on brand teal.
- Hit targets ≥ 44pt (pad 40px icon buttons in build).
- Timer digits are announced as "11 minutes 18 seconds left", not every second.
- Mascot `alt`: mood ("clio, flustered"). Decorative uses get empty `alt`.

---

## 12. Don'ts
- Don't add a mouth to Clio, or redraw it.
- Don't make Clio a pet. No feeding, no care meters, no guilt.
- Don't use orange or teal text.
- Don't theme onboarding: no light/dark variants of brand teal screens.
- Don't add drop shadows on paper or night screens.
- Don't use more than one primary button per screen; none on running screens.
- Don't use a circular progress dial or seconds ring.
- Don't put text on book spines.
- Don't let decoration overlap text, cards or buttons, even while animating.
- Don't mention Cliona outside T4's cross-link and "talk to clio".
- No ads, no account prompts, no paywalls.
