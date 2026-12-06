// T4 task line (Tasks mockup T4a / T4b): a chip centred under Clio's line (padding 14/20/0). 34 tall, radius 12,
// surface, 2 line, padding 0/12, gap 8, 14/800, one line: the dots (10, gap 4), the title (truncates), then
// "· round {done} of {planned}" (title only for a task with no round count). This round's dot fills with a pop
// 120 ms after the screen lands. On the round that finishes the task (T4b) a 2 px bar strikes the title at 56%,
// drawn left to right 280–600 ms (ease-out) while the text fades to ink-muted. Reduce motion: straight to after.
import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import { useReduceMotion } from '../clio/useReduceMotion';
import { copy, fill } from '../copy';
import type { PendingTask } from '../core/types';
import { border, motion, radius, type, usePalette } from '../theme';
import { RoundDots } from './RoundDots';

const POP_MS = 120;
const STRIKE_FROM = 280;
const STRIKE_MS = 320;   // 280 → 600
const ease = (b: readonly number[]) => Easing.bezier(b[0], b[1], b[2], b[3]);

export function TaskLine({ task }: { task: PendingTask }) {
  const palette = usePalette();
  const reduceMotion = useReduceMotion();
  const strike = useRef(new Animated.Value(task.struck && reduceMotion ? 1 : 0)).current;
  useEffect(() => {
    if (!task.struck || reduceMotion) { if (task.struck) strike.setValue(1); return; }
    const a = Animated.timing(strike, {
      toValue: 1, delay: STRIKE_FROM, duration: STRIKE_MS, easing: ease(motion.easeOut), useNativeDriver: false,
    });
    a.start();
    return () => a.stop();
  }, [task.struck, reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  const [ff, fs] = type.chip;
  const color = task.struck
    ? strike.interpolate({ inputRange: [0, 1], outputRange: [palette.ink, palette.inkMuted] })
    : palette.ink;
  const text = { fontFamily: ff, fontSize: fs, color };
  return (
    <View style={{ alignItems: 'center', paddingTop: 14, paddingHorizontal: 20 }}>
      <View style={{
        maxWidth: '100%', height: 34, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12,
        borderRadius: radius.chip, borderWidth: border, borderColor: palette.line, backgroundColor: palette.surface,
      }}>
        <RoundDots done={task.done} planned={task.planned} popIndex={task.done - 1} popDelay={POP_MS} />
        <View style={{ flexShrink: 1, minWidth: 0, justifyContent: 'center' }}>
          <Animated.Text numberOfLines={1} style={text}>{task.title}</Animated.Text>
          {task.struck ? (
            <Animated.View style={{
              position: 'absolute', left: 0, top: '56%', marginTop: -1, height: 2, borderRadius: 1,
              backgroundColor: palette.inkMuted,
              width: strike.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
            }} />
          ) : null}
        </View>
        {task.planned !== null ? (
          <Animated.Text style={text}>{fill(copy.done.taskRound, { done: task.done, planned: task.planned })}</Animated.Text>
        ) : null}
      </View>
    </View>
  );
}
