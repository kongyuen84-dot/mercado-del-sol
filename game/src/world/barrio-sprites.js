/**
 * Mercado del Sol — Barrio del Sol 16-Bit Top-Down Pixel Sprite Bakery
 * Pure static ES module, zero external images or CDN dependencies.
 * Matches the warm Mediterranean 16-bit palette & #2b1810 dark espresso outlines
 * from game/src/render/pixel-sprites.js.
 *
 * Includes:
 * - Customizable 4-direction animated 16x20 pixel player avatar (4 skins, 4 hairstyles, 4 hair colors, 5 shirts)
 * - 18 top-down 16x16 ground & Andalusian building facade tiles
 * - 14 signature Barrio plaza props (animated 32x32 fountain, 48x32 tapas stall, orange/olive trees, benches, lamps, etc.)
 * - Lazy offscreen canvas baking & caching with imageSmoothingEnabled = false
 */

import { PIXEL_PALETTE } from '../render/pixel-sprites.js';

// ============================================================================
// 1. AVATAR CUSTOMIZATION PRESETS
// ============================================================================

export const AVATAR_SKIN_TONES = Object.freeze([
  Object.freeze({ id: 'fair',   label: 'Fair',   shadow: '#d9a384', base: '#f4c7ab', light: '#ffe3cf', blush: '#eb7d73' }),
  Object.freeze({ id: 'olive',  label: 'Olive',  shadow: '#bf8b67', base: '#e2b18a', light: '#f6cfa9', blush: '#e6786b' }),
  Object.freeze({ id: 'tan',    label: 'Tan',    shadow: '#9e6840', base: '#c78a59', light: '#e0ab79', blush: '#d96f5e' }),
  Object.freeze({ id: 'bronze', label: 'Bronze', shadow: '#693e25', base: '#8f5838', light: '#b57a54', blush: '#b8564b' }),
]);

export const AVATAR_HAIR_STYLES = Object.freeze(['short', 'wavy', 'bun', 'cap']);

export const AVATAR_HAIR_COLORS = Object.freeze([
  Object.freeze({ id: 'espresso',   label: 'Espresso',   dark: '#24150e', base: '#472a1c', light: '#6e4530' }),
  Object.freeze({ id: 'chestnut',   label: 'Chestnut',   dark: '#4f2718', base: '#7d4229', light: '#ad6340' }),
  Object.freeze({ id: 'gold',       label: 'Sunlit Gold', dark: '#9e6618', base: '#d99b2e', light: '#f7cc63' }),
  Object.freeze({ id: 'terracotta', label: 'Terracotta', dark: '#752219', base: '#b53c28', light: '#e06346' }),
]);

export const AVATAR_SHIRT_COLORS = Object.freeze([
  Object.freeze({ id: 'cobalt',     label: 'Cobalt',     dark: '#122f59', base: '#1d4e89', light: '#4b8bd1' }),
  Object.freeze({ id: 'terracotta', label: 'Terracotta', dark: '#8c2b1d', base: '#c84b31', light: '#e87754' }),
  Object.freeze({ id: 'olive',      label: 'Olive',      dark: '#2c4a20', base: '#5a7d3a', light: '#88b04b' }),
  Object.freeze({ id: 'ochre',      label: 'Ochre',      dark: '#9e6216', base: '#e0a028', light: '#fad061' }),
  Object.freeze({ id: 'plum',       label: 'Plum',       dark: '#42264f', base: '#6d457d', light: '#9d6db0' }),
]);

// ============================================================================
// 2. SHARED MEDITERRANEAN PIXEL PALETTE MAP
// ============================================================================

const BARRIO_COLORS = Object.freeze({
  '.': null,
  ' ': null,
  // Outlines & soft shadow
  'k': PIXEL_PALETTE.outline,       // #2b1810 espresso outline
  'K': PIXEL_PALETTE.outlineSoft,   // #4a2c1e warm inner outline
  'u': PIXEL_PALETTE.outlineBlue,   // #182945 deep cobalt outline
  '_': 'rgba(43, 24, 16, 0.24)',    // subtle pixel ground shadow
  // Creams / Limestone / Stucco
  'w': '#ffffff',
  'W': '#fff5df', // warm sunlit cream
  'c': '#ede0c8', // warm limestone light
  'C': '#d4c1a3', // limestone mid
  'd': '#b39d7d', // limestone mortar / shade
  'D': '#8f795d', // deep stone shadow
  // Cobblestones (warm sandstone/slate)
  's': '#c9b396', // sunlit cobble top
  'S': '#a89074', // cobble mid
  'r': '#826c55', // cobble shadow
  'R': '#5e4b3a', // deep cobble crevice
  // Terracotta & Clay Roofs
  't': '#85281a', // terracotta deep
  'T': '#c84b31', // terracotta primary
  'a': '#e46f4a', // terracotta sunlit
  'A': '#f7a57c', // terracotta highlight
  // Gold / Ochre / Sunlit Lights
  'y': '#9e6216', // ochre dark
  'Y': '#d68c24', // ochre amber
  'g': '#f4b942', // sunlit gold
  'G': '#ffe07d', // warm gold glow
  'L': '#fff6c7', // bright lantern cream
  // Cobalt / Talavera / Water
  'b': '#122f59', // deep cobalt
  'B': '#1d4e89', // talavera cobalt
  'z': '#3176bd', // cerulean water
  'Z': '#5db3e8', // sunlit fountain blue
  'i': '#a6e5fa', // water splash cyan
  'I': '#e3f9ff', // bright foam highlight
  // Greens / Foliage / Grass / Olive
  'v': '#27451d', // deep leaf shadow
  'V': '#476e2c', // foliage mid-dark
  'l': '#699438', // mediterranean grass / leaf
  'h': '#8eb84c', // sunlit grass / leaf bright
  'H': '#bdd96c', // bright sunlit leaf tip
  // Silvery Olive Tree Sage
  'q': '#4b6344', // sage shadow
  'Q': '#739166', // sage mid
  'j': '#9db88a', // sage sunlit
  'J': '#c7dbb5', // sage highlight
  // Woods / Bark / Doors / Benches
  'n': '#472515', // dark wood / iron shadow
  'N': '#754123', // rich wood
  'm': '#a36135', // sunlit oak wood
  'M': '#cf8e57', // wood bevel highlight
  'p': '#ebb986', // pale wood / paper
  // Oranges / Bougainvillea / Accents
  'o': '#c24e0a', // orange dark
  'O': '#f77f00', // bright Andalusian orange
  'e': '#e64545', // bright red awning/cloth
  'E': '#b82530', // deep red awning/cloth
  'f': '#b81d5c', // bougainvillea shadow
  'F': '#e33b7a', // bougainvillea vibrant
  'P': '#ff85b3', // bougainvillea highlight
  // Iron / Lamp Posts
  '0': '#1f1b1a', // wrought iron dark
  '1': '#38312f', // wrought iron mid
  '2': '#5c524f', // wrought iron highlight
  // Warm glow halo (night lamp)
  'x': 'rgba(255, 224, 125, 0.22)',
  'X': 'rgba(255, 224, 125, 0.45)',
});

// ============================================================================
// 3. GROUND & BUILDING FACADE TILES (16×16)
// ============================================================================

