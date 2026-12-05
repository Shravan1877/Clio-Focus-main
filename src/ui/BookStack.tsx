// Book stack (CLAUDE.md 9, DESIGN §10.22, §12.6). Layout comes from core/books.ts; Clio (ClioStage) stands
// with its feet on the top book, or leans on the stack's right side in rest mode (T3).
//   stack   : T1, T2, T4. A new book (live) slides in from the left while Clio hops onto it (§12.6.2).
//   rest    : T3. The same books; Clio leans on the right, feet on the shelf. Rest → stack with no books left
//             files the books off to the right (§12.6.4).
//   toppled : T5. The frozen stack falls over, then clio_unimpressed pops in (§12.6.3); `restore` stands the
//             books back up and Clio hops onto the top again (§12.6.5).
// Positions and transforms use the native driver; only a book's height (compression above 6 books) runs on JS,
// on its own inner view.
import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Animated, Easing, useWindowDimensions, View } from 'react-native';
import { BOOK_H, HOP_AIR_FALLBACK_MS } from '../config';
import { PlacedBook, placeBooks, restRow, toppleLayout } from '../core/books';
import { ClioStage, feetInset } from '../clio/ClioStage';
import { clio, Mood } from '../clio/registry';
import { segmentMs } from '../clio/segments';
import { useReduceMotion } from '../clio/useReduceMotion';
import { border, clioSize, ColorKey, HoverTier, motion, Palette, usePalette } from '../theme';

const ND = { useNativeDriver: true } as const;
const ease = (b: readonly number[]) => Easing.bezier(b[0], b[1], b[2], b[3]);
const LEAN_TILT = -8;      // mockup T3: Clio rotated −8° about its bottom-left while the file has no lean art
const MODE_MS = 400;       // stack ↔ rest moves (T3 → T1: Clio to the shelf centre, 400 ease-in-out)

type Common = {
  books: number;
  plannedBooks: number;
  seed: number;
  clioMood: Mood;
  area?: number;           // height of the stack area; leave out to fill the parent
  shelfW: number;
  shelfColor?: ColorKey;
  shelfBottom?: number;    // shelf line height above the area's bottom
};

type StackProps = Common & {
  mode: 'stack' | 'rest';
  clioWidth: number;
  tier: HoverTier;
  intro?: boolean;
  live?: boolean;          // T2 on screen and the app saw it happen: animate the new book
  onNewBook?: () => void;  // as the new book's slide starts (T2: sound.pop)
};

type ToppledProps = Common & {
  mode: 'toppled';
  restore?: boolean;
  onBookFall?: () => void; // each book lands (light haptic)
  onClioPop?: () => void;  // clio_unimpressed pops in (warning haptic)
  onToppled?: () => void;
  onRestored?: () => void;
};

// memo: the timer screen re-renders every second (the clock); the stack only when its props change, so its
// Animated nodes aren't rebuilt and re-attached to the native driver once a second
export const BookStack = memo(function BookStack(props: StackProps | ToppledProps) {
  return props.mode === 'toppled' ? <Toppled {...props} /> : <Stack {...props} />;
});

// ---------------------------------------------------------------- shared pieces

function Book({ b, palette, style, h }: {
  b: PlacedBook; palette: Palette; style: object; h: Animated.Value;
}) {
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', bottom: border, left: '50%', marginLeft: -b.w / 2, width: b.w }, style]}>
      <Animated.View style={{
        height: h, backgroundColor: palette.bookFace, borderWidth: border, borderColor: palette.bookBorder,
        borderBottomWidth: b.edge, borderBottomColor: palette.bookEdge, borderRadius: b.radius,
      }} />
    </Animated.View>
  );
}

