/**
 * Mercado del Sol — 16-Bit Cozy Pixel-Art Sprite Bakery
 * Pure static ES module, zero external images or CDN dependencies.
 * Handcrafted pixel art inspired by Stardew Valley / Dave the Diver / sunlit Andalusian plazas.
 *
 * All sprites use integer pixel grids with dark warm espresso outlines (#2b1810),
 * 2-3 shading ramps, specular highlights, and subtle dithering.
 * Offscreen canvases are lazily baked and cached for 60fps rendering with
 * `imageSmoothingEnabled = false`.
 */

import {
  INGREDIENT_IDS,
  MODIFIER_IDS,
  CUSTOMER_ARCHETYPES,
  CUSTOMER_MOODS,
  UPGRADE_IDS,
  TEMP_STATES,
  SIZES,
} from '../engine/contract.js';

/**
 * Shared warm Mediterranean 16-bit color palette.
 * Exported so canvas-renderer.js and vfx.js can match exact tones.
 */
export const PIXEL_PALETTE = Object.freeze({
  outline: '#2b1810',
  outlineSoft: '#4a2c1e',
  outlineBlue: '#182945',
  terracottaDark: '#8c2b1d',
  terracotta: '#c84b31',
  terracottaLight: '#e6724c',
  terracottaPeach: '#f6a77e',
  goldDark: '#9e6216',
  gold: '#f4b942',
  goldLight: '#ffe07d',
  goldCream: '#fff4bd',
  cobaltDark: '#122f59',
  cobalt: '#1d4e89',
  cobaltMid: '#3176bd',
  cobaltLight: '#68b4e8',
  ice: '#b7ecfc',
  iceBright: '#e8fbff',
  oliveDark: '#2c4a20',
  olive: '#5a7d3a',
  oliveLight: '#88b04b',
  oliveBright: '#bdd973',
  creamDark: '#bfa98e',
  creamMid: '#e3d0b5',
  cream: '#fff5df',
  white: '#ffffff',
  woodDark: '#472515',
  wood: '#784224',
  woodMid: '#a86437',
  woodLight: '#d49359',
  woodPale: '#efc08b',
  redDark: '#6b141e',
  red: '#b82530',
  redBright: '#e64545',
  pink: '#f28c96',
  bougainvillea: '#d92b6b',
  bougainvilleaLight: '#ff70a6',
  plumDark: '#42264f',
  plum: '#6d457d',
  plumLight: '#a472b8',
  plumPale: '#dfc2ed',
  charcoalDark: '#1c1716',
  charcoal: '#332b29',
  charcoalMid: '#524744',
  smoke: '#8a7e7a',
  smokeLight: '#bab0ac',
  tealDark: '#1b635a',
  teal: '#2a9d8f',
  tealLight: '#5ec9ba',
  orangeDark: '#bf5208',
  orange: '#f77f00',
  orangeLight: '#ffad33',
  blush: '#eb7d73',
});

/**
 * Default character-to-hex lookup used by all pixel grids.
 * '.' and ' ' represent transparent pixels.
 */
const BASE_COLORS = Object.freeze({
  '.': null,
  ' ': null,
  // Outlines & Neutrals
  'k': '#2b1810', // espresso dark outline
  'K': '#4a2c1e', // warm inner outline / dark roast
  'u': '#182945', // deep navy outline
  'w': '#ffffff', // pure white specular glint
  'W': '#fff5df', // warm cream highlight
  'c': '#e8d7bc', // warm ceramic mid
  'C': '#bfa98e', // warm ceramic shadow
  // Charcoal / Iron / Smoke
  '0': '#1c1716', // charred black
  '1': '#332b29', // cast iron dark
  '2': '#524744', // iron mid
  '3': '#7d726e', // iron light / smoke dark
  '4': '#b3a8a3', // smoke light
  // Terracotta & Oranges
  't': '#8c2b1d', // terracotta deep shadow
  'T': '#c84b31', // terracotta primary
  'a': '#e6724c', // terracotta bright
  'A': '#f6a77e', // peach highlight
  'o': '#c2510a', // deep orange
  'O': '#f77f00', // vibrant orange
  'q': '#ffad33', // bright citrus orange
  // Reds & Berries & Bougainvillea
  'r': '#6b141e', // deep crimson shadow
  'R': '#b82530', // rich spanish red
  'e': '#e64545', // bright chili / tomato red
  'E': '#f28c96', // soft rose / marbling pink
  'm': '#b81d5c', // bougainvillea shadow
  'M': '#e33b7a', // bougainvillea vibrant
  'f': '#ff85b3', // bougainvillea highlight
  // Golds & Yellows
  'y': '#9e6216', // ochre / brass dark
  'Y': '#d68c24', // golden amber
  'g': '#f4b942', // sunlit gold
  'G': '#ffe07d', // butter yellow highlight
  'L': '#fff4bd', // pale lemon / cream
  // Woods & Breads
  'n': '#472515', // dark espresso / roasted wood
  'N': '#784224', // medium wood / crust shadow
  'd': '#a86437', // warm wood / baked crust
  'D': '#d49359', // golden crust / kraft paper
  'p': '#efc08b', // pale toast / kraft highlight
  // Cobalt & Water & Ice
  'b': '#122f59', // deep cobalt
  'B': '#1d4e89', // talavera cobalt
  'z': '#3176bd', // cerulean blue
  'Z': '#5db3e8', // clear water blue
  'i': '#a6e5fa', // frost cyan
  'I': '#e3f9ff', // bright ice highlight
  // Olives & Greens
  'v': '#2c4a20', // deep olive shadow
  'V': '#5a7d3a', // olive leaf primary
  'l': '#88b04b', // bright olive / oil
  'h': '#c2de64', // golden olive oil sheen
  // Purples / Onion / Plum
  's': '#42264f', // deep plum
  'S': '#6d457d', // plum / red onion dark
  'j': '#a472b8', // purple onion bright
  'J': '#dfc2ed', // lilac sheen
  // Teal
  'x': '#1b635a', // teal dark
  'X': '#2a9d8f', // teal mid
  'Q': '#66cfc0', // teal bright
});

// ============================================================================
// 1. FOOD & DRINK SPRITES (16×16) — 10 ingredients + burnt variant
// ============================================================================