const TILE_GRIDS = {
  // Warm Andalusian cobblestone lane A (16×16)
  cobble_a: [
    'RsSSsRRsSSsRRsSR',
    'sSSSSrsSSSSrsSSr',
    'sSSSrrsSSSrrsSSr',
    'RrrrrRRrrrrRRrrR',
    'RRsSSsRRsSSsRRsS',
    'rsSSSSrsSSSSrsSS',
    'rrsSSrrrsSSrrrsS',
    'rRRrrRRRrrrrRRRR',
    'RsSSsRRsSSsRRsSR',
    'sSSSSrsSSSSrsSSr',
    'sSSrrrsSSSrrsSSr',
    'RrrrRRRrrrrRRrrR',
    'RRsSSsRRsSSsRRsS',
    'rsSSSSrsSSSSrsSS',
    'rrsSSrrrsSSrrrsS',
    'rRRrrrRRrrrrRRrR',
  ],

  // Cobblestone lane B with subtle moss & sunlit highlight variation (16×16)
  cobble_b: [
    'RsSSsRRsSSsRRsSR',
    'sSWSSrsSSSSrsSSr',
    'sSSSrrsSSSrrsSSr',
    'RrrlrRRrrrrRRrrR',
    'RRsSSsRRsSSsRRsS',
    'rsSSSSrsSWSSrsSS',
    'rrsSSrrrsSSrrrsS',
    'rRRrrRRRrrrRRRRr',
    'RsSSsRRsSSsRRsSR',
    'sSSSSrsSSSSrsSSr',
    'sSSrrrsSSSrrsSSr',
    'RrrrRRRrrlrRRrrR',
    'RRsSSsRRsSSsRRsS',
    'rsSWSSrsSSSSrsSS',
    'rrsSSrrrsSSrrrsS',
    'rRRrrrRRrrrrRRrR',
  ],

  // Sun-bleached plaza limestone flagstone A (16×16)
  plaza_stone_a: [
    'dccccccccccccccd',
    'cWccccccccccccCd',
    'cWccccccccccccCd',
    'cWcccccCccccccCd',
    'cWccccccccccccCd',
    'cWccccccccccccCd',
    'cCCCCCCCCCCCCCCd',
    'dddddddddddddddd',
    'cccccccdcccccccc',
    'ccccccCdWccccccc',
    'ccccccCdWccccccc',
    'ccCcccCdWccccccc',
    'ccccccCdWccccCcc',
    'ccccccCdWccccccc',
    'CCCCCCcdCCCCCCCC',
    'dddddddddddddddd',
  ],

  // Plaza limestone flagstone B with subtle warm speckle (16×16)
  plaza_stone_b: [
    'dccccccccccccccd',
    'cWccccccccWcccCd',
    'cWccccccccccccCd',
    'cWccccccccccccCd',
    'cWcccCccccCcccCd',
    'cWccccccccccccCd',
    'cCCCCCCCCCCCCCCd',
    'dddddddddddddddd',
    'cccccccdcccccccc',
    'ccccccCdWccccccc',
    'ccccccCdWccWcccc',
    'ccccccCdWccccccc',
    'ccccccCdWccccccc',
    'ccccCcCdWccccccc',
    'CCCCCCcdCCCCCCCC',
    'dddddddddddddddd',
  ],

  // Ornate Andalusian Talavera mosaic plaza floor tile (16×16)
  talavera_floor: [
    'BBBBBBBBBBBBBBBB',
    'BWWWWWWBBWWWWWWB',
    'BWzWWzBBBBzWWzWB',
    'BWWzzBWWWWBzzWWB',
    'BWWzBWWggWWBzWWB',
    'BWWBWWgGGgWWBWWB',
    'BWBWWgGwwGgWWBWB',
    'BBWWgGwBBwGgWWBB',
    'BBWWgGwBBwGgWWBB',
    'BWBWWgGwwGgWWBWB',
    'BWWBWWgGGgWWBWWB',
    'BWWzBWWggWWBzWWB',
    'BWWzzBWWWWBzzWWB',
    'BWzWWzBBBBzWWzWB',
    'BWWWWWWBBWWWWWWB',
    'BBBBBBBBBBBBBBBB',
  ],

  // Mediterranean sunlit plaza grass A (16×16)
  grass_a: [
    'llllhlllllllVlll',
    'lllHhlVllllllhll',
    'llllhlllllllhHll',
    'llVlllllllllllVl',
    'llllllllhlllllll',
    'lVlllllhHlllllll',
    'llllllVlllllllll',
    'llllllllllllhlll',
    'lllVlllllllHhlVl',
    'llllllllllllhlll',
    'llllhllllVllllll',
    'lllhHlllllllllll',
    'llllVllllllVllll',
    'llllllllhlllllll',
    'lVlllllhHlllllll',
    'llllllllllllVlll',
  ],

  // Mediterranean grass with marigolds, daisies & bougainvillea petals (16×16)
  grass_flower: [
    'llllhlllllllVlll',
    'lllHhlVllggllhll',
    'llllhlllgGgllHll',
    'llVllllllgglllVl',
    'llllllllhlllllll',
    'lVllWllhHlllllll',
    'lllWgWllllllllll',
    'llllWlllllllPlll',
    'lllVlllllllPFPll',
    'llllllllllllPlll',
    'llllhllllVllllll',
    'lllhHlllllllllll',
    'llllVllggllVllll',
    'llllllgGglllllll',
    'lVlllllgglllllll',
    'llllllllllllVlll',
  ],

  // Road edge transition into warm plaza sand/expansion border (16×16)
  road_edge: [
    'RsSSsRRsSSsRRsSR',
    'sSSSSrsSSSSrsSSr',
    'sSSrrrsSSSrrsSSr',
    'RrrrrRRrrrrRRrrR',
    'ddCddddCdddCdddd',
    'dCCCCCCcCCCCCCCC',
    'cCccccccccccccCc',
    'ccccccccWccccccc',
    'ccccCcccccccCccc',
    'cccccccccccccccc',
    'cCccccWcccccccCc',
    'cccccccccccccccc',
    'CCccccccccccCccC',
    'dCCCCCCCCCCCCCCd',
    'ddCdddddddCddddd',
    'DDDDDDDDDDDDDDDD',
  ],

  // Raised limestone plaza curb with sunlit bevel & drop shadow (16×16)
  curb_tile: [
    'WWWWWWWWWWWWWWWW',
    'WWWWWWWWWWWWWWWW',
    'cccccccdcccccccc',
    'cccccccdcccccccc',
    'cccccccdcccccccc',
    'cccccccdcccccccc',
    'cccccccdcccccccc',
    'cccccccdcccccccc',
    'cccccccdcccccccc',
    'cccccccdcccccccc',
    'CCCCCCCdCCCCCCCC',
    'CCCCCCCdCCCCCCCC',
    'dddddddddddddddd',
    'DDDDDDDDDDDDDDDD',
    'RRRRRRRRRRRRRRRR',
    '________________',
  ],

  // Whitewashed Andalusian lime-plaster wall (16×16)
  wall_cream: [
    'WWWWWWWWWWWWWWWW',
    'WWWWWWWWWWWWWWWW',
    'WWcWWWWWWWWWWWWW',
    'WWWWWWWWWWcWWWWW',
    'WWWWWWWWWWWWWWWW',
    'WWWWWWcWWWWWWWWW',
    'WWWWWWWWWWWWWWWW',
    'WWWWWWWWWWWWcWWW',
    'WcWWWWWWWWWWWWWW',
    'WWWWWWWWWWWWWWWW',
    'WWWWWWWWWcWWWWWW',
    'cccccccccccccccc',
    'CCCCCCCCCCCCCCCC',
    'dddddddddddddddd',
    'DDDDDDDDDDDDDDDD',
    'kkkkkkkkkkkkkkkk',
  ],

  // Sunlit terracotta-ochre plaster building facade (16×16)
  wall_terracotta: [
    'aaaaaaaaaaaaaaaa',
    'aAaaaaaaaAaaaaaa',
    'aaaaaaaaaaaaaaaa',
    'TTTTaTTTTTTTaTTT',
    'TTTTTTTTTTTTTTTT',
    'TTaTTTTTTTTTTTtT',
    'TTTTTTTTTTTTTTTT',
    'TTTTTTTaTTTTTTTT',
    'TTTTTTTTTTTTTTTT',
    'TTtTTTTTTTTaTTTT',
    'TTTTTTTTTTTTTTTT',
    'tttttttttttttttt',
    'tttttttttttttttt',
    'nnttttttttttttnn',
    'nnnnnnnnnnnnnnnn',
    'kkkkkkkkkkkkkkkk',
  ],

  // Overlapping scalloped Spanish clay barrel roof tiles (16×16)
  roof_tile_red: [
    'kTaaTTtkkTaaTTtk',
    'kTaaTTtkkTaaTTtk',
    'kTTaTTtkkTTaTTtk',
    'kTTTTTtkkTTTTTtk',
    'ktttttTkktttttTk',
    'kkkkkkkkkkkkkkkk',
    'TTtkkTaaTTtkkTaa',
    'TTtkkTaaTTtkkTaa',
    'TTtkkTTaTTtkkTTa',
    'TTtkkTTTTTtkkTTT',
    'ttTkktttttTkkttt',
    'kkkkkkkkkkkkkkkk',
    'kTaaTTtkkTaaTTtk',
    'kTTaTTtkkTTaTTtk',
    'kTTTTTtkkTTTTTtk',
    'ktttttTkktttttTk',
  ],

  // Terracotta roof ridge cap (16×16)
  roof_ridge: [
    'kkkkkkkkkkkkkkkk',
    'AAAAAAAAAAAAAAAA',
    'aaaaaaaaaaaaaaaa',
    'aAaaaaAaaaaAaaaa',
    'TTTTTTTTTTTTTTTT',
    'tttttttttttttttt',
    'kkkkkkkkkkkkkkkk',
    'kTaaTTtkkTaaTTtk',
    'kTTaTTtkkTTaTTtk',
    'kTTTTTtkkTTTTTtk',
    'ktttttTkktttttTk',
    'kkkkkkkkkkkkkkkk',
    'TTtkkTaaTTtkkTaa',
    'TTtkkTTaTTtkkTTa',
    'TTtkkTTTTTtkkTTT',
    'kkkkkkkkkkkkkkkk',
  ],

  // Andalusian window with cobalt shutters & bougainvillea sill box (16×16)
  window_shutter: [
    'WWkkkkkkkkkkkkWW',
    'WWkBBkbuubkBBkWW',
    'WWkBzkbiibkBzkWW',
    'WWkBBkbuubkBBkWW',
    'WWkBzkbzzbkBzkWW',
    'WWkBBkbuubkBBkWW',
    'WWkBzkbzzbkBzkWW',
    'WWkBBkbbbbkBBkWW',
    'WWkkkkkkkkkkkkWW',
    'WWkVlFPllPFVlkWW',
    'WWkVVllFFllVVkWW',
    'WWkTaaTTTTaaTkWW',
    'WWkTTTTTTTTTtkWW',
    'WWkttttttttttkWW',
    'WWWkkkkkkkkkkWWW',
    'WWWWWWWWWWWWWWWW',
  ],

  // Arched wooden Apartment townhouse door + balcony accent (16×16)
  door_apartment: [
    'WWWWWkkkkkkWWWWW',
    'WWWkkdCCCCdkkWWW',
    'WWkdCknNNnkCdkWW',
    'WkdCknNmmNnkCdkW',
    'WkdknNmMMmNnkdkW',
    'WkdknNmNNmNnkdkW',
    'WkdknNmNNmNnkdkW',
    'WkdknNmNNmNnkdkW',
    'WkdknNmNNgNnkdkW',
    'WkdknNmNNmNnkdkW',
    'WkdknNmNNmNnkdkW',
    'WkdknNmNNmNnkdkW',
    'WkdknNmNNmNnkdkW',
    'WkdknNNNNNNnkdkW',
    'WkddddddddddddkW',
    'WccccccccccccccW',
  ],

  // La Tienda del Sol storefront door with olive-gold striped awning (16×16)
  door_tienda: [
    'kkkkkkkkkkkkkkkk',
    'kVVggVVggVVggVVk',
    'klhGGlhGGlhGGlhk',
    'kVVggVVggVVggVVk',
    'kvvYYvvYYvvYYvvk',
    'kkkkkkkkkkkkkkkk',
    'kWWkNmmNkbuuubWk',
    'kWWkNmMNkbiiibWk',
    'kWWkNmMNkbzzzbWk',
    'kWWkNmmNkbGgGbWk',
    'kWWkNmgnkbbbbbkW',
    'kWWkNmmNkkkkkkkW',
    'kWWkNmmNkWWWWWkW',
    'kWWkNNNNkWWWWWkW',
    'kddkkkkkkddddddk',
    'cccccccccccccccc',
  ],

  // Striped red & cream market stall awning (16×16)
  awning_stall_red: [
    'EEEEEEEEWWWWWWWW',
    'eeeEEEEEWWwwWWWW',
    'eeeEEEEEWWwwWWWW',
    'EEEEEEEEWWWWWWWW',
    'EEEEEEEEWWWWWWWW',
    'EEEEEEEEWWWWWWWW',
    'EEEEEEEEWWWWWWWW',
    'EEEEEEEEWWWWWWWW',
    'EEEEEEEEWWWWWWWW',
    'TTTTTTTTcccccccc',
    'ttttttttcccccccc',
    'kttttttkWccccccW',
    '.kttttk..kcccck.',
    '..kkkk....kkkk..',
    '________________',
    '................',
  ],

  // Tapas stall counter top + Talavera mosaic apron (16×16)
  stall_counter: [
    'kkkkkkkkkkkkkkkk',
    'MMMpMMMMMMMMpMMM',
    'mmmmmmmmmmmmmmmm',
    'mmmmMmmmmmmMmmmm',
    'NNNNNNNNNNNNNNNN',
    'kkkkkkkkkkkkkkkk',
    'BBBBBBBBBBBBBBBB',
    'BWWzBWWggWWBzWWB',
    'BWzBWWgGGgWWBzWB',
    'BWWBWWgwwgWWBWWB',
    'BWzBWWgGGgWWBzWB',
    'BWWzBWWggWWBzWWB',
    'BBBBBBBBBBBBBBBB',
    'bbbbbbbbbbbbbbbb',
    'kkkkkkkkkkkkkkkk',
    '________________',
  ],
};

