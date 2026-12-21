/**
 * Mercado del Sol — Block 2: Tu Apartamento 16-Bit Pixel Sprite Bakery
 * Pure static ES module, zero external images or CDN dependencies.
 * Matches the warm Mediterranean 16-bit palette & #2b1810 dark espresso outlines
 * from game/src/render/pixel-sprites.js and game/src/world/barrio-sprites.js.
 *
 * Includes:
 * - 11 Indoor Room Tiles (16x16): oak floorboards, terracotta kitchen floor, 3 wallpapers, ceiling trim, 3 time-of-day windows, doormat
 * - 4 Fixed Apartment Furnishings: apt_bed (32x32), apt_kitchen (32x24), apt_mirror (16x28), apt_mail_table (20x20)
 * - 8 Placeable Cozy Spanish Furniture Sprites: alfombra_sol, planta_olivo, lampara_mesa, silla_madera,
 *   guitarra_pared, mesita_cafe, cuadro_plaza, cojin_terracota
 */

import { PIXEL_PALETTE } from '../render/pixel-sprites.js';

// ============================================================================
// 1. COZY INDOOR MEDITERRANEAN PIXEL PALETTE
// ============================================================================

const APT_COLORS = Object.freeze({
  '.': null,
  ' ': null,
  // Outlines & soft indoor ground shadow
  'k': PIXEL_PALETTE.outline,       // #2b1810 espresso dark outline
  'K': PIXEL_PALETTE.outlineSoft,   // #4a2c1e warm inner line
  'u': PIXEL_PALETTE.outlineBlue,   // #182945 deep cobalt outline
  '_': 'rgba(43, 24, 16, 0.24)',    // soft pixel drop shadow
  // Creams / Linen / Plaster / Pillows
  'w': '#ffffff',
  'W': '#fff5df', // warm sunlit cream
  'c': '#ede0c8', // warm linen mid
  'C': '#d4c1a3', // linen / plaster shadow
  'd': '#b39d7d', // warm mortar / trim shade
  'D': '#8c765a', // deep plaster shadow
  // Honey-Oak Wood Floor & Furniture
  'n': '#4a2614', // dark walnut / wood groove
  'N': '#784222', // rich warm oak shadow
  'm': '#a86536', // honey oak primary
  'M': '#cf8e55', // honey oak lit plank
  'p': '#ebb982', // sunlit honey wood highlight
  'P': '#f7d8a8', // pale spruce / straw rush highlight
  // Terracotta / Cozy Quilt / Pots / Cushions
  't': '#85281a', // terracotta deep
  'T': '#c84b31', // terracotta primary
  'a': '#e46f4a', // terracotta sunlit
  'A': '#f7a57c', // terracotta peach highlight
  // Sunlit Gold / Brass / Lampshade / Sunset
  'y': '#9e6216', // brass dark / ochre shadow
  'Y': '#d68c24', // golden ochre
  'g': '#f4b942', // sunlit gold
  'G': '#ffe07d', // glowing amber lamp / gold highlight
  'L': '#fff6c7', // bright warm lamp glow core
  // Cobalt / Talavera / Windows / Night Sky
  'b': '#122f59', // deep cobalt / night sky
  'B': '#1d4e89', // talavera cobalt
  'z': '#3176bd', // cerulean sky / cobalt wall mid
  'Z': '#5db3e8', // bright plaza day sky / soft cobalt wall
  'i': '#a6e5fa', // mirror / glass sky tint
  'I': '#e3f9ff', // crisp mirror specular highlight
  // Olive Plant / Sage Foliage
  'v': '#27451d', // deep foliage
  'V': '#4a6e32', // olive leaf dark
  'q': '#5b784c', // sage mid-dark
  'Q': '#7c9c69', // sage primary
  'j': '#a5c28e', // sage sunlit
  'J': '#cee3ba', // sage bright highlight
  // Oranges / Bougainvillea / Evening Sunset Accents
  'o': '#c24e0a', // burnt orange
  'O': '#f77f00', // Valencia orange / sunset band
  'e': '#e64545', // scarlet stamp / sunset rose
  'E': '#b82530', // deep crimson
  'f': '#e33b7a', // bougainvillea pink
  'F': '#ff85b3', // bougainvillea highlight
  // Stovetop Iron & Silver Moka Pot
  '0': '#1f1b1a', // cast iron burner
  '1': '#403937', // dark steel
  '2': '#7a7370', // mid steel / silver shadow
  '3': '#b8b2ae', // bright silver moka pot
  '4': '#e6e2de', // specular steel highlight
  // Night indigo
  'x': '#1a2342', // starry night deep indigo
  'X': '#2c3d6b', // starry night mid indigo
});

