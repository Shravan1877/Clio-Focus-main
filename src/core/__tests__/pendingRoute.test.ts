import { backActionFor, pendingKey, pendingRouteFor } from '../pendingRoute';
import type { Pending } from '../types';

const gaveUp: Pending = {
  screen: 'left', sessionId: 3, minutes: 0, books: 1, seed: 1000, leftAt: 1000, leavesToday: 0, line: 'x',
  excuseAvailable: false, gaveUp: true,
};

test('a new pending record is shown once', () => {
  expect(pendingRouteFor(gaveUp, '/', null)).toBe('/left');
  expect(pendingRouteFor(gaveUp, '/left', null)).toBeNull();
});

test('a page opened from T5 is not covered by the same T5 again (the wardrobe loop)', () => {
  const shown = pendingKey(gaveUp);
  expect(pendingRouteFor(gaveUp, '/wardrobe', shown)).toBeNull();
  expect(pendingRouteFor(gaveUp, '/stats', shown)).toBeNull();
});

test('the timer screen with the record still owed: T5 again (start would do nothing), so back must resolve it first', () => {
  expect(pendingRouteFor(gaveUp, '/', pendingKey(gaveUp))).toBe('/left');
});

test('the same record reloaded from the database keeps its key; a new round failing is a new record', () => {
  expect(pendingKey({ ...gaveUp })).toBe(pendingKey(gaveUp));
  const next = { ...gaveUp, sessionId: 4, seed: 9000 };
  expect(pendingRouteFor(next, '/', pendingKey(gaveUp))).toBe('/left');
  const againAfterExcuse = { ...gaveUp, leftAt: 5000 };   // same round, failed again after "it was a call"
  expect(pendingRouteFor(againAfterExcuse, '/', pendingKey(gaveUp))).toBe('/left');
});

test('no pending → nowhere; goal-won waits while T4 is open', () => {
  expect(pendingRouteFor(null, '/', null)).toBeNull();
  expect(pendingRouteFor({ screen: 'goal-won' }, '/done', null)).toBeNull();
  expect(pendingRouteFor({ screen: 'goal-won' }, '/', null)).toBe('/goal-won');
});

test("Android back: T5 → go again, T4 → next round, G2 and no record → the router's own back", () => {
  expect(backActionFor(gaveUp)).toBe('go-again');
  expect(backActionFor({ ...gaveUp, gaveUp: false, excuseAvailable: true })).toBe('go-again');
  const done: Pending = { screen: 'done', sessionId: 3, minutes: 25, books: 5, seed: 1, line: 'x', goalJustWon: false, showClionaLine: false };
  expect(backActionFor(done)).toBe('next-round');
  expect(backActionFor({ screen: 'goal-won' })).toBeNull();
  expect(backActionFor(null)).toBeNull();
});

test('once back resolved the record, the timer screen never pushes it again', () => {
  expect(pendingRouteFor(null, '/', pendingKey(gaveUp))).toBeNull();
});
