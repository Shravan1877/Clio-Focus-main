# Cliona — Design Spec

Source mockup: `Cliona Mobile UI.dc.html` (v2). Previous version: `Cliona Mobile UI v1.dc.html` (paper onboarding).
Platform: iOS-first mobile, artboard **390 × 844 pt**. Light mode on all screens; dark mode on chat.

---

## 1. Product & personality

**Cliona** is a daily-use conversational AI app. **Clio** is its mascot, an orange spotted blob.

- Clio is an **"it"**. It is never a romantic partner and never a pet.
- Tone: warm, a little dry, quietly funny. It is never corporate and never flirty.
- The UI is chunky and tappable where you act, and calm and readable where you read.
- One loud element per screen. Hierarchy comes from scale, tint and elevation, never from flat blocks of colour.

### Voice & copy rules
- All lowercase, including button labels. The exceptions are the brand name "Cliona" and the legal/disclaimer line.
- Keep it short. One idea per line.
- Dry and warm: *"oh. you're here. i wasn't ready."*, *"my lore. it's a lot."*
- No exclamation-mark spam. Allow one, at the welcome moment.
- No pet names, no "babe/darling", no hearts.
- Clio speaks in first person ("i"); the user is "you".
- Numbers use digits: "6 of 6", "42 things", "9:40 pm".

---

## 2. Mascot

Three source PNGs, all with transparent backgrounds:

| File | Mood | Used on |
|---|---|---|
| `assets/clio_neutral.png` | calm, closed eyes | name question, chat header, reply avatar, scroll peek, transition |
| `assets/clio_flustered.png` | blushing, sweat drops | wake-up, out of messages |
| `assets/clio_excited.png` | happy eyes, burst lines | welcome, home greeting |

### Hard rules
- Use the source images only. Never redraw, recolour, tint, outline or stretch them.
- **Clio has no mouth.** Never add one, not even in placeholder art.
- Always preserve the aspect ratio (`height: auto`).
- Never put Clio in a container that crops its silhouette. The only exception is the scroll peek (see 6.6).

### Size scale
| Context | Width |
|---|---|
| Reply avatar | 24 |
| Chat header avatar (inside a 44 tile) | 34 |
| Scroll-to-latest peek | 84 (cropped window 84 × 40) |
| Transition (rides the wipe) | 100 |
| Home greeting | 148 |
| Name question (onboarding) | 170 |
| Out of messages | 210 |
| Welcome | 236 |
| Wake-up | 240 |

### Floating treatment (teal onboarding only)
- `filter: drop-shadow(0 14px 28px rgba(0,50,60,.30))`. Use filter, not box-shadow, so the shadow follows the silhouette.
- Ground oval: 14px below the image, width ≈ 0.6 × Clio's width, 16px tall, `border-radius: 50%`, `rgba(0,50,60,.30)`, `filter: blur(5px)`.
- Glow: a 440px circle centred on Clio (≈46% down its height), `radial-gradient(closest-side, #029DA9 0%, rgba(2,157,169,.6) 45%, transparent 100%)`, placed behind the image.

---

## 3. Colour tokens

### 3.1 Light (paper app)
| Token | Hex | Use |
|---|---|---|
| `paper` | `#F5F1E8` | App background |
| `surface` | `#FFFFFF` | Info cards, composer, chips, back button |
| `line` | `#E5DFD0` | 2px borders, dividers, progress track |
| `line-strong` | `#D6CEBC` | Edge of spent quota pips |
| `ink` | `#2B2622` | All primary text, labels on orange and teal |
| `ink-soft` | `#5C554B` | Secondary body copy |
| `ink-muted` | `#766E62` | Meta, timestamps, disclaimer (4.5:1 on paper) |
| `icon-muted` | `#9A9284` | Icons and placeholder text only. Never meaningful text. |
| `link-underline` | `#C9C1B0` | Quiet link underline |

### 3.2 Orange: Clio, primary actions
| Token | Hex | Use |
|---|---|---|
| `orange-500` | `#F5821F` | Primary button face, send button, quota pips, icon tiles |
| `orange-700` | `#C9650F` | 4px bottom edge on orange elements |
| `orange-300` | `#EFAE73` | 5px bottom edge on orange-tint cards |
| `orange-200` | `#F6C79C` | 2px border on orange-tint surfaces |
| `orange-100` | `#FDE6CF` | Tint face: "wanna yap" card, header avatar tile, memory badge |