// ============================================================================
// 2. INDOOR ROOM TILES (16×16)
// ============================================================================

const TILE_GRIDS = {
  // Warm honey-oak Andalusian floorboards A (16×16)
  wood_floor_a: [
    'NNNNNNNNNNNNNNNN',
    'MMpMMMMMMMMMMpMM',
    'MMMMMMMMmMMMMMMM',
    'MMMMMMmMMMMMMNMM',
    'NNNNNNNNNNNNNNNN',
    'MMMMMNMpMMMMMMMM',
    'MMMMMNMMMMMMMMmM',
    'MMMMMNMMmMMMMMMM',
    'NNNNNNNNNNNNNNNN',
    'MMpMMMMMMMMNMMMM',
    'MMMMMMMMMMMNMMpM',
    'MMMmMMMMMMMNMMMM',
    'NNNNNNNNNNNNNNNN',
    'MMMMMMMMMpMMMMMM',
    'MMmMMMMMMMMMMmMM',
    'MMMMMMMMMMMMNMMM',
  ],

  // Honey-oak floorboards B (offset joints + subtle warm grain) (16×16)
  wood_floor_b: [
    'NNNNNNNNNNNNNNNN',
    'MMMMMMMMMMpMMMMM',
    'MMMmMMMMMMMNMMMM',
    'MMMMMMMMMMMNMMmM',
    'NNNNNNNNNNNNNNNN',
    'MMpMMMMMMMMMMMMM',
    'MMMMMMmMMMMMpMMM',
    'MMNMMMMMMMMMMMMM',
    'NNNNNNNNNNNNNNNN',
    'MMMMMMMMMpMMMMMM',
    'MMMMmMMMMMMMmMMM',
    'MMMMMMMNMMMMMMMM',
    'NNNNNNNNNNNNNNNN',
    'MMpMMMMMMMMMMpMM',
    'MMMMMMmMMMMMMMMM',
    'MMNMMMMMMMMMMmMM',
  ],

  // Cozy Spanish terracotta kitchen floor tiles (16×16)
  terracotta_floor: [
    'dddddddddddddddd',
    'dAaaaaaTdAaaaaaT',
    'daTTTTTtdATTTTTt',
    'daTTTTTtdaTTTTTt',
    'daTTaTTtdaTTTTTt',
    'daTTTTTtdaTTaTTt',
    'dTTTTTTtdTTTTTTt',
    'dtttttttdttttttt',
    'dddddddddddddddd',
    'dAaaaaaTdAaaaaaT',
    'daTTTTTtdaTTTTTt',
    'daTTTTTtdaTTaTTt',
    'daTTaTTtdaTTTTTt',
    'daTTTTTtdaTTTTTt',
    'dTTTTTTtdTTTTTTt',
    'dtttttttdttttttt',
  ],

  // Interior wallpaper — Sunlit Warm Cream Plaster + wooden baseboard (16×16)
  wall_indoor_cream: [
    'WWWWWWWWWWWWWWWW',
    'WWcWWWWWWWWWWWWW',
    'WWWWWWWWWWcWWWWW',
    'WWWWWWWWWWWWWWWW',
    'WWWWWWcWWWWWWWWW',
    'WWWWWWWWWWWWcWWW',
    'WWWWWWWWWWWWWWWW',
    'WcWWWWWWWWWWWWWW',
    'WWWWWWWWcWWWWWWW',
    'cccccccccccccccc',
    'CCCCCCCCCCCCCCCC',
    'kkkkkkkkkkkkkkkk',
    'MMpMMMMMMMMMMpMM',
    'mmmmmmmmmmmmmmmm',
    'NNNNNNNNNNNNNNNN',
    'kkkkkkkkkkkkkkkk',
  ],

  // Interior wallpaper — Cozy Andalusian Terracotta Plaster + wooden baseboard (16×16)
  wall_indoor_terracotta: [
    'aaaaaaaaaaaaaaaa',
    'aaAaaaaaaaaaaaaa',
    'aaaaaaaaaaAaaaaa',
    'aaaaaaaaaaaaaaaa',
    'aaaaaaTaaaaaaaaa',
    'aaaaaaaaaaaaAaaa',
    'aaaaaaaaaaaaaaaa',
    'aTaaaaaaaaaaaaaa',
    'aaaaaaaaTaaaaaaa',
    'TTTTTTTTTTTTTTTT',
    'tttttttttttttttt',
    'kkkkkkkkkkkkkkkk',
    'MMpMMMMMMMMMMpMM',
    'mmmmmmmmmmmmmmmm',
    'NNNNNNNNNNNNNNNN',
    'kkkkkkkkkkkkkkkk',
  ],

  // Interior wallpaper — Soft Talavera Cobalt Plaster + cream trim + baseboard (16×16)
  wall_indoor_cobalt: [
    'zzzzzzzzzzzzzzzz',
    'zzZzzzzzzzzzzzzz',
    'zzzzzzzzzzZzzzzz',
    'zzzzzzzzzzzzzzzz',
    'zzzzzzBzzzzzzzzz',
    'zzzzzzzzzzzzZzzz',
    'zzzzzzzzzzzzzzzz',
    'zBzzzzzzzzzzzzzz',
    'zzzzzzzzBzzzzzzz',
    'BBBBBBBBBBBBBBBB',
    'WWWWWWWWWWWWWWWW',
    'kkkkkkkkkkkkkkkk',
    'MMpMMMMMMMMMMpMM',
    'mmmmmmmmmmmmmmmm',
    'NNNNNNNNNNNNNNNN',
    'kkkkkkkkkkkkkkkk',
  ],

  // Top ceiling beam & plaster cornice molding border tile (16×16)
  wall_trim: [
    'kkkkkkkkkkkkkkkk',
    'nnnnnnnnnnnnnnnn',
    'NNNNNNNNNNNNNNNN',
    'mmmmmmmmmmmmmmmm',
    'MMpMMMMMMMMMMpMM',
    'mmmmmmmmmmmmmmmm',
    'nnnnnnnnnnnnnnnn',
    'kkkkkkkkkkkkkkkk',
    'dddddddddddddddd',
    'CCCCCCCCCCCCCCCC',
    'cccccccccccccccc',
    'WWWWWWWWWWWWWWWW',
    'WWWWWWcWWWWWWWWW',
    'WWWWWWWWWWWWcWWW',
    'WWWWWWWWWWWWWWWW',
    'cccccccccccccccc',
  ],

  // Arched Spanish apartment window — Sunlit Morning/Afternoon Plaza Sky (16×16)
  window_day: [
    '....kkkkkkkk....',
    '..kkNmmmmmmNkk..',
    '.kNmkkZZZZkkMmk.',
    '.kNmkZWWZZZkmNk.',
    'kNmkZWWWWZZZkmNk',
    'kNmkZZWWZZZZkmNk',
    'kNmkZZZiiZZZkmNk',
    'kNmkkkkkkkkkkmNk',
    'kNmkZZZiiZZZkmNk',
    'kNmkTTaaTTaakmNk',
    'kNmkTTTTTTTTkmNk',
    'kNmkWWcWWcWWkmNk',
    'kNmkkkkkkkkkkmNk',
    'kMMpMMMMMMMMpMMk',
    'kNNNNNNNNNNNNNNk',
    'kkkkkkkkkkkkkkkk',
  ],

  // Arched Spanish apartment window — Warm Golden Sunset Evening (16×16)
  window_evening: [
    '....kkkkkkkk....',
    '..kkNmmmmmmNkk..',
    '.kNmkkzaaakkmNk.',
    '.kNmkaaOOaakmNk.',
    'kNmkaOOGGOOakmNk',
    'kNmkOOGLLGOOkmNk',
    'kNmkOGGLLGGOkmNk',
    'kNmkkkkkkkkkkmNk',
    'kNmkOOggggOOkmNk',
    'kNmktTtttTTtkmNk',
    'kNmkttttttttkmNk',
    'kNmkDDdDDdDDkmNk',
    'kNmkkkkkkkkkkmNk',
    'kMMpMMMMMMMMpMMk',
    'kNNNNNNNNNNNNNNk',
    'kkkkkkkkkkkkkkkk',
  ],

  // Arched Spanish apartment window — Cozy Starry Andalusian Night (16×16)
  window_night: [
    '....kkkkkkkk....',
    '..kkNmmmmmmNkk..',
    '.kNmkkxxxxkkmNk.',
    '.kNmkxGxxGGkmNk.',
    'kNmkxxxxGxxxkmNk',
    'kNmkxxXxxGxxkmNk',
    'kNmkxGxxXxxxkmNk',
    'kNmkkkkkkkkkkmNk',
    'kNmkxXXxxXXxkmNk',
    'kNmkbbbbbbbbkmNk',
    'kNmkbbGbbGbbkmNk',
    'kNmkbbbbbGbbkmNk',
    'kNmkkkkkkkkkkmNk',
    'kMMpMMMMMMMMpMMk',
    'kNNNNNNNNNNNNNNk',
    'kkkkkkkkkkkkkkkk',
  ],

  // Woven Spanish exit doormat resting on floorboards (16×16)
  doormat_exit: [
    'NNNNNNNNNNNNNNNN',
    'MMpMMMMMMMMMMpMM',
    'MkkkkkkkkkkkkkkM',
    'MkBBBBBBBBBBBBkM',
    'MkBggggggggggBkM',
    'MkBgTTggggTTgBkM',
    'MkBgggTggTgggBkM',
    'MkBggggTTggggBkM',
    'MkBgTTggggTTgBkM',
    'MkBgggTTTTgggBkM',
    'MkBggggggGgggBkM',
    'MkBggggggggggBkM',
    'MkBBBBBBBBBBBBkM',
    'MkkkkkkkkkkkkkkM',
    'M______________M',
    'NNNNNNNNNNNNNNNN',
  ],
};

