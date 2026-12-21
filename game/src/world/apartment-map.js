/**
 * Barrio del Sol — Block 2: Tu Apartamento (Dedicated Walk-In 16-Bit Studio Apartment Map)
 * 14 × 11 tiles @ 16px native (224 × 176 world px; rendered at 3x = 672 × 528 on desktop).
 * Pure ES module, zero DOM dependencies, headless-safe.
 */

export const TILE_SIZE = 16;
export const APT_WIDTH = 14;
export const APT_HEIGHT = 11;
export const APT_PIXEL_WIDTH = APT_WIDTH * TILE_SIZE;
export const APT_PIXEL_HEIGHT = APT_HEIGHT * TILE_SIZE;

export const APARTMENT_WALL_STYLES = Object.freeze([
  Object.freeze({
    id: 'cream',
    tileKey: 'wall_indoor_cream',
    swatch: '#F5E7CE',
    en: 'Sunlit Cream',
    yue: '奶油白牆',
    es: 'Crema Soleada',
  }),
  Object.freeze({
    id: 'terracotta',
    tileKey: 'wall_indoor_terracotta',
    swatch: '#D87858',
    en: 'Terracotta',
    yue: '暖赤陶磚',
    es: 'Terracota',
  }),
  Object.freeze({
    id: 'cobalt',
    tileKey: 'wall_indoor_cobalt',
    swatch: '#3B6EA5',
    en: 'Talavera Blue',
    yue: '瓷磚鈷藍',
    es: 'Azul Talavera',
  }),
]);

export const APARTMENT_WALL_STYLE_MAP = Object.freeze(
  Object.fromEntries(APARTMENT_WALL_STYLES.map((s) => [s.id, s]))
);

/**
 * 8 Cozy Spanish Pixel Furniture Items (4 free starters + 4 catalog buyables).
 */
export const APARTMENT_FURNITURE_CATALOG = Object.freeze([
  Object.freeze({
    id: 'alfombra_sol',
    spriteKey: 'alfombra_sol',
    spanish: 'La Alfombra del Sol',
    en: 'Sun Rug',
    yue: '太陽地氈',
    price: 0,
    starter: true,
    layer: 'floor',
    solid: false,
    vocabKey: 'alfombra',
  }),
  Object.freeze({
    id: 'planta_olivo',
    spriteKey: 'planta_olivo',
    spanish: 'La Planta de Olivo',
    en: 'Olive Plant',
    yue: '橄欖樹盆栽',
    price: 0,
    starter: true,
    layer: 'prop',
    solid: true,
    vocabKey: 'planta',
  }),
  Object.freeze({
    id: 'lampara_mesa',
    spriteKey: 'lampara_mesa',
    spanish: 'La Lámpara Cálida',
    en: 'Warm Table Lamp',
    yue: '暖光座枱燈',
    price: 0,
    starter: true,
    layer: 'prop',
    solid: true,
    emitsLight: true,
    vocabKey: 'lampara',
  }),
  Object.freeze({
    id: 'silla_madera',
    spriteKey: 'silla_madera',
    spanish: 'La Silla de Madera',
    en: 'Wooden Chair',
    yue: '實木餐椅',
    price: 0,
    starter: true,
    layer: 'prop',
    solid: true,
    vocabKey: 'silla',
  }),
  Object.freeze({
    id: 'guitarra_pared',
    spriteKey: 'guitarra_pared',
    spanish: 'La Guitarra Española',
    en: 'Spanish Guitar',
    yue: '西班牙木結他',
    price: 20,
    starter: false,
    layer: 'prop',
    solid: true,
    vocabKey: 'plaza',
  }),
  Object.freeze({
    id: 'mesita_cafe',
    spriteKey: 'mesita_cafe',
    spanish: 'La Mesita de Café',
    en: 'Coffee Table',
    yue: '瓷磚咖啡茶几',
    price: 25,
    starter: false,
    layer: 'prop',
    solid: true,
    vocabKey: 'cafe',
  }),
  Object.freeze({
    id: 'cuadro_plaza',
    spriteKey: 'cuadro_plaza',
    spanish: 'El Cuadro de la Plaza',
    en: 'Plaza Painting',
    yue: '廣場日落掛畫',
    price: 18,
    starter: false,
    layer: 'prop',
    solid: true,
    vocabKey: 'plaza',
  }),
  Object.freeze({
    id: 'cojin_terracota',
    spriteKey: 'cojin_terracota',
    spanish: 'El Cojín Terracota',
    en: 'Floor Cushion',
    yue: '赤陶軟墊',
    price: 12,
    starter: false,
    layer: 'floor',
    solid: false,
    vocabKey: 'descansar',
  }),
]);

