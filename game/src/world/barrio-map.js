/**
 * Barrio del Sol — Expandable 16-Bit Open-World Tilemap & Collision System (Block 1)
 * 32 × 22 tiles @ 16px native (512 × 352 world px; rendered at 3x = 1536 × 1056).
 * Pure ES module, zero DOM dependencies, deterministic & headless-safe.
 */

export const TILE_SIZE = 16;
export const MAP_WIDTH = 32;
export const MAP_HEIGHT = 22;
export const MAP_PIXEL_WIDTH = MAP_WIDTH * TILE_SIZE;
export const MAP_PIXEL_HEIGHT = MAP_HEIGHT * TILE_SIZE;

export const TILE_TYPES = Object.freeze({
  COBBLE_A: 'cobble_a',
  COBBLE_B: 'cobble_b',
  PLAZA_STONE_A: 'plaza_stone_a',
  PLAZA_STONE_B: 'plaza_stone_b',
  TALAVERA_FLOOR: 'talavera_floor',
  GRASS_A: 'grass_a',
  GRASS_FLOWER: 'grass_flower',
  ROAD_EDGE: 'road_edge',
  CURB_TILE: 'curb_tile',
  WALL_CREAM: 'wall_cream',
  WALL_TERRACOTTA: 'wall_terracotta',
  ROOF_TILE_RED: 'roof_tile_red',
  ROOF_RIDGE: 'roof_ridge',
  WINDOW_SHUTTER: 'window_shutter',
  DOOR_APARTMENT: 'door_apartment',
  DOOR_TIENDA: 'door_tienda',
  AWNING_STALL_RED: 'awning_stall_red',
  STALL_COUNTER: 'stall_counter',
});

// Character legend for readable, easily expandable ASCII layout (Block 2+ can append/extend zones)
const CHAR_TO_TILE = {
  '.': TILE_TYPES.COBBLE_A,
  ',': TILE_TYPES.COBBLE_B,
  'P': TILE_TYPES.PLAZA_STONE_A,
  'p': TILE_TYPES.PLAZA_STONE_B,
  'T': TILE_TYPES.TALAVERA_FLOOR,
  'g': TILE_TYPES.GRASS_A,
  'f': TILE_TYPES.GRASS_FLOWER,
  'e': TILE_TYPES.ROAD_EDGE,
  'c': TILE_TYPES.CURB_TILE,
  'W': TILE_TYPES.WALL_CREAM,
  'B': TILE_TYPES.WALL_TERRACOTTA,
  'R': TILE_TYPES.ROOF_TILE_RED,
  'K': TILE_TYPES.ROOF_RIDGE,
  'H': TILE_TYPES.WINDOW_SHUTTER,
  'A': TILE_TYPES.DOOR_APARTMENT,
  'D': TILE_TYPES.DOOR_TIENDA,
  'S': TILE_TYPES.AWNING_STALL_RED,
  'C': TILE_TYPES.STALL_COUNTER,
};

const SOLID_TILES = new Set([
  TILE_TYPES.WALL_CREAM,
  TILE_TYPES.WALL_TERRACOTTA,
  TILE_TYPES.ROOF_TILE_RED,
  TILE_TYPES.ROOF_RIDGE,
  TILE_TYPES.WINDOW_SHUTTER,
  TILE_TYPES.DOOR_APARTMENT,
  TILE_TYPES.DOOR_TIENDA,
  TILE_TYPES.AWNING_STALL_RED,
  TILE_TYPES.STALL_COUNTER,
]);

/**
 * 32 columns × 22 rows of sunlit Barrio del Sol:
 * - North-West (cols 7..13, rows 1..5): Mercado del Sol Stall (counter along row 5, open plaza row 6+)
 * - North-East (cols 16..26, rows 1..4): Cream plaza townhouses with shuttered windows
 * - West (cols 1..4, rows 6..14): Tu Apartamento (arched door at col 4, row 10)
 * - East (cols 27..30, rows 6..12): La Tienda del Sol (door at col 27, row 9)
 * - Center (cols 8..23, rows 7..16): Sunlit limestone Plaza del Sol with Talavera fountain ring (cols 13..18, rows 9..14)
 * - East Lane (cols 25..31, rows 14..16) & South Lane (cols 14..17, rows 17..21): Cobblestone expansion exits!
 */