// ============================================================================
// 3. FIXED APARTMENT FURNISHINGS
// ============================================================================

const FIXED_GRIDS = {
  // Cozy rustic Spanish wooden bed with fluffy pillows & stitched terracotta-gold quilt (32×32)
  apt_bed: [
    '..kkkk....................kkkk..',
    '.kMppMk..................kMppMk.',
    '.kNmmNk.kkkkkkkkkkkkkkkk.kNmmNk.',
    '.kNmmNkkMMpMMMMMMMMMMpMMkkNmmNk.',
    '.kNmmNkNmmmmmmmmmmmmmmmmNkNmmNk.',
    '.kNmmNkNmmNNNNNNNNNNNNmmNkNmmNk.',
    '.kNmmNkNmmNkkkkkkkkkkNmmNkNmmNk.',
    '.kNmmNkNmmkWWwwwwWWwwkmmNkNmmNk.',
    '.kNmmNkNmkWWwwwwWWwwwwkmNkNmmNk.',
    '.kNmmNkNmkWWcWWcWWcWWckmNkNmmNk.',
    '.kNmmNkNmkCCCccCCCccCCkmNkNmmNk.',
    '.kNmmNkkNkkkkkkkkkkkkkkNkkNmmNk.',
    '.kNmmkWWWWWWWWWWWWWWWWWWWWkmmNk.',
    '.kNmmkWccccccccccccccccccWkmmNk.',
    '.kNmmkkkkkkkkkkkkkkkkkkkkkkmmNk.',
    '.kNmmkTaaTTTTTggggTTTTTaaTkmmNk.',
    '.kNmmkTTTTTTggGGGGggTTTTTTkmmNk.',
    '.kNmmkTTTTggGTTTTTTGggTTTTkmmNk.',
    '.kNmmkTTTggGTaaTTaaTGggTTTkmmNk.',
    '.kNmmkTTggGTTTggggTTTGggTTkmmNk.',
    '.kNmmkTTggGTTgGGGGgTTGggTTkmmNk.',
    '.kNmmkTTTggGTTTggTTTGggTTTkmmNk.',
    '.kNmmkTTTTggGTTTTTTGggTTTTkmmNk.',
    '.kNmmkTTTTTTggGGGGggTTTTTTkmmNk.',
    '.kNmmkTTTTTTTTggggTTTTTTTTkmmNk.',
    '.kNmmkttttttttYYYYttttttttkmmNk.',
    '.kNmmkkkkkkkkkkkkkkkkkkkkkkmmNk.',
    '.kNmmNMMpMMMMMMMMMMMMMMpMMNmmNk.',
    '.kNmmNmmmmmmmmmmmmmmmmmmmmNmmNk.',
    '.kNnnNnnnnnnnnnnnnnnnnnnnnNnnNk.',
    '.kNnk______________________knNk.',
    '..kk..____________________..kk..',
  ],

  // Cozy Andalusian Talavera Kitchenette with Moka pot, cutting board & fruit bowl (32×24)
  apt_kitchen: [
    'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
    'kBWWzBWWggWWBzWWBWWzBWWggWWBzWWk',
    'kBWzBWWgGGgWWBzWBWzBWWgGGgWWBzWk',
    'kBWWzBWWggWWBzWWBWWzBWWggWWBzWWk',
    'kBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBk',
    'kBBkkkBBBBBBBBBBBBBBBBBBBBBBBBBk',
    'kBk343kBBBBBBBBBBBBBBBBBBkkkBBBk',
    'kBk343kkkBBBBBBBBBBBBBBkkOgOkkBk',
    'kBk232k1kBBBBkMMMMMMkBkOqgOqgOkB',
    'kBk343k1kBBBBkMppppMkBkTaaTTaaTk',
    'kBk232kkBBBBBkMMMMMMkBkkTTTTTTkk',
    'k00000000kMMMpMMMMMMMpMMkkkkkkMk',
    'k01100110kmmmmmmmmmmmmmmmmmmmmmk',
    'k00000000kNNNNNNNNNNNNNNNNNNNNNk',
    'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
    'kNmmMmmmmmmNmmkNmmMmmmmmmNmmMmmk',
    'kNmNmmmmmmNmNkkNmNmmmmmmNmNmmMmk',
    'kNmNmggmmmNmNkkNmNmggmmmNmNmmMmk',
    'kNmNmmmmmmNmNkkNmNmmmmmmNmNmmMmk',
    'kNmNmmmmmmNmNkkNmNmmmmmmNmNmmMmk',
    'kNmmNNNNNNmmNkkNmmNNNNNNmmNmmMmk',
    'kNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNk',
    'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
    '.______________________________.',
  ],

  // Arched antique brass & walnut standing dressing mirror (16×28)
  apt_mirror: [
    '.....kkkkkk.....',
    '...kkGGGGGGkk...',
    '..kGGgkkkkGgGk..',
    '.kGgkiIIIIikgGk.',
    '.kGkiIIwwIIikGk.',
    'kGgkiIwwiiiiigGk',
    'kGkiIwwiiiiiiikG',
    'kGkiiwiiiiiiiiGk',
    'kGkiiiiiiiiiiiGk',
    'kGkiiiiiiwwiiiGk',
    'kGkiiiiiwwiiiiGk',
    'kGkiiiiwwiiiiiGk',
    'kGkiiiwwiiiiiiGk',
    'kGkiiwwiiiiiiiGk',
    'kGkiiiiiiiiiiiGk',
    'kGkiiiiiiiiiiiGk',
    'kGkiZZZZZZZZZiGk',
    'kGkiZZZZZZZZZiGk',
    'kGgkkkkkkkkkkgGk',
    '.kGggggggggggGk.',
    '.kkNmmmmmmmmNkk.',
    '..kNmk....kmNk..',
    '..kNmk....kmNk..',
    '..kNmk....kmNk..',
    '.kNNmk....kmNNk.',
    '.knnnk....knnnk.',
    '.kkkk______kkkk.',
    '..____________..',
  ],

  // Wooden entryway console mail table with Spanish postcards & flower bud vase (20×20)
  apt_mail_table: [
    '.............kk.....',
    '............kFPk....',
    '............kVjk....',
    '...kkkkkkk..kTTk....',
    '..kWWWWWeeK.kTtk....',
    '.kWWBBWWWWWk.kk.....',
    '.kWccccccWWk........',
    'kkkkkkkkkkkkkkkkkkkk',
    'kMMpMMMMMMMMMMMMpMMk',
    'kmmmmmmmmmmmmmmmmmmk',
    'kNNNNNNNNNNNNNNNNNNk',
    'kNmkNNNNgGGgNNNNkmNk',
    'kNmkNNNNNNNNNNNNkmNk',
    'kNmkmmmmmmmmmmmmkmNk',
    'kNmk............kmNk',
    'kNmkmmmmmmmmmmmmkmNk',
    'kNmkNNNNNNNNNNNNkmNk',
    'kNnk............knNk',
    'kkkk............kkkk',
    '.__________________.',
  ],
};