const FOOD_GRIDS = {
  // Ceramic Talavera cup with golden crema & rising steam
  cafe: [
    '.....4...4......',
    '....4.....4.....',
    '.....4...4......',
    '...kkkkkkkkk....',
    '..kKnggggnKkk...',
    '.kWKnnggnnKWkkk.',
    '.kWWKKKKKKWWkWk.',
    '.kWWWWWWWWWWkck.',
    '.kBBzBWWBzBBkck.',
    '..kWWWWWWWWkkk..',
    '..kWWcWWcWWk....',
    '.kkcccccccckk...',
    'kBWWccccccWWBk..',
    '.kBBccccccBBk...',
    '..kkkkkkkkkk....',
    '................',
  ],

  // Clear Andalusian water glass with crisp cyan meniscus & glint
  agua: [
    '....kkkkkkkk....',
    '...kIiiiiiiIk...',
    '...kIwwiiiiik...',
    '...kZiiiiiiZk...',
    '...kZwZZZZZZk...',
    '...kZwZZZZzZk...',
    '....kZwZZzzk....',
    '....kZwZZizk....',
    '....kZwZzzzk....',
    '....kZzzzzzk....',
    '....kZzzbzzk....',
    '....kIzzzzzk....',
    '....kIiiizzk....',
    '.....kbbbbk.....',
    '.....kkkkkk.....',
    '................',
  ],

  // Fresh orange juice with striped straw & perched citrus slice
  zumo: [
    '...kk...........',
    '..kRek....kkkk..',
    '...kWek..kGqGok.',
    '....kWekkgWqgOk.',
    '...kkkekkgqgqOk.',
    '...kIqOOqOqkOok.',
    '...kIwOOqOOkkk..',
    '...kIwOOOOOk....',
    '....kIwOOOok....',
    '....kIOOOook....',
    '....kIOOOook....',
    '....kIOooook....',
    '....kIOooook....',
    '.....kioook.....',
    '.....kkkkkk.....',
    '................',
  ],

  // Crossed golden-ridged Spanish churros dusted with sugar
  churro: [
    '..........kkk...',
    '.........kGgk...',
    '........kGgYk...',
    '..kkk..kGgYyk...',
    '.kGggkkGgYyk....',
    '.kYgGggGgYk.....',
    '..kYggGGyk......',
    '...kyGGgYk......',
    '...kGgGggYk.....',
    '..kGgYgYggYk....',
    '.kGgYyk.kygYk...',
    '.kGYyk...kyYyk..',
    '.kkyk.....kyyk..',
    '..kk.......kkk..',
    '................',
    '................',
  ],

  // Crusty rustic Spanish pan de pueblo loaf/slice with flour dusting
  pan: [
    '................',
    '................',
    '....kkkkkkkk....',
    '..kkDDpWWpDDkk..',
    '.kDDpDDppDDpDDk.',
    'kDdpDddppdDDddDk',
    'kNdDDddDDddDDdNk',
    'kNddDDppppDDddNk',
    'kNWppppppppppWNk',
    'kNWppWppppWppWNk',
    'kNWWppppppppWWNk',
    'kNWWppWppWppWWNk',
    '.kNWWWWWWWWWWnk.',
    '.kNnnnWWWWnnnNk.',
    '..kkkkkkkkkkkk..',
    '................',
  ],

  // Classic 3/4 wedge of Tortilla Española (potato omelette)
  tortilla: [
    '................',
    '......kkkk......',
    '....kkGggGkk....',
    '...kGggYYggGk...',
    '..kGgYgGGgYgGk..',
    '.kGgGggGGggGgYk.',
    'kYgggGGggGGgggYk',
    'kYggggYggYggggYk',
    'kNYYYYYYYYYYYYNk',
    'kNLGLLGLLGLLGLNk',
    'kNGLLGLLGGLLGLNk',
    '.kNLLGLGLLGLLNk.',
    '..kNNGLLGLLNNk..',
    '...kkNNNNNNkk...',
    '.....kkkkkk.....',
    '................',
  ],

  // Terracotta bowl of chilled crimson gazpacho with olive oil & veggie garnish
  gazpacho: [
    '................',
    '................',
    '...kkkkkkkkkk...',
    '.kkeeRRRRRReekk.',
    'keRReeelleeeRRek',
    'kRReeVlWGlleRRRk',
    'kTeeRReeelReeTTk',
    'kTaaTTTTTTTTaaTk',
    'kTTaTTTTTTTTTTTk',
    '.kTTTTTaaTTTTtk.',
    '.kTTTTTaaTTTttk.',
    '..kTTTTTTTTttk..',
    '...kttttttttk...',
    '....kttttttk....',
    '.....kkkkkk.....',
    '................',
  ],

  // Sizzling spiced paprika chorizo sausage with grill marks & glint
  chorizo: [
    '................',
    '................',
    '.........kkkk...',
    '.......kkRReek..',
    '.....kkReeweRek.',
    '....kReekReeRek.',
    '...kReekReekRrk.',
    '..kReeReekReRrk.',
    '.kReekReeReRrk..',
    '.kReeReeRRrrk...',
    'kkReRRRrrrkk....',
    'kWkrRrrrkk......',
    '.kkrrrrk........',
    '...kkkk.........',
    '................',
    '................',
  ],

  // Manchego cheese wedge with woven herringbone rind & aged pores
  queso: [
    '................',
    '........kkkk....',
    '......kkGGGGkk..',
    '....kkGGGgGGGyk.',
    '..kkGGGGGGGGGdyk',
    '.kGGLLGGGGGGGydk',
    'kGLLGGLGGGGGGdyk',
    'kGLGLLGGGGGGGydk',
    'kGGGGggGGgGGGdyk',
    'kGGgGGGggGGGGydk',
    'kGGGGGGGGGGggdyk',
    'kGggGGGGGGGGGyk.',
    '.kggggggggggyk..',
    '..kkkkkkkkkkk...',
    '................',
    '................',
  ],

  // Fanned ruby-red Jamón Ibérico slices on rustic wooden board
  jamon: [
    '................',
    '................',
    '....kkkkkk......',
    '..kkRRERRRkk....',
    '.kRERRREERRRk...',
    'kRRERrREERRErk..',
    'kRERRrRRERRRErk.',
    'kddRRrRERRRRErdk',
    'kDddrrRRERRrrddk',
    'kDDdddrrrrrdddNk',
    'kDDpddddddddddNk',
    '.kNNddddddddNNk.',
    '..kNNNNNNNNNNk..',
    '...kkkkkkkkkk...',
    '................',
    '................',
  ],

  // Charred burnt smoking clump with faint ember glow
  burnt: [
    '....3....4......',
    '...34...3.......',
    '....3..34.......',
    '.....3..........',
    '....kkkkkk......',
    '..kk011001kk....',
    '.k0121000120k...',
    'k010000100010k..',
    'k00100eO00100k..',
    'k010010000001k..',
    'k000000100100k..',
    '.k0010000000k...',
    '..k00000000k....',
    '...kkkkkkkk.....',
    '................',
    '................',
  ],
};

// ============================================================================
// 2. CONDIMENT SPRITES (12×12) — 6 modifiers (+ 'picante' alias)
// ============================================================================

const CONDIMENT_GRIDS = {
  // White & cobalt ceramic milk pitcher
  leche: [
    '....kkkk....',
    '..kkWWWWkk..',
    '.kWWwWWcWkk.',
    '..kWWWWWkWk.',
    '..kWWWWckWk.',
    '..kBBzBBkck.',
    '.kWWWWWWkk..',
    '.kWWwWWWck..',
    '.kWWWWWWck..',
    '.kWWccccck..',
    '..kcccccck..',
    '...kkkkkk...',
  ],

  // Sparkling stacked sugar cubes
  azucar: [
    '............',
    '....kkkk....',
    '...kWwwWk...',
    '..kWWwwWck..',
    '.kkWWWWWckk.',
    'kWwwWckWwwWk',
    'kWWwWckWWwWk',
    'kWWWWckWWWWk',
    'kWWccckWWcck',
    '.kccckkccck.',
    '..kkk..kkk..',
    '............',
  ],

  // Crisp frosty translucent ice cubes
  hielo: [
    '............',
    '.....kkkkk..',
    '....kIwiiik.',
    '.kkkkIiiizk.',
    'kIwiiIkizZk.',
    'kIwiIikZZzk.',
    'kIiiizkzzkk.',
    'kIizZzkzkk..',
    'kizZZzkk....',
    '.kzzzzk.....',
    '..kkkk......',
    '............',
  ],

  // Overlapping glossy purple onion rings
  cebolla: [
    '............',
    '...kkkkk....',
    '..kSJjJSk...',
    '.kSJk.kJSk..',
    '.kSkkkkJSk..',
    '.kSkSJjJSkk.',
    '..kkSJk.kJSk',
    '...kSk...kSk',
    '...kSJk.kJSk',
    '....kSJjJSk.',
    '.....kkkkk..',
    '............',
  ],

  // Curved fiery red chili pepper with olive green stem
  salsa_picante: [
    '........kk..',
    '.......kVlk.',
    '......kVVk..',
    '.....kkVkk..',
    '....kRweeRk.',
    '...kRweeeRk.',
    '..kReeeRRk..',
    '..kReeRRk...',
    '.kReeRRk....',
    '.kReRRk.....',
    '..kRrk......',
    '...kk.......',
  ],

  // Golden-green olive oil glass cruet with cork
  aceite: [
    '.....kk.....',
    '....kDDk....',
    '....kIik....',
    '...kkIikk...',
    '..kIihliIk..',
    '.kIihhlllIk.',
    '.kIihlllVlk.',
    '.kIillllVlk.',
    '.kIillVVVlk.',
    '.kIilVVVVik.',
    '..kVVVVVVk..',
    '...kkkkkk...',
  ],
};

// ============================================================================
// 3. PATRON ARCHETYPES (20×22) — Animated 6 Andalusian Plaza Patrons
// ============================================================================
// Face landmark convention across all 6 archetypes:
//   - Eyes sit on rows 9–10 at cols 7 and 12 (2px wide/tall expressive area)
//   - Eyebrows sit on row 8 at cols 6-8 and 11-13
//   - Cheeks sit on row 11 at cols 6 and 13
//   - Mouth sits on rows 12-13 at cols 9-10 (can widen to 8-11)
//   - Head/Hat spans rows 1..14, Torso/Outfit spans rows 15..21

const PATRON_SKIN_PALETTES = {
  abuela:     { '1': '#c79377', '2': '#e6b89c', '3': '#f7d5be', '4': '#eb7d73' },
  estudiante: { '1': '#b57b42', '2': '#dda15e', '3': '#f2c185', '4': '#e07a68' },
  pintora:    { '1': '#cfa082', '2': '#f1c6a8', '3': '#ffe0c9', '4': '#ed827b' },
  musico:     { '1': '#9c6639', '2': '#c68b59', '3': '#e0aa7a', '4': '#d97262' },
  ciclista:   { '1': '#c29072', '2': '#e8b89a', '3': '#fad4bc', '4': '#eb7d73' },
  critico:    { '1': '#b07f50', '2': '#d4a373', '3': '#ebc194', '4': '#de7a6a' },
};

