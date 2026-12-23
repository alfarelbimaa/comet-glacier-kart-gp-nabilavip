// Cometfall Slingshot GP — race constants, the eight racers and the items.
// Three circuits (aurora glacier, ember dusk, mint lagoon), one signature
// mechanic: you are the magenta kart with the gold number 7, seven rivals
// start ahead of you on the grid, and three laps decide who crosses the
// checkered arch first. Press 1/2/3 on the title card to pick a circuit.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const SEG_LEN = 200;          // world units per road segment
export const RUMBLE = 3;             // segments per rumble strip
export const ROAD_W = 1500;          // half-width of the road in world units
export const CAM_H = 1300;           // camera height above the road
export const CAM_DEPTH = 0.84;       // 1 / tan(fov/2)
export const DRAW_DIST = 110;        // segments drawn ahead
export const PLAYER_Z = CAM_H * CAM_DEPTH;
export const MAX_SPEED = SEG_LEN * 62;
export const OFFROAD_MAX = MAX_SPEED * 0.32;
export const TOTAL_LAPS = 3;
export const CENTRIFUGAL = 0.31;

export const RACERS = [
  { name: 'YOU',   body: '#ff2e88', dark: '#a11252', trim: '#ffd23f', helmet: '#ff2e88', number: '7' },
  { name: 'PIKO',  body: '#22c3ee', dark: '#0e6e8c', trim: '#ffffff', helmet: '#22c3ee', number: '3' },
  { name: 'NOVA',  body: '#7c4dff', dark: '#4527a0', trim: '#69f0ae', helmet: '#7c4dff', number: '9' },
  { name: 'BRAM',  body: '#ff8f1f', dark: '#b25a00', trim: '#263238', helmet: '#ff8f1f', number: '5' },
  { name: 'LUMI',  body: '#26e0a2', dark: '#0d7a57', trim: '#ffffff', helmet: '#26e0a2', number: '2' },
  { name: 'ORIN',  body: '#ffd23f', dark: '#b8860b', trim: '#ff2e88', helmet: '#ffd23f', number: '8' },
  { name: 'VESK',  body: '#e8f4ff', dark: '#7d9bb5', trim: '#22c3ee', helmet: '#e8f4ff', number: '4' },
  { name: 'TARA',  body: '#ff5252', dark: '#a31f1f', trim: '#ffd23f', helmet: '#ff5252', number: '6' },
];

// Items live in glowing orbs on the racing line. What you draw depends on
// where you run: leaders mostly get the shield, the back of the field
// draws boosts and star comets, so a race is never settled early.
export const ITEMS = {
  boost:  { id: 'boost',  label: 'COMET BOOST',   color: '#ffd23f', blurb: 'A comet tail shoves you forward' },
  shield: { id: 'shield', label: 'AURORA SHIELD', color: '#69f0ae', blurb: 'An aurora bubble guards your kart' },
  comet:  { id: 'comet',  label: 'STAR COMET',    color: '#22c3ee', blurb: 'A comet spins the rival ahead' },
  magnet: { id: 'magnet', label: 'TAIL MAGNET',   color: '#ff2e88', blurb: 'Item orbs fly to you for 6 seconds' },
  frost:  { id: 'frost',  label: 'FROST MINE',    color: '#b3e5fc', blurb: 'Drop a frost mine; a rival who hits it spins' },
};

export function drawItem(place, rand) {
  const r = rand();
  if (place <= 2) return r < 0.40 ? 'shield' : r < 0.65 ? 'frost' : r < 0.85 ? 'boost' : 'magnet';
  if (place <= 5) return r < 0.35 ? 'boost' : r < 0.60 ? 'comet' : r < 0.80 ? 'magnet' : 'shield';
  return r < 0.45 ? 'boost' : r < 0.75 ? 'comet' : r < 0.90 ? 'magnet' : 'frost';
}

// Three circuits, same comet-tail rules, different road and sky: the
// glacier is balanced, Ember Dusk is tighter and flatter (drift country),
// Mint Lagoon is faster with bigger hills. Layout scales bend the shared
// segment plan; palettes repaint sky, peaks, snowfield and road.
export const CIRCUITS = [
  {
    name: 'AURORA GLACIER', tag: 'balanced · aurora night',
    curveScale: 1.0, hillScale: 1.0, tailShift: 0,
    sky: ['#070b2e', '#14215e', '#2a2a7a', '#4a2a8a'],
    aurora: ['rgba(64,255,170,0.30)', 'rgba(64,200,255,0.22)', 'rgba(190,110,255,0.24)'],
    peaks: ['#232a63', '#2e3578'], caps: ['#8fb6e8', '#cfe6ff'],
    ground: ['#7fa8dd', '#b9d6f5', '#e3f1ff'],
    road: [
      { road: '#2b3a7d', edge: '#22c3ee', rumble: '#ff2e88', lane: 'rgba(255,255,255,0.85)' },
      { road: '#33438c', edge: '#69e6ff', rumble: '#ffffff', lane: null },
    ],
  },
  {
    name: 'EMBER DUSK', tag: 'tight curves · sunset',
    curveScale: 1.28, hillScale: 0.65, tailShift: 0.07,
    sky: ['#1d0b38', '#4a1458', '#93316b', '#e86a4e'],
    aurora: ['rgba(255,150,80,0.28)', 'rgba(255,80,140,0.20)', 'rgba(255,210,90,0.20)'],
    peaks: ['#3a1c52', '#57265e'], caps: ['#ffb37a', '#ffd9a8'],
    ground: ['#8a5a7d', '#c98a8a', '#f2c49b'],
    road: [
      { road: '#3d2456', edge: '#ffb03a', rumble: '#ff5252', lane: 'rgba(255,240,220,0.9)' },
      { road: '#4a2c66', edge: '#ffd23f', rumble: '#fff3e0', lane: null },
    ],
  },
  {
    name: 'MINT LAGOON', tag: 'big hills · teal dawn',
    curveScale: 0.82, hillScale: 1.35, tailShift: -0.06,
    sky: ['#04263b', '#0a4a5e', '#0f7a7a', '#3ec6a7'],
    aurora: ['rgba(80,255,210,0.30)', 'rgba(120,240,255,0.24)', 'rgba(255,255,170,0.18)'],
    peaks: ['#0b3d54', '#11586b'], caps: ['#a8f0dc', '#e0fff4'],
    ground: ['#5fb8a6', '#9fe0cc', '#dcfff2'],
    road: [
      { road: '#14425e', edge: '#3ef2c0', rumble: '#ffd23f', lane: 'rgba(255,255,255,0.85)' },
      { road: '#1a5273', edge: '#8ffce0', rumble: '#ffffff', lane: null },
    ],
  },
];

export const PLACE_LABEL = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];

// The circuit in words, for the title card and the dossier outline.
export const TRACK_NOTES = [
  'Three circuits — Aurora Glacier (balanced), Ember Dusk (tight sunset curves), Mint Lagoon (big teal hills); press 1/2/3 to pick',
  'Aurora Straight — the checkered arch, the grid, the first tail ribbon',
  'Comet Tail ribbons — gold strips that wander lane to lane; ride one whole to slingshot',
  'Crystal Chicane — ice shards crowd both verges',
  'Comet Climb — the road rises toward the falling comet',
  'Pinefall Bend — a long left sweeper through dark pines',
  'Glacier Dip — down into the blue ice bowl, orbs on the line',
  'Aurora Straight again — lap counter ticks, arch overhead',
];
