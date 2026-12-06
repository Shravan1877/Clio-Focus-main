// Bottom sheet (DESIGN §10.21, mockup T6): RN Modal. Scrim fades in 200 ms; the panel comes up with
// springSheet and leaves in 220 ms easeIn; it follows a drag and closes past 30% of its height or 800 dp/s;
// tapping the scrim closes it. Panel: bg, top radius 18, 2 line top border, padding 10/24/44, gap 18; handle 40×5.
// The menu sheet (mockup T7) uses bottom 40 and no gap, with 12 under the handle. Reduce motion: 200 ms fade.
import { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Keyboard, Modal, PanResponder, Pressable, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReduceMotion } from '../clio/useReduceMotion';
import { border, motion, pad, radius, usePalette } from '../theme';

const ease = (b: readonly number[]) => Easing.bezier(b[0], b[1], b[2], b[3]);
// A drag starts past Android's touch slop (~8 dp), not before: at 4 dp a tap that drifted a little was taken from the
// option row (its press cancelled), so picking e.g. a focus length silently did nothing.
const DRAG_START = 12;

export function Sheet({ visible, onClose, children, bottom = pad.ctaBottom, gap = 18, handleGap = 0, onClosed, keyboard }: {
  visible: boolean; onClose: () => void; children: ReactNode; bottom?: number; gap?: number; handleGap?: number;
  onClosed?: () => void;  // after the close animation (pages open after the sheet is gone, DESIGN §12.7)
  keyboard?: boolean;     // a text field inside: the panel rides above the keyboard and never passes the status bar
}) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const win = useWindowDimensions();
  const [kb, setKb] = useState(0);
  useEffect(() => {
    if (!keyboard) return;
    const show = Keyboard.addListener('keyboardDidShow', (e) => setKb(e.endCoordinates.height));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKb(0));
    return () => { show.remove(); hide.remove(); };
  }, [keyboard]);
  const reduceMotion = useReduceMotion();
  const onClosedRef = useRef(onClosed);
  onClosedRef.current = onClosed;
  const [mounted, setMounted] = useState(visible);
  const [h, setH] = useState(600);
  const y = useRef(new Animated.Value(1000)).current;
  const scrim = useRef(new Animated.Value(0)).current;
  const hRef = useRef(h);
  hRef.current = h;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      if (reduceMotion) {
        y.setValue(0);
        scrim.setValue(0);
        Animated.timing(scrim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
        return;
      }
      y.setValue(hRef.current);
      Animated.parallel([
        Animated.timing(scrim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(y, { toValue: 0, ...motion.springSheet, useNativeDriver: true }),
      ]).start();
    } else if (mounted) {
      const done = () => { setMounted(false); onClosedRef.current?.(); };
      if (reduceMotion) {
        Animated.timing(scrim, { toValue: 0, duration: 200, useNativeDriver: true }).start(done);
        return;
      }
      Animated.parallel([
        Animated.timing(scrim, { toValue: 0, duration: 220, easing: ease(motion.easeIn), useNativeDriver: true }),
        Animated.timing(y, { toValue: hRef.current, duration: 220, easing: ease(motion.easeIn), useNativeDriver: true }),
      ]).start(done);
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dy > DRAG_START && Math.abs(g.dy) > Math.abs(g.dx),
    onPanResponderMove: (_, g) => y.setValue(Math.max(0, g.dy)),
    onPanResponderRelease: (_, g) => {
      if (g.dy > hRef.current * 0.3 || g.vy > 0.8) onCloseRef.current();
      else Animated.spring(y, { toValue: 0, ...motion.springSheet, useNativeDriver: true }).start();
    },
  })).current;

  if (!mounted) return null;
  return (
    <Modal transparent visible statusBarTranslucent navigationBarTranslucent onRequestClose={onClose} animationType="none">
      <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: palette.scrim, opacity: scrim }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityRole="button" />
      </Animated.View>
      <Animated.View
        {...pan.panHandlers}
        onLayout={(e) => setH(e.nativeEvent.layout.height)}
        style={{
          position: 'absolute', left: 0, right: 0, bottom: kb, backgroundColor: palette.bg,
          maxHeight: keyboard ? win.height - insets.top - kb : undefined,
          borderTopWidth: border, borderColor: palette.line, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg,
          paddingTop: pad.sheetTop, paddingHorizontal: pad.sheet, paddingBottom: bottom, gap,
          opacity: reduceMotion ? scrim : 1, transform: [{ translateY: y }],
        }}
      >
        <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: radius.mini, backgroundColor: palette.lineStrong, marginBottom: handleGap }} />
        {children}
      </Animated.View>
    </Modal>
  );
}
