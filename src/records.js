// Best-time records kept in localStorage. A time only means something on the exact road it
// was driven on, so each record carries the stage generator version and is ignored once the
// generator changes. Bump STAGE_GEN_VERSION whenever a seed builds a different road or
// different split points (see Stage in track.js).
export const STAGE_GEN_VERSION = 1;

export const bestKey = (stageId, mode) => `rmr.best.${stageId}.${mode}`;

const isTime = (t) => typeof t === 'number' && Number.isFinite(t) && t > 0;

// The stored value as a usable record ({ time, splits }), or null when it is missing, was
// made by another generator version or is malformed (hand-edited, truncated, old format).
export function readBest(raw, version = STAGE_GEN_VERSION) {
  if (!raw || typeof raw !== 'object') return null;
  // records saved before the field existed come from generator 1
  const gen = raw.gen === undefined ? 1 : raw.gen;
  if (gen !== version || !isTime(raw.time)) return null;
  const splits = Array.isArray(raw.splits) ? raw.splits.map((t) => (isTime(t) ? t : null)) : [];
  return { time: raw.time, splits };
}

export function makeBest(time, splits, version = STAGE_GEN_VERSION) {
  return { gen: version, time, splits: splits.slice() };
}