// ============================================================================
// 4. PLACEABLE COZY SPANISH FURNITURE SPRITES (8 items)
// ============================================================================

const FURNITURE_GRIDS = {
  // Woven golden-sun & cobalt-blue Spanish area rug (32×24, flat floor layer)
  alfombra_sol: [
    '..kkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
    'kkBBBBBBBBBBBBBBBBBBBBBBBBBBBBkk',
    'WKBggggggggggggggggggggggggggBKW',
    'ckBgTTggggggggggggggggggggTTgBkc',
    'WKBgTTgBBBBBBBBBBBBBBBBBBgTTgBKW',
    'ckBggggBWWWWWWWWWWWWWWWWBggggBkc',
    'WKBggggBWTTWWggGGggWWTTWBggggBKW',
    'ckBggggBWWWWgGggggGgWWWWBggggBkc',
    'WKBggggBWWWgGggGGggGgWWWBggggBKW',
    'ckBggggBWWgGgGGGGGGgGgWWBggggBkc',
    'WKBggggBWWgGgGGwwGGgGgWWBggggBKW',
    'ckBggggBWWgGgGGwwGGgGgWWBggggBkc',
    'WKBggggBWWgGgGGGGGGgGgWWBggggBKW',
    'ckBggggBWWWgGggGGggGgWWWBggggBkc',
    'WKBggggBWWWWgGggggGgWWWWBggggBKW',
    'ckBggggBWTTWWggGGggWWTTWBggggBkc',
    'WKBggggBWWWWWWWWWWWWWWWWBggggBKW',
    'ckBgTTgBBBBBBBBBBBBBBBBBBgTTgBkc',
    'WKBgTTggggggggggggggggggggTTgBKW',
    'ckBggggggggggggggggggggggggggBkc',
    'WKBYYYYYYYYYYYYYYYYYYYYYYYYYYBKW',
    'kkBBBBBBBBBBBBBBBBBBBBBBBBBBBBkk',
    '..kkkkkkkkkkkkkkkkkkkkkkkkkkkk..',
    '................................',
  ],

  // Potted silvery-green Mediterranean olive plant (16×24)
  planta_olivo: [
    '.....kk..kk.....',
    '....kjJkkJjk....',
    '...kjQQQQQQjk...',
    '..kJQjJQQJjQJk..',
    '.kQQjJQQQQjJQQk.',
    '.kQqQQQQQQQQqQk.',
    'kQqQQjJQQjJQQqQk',
    'kQqqQQQQQQQQqqQk',
    '.kqqQQjJJjQQqqk.',
    '..kqqQQQQQQqqk..',
    '...kkqqqqqqkk...',
    '.....kkNmk......',
    '......kNmk......',
    '....kkNmmNkk....',
    '..kkkkkkkkkkkk..',
    '.kTaaTTTTTTTaaTk',
    '.kTTTTTTTTTTTTtk',
    '..kkTTTTTTTTtkk.',
    '...kTaaTTTTttk..',
    '...kTTTaaTTttk..',
    '...kTTTTTTTTtk..',
    '....ktttttttk...',
    '.....kkkkkkk....',
    '...._________...',
  ],

  // Warm brass lamp with cozy glowing amber lampshade (16×20)
  lampara_mesa: [
    '....kkkkkkkk....',
    '...kGGLLLLGGk...',
    '..kGGLLwwLLGGk..',
    '..kGGGLLLLGGGk..',
    '.kGGGGLLLLGGGGk.',
    '.kgggGGGGGGgggk.',
    '.kYYYYggggYYYYk.',
    '..kkkkkkkkkkkk..',
    '......kGgk......',
    '......kYgk......',
    '......kGgk......',
    '......kYgk......',
    '......kGgk......',
    '.....kYGgk......',
    '....kYYGGYk.....',
    '...kYYYYYYYk....',
    '...kgyyyyygk....',
    '....kkkkkkk.....',
    '..._________....',
    '....._____......',
  ],

  // Handcrafted rustic Spanish wooden studio chair (16×18)
  silla_madera: [
    '...kkkkkkkkkk...',
    '..kMppMMMMppMk..',
    '..kNmmNNNNmmNk..',
    '..kNmkkNmkkMNk..',
    '..kNmkkNmkkMNk..',
    '..kNmmNNNNmmNk..',
    '..kNmkkNmkkMNk..',
    '..kNmkkNmkkMNk..',
    '.kkNmmmmmmmmNkk.',
    'kMPPPPPPpPPPPPmk',
    'kMPpPPpPPpPPpPmk',
    'kNmmmmmmmmmmmmNk',
    '.kNmk......kmNk.',
    '.kNmkNNNNNNkmNk.',
    '.kNmk......kmNk.',
    '.kNnk......knNk.',
    '.kkkk......kkkk.',
    '.______________.',
  ],

  // Spanish classical acoustic guitar resting on wooden stand (16×24)
  guitarra_pared: [
    '......kkkk......',
    '.....kNmMNk.....',
    '.....kNmmNk.....',
    '......kNNk......',
    '......kNMk......',
    '......kNMk......',
    '......kNMk......',
    '......kNMk......',
    '....kkkNMkkk....',
    '...kMppNMppMk...',
    '..kMpPPNMpPPMk..',
    '..kMpPk00kPPMk..',
    '...kMpkk0kPMk...',
    '...kMpPPpPPMk...',
    '..kMpPPpPPpPMk..',
    '.kMpPPPpPPpPPMk.',
    '.kMpPPNNNNPPPMk.',
    '.kMppPPPPPPppMk.',
    '..kMMpPPPPpMMk..',
    '...kNNMMMMNNk...',
    '..kkNkkkkkkNkk..',
    '.kNnk......knNk.',
    '.kkkk......kkkk.',
    '..____________..',
  ],

  // Low Talavera-tiled coffee table with tiny ceramic teacup (24×16)
  mesita_cafe: [
    '.............kkk........',
    '............kWKWk.......',
    '..kkkkkkkkkkkWWBkkkkkk..',
    '.kMMpMMMMMMMMkWWkMMpMMk.',
    'kMmBBBBBBBBBBkkkkBBBBmMk',
    'kMmBWWzBWWggWWBzWWBWWmMk',
    'kMmBWzBWWgGGgWWBzWBWzmMk',
    'kMmBWWzBWWggWWBzWWBWWmMk',
    'kMmBBBBBBBBBBBBBBBBBBmMk',
    'kNmmmmmmmmmmmmmmmmmmmmNk',
    'kNNNNNNNNNNNNNNNNNNNNNNk',
    '.kNmk..............kmNk.',
    '.kNmk..............kmNk.',
    '.kNnk..............knNk.',
    '.kkkk______________kkkk.',
    '..____________________..',
  ],

  // Ornate gold-framed miniature sunset painting of La Plaza del Sol (20×16)
  cuadro_plaza: [
    'kkkkkkkkkkkkkkkkkkkk',
    'kGGGGGGGGGGGGGGGGGGk',
    'kGykzzzzzzzzzzzzkyGk',
    'kGykzaaaGLLGaaazkyGk',
    'kGykOOOGGwwGGOOOkyGk',
    'kGykaOOggggggOOakyGk',
    'kGykTTTTaTTaTTTTkyGk',
    'kGykWWcWWcWWcWWWkyGk',
    'kGykWWkWWkkWWkWWkyGk',
    'kGykccccBiiBcccckyGk',
    'kGykCCCCBZZBCCCCkyGk',
    'kGykddddBBBBddddkyGk',
    'kGykkkkkkkkkkkkkkyGk',
    'kGggggggggggggggggGk',
    'kkkkkkkkkkkkkkkkkkkk',
    '.__________________.',
  ],

  // Plump hand-stitched terracotta & ochre floor cushion (16×14)
  cojin_terracota: [
    '................',
    '.kk.kkkkkkkk.kk.',
    'kGkkTaaTTaaTkkGk',
    '.kkTaaGGGGaaTkk.',
    '..kTTgGWWGgTTk..',
    '..kTgGWTTWGgTk..',
    '..kTgGWWWWGgTk..',
    '..kTTgGWWGgTTk..',
    '..kTTTGGGGTTTk..',
    '.kkTTTTttTTTTkk.',
    'kYkkttttttttkkYk',
    '.kk.kkkkkkkk.kk.',
    '..____________..',
    '....________....',
  ],
};