export const APARTMENT_FURNITURE_MAP = Object.freeze(
  Object.fromEntries(APARTMENT_FURNITURE_CATALOG.map((item) => [item.id, item]))
);

export const STARTER_FURNITURE_IDS = Object.freeze(
  APARTMENT_FURNITURE_CATALOG.filter((it) => it.starter).map((it) => it.id)
);

export const DEFAULT_PLACED_FURNITURE = Object.freeze([
  Object.freeze({ uid: 'f-1', itemId: 'alfombra_sol', tileX: 6, tileY: 5 }),
  Object.freeze({ uid: 'f-2', itemId: 'planta_olivo', tileX: 12, tileY: 5 }),
]);

/**
 * 5 Fixed Interactive Furnishings inside Tu Apartamento.
 */
export const APARTMENT_OBJECTS = Object.freeze([
  Object.freeze({
    id: 'la_cama',
    tileX: 1,
    tileY: 2,
    widthTiles: 2,
    heightTiles: 2,
    x: 2.0 * TILE_SIZE,
    y: 3.0 * TILE_SIZE,
    approachX: 3.6 * TILE_SIZE,
    approachY: 3.5 * TILE_SIZE,
    interactRadius: 34,
    spriteKey: 'apt_bed',
    actionType: 'sleep',
    spanishLabel: 'La Cama',
    vocabKey: 'cama',
    solid: true,
    solidRect: Object.freeze({ x: 1, y: 2, w: 2, h: 2 }),
  }),
  Object.freeze({
    id: 'la_cocina',
    tileX: 10,
    tileY: 2,
    widthTiles: 2,
    heightTiles: 2,
    x: 11.3 * TILE_SIZE,
    y: 2.6 * TILE_SIZE,
    approachX: 11.0 * TILE_SIZE,
    approachY: 3.8 * TILE_SIZE,
    interactRadius: 34,
    spriteKey: 'apt_kitchen',
    actionType: 'home_snack',
    spanishLabel: 'La Cocina',
    vocabKey: 'cocina',
    solid: true,
    solidRect: Object.freeze({ x: 10, y: 2, w: 3, h: 1 }),
  }),
  Object.freeze({
    id: 'el_espejo',
    tileX: 1,
    tileY: 6,
    widthTiles: 1,
    heightTiles: 2,
    x: 1.5 * TILE_SIZE,
    y: 6.4 * TILE_SIZE,
    approachX: 2.8 * TILE_SIZE,
    approachY: 6.5 * TILE_SIZE,
    interactRadius: 30,
    spriteKey: 'apt_mirror',
    actionType: 'open_mirror',
    spanishLabel: 'El Espejo',
    vocabKey: 'espejo',
    solid: true,
    solidRect: Object.freeze({ x: 1, y: 6, w: 1, h: 1 }),
  }),
  Object.freeze({
    id: 'el_correo',
    tileX: 10,
    tileY: 8,
    widthTiles: 1,
    heightTiles: 1,
    x: 10.5 * TILE_SIZE,
    y: 8.5 * TILE_SIZE,
    approachX: 9.2 * TILE_SIZE,
    approachY: 8.5 * TILE_SIZE,
    interactRadius: 30,
    spriteKey: 'apt_mail_table',
    actionType: 'read_mail',
    spanishLabel: 'El Correo',
    vocabKey: 'correo',
    solid: true,
    solidRect: Object.freeze({ x: 10, y: 8, w: 1, h: 1 }),
  }),
  Object.freeze({
    id: 'la_puerta',
    tileX: 6,
    tileY: 10,
    widthTiles: 2,
    heightTiles: 1,
    x: 7.0 * TILE_SIZE,
    y: 10.2 * TILE_SIZE,
    approachX: 7.0 * TILE_SIZE,
    approachY: 9.4 * TILE_SIZE,
    interactRadius: 26,
    spriteKey: 'doormat_exit',
    actionType: 'exit_apartment',
    spanishLabel: 'La Puerta',
    vocabKey: 'puerta',
    solid: false,
  }),
]);