// ============================================================================
// 4. SIGNATURE PLAZA PROPS
// ============================================================================

const PROP_GRIDS = {
  // Animated Plaza Fountain — Frame 0 (32×32)
  fountain_0: [
    '.............i..I..i............',
    '............i.I.w.I.i...........',
    '...........i..IwwwI..i..........',
    '..........i...iIwiI...i.........',
    '.............kkIwiIkk...........',
    '............kWWiiiIWWk..........',
    '...........kWcczzzccWk..........',
    '............kCCbbbCCk...........',
    '..........i..kkCCCkk..i.........',
    '.........i..kIIzzzIIk..i........',
    '........i..kIiwZZZwiIk..i.......',
    '......kkkkkIizZZZZZziIkkkkk.....',
    '....kkBWWzBiiZZZZZZZiiBzWWBkk...',
    '...kBWzWWWWzzzZZZZZzzzWWWWzWBk..',
    '..kBWzWWcccZZiiZZZiiZZcccWWzWBk.',
    '.kBWzWWczzzZZZiwZwiZZZzzzcWWzWBk',
    '.kBWWWCzZZZZZiiZZZiiZZZZZzCWWWBk',
    '.kBWWWCzZZiZZZZZZZZZZiZZZzCWWWBk',
    '.kBWzWWczZZZZZiiZiiZZZZZzcWWzWBk',
    '..kBWzWWczzzZZZZZZZZZzzzcWWzWBk.',
    '...kBWzWWccczzzzzzzzzcccWWzWBk..',
    '....kBBzWWWWccccccccccWWWWzBBk..',
    '....kBBBBzWWWWWWWWWWWWWWzBBBBk..',
    '....kBWWzBBBBBBBBBBBBBBBBzWWBk..',
    '....kBWzWWBWWzBBBBBBzWWBWWzWBk..',
    '.....kBWWWBWzWWBWWBWzWWBWWWBk...',
    '......kCCBBBBBBBBBBBBBBBBCCk....',
    '.......kkCCCCCCCCCCCCCCCCkk.....',
    '........kkddddddddddddddkk......',
    '.........kkkkkkkkkkkkkkkk.......',
    '......______________________....',
    '........__________________......',
  ],

  // Animated Plaza Fountain — Frame 1 (splashing jets shifted!) (32×32)
  fountain_1: [
    '..............I.w.I.............',
    '...........i..IwwwI..i..........',
    '..........i..iIwwwIi..i.........',
    '.........i....IiwiiI....i.......',
    '.............kkIwiIkk...........',
    '............kWWiiiIWWk..........',
    '...........kWcczzzccWk..........',
    '............kCCbbbCCk...........',
    '.........i...kkCCCkk...i........',
    '........i...kIIzzzIIk...i.......',
    '.......i...kIizZZZziIk...i......',
    '......kkkkkIiwZZZZZwiIkkkkk.....',
    '....kkBWWzBiiZZiZiZZiiBzWWBkk...',
    '...kBWzWWWWzzzZZZZZzzzWWWWzWBk..',
    '..kBWzWWcccZZZiiZiiZZZcccWWzWBk.',
    '.kBWzWWczzzZZiZwZwZiZZzzzcWWzWBk',
    '.kBWWWCzZZZZiZZZwiZZiZZZZzCWWWBk',
    '.kBWWWCzZZZZZZZZiZZZZZZZZzCWWWBk',
    '.kBWzWWczZZiZZZZZZZZZiZZzcWWzWBk',
    '..kBWzWWczzzZZZZZZZZZzzzcWWzWBk.',
    '...kBWzWWccczzzzzzzzzcccWWzWBk..',
    '....kBBzWWWWccccccccccWWWWzBBk..',
    '....kBBBBzWWWWWWWWWWWWWWzBBBBk..',
    '....kBWWzBBBBBBBBBBBBBBBBzWWBk..',
    '....kBWzWWBWWzBBBBBBzWWBWWzWBk..',
    '.....kBWWWBWzWWBWWBWzWWBWWWBk...',
    '......kCCBBBBBBBBBBBBBBBBCCk....',
    '.......kkCCCCCCCCCCCCCCCCkk.....',
    '........kkddddddddddddddkk......',
    '.........kkkkkkkkkkkkkkkk.......',
    '......______________________....',
    '........__________________......',
  ],

  // Signature Mercado del Sol Tapas Kiosk (48×32)
  mercado_stall_building: [
    '.....kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.....',
    '....kEEEEggggEEEEggggEEEEggggEEEEggggEEEEggk....',
    '...keeeeGGGGeeeeGGGGeeeeGGGGeeeeGGGGeeeeGGGGk...',
    '...kEEEEggggEEEEggggEEEEggggEEEEggggEEEEggggk...',
    '..keeeeGGGGeeeeGGGGeeeeGGGGeeeeGGGGeeeeGGGGGGk..',
    '..kEEEEggggEEEEggggEEEEggggEEEEggggEEEEggggggk..',
    '.keeeeGGGGeeeeGGGGeeeeGGGGeeeeGGGGeeeeGGGGGGGGk.',
    '.kEEEEggggEEEEggggEEEEggggEEEEggggEEEEggggggggk.',
    '.kttttYYYYttttYYYYttttYYYYttttYYYYttttYYYYYYYYk.',
    '.kttttkYYkttttkYYkttttkYYkttttkYYkttttkYYYYYYtk.',
    '..kkkk.kk.kkkk.kk.kkkk.kk.kkkk.kk.kkkk.kkkkkkk..',
    '...kNnk..kGLLGk..kGLLGk..kGLLGk..kGLLGk..knNk...',
    '...kNmknnkggggknnkggggknnkggggknnkggggknnkmnk...',
    '...kNmkWWkNNNNkWWkNNNNkWWkNNNNkWWkNNNNkWWkmnk...',
    '...kNmkWWkkkkkkWWkkkkkkWWkkkkkkWWkkkkkkWWkmnk...',
    '...kNmkWWWWWWkTaaTTTTTaaTkWWWWWWWWWWWWWWWkmnk...',
    '...kNmkWWkkWWkTTTgggggTTTkWWkkkWWkkWWkkWWkmnk...',
    '...kNmkWkWWkWkTTgGGwGGgTTkWkOOOkWkkWkWWkWkmnk...',
    '...kNmkWkBBkWkTTTgggggTTTkWkkkkkWkkWkoOkWkmnk...',
    '...kNmkWWkkWWktttttttttttkWWWWWWWWWWWWWWWkmnk...',
    '..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
    '..kMMMpMMMMMMMMpMMMMMMMMMMpMMMMMMMMpMMMMMMMMMk..',
    '..kmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmk..',
    '..kNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNk..',
    '..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
    '..kBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBk..',
    '..kBWWzBWWggWWBzWWBWWzBWWggWWBzWWBWWzBWWggWWBk..',
    '..kBWzBWWgGGgWWBzWBWzBWWgGGgWWBzWBWzBWWgGGgWBk..',
    '..kBWWzBWWggWWBzWWBWWzBWWggWWBzWWBWWzBWWggWWBk..',
    '..kBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBk..',
    '..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
    '.______________________________________________.',
  ],

  // Lush Andalusian Orange Tree — Naranjo (24×28)
  orange_tree: [
    '........kkkkkkkk........',
    '......kkhHHhhHhhkk......',
    '....kkhHHhllllhHHhkk....',
    '...khHhlllOollllhhHhk...',
    '..khHllllgOollllllhhhk..',
    '.khhlllllloolllhHllhhhk.',
    '.kVllllhHllllllhHllOolk.',
    'kVVlllhHllllOollllgOolVk',
    'kVVlllVllllgOollllloolVk',
    'kVllOollllloollVlllllVVk',
    'kVlgOolVlllllllVllOolVVk',
    'kVloollVVlVllhHllgOolVVk',
    '.kVVlllVVVVllhHlloolVVk.',
    '.kvVVllVVVVVVllllllVVvk.',
    '..kvVVVvvVVVVVVVVVVVvk..',
    '...kkvVVvvvVVVVVvvvkk...',
    '.....kkvvvVVVVvvvkk.....',
    '.......kkkNmmNkkk.......',
    '.........kNmmNk.........',
    '.........kNmMNk.........',
    '.........kNmmNk.........',
    '.........kNmmNk.........',
    '........kNNmmNNk........',
    '........knNmmNnk........',
    '.......kknNNNNnkk.......',
    '......___kkkkkk___......',
    '.....______________.....',
    '.......__________.......',
  ],

  // Silvery-Sage Mediterranean Olive Tree (24×28)
  olive_tree: [
    '.......kkkkkkkkkk.......',
    '.....kkjJJjjjJJjjkk.....',
    '...kkjJJjQQQQQjJJjjkk...',
    '..kjJJQQQQjJQQQQQQjjjk..',
    '.kjJQQQjJJjQQQjJJQQQjjk.',
    '.kQQQQQJJjQQQQjJQQQQQqk.',
    'kQQjJQQQQQqqQQQQQjJQQQqk',
    'kQQjJQQqqQQQQqQQQjJQQqqk',
    'kQQQQqqQQjJQQQqqQQQQQqqk',
    'kqQQQQQQjJQQQQQQQjJQQqqk',
    'kqQQqQQQQQQqQQQQQjJQQqqk',
    '.kqqQQqqQQqqQQQQQQQQqqk.',
    '.kkqqqQQqqqqQQqqQQqqqkk.',
    '..kkqqqqqqqqqqqqqqqqkk..',
    '....kkkqqqqqqqqqqkkk....',
    '.......kkknmmnkkk.......',
    '........knNmmNnk........',
    '.........kNmmNk.........',
    '.........kNmMNk.........',
    '........knNmmNk.........',
    '.........kNmmNnk........',
    '........knNmmNnk........',
    '.......knNNmmNNnk.......',
    '.......knNnNNnNnk.......',
    '......kknnnNNnnnkk......',
    '.....____kkkkkk____.....',
    '....________________....',
    '......____________......',
  ],

  // Warm Wood & Wrought-Iron Plaza Bench (24×14)
  plaza_bench: [
    '..kkkkkkkkkkkkkkkkkkkk..',
    '.k0mMMMMMMMMMMMMMMMMm0k.',
    '.k0mmmmmmmmmmmmmmmmmm0k.',
    '.k0NNNNNNNNNNNNNNNNNN0k.',
    'kk1mMMMMMMMMMMMMMMMMm1kk',
    'k10mmmmmmmmmmmmmmmmmm01k',
    'k0kNNNNNNNNNNNNNNNNNNk0k',
    'k0kkkkkkkkkkkkkkkkkkkk0k',
    'k01k00k..........k00k10k',
    '.k0k0k............k0k0k.',
    '.k0kk..............kk0k.',
    '.kkk................kkk.',
    '________________________',
    '..____________________..',
  ],

  // Cozy Wooden Tapa / Churro Snack Barrel Cart (16×18)
  snack_barrel: [
    '.....kk..kk.....',
    '....kgGkkGgk....',
    '...kgGggGgGgk...',
    '..kkYWggggWYkk..',
    '.keeeWWeeWWeeek.',
    'keeeWWeeeeWWeeek',
    'kEeWWeeEEeeWWEEk',
    'kkkkkkkkkkkkkkkk',
    '.k111111111111k.',
    '.kNmmNmMMmNmmNk.',
    '.kNmmNmMMmNmmNk.',
    '.k111111111111k.',
    '.kNmmNmMMmNmmNk.',
    '..kNmmNmmNmmNk..',
    '..k1111111111k..',
    '...kkkkkkkkkk...',
    '..____________..',
    '....________....',
  ],

  // Plaza Notice Board — Tablón de la Plaza (20×20)
  notice_board: [
    '..kkkkkkkkkkkkkkkk..',
    '.kTaaTTaaTTaaTTaaTk.',
    'kTTTTTTTTTTTTTTTTTTk',
    'kttttttttttttttttttk',
    'kkkkkkkkkkkkkkkkkkkk',
    '.kNmmmmmmmmmmmmmmNk.',
    '.kNmWWWWmGGGmWWWmNk.',
    '.kNmWkkWmGekmWkkWNk.',
    '.kNmWWWWmGGGmWWWmNk.',
    '.kNmmmmmWWWWWmmmmNk.',
    '.kNmiiiWWkkkWTTTmNk.',
    '.kNmiBiWWWWWWTWTmNk.',
    '.kNmiiiWWWWWWTTTmNk.',
    '.kNmmmmmmmmmmmmmmNk.',
    '.kNNNNNNNNNNNNNNNNk.',
    '..kkkNmk....kmNkkk..',
    '....kNmk....kmNk....',
    '....kNnk....knNk....',
    '....kkkk....kkkk....',
    '...______________...',
  ],

  // Andalusian Directional Street Signpost (16×20)
  street_sign: [
    '......kkkk......',
    '.....k0220k.....',
    '......k00k......',
    '..kkkkkkkkkkkk..',
    '.kWWBBWWWWBBWWkk',
    'kWWWWWWWWWWWWWWk',
    '.kCCCCCCCCCCCCkk',
    '..kkkkk00kkkkk..',
    '......k00k......',
    '..kkkkkkkkkkkk..',
    '.kkWWBBWWBBWWWWk',
    'kWWWWWWWWWWWWWWk',
    '.kkCCCCCCCCCCCCk',
    '....kkk00kkkk...',
    '......k02k......',
    '......k00k......',
    '.....k0110k.....',
    '....k001100k....',
    '....kkkkkkkk....',
    '...__________...',
  ],

  // Classic Spanish Streetlamp — Daytime (12×28)
  lamp_post_day: [
    '.....kk.....',
    '....k02k....',
    '...k0110k...',
    '..kkkkkkkk..',
    '.k0iIIIIi0k.',
    '.k0iIwwIi0k.',
    '.k0iiIIii0k.',
    '..k0iiii0k..',
    '...k0110k...',
    '....k02k....',
    '....k00k....',
    '....k02k....',
    '....k00k....',
    '....k02k....',
    '....k00k....',
    '....k02k....',
    '....k00k....',
    '....k02k....',
    '....k00k....',
    '....k02k....',
    '....k00k....',
    '...k0110k...',
    '...k0210k...',
    '..k011110k..',
    '..k001100k..',
    '..kkkkkkkk..',
    '.__________.',
    '..________..',
  ],

  // Classic Spanish Streetlamp — Warm Glowing Night/Evening Halo (12×28)
  lamp_post_night: [
    '...xxkkxx...',
    '..xXX02XXx..',
    '.xXX0110XXx.',
    'xXXkkkkkkXXx',
    'xXk0GLLG0kXx',
    'xXk0LwwL0kXx',
    'xXk0GLLG0kXx',
    '.xXk0GG0kXx.',
    '..xXk01kXx..',
    '...xx02xx...',
    '....k00k....',
    '....k02k....',
    '....k00k....',
    '....k02k....',
    '....k00k....',
    '....k02k....',
    '....k00k....',
    '....k02k....',
    '....k00k....',
    '....k02k....',
    '....k00k....',
    '...k0110k...',
    '...k0210k...',
    '..k011110k..',
    '..k001100k..',
    '..kkkkkkkk..',
    '.__________.',
    '..________..',
  ],

  // Terracotta Bougainvillea Flower Box (16×12)
  flower_box: [
    '..kk..kkkk..kk..',
    '.kFPkkVllVkkFPk.',
    'kFPPFVlhhlVFPPFk',
    'kVlFFVVllVVFFlVk',
    '.kVVllfFFfllVVk.',
    'kkkkkkkkkkkkkkkk',
    'kTaaTTTTTTTTaaTk',
    'kTTTTTTTTTTTTTtk',
    '.kTaaTTTTTTTttk.',
    '.kTTTTTTTTttttk.',
    '..kkkkkkkkkkkk..',
    '.______________.',
  ],

  // Bouncing Crisp Golden Pixel Interaction Badge '!' (14×14)
  interact_badge: [
    '...kkkkkkkk...',
    '..kGGGGGGGGk..',
    '.kGGWWWWWWGGk.',
    '.kGWWkTTkWWGk.',
    '.kGWWkTTkWWGk.',
    '.kGWWkTTkWWGk.',
    '.kGWWkTTkWWGk.',
    '.kGWWkkkkWWGk.',
    '.kGWWkTTkWWGk.',
    '.kGWWkkkkWWGk.',
    '..kggggggggk..',
    '...kkkGGkkk...',
    '.....kggk.....',
    '......kk......',
  ],

  // Crisp Pixel Diamond Ground Marker for Tap-to-Walk (12×12)
  walk_target: [
    '.....kk.....',
    '....kGGk....',
    '...kGwwGk...',
    '..kGw..wGk..',
    '.kGw.GG.wGk.',
    'kGw.GwwG.wGk',
    'kGw.GwwG.wGk',
    '.kGw.GG.wGk.',
    '..kGw..wGk..',
    '...kGggGk...',
    '....kggk....',
    '.....kk.....',
  ],
};

