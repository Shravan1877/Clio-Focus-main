# {app} — Design Spec · v2

| | |
|---|---|
| Status | v2 · 28 nov 2026 · replaces `DESIGN v1.md` |
| Mockup | `Focus Timer Mobile UI.dc.html` |
| Parent | Cliona `DESIGN.md` (`uploads/DESIGN.md`). Anything not covered here follows Cliona. Where they disagree, this file wins. |
| Platform | Android first (Google Play). The mockup's 390 × 844 frame is only a reference; build for Android phone sizes. Units marked pt mean dp on Android; px stays px. iOS comes later. |
| Name | Not decided. Use `{app}` wherever a name appears. |

**Must** = required. **Should** = default; deviate only with a reason.

## Contents
1. Product & session rules
2. Voice & copy
3. Clio
4. Themes
5. Colour
6. Typography
7. Layout, spacing & shape
8. Elevation & layering
9. Icons
10. Components
11. Screens & flows
12. Motion (code): hover, bubbles, books, UI
13. Lottie assets: names, markers, specs
14. Haptics & sound
15. Notifications
16. Accessibility
17. Performance
18. States not in the mockup
19. Don'ts
20. Open questions
21. Changelog

---

## 1. Product & session rules

- Free study/focus timer. No ads, no account, no paywall, no server. All data stays on the phone.
- Core loop: start a round → Clio stacks a book every 5 minutes → round ends → rest → next round. Leave the app mid-round and the stack falls.
- Finished stacks go to **the shelf** (stats).
- Clio is a **coworker at the next desk, not a pet**. It builds the stack and comments. No feeding, care meters, streak threats or guilt.
- Sister app to Cliona (where Clio talks back). Cliona is mentioned in two places only: T4's note and "talk to clio".

### 1.1 Session rules
| Rule | Value |
|---|---|
| Focus length | 25 min default · options 15 / 20 / 25 / 30 / 45 / 50 / 60 |
| Books | `ceil(focus ÷ 5)` per round. Book 1 lands on **start**, then one every 5 min (25 min → books at 0, 5, 10, 15, 20). |
| Rest | 5 min · long rest 15 min after every 4th round (all set in P1) |
| Rest start | Automatic when focus ends, whether the app is open or not |
| Next focus | Never automatic. Always a tap on "start". |
| Leaving | Switching to another app counts. **Locking the phone does not.** Moving between screens inside the app does not. |
| Grace | 8 sec default (5 / 8 / 15 / 30). Back within grace → nothing happens. |
| After grace | The round fails. The stack falls when the user comes back (T5). Minutes already focused still count toward today and goals; the round doesn't count as a stack. |
| "it was a call, i swear" | Once per session. Restores the stack and resumes the round at the time it stopped. |
| Pause | Allowed, no limit. Leaving while paused doesn't fail the round. |
| Session | Ends on "done for now", or 2 h after the last round. Round count and the "it was a call" pass reset. |
| Win goal | One per user: total hours, or hours before a date. Other picked goals are tracked without a target. |

---

## 2. Voice & copy