### 3.3 Teal: the user, secondary
| Token | Hex | Use |
|---|---|---|
| `teal-500` | `#39AAAA` | Secondary button face, teal icon tile |
| `teal-700` | `#2B8888` | Edge, focused input border, caret |
| `teal-300` | `#8DBFB5` | User bubble edge, story card edge |
| `teal-200` | `#A8D2CA` | User bubble border, story card border |
| `teal-100` | `#DCEDE9` | User bubble face, "wanna know me" card, story cards |
| `teal-ink` | `#2B5E5E` | Small labels on teal-100 (chapter labels, placeholder text) |

### 3.4 Brand teal: onboarding surfaces
| Token | Value | Use |
|---|---|---|
| `brand-teal-bg` | `#02919C` | Onboarding background (logo teal −8%, same hue). Flat fill. |
| `brand-teal-glow` | `#029DA9` | Logo teal. Only as the radial glow behind Clio. |
| `shadow-tone` | `rgba(0,50,60,α)` | Every shadow on teal. Never black or grey. |
| `deco-fill` | `rgba(255,255,255,.13)` | Bubble fill |
| `deco-ring` | `rgba(255,255,255,.22)` | Bubble 2px ring |
| `deco-line` | `rgba(255,255,255,.32)` | Motion-line stroke |

### 3.5 Dark (chat)
| Token | Hex | Use |
|---|---|---|
| `night` | `#121722` | Background |
| `night-surface` | `#1A2030` | Composer, chips |
| `night-line` | `#2A3244` | Borders. The header rule uses `#252D3D`. |
| `night-input-line` | `#2E3648` | Composer border |
| `ink-dark` | `#EDE9E0` | Text |
| `muted-dark` | `#9AA0AD` | Meta, disclaimer |
| `icon-dark` | `#6F7686` | Icons |
| `placeholder-dark` | `#7C8392` | Composer placeholder |
| `bubble-dark-face` | `#1D3333` | User bubble |
| `bubble-dark-border` | `#2C5050` | |
| `bubble-dark-edge` | `#3A6666` | |
| `orange-100-dark` | `#2E2318` | Header avatar tile |
| `orange-200-dark` | `#4A3420` | Its border |

Orange 500/700 are **identical** in dark mode.

### 3.6 Colour rules
- Text is always `ink` (or `ink-dark`). **Never use orange or teal text on paper.**
- Button labels on orange and teal are **ink, never white**. White on `#F5821F` fails contrast.
- **White text** is allowed only for large bold headings (≥24px, weight 900) on brand teal. Today that's just "welcome, maya!".
- Orange belongs to Clio and the main action. Teal belongs to the user and secondary choices. Don't swap them.

---

## 4. Typography

Family: **Nunito** (Google Fonts), weights 500 / 600 / 700 / 800 / 900. Fallback `system-ui, sans-serif`.

| Style | Weight / size / line-height | Use |
|---|---|---|
| Display | 900 / 36 / 1.1 | Welcome heading (white on teal) |
| H1 | 900 / 30–34 / 1.1–1.15 | Screen headlines (home greeting, out of messages) |
| H1-card | 900 / 26 / 1.15–1.2 | Headlines inside paper cards (onboarding) |
| Button | 900 / 19–20 / 1 | All primary/secondary labels, letter-spacing .02em |
| Card title | 900 / 21 / 1.1 | Choice cards |
| Section | 900 / 20 | "know me" |
| Header name | 900 / 18 / 1.1 | "clio" in the chat header |
| **Reply body** | **500 / 16.5 / 1.6** | Clio's replies |
| Bubble body | 600 / 16 / 1.5 | User bubble |
| Body | 600 / 15–17 / 1.45–1.5 | Supporting copy |
| Card item | 800 / 15–16 / 1.25–1.3 | Story titles, memory card |
| Label | 800 / 13–13.5 | Name labels, chips, meta labels |
| Micro | 800 / 11 / letter-spacing .06em uppercase | Chapter labels |
| Disclaimer | 600 / 12 | "Cliona is AI and can make mistakes." |