export const APT_WINDOW_COLS = Object.freeze([4, 9]);

export const APT_SPAWN = Object.freeze({
  tileX: 7.0,
  tileY: 8.9,
  x: 7.0 * TILE_SIZE,
  y: 8.9 * TILE_SIZE,
  facing: 'up',
});

/**
 * Generates the static base floor/wall tile key for (tx, ty) given wallStyle & timeOfDay.
 */
export function getApartmentTileKey(tx, ty, wallStyle = 'cream', timeOfDay = 'morning') {
  if (ty === 0) return 'wall_trim';
  if (tx === 0 || tx === APT_WIDTH - 1) return 'wall_trim';
  if (ty === APT_HEIGHT - 1) {
    if (tx === 6 || tx === 7) return 'doormat_exit';
    return 'wall_trim';
  }
  if (ty === 1) {
    if (APT_WINDOW_COLS.includes(tx)) {
      if (timeOfDay === 'night') return 'window_night';
      if (timeOfDay === 'evening') return 'window_evening';
      return 'window_day';
    }
    const style = APARTMENT_WALL_STYLE_MAP[wallStyle] || APARTMENT_WALL_STYLE_MAP.cream;
    return style.tileKey;
  }
  // Cozy terracotta kitchen corner (top-right rows 2..4, cols 9..12)
  if (ty >= 2 && ty <= 4 && tx >= 9 && tx <= 12) {
    return 'terracotta_floor';
  }
  return (tx + ty) % 2 === 0 ? 'wood_floor_a' : 'wood_floor_b';
}

function isFixedSolidTile(tx, ty) {
  if (tx <= 0 || tx >= APT_WIDTH - 1 || ty <= 1) return true;
  if (ty >= APT_HEIGHT - 1) {
    // South doormat at cols 6..7 is walkable so player can walk to exit!
    return !(tx === 6 || tx === 7);
  }
  for (const obj of APARTMENT_OBJECTS) {
    if (!obj.solid || !obj.solidRect) continue;
    const { x, y, w, h } = obj.solidRect;
    if (tx >= x && tx < x + w && ty >= y && ty < y + h) return true;
  }
  return false;
}

export function getFurnitureCatalogItem(itemId) {
  return APARTMENT_FURNITURE_MAP[itemId] || null;
}

export function isApartmentWalkable(tileX, tileY, placedFurniture = []) {
  const tx = Math.floor(tileX);
  const ty = Math.floor(tileY);
  if (tx < 0 || tx >= APT_WIDTH || ty < 0 || ty >= APT_HEIGHT) return false;
  if (isFixedSolidTile(tx, ty)) return false;

  for (const placed of placedFurniture || []) {
    if (placed.tileX === tx && placed.tileY === ty) {
      const cat = APARTMENT_FURNITURE_MAP[placed.itemId];
      if (cat && cat.solid) return false;
    }
  }
  return true;
}

export function isApartmentWalkablePixel(x, y, placedFurniture = []) {
  return isApartmentWalkable(x / TILE_SIZE, y / TILE_SIZE, placedFurniture);
}

/**
 * Checks whether a tile (tx, ty) is valid for placing `itemId` in Decor Mode.
 * Keeps walls, fixed furnishings, and the south doorway buffer (cols 6..7, rows 9..10) clear.
 * Allows placing a 'prop' item on top of a 'floor' item (e.g. chair/coffee table on Sun Rug)!
 */
export function isValidDecorTile(tileX, tileY, itemId, placedFurniture = []) {
  const tx = Math.floor(tileX);
  const ty = Math.floor(tileY);
  const cat = APARTMENT_FURNITURE_MAP[itemId];
  if (!cat) return false;

  // Must be inside interior floor (cols 1..12, rows 2..9)
  if (tx < 1 || tx > APT_WIDTH - 2 || ty < 2 || ty > APT_HEIGHT - 2) return false;

  // Never block fixed objects or walls
  if (isFixedSolidTile(tx, ty)) return false;

  // Keep doorway entry buffer open so player can never block themselves in
  if ((tx === 6 || tx === 7) && ty >= 9) return false;

  // Check collisions with already-placed furniture on the same layer
  for (const placed of placedFurniture || []) {
    if (placed.tileX !== tx || placed.tileY !== ty) continue;
    const other = APARTMENT_FURNITURE_MAP[placed.itemId];
    if (!other) continue;
    if (other.layer === cat.layer) return false;
  }
  return true;
}

