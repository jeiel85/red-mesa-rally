// Best-time record checks. Run from the repo root: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readBest, makeBest, bestKey, STAGE_GEN_VERSION } from '../src/records.js';

test('records saved by 1.0.0 (no generator field) still count for generator 1', () => {
  assert.deepEqual(readBest({ time: 123.4, splits: [40.1, 80.2] }, 1), { time: 123.4, splits: [40.1, 80.2] });
});

test('a record from another generator version is ignored', () => {
  assert.equal(readBest(makeBest(100, [30], 1), 2), null);
  assert.equal(readBest({ time: 100, splits: [] }, 2), null);
  assert.deepEqual(readBest(makeBest(100, [30], 2), 2), { time: 100, splits: [30] });
});

test('malformed records read as no record, so a new time can replace them', () => {
  for (const raw of [null, undefined, 'abc', 42, [], {}, { time: null }, { time: '61.2' }, { time: NaN }, { time: -5 }, { time: 0 }]) {
    assert.equal(readBest(raw), null, JSON.stringify(raw));
  }
});

test('bad split entries are dropped individually', () => {
  assert.deepEqual(readBest({ time: 90, splits: [30, 'x', null, 70] }), { time: 90, splits: [30, null, null, 70] });
  assert.deepEqual(readBest({ time: 90, splits: 'nope' }), { time: 90, splits: [] });
});

test('makeBest stamps the current generator and copies the splits', () => {
  const splits = [10, 20];
  const rec = makeBest(55, splits);
  splits.push(30);
  assert.deepEqual(rec, { gen: STAGE_GEN_VERSION, time: 55, splits: [10, 20] });
  assert.deepEqual(readBest(JSON.parse(JSON.stringify(rec))), { time: 55, splits: [10, 20] });
});

test('storage keys stay compatible with 1.0.0', () => {
  assert.equal(bestKey('canyon-run', 'race'), 'rmr.best.canyon-run.race');
});