### 2.1 Rules
- All lowercase, buttons included. Write strings lowercase in source; never lowercase with code. Exceptions: legal text, and lines the product owner signed off in another case (O1: "Ohh so you wanna focus fr...").
- Dry, warm, short. One idea per line. Headlines ≤ 40 characters, Clio lines ≤ 70.
- Clio says "i"; the user is "you". Clio is an "it". Never romantic or needy. No pet names, hearts or emoji.
- Clio roasts the behaviour, never the person ("that's a commercial break", never "you're lazy").
- Digits for all numbers: "11 minutes", "2nd time today". Singular at 1: "1 minute".
- Formats: timer `mm:ss` (60 min shows "60:00"); durations "1h 40m", "52 min"; clock "11:42", "9 pm"; dates "12 dec".
- Exclamation marks: none by default, max one per screen.
- **spicy** (P1 → clio's language, off by default) allows mild swearing in Clio's in-app lines. Never slurs, never about identity, never in notifications or share images.

### 2.2 Line library
| Moment | Where | Line | Status |
|---|---|---|---|
| Welcome | O1 | "Ohh so you wanna focus fr..." / "fine. i'll watch. quietly. mostly." | final |
| Goals | O2 | "what are we doing this for? pick 1 or 2." | final |
| 3rd goal tapped | O2 | "1 or 2. i said 1 or 2." | draft |
| Win | O3 | "what counts as winning?" / "pick one. you can change it later." | final |
| Notifications | O4 | "i need to ping you when time's up." / "phone's locked, i can't exactly tap your shoulder." | final |
| Rest | T3, N1 | "rest. you earned it, apparently." | final |
| Long rest | T3 | "long rest. go touch grass. i'll guard the books." | draft |
| Round done | T4 | "{n} minutes. clean." / "no wandering off. i'm almost impressed." | final |
| Left | T5 | "{n} minutes." / "that's not a study session, that's a commercial break." | final |
| Gave up | T5 variant | "{n} minutes." / "you gave up. at least you were honest about it." | draft |
| Give up? | confirm sheet | "give up this round?" / "the stack falls. no take-backs." | draft |
| Goal pace | G1 | "{h} hours in {d} days. even you can do that." | final |
| Goal won | G2 | "you did it." / "{h} hours. i stacked every one of them." | final |
| Weak spot | S1 | "your {time} self needs a word." | final |
| Empty stats | S1 | "nothing here yet. that's where you come in." | draft |
| Wrapped | W1 | "you peaked at {time}. like a raccoon." | final |
| Left | N1 | "you left. the books noticed." | final |
| Rest over | N1 | "rest's over. the books won't stack themselves." | draft |

---

## 3. Clio

### 3.1 Identity
- An orange blob with darker spots and two lobes on top. Eyes are rounded strokes.
- **No mouth. Ever.** Not in new art, placeholders or Lottie.
- Mood comes only from eyes, blush, sweat drops, burst lines, motion arcs and body pose (squash, stretch, lean, tilt).

### 3.2 Palette
Sampled from the source PNGs. Lottie files must use exactly these.

| Token | Hex | Part |
|---|---|---|
| `clio-body` | `#FC800A` | Body |
| `clio-spot` | `#FB3E01` | Spots |
| `clio-line` | `#CA3F0B` | Eyes, motion arcs (excited PNG samples `#C54B1C`; normalise to `#CA3F0B`) |
| `clio-burst` | `#FBBB23` | Burst lines (excited) |
| `clio-blush` | `#FC5651` | Blush (flustered) |
| `clio-blush-hatch` | `#F34E4B` | Blush hatching |
| `clio-sweat` | `#FFFFFF` | Sweat drops |

Clio's colours never change with theme.

### 3.3 Moods
| Mood | Look | PNG | Lottie | Art |
|---|---|---|---|---|
| neutral | calm, eyes closed in soft arcs | `clio_neutral.png` | `clio_neutral.lottie` | ✓ |
| excited | happy ^ ^ eyes, yellow burst lines, side arcs | `clio_excited.png` | `clio_excited.lottie` | ✓ |
| flustered | squeezed wavy eyes, blush, sweat drops | `clio_flustered.png` | `clio_flustered.lottie` | ✓ |
| focused | eyes half open, looking down at the book | `clio_focused.png` | `clio_focused.lottie` | **needed** |
| unimpressed | eyes are flat straight lines, slight slump | `clio_unimpressed.png` | `clio_unimpressed.lottie` | **needed** |
| peek | one eye wide open, the other a flat line | `clio_peek.png` | `clio_peek.lottie` | **needed** |

Until new art lands: focused → neutral, unimpressed → flustered, peek → neutral. Mockups label these `art placeholder: <mood>`.

### 3.4 Framing & sizes
- Sizes are the width of Clio's **canvas** (PNG or Lottie), not the body.
- Standard framing, used by every Lottie file: canvas 16:15, body ≈ 65% of canvas width, centred, feet at ≈ 91% of canvas height. This matches `clio_neutral.png`.
- Placement: the feet line (91%) sits on the surface: book top, shelf line, or on teal the "ground" above the oval.
- The excited and flustered PNGs are framed tighter (body ≈ 72% / 80%). Lottie uses the standard framing so Clio keeps one body size across moods. Where the mockup relied on the tighter PNGs, sizes are bumped to keep the same body size (↑).

| Context | Canvas | Body | Source |
|---|---|---|---|
| G1 reply header | 24 | — | PNG |
| N1 icon tile (inside 38) | 28 | — | PNG |
| S1 peek (window 84 × 40, canvas top −6) | 84 | 55 | Lottie |
| O3 | 120 | 78 | Lottie |
| T2, T2-dark, T3 | 120 | 78 | Lottie |
| T1, T4, T6, T7 | 130 | 85 | Lottie |
| W1 | 140 | — | PNG |
| T5 | 170 ↑ (mockup 140) | 110 | Lottie |
| O1 | 220 | 143 | Lottie |
| O4 | 240 ↑ (mockup 200) | 156 | Lottie |
| G2 | 260 ↑ (mockup 236) | 169 | Lottie |

### 3.5 Rules
- Lottie everywhere, except under 48 pt, in system UI (notifications, app icon) and in exported images (W1). Those use the PNG and never move.
- Every Lottie Clio renders inside **ClioStage** (§12.3), which adds the hover and shadow. **Every Lottie Clio hovers.** Never mount one outside ClioStage.
- If a Lottie fails to load, ClioStage shows the same mood's PNG. It still hovers.
- Never redraw, recolour, tint, outline, stretch or crop Clio (only exception: the S1 peek window). Always keep the aspect ratio.
- Accessibility label = mood ("clio, focused"). Decorative repeats get none.

---

## 4. Themes

### 4.1 Families
| Family | Screens | Light / dark |
|---|---|---|
| **Brand teal** | O1–O4, goal editor, G2 | **Fixed.** Identical in light and dark. |
| **Paper** | T1–T7, S1, G1, P1, W1 | Light |
| **Night** | T1–T7, S1, G1, P1 | Dark |

- **Onboarding has no light or dark mode.** Brand teal with paper cards, whatever the system appearance. Brand teal screens always use the paper value of every token.
- G2 and the goal editor are brand teal, so they're fixed too.
- W1 share images always render paper, so every share looks the same.
- N1 is Android system UI and follows the system.

### 4.2 Resolving the theme
- P1 → screen → theme: `system` (default) · `light` · `dark`.
- `system` follows the Android system setting live. A mid-session change crossfades every colour over 300 ms. Clio, books, positions and the timer don't move.
- Keep screen awake doesn't change the theme. T2-dark is simply focus when the theme resolves to dark.
- Launch screen: flat `bg` of the resolved theme, no logo.

### 4.3 System chrome
| Family | Status bar & home indicator |
|---|---|
| Brand teal | dark content `#2B2622` |
| Paper | dark content `#2B2622` |
| Night | light content `#EDE9E0` |

---

## 5. Colour

### 5.1 Semantic tokens
| Token | Paper (light) | Night (dark) | Use |
|---|---|---|---|
| `bg` | `#F5F1E8` | `#121722` | App and sheet background |
| `surface` | `#FFFFFF` | `#1A2030` | Info cards, chips, icon buttons, inputs, settings groups |
| `line` | `#E5DFD0` | `#2A3244` | 2 pt borders, dividers, card edges, progress track, shelf line |
| `line-strong` | `#D6CEBC` | `#3A4458` | Grab handle, dashed chip, toggle-off edge |
| `ink` | `#2B2622` | `#EDE9E0` | Primary text and glyphs |
| `ink-soft` | `#5C554B` | `#BFC3CC` | Secondary text, settings values, unselected segments |
| `ink-muted` | `#766E62` | `#9AA0AD` | Labels, meta, phase label, notes |
| `icon-muted` | `#9A9284` | `#6F7686` | Chevrons, input icons. Never meaningful text. |
| `link-underline` | `#C9C1B0` | `#2E3648` | Quiet link underline |
| `scrim` | `rgba(43,38,34,.45)` | `rgba(0,0,0,.55)` | Behind sheets |
| `contact-shadow` | `rgba(43,38,34,.14)` | `rgba(0,0,0,.40)` | Clio's hover shadow (§12.3.4) |
| `book-face` | `#DCEDE9` | `#1D3333` | Books, subject chip, selected segment, rest panel |
| `book-border` | `#A8D2CA` | `#2C5050` | 2 pt border on the above |
| `book-edge` | `#8DBFB5` | `#3A6666` | 3 pt bottom edge on the above |
| `tint` | `#FDE6CF` | `#2E2318` | Win goal card, selected choice card, N1 icon tile |
| `tint-border` | `#F6C79C` | `#4A3420` | 2 pt border on tint |
| `tint-edge` | `#EFAE73` | `#6A4A28` | 5 pt edge on tint |

### 5.2 Accents (same in every theme)
| Token | Hex | Use |
|---|---|---|
| `orange-500` | `#F5821F` | Primary button, check badge, selected icon tile, talk-to-clio tile, win-goal fill |
| `orange-700` | `#C9650F` | Edges on orange, win-goal fill inset |
| `teal-500` | `#39AAAA` | Progress fill, today dot, icon tiles, selected subject chip, toggle on, heat step 4 |
| `teal-700` | `#2B8888` | Edges on teal-500, progress inset |
| `on-accent` | `#2B2622` | All text and glyphs on orange-500 / teal-500, in both themes |

### 5.3 Brand teal (fixed)
| Token | Value | Use |
|---|---|---|
| `brand-bg` | `#02919C` | Background, flat fill |
| `brand-glow` | `#029DA9` | Only as the radial glow behind Clio |
| `shadow-tone` | `rgba(0,50,60,α)` | Every shadow on teal. Never black or grey. |
| `deco-fill` | `rgba(255,255,255,.13)` | Bubble fill |
| `deco-ring` | `rgba(255,255,255,.22)` | Bubble 2 pt ring |
| `deco-line` | `rgba(255,255,255,.32)` | Motion lines |
| `brand-track` | `rgba(0,50,60,.28)` | Onboarding progress track |

### 5.4 Heatmap ramp
| Step | Paper | Night | Meaning |
|---|---|---|---|
| 0 | `#E5DFD0` | `#2A3244` | No focus |
| 1 | `#DCEDE9` | `#1D3333` | Bottom quarter of the user's non-zero hours |
| 2 | `#A8D2CA` | `#2C5050` | 2nd quarter |
| 3 | `#8DBFB5` | `#3A6666` | 3rd quarter |
| 4 | `#39AAAA` | `#39AAAA` | Top quarter |

Quarters are calculated from the user's own data, so every map uses the full ramp.

### 5.5 Rules
- Text is always the `ink` family. **Never orange or teal text.**
- On orange-500 and teal-500 use `on-accent`, never white.
- White text only at ≥ 24 pt weight 900 on brand teal ("you did it.", N1 clock), with `text-shadow: 0 2px 0 rgba(0,50,60,.25)`.
- Orange = Clio, the main action, the win goal. Teal = the user's time and choices. Books are always teal.

### 5.6 Contrast
| Pair | Ratio | Result |
|---|---|---|
| ink / bg · paper | 13.3 | pass |
| ink-soft / bg · paper | 6.5 | pass |
| ink-muted / bg · paper | 4.47 | **fails AA by 0.03** (see §20) |
| ink-muted / surface · paper | 5.0 | pass |
| on-accent / orange-500 | 5.8 | pass |
| on-accent / teal-500 | 5.4 | pass |
| white / brand-bg | 3.8 | large text only |
| ink / brand-bg (status bar) | 3.9 | glyphs only |
| ink / bg · night | 14.8 | pass |
| ink-soft / bg · night | 10.2 | pass |
| ink-muted / bg · night | 6.8 | pass |
| ink / book-face · night | 11.0 | pass |

---

## 6. Typography

**Nunito**, bundled (SIL OFL), weights 500 / 600 / 700 / 800 / 900. Fallback `system-ui`.

| Token | Weight / size / line height | Use |
|---|---|---|
| `type-timer` | 900 / 84 / 1.0, tabular | Timer digits. No dial, no seconds ring. |
| `type-hero` | 900 / 64 / 1.05, tabular | W1 total |
| `type-display` | 900 / 36 / 1.1 | "you did it." (white) |
| `type-h1` | 900 / 30 / 1.1 | "25 minutes. clean.", "11 minutes." |
| `type-h1-card` | 900 / 26 / 1.15 | Onboarding card headlines |
| `type-stat` | 900 / 24 / 1.15, tabular | Info card values |
| `type-card-title` | 900 / 21 / 1.1 | Win goal title |
| `type-sheet-title` | 900 / 20 / 1.2 | "what are you on?" |
| `type-button` | 900 / 19 / 1.0, tracking .02em | Primary buttons |
| `type-choice` | 900 / 18 / 1.15 | O2 card titles |
| `type-header` | 900 / 18 / 1.2 | Back header titles |
| `type-onb-sub` | 700 / 19 / 1.4, `ink-soft` | O1 subline |
| `type-clio-line` | 600 / 18 / 1.45 | T5 line |
| `type-clio-reply` | 500 / 16.5 / 1.6 | G1 reply |
| `type-speech` | 700 / 16 / 1.35 | Speech chips |
| `type-body` | 600 / 15–16 / 1.45 | Supporting copy |
| `type-row` | 800 / 15–16 / 1.25 | Settings rows, menu rows, subject chips |
| `type-label` | 800 / 13–14 / 1.2 | Chips, phase label, card labels |
| `type-note` | 600 / 12 / 1.4 | "works once per session", data note |
| `type-micro` | 800 / 11 / 1.0 | Heatmap and shelf axes |

- **Tabular digits** on the timer, stats values and durations. Check that the bundled Nunito build has `tnum`. If not, set each digit in a fixed cell the width of "0". Digits must never shift.
- Headlines balance across lines (no one-word last line). Body text wraps without orphans.
- **Dynamic Type:** text styles scale up to xxxLarge. `type-timer`, `type-hero` and `type-display` stay fixed. At accessibility sizes screens scroll, nothing truncates, and buttons grow taller, never narrower.

---

## 7. Layout, spacing & shape

### 7.1 Frame
- Reference 390 × 844. Status bar 54. Home indicator 134 × 5, r3, 9 from the bottom.
- Small phones (375 × 667): stack area 300 → 240; onboarding Clio sizes × 0.85; bubbles re-anchor (§12.4.6).
- Large phones (430 × 932): same paddings; stack area 300 → 340.

### 7.2 Padding
| Where | Sides | Bottom |
|---|---|---|
| Timer, stats, goals, settings, headers | 20 | — |
| Onboarding, primary button, sheets | 24 | 44 under a lone primary · 30 when a link + note sit under it |
| Lock-screen notifications (system) | 12 | — |

### 7.3 Spacing
4-pt base: 4 · 8 · 12 · 16 · 20 · 24 · 28. Half steps 6 · 10 · 14 · 18 · 22 only inside components. Sibling groups use flex/grid `gap`, never margins between siblings.

### 7.4 Screen skeletons
| Type | Top → bottom |
|---|---|
| Onboarding | status 54 → top bar 56 (back + progress; none on O1) → content centred vertically → CTA pinned |
| Timer | status 54 → top bar 56 → stack area 300 (8 above) → timer block (22 above) → bottom action pinned |
| Sub-page | status 54 → back header 64 → scrolling content (14 top) → optional pinned CTA |
| Sheet | grab handle → title → content → CTA · padding 10 / 24 / 44 |

### 7.5 Radius
| r | Use |
|---|---|
| 3 | Mini books, heatmap cells, home indicator |
| 6 | Books, progress bars |
| 10 | Segment inside a segmented control, N1 icon tile |
| 12 | Chips, subject chips |
| 14 | Icon buttons, icon tiles, segmented control |
| 16 | Speech chip, toggle |
| 18 | Buttons, cards, inputs, rest panel, sheet top corners |
| 22 | Notification card (system) |
| full | Round button, check badge, bubbles |
| 44 | Device frame (mockup only) |

### 7.6 Borders & edges
- Every border is **2 pt**. Surfaces never go borderless.
- Pressable things have a darker bottom edge:
  - **5 pt**: choice cards, win goal card (`tint-edge` or `line`)
  - **4 pt**: primary buttons (`orange-700`), info cards and round button (`line`)
  - **3 pt**: books, icon tiles, check badge, subject chips, selected segments, toggle track
- Primary buttons add an inner highlight: `inset 0 2px 0 rgba(255,255,255,.28)`.

---

## 8. Elevation & layering

### 8.1 Elevation
- **Paper and night: no UI drop shadows.** Hierarchy comes from borders, edges and tint. The only shadow is Clio's contact shadow (§12.3.4).
- **Brand teal floats:**

| Token | Value |
|---|---|
| `elev-card` | `0 8px 24px rgba(0,50,60,.22)` |
| `elev-button` | `inset 0 2px 0 rgba(255,255,255,.28), 0 10px 20px rgba(0,50,60,.28)` |
| `elev-focus` | `0 0 0 3px rgba(255,255,255,.6), 0 12px 32px rgba(0,50,60,.28)` (from Cliona) |
| `elev-wipe` | `0 -8px 24px rgba(0,50,60,.22)`, the leading edge of a wipe circle (from Cliona) |
| Clio float | canvas drop-shadow `0 14px 28px rgba(0,50,60,.30)` + ground oval + glow (§12.3.4) |

### 8.2 Z-order (bottom → top)
1. Background
2. Glow (teal only)
3. Bubbles
4. Motion lines
5. Shelf and books
6. Clio's shadow (oval or contact)
7. Clio
8. Cards, text, controls
9. Scrim
10. Sheet
11. Wipe circle during transitions (a riding Clio sits above it)

---

## 9. Icons
Rounded line icons on a 24 grid. Round caps and joins, no fill.
- Stroke: 2.4 at 20–22 pt · 2.6–3.4 at 14–16 pt · 2.8 for pause/play.
- Colour: `ink`, or `on-accent` on tiles. Chevrons and input icons use `icon-muted`.
- Set: `menu` · `back` · `close` · `chevron-down` · `chevron-right` · `pause` · `play` · `check` · `plus` · `minus` · `clock` · `calendar` · `cap` (exams) · `book` (studies) · `trend` (biz) · `briefcase` (work) · `bars` (stats) · `target` (goals) · `sliders` (settings) · `chat` (talk to clio).

---

## 10. Components
Dark values come from §5.1. Brand teal screens use paper values plus teal elevation.

### 10.1 Primary button
- h60, r18, full width inside 24 padding. Face `orange-500`, 4 pt `orange-700` edge, inner highlight. Label `type-button`, `on-accent`.
- On teal: add `elev-button`.
- Pressed: edge collapses to 0, face moves down 4 (§12.7).
- Disabled: face `line`, edge `line-strong`, label `ink-muted`, no highlight. On teal: whole button at 55% opacity, no `elev-button`.
- **Max one per screen. None while the timer runs (T2, T3).**

### 10.2 Quiet link
`type-row` 15, `ink`, underline 2 pt `link-underline`, offset 4. Hit area ≥ 44 tall. Pressed: underline turns `ink`.

### 10.3 Icon button
40 × 40 (44 hit area), r14, `surface`, 2 pt `line`, 20 pt glyph. On teal: `bg` + `elev-card`. Pressed: scale .94.

### 10.4 Round button
52 circle, `surface`, 2 pt `line`, 4 pt `line` edge, 22 pt pause/play glyph. Pressed: edge collapse.

### 10.5 Timer top bar
h56, sides 20, grid `1fr auto 1fr`:
- Left: menu icon button → T7.
- Centre: subject chip. h34, `book-face`, 2 pt `book-border`, r12, `type-label` 14 + 16 pt chevron-down → T6.
- Right: today chip. h34, `surface`, 2 pt `line`, r12, 8 pt `teal-500` dot + "1h 40m today" (`type-label` 13) → S1. At zero: "nothing yet today", dot `line-strong`.

### 10.6 Onboarding top bar
h56, sides 24: back icon button (teal style) + progress bar (flex 1, gap 16). Track `brand-track`, fill `bg` with `inset 0 -3px 0` `line`. Steps 1/3 · 2/3 · 3/3. No step text.

### 10.7 Back header
h64, 2 pt bottom `line`, sides 20: back chevron 22 + `type-header`. No avatar, no quota chip.

### 10.8 Speech card & speech chip
- Speech card (teal): `bg`, 2 pt `line`, r18, padding 18/22, `elev-card`, centred text. Optional tail: 16 pt square rotated 45°, top centre, bordered on its two outer sides, pointing at Clio.
- Speech chip: `bg` on teal, `surface` on paper; 2 pt `line`, r16, padding 9/16, `type-speech`. `elev-card` on teal only.

### 10.9 Choice card (O2)
h120, r18, padding 14/16. Icon tile top-left, title bottom-left (`type-choice`).

| State | Face | Border | Edge | Tile | Extra |
|---|---|---|---|---|---|
| Default | `bg` | `line` | 5 pt `line` | teal | — |
| Selected | `tint` | `tint-border` | 5 pt `tint-edge` | orange | check badge top-right, 12 inset |
| Pressed | — | — | collapses | — | moves down 5 |

On teal, every state adds `elev-card`.

### 10.10 Info card
`surface`, 2 pt `line`, 4 pt `line` edge, r18, padding 14/16 (12/16 compact). Label `type-label` 13 `ink-muted`, value `type-stat`.

### 10.11 Win goal card
`tint`, 2 pt `tint-border`, 5 pt `tint-edge`, r18, padding 18/16. Label "win goal" (`type-label`, `ink-soft`) → title `type-card-title` → sub `type-body` `ink-soft` → orange progress bar (10 above) → "34 of 60 · 48 days left" (`type-label`).

### 10.12 Subject chip (sheet)
h44, r12, padding 0/14, `type-row` 15.
- Default: `book-face`, 2 pt `book-border`, 3 pt `book-edge`.
- Selected: `teal-500`, 2 pt `teal-700`, 3 pt `teal-700`, check icon 16 + label in `on-accent`.
- New: transparent, 2 pt dashed `line-strong`, "+ new subject" in `ink-soft`. Tap turns it into a text-field chip (max 20 characters); return adds it. Max 12 subjects.
- Long press: rename / delete (system menu).

### 10.13 Check badge
26 circle, `orange-500`, 3 pt `orange-700` edge, check 14 pt at 3.4 stroke, `on-accent`.

### 10.14 Icon tile
44 × 44, r14, 500 face + 3 pt 700 edge, 22 pt glyph in `on-accent`. Teal by default. Orange only for Clio things (talk to clio) and selected choice cards.

### 10.15 Segmented control
Container: 2 pt `line`, r14, padding 4 (3 compact), gap 4; fill `bg` on teal cards, `surface` on paper. Segment h40 (h36 stats, h30 compact). Selected: `book-face`, 2 pt `book-border`, 3 pt `book-edge`, r10, `ink`. Unselected: no fill, `ink-soft`.

### 10.16 Inputs
- Field: `surface`, 2 pt `line`, r18, h60, padding 0/20. Leading icon 20 `icon-muted`, value 800/20 `ink`, trailing label `type-label` 13 `ink-muted`. Tap opens the Android date picker. Focused: border `teal-500`.
- Stepper: same shell, padding 0/8. 40 icon buttons (minus / plus) on either side; value 800/20 tabular + unit `type-body` `ink-soft`. Hours step 5, range 5–500. Long press repeats.

### 10.17 Toggle
52 × 32, r16. On: `teal-500` track, 3 pt `teal-700` edge, 24 knob (`bg`) on the right. Off: `line` track, 3 pt `line-strong` edge, knob on the left.

### 10.18 Bottom sheet
`bg`, r18 top corners, 2 pt `line` top border, padding 10/24/44. Grab handle 40 × 5, r3, `line-strong`. `scrim` behind. No shadow.
Menu rows: h68, icon tile + `type-row` 16 + chevron 20 `icon-muted`, 2 pt `line` dividers.

### 10.19 Settings group
Group label `type-label` 13 `ink-muted` (4 inset) above an info-card shell (padding 0 14 0 16). Rows h42 (h50 with a control): label `type-row` 15, value 700/15 `ink-soft`, chevron 18 `icon-muted`, 2 pt `line` dividers. Value rows open a pull-down menu of options.

### 10.20 Progress bar
h12, r6.

| Variant | Track | Fill |
|---|---|---|
| Timer, goals (default) | `line` | `teal-500` + `inset 0 -3px 0` `teal-700` |
| Win goal | `line` | `orange-500` + `inset 0 -3px 0` `orange-700` |
| Onboarding (teal) | `brand-track` | `bg` + `inset 0 -3px 0` `line` |

### 10.21 Timer block
Digits (`type-timer`) → phase label (`type-label` 13 `ink-muted`) → bar 250 wide (10 above). Gap 8.
Phase labels: "focus · round {n} of 4" · "paused · round {n} of 4" · "rest · then round {n+1}" · "long rest · then round 1".

### 10.22 Books, stack & shelf
- Book: h26, r6, `book-face`, 2 pt `book-border`, 3 pt `book-edge`. Plain spine. Never text.
- Widths 142–176, offsets −8…+8 (§12.6.1).
- Shelf line: 2 pt `line`. 260 wide (T1, T2), 290 (T3, inside the panel), 330 (T5).
- Rest panel: `book-face`, 2 pt `book-border`, r18, 20 in from the sides, behind the stack during rest only.
- Mini book (S1): h10, r3, widths 34–44, same colours.

### 10.23 Heatmap
7 × 24 (mon–sun × 0–23 h). Cells 10 × 10, r3, gap 2. Ramp §5.4. Day labels `type-micro` `ink-muted`, 24 wide. Hour labels every 6 h: "12a 6a 12p 6p". Week = this week; month and all = average per weekday-hour.

### 10.24 Subject bars
Row: name + value (`type-row` 14), bar 6 below. Width relative to the top subject. Shows the top 3 subjects, plus an "others" row if there are more.

### 10.25 Shelf row (S1)
Horizontal scroll that bleeds off the right edge. One column per day (48 wide, gap 16): mini stack (1 mini book = 1 finished round) → 48 × 2 shelf → day label `type-micro`. Oldest on the left; opens scrolled so today sits at the right edge. Title "the shelf" + "{n} stacks so far".

### 10.26 Stats peek
84 × 40 clip window holding `clio_peek` (canvas top −6), sitting on the top edge of a one-line `surface` card (2 pt `line`, r18, `type-body`). A 40 pt fade from transparent to `bg` above it. Pinned to the bottom of S1.

### 10.27 Decoration (teal only)
- Bubbles: circles, 14–34 pt including the ring. `deco-fill` + 2 pt inner `deco-ring`.
- Motion lines: two concentric arcs per side in a 28 × 40 box, 3.5 stroke `deco-line`, round caps, mirrored left and right of Clio.
- Never touch text, cards, buttons or Clio, including while moving. Not interactive. Hidden from accessibility.
- All their movement is code (§12.4, §12.5). Mockups show them still.

---

## 11. Screens & flows

### 11.1 Map
```
first launch → O1 → O2 → O3 → O4 → (wipe) → T1
T1 → T2 → (focus ends) → T4 → T3 → T1 (round n+1) → …
T2 → (leaves past grace, comes back) → T5 → T2
T4 → (win goal reached) → G2 → goal editor → timer
T1 / T2 / T3 → T6 subject sheet · T7 menu sheet
T7 → S1 · G1 · P1 · talk to clio (opens Cliona, or its App Store page)
G1 → change goals → goal editor (O2 → O3 as a teal modal)
```

| From | Event | To |
|---|---|---|
| ready (T1) | start | focus (T2) |
| focus | pause / resume | paused / focus |
| focus | timer hits 0 | round done (T4); rest starts |
| focus | leaves past grace, comes back | failed (T5) |
| focus | give up → confirm | failed, gave-up variant (T5) |
| round done | next round | rest (T3) with the time left, or ready (T1, n+1) if rest is already over |
| round done | done for now | ready (T1, round 1); session ends |
| rest | timer hits 0 / skip rest | ready (T1, n+1) |
| failed | go again | ready (T1, same session); start runs the 3-2-1, then a new round (Sravan, 6 Dec 2026) |
| failed | cancel | ready (T1, round 1); session ends |
| ready | start | 3-2-1 countdown on T1, then focus (Sravan, 6 Dec 2026) |
| failed | it was a call (once) | focus, resumed |

T4 shows once per round: straight away in the app, otherwise the next time the app opens.

### 11.2 Screens
Each screen lists: family · Clio (file · markers · canvas · hover tier) · layout · behaviour. Motion timelines are in §12.8.

**O1 · hello** (brand teal)
- Clio: `clio_neutral` · `loop`/`loop_alt` · 220 · float. Glow 440, oval 132 × 16, motion lines at 40% of canvas height. 5 bubbles.
- Layout: no top bar. Clio → (52) → speech card with tail → CTA.
- Copy: `type-h1-card` "Ohh so you wanna focus fr..." · `type-onb-sub` "fine. i'll watch. quietly. mostly."
- Primary "ok" → O2.

**O2 · pick your goals** (brand teal)
- No Clio. 4 bubbles.
- Top bar: back → O1, progress 1/3.
- Speech chip "what are we doing this for? pick 1 or 2." → (26) → 2 × 2 grid, gap 12: ace exams (cap) · better at studies (book) · build a biz (trend) · work (briefcase).
- Pick 1–2; tap again to deselect. A 3rd pick shakes that card and swaps the chip to "1 or 2. i said 1 or 2." for 2 s.
- The first pick becomes the win goal (O3); others are tracked only.
- Primary "next", disabled until one is picked.

**O3 · set the win** (brand teal)
- Clio: `clio_neutral` · 120 · float. Glow 280, oval 72. 4 bubbles.
- Top bar: back, progress 2/3.
- Card with tail: "what counts as winning?" / "pick one. you can change it later." → segmented "hours | exam date" →
  - exam date: date field (default today + 30 days) + stepper "{n} hours before then" (default 60)
  - hours: stepper "{n} hours" only
- Primary "next".

**O4 · notifications** (brand teal)
- Clio: `clio_flustered` · `in` → `loop` · 240 · float. Glow 480, oval 144, motion lines at 36%. 5 bubbles.
- Top bar: back, progress 3/3.
- Card: "i need to ping you when time's up." / "phone's locked, i can't exactly tap your shoulder."
- Primary "allow" → Android notification permission prompt → wipe to T1 whatever the answer. Quiet "not now" → wipe to T1.

**T1 · ready** (paper / night)
- Clio: `clio_neutral` · `loop`/`loop_alt` · 130 · ambient, standing on an empty 260 shelf.
- Timer: "25:00" · "focus · round {n} of 4" · empty bar.
- Primary "start" → T2.

**T2 · focusing** (paper / night; T2-dark is the night version)
- Clio: `clio_focused` · `loop`/`loop_alt`, hop on every new book · 120 · focus, on the top book.
- Books land per §12.6. Digits count down every second with no animation. Bar fills linearly.
- Bottom: round button (pause ↔ play) → (16) → quiet "give up" → confirm sheet (§18).
- No primary button. Sheets and in-app pages stay available.

**T3 · rest** (paper / night)
- Rest panel behind the stack. Clio: `clio_excited` · `lean_in` → `lean_loop` · 120 · focus (no tilt), leaning on the stack's right side, feet on the 290 shelf.
- Speech chip inside the panel: "rest. you earned it, apparently." (long rest uses the long-rest line).
- Timer: rest countdown · "rest · then round {n+1}" · bar.
- Quiet "skip rest" → T1 (n+1). At 0 → T1 (n+1).

**T4 · round done** (paper / night)
- Clio: `clio_excited` · `in` → `loop` · 130 · ambient, on top of the finished stack (stack area 268).
- `type-h1` "{n} minutes. clean." · body "no wandering off. i'm almost impressed."
- Info cards (2 columns, gap 12): today · win goal (bar + "34 of 60 hours").
- Primary "next round" · quiet "done for now" · note "clio talks back in another app →" (opens Cliona; first T4 of the day only).

**T5 · you left** (paper / night)
- Clio: `clio_unimpressed` · `in` → `loop` · 170 · ambient, centred among the fallen books (stack area 262, shelf 330).
- `type-h1` "{n} minutes." · `type-clio-line` · info chip "left at 11:42 · 2nd time today" (the ordinal appears from the 2nd time; the 1st shows "left at 11:42").
- Primary "go again" → T1, same session; nothing starts until "start" (Sravan, 6 Dec 2026).
- Quiet "it was a call, i swear" + note "works once per session" → restore (§12.8). Hidden once used, and in the gave-up variant.
- Quiet "cancel" (below the excuse link) → session ends, T1 round 1 (Sravan, 6 Dec 2026).

**T6 · subject sheet** (over T1 / T2 / T3)
- Title "what are you on?" · wrapping chips, gap 10 · primary "use {subject}". Changing subject mid-round moves the whole round to the new subject.

**T7 · menu sheet**
- Rows: stats → S1 · goals → G1 · settings → P1 (teal tiles) · talk to clio → Cliona (orange tile).

**S1 · stats** (paper / night)
- Back header "stats". Content scrolls under a pinned peek.
- Segmented week | month | all → heatmap card "when you actually focus" → 2 info cards (longest stretch · this week / this month / all time) → "by subject" → the shelf → peek.
- Peek: `clio_peek` · `in` → `loop` · 84 · ambient. Line "your {time} self needs a word.", where {time} is the hour with the least focus between the user's usual first and last study hours.
- Empty: heatmap all step 0, no subject card, "0 stacks so far", peek line "nothing here yet. that's where you come in."

**G1 · goals** (paper / night)
- Back header "goals" → win goal card → Clio reply (PNG 24 + "clio" label + `type-clio-reply`) → other goals as info cards ("tracking, no target").
- Primary "change goals" → goal editor.

**G2 · goal won** (brand teal)
- Clio: `clio_excited` · `in` → `loop` · 260 · float. Glow 520, oval 156. 5 bubbles + celebration bubbles.
- `type-display` white "you did it." → speech chip → stats card (3 rows, h44: hours focused · stacks · best day).
- Primary "set the next one" → goal editor.

**P1 · settings** (paper / night)

| Group | Rows |
|---|---|
| timer | focus length 25 min · rest 5 min · long rest 15 min · long rest after 4 rounds |
| clio | clio's language clean / spicy (segmented) · grace before it counts 8 sec |
| screen | keep screen awake while focusing (toggle) · theme system |
| your data | export · import · note "everything stays on this phone. no account, no server." |
| about | talk to clio · privacy · version |

Export: JSON via the share sheet (`{app}-export-YYYY-MM-DD.json`). Import: file picker, then a confirm-replace step.

**N1 · lock-screen notifications** (Android)
- Local only. Title `{app}`, body per §15. Icon: the app icon (placeholder: `tint` tile + `clio_neutral` 28).

**W1 · daily wrapped** (always paper; later feature)
- 1080 × 1920 PNG, laid out at 390 × 693 and exported at 2.77×.
- "{weekday}, wrapped" → `type-hero` total → 24-hour strip (heat ramp, 30 tall, gap 3) → `clio_excited.png` 140 → speech chip → 3 info cards → footer "{app} · free, no ads".

---

## 12. Motion (code)

### 12.1 Principles
- **Lottie animates Clio's body and face. Code moves everything else:** where Clio is, its size, hover, tilt, shadows, glow, bubbles, motion lines, books and UI.
- Motion calms down while you focus. The hover is smallest and slowest while the timer runs.
- Nothing the user has to read keeps moving. Text is still once it lands.
- Animate transform and opacity only.
- Everything has a reduced-motion version (§12.9).

### 12.2 Tokens
| Token | Value | Use |
|---|---|---|
| `dur-fast` | 160 ms | Presses, badge pop, small fades |
| `dur-base` | 240 ms | Text and card fades, crossfades |
| `dur-medium` | 420 ms | Progress, filing books, peek rise |
| `dur-slow` | 600 ms | Wipes, rest panel, tier changes |
| `dur-slower` | 700 ms | Goal bar fills, bubble glides |
| `ease-out` | `cubic-bezier(.2,.8,.2,1)` | Entrances |
| `ease-in` | `cubic-bezier(.5,0,.9,.4)` | Exits, falling books |
| `ease-in-out` | `cubic-bezier(.45,0,.25,1)` | Moves, wipes |
| `linear` | — | Timer bar only |
| `spring-pop` | stiffness 420, damping 28 (≈ 5% overshoot) | Clio pops, check badge |
| `spring-land` | stiffness 260, damping 24 (≈ 3% overshoot) | Clio landing |
| `spring-sheet` | stiffness 300, damping 35 (no overshoot) | Sheets |

Springs assume mass 1.

### 12.3 Clio hover (ClioStage)

#### 12.3.1 Anatomy
ClioStage stacks: glow (teal only) → shadow (oval on teal, contact on paper/night) → motion lines (O1, O4) → Clio (Lottie, or the PNG fallback). The hover moves Clio. The shadow stays put and reacts to Clio's height.

#### 12.3.2 Tiers
| Tier | Where | Rise | Period | Tilt | Frame rate |
|---|---|---|---|---|---|
| `float` | O1, O3, O4, goal editor, G2 | 10 pt | 3.2 s | ±1.5° over 6.4 s | native |
| `ambient` | T1, T4, T5, T6, T7, S1 peek, T2 paused | 3 pt | 4.0 s | none | native |
| `focus` | T2, T2-dark, T3 (timer running) | 2 pt | 5.0 s | none | 30 fps cap while only loops run |

- **float** is a real hover. Clio drifts in the air above its shadow.
- **ambient** is a subtle bob. Clio touches the surface at the bottom of each cycle.
- **focus** is the quietest, so Clio never pulls attention while you study.

#### 12.3.3 Per frame
```
// dt = seconds since the last frame
period → eases to tier.period over 600 ms
target = tier.rise × hold            // hold = 0 during one-shots, else 1
amp    → eases to target over 400 ms (ease-in-out)
phase  = (phase  + dt / period)       mod 1
phase2 = (phase2 + dt / (2 × period)) mod 1

h    = 0.5 − 0.5 × cos(2π × phase)   // 0 = resting, 1 = top
lift = amp × h                       // pt

clio.translateY   = −lift
clio.rotate       = tier.tilt × sin(2π × phase2)
shadow.scale      = 1 − 0.02  × lift
shadow.opacity    = 1 − 0.035 × lift  // multiplies the token's alpha
glow.scale        = 1 + 0.004 × lift  // teal only
lines.translateY  = −0.6 × lift       // O1, O4
```
- Phase is integrated, so a tier change never makes Clio jump.
- On a screen's first appearance, `amp` starts at 0 and eases in over 800 ms.
- Shadows follow height, not tier. At the top of each cycle the shadow is at 0.80 scale / 65% opacity (float), 0.94 / 90% (ambient), 0.96 / 93% (focus).

#### 12.3.4 Shadows
| | Teal (float) | Paper / night |
|---|---|---|
| Shape | ellipse 0.6 × canvas wide, 16 tall | ellipse 0.45 × canvas wide, 6 tall |
| Colour | `rgba(0,50,60,.30)`, blur 5 | `contact-shadow`, blur 2 |
| Position | top edge 14 below the canvas | centred under the feet, on the surface |
| Extras | canvas drop-shadow `0 14px 28px rgba(0,50,60,.30)` · glow `radial-gradient(closest-side, #029DA9 0%, rgba(2,157,169,.6) 45%, transparent 100%)` | none |

Glow diameter: O1 440 · O3 280 · O4 480 · G2 520.

#### 12.3.5 Holds
`hold = 0` during `in`, `hop_*`, `lean_in`, `lean_out`, topple, wipes and position moves: Clio settles to its resting position over 400 ms (immediately for a hop). Afterwards `hold` eases back to 1 over 400 ms.

#### 12.3.6 Reduced motion, low power, background
- Reduce Motion: no hover, no tilt, shadows at rest.
- Low Power Mode: same as Reduce Motion.
- App inactive, or the screen covered by a pushed page: the clock pauses and later resumes where it stopped.

### 12.4 Bubbles (code)

#### 12.4.1 Look
§10.27. Up to 6 per screen, plus up to 6 celebration bubbles when G2 opens.

#### 12.4.2 Home positions
Distances in pt from the screen edges (L / R / T / B) to the bubble's box. ⌀ includes the ring. Taken from the mockup.

| Screen | Bubbles |
|---|---|
| O1 | L30 T96 ⌀28 · L66 T146 ⌀15 · R44 T84 ⌀34 · R22 T300 ⌀18 · L20 T330 ⌀22 |
| O2 | L26 T150 ⌀24 · R34 T186 ⌀16 · L34 B170 ⌀30 · R40 B150 ⌀20 |
| O3 | L40 T128 ⌀26 · L78 T212 ⌀15 · R48 T132 ⌀20 · R26 T196 ⌀30 |
| O4 | L28 T150 ⌀30 · L62 T206 ⌀16 · R36 T140 ⌀22 · R24 T330 ⌀26 · L22 T352 ⌀14 |
| G2 | L26 T84 ⌀32 · L64 T136 ⌀16 · R40 T76 ⌀22 · R18 T250 ⌀28 · L16 T270 ⌀18 |

The goal editor reuses the O2 and O3 sets.

#### 12.4.3 Motion
Each bubble gets its own values from a seeded random (`seed = hash(screen, index)`), so a screen looks the same every time.
```
rise  = 12…20 pt     risePeriod   = 6…10 s
sway  = ±3…5 pt      swayPeriod   = 7…11 s
                     breathPeriod = 4…6 s
φ1, φ2, φ3 = 0…1
depth = ⌀ < 18 ? 0.7 : 1             // small bubbles feel further away

y       = home.y − depth × rise × (0.5 − 0.5 × cos 2π(t / risePeriod + φ1))
x       = home.x + depth × sway × sin 2π(t / swayPeriod + φ2)
opacity = 0.7 + 0.3 × (0.5 + 0.5 × sin 2π(t / breathPeriod + φ3))   // × token alpha
scale   = 1 + 0.03 × sin 2π(t / breathPeriod + φ3 + 0.25)
```
Bubbles drift up from home and come back. They never sink below home.

#### 12.4.4 Entrances & changes
- **O1, first appearance:** each bubble scales .6 → 1 and fades in, 400 ms `ease-out`, 80 ms stagger, starting 200 ms after the screen.
- **Onboarding step change:** the bubble layer persists. Each bubble glides to its new home (700 ms `ease-in-out`) while its loop keeps running. Extra bubbles scale to .6 and fade out (300 ms); new ones scale in (300 ms, 60 ms stagger).
- **G2 celebration, first appearance only:** 6 bubbles (⌀14–26) emerge from behind Clio at scale .4, rise 80–140 pt with sway over 1.2–1.8 s (`ease-out`) and fade out over the last 40%. The ambient set fades in at its homes from 600 ms.
- **Leaving teal:** bubbles stay where they are under the wipe circle and stop once covered.

#### 12.4.5 Exclusion
- Envelope = the bubble's box grown by `sway` left and right and by `rise` upward, plus 12 pt all round.
- The envelope must not touch any content box: text, cards, buttons, inputs, progress bar, back button, Clio's canvas, motion lines.
- Checked at layout, including after Dynamic Type changes. A bubble that would touch is hidden (200 ms fade).

#### 12.4.6 Other screen sizes
x stays anchored to its edge (L or R). y scales by `screenHeight ÷ 844`. Then the exclusion check runs.

#### 12.4.7 Reduced motion & performance
- Reduce Motion / Low Power: bubbles sit still at home at full opacity. No entrances, no celebration.
- Transform and opacity only, on one clock shared with the hover. Paused when the screen isn't visible.
- Not interactive. Hidden from accessibility.

### 12.5 Motion lines (code)
- O1 (top at 40% of Clio's canvas height) and O4 (36%), 40 pt outside each side of the canvas.
- Opacity × 1 → .6 → 1 on a 2.4 s `ease-in-out` loop, both sides in sync.
- They follow the hover at 60% (`translateY = −0.6 × lift`).
- They fade in 240 ms after Clio lands and leave with Clio.
- Reduce Motion: still, at full opacity.

### 12.6 Books (code)

#### 12.6.1 Building a stack
- Seeded per round (`seed = round start time`), so T2 → T4 → T3 show the same books.
- Widths 142–176 (step 2), offsets −8…+8 (step 2). Neighbouring books differ by ≥ 8 in width, and offset signs alternate.
- Mockup example, bottom → top: 164 (+2) · 148 (−6) · 158 (+6) · 142 (−4) · 150 (+8).
- Up to 6 books at h26. Above 6: `h = max(13, floor(156 ÷ n))`, the edge drops from 3 to 2 when h < 18, and radius = `min(6, floor(h ÷ 4))`. Existing books compress over 240 ms before the next one lands.

#### 12.6.2 New book + hop (on start, then every 5 min)
| t (ms) | What happens |
|---|---|
| 0 | `hold → 0`. Clio plays `hop_crouch`. |
| 150 (`hop_air` start) | Code moves Clio's canvas along an arc: up to the new top + 14 pt, then down onto the new top, over exactly the `hop_air` duration (300 ms). The new book slides in from off-screen left to its slot, 260 ms `ease-out`. |
| 450 (`hop_land` start) | Book squash: scaleY .88 → 1, scaleX 1.04 → 1, 160 ms, pivot bottom-centre. Books below dip 1 pt and recover (120 ms). Clio plays `hop_land`. |
| 600 | `loop` resumes. `hold → 1`. |

Code reads the start and length of `hop_air` from the file. Never hard-code them.

#### 12.6.3 Topple (T5)
- Top book first, 40 ms stagger. Each book rotates about its bottom corner on the side it falls and moves to its fallen spot: 300 ms `ease-in`, then a 60 ms settle (2° back, then rest).
- Fallen layout, seeded per round: angles within ±22° with alternating sign; books spread left → right across the 330 shelf in fall order; overlaps ≤ 30%; max 6 drawn. Mockup example for 3 books: −19°, −5°, +11°.

#### 12.6.4 Filing to the shelf (rest ends)
Books slide off-screen to the right, top first, 40 ms stagger, 420 ms `ease-in`.

#### 12.6.5 Restore ("it was a call")
Books stand back up, bottom first (the topple in reverse), 40 ms stagger, 320 ms `ease-out` each.

### 12.7 UI motion
| Element | Motion |
|---|---|
| Pressable with an edge | Down: moves down by the edge height, edge → 0, 60 ms `ease-out`. Up: returns in 140 ms `ease-out`. |
| Icon button | Scale .94 on press, 80 ms |
| Rows | Background flashes `line`, 120 ms |
| Disabled → enabled | Colours crossfade, 200 ms |
| Choice card select | Colours and tile crossfade 160 ms; check badge `spring-pop` from .6 with a fade |
| Refusal shake | x 0 → −4 → 4 → −3 → 3 → 0 over 240 ms |
| Segmented | Selected pill slides, 240 ms `ease-out` |
| Toggle | Knob and track, 200 ms `ease-out` |
| Onboarding progress | Width, 420 ms `ease-out` |
| Timer bar | Linear, updated every second |
| Goal bars | Old → new value on appear, 700 ms `ease-out` |
| Subject bars | Grow from 0 on first appear, 600 ms `ease-out`, 60 ms stagger; range change 420 ms |
| Heatmap | First appear: columns fade in left → right, 10 ms stagger. Range change: 300 ms crossfade. |
| Shelf row | Columns fade up, 30 ms stagger |
| Numbers | 200 ms crossfade. No rolling counters. Timer digits never animate. |
| Text entering | Fade + rise 12 pt, 240 ms `ease-out` |
| Sheets | In: `spring-sheet` from below + scrim fade 200 ms. Out: 220 ms `ease-in`. Drag follows the finger; dismiss past 30% of the height or 800 pt/s. |
| Pages (S1, G1, P1) | The sheet closes (220 ms), then the page slides in from the right, 320 ms `ease-out`, with the page below shifting −30%. Edge-swipe back is interactive. |
| Teal → paper wipe | A paper/night circle grows from the tap point to cover the screen, 600 ms `ease-in-out`, leading edge `elev-wipe` (Cliona's transition) |
| Paper → teal wipe | A teal circle grows from the source element; same timing |

### 12.8 Timelines
All times in ms from the trigger.

**O1 entry**
| t | What happens |
|---|---|
| 0 | Teal screen in (from launch) |
| 200 | Bubbles in (§12.4.4) |
| 240 | Clio rises from +24 pt, scale .9, opacity 0 → home with `spring-land`. `loop` starts. Hover amplitude eases in over 800 ms. |
| 600 | Motion lines fade in, 240 |
| 840 | Speech card fades and rises 12 pt, 240 |
| 1000 | "ok" fades in, 200 |

**Onboarding step (forward; back is mirrored)**
| t | What happens |
|---|---|
| 0 | Outgoing content: x −24 and fade out, 200 `ease-in`. Progress fill → new width (420). Bubbles glide (700). |
| 120 | Incoming content: from x +24, fade in, 240 `ease-out`. Clio, if any, pops in from .9 with `spring-pop`. |

**O4 → T1 (first time on paper)**
| t | What happens |
|---|---|
| 0 | Tap. O4's card and Clio fade out, 160. |
| 0 | A paper/night circle grows from the tap point (600). |
| 0 | `clio_neutral` at 100 rides the circle's top edge, as in Cliona. |
| ~420 | As the edge passes T1's shelf, Clio drops off, grows 100 → 130 and lands on the shelf (`spring-land`). Hover: ambient. |
| 600 | T1's UI fades in, 240. |

**T1 → T2 (start)**
| t | What happens |
|---|---|
| 0 | "start" fades out, 160. Clio crossfades neutral → focused (120) and does the hop with book 1 (§12.6.2). Canvas 130 → 120 during the hop. |
| 200 | Round button and "give up" fade in, 200. |
| 600 | Hover eases to `focus` (600). |

**T2 → T4 (round complete)**
| t | What happens |
|---|---|
| 0 | 00:00. `hold → 0`. Clio crossfades to `clio_excited` and plays `in`. Canvas 120 → 130 (`spring-pop`). Timer block fades out, 160. |
| 200 | Headline and body fade up, 240. |
| 320 | Info cards fade up, 60 stagger. |
| 400 | Win-goal bar fills old → new (700). |
| 600 | Buttons and note fade in, 200. Hover: ambient. |

If the bar reaches 100%, the T4 → G2 wipe starts 400 ms after it finishes filling.

**T4 → T3 (next round)**
| t | What happens |
|---|---|
| 0 | Text and cards fade out, 200. Stack area grows 268 → 300 (420). Rest panel fades in (600). |
| 0 | Clio plays `lean_in`. Code moves the canvas from the stack top along an arc to the stack's right side, feet on the shelf, 500 `ease-in-out`. Canvas 130 → 120. |
| 200 | Rest timer block fades in, 240. |
| 400 | Speech chip fades in, 240. |
| 500 | `lean_loop`. Hover: focus, no tilt. |

**T3 → T1 (rest ends or skipped)**
| t | What happens |
|---|---|
| 0 | Clio plays `lean_out`; the canvas moves to the shelf centre, 400 `ease-in-out`. Books file to the shelf (§12.6.4). Rest panel fades out, 400. |
| 300 | Timer block crossfades to ready ("25:00 · round n+1 of 4"). "start" fades in, 200. |
| 400 | Crossfade to `clio_neutral` `loop`. Canvas 120 → 130. Hover: ambient. |

**T2 → T5 (back after leaving)**
| t | What happens |
|---|---|
| 0 | The app opens on the frozen stack with Clio on top. Hold 300. |
| 300 | Clio fades and shrinks to .9 (120). Books topple (§12.6.3). |
| ~800 | Last book lands. `clio_unimpressed` pops in .9 → 1.05 → 1 (`spring-pop`) and plays `in` → `loop`. Hover: ambient. |
| 1040 | Headline and line fade up, 240. |
| 1200 | Chip fades in, 200. |
| 1300 | Buttons fade in, 200. |

**T5 restore ("it was a call")**
| t | What happens |
|---|---|
| 0 | Text and buttons fade out, 200. Books stand back up (§12.6.5). Clio crossfades to `clio_focused`. |
| 360 | Clio hops onto the top book (hop sequence, no new book). |
| 600 | Timer block fades in at the time it stopped. The round resumes. Hover: focus. |

**T4 → G2 (goal won)**
| t | What happens |
|---|---|
| 0 | A teal circle grows from the win-goal card (600), leading edge `elev-wipe`. Clio rides the top edge and grows 130 → 260, dropping off at its G2 position. |
| 600 | Glow and oval fade in, 240. Hover eases to float. Bubbles: celebration + ambient. |
| 700 | "you did it." scales .96 → 1 and fades in, 240. |
| 860 | Speech chip, then stats card, fade up, 240, 80 stagger. |
| 1100 | Primary fades in, 200. |

**S1 peek**
| t | What happens |
|---|---|
| 400 after the page lands | `clio_peek` rises in its window from +40 pt, 420 `ease-out`, and plays `in` → `loop`. Hover: ambient. |

### 12.9 Reduced motion
| Thing | With Reduce Motion |
|---|---|
| Hover, tilt | Off |
| Lottie loops | Paused on `loop` frame 0 |
| Lottie one-shots | Skipped; jump to the end pose |
| Bubbles, motion lines | Still, full opacity, no entrances |
| New book, hop | Book fades in over 150 ms; Clio moves instantly |
| Topple, restore, filing | 150 ms crossfade to the end state |
| Wipes | 240 ms crossfade |
| Sheets, pages | 200 ms fade |
| Bars, numbers | Jump to the value |
| Presses | Kept (colour + edge collapse) |

Low Power Mode freezes the hover, bubbles, motion lines and Lottie loops. One-shots still play, because they carry meaning.

---

## 13. Lottie assets

### 13.1 Who does what
| Lottie (the animator) | Code (the app) |
|---|---|
| Body squash, stretch and breathing | Where Clio is, and how big |
| Lean pose | Hover, tilt, the hop arc, the scale pop |
| Eyes, blush, sweat drops | Shadows, glow |
| Burst lines, Clio's own motion arcs | Bubbles, onboarding motion lines |
| | Books, wipes, all UI |

**Only Clio is Lottie.** No bubbles, deco lines, books, shadows, glows or UI.

### 13.2 Naming standard
- **File:** `clio_<mood>.lottie`. Lowercase snake_case, ASCII only.
- **Fallback JSON:** `clio_<mood>.json`. **Static PNG:** `clio_<mood>.png` (+ `@2x`, `@3x`).
- **Moods (closed list):** `neutral` · `focused` · `excited` · `flustered` · `unimpressed` · `peek`. Adding one is a spec change. (`peek` is the S1 one-eye look; named for where it's used.)
- No versions, sizes, dates or "final" in file names. The version lives in the dotLottie manifest.
- **Markers:** `<segment>` or `<pose>_<segment>`.
  - Segments: `in` (one-shot entrance) · `loop` (seamless idle) · `loop_alt` (same length and end poses as `loop`, with a small variation) · `out` (one-shot exit)
  - Pose prefix: `lean_` (the only pose so far)
  - Hop: three back-to-back markers, `hop_crouch` · `hop_air` · `hop_land`
- **Layers:** `body` · `spots` · `eyes` · `blush` · `sweat_1…n` · `burst_1…n` · `arcs`. Lowercase, no spaces.

### 13.3 Files
Frame ranges at 60 fps, inclusive. Markers sit back to back with no gaps or overlaps.

| # | File | Markers | Frames | Used on | Art |
|---|---|---|---|---|---|
| 1 | `clio_neutral.lottie` | `loop` 0–143 · `loop_alt` 144–287 | 288 | O1, O3, T1, T6, T7, T2 paused, O4 → T1 wipe | ✓ |
| 2 | `clio_focused.lottie` | `loop` 0–263 · `loop_alt` 264–527 · `hop_crouch` 528–536 · `hop_air` 537–554 · `hop_land` 555–563 | 564 | T2, T2-dark, T5 restore | needed |
| 3 | `clio_excited.lottie` | `in` 0–23 · `loop` 24–119 · `lean_in` 120–167 · `lean_loop` 168–455 · `lean_out` 456–479 | 480 | T4, T3, G2, T4 → G2 wipe | ✓ |
| 4 | `clio_flustered.lottie` | `in` 0–29 · `loop` 30–149 · `loop_alt` 150–269 | 270 | O4 | ✓ |
| 5 | `clio_unimpressed.lottie` | `in` 0–29 · `loop` 30–245 · `loop_alt` 246–461 | 462 | T5 | needed |
| 6 | `clio_peek.lottie` | `in` 0–35 · `loop` 36–251 | 252 | S1 peek | needed |

### 13.4 What each segment does
**`clio_neutral`**: eyes closed throughout.
- `loop` (2.4 s): breathing. Body scaleY 1 → 1.02 → 1, scaleX 1 → .99 → 1, pivot at the feet. Spots ride the body.
- `loop_alt` (2.4 s): the same breath, plus the right lobe twitches twice (±6° about its base, frames 30–90).

**`clio_focused`** (new art): eyes half open, looking down at the book.
- `loop` (4.4 s): slower, shallower breath (scaleY 1.012).
- `loop_alt` (4.4 s): breath + one slow blink around frame 120 (close 6 frames, hold 4, open 8) + a 2° nod.
- `hop_crouch` (150 ms): squash to scaleY .86 / scaleX 1.08.
- `hop_air` (300 ms): stretch to 1.10 / .94 on its first frame, relaxing to 1 / 1; eyes squeeze shut. Code moves the canvas during this segment.
- `hop_land` (150 ms): squash .90 / 1.06 on its first frame, settling to the rest pose.

**`clio_excited`**
- `in` (0.4 s): burst lines pop (scale .6 → 1.1 → 1, 2-frame stagger); small body pop-squash.
- `loop` (1.6 s): burst lines pulse (scale 1 → 1.06, opacity 1 → .8); arcs flicker; body bounces twice (scaleY 1 → 1.03).
- `lean_in` (0.8 s): burst lines and arcs fade out by frame 12; body rotates 0 → −8° about the bottom-left of the feet (leaning left onto the stack); small squash on contact around frame 40.
- `lean_loop` (4.8 s): slow breath at −8°. No burst lines.
- `lean_out` (0.4 s): −8° → 0 with a small stretch; ends standing with no burst lines, ready for the crossfade to neutral.

**`clio_flustered`**
- `in` (0.5 s): blush fades and scales in (.8 → 1); sweat drops pop out with a 4-frame stagger.
- `loop` (2.0 s): blush pulses (opacity .85 ↔ 1); body wobbles ±1.5° about the feet; drops jiggle.
- `loop_alt` (2.0 s): the same, plus the lowest drop slides off and fades, staying inside the canvas.

**`clio_unimpressed`** (new art)
- `in` (0.5 s): eyes go from open to flat lines (frames 0–18); body slumps to scaleY .97 and settles.
- `loop` (3.6 s): very slow breath. Nothing else.
- `loop_alt` (3.6 s): breath + the eyes slide left and back (side-eye), frames 60–150.

**`clio_peek`** (new art): one eye open, the other flat. S1 only.
- `in` (0.6 s): one eye snaps open (frames 0–10), the other narrows; 3° head tilt.
- `loop` (3.6 s): breath; the open eye blinks once around frame 120.

### 13.5 Technical spec
| Item | Rule |
|---|---|
| Format | dotLottie `.lottie` + Lottie JSON fallback with the same base name |
| Canvas | 640 × 600 px, transparent |
| Frame rate | 60 fps |
| Framing | Body ≈ 416 px wide, centred at x = 320; feet baseline ≈ y 546. Identical in every file. Use `clio_neutral.png` scaled to 640 wide as the guide layer. |
| Pivots | Squash, stretch and wobble at the feet (320, 546); lean at the bottom-left of the feet |
| Effects zone | Burst lines, drops and arcs stay ≥ 12 px inside the canvas edge |
| Colours | Only the §3.2 palette. Flat fills. Blush may use a Lottie radial gradient (not a blur). |
| Baseline | The feet never leave the baseline: no vertical translation. Horizontal body shift ≤ 4 px. |
| Rest pose | Frame 0 of `loop` matches the PNG pose |
| Loops | Seamless. The last frame flows into the first with no hold at the seam. |
| Cut safety | Every `loop` / `loop_alt` frame stays within 2% scale and 2° of the rest pose, so code can cut to a one-shot from any frame |
| Chaining | `in` ends on the `loop` frame-0 pose. `out` and `hop_crouch` start from it, `hop_land` ends on it. `lean_in` ends on `lean_loop` frame 0, and `lean_out` starts from it. |
| Not allowed | Raster images, expressions, effects (blur, glow, drop shadow), text layers, 3D layers, time remapping, background layers, ground shadows. Max 1 track matte per file. |
| Complexity | ≤ 40 layers. Prefer transform animation; path morphs only for eyes and blush. |
| Size | ≤ 80 KB per `.lottie`, ≤ 400 KB for all six |
| Players | Must look identical in lottie-ios, lottie-android and dotlottie-web |

### 13.6 Playback rules (code)
- Preload all six files after the first frame of the app.
- Loop scheduling: play 1–2 `loop`s (random), then one `loop_alt`, and repeat. Files without `loop_alt` just loop.
- One-shots can cut a loop at any frame.
- Switching files: 120 ms crossfade, with both instances inside the same ClioStage so the hover never breaks.
- Always 1× speed. Never speed a segment up or down to fit a timing; code adapts to the marker lengths.
- Pause when Clio is off-screen or the app is inactive. Reduce Motion: hold `loop` frame 0. Low Power: loops freeze, one-shots play.
- Fallback: if a file fails, show `clio_<mood>.png` in the same ClioStage.

### 13.7 Delivery & QA
```
assets/
  clio/          clio_<mood>.png · @2x · @3x   (transparent)
  lottie/        clio_<mood>.lottie
  lottie/json/   clio_<mood>.json
```
For every file, also deliver a preview video on paper, night and brand teal backgrounds.

Checklist:
- [ ] File name and markers match §13.2–13.3 exactly
- [ ] Canvas 640 × 600, 60 fps, framing matches the neutral guide
- [ ] Feet never move vertically
- [ ] Loops are seamless and cut-safe
- [ ] Chained segments meet on the same pose
- [ ] Only §3.2 colours; no mouth
- [ ] No shadows, glows, ground or background
- [ ] Under the size budget; plays the same in all three players
- [ ] Clean edges on paper, night and teal

---

## 14. Haptics & sound
| Event | Haptic (expo-haptics on Android) |
|---|---|
| Primary button release | Impact, light |
| Choice card / chip select | Selection |
| Refusal shake (3rd goal) | Notification, warning |
| Book lands | None. Never buzz during focus. |
| Round done (T4) | Notification, success |
| Topple (T5) | Impact, light per book, then notification warning when Clio pops in |
| Goal won (G2) | Notification, success when the wipe ends |

- **Sounds (decision 5 Dec 2026):** two files, `pop` and `ching`. `pop`: first appearance of O1 (once ever) and each new book earned while T2 is on screen. `ching`: Start pressed, and a focus round completing while the app is open. No other sounds. Live moments only (nothing plays on return from lock or background). Mixes with the user's own music, never pauses it. A `sounds` toggle in P1 turns both off.
- Notifications use the system default sound.
- Haptics follow the system setting.

---

## 15. Notifications
Local only, requested on O4. Title `{app}`.

| Trigger | When | Body | Status |
|---|---|---|---|
| Focus ended | At 00:00, if the app isn't open | "rest. you earned it, apparently." | final |
| Left | When grace runs out | "you left. the books noticed." | final |
| Rest over | At the end of rest, if the app isn't open | "rest's over. the books won't stack themselves." | draft |

- Max one pending notification per type. Cancel all of them when the app opens.
- Always clean language, even with spicy on.
- No marketing notifications, ever.

---

## 16. Accessibility
- Contrast: §5.6.
- Hit targets ≥ 44 pt (40 pt icon buttons get 44 hit areas).
- VoiceOver: the timer reads "focus, round 1 of 4, 11 minutes 18 seconds left". Announce when a book lands ("book 3 of 5") and at phase changes. Never every second.
- Clio is an image labelled with its mood. The hover, bubbles and deco lines are hidden from accessibility.
- Selection never relies on colour alone: check badge (O2), check icon (subject chips), pill (segmented).
- Dynamic Type: §6. Reduce Motion: §12.9.
- Keyboard / Switch Control focus ring: 3 pt `teal-500` outline at a 2 pt offset on paper and night; `elev-focus` on teal.

---

## 17. Performance
- One Clio Lottie on screen (two during a 120 ms crossfade).
- Hover, bubbles, motion lines and books animate transform and opacity only, on one shared clock. No per-frame layout.
- During focus, cap the stage at 30 fps while only loops run. One-shots lift the cap.
- Pause everything when the app is inactive or the screen is covered.
- Lottie budgets: §13.5.
- Target: steady 60 fps on iPhone 11, including during wipes.

---

## 18. States not in the mockup
| State | Spec |
|---|---|
| T2 paused | Phase label "paused · round n of 4". Round button shows `play`. Digits and bar hold. Clio → `clio_neutral` `loop`, hover ambient. "give up" stays. |
| Give-up confirm | Bottom sheet: title "give up this round?", body "the stack falls. no take-backs.", primary "keep going", quiet "give up". |
| T5 gave-up variant | Line "you gave up. at least you were honest about it." No "it was a call". |
| T1, round n+1 | T1 with the new round number. Empty shelf (the last stack has been filed). |
| Long rest | T3 with "long rest · then round 1" and the long-rest line. |
| Today chip at zero | "nothing yet today", dot `line-strong`. |
| S1 empty | See S1 in §11.2. |
| Notifications off | P1's screen group gains a "notifications · off" row that opens the app's Android notification settings. |
| Goal editor | O2 → O3 as a brand-teal modal. Step 1 shows a close icon button instead of back. Last button: "save". |
| New subject | "+ new subject" becomes a text-field chip (§10.12). |
| Dark versions | Every paper screen, using §5.1. Only T2-dark is mocked. |
| Small phones | §7.1 |

---

## 19. Don'ts
- Don't add a mouth to Clio, or redraw it.
- Don't mount a Lottie Clio without ClioStage. Every Lottie Clio hovers.
- Don't bake hover, position or shadows into Lottie files.
- Don't animate bubbles or deco lines in Lottie. They're code.
- Don't let decoration touch text, cards, buttons or Clio, even mid-motion.
- Don't make Clio a pet. No feeding, care meters or guilt.
- Don't use orange or teal text.
- Don't theme onboarding. Brand teal has no light or dark variant.
- Don't add UI drop shadows on paper or night. The contact shadow is the only one.
- Don't use more than one primary button per screen, or any while the timer runs.
- Don't use a circular dial or seconds ring.
- Don't put text on book spines.
- Don't buzz the phone during focus.
- Don't mention Cliona outside T4's note and "talk to clio".
- No ads, account prompts or paywalls.

---

## 20. Open questions
1. App name and icon. N1's icon tile is a placeholder.
2. New Clio art: focused, unimpressed, peek (PNG + Lottie).
3. `ink-muted` is 4.47:1 on paper, and AA needs 4.5. Proposal: `#716A5E` (4.75:1). The mockup uses `#766E62`.
4. Decided in this spec, please confirm: book 1 lands on start · rest starts automatically · minutes before leaving still count · pause rules · session ends 2 h after the last round · goal editor reuses O2/O3 · T4's Cliona note once a day · Clio sizes bumped on T5, O4 and G2 (§3.4).
5. Optional extras, not specced: tap a bubble to pop it · tap Clio for a reaction · tilt the phone for bubble parallax.
6. Where W1 is opened from.
7. Draft lines in §2.2 need sign-off.

---

## 21. Changelog
- **v2.1 · 1 dec 2026:** platform is Android first, not iOS. The iOS-specific lines (system theme, date picker, permission prompt, notifications, haptics, settings link) now name the Android equivalents. Nothing else changed.
- **v2 · 28 nov 2026:** ClioStage hover with 3 tiers (float, ambient, focus); bubbles and motion lines move to code; Lottie standard (6 files, marker grammar, tech spec, QA); semantic light/dark tokens; session rules; states not in the mockup; motion timelines; contrast check.
- **v1 · 27 nov 2026:** first spec, kept as `DESIGN v1.md`.