/**
 * Returns the placed furniture item at (tx, ty), preferring top-layer props over floor rugs.
 */
export function findPlacedFurnitureAtTile(tileX, tileY, placedFurniture = []) {
  const tx = Math.floor(tileX);
  const ty = Math.floor(tileY);
  let floorMatch = null;
  for (const placed of placedFurniture || []) {
    if (placed.tileX !== tx || placed.tileY !== ty) continue;
    const cat = APARTMENT_FURNITURE_MAP[placed.itemId];
    if (cat?.layer === 'prop') return placed;
    floorMatch = placed;
  }
  return floorMatch;
}

/**
 * Smooth circle-vs-tile-AABB collision inside the apartment (respecting placed solid furniture).
 */
export function resolveApartmentCollision(x, y, radius = 5.2, placedFurniture = []) {
  let rx = Math.max(radius, Math.min(APT_PIXEL_WIDTH - radius, Number(x) || APT_SPAWN.x));
  let ry = Math.max(radius, Math.min(APT_PIXEL_HEIGHT - radius, Number(y) || APT_SPAWN.y));
  let hitX = false;
  let hitY = false;

  for (let pass = 0; pass < 2; pass++) {
    const minTx = Math.max(0, Math.floor((rx - radius) / TILE_SIZE));
    const maxTx = Math.min(APT_WIDTH - 1, Math.floor((rx + radius) / TILE_SIZE));
    const minTy = Math.max(0, Math.floor((ry - radius) / TILE_SIZE));
    const maxTy = Math.min(APT_HEIGHT - 1, Math.floor((ry + radius) / TILE_SIZE));

    for (let ty = minTy; ty <= maxTy; ty++) {
      for (let tx = minTx; tx <= maxTx; tx++) {
        if (isApartmentWalkable(tx, ty, placedFurniture)) continue;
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

  rx = Math.max(radius, Math.min(APT_PIXEL_WIDTH - radius, rx));
  ry = Math.max(radius, Math.min(APT_PIXEL_HEIGHT - radius, ry));
  return { x: rx, y: ry, hitX, hitY };
}

export function getApartmentObjectById(objectId) {
  return APARTMENT_OBJECTS.find((o) => o.id === objectId) || null;
}

export function getNearestApartmentInteractable(x, y, extraRadius = 0) {
  let best = null;
  let bestDist = Infinity;
  for (const obj of APARTMENT_OBJECTS) {
    const dist = Math.hypot(x - obj.x, y - obj.y);
    if (dist <= obj.interactRadius + extraRadius && dist < bestDist) {
      best = obj;
      bestDist = dist;
    }
  }
  return best;
}

export function findApartmentObjectAtPixel(x, y, padding = 10) {
  for (const obj of APARTMENT_OBJECTS) {
    const halfW = (obj.widthTiles * TILE_SIZE) / 2 + padding;
    const halfH = (obj.heightTiles * TILE_SIZE) / 2 + padding;
    if (Math.abs(x - obj.x) <= halfW && Math.abs(y - obj.y) <= halfH) {
      return obj;
    }
  }
  return null;
}

export function clampApartmentWalkTarget(x, y, placedFurniture = [], radius = 5.2) {
  const cx = Math.max(radius, Math.min(APT_PIXEL_WIDTH - radius, Number(x) || APT_SPAWN.x));
  const cy = Math.max(radius, Math.min(APT_PIXEL_HEIGHT - radius, Number(y) || APT_SPAWN.y));
  if (isApartmentWalkablePixel(cx, cy, placedFurniture)) return { x: cx, y: cy };

  const baseTx = Math.floor(cx / TILE_SIZE);
  const baseTy = Math.floor(cy / TILE_SIZE);
  let best = null;
  let bestDist = Infinity;
  for (let r = 1; r <= 4; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const tx = baseTx + dx;
        const ty = baseTy + dy;
        if (!isApartmentWalkable(tx, ty, placedFurniture)) continue;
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
  return { x: APT_SPAWN.x, y: APT_SPAWN.y };
}
