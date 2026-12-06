// O3 set the win (CLAUDE.md 17, mockup O3), also the goal editor's steps (`?edit=1`: "save" on the last, no O4).
// Deadlines (Sravan, 6 Dec 2026): one O3 step per picked goal (`i`: 0 = the win goal, 1 = the second), each the
// mockup's O3 as it was: clio_neutral 120, float, glow 280 → 40 → speech card with tail holding a segmented
// "no deadline" | "pick a date" (default pick a date) and the stepper (no deadline: default 50) or the date field
// (default today + 30, min tomorrow) + stepper (default 60). Earlier steps' picks ride along in `drafts`.
// `retry=1` ("try again" on G1): the editor without O2, the current goals in order; a failed one starts again from now.
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ClioStage } from '../../src/clio/ClioStage';
import { EXAM_DEFAULT_DAYS } from '../../src/config';
import { copy, fill } from '../../src/copy';
import { now } from '../../src/core/debugTime';
import { dmmm, localDay } from '../../src/core/format';
import { draftOk, GoalDraft, isFinished, minDeadline, TARGET_HOURS } from '../../src/core/goals';
import type { GoalKind, GoalRow } from '../../src/core/types';
import { goalsWithHours, saveGoals } from '../../src/db/goals';
import { refreshGoals } from '../../src/services/lineService';
import { clioSize, pad } from '../../src/theme';
import { Button } from '../../src/ui/Button';
import { Field } from '../../src/ui/Field';
import { OnbTopBar, StepIn } from '../../src/ui/Onboarding';
import { Segmented } from '../../src/ui/Segmented';
import { SpeechCard } from '../../src/ui/SpeechCard';
import { Stepper } from '../../src/ui/Stepper';

const DAY_MS = 86_400_000;
const unit = (fmt: string) => fmt.replace('{v}', '').trim();
type Mode = 'none' | 'date';

const readDrafts = (s?: string): GoalDraft[] => { try { return s ? JSON.parse(s) : []; } catch { return []; } };

export default function Win() {
  const router = useRouter();
  const params = useLocalSearchParams<{ kinds?: string; edit?: string; from?: string; i?: string; drafts?: string; retry?: string }>();
  const editing = params.edit === '1';
  const retry = params.retry === '1';
  const kinds = (params.kinds ?? '').split(',').filter(Boolean) as GoalKind[];
  const i = Math.max(0, Number(params.i ?? 0) || 0);
  const kind = kinds[i];
  const last = i >= kinds.length - 1;
  const [mode, setMode] = useState<Mode>('date');
  const [hours, setHours] = useState(50);
  const [dateHours, setDateHours] = useState(60);
  const [date, setDate] = useState(() => localDay(now() + EXAM_DEFAULT_DAYS * DAY_MS));
  const [current, setCurrent] = useState<GoalRow | null>(null);   // this kind's goal now, if it is still going
  const [busy, setBusy] = useState(false);
  const minDate = minDeadline(now());

  useEffect(() => {
    // the editor starts with this goal as it is, while it is still going (a won or failed one starts fresh)
    if (!editing && !retry) return;
    goalsWithHours(now()).then((list) => {
      const c = list.find((x) => x.goal.kind === kind);
      if (!c || c.goal.targetHours === null) return;          // tracked only: the defaults, so it gets a target
      if (isFinished(c.goal, c.hours, now())) {                 // "set the next one" / "try again": same hours, new date
        setHours(c.goal.targetHours); setDateHours(c.goal.targetHours);
        return;
      }
      setCurrent(c.goal);
      if (c.goal.deadline) { setMode('date'); setDateHours(c.goal.targetHours); setDate(c.goal.deadline); }
      else { setMode('none'); setHours(c.goal.targetHours); }
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const draft: GoalDraft | null = kind
    ? { kind, targetHours: mode === 'none' ? hours : dateHours, deadline: mode === 'none' ? null : date } : null;
  const ok = !!draft && draftOk(draft, now(), current);

  const next = async () => {
    if (busy || !draft || !ok) return;
    const drafts = [...readDrafts(params.drafts).slice(0, i), draft];
    if (!last) {
      router.push({ pathname: '/onboarding/win', params: { ...params, i: String(i + 1), drafts: JSON.stringify(drafts) } });
      return;
    }
    setBusy(true);
    await saveGoals(drafts, now());
    await refreshGoals();
    setBusy(false);
    if (!editing && !retry) router.push({ pathname: '/onboarding/notify', params: { n: String(kinds.length) } });
    else router.dismissTo(params.from === 'won' ? '/' : '/goals');
  };

  // steps: onboarding O2 + one per goal + O4; the editor O2 + one per goal; "try again" one per goal
  const steps = retry ? kinds.length : kinds.length + (editing ? 1 : 2);
  const step = retry ? i + 1 : i + 2;

  return (
    <View style={{ flex: 1 }}>
      <OnbTopBar step={step} steps={steps} close={retry && i === 0} />
      <StepIn style={{ alignItems: 'center', justifyContent: 'center', gap: 40, paddingHorizontal: pad.onboarding }}>
        <ClioStage mood="neutral" width={clioSize.o3} tier="float" surface="teal" glow={280} />
        <SpeechCard tail form title={copy.win.title}
          sub={kind ? fill(copy.win.subFor, { goal: copy.goalKinds[kind] }) : undefined} subV="cardSub">
          <Segmented onTeal textV="link" value={mode} onChange={setMode}
            options={[{ key: 'none', label: copy.win.noDeadline }, { key: 'date', label: copy.win.pickDate }]} />
          {mode === 'none' ? (
            <Stepper onTeal value={hours} onChange={setHours} {...TARGET_HOURS} unit={unit(copy.win.hoursFmt)} />
          ) : (
            <>
              <Field onTeal date={date} display={dmmm(date)} label={copy.win.deadline} minDate={minDate} onChange={setDate} />
              <Stepper onTeal value={dateHours} onChange={setDateHours} {...TARGET_HOURS} unit={unit(copy.win.examHoursFmt)} />
            </>
          )}
        </SpeechCard>
      </StepIn>
      <View style={{ paddingTop: 28, paddingHorizontal: pad.onboarding, paddingBottom: pad.ctaBottom }}>
        <Button onTeal label={last && (editing || retry) ? copy.common.save : copy.common.next} onPress={next}
          disabled={busy || !ok} />
      </View>
    </View>
  );
}
