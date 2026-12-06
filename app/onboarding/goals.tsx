// O2 pick your goals (CLAUDE.md 17, mockup O2), also step 1 of the goal editor (`?edit=1`: close instead of back,
// current goals picked). Speech chip → 26 → 2×2 choice cards, gap 12. Pick 1–2; a 3rd pick shakes that card
// (warning haptic) and swaps the chip to the refusal for 2 s. The first pick is the win goal.
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { copy } from '../../src/copy';
import type { GoalKind } from '../../src/core/types';
import { activeGoals } from '../../src/db/goals';
import { selection, warning } from '../../src/services/haptics';
import { pad } from '../../src/theme';
import { Button } from '../../src/ui/Button';
import { ChoiceCard } from '../../src/ui/ChoiceCard';
import { BookIcon, BriefcaseIcon, CapIcon, IconComponent, TrendIcon } from '../../src/ui/icons';
import { OnbTopBar, StepIn } from '../../src/ui/Onboarding';
import { SpeechChip } from '../../src/ui/SpeechChip';

const KINDS: { kind: GoalKind; icon: IconComponent }[] = [
  { kind: 'exams', icon: CapIcon }, { kind: 'studies', icon: BookIcon },
  { kind: 'biz', icon: TrendIcon }, { kind: 'work', icon: BriefcaseIcon },
];
const REFUSAL_MS = 2000;

export default function Goals() {
  const router = useRouter();
  const { edit, from } = useLocalSearchParams<{ edit?: string; from?: string }>();
  const editing = edit === '1';
  const [picked, setPicked] = useState<GoalKind[]>([]);   // in tap order: [0] is the win goal
  const [shakes, setShakes] = useState<Partial<Record<GoalKind, number>>>({});
  const [refusing, setRefusing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // the goal editor starts with the current goals (win goal first)
    if (editing) activeGoals().then((g) => setPicked((p) => (p.length ? p : g.map((x) => x.kind).slice(0, 2))));
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (k: GoalKind) => {
    if (picked.includes(k)) { selection(); setPicked(picked.filter((x) => x !== k)); return; }
    if (picked.length >= 2) {
      warning();
      setShakes((s) => ({ ...s, [k]: (s[k] ?? 0) + 1 }));
      setRefusing(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setRefusing(false), REFUSAL_MS);
      return;
    }
    selection();
    setPicked([...picked, k]);
  };

  const next = () => router.push({
    pathname: '/onboarding/win',
    params: { kinds: picked.join(','), ...(editing ? { edit: '1' } : {}), ...(from ? { from } : {}) },
  });

  const card = (i: number) => {
    const { kind, icon } = KINDS[i];
    return (
      <ChoiceCard key={kind} title={copy.goalKinds[kind]} icon={icon} selected={picked.includes(kind)}
        onPress={() => toggle(kind)} shake={shakes[kind] ?? 0} />
    );
  };

  return (
    <View style={{ flex: 1 }}>
      {/* steps: this one, one O3 per picked goal (deadlines, Sravan 6 Dec 2026), then O4 when onboarding */}
      <OnbTopBar step={1} steps={Math.max(1, picked.length) + (editing ? 1 : 2)} close={editing} />
      <StepIn style={{ alignItems: 'center', justifyContent: 'center', gap: 26, paddingHorizontal: pad.onboarding }}>
        <SpeechChip onTeal v="speechWrap" text={refusing ? copy.goals.refusal : copy.goals.chip} />
        <View style={{ alignSelf: 'stretch', gap: 12 }}>
          <View style={{ flexDirection: 'row', gap: 12 }}>{card(0)}{card(1)}</View>
          <View style={{ flexDirection: 'row', gap: 12 }}>{card(2)}{card(3)}</View>
        </View>
      </StepIn>
      <View style={{ paddingHorizontal: pad.onboarding, paddingBottom: pad.ctaBottom }}>
        <Button onTeal label={copy.common.next} onPress={next} disabled={picked.length === 0} />
      </View>
    </View>
  );
}