Use `text-wrap: pretty` on paragraphs and `balance` on multi-line headlines.

---

## 5. Shape, borders & elevation

### Radius
| Value | Use |
|---|---|
| 27 (pill) | Composer input |
| 26 (circle) | Send button 52 |
| 18 | Buttons, cards, inputs, bubbles |
| 16 | Swatches, memory badge, onboarding chips |
| 15 | Header avatar tile |
| 14 | Icon tiles, back button |
| 12 | Chips, story-art slots |
| 6 | The bubble's "tail" corner |
| 5 | Quota pips |

### Borders
All borders are **2px**. Cards and inputs never go borderless.

### The pressable edge
A darker `border-bottom` makes things feel tappable:
- **4px**: buttons, send button, white info cards (`line` colour)
- **5px**: tinted choice and story cards (300 tone)
- **3px**: user bubble, icon tiles, quota pips

Buttons also get an inner highlight: `inset 0 2px 0 rgba(255,255,255,.28)` (teal uses `.25`).
**Pressed state:** remove the bottom edge and shift the element down 4px.

### Elevation
- **Paper app screens (chat, home, out of messages): no drop shadows.** Hierarchy comes from borders and edges.
- **Teal onboarding:** elements float.

| Token | Value |
|---|---|
| `elev-float` (mascot) | `drop-shadow(0 14px 28px rgba(0,50,60,.30))` + ground oval |
| `elev-card` | `0 8px 24px rgba(0,50,60,.22)` |
| `elev-focus` | `0 0 0 3px rgba(255,255,255,.6), 0 12px 32px rgba(0,50,60,.28)` |
| `elev-button` | `inset 0 2px 0 rgba(255,255,255,.28), 0 10px 20px rgba(0,50,60,.28)` |
| `elev-wipe` | `0 -8px 24px rgba(0,50,60,.22)` (transition edge) |

---

## 6. Components

### 6.1 Button: primary
- h60, r18, full width with 24 side padding on screen
- face `orange-500`, `border-bottom: 4px solid orange-700`, inset highlight
- label 900/19–20 `ink`, centred
- On teal: add `elev-button`
- **One per screen.** If a screen needs a second action, make it a quiet link.

### 6.2 Button: secondary (teal)
- Same geometry. face `teal-500`, edge `teal-700`, label `ink`.
- Only use it on paper. On brand teal it disappears, so onboarding uses orange instead.

### 6.3 Link: quiet
- 800/15 `ink`, underline 2px `link-underline`, offset 4px. Example: "see premium".

### 6.4 Text input
| State | Spec |
|---|---|
| Rest (paper) | `surface` fill, 2px `line`, r18, h60, pad 0 20, text 800/20 ink |
| Focus (paper) | 2px `teal-500` border + 4px `teal-100` ring, caret 2×24 `teal-700` |
| Focus (on teal) | `paper` fill, 2px `teal-700` border, `elev-focus` |

### 6.5 User bubble
- Right-aligned, `max-width: 84%`, pad 11/15
- face `teal-100`, border 2px `teal-200`, bottom edge 3px `teal-300`
- radius **18 18 6 18**: the small corner sits bottom-right, on the screen-edge side
- text 600/16/1.5 `ink`
- Dark: face `#1D3333`, border `#2C5050`, edge `#3A6666`, text `ink-dark`

### 6.6 Clio reply (no bubble)
- Left-aligned, sits directly on the background, full content width (screen − 40)
- Header row: `clio_neutral` at 24px + "clio" 800/13 `ink-muted`, gap 8
- Body: 500/16.5/1.6 `ink`, **paragraph gap 12**, 10 below the header
- Replies are long: 7+ sentences across 2–3 paragraphs
- **Actions** (finished replies only): copy and report, 16px glyphs at 1.7 stroke, `icon-muted`, 32×32 hit areas, row offset −8px to align optically
- Spacing between turns: 22

