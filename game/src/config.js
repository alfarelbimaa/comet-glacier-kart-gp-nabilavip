// Cometfall Slingshot GP — race constants, the eight racers and the items.
// One glacier circuit under an aurora sky: you are the magenta kart with
// the gold number 7, seven rivals start ahead of you on the grid, and
// three laps decide who crosses the checkered arch first.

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
};

export function drawItem(place, rand) {
  const r = rand();
  if (place <= 2) return r < 0.55 ? 'shield' : r < 0.85 ? 'boost' : 'comet';
  if (place <= 5) return r < 0.45 ? 'boost' : r < 0.75 ? 'comet' : 'shield';
  return r < 0.55 ? 'boost' : r < 0.9 ? 'comet' : 'shield';
}

export const PLACE_LABEL = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];

// The circuit in words, for the title card and the dossier outline.
export const TRACK_NOTES = [
  'Aurora Straight — the checkered arch, the grid, the first tail ribbon',
  'Comet Tail ribbons — gold strips that wander lane to lane; ride one whole to slingshot',
  'Crystal Chicane — ice shards crowd both verges',
  'Comet Climb — the road rises toward the falling comet',
  'Pinefall Bend — a long left sweeper through dark pines',
  'Glacier Dip — down into the blue ice bowl, orbs on the line',
  'Aurora Straight again — lap counter ticks, arch overhead',
];