// ============================================================================
// 5. CUSTOMIZABLE 4-DIRECTION ANIMATED PLAYER AVATAR (16×20)
// ============================================================================
// Avatar grid tokens:
//   k = #2b1810 outline
//   _ = soft ground shadow
//   1, 2, 3, 4 = skin shadow, base, light, blush
//   h, H, F = hair dark, base, light
//   s, S, L = shirt dark, base, light
//   W = warm cream collar/undershirt/trim
//   p, P = denim/trousers shadow, base (#263f61 / #3a5b87)
//   b, B = boots shadow, base (#472515 / #754123)
//   c, C = cap/accent trim (uses shirt light/gold)

const AVATAR_STATIC_COLORS = Object.freeze({
  '.': null,
  ' ': null,
  'k': PIXEL_PALETTE.outline,
  '_': 'rgba(43, 24, 16, 0.28)',
  'W': '#fff5df',
  'p': '#223859',
  'P': '#385c8c',
  'b': '#472515',
  'B': '#7a4526',
  'g': '#f4b942',
  'G': '#ffe07d',
});

// Body+Head templates (16×20) by facing & walkFrame (0=idle, 1=left step, 2=right step)
// Hair layers are composited cleanly on top of rows 0..10 depending on hairstyle!
const AVATAR_BODY_GRIDS = {
  down: [
    // Frame 0 — Idle
    [
      '................',
      '................',
      '....kkkkkkkk....',
      '...k33333333k...',
      '..k3222222223k..',
      '..k2222222222k..',
      '..k22k2222k22k..',
      '..k24k2222k42k..',
      '...k12211221k...',
      '....kk1111kk....',
      '...kkSLWWLSkk...',
      '..k2kSSLLSSk2k..',
      '..k2kSSSSSSk2k..',
      '..k1kssSSssk1k..',
      '...kkPPPPPPkk...',
      '....kPPkkPPk....',
      '....kppkkppk....',
      '....kBBkkBBk....',
      '...__kkkkkk__...',
      '....________....',
    ],
    // Frame 1 — Left step (subtle 1px bounce + swinging arms/legs)
    [
      '................',
      '....kkkkkkkk....',
      '...k33333333k...',
      '..k3222222223k..',
      '..k2222222222k..',
      '..k22k2222k22k..',
      '..k24k2222k42k..',
      '...k12211221k...',
      '....kk1111kk....',
      '...kkSLWWLSkk...',
      '..k2kSSLLSSk2k..',
      '..k1kSSSSSSk2k..',
      '...kkssSSssk1k..',
      '....kPPPPPPkk...',
      '...kPPk..kPPk...',
      '...kBBk..kppk...',
      '...kbbk..kBBk...',
      '...kkkk..kkkk...',
      '...__________...',
      '....________....',
    ],
    // Frame 2 — Right step
    [
      '................',
      '....kkkkkkkk....',
      '...k33333333k...',
      '..k3222222223k..',
      '..k2222222222k..',
      '..k22k2222k22k..',
      '..k24k2222k42k..',
      '...k12211221k...',
      '....kk1111kk....',
      '...kkSLWWLSkk...',
      '..k2kSSLLSSk2k..',
      '..k2kSSSSSSk1k..',
      '..k1kssSSsskk...',
      '...kkPPPPPPk....',
      '...kPPk..kPPk...',
      '...kppk..kBBk...',
      '...kBBk..kbbk...',
      '...kkkk..kkkk...',
      '...__________...',
      '....________....',
    ],
  ],

  up: [
    // Frame 0 — Idle facing away
    [
      '................',
      '................',
      '....kkkkkkkk....',
      '...kHHHHHHHHk...',
      '..kHHHHHHHHHHk..',
      '..kHHHHHHHHHHk..',
      '..khhhhhhhhhhk..',
      '..k1hhhhhhhh1k..',
      '...k11111111k...',
      '....kk1111kk....',
      '...kkSSSSSSkk...',
      '..k1kSSLLSSk1k..',
      '..k1kSSSSSSk1k..',
      '..k1kssssssk1k..',
      '...kkPPPPPPkk...',
      '....kPPkkPPk....',
      '....kppkkppk....',
      '....kBBkkBBk....',
      '...__kkkkkk__...',
      '....________....',
    ],
    // Frame 1 — Left step up
    [
      '................',
      '....kkkkkkkk....',
      '...kHHHHHHHHk...',
      '..kHHHHHHHHHHk..',
      '..kHHHHHHHHHHk..',
      '..khhhhhhhhhhk..',
      '..k1hhhhhhhh1k..',
      '...k11111111k...',
      '....kk1111kk....',
      '...kkSSSSSSkk...',
      '..k1kSSLLSSk1k..',
      '..k1kSSSSSSk1k..',
      '...kkssssssk1k..',
      '....kPPPPPPkk...',
      '...kPPk..kPPk...',
      '...kBBk..kppk...',
      '...kbbk..kBBk...',
      '...kkkk..kkkk...',
      '...__________...',
      '....________....',
    ],
    // Frame 2 — Right step up
    [
      '................',
      '....kkkkkkkk....',
      '...kHHHHHHHHk...',
      '..kHHHHHHHHHHk..',
      '..kHHHHHHHHHHk..',
      '..khhhhhhhhhhk..',
      '..k1hhhhhhhh1k..',
      '...k11111111k...',
      '....kk1111kk....',
      '...kkSSSSSSkk...',
      '..k1kSSLLSSk1k..',
      '..k1kSSSSSSk1k..',
      '..k1ksssssskk...',
      '...kkPPPPPPk....',
      '...kPPk..kPPk...',
      '...kppk..kBBk...',
      '...kBBk..kbbk...',
      '...kkkk..kkkk...',
      '...__________...',
      '....________....',
    ],
  ],

  right: [
    // Frame 0 — Idle facing right
    [
      '................',
      '................',
      '....kkkkkkkk....',
      '...k33333333k...',
      '...k22222223k...',
      '...k22222222k...',
      '...k122222k2k...',
      '...k122224k2k...',
      '....k122222k....',
      '.....kk11kk.....',
      '....kkSWWSkk....',
      '....kSSLLSSk....',
      '....kSS2kSSk....',
      '....kss1kssk....',
      '.....kPPPPk.....',
      '.....kPPppk.....',
      '.....kppPPk.....',
      '.....kBBbbk.....',
      '....__kkkk__....',
      '.....______.....',
    ],
    // Frame 1 — Forward stride right
    [
      '................',
      '....kkkkkkkk....',
      '...k33333333k...',
      '...k22222223k...',
      '...k22222222k...',
      '...k122222k2k...',
      '...k122224k2k...',
      '....k122222k....',
      '.....kk11kk.....',
      '....kkSWWSkk....',
      '...k1kSLLSS2k...',
      '...kkSSSSSS1k...',
      '....kssSSsskk...',
      '....kPPPPPPk....',
      '...kPPk..kPPk...',
      '..kBBk....kPPk..',
      '..kbbk....kBBk..',
      '..kkkk....kkkk..',
      '..____________..',
      '....________....',
    ],
    // Frame 2 — Opposite stride right
    [
      '................',
      '....kkkkkkkk....',
      '...k33333333k...',
      '...k22222223k...',
      '...k22222222k...',
      '...k122222k2k...',
      '...k122224k2k...',
      '....k122222k....',
      '.....kk11kk.....',
      '....kkSWWSkk....',
      '....k2SLLSk1k...',
      '....k1SSSSSkk...',
      '....kkssSSsk....',
      '....kPPPPPPk....',
      '...kppk..kPPk...',
      '...kBBk..kbbk...',
      '...kkkk..kkkk...',
      '................',
      '...__________...',
      '....________....',
    ],
  ],
};