### 6.7 Composer
- Container: paper, pad 0 16 34, gap 8. A 40px fade from transparent to paper sits above it.
- Input: `surface`, 2px `line`, r27, h54, placeholder "say something to clio" 600/16 `icon-muted`
- Send: 52 circle, `orange-500`, 4px `orange-700` edge, inset highlight, up-arrow 22px at 2.8 stroke `ink`
- Disclaimer below, centred: "Cliona is AI and can make mistakes." 600/12 `ink-muted`
- The keyboard is closed in all mockups.

### 6.8 Scroll-to-latest peek
- Shows when the user has scrolled up and a newer reply exists below.
- `clio_neutral` at width 84 inside an **84 × 40 clip window**, image offset top −6, so only the top of the head and both eyes show.
- Centred horizontally. Its bottom sits 2px below the top edge of the composer, behind the input (z-index below it).
- Tap → scroll to the latest reply.
- Placeholder: swap in a raised-eyebrow version when that art exists. No mouth.

### 6.9 Chat header
- h64, 2px bottom `line`
- back chevron 22px · avatar tile 44 r15 `orange-100` + 2px `orange-200` with Clio at 34 · name "clio" 900/18 + status "awake, mostly" 700/12.5 `ink-muted`
- Quota chip (right): `surface`, 2px `line`, r12, h32, 8px orange dot + "4 left" 800/13

### 6.10 Cards
| Card | Spec |
|---|---|
| Info (home) | `surface`, 2px `line`, 4px `line` bottom, r18, pad 14/16 |
| Choice: orange | `orange-100` face, 2px `orange-200`, 5px `orange-300` edge, r18, h170–176, pad 18/16 |
| Choice: teal | `teal-100` face, 2px `teal-200`, 5px `teal-300` edge, same geometry |
| Story ("know me") | w148, `teal-100`, 2px `teal-200`, 5px `teal-300` edge, r18, pad 8. Art slot 96h r12. Chapter 800/11 `teal-ink`. Title 800/15 ink. |
| Speech (onboarding) | `paper`, 2px `line`, r18, pad 18/22, `elev-card`. Optional tail: a 16px rotated square at top centre pointing at Clio. |

Choice cards on the fork are **equal weight**. Only the tint tells them apart.

### 6.11 Icon tile
44 × 44, r14, solid 500 face + 3px 700 edge, 22px glyph `ink` at 2.4 stroke.

### 6.12 Chips
- Info chip: `surface`, 2px `line`, r12, h34, 16px icon + 800/14 ink. Example: the reset time.
- Speech chip (on teal): `paper`, 2px `line`, r16, pad 9/16, 700/16 ink, `elev-card`.

### 6.13 Progress (onboarding)
- h12 r6
- Paper version: track `line`, fill `teal-500` + inset 3px `teal-700`
- Teal version: track `rgba(0,50,60,.28)`, fill `paper` + inset 3px `line`
- No small step-count text on teal

### 6.14 Memory badge & quota pips
- Memory badge: 56 r16 `orange-100` + 2px `orange-200`, count 900/24 ink
- Quota pips: 14 × 22 r5. Full: `orange-500` + 3px `orange-700`. Spent: `line` + 3px `line-strong`.

### 6.15 Back / close icon button
40 × 40, r14, 2px `line`. `surface` on paper, `paper` + `elev-card` on teal. Glyph `ink` at 2.4 stroke.

### 6.16 Onboarding decoration
- Bubbles: circles 9–30px, `deco-fill` + 2px `deco-ring`
- Motion lines: two short arcs (28 × 40 box), 3.5 stroke `deco-line`, round caps, mirrored on either side of Clio
- 4–6 bubbles and one pair of lines per screen, kept to the corners and the sides of Clio
- **Decoration never sits behind or touches text, cards or buttons.** It's non-interactive and sits at the lowest z-layer.

---

## 7. Layout & spacing

- Artboard 390 × 844. Status bar 54. Home indicator 134 × 5 at bottom 9.
- Side padding: 20 (chat, home, header), 24 (onboarding, primary button), 28 (wake-up card).
- Bottom padding under the primary CTA: 44–56. Composer bottom padding: 34.
- Vertical rhythm: 6 / 8 / 10 / 12 / 14 / 18 / 22 / 26 / 28.
- Onboarding: content is vertically centred in the flexible area, and the CTA is pinned to the bottom.
- Gaps between sibling groups always use flex/grid `gap`.