function useShelf(shelfW: number, shelfBottom: number, reduceMotion: boolean) {
  const lift = useRef(new Animated.Value(shelfBottom)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const prev = useRef({ shelfW, shelfBottom });
  useLayoutEffect(() => {
    const p = prev.current;
    prev.current = { shelfW, shelfBottom };
    const ms = reduceMotion ? 0 : MODE_MS;
    if (p.shelfBottom !== shelfBottom) {
      Animated.timing(lift, { toValue: shelfBottom, duration: ms, easing: ease(motion.easeInOut), ...ND }).start();
    }
    if (p.shelfW !== shelfW) {
      scale.setValue(p.shelfW / shelfW);
      Animated.timing(scale, { toValue: 1, duration: ms, easing: ease(motion.easeInOut), ...ND }).start();
    }
  }, [shelfW, shelfBottom]); // eslint-disable-line react-hooks/exhaustive-deps
  return { negLift: useRef(Animated.multiply(lift, -1)).current, scale };
}

function Shelf({ w, color, scale }: { w: number; color: string; scale: Animated.Value }) {
  return (
    <Animated.View pointerEvents="none" style={{
      position: 'absolute', bottom: 0, left: '50%', marginLeft: -w / 2, width: w, height: border, borderRadius: 1,
      backgroundColor: color, transform: [{ scaleX: scale }],
    }} />
  );
}

// ---------------------------------------------------------------- stack / rest

interface Vals {
  x: Animated.Value; slide: Animated.Value; ty: Animated.Value; dip: Animated.Value;
  sx: Animated.Value; sy: Animated.Value; op: Animated.Value; h: Animated.Value;
  style: object;
}

function makeVals(): Vals {
  const v = {
    x: new Animated.Value(0), slide: new Animated.Value(0), ty: new Animated.Value(0), dip: new Animated.Value(0),
    sx: new Animated.Value(1), sy: new Animated.Value(1), op: new Animated.Value(1), h: new Animated.Value(BOOK_H),
  };
  return {
    ...v,
    style: {
      opacity: v.op,
      transformOrigin: 'bottom',
      transform: [
        { translateX: Animated.add(v.x, v.slide) }, { translateY: Animated.add(v.ty, v.dip) },
        { scaleX: v.sx }, { scaleY: v.sy },
      ],
    },
  };
}

function Stack({
  books, plannedBooks, seed, mode, clioMood, clioWidth, tier, intro, area, shelfW, shelfColor = 'line', shelfBottom = 0,
  live, onNewBook,
}: StackProps) {
  const palette = usePalette();
  const reduceMotion = useReduceMotion();
  const { width: screenW } = useWindowDimensions();
  const n = Math.max(0, Math.min(books, plannedBooks)); // capped at the round's books for drawing

  const vals = useRef<Vals[]>([]).current;
  const val = (i: number) => vals[i] ?? (vals[i] = makeVals());
  const clioX = useRef(new Animated.Value(0)).current;
  const clioY = useRef(new Animated.Value(0)).current;
  const clioRot = useRef(new Animated.Value(0)).current;
  const clioRotDeg = useRef(clioRot.interpolate({ inputRange: [-90, 90], outputRange: ['-90deg', '90deg'] })).current;
  const [hopKey, setHopKey] = useState(0);
  const [hold, setHold] = useState(false);
  const [filing, setFiling] = useState<{ books: PlacedBook[] } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)); };

  const layout = placeBooks(seed, n);
  const lean = mode === 'rest';
  const leanArt = !!clio[clioMood].segments.seg.lean_loop;
  const row = lean ? restRow(layout.books, clioWidth) : null;
  const stackX = row ? row.stackX : 0;
  const top = layout.books[n - 1];
  const target = {
    x: row ? row.clioX : top?.x ?? 0,
    y: row ? 0 : -layout.height,
    rot: lean && !leanArt ? LEAN_TILT : 0,
  };
  const { negLift, scale } = useShelf(shelfW, shelfBottom, reduceMotion);

  const prev = useRef<{ n: number; mode: string; seed: number; layout: typeof layout } | null>(null);
  useLayoutEffect(() => {
    const p = prev.current;
    prev.current = { n, mode, seed, layout };

    const place = (i: number, b: PlacedBook) => {
      const v = val(i);
      v.x.setValue(stackX + b.x); v.ty.setValue(-b.y); v.h.setValue(b.h);
      v.slide.setValue(0); v.dip.setValue(0); v.sx.setValue(1); v.sy.setValue(1); v.op.setValue(1);
    };
    const clioTo = (ms: number) => {
      if (ms === 0) { clioX.setValue(target.x); clioY.setValue(target.y); clioRot.setValue(target.rot); return; }
      const cfg = { duration: ms, easing: ease(motion.easeInOut), ...ND };
      Animated.parallel([
        Animated.timing(clioX, { toValue: target.x, ...cfg }),
        Animated.timing(clioY, { toValue: target.y, ...cfg }),
        Animated.timing(clioRot, { toValue: target.rot, ...cfg }),
      ]).start();
    };

    if (!p) { layout.books.forEach((b, i) => place(i, b)); clioTo(0); return; }

    // T3 → T1: the finished books file off to the right, top first (§12.6.4)
    if (p.mode === 'rest' && mode === 'stack' && n === 0 && p.n > 0) {
      setFiling({ books: p.layout.books });
      clioTo(reduceMotion ? 0 : MODE_MS);
      const anims = p.layout.books.map((_, i) => {
        const v = val(i);
        const j = p.n - 1 - i;
        return reduceMotion
          ? Animated.timing(v.op, { toValue: 0, duration: 150, ...ND })
          : Animated.timing(v.slide, { toValue: screenW, duration: 420, delay: j * 40, easing: ease(motion.easeIn), ...ND });
      });
      Animated.parallel(anims).start(() => setFiling(null));
      return;
    }

    // A new book (book 1 on start, then one every 5 min) seen live: slide + hop (§12.6.2)
    // from an empty shelf only for a new round (a restored round keeps its seed and lands without the slide)
    const sameRound = p.n === 0 ? p.seed !== seed : p.seed === seed;
    if (live && mode === 'stack' && p.mode === 'stack' && n > p.n && sameRound) {
      if (filing) setFiling(null);
      const fresh = n - 1;
      const compress = p.n > 0 && p.layout.books[0].h !== layout.books[0].h;
      layout.books.slice(0, fresh).forEach((b, i) => {
        if (!compress || reduceMotion || i >= p.n) { place(i, b); return; }
        const v = val(i);
        Animated.timing(v.ty, { toValue: -b.y, duration: motion.base, easing: ease(motion.easeOut), ...ND }).start();
        Animated.timing(v.h, { toValue: b.h, duration: motion.base, easing: ease(motion.easeOut), useNativeDriver: false }).start();
      });
      const v = val(fresh);
      const b = layout.books[fresh];
      place(fresh, b);
      if (reduceMotion) {
        // the book fades in over 150 ms and Clio moves instantly (§12.9)
        v.op.setValue(0);
        Animated.timing(v.op, { toValue: 1, duration: 150, ...ND }).start();
        clioTo(0);
        onNewBook?.();
        return;
      }
      v.slide.setValue(-screenW);
      const seg = clio[clioMood].segments;
      const markers = !!(seg.seg.hop_crouch && seg.seg.hop_air && seg.seg.hop_land);
      const crouch = markers ? segmentMs(seg, 'hop_crouch')! : 0;
      const air = segmentMs(seg, 'hop_air') ?? HOP_AIR_FALLBACK_MS;
      setHold(true);
      setHopKey((k) => k + 1);
      later(() => {
        onNewBook?.();
        Animated.timing(v.slide, { toValue: 0, duration: 260, easing: ease(motion.easeOut), ...ND }).start();
        Animated.parallel([
          Animated.timing(clioX, { toValue: target.x, duration: air, easing: ease(motion.easeInOut), ...ND }),
          Animated.timing(clioY, { toValue: target.y, duration: air, easing: ease(motion.easeInOut), ...ND }),
        ]).start();
      }, crouch);
      later(() => {
        v.sx.setValue(1.04); v.sy.setValue(0.88);
        Animated.parallel([
          Animated.timing(v.sx, { toValue: 1, duration: 160, easing: ease(motion.easeOut), ...ND }),
          Animated.timing(v.sy, { toValue: 1, duration: 160, easing: ease(motion.easeOut), ...ND }),
        ]).start();
        for (let i = 0; i < fresh; i++) {
          const d = val(i).dip;
          d.setValue(1);
          Animated.timing(d, { toValue: 0, duration: 120, easing: ease(motion.easeOut), ...ND }).start();
        }
      }, crouch + air);
      later(() => setHold(false), crouch + air + 160);
      return;
    }

    // stack ↔ rest with the same books: everything glides to its new place
    if (p.mode !== mode && p.n === n && p.seed === seed && !reduceMotion) {
      layout.books.forEach((b, i) => {
        const v = val(i);
        Animated.timing(v.x, { toValue: stackX + b.x, duration: MODE_MS, easing: ease(motion.easeInOut), ...ND }).start();
      });
      clioTo(MODE_MS);
      return;
    }

    // anything else (opened mid-round, back from another app, a new round): straight to the end state
    if (filing) setFiling(null);
    layout.books.forEach((b, i) => place(i, b));
    clioTo(0);
  }, [n, mode, seed, clioWidth]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={area === undefined ? { flex: 1 } : { height: area }} pointerEvents="none">
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, transform: [{ translateY: negLift }] }}>
        <Shelf w={shelfW} color={palette[shelfColor]} scale={scale} />
        {(filing && n === 0 ? filing.books : layout.books).map((b, i) => (
          <Book key={i} b={b} palette={palette} style={val(i).style} h={val(i).h} />
        ))}
        <Animated.View style={{
          position: 'absolute', bottom: border - feetInset(clioWidth, clioMood), left: '50%', marginLeft: -clioWidth / 2,
          transformOrigin: 'left bottom', transform: [{ translateX: clioX }, { translateY: clioY }, { rotate: clioRotDeg }],
        }}>
          <ClioStage mood={clioMood} width={clioWidth} tier={tier} intro={intro} pose={lean ? 'lean' : 'stand'}
            hopKey={hopKey} hold={hold} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

