// The glacier circuit: a loop of road segments with curves and hills,
// roadside crystals and pines, item orbs on the racing line, and the
// start/finish arch at segment zero. Pure data — the renderer projects it.

import { SEG_LEN, RUMBLE, CIRCUITS } from './config.js';

const CURVE = { NONE: 0, EASY: 2, MEDIUM: 4, HARD: 6 };
const HILL = { NONE: 0, LOW: 6, MEDIUM: 12, HIGH: 20 };

function lastY(segments) {
  return segments.length === 0 ? 0 : segments[segments.length - 1].p2.world.y;
}

function addSegment(segments, curve, y) {
  const n = segments.length;
  segments.push({
    index: n,
    curve,
    p1: { world: { x: 0, y: lastY(segments), z: n * SEG_LEN }, camera: {}, screen: {} },
    p2: { world: { x: 0, y, z: (n + 1) * SEG_LEN }, camera: {}, screen: {} },
    sprites: [],
    orb: null,          // lane offset (-0.6..0.6) when an item orb floats here
    tail: null,         // lane centre of the comet-tail ribbon, when it lies here
    orbTakenAt: -1e9,   // race clock when the orb was last picked up
    color: Math.floor(n / RUMBLE) % 2,
    fog: 0,
    clip: 0,
    looped: false,
  });
}

function easeInOut(a, b, t) { return a + (b - a) * (-Math.cos(t * Math.PI) / 2 + 0.5); }

function addRoad(segments, enter, hold, leave, curve, hill) {
  const startY = lastY(segments);
  const endY = startY + hill * SEG_LEN;
  const total = enter + hold + leave;
  for (let n = 0; n < enter; n++) addSegment(segments, easeInOut(0, curve, n / enter), easeInOut(startY, endY, n / total));
  for (let n = 0; n < hold; n++) addSegment(segments, curve, easeInOut(startY, endY, (enter + n) / total));
  for (let n = 0; n < leave; n++) addSegment(segments, easeInOut(curve, 0, n / leave), easeInOut(startY, endY, (enter + hold + n) / total));
}

function addStraight(segments, n = 25) { addRoad(segments, n, n, n, CURVE.NONE, HILL.NONE); }
function addCurve(segments, n, curve, hill) { addRoad(segments, n, n, n, curve, hill); }
function addHill(segments, n, hill) { addRoad(segments, n, n, n, CURVE.NONE, hill); }

export function buildTrack(circuitIndex = 0) {
  const circuit = CIRCUITS[circuitIndex] || CIRCUITS[0];
  const segments = [];
  addStraight(segments, 22);                       // Aurora Straight (grid + arch)
  addCurve(segments, 26, CURVE.MEDIUM, HILL.LOW);  // Crystal Chicane right
  addCurve(segments, 26, -CURVE.MEDIUM, HILL.LOW); // chicane back left
  addHill(segments, 24, HILL.HIGH);                // Comet Climb
  addCurve(segments, 30, CURVE.EASY, -HILL.MEDIUM);
  addCurve(segments, 34, -CURVE.HARD, HILL.NONE);  // Pinefall Bend, long left
  addHill(segments, 22, -HILL.HIGH);               // Glacier Dip
  addCurve(segments, 26, CURVE.HARD, HILL.LOW);
  addCurve(segments, 24, -CURVE.EASY, HILL.MEDIUM);
  addStraight(segments, 20);
  addCurve(segments, 22, CURVE.MEDIUM, -HILL.LOW);
  addHill(segments, 20, HILL.MEDIUM);
  addCurve(segments, 30, -CURVE.MEDIUM, HILL.NONE);  // Aurora Falls sweeper
  addHill(segments, 24, -HILL.MEDIUM);
  addCurve(segments, 26, CURVE.HARD, HILL.LOW);      // Shard Hairpin
  addStraight(segments, 18);
  addCurve(segments, 28, -CURVE.EASY, HILL.HIGH);
  addCurve(segments, 24, CURVE.MEDIUM, -HILL.HIGH);
  addHill(segments, 20, HILL.LOW);
  // Close the loop: ease the height back to the start line's level.
  const total = segments.length;
  const drop = lastY(segments);
  for (let n = 0; n < 70; n++) {
    addSegment(segments, easeInOut(CURVE.EASY, 0, n / 70), easeInOut(drop, 0, (n + 1) / 70));
  }
  void total;

  // Bend the shared plan into this circuit: Ember Dusk corners harder
  // and runs flatter, Mint Lagoon opens the curves and raises the hills.
  for (const seg of segments) {
    seg.curve *= circuit.curveScale;
    seg.p1.world.y *= circuit.hillScale;
    seg.p2.world.y *= circuit.hillScale;
  }

  const trackLength = segments.length * SEG_LEN;

  // Roadside dressing: ice crystals near the chicane and dip, pines on the
  // bend, aurora lanterns down the straight. Deterministic by segment.
  for (let n = 0; n < segments.length; n++) {
    const seg = segments[n];
    const side = n % 2 === 0 ? -1 : 1;
    if (n % 5 === 0) seg.sprites.push({ kind: 'crystal', offset: side * (2.1 + (n % 7) * 0.22), scale: 0.9 + (n % 5) * 0.16 });
    if (n % 7 === 3) seg.sprites.push({ kind: 'pine', offset: -side * (2.6 + (n % 4) * 0.3), scale: 1 + (n % 3) * 0.2 });
    if (n % 11 === 0) seg.sprites.push({ kind: 'lantern', offset: side * 1.55, scale: 1 });
    if (n % 13 === 6) seg.sprites.push({ kind: 'snowman', offset: -side * 2.2, scale: 0.8 });
  }

  // Item orbs: rows of three across the road at five points of the lap,
  // so the whole field can grab one without leaving the racing line.
  const orbRows = [0.10, 0.30, 0.50, 0.68, 0.86, 0.992];
  for (const frac of orbRows) {
    const base = Math.floor(frac * segments.length);
    [-0.55, 0, 0.55].forEach((lane, i) => {
      segments[(base + i * 2) % segments.length].orb = lane;
    });
  }

  // The comet's tail: five golden ribbons lie across the road each lap,
  // each one wandering from lane to lane as it runs. Ride inside a ribbon
  // and the slingshot meter charges; ride a whole ribbon and it fires.
  // The ribbons sit on the fast sections, so the brave line is the tail.
  const tailZones = [
    { at: 0.15, lane: -0.35 }, { at: 0.33, lane: 0.30 },
    { at: 0.52, lane: -0.20 }, { at: 0.70, lane: 0.40 },
    { at: 0.88, lane: -0.30 },
  ];
  for (const zone of tailZones) {
    const base = Math.floor(((zone.at + circuit.tailShift + 1) % 1) * segments.length);
    for (let i = 0; i < 52; i++) {
      const seg = segments[(base + i) % segments.length];
      seg.tail = zone.lane + Math.sin((i / 52) * Math.PI * 1.6) * 0.38;
    }
  }

  // The start/finish straight wears checkered paint.
  for (let n = 0; n < RUMBLE; n++) segments[n].color = 2;

  return { segments, trackLength };
}

export function findSegment(track, z) {
  const n = track.segments.length;
  const idx = Math.floor(z / SEG_LEN) % n;
  return track.segments[(idx + n) % n];
}

export function wrapZ(track, z) {
  const len = track.trackLength;
  return ((z % len) + len) % len;
}

// Distance from a to b going forward around the loop, in world units.
export function forwardGap(track, fromZ, toZ) {
  return wrapZ(track, toZ - fromZ);
}