const RAW_MAP_ROWS = [
  'ggggfggggggggggggggggggggggfgggg', // 0
  'gKKKKKKgggggggggRRRRRRRRRRRggfgg', // 1
  'gRRRRRRgggggggggRRRRRRRRRRRggggg', // 2
  'gBBWWBB.........WWHWWHWWHWWggfgg', // 3
  'gBBBBBB.........WWWWWWWWWWWggggg', // 4
  'gg.....,.......,..........,ggggg', // 5
  'gKKKKe..,.....,.......,...,KKKKg', // 6
  'gRRRRe..PPPPPPPPPPPPPPPP..eRRRRg', // 7
  'gBHBBe..PpPPPPPPPPPPPPpP..eRRRRg', // 8
  'gBBBBe..PPPPPPTTTTPPPPPP..DWWWWg', // 9
  'gBBBBA..PPPPPTPPPPTPPPPP..eWWHWg', // 10
  'gBBBBe..PPPPPTPPPPTPPPPP..eWWWWg', // 11
  'gBHBBe..PPPPPPTTTTPPPPPP..eWWWWg', // 12
  'gBBBBe..PpPPPPPPPPPPPPpP..cccccc', // 13
  'gggggc..PPPPPPPPPPPPPPPP........', // 14
  'gfgggc..PPPPPPPPPPPPPPPP.,.,.,.,', // 15
  'gggggc..PPPPPPPPPPPPPPPP........', // 16
  'ggfggc.....,........,.....cccccc', // 17
  'ggggggggggggcc....ccggggggggfggg', // 18
  'ggfgggggggggcc.,.,ccgggggggggggg', // 19
  'ggggggfgggggcc....ccggggfggggggg', // 20
  'ggggggggggggcc.,.,ccgggggggggggg', // 21
];

export const BARRIO_TILES = Object.freeze(
  RAW_MAP_ROWS.map((row) =>
    Object.freeze(Array.from(row, (ch) => CHAR_TO_TILE[ch] || TILE_TYPES.COBBLE_A))
  )
);

/**
 * Interactive world objects in Block 1.
 * `x, y` are world pixel centers; `approachX, approachY` give a guaranteed walkable stand spot.
 */
