// G2 goal won (CLAUDE.md 17, mockup G2). Teal, bubbles g2. clio_excited 260, `in`, float, glow 520 (22 under it)
// → "you did it." (display, white, text shadow) → speech chip with a goal_win line → a card of 3 rows (h44):
// hours focused, stacks, best day → "set the next one" → goal editor. Gap 16. Success haptic on arrival.
// Timeline DESIGN §12.8 (T4 → G2) from 600: bubbles, title at 700 (.96 → 1), chip then card at 860 (80 stagger),
// button at 1100.
import { useEffect, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ClioStage } from '../src/clio/ClioStage';
import { useReduceMotion } from '../src/clio/useReduceMotion';
import { copy, fill } from '../src/copy';
import { now } from '../src/core/debugTime';
import { dur, localDay } from '../src/core/format';
import { lastWonGoal, loadGoalHours } from '../src/db/goals';
import { listSessions } from '../src/db/sessions';
import { success } from '../src/services/haptics';
import { line } from '../src/services/lineService';
import { useTimer } from '../src/store/timer';
import { border, brand, clioSize, light, motion, pad, radius, shadow } from '../src/theme';
import { Button } from '../src/ui/Button';
import { FadeIn } from '../src/ui/FadeIn';
import { SpeechChip } from '../src/ui/SpeechChip';
import { T } from '../src/ui/T';
import { ENTER_G2, TealScreen } from '../src/ui/TealScreen';

type Won = { hours: string; stacks: number; bestDay: string; line: string };

export default function GoalWon() {
  const router = useRouter();
  const reduceMotion = useReduceMotion();
  const [won, setWon] = useState<Won | null>(null);
  const title = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;

  useEffect(() => {
    success();
    // G2 shows once: the pending screen is cleared on arrival, so back or a restart doesn't bring it back
    useTimer.getState().clearPending(now());
    if (!reduceMotion) {
      Animated.timing(title, { toValue: 1, duration: motion.base, delay: 700, useNativeDriver: true }).start();
    }
    (async () => {
      // the goal just won: either of the two (deadlines, Sravan 6 Dec 2026)
      const g = await lastWonGoal();
      if (!g?.targetHours) return;
      const sessions = await listSessions(g.createdAt, now() + 1);
      const byDay = new Map<string, { s: number; at: number }>();
      for (const x of sessions) {
        const k = localDay(x.startedAt);
        const d = byDay.get(k) ?? { s: 0, at: x.startedAt };
        d.s += x.focusedS;
        byDay.set(k, d);
      }
      const best = [...byDay.values()].sort((a, b) => b.s - a.s)[0];
      const bestDay = best
        ? fill(copy.won.bestDay, { day: copy.days[(new Date(best.at).getDay() + 6) % 7], dur: dur(best.s) }) : '';
      setWon({
        hours: fill(copy.won.hours, { h: Math.round(await loadGoalHours(g, now())) }),
        stacks: sessions.filter((x) => x.outcome === 'completed').length,
        bestDay,
        line: line('goal_win', { slots: { goal_target: String(g.targetHours) } }),
      });
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const next = () => router.replace('/onboarding/goals?edit=1&from=won');
  const rows = won ? [won.hours, fill(copy.won.stacks, { n: won.stacks }), won.bestDay].filter(Boolean) : [];

  return (
    <TealScreen bubbles="g2" entrance={ENTER_G2}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: pad.onboarding }}>
        <View style={{ marginBottom: 22 }}>
          <ClioStage mood="excited" width={clioSize.won} tier="float" surface="teal" intro glow={520} />
        </View>
        <Animated.View style={{ opacity: title, transform: [{ scale: title.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }] }}>
          <T v="display" white center style={{ textShadowColor: brand.textShadow, textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 0 }}>
            {copy.won.title}
          </T>
        </Animated.View>
        {won?.line ? <FadeIn delay={860}><SpeechChip onTeal text={won.line} /></FadeIn> : null}
        {rows.length ? (
          <FadeIn delay={940} style={{ alignSelf: 'stretch', marginTop: 4 }}>
            <View style={{
              backgroundColor: light.bg, borderWidth: border, borderColor: light.line, borderRadius: radius.lg,
              paddingVertical: 4, paddingHorizontal: 22, boxShadow: shadow.card,
            }}>
              {rows.map((r, i) => (
                <View key={i} style={{
                  height: 44, justifyContent: 'center', borderTopWidth: i ? border : 0, borderTopColor: light.line,
                }}>
                  <T v="row" fixed>{r}</T>
                </View>
              ))}
            </View>
          </FadeIn>
        ) : null}
      </View>
      <FadeIn delay={1100} duration={200} rise={false}
        style={{ paddingTop: 22, paddingHorizontal: pad.onboarding, paddingBottom: pad.ctaBottom }}>
        <Button onTeal label={copy.won.cta} onPress={next} />
      </FadeIn>
    </TealScreen>
  );
}