---

## 8. Screens

### 01 · Onboarding wake-up (teal)
- `brand-teal-bg`, glow, decoration
- `clio_flustered` 240, floating
- Speech card with a tail: "oh. you're here." (900/26) / "i wasn't ready." (700/19 `ink-soft`)
- Primary button: **"hi"**

### 02 · Onboarding name question (teal)
- Back button (paper) + progress at 2 of 3 (teal version)
- `clio_neutral` 170, centred, floating
- Question card: "what should i call you?" (900/26) + "first name, nickname, whatever. i'll remember it." (600/15)
- Input in its focused state showing "maya" with a caret
- Primary button (orange on teal): **"that's me"**

### 03 · Welcome + fork (teal)
- `clio_excited` 236, floating
- "welcome, {name}!" (white, 900/36, text-shadow `0 2px 0 rgba(0,50,60,.25)`)
- Speech chip: "i'm clio. i live here now. pick one."
- Two equal choice cards with `elev-card`:
  - **wanna yap**: orange tint, chat-bubble icon, "about anything. i'm listening."
  - **wanna know me**: teal tint, book icon, "my lore. it's a lot."
- No primary button. The choice is the action.

### 03b · Transition: teal → paper
- A paper circle (≈1100px) grows from the tapped card. Its leading edge casts `elev-wipe`.
- `clio_neutral` 100 rides the top of the arc.
- The first Clio reply ("ok. yap it is. start anywhere, i'm good at middles.") and the composer fade in on paper.
- Suggested motion: ~420ms ease-out. Clio then shrinks into the 44px header avatar, the reply appears at 60%, and the composer comes in last. End state: screen 04.

### 04 · Main chat: light, scrolled up
- Header (6.9), chat area bottom-anchored, composer (6.7) with the peek (6.8)
- Conversation shown: the tail of Clio's reply 1 (with actions) → user bubble → Clio reply 2, running under the fade
- Sample user turns: "why do i put off the exact things i care about most?…", "ok that's rude and correct. so what's my ten minutes tonight"

### 05 · Main chat: dark
Same layout and content as 04 with the dark tokens. Orange is unchanged.

### 06 · Out of messages (paper)
- Close button top-right
- `clio_flustered` 210
- "out of free messages." (900/30)
- Info chip with a clock: "resets at 9:40 pm tomorrow"
- "till then, wanna know me?" (600/18)
- Primary: **"show me"** → opens lore stories
- Quiet link: **"see premium"**

### 07 · Home (paper)
- Greeting: "tuesday evening" label, "hey maya." (900/32), "you were gone 14 hours. i counted. normally." + `clio_excited` 148 on the right
- Memory card: badge "42" + "clio remembers 42 things about you" / "newest: you hate cilantro" + chevron
- Quota card: "messages left today" / "6 of 6" + 6 pips
- Primary: **"continue chatting"**
- "know me" heading + "all 9", then a horizontal row of story cards that bleeds off the right edge (CH 1 "the day i woke up", CH 2 "about the spots", CH 3 "things i don't get about you lot")

---

## 9. Accessibility

- Body text ≥ 4.5:1. `ink` on paper ≈ 14:1. `ink-muted` on paper ≈ 4.6:1. `ink` on orange-500 ≈ 6.4:1.
- White on `#02919C` is reserved for ≥24px weight-900 headings. Anything smaller goes on paper.
- Hit targets ≥ 44pt (the reply action icons have a 32 visual box; pad them to 44 in build).
- `icon-muted` is never used for text that carries meaning.
- Mascot images get `alt` text describing the mood ("clio, flustered"). Decorative avatars use empty `alt`.
- Respect reduced-motion: the transition becomes a simple crossfade.

---

## 10. Don'ts

- Don't add a mouth to Clio, or redraw it.
- Don't make Clio romantic, needy or pet-like in copy.
- Don't use orange or teal text on paper.
- Don't use white small text anywhere.
- Don't put more than one primary button on a screen.
- Don't add drop shadows on paper app screens, and never use black or grey shadows on teal.
- Don't put bubbles behind Clio's replies.
- Don't let decoration overlap text.
- Don't make flat, borderless colour blocks. Every surface gets a border, an edge or elevation.