export const BARRIO_OBJECTS = Object.freeze([
  Object.freeze({
    id: 'mercado_stall',
    tileX: 10,
    tileY: 4,
    widthTiles: 3,
    heightTiles: 2,
    x: 11.0 * TILE_SIZE,
    y: 4.0 * TILE_SIZE,
    approachX: 11.0 * TILE_SIZE,
    approachY: 6.2 * TILE_SIZE,
    interactRadius: 44,
    spriteKey: 'mercado_stall_building',
    actionType: 'open_stall',
    spanishLabel: 'Mercado del Sol',
    vocabKey: 'puesto',
    solid: true,
    solidRect: Object.freeze({ x: 9, y: 3, w: 4, h: 2 }),
  }),
  Object.freeze({
    id: 'apartment_door',
    tileX: 5,
    tileY: 10,
    widthTiles: 1,
    heightTiles: 1,
    x: 5.5 * TILE_SIZE,
    y: 10.5 * TILE_SIZE,
    approachX: 6.8 * TILE_SIZE,
    approachY: 10.5 * TILE_SIZE,
    interactRadius: 34,
    spriteKey: 'door_apartment',
    actionType: 'enter_apartment',
    spanishLabel: 'Tu Apartamento',
    vocabKey: 'apartamento',
    solid: false,
  }),
  Object.freeze({
    id: 'tienda_door',
    tileX: 26,
    tileY: 9,
    widthTiles: 1,
    heightTiles: 1,
    x: 26.5 * TILE_SIZE,
    y: 9.5 * TILE_SIZE,
    approachX: 25.0 * TILE_SIZE,
    approachY: 9.5 * TILE_SIZE,
    interactRadius: 34,
    spriteKey: 'door_tienda',
    actionType: 'inspect',
    spanishLabel: 'La Tienda del Sol',
    vocabKey: 'tienda',
    solid: false,
  }),
  Object.freeze({
    id: 'plaza_fountain',
    tileX: 15,
    tileY: 10,
    widthTiles: 2,
    heightTiles: 2,
    x: 16.0 * TILE_SIZE,
    y: 11.2 * TILE_SIZE,
    approachX: 16.0 * TILE_SIZE,
    approachY: 13.4 * TILE_SIZE,
    interactRadius: 40,
    spriteKey: 'fountain_0',
    actionType: 'inspect',
    spanishLabel: 'La Fuente del Sol',
    vocabKey: 'fuente',
    solid: true,
    solidRect: Object.freeze({ x: 15, y: 10, w: 2, h: 2 }),
  }),
  Object.freeze({
    id: 'plaza_bench_1',
    tileX: 11,
    tileY: 15,
    widthTiles: 2,
    heightTiles: 1,
    x: 11.5 * TILE_SIZE,
    y: 15.4 * TILE_SIZE,
    approachX: 11.5 * TILE_SIZE,
    approachY: 16.4 * TILE_SIZE,
    interactRadius: 30,
    spriteKey: 'plaza_bench',
    actionType: 'rest_bench',
    spanishLabel: 'Banco Soleado',
    vocabKey: 'banco',
    solid: true,
    solidRect: Object.freeze({ x: 11, y: 15, w: 1, h: 1 }),
  }),
  Object.freeze({
    id: 'plaza_bench_2',
    tileX: 20,
    tileY: 15,
    widthTiles: 2,
    heightTiles: 1,
    x: 20.5 * TILE_SIZE,
    y: 15.4 * TILE_SIZE,
    approachX: 20.5 * TILE_SIZE,
    approachY: 16.4 * TILE_SIZE,
    interactRadius: 30,
    spriteKey: 'plaza_bench',
    actionType: 'rest_bench',
    spanishLabel: 'Banco de la Plaza',
    vocabKey: 'banco',
    solid: true,
    solidRect: Object.freeze({ x: 20, y: 15, w: 1, h: 1 }),
  }),
  Object.freeze({
    id: 'tapa_cart_snack',
    tileX: 15,
    tileY: 6,
    widthTiles: 1,
    heightTiles: 1,
    x: 15.5 * TILE_SIZE,
    y: 6.3 * TILE_SIZE,
    approachX: 15.5 * TILE_SIZE,
    approachY: 7.5 * TILE_SIZE,
    interactRadius: 30,
    spriteKey: 'snack_barrel',
    actionType: 'quick_snack',
    spanishLabel: 'Tapas Rápidas',
    vocabKey: 'plaza',
    solid: true,
    solidRect: Object.freeze({ x: 15, y: 6, w: 1, h: 1 }),
  }),
  Object.freeze({
    id: 'notice_board',
    tileX: 21,
    tileY: 5,
    widthTiles: 1,
    heightTiles: 1,
    x: 21.5 * TILE_SIZE,
    y: 5.5 * TILE_SIZE,
    approachX: 21.5 * TILE_SIZE,
    approachY: 6.8 * TILE_SIZE,
    interactRadius: 30,
    spriteKey: 'notice_board',
    actionType: 'inspect',
    spanishLabel: 'Tablón de la Plaza',
    vocabKey: 'tablon',
    solid: true,
    solidRect: Object.freeze({ x: 21, y: 5, w: 1, h: 1 }),
  }),
  Object.freeze({
    id: 'street_sign_east',
    tileX: 28,
    tileY: 13,
    widthTiles: 1,
    heightTiles: 1,
    x: 28.5 * TILE_SIZE,
    y: 13.7 * TILE_SIZE,
    approachX: 28.5 * TILE_SIZE,
    approachY: 15.0 * TILE_SIZE,
    interactRadius: 32,
    spriteKey: 'street_sign',
    actionType: 'inspect',
    spanishLabel: 'Hacia el Café y el Metro →',
    vocabKey: 'proximamente',
    solid: true,
    solidRect: Object.freeze({ x: 28, y: 13, w: 1, h: 1 }),
  }),
]);