const PATRON_BASE_GRIDS = {
  // Doña Carmen — Local Grandma: silver hair bun with coral pin, reading glasses, plum shawl
  abuela: {
    palette: {
      ...PATRON_SKIN_PALETTES.abuela,
      'h': '#a8a2ad', // silver shadow
      'H': '#dcd8e0', // silver hair
      'F': '#ffffff', // hair shine
      'o': '#4e3959', // plum cardigan dark
      'O': '#6d597a', // plum cardigan
      'p': '#917aa1', // plum highlight
      'a': '#b84247', // coral shawl shadow
      'A': '#e56b6f', // coral shawl / pin
      'g': '#f4b942', // glasses gold frame
      'G': '#d4f1ff', // glasses lens tint
    },
    grid: [
      '.......kkkkkk.......',
      '......kHFFFFHk......',
      '.....kHHAAAAHHk.....',
      '.....kkHHHHHHkk.....',
      '....kHHFHHHHFHHk....',
      '...kHHhHHHHHHhHHk...',
      '...kHh33333333hHk...',
      '...kH3222222223Hk...',
      '..kH122222222221Hk..',
      '..kkgGgk2gg2kgGgkk..',
      '..kkgkGk2222kGkgkk..',
      '..kA142222222241Ak..',
      '...k122211112221k...',
      '....k1122222211k....',
      '....kAAk1111kAAk....',
      '..kkOOAAWWWWAAOOkk..',
      '.kOOppOAAWWAAOppOOk.',
      '.kOOppOOAAAAOOppOOk.',
      'kOOpOOOoAAAAoOOOpOOk',
      'kOOoOOOoAAAAoOOOoOOk',
      'kOOoOOOoWWWWoOOOoOOk',
      'kkkkkkkkkkkkkkkkkkkk',
    ],
  },

  // Mateo — Student: tousled dark hair, gold visor cap, teal hoodie & backpack straps
  estudiante: {
    palette: {
      ...PATRON_SKIN_PALETTES.estudiante,
      'h': '#24150e', // espresso hair dark
      'H': '#472a1c', // espresso hair
      'F': '#6e4530', // hair shine
      'o': '#1b635a', // teal dark
      'O': '#2a9d8f', // teal hoodie
      'p': '#58c2b4', // teal highlight
      'a': '#bf8a26', // gold cap shadow
      'A': '#e9c46a', // sunlit gold cap / straps
      'b': '#8c4c1b', // backpack strap dark
    },
    grid: [
      '....................',
      '.....kkkkkkkkkk.....',
      '....kAAWWWWAAAAk....',
      '...kAAAAAAAAAAAAk...',
      '..kAaaAAAAAAAAaaAk..',
      '..kHHFHHHHHHHHFHHk..',
      '..kHhh33333333hhHk..',
      '...kH3222222223Hk...',
      '...k122222222221k...',
      '..k2122k2222k2212k..',
      '..k1122k2222k2211k..',
      '...k142222222241k...',
      '....k1222kk2221k....',
      '.....k11222211k.....',
      '....kkook11kookk....',
      '..kkOObAOWWOAbOOkk..',
      '.kOOppbaWWWWabppOOk.',
      '.kOOppbaWWWWabppOOk.',
      'kOOpOObaObbOabOOpOOk',
      'kOOoOObaObbOabOOoOOk',
      'kOOoOObaOOOOabOOoOOk',
      'kkkkkkkkkkkkkkkkkkkk',
    ],
  },

  // Lucía — Plaza Artist: tilted crimson beret, wavy chestnut hair, terracotta smock & apron
  pintora: {
    palette: {
      ...PATRON_SKIN_PALETTES.pintora,
      'h': '#4d2718', // chestnut shadow
      'H': '#7a4028', // chestnut hair
      'F': '#a85e3d', // chestnut highlight
      'r': '#8c2222', // beret dark
      'R': '#cc3535', // crimson beret
      'q': '#f0655b', // beret highlight
      'o': '#b34c34', // terracotta smock dark
      'O': '#e76f51', // terracotta smock
      'p': '#f4a261', // apricot scarf / highlight
      'b': '#3176bd', // paint dab blue
      'g': '#f4b942', // paint dab gold
    },
    grid: [
      '........kk..........',
      '....kkkkkkkkkk......',
      '..kkRRqqqqRRRRkk....',
      '.kRRRRqqqRRRRRRRkk..',
      '.krrRRRRRRRRRRRRrk..',
      '..kkHHFHHHHHHFHHk...',
      '..kHHH33333333HHHk..',
      '..kHH3222222223HHk..',
      '..kH122222222221Hk..',
      '..kH122k2222k221Hk..',
      '..kH122k2222k221Hk..',
      '..kH142222222241Hk..',
      '..kHH1222kk2221HHk..',
      '..kHHk11222211kHHk..',
      '...kHkkpp11ppkkHk...',
      '..kkOOOppWWppOOOkk..',
      '.kOOppOOWWWWOOppOOk.',
      '.kOOpOOOWbbWOOOpOOk.',
      'kOOpOOOoWggWoOOOpOOk',
      'kOOoOOOoWWWWoOOOoOOk',
      'kOOoOOOoWWWWoOOOoOOk',
      'kkkkkkkkkkkkkkkkkkkk',
    ],
  },

  // Diego — Street Guitarist: flat-brimmed Córdoba hat, warm vest, neckerchief & guitar strap
  musico: {
    palette: {
      ...PATRON_SKIN_PALETTES.musico,
      'h': '#1f1410', // black hat / hair
      'H': '#382a26', // cordoba hat mid
      'F': '#57443e', // hat highlight
      'o': '#182f38', // navy vest dark
      'O': '#264653', // navy vest
      'p': '#3f6d80', // vest highlight
      'a': '#c4871d', // gold band dark
      'A': '#e9c46a', // gold hat band & guitar strap
      'r': '#c84b31', // terracotta neckerchief
    },
    grid: [
      '....................',
      '....kkkkkkkkkkkk....',
      '....kHFFFFFFFFHk....',
      '....kHHHHHHHHHHk....',
      '....kAAAAAAAAAAk....',
      '.kkkkkkkkkkkkkkkkkk.',
      '.khhHHHHHHHHHHHHhhk.',
      '...kH3222222223Hk...',
      '...k122222222221k...',
      '..k2122k2222k2212k..',
      '..k1122k2222k2211k..',
      '...k142222222241k...',
      '....k122hkkh221k....',
      '.....k11hhhh11k.....',
      '....kkrrk11krrkk....',
      '..kkOOrrAWWrrOOOkk..',
      '.kOOppOOrAAWrOppOOk.',
      '.kOOppOOrrAAWOppOOk.',
      'kOOpOOOoWWaAAOOOpOOk',
      'kOOoOOOoWWWaAOOOoOOk',
      'kOOoOOOoWWWWaOOOoOOk',
      'kkkkkkkkkkkkkkkkkkkk',
    ],
  },

  // Sofía — Morning Cyclist: sporty red visor cap, ponytail, racing shades & striped jersey
  ciclista: {
    palette: {
      ...PATRON_SKIN_PALETTES.ciclista,
      'h': '#59321b', // chestnut ponytail shadow
      'H': '#8a502c', // ponytail hair
      'F': '#b87246', // hair shine
      'o': '#a61c28', // crimson jersey dark
      'O': '#e63946', // crimson jersey
      'p': '#ff7582', // jersey highlight
      'a': '#d4e6db', // jersey stripe shadow
      'A': '#f1faee', // crisp cream stripe
      'z': '#1d4e89', // shades lens dark
      'Z': '#5db3e8', // shades lens glint
    },
    grid: [
      '....................',
      '.....kkkkkkkkkk.....',
      '....kOOppAAppOOk....',
      '...kOOOOAAAAOOOOk...',
      '..kkooooOOOOooookk..',
      '..kHhh33333333hhHk..',
      '..kH322222222223Hk..',
      '..kH222222222222HHk.',
      '..k1222222222221HFk.',
      '..kkzZzk2kk2kzZzkkHk',
      '..kkzzzk2222kzzzkkHk',
      '...k142222222241kHk.',
      '....k1222kk2221kk...',
      '.....k11222211k.....',
      '....kkOOk11kOOkk....',
      '..kkOOAAOkkOAAOOkk..',
      '.kOOppAAOkkOAAppOOk.',
      '.kOOppOOAWWAOOppOOk.',
      'kOOpOOOoAWWAoOOOpOOk',
      'kOOoOOOoOOOOoOOOoOOk',
      'kOOoOOOoAAAAoOOOoOOk',
      'kkkkkkkkkkkkkkkkkkkk',
    ],
  },

  // Don Ramiro — VIP Food Critic: dapper fedora, gleaming golden monocle, curled mustache, royal blue coat & gold cravat
  critico: {
    palette: {
      ...PATRON_SKIN_PALETTES.critico,
      'h': '#2a2630', // charcoal-silver hair/mustache dark
      'H': '#595566', // distinguished slate hair
      'F': '#a3a0b3', // silver temples / hat shine
      'o': '#102038', // royal navy dark
      'O': '#1d3557', // royal navy suit
      'p': '#35598a', // suit lapel highlight
      'a': '#c48300', // VIP gold dark
      'A': '#ffb703', // VIP gold monocle / cravat / pin
      'G': '#e3f9ff', // monocle glass gleam
    },
    grid: [
      '....................',
      '.....kkkkkkkkkk.....',
      '....kOOpFFFFpOOk....',
      '...kOOOOOOOOOOOOk...',
      '...kAAAAAAAAAAAAk...',
      '..kkkkkkkkkkkkkkkk..',
      '..kFHh33333333hHFk..',
      '...kH3222222223Hk...',
      '...k122222222221k...',
      '..k2122k222AA2212k..',
      '..k1122k22AGGA211k..',
      '...k1422222AA241k...',
      '...k1hhHHhhHHhh1k...',
      '....k1122222211k....',
      '....kkWWkAAkWWkk....',
      '..kkOOpWAAAAWpOOkk..',
      '.kOOppOWaAAaWOppOOk.',
      '.kOOppOOaAAaOOppOOk.',
      'kOOpOOOpOAAOpOOOpOOk',
      'kOOoOOOpOAAOpOOOoOOk',
      'kOOoOOOAOOOOoOOOoOOk',
      'kkkkkkkkkkkkkkkkkkkk',
    ],
  },
};

// ============================================================================
// 4. STALL, PLAZA & UI PROPS / TILES
// ============================================================================

