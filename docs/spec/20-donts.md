# Cliocus spec · part 20 · donts

## 20. Don'ts

- No Rive, no Reanimated (outside the cosmetics kit, 21.3), no extra libraries.
- No inline colours, fonts or UI text.
- No drop shadows on paper or night screens. Clio's contact shadow is the only one. On teal, shadows only from `shadow.*` (never black or grey).
- No orange or teal text. Text on orange or teal is `onAccent`.
- No white text except `display` headings on brand teal.
- No more than one primary button per screen, and none while the timer runs.
- No circular dial or seconds ring. No text on book spines.
- Don't theme onboarding: brand teal has no light or dark variant.
- Never roast during rest, pause, or a phone lock.
- Never buzz the phone during focus.
- Never redraw, tint or crop Clio (except the S1 peek window). No mouth. Never mount a Lottie Clio outside `ClioStage`.
- Don't animate bubbles or deco lines in Lottie, and don't let decoration touch text, cards, buttons or Clio.
- No network calls except `Linking.openURL` to `CLIONA_URL`.
- Never mention Cliona anywhere except the three places in `CLAUDE.md` §1.
- No ads, account prompts, paywalls or streak guilt.