/**
 * Decorative Y-sorted props around the plaza (trees, lampposts, flower boxes).
 */
export const BARRIO_PROPS = Object.freeze([
  Object.freeze({ id: 'tree_nw', spriteKey: 'orange_tree', tileX: 6, tileY: 6, x: 6.5 * TILE_SIZE, y: 6.4 * TILE_SIZE, solid: true }),
  Object.freeze({ id: 'tree_ne', spriteKey: 'olive_tree', tileX: 24, tileY: 5, x: 24.5 * TILE_SIZE, y: 5.4 * TILE_SIZE, solid: true }),
  Object.freeze({ id: 'tree_sw', spriteKey: 'orange_tree', tileX: 6, tileY: 17, x: 6.5 * TILE_SIZE, y: 17.5 * TILE_SIZE, solid: true }),
  Object.freeze({ id: 'tree_se', spriteKey: 'orange_tree', tileX: 24, tileY: 17, x: 24.5 * TILE_SIZE, y: 17.5 * TILE_SIZE, solid: true }),
  Object.freeze({ id: 'tree_s_west', spriteKey: 'olive_tree', tileX: 9, tileY: 19, x: 9.5 * TILE_SIZE, y: 19.4 * TILE_SIZE, solid: true }),
  Object.freeze({ id: 'tree_s_east', spriteKey: 'olive_tree', tileX: 21, tileY: 19, x: 21.5 * TILE_SIZE, y: 19.4 * TILE_SIZE, solid: true }),
  Object.freeze({ id: 'lamp_nw', spriteKey: 'lamp_post_day', tileX: 7, tileY: 7, x: 7.5 * TILE_SIZE, y: 7.4 * TILE_SIZE, solid: true, isLamp: true }),
  Object.freeze({ id: 'lamp_ne', spriteKey: 'lamp_post_day', tileX: 23, tileY: 7, x: 23.5 * TILE_SIZE, y: 7.4 * TILE_SIZE, solid: true, isLamp: true }),
  Object.freeze({ id: 'lamp_sw', spriteKey: 'lamp_post_day', tileX: 8, tileY: 16, x: 8.5 * TILE_SIZE, y: 16.4 * TILE_SIZE, solid: true, isLamp: true }),
  Object.freeze({ id: 'lamp_se', spriteKey: 'lamp_post_day', tileX: 23, tileY: 16, x: 23.5 * TILE_SIZE, y: 16.4 * TILE_SIZE, solid: true, isLamp: true }),
  Object.freeze({ id: 'flower_apt_n', spriteKey: 'flower_box', tileX: 6, tileY: 8, x: 6.5 * TILE_SIZE, y: 8.5 * TILE_SIZE, solid: true }),
  Object.freeze({ id: 'flower_apt_s', spriteKey: 'flower_box', tileX: 6, tileY: 12, x: 6.5 * TILE_SIZE, y: 12.5 * TILE_SIZE, solid: true }),
  Object.freeze({ id: 'flower_tienda', spriteKey: 'flower_box', tileX: 25, tileY: 11, x: 25.5 * TILE_SIZE, y: 11.5 * TILE_SIZE, solid: true }),
  Object.freeze({ id: 'flower_plaza_n', spriteKey: 'flower_box', tileX: 18, tileY: 5, x: 18.5 * TILE_SIZE, y: 5.5 * TILE_SIZE, solid: true }),
]);

/**
 * Building metadata for facade labeling & visual overlays.
 */
export const BARRIO_BUILDINGS = Object.freeze([
  Object.freeze({ id: 'mercado', tileX: 9, tileY: 2, w: 4, h: 3, labelEs: 'Mercado del Sol' }),
  Object.freeze({ id: 'apartment', tileX: 1, tileY: 6, w: 5, h: 8, labelEs: 'Tu Apartamento' }),
  Object.freeze({ id: 'tienda', tileX: 26, tileY: 6, w: 5, h: 7, labelEs: 'La Tienda del Sol' }),
]);

