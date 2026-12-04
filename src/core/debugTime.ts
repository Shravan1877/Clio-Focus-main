// The app's clock. Stores and services read the time only through now().
// In dev builds addDays() shifts it forward (G1 title long-press, Phase 4); outside __DEV__ the offset is always 0.
const DAY_MS = 86_400_000;
let offsetMs = 0;

export const now = () => Date.now() + (__DEV__ ? offsetMs : 0);

export function addDays(n: number) {
  if (__DEV__) offsetMs += n * DAY_MS;
}