// ---------------------------------------------------------------- toppled (T5)

interface FallVals { p: Animated.Value; settle: Animated.Value; op: Animated.Value; h: Animated.Value }

function Toppled({
  books, seed, area, shelfW, shelfColor = 'line', shelfBottom = 0, restore, onBookFall, onClioPop, onToppled, onRestored,
}: ToppledProps) {
  const palette = usePalette();
  const reduceMotion = useReduceMotion();
  const n = Math.max(0, books);
  const [stacked] = useState(() => placeBooks(seed, n));
  const [fallen] = useState(() => toppleLayout(seed, n, shelfW));
  const fallOf = (i: number) => fallen.find((f) => f.index === i);
  const [vals] = useState<FallVals[]>(() => stacked.books.map((b) => ({
    p: new Animated.Value(0), settle: new Animated.Value(0), op: new Animated.Value(1), h: new Animated.Value(b.h),
  })));

  // Clio: focused on the frozen stack (T2's size), then clio_unimpressed among the fallen books (§12.8 T2 → T5)
  const focusOp = useRef(new Animated.Value(1)).current;
  const focusScale = useRef(new Animated.Value(1)).current;
  const unOp = useRef(new Animated.Value(0)).current;
  const unScale = useRef(new Animated.Value(0.9)).current;
  const [unimpressed, setUnimpressed] = useState(false);
  const [hopKey, setHopKey] = useState(0);
  const { scale } = useShelf(shelfW, shelfBottom, reduceMotion);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)); };

  const popIn = () => {
    setUnimpressed(true);
    onClioPop?.();
    onToppled?.();
    if (reduceMotion) { unOp.setValue(1); unScale.setValue(1); return; }
    Animated.timing(unOp, { toValue: 1, duration: motion.fast, ...ND }).start();
    Animated.spring(unScale, { toValue: 1, ...motion.springPop, ...ND }).start(); // .9 → overshoot ~1.05 → 1
  };

  // topple on mount
  useEffect(() => {
    if (n === 0 || reduceMotion) {
      vals.forEach((v, i) => { v.p.setValue(fallOf(i) ? 1 : 0); v.op.setValue(fallOf(i) ? 1 : 0); v.h.setValue(BOOK_H); });
      focusOp.setValue(0);
      popIn();
      return;
    }
    const HOLD = 300;
    Animated.parallel([
      Animated.timing(focusOp, { toValue: 0, duration: 120, delay: HOLD, ...ND }),
      Animated.timing(focusScale, { toValue: 0.9, duration: 120, delay: HOLD, ...ND }),
    ]).start();
    vals.forEach((v, i) => {
      const f = fallOf(i);
      if (!f) { Animated.timing(v.op, { toValue: 0, duration: 300, delay: HOLD, ...ND }).start(); return; }
      const start = HOLD + fallen.indexOf(f) * 40;
      Animated.sequence([
        Animated.delay(start),
        Animated.timing(v.p, { toValue: 1, duration: 300, easing: ease(motion.easeIn), ...ND }),
        Animated.timing(v.settle, { toValue: 1, duration: 30, ...ND }),
        Animated.timing(v.settle, { toValue: 0, duration: 30, ...ND }),
      ]).start();
      if (stacked.books[i].h !== BOOK_H) {
        Animated.timing(v.h, { toValue: BOOK_H, duration: 300, delay: start, useNativeDriver: false }).start();
      }
      later(() => onBookFall?.(), start + 300);
    });
    later(popIn, HOLD + (fallen.length - 1) * 40 + 360);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // "it was a call": stand back up, bottom first, then Clio hops onto the top book
  useEffect(() => {
    if (!restore) return;
    if (reduceMotion) {
      vals.forEach((v, i) => { v.p.setValue(0); v.op.setValue(1); v.h.setValue(stacked.books[i].h); });
      unOp.setValue(0); focusOp.setValue(1); focusScale.setValue(1);
      later(() => onRestored?.(), 150);
      return;
    }
    Animated.timing(unOp, { toValue: 0, duration: 120, ...ND }).start();
    vals.forEach((v, i) => {
      const anims = [
        Animated.timing(v.p, { toValue: 0, duration: 320, delay: i * 40, easing: ease(motion.easeOut), ...ND }),
        Animated.timing(v.op, { toValue: 1, duration: 320, delay: i * 40, ...ND }),
      ];
      Animated.parallel(anims).start();
      Animated.timing(v.h, { toValue: stacked.books[i].h, duration: 320, delay: i * 40, useNativeDriver: false }).start();
    });
    later(() => {
      setHopKey((k) => k + 1);
      focusScale.setValue(0.9);
      Animated.parallel([
        Animated.timing(focusOp, { toValue: 1, duration: 120, ...ND }),
        Animated.spring(focusScale, { toValue: 1, ...motion.springPop, ...ND }),
      ]).start();
    }, 360);
    later(() => onRestored?.(), 600);
  }, [restore]); // eslint-disable-line react-hooks/exhaustive-deps

  const top = stacked.books[n - 1];
  const fw = clioSize.focus;
  const uw = clioSize.left;
  return (
    <View style={area === undefined ? { flex: 1 } : { height: area }} pointerEvents="none">
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: shelfBottom }}>
        <Shelf w={shelfW} color={palette[shelfColor]} scale={scale} />
        {stacked.books.map((b, i) => {
          const v = vals[i];
          const f = fallOf(i);
          const cx = f?.cx ?? b.x;
          const cyT = f ? -(f.cy - BOOK_H / 2) : -b.y;
          const sign = f && f.angle < 0 ? -1 : 1;
          const style = {
            opacity: v.op,
            transform: [
              { translateX: v.p.interpolate({ inputRange: [0, 1], outputRange: [b.x, cx] }) },
              { translateY: v.p.interpolate({ inputRange: [0, 1], outputRange: [-b.y, cyT] }) },
              { rotate: v.p.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${f?.angle ?? 0}deg`] }) },
              { rotate: v.settle.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${-sign * 2}deg`] }) },
            ],
          };
          return <Book key={i} b={b} palette={palette} style={style} h={v.h} />;
        })}
        {top ? (
          <Animated.View style={{
            position: 'absolute', bottom: border - feetInset(fw, 'focused'), left: '50%', marginLeft: -fw / 2,
            opacity: focusOp, transform: [{ translateX: top.x }, { translateY: -stacked.height }, { scale: focusScale }],
          }}>
            <ClioStage mood="focused" width={fw} tier="ambient" hopKey={hopKey} decorative={unimpressed && !restore} />
          </Animated.View>
        ) : null}
        {unimpressed ? (
          <Animated.View style={{
            position: 'absolute', bottom: border - feetInset(uw, 'unimpressed'), left: '50%', marginLeft: -uw / 2,
            opacity: unOp, transformOrigin: 'bottom', transform: [{ scale: unScale }],
          }}>
            <ClioStage mood="unimpressed" width={uw} tier="ambient" intro={!reduceMotion} />
          </Animated.View>
        ) : null}
      </View>
    </View>
  );
}