/**
 * Player spawn point: sunny upper-center plaza framing both Mercado del Sol (north)
 * and La Fuente del Sol (south-east) immediately on entry!
 */
export const BARRIO_SPAWN = Object.freeze({
  tileX: 13.5,
  tileY: 8.3,
  x: 13.5 * TILE_SIZE,
  y: 8.3 * TILE_SIZE,
  facing: 'down',
});

// Build solid collision matrix combining solid tiles, solid objects, and solid props
function buildSolidGrid() {
  const grid = Array.from({ length: MAP_HEIGHT }, (_, y) =>
    Array.from({ length: MAP_WIDTH }, (_, x) => {
      // Keep outer 1-tile grass perimeter solid except east & south cobblestone expansion streets
      const tile = BARRIO_TILES[y][x];
      if (SOLID_TILES.has(tile)) return 1;
      if (tile === TILE_TYPES.GRASS_A || tile === TILE_TYPES.GRASS_FLOWER) return 1;
      if (x === 0 || y === 0) return 1;
      return 0;
    })
  );

  for (const obj of BARRIO_OBJECTS) {
    if (!obj.solid || !obj.solidRect) continue;
    const { x, y, w, h } = obj.solidRect;
    for (let ty = y; ty < y + h; ty++) {
      for (let tx = x; tx < x + w; tx++) {
        if (ty >= 0 && ty < MAP_HEIGHT && tx >= 0 && tx < MAP_WIDTH) {
          grid[ty][tx] = 1;
        }
      }
    }
  }

  for (const prop of BARRIO_PROPS) {
    if (!prop.solid) continue;
    if (prop.tileY >= 0 && prop.tileY < MAP_HEIGHT && prop.tileX >= 0 && prop.tileX < MAP_WIDTH) {
      grid[prop.tileY][prop.tileX] = 1;
    }
  }

  return Object.freeze(grid.map((row) => Object.freeze(row)));
}

export const BARRIO_SOLID = buildSolidGrid();

export function getTileAt(tileX, tileY) {
  const tx = Math.floor(tileX);
  const ty = Math.floor(tileY);
  if (tx < 0 || tx >= MAP_WIDTH || ty < 0 || ty >= MAP_HEIGHT) return null;
  return BARRIO_TILES[ty][tx];
}

export function isWalkable(tileX, tileY) {
  const tx = Math.floor(tileX);
  const ty = Math.floor(tileY);
  if (tx < 0 || tx >= MAP_WIDTH || ty < 0 || ty >= MAP_HEIGHT) return false;
  return BARRIO_SOLID[ty][tx] === 0;
}

export function isWalkablePixel(x, y) {
  return isWalkable(x / TILE_SIZE, y / TILE_SIZE);
}

/**
 * Smooth circle-vs-tile-AABB collision resolution with natural corner sliding.
 */
