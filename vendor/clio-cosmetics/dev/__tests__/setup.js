// Native modules don't exist off the phone: stand-ins for the render tests.

jest.mock('lottie-react-native', () => {
  const { View } = require('react-native');
  const React = require('react');
  const LottieView = React.forwardRef((props, ref) => {
    React.useImperativeHandle(ref, () => ({ play() {}, pause() {}, resume() {}, reset() {} }));
    return React.createElement(View, { ...props, testID: 'lottie' });
  });
  return { __esModule: true, default: LottieView };
});

// Only the parts of Reanimated the kit uses. Animated styles are computed once, at rest,
// which also checks the style functions don't throw. (The motion shapes themselves are
// tested in ../test/motion.test.ts.)
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  const React = require('react');
  const AnimatedView = React.forwardRef((props, ref) => React.createElement(View, { ...props, ref }));
  return {
    __esModule: true,
    default: { View: AnimatedView },
    useSharedValue: (v) => React.useRef({ value: v }).current,
    useAnimatedStyle: (fn) => fn(),
    useReducedMotion: () => false,
    withRepeat: (a) => a,
    withTiming: (to) => to,
    cancelAnimation: () => {},
    Easing: { linear: (t) => t, cubic: (t) => t * t * t, out: (f) => (t) => 1 - f(1 - t) },
  };
});

// The phone's database: expo-sqlite's API on top of Node's built-in SQLite, a fresh
// in-memory database each time it's opened, so the screens run against the real kit.
jest.mock('expo-sqlite', () => {
  const { DatabaseSync } = require('node:sqlite');
  const plain = (r) => (r ? { ...r } : null);
  return {
    openDatabaseAsync: async () => {
      const db = new DatabaseSync(':memory:');
      return {
        execAsync: async (sql) => db.exec(sql),
        runAsync: async (sql, params = []) => db.prepare(sql).run(...params),
        getFirstAsync: async (sql, params = []) => plain(db.prepare(sql).get(...params)),
        getAllAsync: async (sql, params = []) => db.prepare(sql).all(...params).map(plain),
        closeAsync: async () => db.close(),
      };
    },
    deleteDatabaseAsync: async () => {},
  };
});
let mockUuidCount = 0;
jest.mock('expo-crypto', () => ({
  randomUUID: () => `00000000-0000-4000-8000-${String(++mockUuidCount).padStart(12, '0')}`,
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  digest: async () => new ArrayBuffer(32),
}));
jest.mock('expo-file-system', () => ({
  Paths: { document: 'file:///doc' },
  Directory: class { create() {} },
  File: class { get exists() { return false; } async bytes() { return new Uint8Array(); } async write() {} },
}));
jest.mock('expo-font', () => ({ useFonts: () => [true] }));

// No network in tests: every download fails, like airplane mode.
global.fetch = () => Promise.reject(new Error('offline in tests'));