const PROP_GRIDS = {
  // Cast-iron Plancha burner — idle state (16×16)
  plancha_burner_idle: [
    '................',
    '.kkkkkkkkkkkkkk.',
    'k22222222222222k',
    'k21111111111112k',
    'k21333333333312k',
    'k21111111111112k',
    'k21333333333312k',
    'k21111111111112k',
    'k21333333333312k',
    'k21111111111112k',
    'k21333333333312k',
    'k21111111111112k',
    'k22222222222222k',
    '.k111111111111k.',
    '..kkkkkkkkkkkk..',
    '................',
  ],

  // Plancha burner — glowing orange pixel fire frame 0 (16×16)
  plancha_burner_fire_0: [
    '....o......q....',
    '.kkkOkkkkkkOkkk.',
    'k222qO2222Oq222k',
    'k21OqGO11OqGO12k',
    'k213OG3333GO312k',
    'k21OqgO11OgqO12k',
    'k213gGL33LGg312k',
    'k21OgGL11LGgO12k',
    'k213OGg33gGO312k',
    'k21OqGO11OGqO12k',
    'k213oO3333Oo312k',
    'k211oO1111Oo112k',
    'k22222222222222k',
    '.k111111111111k.',
    '..kkkkkkkkkkkk..',
    '................',
  ],

  // Plancha burner — glowing orange pixel fire frame 1 (16×16)
  plancha_burner_fire_1: [
    '......q..o......',
    '.kkkkkOkkOkkkkk.',
    'k2222Oq22qO2222k',
    'k211OqG11GqO112k',
    'k213OgG33GgO312k',
    'k21OgGL11LGgO12k',
    'k213GLw33wLG312k',
    'k21OqGL11LGqO12k',
    'k213Oqg33gqO312k',
    'k21oOGq11qGOo12k',
    'k213oOO33OOo312k',
    'k2111oO11Oo1112k',
    'k22222222222222k',
    '.k111111111111k.',
    '..kkkkkkkkkkkk..',
    '................',
  ],

  // Frosty cyan Nevera cooler chamber — frame 0 (16×16)
  nevera_well_0: [
    '................',
    '.uuuuuuuuuuuuuu.',
    'uIIiiiiiiiiiIIuu',
    'uIwiZZZZZZZZiIiu',
    'uIiZZZiiZZZZZiiu',
    'uIiZZiwwiZZZZiiu',
    'uIiZZZiiZZZZZiiu',
    'uIiZZZZZZZZiZiiu',
    'uIiZZZZZZZiwiZiu',
    'uIiZZiZZZZZiZiiu',
    'uIiZZZZZZZZZZiiu',
    'uIiiZZZZZZZZiIiu',
    'uIIiiiiiiiiiIIuu',
    '.uBBBBBBBBBBBBu.',
    '..uuuuuuuuuuuu..',
    '................',
  ],

  // Frosty cyan Nevera cooler chamber — frame 1 (twinkle) (16×16)
  nevera_well_1: [
    '................',
    '.uuuuuuuuuuuuuu.',
    'uIIiiiiiiiiiIIuu',
    'uIiZZZZZZZZiwIiu',
    'uIiZZZZZZZZZZiiu',
    'uIiZZZiZZZZZZiiu',
    'uIiZZiwiZZZZZiiu',
    'uIiZZZiZZiZZZiiu',
    'uIiZZZZZiwwiZiiu',
    'uIiZZZZZZiZZZiiu',
    'uIiZZiZZZZZZZiiu',
    'uIiiZZZZZZZZiIiu',
    'uIIiiiiiiiiiIIuu',
    '.uBBBBBBBBBBBBu.',
    '..uuuuuuuuuuuu..',
    '................',
  ],

  // Talavera blue-rimmed ceramic plate (20×12)
  plate: [
    '.....kkkkkkkkkk.....',
    '...kkBWWzBBzWWBkk...',
    '..kBWzWWWWWWWWzWBk..',
    '.kBWzWWwwWWWWWWzWBk.',
    'kBWzWWWWWWWWWWWWzWBk',
    'kBWWWWWccccccWWWWWBk',
    'kBWWWWWccccccWWWWWBk',
    'kBWzWWWWWWWWWWWWzWBk',
    '.kBBzWWWWWWWWWWzBBk.',
    '..kkBBzBBBBBBzBBkk..',
    '....kkCCCCCCCCkk....',
    '......kkkkkkkk......',
  ],

  // Folded kraft paper takeaway bag with sun stamp (16×18)
  bag: [
    '....kkkkkkkk....',
    '...kDkk..kkDk...',
    '...kDk....kDk...',
    '..kkDkkkkkkDkk..',
    '.kDpDpDpDpDpDpk.',
    '.kDDDDDDDDDDDDk.',
    '.kNddddddddddNk.',
    '.kDDppppppppDDk.',
    '.kDDppDggDppDDk.',
    '.kDDpDgGGgDpDDk.',
    '.kDDpDgGGgDpDDk.',
    '.kDDppDggDppDDk.',
    '.kDDppppppppDDk.',
    '.kDDDppppppDDDk.',
    '.kNDDDDDDDDDDNk.',
    '.kNNddddddddNNk.',
    '..kkkkkkkkkkkk..',
    '................',
  ],

  // Gleaming brass counter bell — idle (14×12)
  bell: [
    '.....kkkk.....',
    '....kGggGk....',
    '.....kggk.....',
    '...kkGGGGkk...',
    '..kGGwwgggYk..',
    '.kGGwggggggYk.',
    '.kGgggggggyYk.',
    'kGgggggggyyyYk',
    'kYYYYYYYYYYYYk',
    'knNNNNNNNNNNnk',
    '.kkkkkkkkkkkk.',
    '..............',
  ],

  // Brass counter bell — ringing frame with pixel chime lines (14×12)
  bell_ring: [
    '.g...kkkk...g.',
    '..g.kGggGk.g..',
    '.....kggk.....',
    'g..kkGGGGkk..g',
    '..kGGwwgggYk..',
    '.kGGwggggggYk.',
    '.kGgggggggyYk.',
    'kGgggggggyyyYk',
    'kYYYYYYYYYYYYk',
    'knNNNNNNNNNNnk',
    '.kkkkkkkkkkkk.',
    '..............',
  ],

  // Slatted wood & iron stall waste bin (14×16)
  trash: [
    '..kkkkkkkkkk..',
    '.k3333333333k.',
    'k310000000013k',
    '.k2222222222k.',
    '.kNDdNDdNDdNk.',
    '.kNDdNDdNDdNk.',
    '..k22222222k..',
    '..kNDdNDdNDk..',
    '..kNDdNDdNDk..',
    '..kNDdNDdNDk..',
    '..k22222222k..',
    '..kNDdNDdNDk..',
    '...kNDdNDNk...',
    '...kNNNNNNk...',
    '....kkkkkk....',
    '..............',
  ],

  // Spinning pixel gold euro coin — 4 frames (10×10)
  coin_0: [
    '...kkkk...',
    '..kGGGGk..',
    '.kGgwggYk.',
    '.kGgYGgYk.',
    'kGgYggGgYk',
    'kGgYggGgYk',
    '.kGgYGgYk.',
    '.kGggggYk.',
    '..kYYYYk..',
    '...kkkk...',
  ],
  coin_1: [
    '...kkkk...',
    '..kGGGyk..',
    '..kGwggk..',
    '.kGgYggYk.',
    '.kGgYggYk.',
    '.kGgYggYk.',
    '.kGgYggYk.',
    '..kGggYk..',
    '..kYYYyk..',
    '...kkkk...',
  ],
  coin_2: [
    '....kk....',
    '...kGGk...',
    '...kGwk...',
    '...kGgYk..',
    '...kGgYk..',
    '...kGgYk..',
    '...kGgYk..',
    '...kGYk...',
    '...kYYk...',
    '....kk....',
  ],
  coin_3: [
    '...kkkk...',
    '..kyGGGk..',
    '..kggwGk..',
    '.kYggYgGk.',
    '.kYggYgGk.',
    '.kYggYgGk.',
    '.kYggYgGk.',
    '..kYggGk..',
    '..kyYYYk..',
    '...kkkk...',
  ],

  // Reputation stars — full & empty (12×12)
  star_full: [
    '.....kk.....',
    '....kGGk....',
    '....kGgk....',
    '.kkkGwgGkkk.',
    'kGGgGggGgGGk',
    '.kGgGggGgYk.',
    '..kGggggYk..',
    '..kGgYYgYk..',
    '.kGgYkkYgYk.',
    '.kGYk..kYYk.',
    '.kkk....kkk.',
    '............',
  ],
  star_empty: [
    '.....kk.....',
    '....kCCk....',
    '....kCCk....',
    '.kkkCCCCkkk.',
    'kCCC3333CCCk',
    '.kC333333Ck.',
    '..k333333k..',
    '..k332233k..',
    '.k332kk233k.',
    '.k32k..k23k.',
    '.kkk....kkk.',
    '............',
  ],

  // Audio speaker on / muted (12×12)
  speaker_on: [
    '.....kk.....',
    '....kBWk..z.',
    '...kBWWk...z',
    '.kkkBWWk.z.z',
    'kBBWBWWk..zz',
    'kBBWBWWk.z.z',
    'kBBcBWWk.z.z',
    'kBBcBcck..zz',
    '.kkkBcck.z.z',
    '...kBcck...z',
    '....kbbk..z.',
    '.....kk.....',
  ],
  speaker_off: [
    '.....kk.....',
    '....k3Wk....',
    '...k3WWk....',
    '.kkk3WWk.e.e',
    'k33W3WWk..e.',
    'k33W3WWk.e.e',
    'k3323WWk....',
    'k332322k....',
    '.kkk322k....',
    '...k322k....',
    '....k22k....',
    '.....kk.....',
  ],

  // Radiant Andalusian sunlit gold sun — 2 frames (16×16)
  sun_0: [
    '.......g........',
    '.......G........',
    '..g....g....g...',
    '...G..kkk..G....',
    '....kkGGGkk.....',
    '...kGGwwwGGk....',
    '..kGGwGGGgGGk...',
    'gGkGGGGGGGGgKGg.',
    '..kGGGGGGgggK...',
    '..kGGgggggggK...',
    '...kgggggggk....',
    '....kkgggkk.....',
    '...G..kkk..G....',
    '..g....g....g...',
    '.......G........',
    '.......g........',
  ],
  sun_1: [
    '................',
    '....g.....g.....',
    '.....G...G......',
    '......kkk.......',
    '.g..kkGGGkk..g..',
    '..GkGGwwwGGkG...',
    '...kGGwGGGgGk...',
    '...kGGGGGGGgk...',
    '...kGGGGGgggk...',
    '...kGGggggggk...',
    '..GkggggggggkG..',
    '.g..kkgggkk..g..',
    '......kkk.......',
    '.....G...G......',
    '....g.....g.....',
    '................',
  ],

  // Puffy pixel plaza clouds (small 20×10, large 28×12)
  cloud_sm: [
    '.......kkkkkk.......',
    '.....kkWWWWWWkk.....',
    '...kkWWwwwwWWWWkk...',
    '..kWWwwWWWWWWWWWWk..',
    '.kWWWWWWWWWWWWWWWWk.',
    'kWWWWWWWWWWWWWWWWWWk',
    'kWWiWWWWWWWWWWWWWiWk',
    'kWiiWWWWWWWWWWWWiiWk',
    '.kiiiiiiiiiiiiiiiiK.',
    '..kkkkkkkkkkkkkkkk..',
  ],
  cloud_lg: [
    '..........kkkkkkkk..........',
    '........kkWWWWWWWWkk........',
    '......kkWWwwwwWWWWWWkk......',
    '....kkWWwwWWWWWWWWWWWWkk....',
    '..kkWWWWWWWWWWWWWWWWWWWWkk..',
    '.kWWWWWWWWWWWWWWWWWWwwwWWWk.',
    'kWWWWWWWWWWWWWWWWWWWWWWWWWWk',
    'kWWiWWWWWWWWWWWWWWWWWWWWWiWk',
    'kWiiWWWWWWWWWWWWWWWWWWWWiiWk',
    'kiiiiiiiiiiiiiiiiiiiiiiiiiik',
    '.kZZZZiiiiiiiiiiiiiiiiZZZZk.',
    '..kkkkkkkkkkkkkkkkkkkkkkkk..',
  ],

  // Potted terracotta plant with Andalusian magenta bougainvillea (16×20)
  potted_plant: [
    '....kk....kk....',
    '...kMfk..kMfk...',
    '..kMMfMkkMMfMk..',
    '.kkVmMMlVMMmVkk.',
    'kVlVVmMllMmVVlVk',
    'kVVlVVVllVVVlVVk',
    '.kVvVMMVVMMVvVk.',
    '.kVVmMfkVfMmVVk.',
    '..kVvMMvvMMvVk..',
    '...kVVvvvvVVk...',
    '..kkkkkkkkkkkk..',
    '.kTaaTTTTTTTaaTk',
    '.kTTTTTTTTTTTTtk',
    '..kkTTTTTTTTtkk.',
    '...kTaaTTTTttk..',
    '...kTTTaaTTttk..',
    '...kTTTTTTTttk..',
    '....kTTTTtttk...',
    '....ktttttttk...',
    '.....kkkkkkk....',
  ],

  // Potted terracotta plant — olive leaves variant (16×20)
  potted_plant_olive: [
    '.....kk..kk.....',
    '....kllkkllk....',
    '...kVlVVVVlVk...',
    '..kVlVVllVVlVk..',
    '.kVVlVVVVVVlVVk.',
    '.kVvVVlVVlVVvVk.',
    '..kVVvVVVVvVVk..',
    '...kVvVvvVvVk...',
    '....kVVnnVVk....',
    '.....kknNkk.....',
    '..kkkkkkkkkkkk..',
    '.kTaaTTTTTTTaaTk',
    '.kTTTTTTTTTTTTtk',
    '..kkTTTTTTTTtkk.',
    '...kTaaTTTTttk..',
    '...kTTTaaTTttk..',
    '...kTTTTTTTttk..',
    '....kTTTTtttk...',
    '....ktttttttk...',
    '.....kkkkkkk....',
  ],

  // Repeatable curved terracotta roof tile (16×12)
  terracotta_tile: [
    'kTaaTTtkkTaaTTtk',
    'kTaaTTtkkTaaTTtk',
    'kTTaTTtkkTTaTTtk',
    'kTTTTTtkkTTTTTtk',
    'kTTTTTtkkTTTTTtk',
    'ktttttTkktttttTk',
    'kkkkkkkkkkkkkkkk',
    'TTtkkTaaTTtkkTaa',
    'TTtkkTaaTTtkkTaa',
    'TTtkkTTaTTtkkTTa',
    'TTtkkTTTTTtkkTTT',
    'ttTkktttttTkkttt',
  ],

  // Repeatable Andalusian Talavera mosaic tile (16×16)
  talavera_tile: [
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

  // Repeatable striped terracotta & cream market awning with scalloped fringe (16×16)
  awning_tile: [
    'TTTTTTTTWWWWWWWW',
    'TaaTTTTTWWwwWWWW',
    'TaaTTTTTWWwwWWWW',
    'TTTTTTTTWWWWWWWW',
    'TTTTTTTTWWWWWWWW',
    'TTTTTTTTWWWWWWWW',
    'TTTTTTTTWWWWWWWW',
    'TTTTTTTTWWWWWWWW',
    'TTTTTTTTWWWWWWWW',
    'TTTTTTTTWWWWWWWW',
    'ttttttttcccccccc',
    'ttttttttcccccccc',
    'kttttttkWccccccW',
    '.kttttk..kcccck.',
    '..kkkk....kkkk..',
    '................',
  ],

  // Repeatable sunlit olive-wood counter plank tile (16×16)
  wood_tile: [
    'dddddddddddddddd',
    'DDpDDDDDDDDDpDDD',
    'DDDDdDDDDDDDDDDD',
    'DDDDDDDDDDdDDDDD',
    'dDDDDDDDDDDDDDDd',
    'dddddddddddddddd',
    'NNNNNNNNNNNNNNNN',
    'dddddddddddddddd',
    'DDDDDDDpDDDDDDDD',
    'DDdDDDDDDDDDDpDD',
    'DDDDDDDDDDDDDDDD',
    'DDDDdDDDDDDdDDDD',
    'dddddddddddddddd',
    'NNNNNNNNNNNNNNNN',
    'DDpDDDDDDpDDDDDD',
    'dddddddddddddddd',
  ],

  // Mini pixel UI & Speech-Bubble Icons
  sparkle: [
    '...g....',
    '...G....',
    '..gGg...',
    'gGGwGGg.',
    '..gGg...',
    '...G....',
    '...g....',
    '........',
  ],

  heart: [
    '.kk..kk..',
    'keekkeek.',
    'kewereeek',
    'keeeeeRek',
    'keReeeRRk',
    '.kReeRRk.',
    '..kRRRkk.',
    '...kRkk..',
    '....kk...',
  ],

  fire_icon: [
    '....kk....',
    '...kOqk...',
    '..kOqGqk..',
    '.kOqgGGqk.',
    'kOqgGwwGqk',
    'kOqGGwwGqk',
    'kOOgGGGGqk',
    '.kOOgggOk.',
    '..kOOOOkk.',
    '...kkkk...',
  ],

  ice_icon: [
    '....kk....',
    '.k..kIk..k',
    '..k.kIk.k.',
    '...kIwiIk.',
    '.kkIwwwIkk',
    '.kkIwwwIkk',
    '...kIwiIk.',
    '..k.kZk.k.',
    '.k..kZk..k',
    '....kk....',
  ],

  // Upgrade Shop 16×16 Sprites (exact UPGRADE_IDS)
  faster_plancha: [
    '.......kk.......',
    '......kGgk......',
    '.....kGwGk......',
    '....kGgGGk......',
    '...kGggGGkkk....',
    '..kGggggGGGk....',
    '..kkkkkGgGk.....',
    '.k2222kGGk2222k.',
    'k21111kGk111112k',
    'k21OqGOkGOqGO12k',
    'k213OGg3gGO3312k',
    'k21OqGGqGGqO112k',
    'k22222222222222k',
    '.k111111111111k.',
    '..kkkkkkkkkkkk..',
    '................',
  ],

  extra_tray: [
    '................',
    '................',
    '..kkkkkkkkkkkk..',
    '.kBWWzBBBBzWWBk.',
    'kBWzWWWWWWWWzWBk',
    'kBWWgGWWWWgGWWBk',
    'kBWWGgWWWWGgWWBk',
    'kBWWWWWWWWWWWWBk',
    'kBWWgGWWWWgGWWBk',
    'kBWWGgWWWWGgWWBk',
    'kBWzWWWWWWWWzWBk',
    '.kBBzBBBBBBzBBk.',
    '..kCCCCCCCCCCk..',
    '...kkkkkkkkkk...',
    '................',
    '................',
  ],

  auto_ice: [
    '.....kkkkkk.....',
    '....kIIwwIIk....',
    '...kIiiiiiiIk...',
    '..kIiiZZZZiiIk..',
    '.kIiZZiwwiZZiIk.',
    '.kIiZZiwwiZZiIk.',
    '.kIiZZZiiZZZiIk.',
    '.kIiiZZZZZZiiIk.',
    '.kIiiiZZZZiiiIk.',
    '..kIiiiiiiiiIk..',
    '..kBBBBBBBBBBk..',
    '...kBBBBBBBBk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
  ],

  fiesta_guitar: [
    '..........kkk...',
    '.........kDDgk..',
    '........kNDDk...',
    '.......kNDDk....',
    '.....kkNDDk.....',
    '....kDDNdk......',
    '...kDDpDdk......',
    '..kDDpkpDDk.....',
    '.kDDpDDpDDdk....',
    '.kDDpDDpDDdk....',
    '.kDDppppDDdk....',
    '.kNDDppDDDdk....',
    '..kNDDDDDNk.....',
    '...kNNNNNk......',
    '....kkkkk.......',
    '................',
  ],
};

// ============================================================================
// REGISTRY & ALIASES
// ============================================================================

const STATIC_SPRITE_GRIDS = Object.freeze({
  ...FOOD_GRIDS,
  ...CONDIMENT_GRIDS,
  ...PROP_GRIDS,
});

const SPRITE_ALIASES = Object.freeze({
  picante: 'salsa_picante',
  plancha_burner: 'plancha_burner_idle',
  nevera_well: 'nevera_well_0',
  coin: 'coin_0',
  speaker: 'speaker_on',
  sun: 'sun_0',
  cloud: 'cloud_lg',
  upgrade_faster_plancha: 'faster_plancha',
  upgrade_extra_tray: 'extra_tray',
  upgrade_auto_ice: 'auto_ice',
  upgrade_fiesta_guitar: 'fiesta_guitar',
});

export const FOOD_SPRITE_KEYS = Object.freeze([...INGREDIENT_IDS, 'burnt']);
export const CONDIMENT_SPRITE_KEYS = Object.freeze([...MODIFIER_IDS]);
export const PATRON_ARCHETYPE_IDS = Object.freeze(Object.keys(CUSTOMER_ARCHETYPES));
export const UPGRADE_SPRITE_KEYS = Object.freeze([...UPGRADE_IDS]);
export const PROP_SPRITE_KEYS = Object.freeze(Object.keys(PROP_GRIDS));
export const SPRITE_KEYS = Object.freeze([
  ...Object.keys(STATIC_SPRITE_GRIDS),
  ...Object.keys(SPRITE_ALIASES),
]);

function resolveSpriteKey(key) {
  if (!key) return null;
  const k = String(key);
  if (STATIC_SPRITE_GRIDS[k]) return k;
  if (SPRITE_ALIASES[k]) return SPRITE_ALIASES[k];
  return null;
}

// ============================================================================
// OFFSCREEN CANVAS BAKERY & CACHING
// ============================================================================

const spriteCanvasCache = new Map();
const patronCanvasCache = new Map();
const dataUrlCache = new Map();
const tilePatternCache = new Map();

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

/**
 * Bake an ASCII pixel grid into a crisp 1x offscreen canvas.
 */
function bakeGridToCanvas(grid, palette = BASE_COLORS) {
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
      const color = palette[ch] ?? BASE_COLORS[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

/**
 * Normalize mood string across contract moods & aliases.
 */
function normalizeMood(mood) {
  switch (String(mood || CUSTOMER_MOODS.WAITING).toLowerCase()) {
    case 'delighted':
      return CUSTOMER_MOODS.DELIGHTED;
    case 'happy':
      return CUSTOMER_MOODS.HAPPY;
    case 'impatient':
    case 'urgent':
      return CUSTOMER_MOODS.IMPATIENT;
    case 'annoyed':
    case 'angry':
      return CUSTOMER_MOODS.ANNOYED;
    case 'waiting':
    case 'neutral':
    default:
      return CUSTOMER_MOODS.WAITING;
  }
}

/**
 * Bake a 20×22 animated pixel-art patron frame with mood overlays.
 * animPhase:
 *   0 = idle rest
 *   1 = subtle breathing bob (+1px on upper body / animated FX toggle)
 *   2 = blink frame (natural eye blink in waiting/happy, or FX peak in other moods)
 *   3 = bob + secondary FX toggle
 */
function bakePatronCanvas(archetypeId, normMood, animPhase) {
  const spec = PATRON_BASE_GRIDS[archetypeId] || PATRON_BASE_GRIDS.estudiante;
  const baseGrid = spec.grid;
  const palette = spec.palette;
  const width = baseGrid[0].length;  // 20
  const height = baseGrid.length;    // 22

  const canvas = createOffscreenCanvas(width, height);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Bob shift: subtle 1px vertical settle on head/shoulders on alternating beats
  const bobY = (animPhase === 1 || animPhase === 3) ? 1 : 0;

  // Draw base grid: rows 0..15 shift with bobY (clipped cleanly), rows 16..21 stay anchored to counter
  for (let y = 0; y < height; y++) {
    const row = baseGrid[y];
    const destY = y < 16 ? y + bobY : y;
    if (destY < 0 || destY >= height) continue;
    for (let x = 0; x < width; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch] ?? BASE_COLORS[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, destY, 1, 1);
    }
  }

  const skinBase = palette['2'];
  const skinDark = palette['1'];
  const blush = palette['4'];
  const outline = PIXEL_PALETTE.outline;
  const hasGlasses = archetypeId === 'abuela';
  const hasShades = archetypeId === 'ciclista';
  const hasMonocle = archetypeId === 'critico';
  const hasMustache = archetypeId === 'critico';

  const px = (x, y, color) => {
    const yy = y + bobY;
    if (x < 0 || x >= width || yy < 0 || yy >= height) return;
    ctx.fillStyle = color;
    ctx.fillRect(x, yy, 1, 1);
  };

  // --- Mood & Animation Pixel Overlays ---
  if (normMood === CUSTOMER_MOODS.WAITING) {
    // Natural blink on animPhase === 2 (unless wearing dark shades)
    if (animPhase === 2 && !hasShades) {
      if (!hasGlasses) {
        px(7, 9, skinBase);
        px(7, 10, outline);
      }
      if (!hasGlasses && !hasMonocle) {
        px(12, 9, skinBase);
        px(12, 10, outline);
      }
    }
  } else if (normMood === CUSTOMER_MOODS.HAPPY || normMood === CUSTOMER_MOODS.DELIGHTED) {
    // Rosy joyful cheeks
    px(5, 11, blush);
    px(6, 11, blush);
    px(13, 11, blush);
    px(14, 11, blush);

    // Bright open smile (if no big mustache covering mouth)
    if (!hasMustache) {
      px(8, 12, outline);
      px(9, 12, '#ffffff');
      px(10, 12, '#ffffff');
      px(11, 12, outline);
      px(9, 13, '#d9534f');
      px(10, 13, '#d9534f');
    }

    // Delighted happy "^ ^" squinting eyes + twinkling golden pixel sparkles
    if (normMood === CUSTOMER_MOODS.DELIGHTED) {
      if (!hasGlasses && !hasShades) {
        px(7, 9, outline);
        px(6, 10, outline);
        px(7, 10, skinBase);
        px(8, 10, outline);
        if (!hasMonocle) {
          px(12, 9, outline);
          px(11, 10, outline);
          px(12, 10, skinBase);
          px(13, 10, outline);
        }
      }
      // Twinkling sparkles in upper corners
      const sparkA = (animPhase % 2 === 0);
      const c1 = sparkA ? '#ffe07d' : '#f4b942';
      const c2 = sparkA ? '#ffffff' : '#ffe07d';
      // Left sparkle
      px(1, 2, c1);
      px(0, 3, c1); px(1, 3, c2); px(2, 3, c1);
      px(1, 4, c1);
      // Right sparkle
      px(18, 1, c1);
      px(17, 2, c1); px(18, 2, c2); px(19, 2, c1);
      px(18, 3, c1);
    } else if (animPhase % 2 === 1) {
      // Subtle happy glint star near temple
      px(17, 3, '#ffe07d');
      px(18, 3, '#ffffff');
      px(17, 2, '#f4b942');
    }
  } else if (normMood === CUSTOMER_MOODS.IMPATIENT) {
    // Furrowed concerned eyebrows
    px(6, 8, outline);
    px(7, 8, outline);
    px(8, 9, outline);
    px(13, 8, outline);
    px(12, 8, outline);
    px(11, 9, outline);

    // Tense flat/tight mouth
    if (!hasMustache) {
      px(8, 12, skinBase);
      px(9, 12, outline);
      px(10, 12, outline);
      px(11, 12, skinBase);
      px(8, 13, skinBase);
      px(11, 13, skinBase);
    }

    // Animated cyan pixel sweat drop on right temple (slides down 1px on odd frames)
    const dropY = (animPhase % 2 === 1) ? 1 : 0;
    px(16, 6 + dropY, '#1d4e89');
    px(15, 7 + dropY, '#1d4e89');
    px(16, 7 + dropY, '#a6e5fa');
    px(17, 7 + dropY, '#1d4e89');
    px(15, 8 + dropY, '#5db3e8');
    px(16, 8 + dropY, '#ffffff');
    px(17, 8 + dropY, '#1d4e89');
    px(16, 9 + dropY, '#1d4e89');
  } else if (normMood === CUSTOMER_MOODS.ANNOYED) {
    // Deep angry V-brows
    px(6, 8, outline);
    px(7, 8, outline);
    px(8, 9, outline);
    px(11, 9, outline);
    px(12, 8, outline);
    px(13, 8, outline);

    // Flushed angry cheeks
    px(5, 11, '#e64545');
    px(6, 11, '#e64545');
    px(13, 11, '#e64545');
    px(14, 11, '#e64545');

    // Frown
    if (!hasMustache) {
      px(9, 12, outline);
      px(10, 12, outline);
      px(8, 13, outline);
      px(9, 13, skinDark);
      px(10, 13, skinDark);
      px(11, 13, outline);
    }

    // Pulsing red pixel anger cross / steam puff in upper corners
    const pulse = (animPhase % 2 === 0);
    const puff = pulse ? '#e64545' : '#ff7582';
    const core = pulse ? '#fff5df' : '#ffe07d';
    // Right anger puff
    px(16, 2, '#6b141e'); px(18, 2, '#6b141e');
    px(15, 3, puff); px(16, 3, core); px(17, 3, puff); px(18, 3, core); px(19, 3, puff);
    px(16, 4, puff); px(17, 4, core); px(18, 4, puff);
    px(16, 5, '#6b141e'); px(18, 5, '#6b141e');
    // Left rising red steam wisp
    const sy = pulse ? 0 : -1;
    px(2, 3 + sy, puff);
    px(1, 4 + sy, puff);
    px(2, 5 + sy, '#b82530');
  }

  return canvas;
}

// ============================================================================
// PUBLIC API
// ============================================================================

/**
 * Get the native pixel dimensions `{ width, height }` of any sprite key.
 */
export function getSpriteSize(spriteKey) {
  if (PATRON_BASE_GRIDS[spriteKey]) {
    const g = PATRON_BASE_GRIDS[spriteKey].grid;
    return { width: g[0].length, height: g.length };
  }
  const resolved = resolveSpriteKey(spriteKey);
  if (!resolved) return { width: 16, height: 16 };
  const g = STATIC_SPRITE_GRIDS[resolved];
  return { width: g[0].length, height: g.length };
}

/**
 * Retrieve (and lazily bake + cache) the 1× offscreen canvas for a static/prop/food/condiment sprite.
 */
export function getSpriteCanvas(spriteKey) {
  const resolved = resolveSpriteKey(spriteKey);
  if (!resolved) return null;
  if (spriteCanvasCache.has(resolved)) {
    return spriteCanvasCache.get(resolved);
  }
  const canvas = bakeGridToCanvas(STATIC_SPRITE_GRIDS[resolved], BASE_COLORS);
  if (canvas) {
    spriteCanvasCache.set(resolved, canvas);
  }
  return canvas;
}

/**
 * Retrieve (and lazily bake + cache) a patron offscreen canvas for archetype + mood + frame.
 */
export function getPatronCanvas(archetypeId, mood = CUSTOMER_MOODS.WAITING, frameIndex = 0) {
  const id = PATRON_BASE_GRIDS[archetypeId] ? archetypeId : 'estudiante';
  const normMood = normalizeMood(mood);
  const f = Math.max(0, Math.floor(Number(frameIndex) || 0));

  // Derive 4 compact animation states so cache stays tiny (~120 canvases max)
  let animPhase = 0;
  if (normMood === CUSTOMER_MOODS.WAITING) {
    if (f % 10 === 9) animPhase = 2; // periodic natural blink
    else animPhase = (f % 2);        // gentle breathing bob
  } else {
    animPhase = f % 4;
  }

  const cacheKey = `${id}:${normMood}:${animPhase}`;
  if (patronCanvasCache.has(cacheKey)) {
    return patronCanvasCache.get(cacheKey);
  }
  const canvas = bakePatronCanvas(id, normMood, animPhase);
  if (canvas) {
    patronCanvasCache.set(cacheKey, canvas);
  }
  return canvas;
}

/**
 * Core crisp pixel-art renderer helper.
 * Draws any registered food, condiment, prop, tile, or upgrade sprite at integer-snapped coordinates
 * with `ctx.imageSmoothingEnabled = false`.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} spriteKey
 * @param {number} x
 * @param {number} y
 * @param {number} [scale=2]
 * @param {{ flipX?: boolean, anchorX?: number, anchorY?: number, alpha?: number }} [opts]
 * @returns {boolean} true if sprite was drawn
 */
export function drawPixelSprite(ctx, spriteKey, x, y, scale = 2, opts = {}) {
  const sprite = getSpriteCanvas(spriteKey);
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
 * Convenience helper for drawing a food item with automatic burnt/temp/size/modifier pixel feedback.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} ingredientId
 * @param {number} x
 * @param {number} y
 * @param {number} [scale=3]
 * @param {{
 *   temp?: string,
 *   size?: string,
 *   modifiers?: string[],
 *   showModifiers?: boolean,
 *   showTempBadge?: boolean,
 *   frameIndex?: number,
 *   flipX?: boolean,
 *   anchorX?: number,
 *   anchorY?: number,
 *   alpha?: number,
 * }} [opts]
 */
export function drawFoodPixelSprite(ctx, ingredientId, x, y, scale = 3, opts = {}) {
  const {
    temp = TEMP_STATES.AMBIENT,
    size = SIZES.REGULAR,
    modifiers = [],
    showModifiers = true,
    showTempBadge = true,
    frameIndex = 0,
    flipX = false,
    anchorX = 0.5,
    anchorY = 0.5,
    alpha = 1,
  } = opts;

  const sizeMult = size === SIZES.GRANDE ? 1.18 : size === SIZES.PEQUENO ? 0.84 : 1.0;
  const effScale = Math.max(1, scale * sizeMult);
  const spriteKey = temp === TEMP_STATES.BURNT ? 'burnt' : ingredientId;

  // Subtle pixel temperature aura behind the food
  if (showTempBadge && temp !== TEMP_STATES.AMBIENT) {
    const px = Math.max(2, Math.round(effScale));
    const half = Math.round(8 * effScale);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = alpha * 0.28;
    if (temp === TEMP_STATES.HOT) {
      ctx.fillStyle = '#ff9f1c';
    } else if (temp === TEMP_STATES.COLD) {
      ctx.fillStyle = '#5db3e8';
    } else if (temp === TEMP_STATES.BURNT) {
      ctx.fillStyle = '#332b29';
    }
    const bx = Math.round(x - half);
    const by = Math.round(y - half);
    const bw = half * 2;
    ctx.fillRect(bx + px, by, bw - px * 2, bw);
    ctx.fillRect(bx, by + px, bw, bw - px * 2);
    ctx.restore();
  }

  const drawn = drawPixelSprite(ctx, spriteKey, x, y, effScale, {
    flipX,
    anchorX,
    anchorY,
    alpha,
  });

  // Animated pixel steam / frost corner cues
  if (showTempBadge && (temp === TEMP_STATES.HOT || temp === TEMP_STATES.COLD)) {
    const iconKey = temp === TEMP_STATES.HOT ? 'fire_icon' : 'ice_icon';
    const bob = (Math.floor(frameIndex) % 2 === 0) ? 0 : -Math.max(1, Math.round(effScale * 0.5));
    const badgeScale = Math.max(1, Math.round(effScale * 0.45));
    drawPixelSprite(
      ctx,
      iconKey,
      Math.round(x + 7 * effScale),
      Math.round(y - 7 * effScale + bob),
      badgeScale,
      { anchorX: 0.5, anchorY: 0.5, alpha }
    );
  }

  // Mini pixel condiment badges docked cleanly along the bottom-left/bottom-right edge
  if (showModifiers && Array.isArray(modifiers) && modifiers.length > 0 && temp !== TEMP_STATES.BURNT) {
    const modScale = Math.max(1, effScale * 0.45);
    const spacing = Math.round(11 * modScale);
    const totalW = (modifiers.length - 1) * spacing;
    const startX = Math.round(x - totalW * 0.5);
    const modY = Math.round(y + 6.5 * effScale);
    for (let i = 0; i < modifiers.length; i++) {
      drawPixelSprite(ctx, modifiers[i], startX + i * spacing, modY, modScale, {
        anchorX: 0.5,
        anchorY: 0.5,
        alpha,
      });
    }
  }

  return drawn;
}

/**
 * Draw an animated 20×22 pixel-art plaza patron with mood expressions & pixel FX.
 * Default anchor is bottom-center (`anchorX = 0.5, anchorY = 1`) so patrons sit cleanly behind the counter.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} archetypeId — 'abuela'|'estudiante'|'pintora'|'musico'|'ciclista'|'critico'
 * @param {string} mood — 'happy'|'waiting'|'delighted'|'impatient'|'urgent'|'annoyed'|'angry'
 * @param {number} frameIndex — integer animation tick (e.g. Math.floor(timeSec * 4))
 * @param {number} x
 * @param {number} y
 * @param {number} [scale=4]
 * @param {{ flipX?: boolean, anchorX?: number, anchorY?: number, alpha?: number }} [opts]
 */
export function drawPatronSprite(ctx, archetypeId, mood, frameIndex, x, y, scale = 4, opts = {}) {
  const sprite = getPatronCanvas(archetypeId, mood, frameIndex);
  if (!sprite || !ctx) return false;

  const {
    flipX = false,
    anchorX = 0.5,
    anchorY = 1,
    alpha = 1,
  } = opts;

  const s = Math.max(1, Number(scale) || 4);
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
 * Tile a repeatable pixel pattern (`terracotta_tile`, `talavera_tile`, `awning_tile`, `wood_tile`)
 * across a rectangular area at crisp integer scale.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} tileKey
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @param {number} [scale=2]
 * @param {{ offsetX?: number, offsetY?: number, alpha?: number }} [opts]
 */
export function drawTiledPattern(ctx, tileKey, x, y, width, height, scale = 2, opts = {}) {
  const base = getSpriteCanvas(tileKey);
  if (!base || !ctx || width <= 0 || height <= 0) return false;

  const s = Math.max(1, Math.round(Number(scale) || 2));
  const { offsetX = 0, offsetY = 0, alpha = 1 } = opts;

  const cacheKey = `${resolveSpriteKey(tileKey)}@${s}`;
  let scaledTile = tilePatternCache.get(cacheKey);
  if (!scaledTile) {
    scaledTile = createOffscreenCanvas(base.width * s, base.height * s);
    if (!scaledTile) return false;
    const tctx = scaledTile.getContext('2d');
    tctx.imageSmoothingEnabled = false;
    tctx.drawImage(base, 0, 0, base.width, base.height, 0, 0, scaledTile.width, scaledTile.height);
    tilePatternCache.set(cacheKey, scaledTile);
  }

  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(width);
  const rh = Math.round(height);
  const tw = scaledTile.width;
  const th = scaledTile.height;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (alpha < 1) ctx.globalAlpha = Math.max(0, alpha);
  ctx.beginPath();
  ctx.rect(rx, ry, rw, rh);
  ctx.clip();

  const startX = rx + ((Math.round(offsetX) % tw) - tw) % tw;
  const startY = ry + ((Math.round(offsetY) % th) - th) % th;

  for (let ty = startY; ty < ry + rh; ty += th) {
    for (let tx = startX; tx < rx + rw; tx += tw) {
      ctx.drawImage(scaledTile, tx, ty);
    }
  }
  ctx.restore();
  return true;
}

/**
 * Draw a crisp 16-bit stepped-corner pixel box (ideal for speech bubbles, counter cards, & HUD badges).
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {{
 *   fill?: string,
 *   border?: string,
 *   innerHighlight?: string | null,
 *   innerShadow?: string | null,
 *   dropShadow?: string | null,
 *   pixelSize?: number,
 * }} [opts]
 */
export function drawPixelBox(ctx, x, y, w, h, opts = {}) {
  const {
    fill = PIXEL_PALETTE.cream,
    border = PIXEL_PALETTE.outline,
    innerHighlight = '#ffffff',
    innerShadow = PIXEL_PALETTE.creamMid,
    dropShadow = 'rgba(43, 24, 16, 0.28)',
    pixelSize = 2,
  } = opts;

  const p = Math.max(1, Math.round(pixelSize));
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  if (rw < p * 4 || rh < p * 4) return;

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Hard stepped drop shadow
  if (dropShadow) {
    ctx.fillStyle = dropShadow;
    ctx.fillRect(rx + p * 2, ry + rh, rw - p * 2, p);
    ctx.fillRect(rx + rw, ry + p * 2, p, rh - p * 2);
    ctx.fillRect(rx + rw - p, ry + rh - p, p, p);
  }

  // Interior stepped fill (cut 1 pixel-step off each corner)
  ctx.fillStyle = fill;
  ctx.fillRect(rx + p, ry + p, rw - p * 2, rh - p * 2);

  // Subtle 16-bit top-left bevel highlight & bottom-right bevel shadow
  if (innerHighlight) {
    ctx.fillStyle = innerHighlight;
    ctx.fillRect(rx + p * 2, ry + p, rw - p * 4, p);
    ctx.fillRect(rx + p, ry + p * 2, p, rh - p * 4);
  }
  if (innerShadow) {
    ctx.fillStyle = innerShadow;
    ctx.fillRect(rx + p * 2, ry + rh - p * 2, rw - p * 4, p);
    ctx.fillRect(rx + rw - p * 2, ry + p * 2, p, rh - p * 4);
  }

  // Crisp stepped pixel outline
  ctx.fillStyle = border;
  // Top & bottom edges
  ctx.fillRect(rx + p, ry, rw - p * 2, p);
  ctx.fillRect(rx + p, ry + rh - p, rw - p * 2, p);
  // Left & right edges
  ctx.fillRect(rx, ry + p, p, rh - p * 2);
  ctx.fillRect(rx + rw - p, ry + p, p, rh - p * 2);
  // Stepped inner corner pixels
  ctx.fillRect(rx + p, ry + p, p, p);
  ctx.fillRect(rx + rw - p * 2, ry + p, p, p);
  ctx.fillRect(rx + p, ry + rh - p * 2, p, p);
  ctx.fillRect(rx + rw - p * 2, ry + rh - p * 2, p, p);

  ctx.restore();
}

/**
 * Generate (and cache) a crisp scaled PNG data URL for any sprite (or patron),
 * useful for DOM UI buttons, Upgrade Shop cards, and Cuaderno entries (`image-rendering: pixelated`).
 *
 * @param {string} spriteKey
 * @param {number} [scale=3]
 * @param {{ mood?: string, frameIndex?: number }} [opts]
 * @returns {string} data URL or empty string if unavailable (e.g. headless Node)
 */
export function getSpriteDataUrl(spriteKey, scale = 3, opts = {}) {
  const s = Math.max(1, Math.round(Number(scale) || 3));
  const isPatron = Boolean(PATRON_BASE_GRIDS[spriteKey]);
  const cacheKey = isPatron
    ? `patron:${spriteKey}:${normalizeMood(opts.mood)}:${opts.frameIndex || 0}@${s}`
    : `sprite:${resolveSpriteKey(spriteKey) || spriteKey}@${s}`;

  if (dataUrlCache.has(cacheKey)) {
    return dataUrlCache.get(cacheKey);
  }

  const src = isPatron
    ? getPatronCanvas(spriteKey, opts.mood, opts.frameIndex)
    : getSpriteCanvas(spriteKey);
  if (!src || typeof src.toDataURL !== 'function') return '';

  const out = createOffscreenCanvas(src.width * s, src.height * s);
  if (!out || typeof out.toDataURL !== 'function') return '';
  const ctx = out.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0, src.width, src.height, 0, 0, out.width, out.height);

  const url = out.toDataURL('image/png');
  dataUrlCache.set(cacheKey, url);
  return url;
}

/**
 * Pre-bake all static sprites and default patron poses into the offscreen cache.
 */
export function prebakeAllSprites() {
  for (const key of Object.keys(STATIC_SPRITE_GRIDS)) {
    getSpriteCanvas(key);
  }
  for (const archetypeId of PATRON_ARCHETYPE_IDS) {
    for (const mood of Object.values(CUSTOMER_MOODS)) {
      getPatronCanvas(archetypeId, mood, 0);
      getPatronCanvas(archetypeId, mood, 1);
    }
  }
}

/**
 * Self-validation helper (runs in both Browser & Node ESM without DOM).
 * Verifies every pixel grid has uniform row widths and valid palette keys,
 * and confirms every contract ID has a matching sprite.
 */
export function validateSpriteBank() {
  const errors = [];
  let count = 0;

  // Validate static sprites
  for (const [key, grid] of Object.entries(STATIC_SPRITE_GRIDS)) {
    count++;
    if (!Array.isArray(grid) || grid.length === 0) {
      errors.push(`Sprite "${key}" has empty grid`);
      continue;
    }
    const expectedW = grid[0].length;
    for (let y = 0; y < grid.length; y++) {
      const row = grid[y];
      if (row.length !== expectedW) {
        errors.push(`Sprite "${key}" row ${y} has width ${row.length}, expected ${expectedW}`);
      }
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch !== '.' && ch !== ' ' && !(ch in BASE_COLORS)) {
          errors.push(`Sprite "${key}" (${x},${y}) uses unknown color token "${ch}"`);
        }
      }
    }
  }

  // Validate patron grids
  for (const [id, spec] of Object.entries(PATRON_BASE_GRIDS)) {
    count++;
    const grid = spec.grid;
    const expectedW = 20;
    if (grid.length !== 22) {
      errors.push(`Patron "${id}" has height ${grid.length}, expected 22`);
    }
    for (let y = 0; y < grid.length; y++) {
      const row = grid[y];
      if (row.length !== expectedW) {
        errors.push(`Patron "${id}" row ${y} has width ${row.length}, expected ${expectedW}`);
      }
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch !== '.' && ch !== ' ' && !(ch in spec.palette) && !(ch in BASE_COLORS)) {
          errors.push(`Patron "${id}" (${x},${y}) uses unknown color token "${ch}"`);
        }
      }
    }
  }

  // Verify contract coverage
  for (const id of INGREDIENT_IDS) {
    if (!resolveSpriteKey(id)) errors.push(`Missing food sprite for INGREDIENT_ID "${id}"`);
  }
  if (!resolveSpriteKey('burnt')) errors.push('Missing "burnt" food sprite');
  for (const id of MODIFIER_IDS) {
    if (!resolveSpriteKey(id)) errors.push(`Missing condiment sprite for MODIFIER_ID "${id}"`);
  }
  if (!resolveSpriteKey('picante')) errors.push('Missing "picante" alias for salsa_picante');
  for (const id of Object.keys(CUSTOMER_ARCHETYPES)) {
    if (!PATRON_BASE_GRIDS[id]) errors.push(`Missing patron sprite for CUSTOMER_ARCHETYPE "${id}"`);
  }
  for (const id of UPGRADE_IDS) {
    if (!resolveSpriteKey(id)) errors.push(`Missing upgrade sprite for UPGRADE_ID "${id}"`);
  }

  return {
    ok: errors.length === 0,
    count,
    errors,
  };
}
