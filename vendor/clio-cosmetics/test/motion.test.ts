import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MOTION_PRESETS } from '../src/catalog/types';
import { getBundledCatalog } from '../src/catalog';
import { idlePose, LOOP_MS, presetPose } from '../src/render/motionMath';

const steps = Array.from({ length: 201 }, (_, i) => i / 200);
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

test('every preset and the idle start and end at rest, so loops are seamless', () => {
  for (const preset of MOTION_PRESETS) {
    for (const t of [0, 1]) {
      const p = presetPose(preset, t);
      assert.ok(near(p.x, 0) && near(p.y, 0) && near(p.rotate, 0), `${preset} at t=${t}: ${JSON.stringify(p)}`);
    }
  }
  for (const t of [0, 1]) {
    const p = idlePose(t);
    assert.ok(near(p.y, 0) && near(p.scaleX, 1) && near(p.scaleY, 1));
  }
});

test('motion stays small and calm (brand rule)', () => {
  for (const preset of MOTION_PRESETS) {
    for (const t of steps) {
      const p = presetPose(preset, t);
      assert.ok(Math.abs(p.x) <= 12 && Math.abs(p.y) <= 6, `${preset} moves too far at t=${t}`);
      assert.ok(Math.abs(p.rotate) <= 4, `${preset} rotates too far at t=${t}`);
    }
  }
  for (const t of steps) {
    const p = idlePose(t);
    assert.ok(Math.abs(p.y) <= 4 && Math.abs(1 - p.scaleY) <= 0.02 && Math.abs(1 - p.scaleX) <= 0.02);
  }
  for (const ms of Object.values(LOOP_MS)) assert.ok(ms >= 2500, 'loops are slow (at least 2.5 s)');
});

test('shift rests most of the loop and nudges only near the end', () => {
  const moving = steps.filter((t) => Math.abs(presetPose('shift', t).x) > 0.01);
  assert.ok(moving.length / steps.length < 0.35);
  assert.ok(moving.every((t) => t > 0.7));
});

test('every code_loop item has a preset; other items have none', () => {
  for (const item of getBundledCatalog().catalog.items) {
    if (item.motion === 'code_loop') assert.ok(item.motion_preset, `${item.id} has no motion_preset`);
    else assert.equal(item.motion_preset, undefined, `${item.id} isn't code_loop but has a preset`);
  }
  const preset = (id: string) => getBundledCatalog().byId.get(id)?.motion_preset;
  assert.equal(preset('pet_pet_rock'), 'shift');
  assert.equal(preset('prop_orbiting_moons'), 'orbit');
});
