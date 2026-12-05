// O3 set the win (CLAUDE.md 17, mockup O3), also step 2 of the goal editor (`?edit=1`: "save", no O4).
// clio_neutral 120, float, glow 280 → 40 → speech card with tail holding: segmented hours | exam date (default hours),
// then a stepper (hours, default 50) or the date field (default today + 30, min tomorrow) + stepper (default 60).
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ClioStage } from '../../src/clio/ClioStage';
import { EXAM_DEFAULT_DAYS } from '../../src/config';
import { copy } from '../../src/copy';
import { now } from '../../src/core/debugTime';
import { dmmm, localDay } from '../../src/core/format';
import type { GoalKind } from '../../src/core/types';
import { replaceGoals, WinTarget, winGoal } from '../../src/db/goals';
import { refreshGoals } from '../../src/services/lineService';
import { clioSize, pad } from '../../src/theme';
import { Button } from '../../src/ui/Button';
import { Field } from '../../src/ui/Field';
import { OnbTopBar, StepIn } from '../../src/ui/Onboarding';
import { Segmented } from '../../src/ui/Segmented';
import { SpeechCard } from '../../src/ui/SpeechCard';
import { Stepper } from '../../src/ui/Stepper';

const DAY_MS = 86_400_000;
const HOURS = { min: 5, max: 500, step: 5 };
const unit = (fmt: string) => fmt.replace('{v}', '').trim();

export default function Win() {
  const router = useRouter();
  const { kinds: kindsParam, edit, from } = useLocalSearchParams<{ kinds?: string; edit?: string; from?: string }>();
  const editing = edit === '1';
  const kinds = (kindsParam ?? '').split(',').filter(Boolean) as GoalKind[];
  const [mode, setMode] = useState<'hours' | 'exam'>('hours');
  const [hours, setHours] = useState(50);
  const [examHours, setExamHours] = useState(60);
  const [date, setDate] = useState(() => localDay(now() + EXAM_DEFAULT_DAYS * DAY_MS));
  const [busy, setBusy] = useState(false);
  const minDate = localDay(now() + DAY_MS);

  useEffect(() => {
    // the goal editor starts with the current win target when the win goal stays the same kind
    if (!editing) return;
    winGoal().then((g) => {
      if (!g || g.kind !== kinds[0] || !g.targetHours) return;
      if (g.targetKind === 'exam_date' && g.targetDate) {
        setMode('exam'); setExamHours(g.targetHours);
        if (g.targetDate >= minDate) setDate(g.targetDate);
      } else setHours(g.targetHours);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async () => {
    if (busy || !kinds.length) return;
    setBusy(true);
    const target: WinTarget = mode === 'hours' ? { kind: 'hours', hours } : { kind: 'exam_date', date, hours: examHours };
    await replaceGoals(kinds, kinds[0], target, now());
    await refreshGoals();
    setBusy(false);
    if (!editing) router.push('/onboarding/notify');
    else router.dismissTo(from === 'won' ? '/' : '/goals');
  };

  return (
    <View style={{ flex: 1 }}>
      <OnbTopBar step={2} steps={editing ? 2 : 3} />
      <StepIn style={{ alignItems: 'center', justifyContent: 'center', gap: 40, paddingHorizontal: pad.onboarding }}>
        <ClioStage mood="neutral" width={clioSize.o3} tier="float" surface="teal" glow={280} />
        <SpeechCard tail form title={copy.win.title} sub={copy.win.sub} subV="cardSub">
          <Segmented onTeal textV="link" value={mode} onChange={setMode}
            options={[{ key: 'hours', label: copy.win.hours }, { key: 'exam', label: copy.win.exam }]} />
          {mode === 'hours' ? (
            <Stepper onTeal value={hours} onChange={setHours} {...HOURS} unit={unit(copy.win.hoursFmt)} />
          ) : (
            <>
              <Field onTeal date={date} display={dmmm(date)} label={copy.win.exam} minDate={minDate} onChange={setDate} />
              <Stepper onTeal value={examHours} onChange={setExamHours} {...HOURS} unit={unit(copy.win.examHoursFmt)} />
            </>
          )}
        </SpeechCard>
      </StepIn>
      <View style={{ paddingTop: 28, paddingHorizontal: pad.onboarding, paddingBottom: pad.ctaBottom }}>
        <Button onTeal label={editing ? copy.common.save : copy.common.next} onPress={save} disabled={busy} />
      </View>
    </View>
  );
}