// Hair overlay grids (16×14, shifted up by 1px automatically on walking frames 1 & 2)
// '.' leaves underlying face/body pixels untouched!
const AVATAR_HAIR_OVERLAYS = {
  short: {
    down: [
      '................',
      '....kkkkkkkk....',
      '...kHHFFHHHHk...',
      '..kHHFHHHHHHHk..',
      '..kHhhHhhhHhhk..',
      '..kH........Hk..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    up: [
      '................',
      '....kkkkkkkk....',
      '...kHHFFHHHHk...',
      '..kHHFHHHHHHHk..',
      '..kHHHHHHHHHHk..',
      '..kHHHHHHHHHHk..',
      '..khhhhhhhhhhk..',
      '...khhhhhhhhk...',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    right: [
      '................',
      '....kkkkkkkk....',
      '...kHHFFHHHHk...',
      '..kHHFHHHHHHHk..',
      '..kHHhhhHhhHHk..',
      '..kHHh..........',
      '..kHh...........',
      '...k............',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },

  wavy: {
    down: [
      '................',
      '...kkkkkkkkkk...',
      '..kHHFFHHHHHHk..',
      '.kHHFHHHHHHHHHk.',
      '.kHHhhHhhhHhhHk.',
      '.kHH........HHk.',
      '.kHh........hHk.',
      '.kHh........hHk.',
      '..kH........Hk..',
      '..k..........k..',
      '................',
      '................',
      '................',
      '................',
    ],
    up: [
      '................',
      '...kkkkkkkkkk...',
      '..kHHFFHHHHHHk..',
      '.kHHFHHHHHHHHHk.',
      '.kHHHHHHHHHHHHk.',
      '.kHHHHHHHHHHHHk.',
      '.kHHhHHHHHHhHHk.',
      '.kHHhhhhhhhhHHk.',
      '.kHhhhhhhhhhhHk.',
      '..khhHhhhhHhhk..',
      '...kkkkkkkkkk...',
      '................',
      '................',
      '................',
    ],
    right: [
      '................',
      '...kkkkkkkkkk...',
      '..kHHFFHHHHHHk..',
      '.kHHFHHHHHHHHHk.',
      '.kHHHhhhHhhHHHk.',
      '.kHHHh..........',
      '.kHHh...........',
      '.kHHh...........',
      '..kHh...........',
      '..kk............',
      '................',
      '................',
      '................',
      '................',
    ],
  },

  bun: {
    down: [
      '.....kkkkkk.....',
      '....kHFFFFHk....',
      '...kHHggggHHk...',
      '..kHHFHHHHHHHk..',
      '..kHhhHHHHhhHk..',
      '..kH........Hk..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    up: [
      '.....kkkkkk.....',
      '....kHFFFFHk....',
      '...kHHggggHHk...',
      '..kHHFHHHHHHHk..',
      '..kHHHHHHHHHHk..',
      '..kHHHHHHHHHHk..',
      '..khhhhhhhhhhk..',
      '...khhhhhhhhk...',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    right: [
      '....kkkkkk......',
      '...kHFFFFHk.....',
      '...kHHggggkkk...',
      '..kHHFHHHHHHHk..',
      '..kHHhhHhhHHHk..',
      '..kHHh..........',
      '..kHh...........',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },

  cap: {
    down: [
      '....kkkkkkkk....',
      '...kSSLLLLSSk...',
      '..kSSSSSSSSSSk..',
      '.kkssGGGGGGsskk.',
      '.kssssssssssssk.',
      '..kH........Hk..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    up: [
      '....kkkkkkkk....',
      '...kSSLLLLSSk...',
      '..kSSSSSSSSSSk..',
      '..kssGGGGGGssk..',
      '..kHHHHHHHHHHk..',
      '..kHHHHHHHHHHk..',
      '..khhhhhhhhhhk..',
      '...khhhhhhhhk...',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    right: [
      '....kkkkkkkk....',
      '...kSSLLLLSSk...',
      '..kSSSSSSSSSSkk.',
      '..kssGGGGGGssssk',
      '..kHHhhhhhhhhkkk',
      '..kHHh..........',
      '..kHh...........',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
};

// ============================================================================
// 6. REGISTRY, ALIASES & CACHES
// ============================================================================

const STATIC_BARRIO_GRIDS = Object.freeze({
  ...TILE_GRIDS,
  ...PROP_GRIDS,
});

const BARRIO_ALIASES = Object.freeze({
  fountain: 'fountain_0',
  lamp_post: 'lamp_post_day',
  mercado_stall: 'mercado_stall_building',
});

export const BARRIO_TILE_KEYS = Object.freeze(Object.keys(TILE_GRIDS));
export const BARRIO_PROP_KEYS = Object.freeze(Object.keys(PROP_GRIDS));
export const BARRIO_SPRITE_KEYS = Object.freeze([
  ...Object.keys(STATIC_BARRIO_GRIDS),
  ...Object.keys(BARRIO_ALIASES),
]);

const barrioCanvasCache = new Map();
const avatarCanvasCache = new Map();
const previewDataUrlCache = new Map();

function resolveBarrioKey(key) {
  if (!key) return null;
  const k = String(key);
  if (STATIC_BARRIO_GRIDS[k]) return k;
  if (BARRIO_ALIASES[k]) return BARRIO_ALIASES[k];
  return null;
}

function createOffscreenCanvas(width, height) {
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    return c;
  }
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(width, height);
  }
  return null;
}

function bakeGridToCanvas(grid, palette = BARRIO_COLORS) {
  const height = grid.length;
  const width = height > 0 ? grid[0].length : 0;
  const canvas = createOffscreenCanvas(width, height);
  if (!canvas) return null;

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < height; y++) {
    const row = grid[y];
    for (let x = 0; x < width; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

/**
 * Normalize an avatarConfig accepting either numeric indices, string IDs,
 * or already-normalized `{ skinIdx, hairIdx, hairColorIdx, shirtColorIdx }`.
 */
function normalizeAvatarConfig(cfg = {}) {
  const safeCfg = cfg && typeof cfg === 'object' ? cfg : {};
  const resolveIdx = (val, list, fallback = 0) => {
    if (typeof val === 'number' && Number.isFinite(val)) {
      return ((Math.floor(val) % list.length) + list.length) % list.length;
    }
    if (typeof val === 'string') {
      const idx = list.findIndex((item) => (typeof item === 'string' ? item === val : item.id === val));
      if (idx >= 0) return idx;
    }
    return fallback;
  };

  const skinIdx = resolveIdx(safeCfg.skin ?? safeCfg.skinIdx, AVATAR_SKIN_TONES, 1);
  const hairIdx = resolveIdx(safeCfg.hair ?? safeCfg.hairIdx, AVATAR_HAIR_STYLES, 0);
  const hairColorIdx = resolveIdx(safeCfg.hairColor ?? safeCfg.hairColorIdx, AVATAR_HAIR_COLORS, 0);
  const shirtColorIdx = resolveIdx(safeCfg.shirtColor ?? safeCfg.shirtColorIdx, AVATAR_SHIRT_COLORS, 0);

  return { skinIdx, hairIdx, hairColorIdx, shirtColorIdx };
}

function bakeAvatarCanvas(normCfg, facing, frame) {
  const skin = AVATAR_SKIN_TONES[normCfg.skinIdx];
  const hairStyle = AVATAR_HAIR_STYLES[normCfg.hairIdx];
  const hairCol = AVATAR_HAIR_COLORS[normCfg.hairColorIdx];
  const shirtCol = AVATAR_SHIRT_COLORS[normCfg.shirtColorIdx];

  const palette = {
    ...AVATAR_STATIC_COLORS,
    '1': skin.shadow,
    '2': skin.base,
    '3': skin.light,
    '4': skin.blush,
    'h': hairCol.dark,
    'H': hairCol.base,
    'F': hairCol.light,
    's': shirtCol.dark,
    'S': shirtCol.base,
    'L': shirtCol.light,
  };

  const flipLeft = facing === 'left';
  const dirKey = flipLeft ? 'right' : (AVATAR_BODY_GRIDS[facing] ? facing : 'down');
  const frameIdx = frame === 1 ? 1 : frame === 2 ? 2 : 0;

  const bodyGrid = AVATAR_BODY_GRIDS[dirKey][frameIdx];
  const hairGrid = (AVATAR_HAIR_OVERLAYS[hairStyle] || AVATAR_HAIR_OVERLAYS.short)[dirKey];
  const width = 16;
  const height = 20;

  const canvas = createOffscreenCanvas(width, height);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const drawChar = (x, y, ch) => {
    if (ch === '.' || ch === ' ') return;
    const color = palette[ch];
    if (!color) return;
    const dx = flipLeft ? (width - 1 - x) : x;
    ctx.fillStyle = color;
    ctx.fillRect(dx, y, 1, 1);
  };

  // Base body
  for (let y = 0; y < height; y++) {
    const row = bodyGrid[y];
    for (let x = 0; x < width; x++) {
      drawChar(x, y, row[x]);
    }
  }

  // Hair overlay (shifts up 1px on walking stride frames to match head bounce!)
  const hairOffsetY = frameIdx === 0 ? 1 : 0;
  for (let y = 0; y < hairGrid.length; y++) {
    const destY = y + hairOffsetY;
    if (destY < 0 || destY >= height) continue;
    const row = hairGrid[y];
    for (let x = 0; x < width; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      drawChar(x, destY, ch);
    }
  }

  return canvas;
}

// ============================================================================
// 7. PUBLIC API
// ============================================================================

/**
 * Get the native pixel dimensions `{ width, height }` of any Barrio tile, prop, or `'avatar'`.
 */
export function getBarrioSpriteSize(key) {
  if (key === 'avatar') return { width: 16, height: 20 };
  const resolved = resolveBarrioKey(key);
  if (!resolved) return { width: 16, height: 16 };
  const g = STATIC_BARRIO_GRIDS[resolved];
  return { width: g[0].length, height: g.length };
}

/**
 * Lazily bake and retrieve the 1× offscreen canvas for a Barrio tile or prop.
 */
export function getBarrioSpriteCanvas(key) {
  const resolved = resolveBarrioKey(key);
  if (!resolved) return null;
  if (barrioCanvasCache.has(resolved)) {
    return barrioCanvasCache.get(resolved);
  }
  const canvas = bakeGridToCanvas(STATIC_BARRIO_GRIDS[resolved], BARRIO_COLORS);
  if (canvas) {
    barrioCanvasCache.set(resolved, canvas);
  }
  return canvas;
}

/**
 * Draw any Barrio tile or prop at crisp integer-snapped coordinates with `imageSmoothingEnabled = false`.
 * Default anchor is center (`anchorX = 0.5, anchorY = 0.5`); pass `{ anchorX: 0, anchorY: 0 }` for top-left tiles,
 * or `{ anchorX: 0.5, anchorY: 1 }` for ground-planted Y-sorted props.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} key
 * @param {number} x
 * @param {number} y
 * @param {number} [scale=3]
 * @param {{ flipX?: boolean, anchorX?: number, anchorY?: number, alpha?: number }} [opts]
 * @returns {boolean}
 */
export function drawBarrioSprite(ctx, key, x, y, scale = 3, opts = {}) {
  const sprite = getBarrioSpriteCanvas(key);
  if (!sprite || !ctx) return false;

  const {
    flipX = false,
    anchorX = 0.5,
    anchorY = 0.5,
    alpha = 1,
  } = opts;

  const s = Math.max(0.5, Number(scale) || 1);
  const drawW = Math.round(sprite.width * s);
  const drawH = Math.round(sprite.height * s);
  const dx = Math.round(x - drawW * anchorX);
  const dy = Math.round(y - drawH * anchorY);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (alpha < 1) {
    ctx.globalAlpha = Math.max(0, alpha);
  }

  if (flipX) {
    ctx.translate(dx + drawW, dy);
    ctx.scale(-1, 1);
    ctx.drawImage(sprite, 0, 0, sprite.width, sprite.height, 0, 0, drawW, drawH);
  } else {
    ctx.drawImage(sprite, 0, 0, sprite.width, sprite.height, dx, dy, drawW, drawH);
  }

  ctx.restore();
  return true;
}

/**
 * Convenience top-left-anchored tile helper (`anchorX = 0, anchorY = 0`) for fast tilemap loops.
 */
export function drawBarrioTile(ctx, tileKey, x, y, scale = 3, opts = {}) {
  return drawBarrioSprite(ctx, tileKey, x, y, scale, {
    anchorX: 0,
    anchorY: 0,
    ...opts,
  });
}

/**
 * Lazily bake and retrieve the 16×20 offscreen canvas for a player avatar state.
 */
export function getAvatarCanvas(avatarConfig = {}, facing = 'down', walkFrame = 0) {
  const norm = normalizeAvatarConfig(avatarConfig);
  const dir = (facing === 'up' || facing === 'left' || facing === 'right') ? facing : 'down';
  const rawFrame = Math.max(0, Math.floor(Number(walkFrame) || 0));
  // Support both 3-frame (0,1,2) and 4-beat (0,1,2,3 -> 0,1,0,2) walk animations gracefully
  const frame = rawFrame === 0 ? 0 : (rawFrame === 1 ? 1 : (rawFrame === 2 ? 2 : (rawFrame % 2 === 1 ? 1 : 2)));

  const cacheKey = `${norm.skinIdx}:${norm.hairIdx}:${norm.hairColorIdx}:${norm.shirtColorIdx}:${dir}:${frame}`;
  if (avatarCanvasCache.has(cacheKey)) {
    return avatarCanvasCache.get(cacheKey);
  }
  const canvas = bakeAvatarCanvas(norm, dir, frame);
  if (canvas) {
    avatarCanvasCache.set(cacheKey, canvas);
  }
  return canvas;
}

/**
 * Draw the customizable 16×20 animated pixel player avatar with dark outline & ground shadow.
 * Default anchor is bottom-center (`anchorX = 0.5, anchorY = 1`) so feet sit cleanly on the tile coordinate for Y-sorting.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ skin?: number|string, hair?: number|string, hairColor?: number|string, shirtColor?: number|string }} avatarConfig
 * @param {'down'|'up'|'left'|'right'} [facing='down']
 * @param {number} [walkFrame=0] — 0 (idle), 1 (left step), 2 (right step)
 * @param {number} x
 * @param {number} y
 * @param {number} [scale=3]
 * @param {{ flipX?: boolean, anchorX?: number, anchorY?: number, alpha?: number }} [opts]
 * @returns {boolean}
 */
export function drawAvatarSprite(ctx, avatarConfig, facing = 'down', walkFrame = 0, x, y, scale = 3, opts = {}) {
  const sprite = getAvatarCanvas(avatarConfig, facing, walkFrame);
  if (!sprite || !ctx) return false;

  const {
    flipX = false,
    anchorX = 0.5,
    anchorY = 1,
    alpha = 1,
  } = opts;

  const s = Math.max(1, Number(scale) || 3);
  const drawW = Math.round(sprite.width * s);
  const drawH = Math.round(sprite.height * s);
  const dx = Math.round(x - drawW * anchorX);
  const dy = Math.round(y - drawH * anchorY);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (alpha < 1) {
    ctx.globalAlpha = Math.max(0, alpha);
  }

  if (flipX) {
    ctx.translate(dx + drawW, dy);
    ctx.scale(-1, 1);
    ctx.drawImage(sprite, 0, 0, sprite.width, sprite.height, 0, 0, drawW, drawH);
  } else {
    ctx.drawImage(sprite, 0, 0, sprite.width, sprite.height, dx, dy, drawW, drawH);
  }

  ctx.restore();
  return true;
}

/**
 * Render a razor-sharp scaled PNG data URL of the customizable avatar for the Create-a-Sim modal & HUD badge.
 *
 * @param {object} avatarConfig
 * @param {number} [scale=5]
 * @param {{ facing?: string, walkFrame?: number }} [opts]
 * @returns {string}
 */
export function getAvatarPreviewDataUrl(avatarConfig = {}, scale = 5, opts = {}) {
  const norm = normalizeAvatarConfig(avatarConfig);
  const s = Math.max(1, Math.round(Number(scale) || 5));
  const facing = opts.facing || 'down';
  const walkFrame = opts.walkFrame || 0;

  const cacheKey = `av:${norm.skinIdx}:${norm.hairIdx}:${norm.hairColorIdx}:${norm.shirtColorIdx}:${facing}:${walkFrame}@${s}`;
  if (previewDataUrlCache.has(cacheKey)) {
    return previewDataUrlCache.get(cacheKey);
  }

  const src = getAvatarCanvas(avatarConfig, facing, walkFrame);
  if (!src || typeof src.toDataURL !== 'function') return '';

  const out = createOffscreenCanvas(src.width * s, src.height * s);
  if (!out || typeof out.toDataURL !== 'function') return '';
  const ctx = out.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0, src.width, src.height, 0, 0, out.width, out.height);

  const url = out.toDataURL('image/png');
  previewDataUrlCache.set(cacheKey, url);
  return url;
}

/**
 * Render a crisp scaled PNG data URL of any Barrio tile or prop for DOM Inspector cards & modals.
 */
export function getBarrioSpriteDataUrl(key, scale = 3) {
  const resolved = resolveBarrioKey(key);
  if (!resolved) return '';
  const s = Math.max(1, Math.round(Number(scale) || 3));
  const cacheKey = `sp:${resolved}@${s}`;
  if (previewDataUrlCache.has(cacheKey)) {
    return previewDataUrlCache.get(cacheKey);
  }

  const src = getBarrioSpriteCanvas(resolved);
  if (!src || typeof src.toDataURL !== 'function') return '';

  const out = createOffscreenCanvas(src.width * s, src.height * s);
  if (!out || typeof out.toDataURL !== 'function') return '';
  const ctx = out.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0, src.width, src.height, 0, 0, out.width, out.height);

  const url = out.toDataURL('image/png');
  previewDataUrlCache.set(cacheKey, url);
  return url;
}

/**
 * Pre-bake all Barrio environment tiles and props into the offscreen canvas cache.
 */
export function prebakeBarrioSprites() {
  for (const key of Object.keys(STATIC_BARRIO_GRIDS)) {
    getBarrioSpriteCanvas(key);
  }
}

/**
 * Self-validation helper (runs cleanly in Node ESM without DOM).
 * Verifies every tile, prop, and avatar grid has uniform exact dimensions & valid palette tokens.
 */
export function validateBarrioSpriteBank() {
  const errors = [];
  let count = 0;

  const expectedDims = {
    fountain_0: [32, 32],
    fountain_1: [32, 32],
    mercado_stall_building: [48, 32],
    orange_tree: [24, 28],
    olive_tree: [24, 28],
    plaza_bench: [24, 14],
    snack_barrel: [16, 18],
    notice_board: [20, 20],
    street_sign: [16, 20],
    lamp_post_day: [12, 28],
    lamp_post_night: [12, 28],
    flower_box: [16, 12],
    interact_badge: [14, 14],
    walk_target: [12, 12],
  };

  for (const [key, grid] of Object.entries(STATIC_BARRIO_GRIDS)) {
    count++;
    if (!Array.isArray(grid) || grid.length === 0) {
      errors.push(`Barrio sprite "${key}" is empty`);
      continue;
    }
    const [expW, expH] = expectedDims[key] || [16, 16];
    if (grid.length !== expH) {
      errors.push(`Barrio sprite "${key}" height ${grid.length} !== expected ${expH}`);
    }
    for (let y = 0; y < grid.length; y++) {
      const row = grid[y];
      if (row.length !== expW) {
        errors.push(`Barrio sprite "${key}" row ${y} width ${row.length} !== expected ${expW}`);
      }
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch !== '.' && ch !== ' ' && !(ch in BARRIO_COLORS)) {
          errors.push(`Barrio sprite "${key}" (${x},${y}) unknown token "${ch}"`);
        }
      }
    }
  }

  // Validate avatar body templates (16×20)
  const validAvatarTokens = new Set([
    '.', ' ', ...Object.keys(AVATAR_STATIC_COLORS),
    '1', '2', '3', '4', 'h', 'H', 'F', 's', 'S', 'L',
  ]);
  for (const [dir, frames] of Object.entries(AVATAR_BODY_GRIDS)) {
    for (let fi = 0; fi < frames.length; fi++) {
      count++;
      const grid = frames[fi];
      if (grid.length !== 20) {
        errors.push(`Avatar body "${dir}[${fi}]" height ${grid.length} !== 20`);
      }
      for (let y = 0; y < grid.length; y++) {
        const row = grid[y];
        if (row.length !== 16) {
          errors.push(`Avatar body "${dir}[${fi}]" row ${y} width ${row.length} !== 16`);
        }
        for (let x = 0; x < row.length; x++) {
          if (!validAvatarTokens.has(row[x])) {
            errors.push(`Avatar body "${dir}[${fi}]" (${x},${y}) unknown token "${row[x]}"`);
          }
        }
      }
    }
  }

  // Validate avatar hair overlays (16×14)
  for (const [style, dirs] of Object.entries(AVATAR_HAIR_OVERLAYS)) {
    for (const [dir, grid] of Object.entries(dirs)) {
      count++;
      if (grid.length !== 14) {
        errors.push(`Avatar hair "${style}.${dir}" height ${grid.length} !== 14`);
      }
      for (let y = 0; y < grid.length; y++) {
        const row = grid[y];
        if (row.length !== 16) {
          errors.push(`Avatar hair "${style}.${dir}" row ${y} width ${row.length} !== 16`);
        }
        for (let x = 0; x < row.length; x++) {
          if (!validAvatarTokens.has(row[x])) {
            errors.push(`Avatar hair "${style}.${dir}" (${x},${y}) unknown token "${row[x]}"`);
          }
        }
      }
    }
  }

  return {
    ok: errors.length === 0,
    count,
    errors,
  };
}