export function resolveCircleCollision(x, y, radius = 5.5) {
  let rx = Math.max(radius, Math.min(MAP_PIXEL_WIDTH - radius, Number(x) || 0));
  let ry = Math.max(radius, Math.min(MAP_PIXEL_HEIGHT - radius, Number(y) || 0));
  let hitX = false;
  let hitY = false;

  // Two passes guarantee clean corner resolution at tile junctions
  for (let pass = 0; pass < 2; pass++) {
    const minTx = Math.max(0, Math.floor((rx - radius) / TILE_SIZE));
    const maxTx = Math.min(MAP_WIDTH - 1, Math.floor((rx + radius) / TILE_SIZE));
    const minTy = Math.max(0, Math.floor((ry - radius) / TILE_SIZE));
    const maxTy = Math.min(MAP_HEIGHT - 1, Math.floor((ry + radius) / TILE_SIZE));

    for (let ty = minTy; ty <= maxTy; ty++) {
      for (let tx = minTx; tx <= maxTx; tx++) {
        if (BARRIO_SOLID[ty][tx] === 0) continue;
        const left = tx * TILE_SIZE;
        const right = left + TILE_SIZE;
        const top = ty * TILE_SIZE;
        const bottom = top + TILE_SIZE;

        const closestX = Math.max(left, Math.min(rx, right));
        const closestY = Math.max(top, Math.min(ry, bottom));
        const dx = rx - closestX;
        const dy = ry - closestY;
        const distSq = dx * dx + dy * dy;

        if (distSq < radius * radius) {
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const push = radius - dist;
            const nx = dx / dist;
            const ny = dy / dist;
            rx += nx * push;
            ry += ny * push;
            if (Math.abs(nx) > 0.25) hitX = true;
            if (Math.abs(ny) > 0.25) hitY = true;
          } else {
            // Center fell inside tile — push out along shallowest axis
            const penLeft = Math.abs(rx - left);
            const penRight = Math.abs(right - rx);
            const penTop = Math.abs(ry - top);
            const penBottom = Math.abs(bottom - ry);
            const minPen = Math.min(penLeft, penRight, penTop, penBottom);
            if (minPen === penLeft) { rx = left - radius; hitX = true; }
            else if (minPen === penRight) { rx = right + radius; hitX = true; }
            else if (minPen === penTop) { ry = top - radius; hitY = true; }
            else { ry = bottom + radius; hitY = true; }
          }
        }
      }
    }
  }

  rx = Math.max(radius, Math.min(MAP_PIXEL_WIDTH - radius, rx));
  ry = Math.max(radius, Math.min(MAP_PIXEL_HEIGHT - radius, ry));
  return { x: rx, y: ry, hitX, hitY };
}

export function getObjectById(objectId) {
  return BARRIO_OBJECTS.find((o) => o.id === objectId) || null;
}

/**
 * Finds the nearest interactable object within range of (x, y).
 */
export function getNearestInteractable(x, y, extraRadius = 0) {
  let best = null;
  let bestDist = Infinity;
  for (const obj of BARRIO_OBJECTS) {
    const dx = x - obj.x;
    const dy = y - obj.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= obj.interactRadius + extraRadius && dist < bestDist) {
      best = obj;
      bestDist = dist;
    }
  }
  return best;
}

/**
 * Hit-tests a world pixel click/tap against interactable objects so players can click
 * directly on the stall, bench, fountain, apartment door, tienda, or sign to walk over & interact.
 */
export function findObjectAtPixel(x, y, padding = 10) {
  for (const obj of BARRIO_OBJECTS) {
    const halfW = (obj.widthTiles * TILE_SIZE) / 2 + padding;
    const halfH = (obj.heightTiles * TILE_SIZE) / 2 + padding;
    if (Math.abs(x - obj.x) <= halfW && Math.abs(y - obj.y) <= halfH) {
      return obj;
    }
  }
  return null;
}

/**
 * Clamps an arbitrary tap-to-walk target pixel to the closest walkable point if tapped on a solid tile.
 */
export function clampWalkTarget(x, y, radius = 5.5) {
  const cx = Math.max(radius, Math.min(MAP_PIXEL_WIDTH - radius, Number(x) || BARRIO_SPAWN.x));
  const cy = Math.max(radius, Math.min(MAP_PIXEL_HEIGHT - radius, Number(y) || BARRIO_SPAWN.y));
  if (isWalkablePixel(cx, cy)) return { x: cx, y: cy };

  // Spiral out in tile rings up to 4 tiles to find nearest walkable spot
  const baseTx = Math.floor(cx / TILE_SIZE);
  const baseTy = Math.floor(cy / TILE_SIZE);
  let best = null;
  let bestDist = Infinity;
  for (let r = 1; r <= 4; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const tx = baseTx + dx;
        const ty = baseTy + dy;
        if (!isWalkable(tx, ty)) continue;
        const px = (tx + 0.5) * TILE_SIZE;
        const py = (ty + 0.5) * TILE_SIZE;
        const d = Math.hypot(px - cx, py - cy);
        if (d < bestDist) {
          bestDist = d;
          best = { x: px, y: py };
        }
      }
    }
    if (best) return best;
  }
  return { x: BARRIO_SPAWN.x, y: BARRIO_SPAWN.y };
}