// ============================================================================
// 5. REGISTRY & CACHES
// ============================================================================

const STATIC_APT_GRIDS = Object.freeze({
  ...TILE_GRIDS,
  ...FIXED_GRIDS,
  ...FURNITURE_GRIDS,
});

export const APARTMENT_TILE_KEYS = Object.freeze(Object.keys(TILE_GRIDS));
export const APARTMENT_FIXED_KEYS = Object.freeze(Object.keys(FIXED_GRIDS));
export const APARTMENT_FURNITURE_KEYS = Object.freeze(Object.keys(FURNITURE_GRIDS));
export const APARTMENT_SPRITE_KEYS = Object.freeze(Object.keys(STATIC_APT_GRIDS));

const aptCanvasCache = new Map();
const aptDataUrlCache = new Map();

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

function bakeGridToCanvas(grid) {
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
      const color = APT_COLORS[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

// ============================================================================
// 6. PUBLIC API
// ============================================================================

/**
 * Get the native pixel dimensions `{ width, height }` of any Apartment tile or sprite.
 */
export function getApartmentSpriteSize(key) {
  const grid = STATIC_APT_GRIDS[key];
  if (!grid) return { width: 16, height: 16 };
  return { width: grid[0].length, height: grid.length };
}

/**
 * Lazily bake and retrieve the 1× offscreen canvas for an Apartment tile, furnishing, or furniture sprite.
 */
export function getApartmentSpriteCanvas(key) {
  if (!key || !STATIC_APT_GRIDS[key]) return null;
  if (aptCanvasCache.has(key)) {
    return aptCanvasCache.get(key);
  }
  const canvas = bakeGridToCanvas(STATIC_APT_GRIDS[key]);
  if (canvas) {
    aptCanvasCache.set(key, canvas);
  }
  return canvas;
}

/**
 * Draw any Apartment furnishing, furniture item, or tile at crisp integer-snapped coordinates
 * with `ctx.imageSmoothingEnabled = false`.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} key
 * @param {number} x
 * @param {number} y
 * @param {number} [scale=3]
 * @param {{ flipX?: boolean, anchorX?: number, anchorY?: number, alpha?: number }} [opts]
 * @returns {boolean}
 */
export function drawApartmentSprite(ctx, key, x, y, scale = 3, opts = {}) {
  const sprite = getApartmentSpriteCanvas(key);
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
 * Convenience top-left anchored (`anchorX = 0, anchorY = 0`) tile renderer for room tile loops.
 */
export function drawApartmentTile(ctx, tileKey, x, y, scale = 3, opts = {}) {
  return drawApartmentSprite(ctx, tileKey, x, y, scale, {
    anchorX: 0,
    anchorY: 0,
    ...opts,
  });
}

/**
 * Render (and cache) a crisp scaled PNG data URL for any Apartment sprite or furniture item.
 * Ideal for pixelated furniture icons in the Decor Drawer & Home Catalog!
 *
 * @param {string} key
 * @param {number} [scale=3]
 * @returns {string}
 */
export function getApartmentSpriteDataUrl(key, scale = 3) {
  if (!key || !STATIC_APT_GRIDS[key]) return '';
  const s = Math.max(1, Math.round(Number(scale) || 3));
  const cacheKey = `${key}@${s}`;
  if (aptDataUrlCache.has(cacheKey)) {
    return aptDataUrlCache.get(cacheKey);
  }

  const src = getApartmentSpriteCanvas(key);
  if (!src || typeof src.toDataURL !== 'function') return '';

  const out = createOffscreenCanvas(src.width * s, src.height * s);
  if (!out || typeof out.toDataURL !== 'function') return '';
  const ctx = out.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0, src.width, src.height, 0, 0, out.width, out.height);

  const url = out.toDataURL('image/png');
  aptDataUrlCache.set(cacheKey, url);
  return url;
}

/**
 * Pre-bake all Apartment tiles, fixed furnishings, and placeable furniture into offscreen canvases.
 */
export function prebakeApartmentSprites() {
  for (const key of APARTMENT_SPRITE_KEYS) {
    getApartmentSpriteCanvas(key);
  }
}

/**
 * Self-validation helper (runs cleanly in Node ESM without DOM).
 * Verifies every Apartment tile, furnishing, and furniture grid has exact expected dimensions and valid palette tokens.
 */
export function validateApartmentSpriteBank() {
  const errors = [];
  let count = 0;

  const expectedDims = {
    apt_bed: [32, 32],
    apt_kitchen: [32, 24],
    apt_mirror: [16, 28],
    apt_mail_table: [20, 20],
    alfombra_sol: [32, 24],
    planta_olivo: [16, 24],
    lampara_mesa: [16, 20],
    silla_madera: [16, 18],
    guitarra_pared: [16, 24],
    mesita_cafe: [24, 16],
    cuadro_plaza: [20, 16],
    cojin_terracota: [16, 14],
  };

  for (const [key, grid] of Object.entries(STATIC_APT_GRIDS)) {
    count++;
    if (!Array.isArray(grid) || grid.length === 0) {
      errors.push(`Apartment sprite "${key}" is empty`);
      continue;
    }
    const [expW, expH] = expectedDims[key] || [16, 16];
    if (grid.length !== expH) {
      errors.push(`Apartment sprite "${key}" height ${grid.length} !== expected ${expH}`);
    }
    for (let y = 0; y < grid.length; y++) {
      const row = grid[y];
      if (row.length !== expW) {
        errors.push(`Apartment sprite "${key}" row ${y} width ${row.length} !== expected ${expW}`);
      }
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch !== '.' && ch !== ' ' && !(ch in APT_COLORS)) {
          errors.push(`Apartment sprite "${key}" (${x},${y}) unknown token "${ch}"`);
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
