/**
 * Barrio del Sol — Block 2: Tu Apartamento (16-Bit Cozy Indoor Studio Renderer)
 * Crisp imageSmoothingEnabled = false rendering, customizable plaster walls,
 * time-of-day window light shafts, floor rugs under Y-sorted props + avatar,
 * warm lamp halos, and interactive tile-grid Decor Mode!
 */

import {
  TILE_SIZE,
  APT_WIDTH,
  APT_HEIGHT,
  APT_PIXEL_WIDTH,
  APT_PIXEL_HEIGHT,
  APT_WINDOW_COLS,
  APARTMENT_OBJECTS,
  getApartmentTileKey,
  getFurnitureCatalogItem,
  isValidDecorTile,
  findPlacedFurnitureAtTile,
} from './apartment-map.js';
import {
  drawApartmentTile,
  drawApartmentSprite,
  prebakeApartmentSprites,
} from './apartment-sprites.js';
import { drawAvatarSprite, drawBarrioSprite } from './barrio-sprites.js';
import { drawPixelBox } from '../render/pixel-sprites.js';
import { normalizeLang } from '../data/i18n.js';
import { bt, getApartmentObjectCopy } from '../data/barrio-i18n.js';

const FONT_CJK = '"PingFang HK", "Microsoft JhengHei", "Noto Sans TC", "Trebuchet MS", "Segoe UI", sans-serif';

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function createApartmentRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  prebakeApartmentSprites();

  let width = 1280;
  let height = 720;
  let dpr = 1;
  let scale = 3;
  let originX = 0;
  let originY = 0;

  function computeRoomTransform(decorOpen = false, player = null) {
    const bottomReserve = decorOpen ? (width < 640 ? 150 : 148) : 18;
    const topReserve = 16;
    const availW = Math.max(224, width - 24);
    const availH = Math.max(176, height - topReserve - bottomReserve);

    const maxScaleW = Math.floor(availW / APT_PIXEL_WIDTH);
    const maxScaleH = Math.floor(availH / APT_PIXEL_HEIGHT);
    // Keep a crisp cozy 2x pixel scale on narrow phones (with smooth clamped pan) so furniture is large & easy to tap!
    if (width < 640) {
      scale = availH >= APT_PIXEL_HEIGHT * 2 ? 2 : Math.max(1, Math.min(2, maxScaleH || 2));
      if (scale < 2 && height >= 460) scale = 2;
    } else {
      scale = clamp(Math.min(maxScaleW, maxScaleH), 1, 3);
    }

    const roomW = APT_PIXEL_WIDTH * scale;
    const roomH = APT_PIXEL_HEIGHT * scale;

    if (roomW <= width - 16) {
      originX = Math.floor((width - roomW) / 2);
    } else {
      const focusX = player ? player.x : APT_PIXEL_WIDTH / 2;
      const desiredX = Math.floor(width / 2 - focusX * scale);
      originX = clamp(desiredX, width - roomW - 8, 8);
    }

    if (roomH <= availH) {
      originY = Math.floor(topReserve + (availH - roomH) / 2);
    } else {
      const focusY = player ? player.y : APT_PIXEL_HEIGHT / 2;
      const desiredY = Math.floor(topReserve + availH / 2 - focusY * scale);
      originY = clamp(desiredY, topReserve + availH - roomH - 4, topReserve + 4);
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(320, Math.round(rect.width || window.innerWidth));
    height = Math.max(360, Math.round(rect.height || window.innerHeight - 80));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    computeRoomTransform(false);
  }

  function screenToWorld(sx, sy) {
    return {
      x: (sx - originX) / scale,
      y: (sy - originY) / scale,
    };
  }

  function screenToTile(sx, sy) {
    const { x, y } = screenToWorld(sx, sy);
    return {
      tx: Math.floor(x / TILE_SIZE),
      ty: Math.floor(y / TILE_SIZE),
    };
  }

  function drawWindowLightShafts(timeOfDay) {
    const tilePx = TILE_SIZE * scale;
    ctx.save();
    let shaftColor = 'rgba(255, 243, 196, 0.16)';
    if (timeOfDay === 'afternoon') shaftColor = 'rgba(255, 218, 120, 0.2)';
    else if (timeOfDay === 'evening') shaftColor = 'rgba(255, 148, 92, 0.22)';
    else if (timeOfDay === 'night') shaftColor = 'rgba(120, 175, 255, 0.12)';

    ctx.fillStyle = shaftColor;
    for (const col of APT_WINDOW_COLS) {
      const wx = originX + col * tilePx;
      const wy = originY + 2 * tilePx;
      ctx.beginPath();
      ctx.moveTo(wx + 2 * scale, wy);
      ctx.lineTo(wx + tilePx - 2 * scale, wy);
      ctx.lineTo(wx + tilePx + 14 * scale, wy + 2.8 * tilePx);
      ctx.lineTo(wx + 8 * scale, wy + 2.8 * tilePx);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDecorGrid(aptState, aptUi, tNow) {
    const tilePx = TILE_SIZE * scale;
    const placed = aptState.placedFurniture || [];
    const armedItemId = aptUi.selectedDecorItemId || null;
    const hoverTile = aptUi.hoverTile || null;
    const pulse = 0.55 + 0.3 * Math.sin(tNow * 0.008);

    // Subtle valid-tile highlights across the walkable studio floor
    for (let ty = 2; ty <= 9; ty++) {
      for (let tx = 1; tx <= 12; tx++) {
        const sx = originX + tx * tilePx;
        const sy = originY + ty * tilePx;

        if (armedItemId) {
          const valid = isValidDecorTile(tx, ty, armedItemId, placed);
          if (valid) {
            const isHover = hoverTile && hoverTile.tx === tx && hoverTile.ty === ty;
            ctx.fillStyle = isHover
              ? 'rgba(74, 222, 128, 0.42)'
              : 'rgba(74, 222, 128, 0.16)';
            ctx.fillRect(sx + 1, sy + 1, tilePx - 2, tilePx - 2);
            ctx.strokeStyle = isHover ? '#15803d' : 'rgba(22, 163, 74, 0.45)';
            ctx.lineWidth = isHover ? 2 : 1;
            ctx.strokeRect(sx + 1, sy + 1, tilePx - 2, tilePx - 2);
          }
        } else {
          // Pickup hint grid on placed items
          const occ = findPlacedFurnitureAtTile(tx, ty, placed);
          if (occ) {
            const isHover = hoverTile && hoverTile.tx === tx && hoverTile.ty === ty;
            ctx.fillStyle = isHover
              ? `rgba(244, 185, 66, ${0.42})`
              : `rgba(244, 185, 66, ${0.14 * pulse})`;
            ctx.fillRect(sx + 1, sy + 1, tilePx - 2, tilePx - 2);
            ctx.strokeStyle = isHover ? '#b45309' : 'rgba(244, 185, 66, 0.7)';
            ctx.lineWidth = isHover ? 2 : 1;
            ctx.strokeRect(sx + 1, sy + 1, tilePx - 2, tilePx - 2);
          }
        }
      }
    }

    // Translucent furniture ghost preview under cursor on valid tile
    if (armedItemId && hoverTile) {
      const { tx, ty } = hoverTile;
      if (isValidDecorTile(tx, ty, armedItemId, placed)) {
        const cat = getFurnitureCatalogItem(armedItemId);
        if (cat) {
          const cx = originX + Math.round((tx + 0.5) * tilePx);
          const cy = originY + Math.round((ty + (cat.layer === 'floor' ? 0.5 : 0.85)) * tilePx);
          drawApartmentSprite(ctx, cat.spriteKey, cx, cy, scale, {
            anchorX: 0.5,
            anchorY: cat.layer === 'floor' ? 0.5 : 0.85,
            alpha: 0.72,
          });
        }
      }
    }
  }

  function drawLampHalos(placed, timeOfDay, tNow) {
    const tilePx = TILE_SIZE * scale;
    const isDark = timeOfDay === 'evening' || timeOfDay === 'night';
    const pulse = 0.88 + 0.12 * Math.sin(tNow * 0.005);

    ctx.save();
    for (const p of placed || []) {
      const cat = getFurnitureCatalogItem(p.itemId);
      if (!cat?.emitsLight) continue;
      const lx = originX + Math.round((p.tileX + 0.5) * tilePx);
      const ly = originY + Math.round((p.tileY + 0.25) * tilePx);
      const r = (isDark ? 44 : 28) * scale;
      const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, r);
      glow.addColorStop(0, `rgba(255, 215, 110, ${(isDark ? 0.42 : 0.22) * pulse})`);
      glow.addColorStop(0.55, `rgba(255, 175, 64, ${(isDark ? 0.16 : 0.08) * pulse})`);
      glow.addColorStop(1, 'rgba(255, 175, 64, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawInteractPrompt(obj, tNow, lang) {
    if (!obj) return;
    const isTouchWidth = width < 640;
    const sx = originX + Math.round(obj.x * scale);
    const lift = obj.id === 'la_cama' ? 20 : obj.id === 'el_espejo' ? 20 : obj.id === 'la_puerta' ? 12 : 16;
    const baseY = originY + Math.round((obj.y - lift) * scale);
    const bob = Math.round(Math.sin(tNow * 0.008) * 3);

    drawBarrioSprite(ctx, 'interact_badge', sx, baseY + bob - 14, 2, { anchorX: 0.5, anchorY: 1 });

    const copy = getApartmentObjectCopy(lang, obj.id);
    const label = isTouchWidth ? copy.titleEs : `${copy.titleEs} · [E]`;
    ctx.save();
    ctx.font = `900 ${scale <= 2 ? 10 : 11}px ${FONT_CJK}`;
    const tw = Math.ceil(ctx.measureText(label).width) + 14;
    const th = scale <= 2 ? 18 : 21;
    const px = clamp(sx - Math.floor(tw / 2), 6, width - tw - 6);
    const py = Math.max(6, baseY + bob - 36 - th);

    drawPixelBox(ctx, px, py, tw, th, {
      fill: '#fff5df',
      border: '#2b1810',
      innerHighlight: '#ffffff',
      innerShadow: '#e2c593',
      dropShadow: 'rgba(43, 24, 16, 0.45)',
      pixelSize: 2,
    });
    ctx.fillStyle = '#123159';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px + Math.floor(tw / 2), py + Math.floor(th / 2) + 0.5);
    ctx.restore();
  }

  function render(lifeState, aptUi = {}, dtMs = 16) {
    if (!lifeState?.apartment) return;
    const tNow = aptUi.nowMs || performance.now();
    const lang = normalizeLang(aptUi.lang || 'en');
    const aptState = lifeState.apartment;
    const player = aptState.player;
    const timeOfDay = lifeState.timeOfDay || 'morning';
    const wallStyle = aptState.wallStyle || 'cream';
    const decorMode = Boolean(aptUi.decorMode);

    computeRoomTransform(decorMode, decorMode ? null : player);

    const tilePx = TILE_SIZE * scale;
    const roomW = APT_PIXEL_WIDTH * scale;
    const roomH = APT_PIXEL_HEIGHT * scale;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = false;

    // 1. Cozy Dark Warm Espresso Surround
    ctx.fillStyle = timeOfDay === 'night' ? '#161224' : '#241610';
    ctx.fillRect(0, 0, width, height);

    // Stepped wooden outer architectural border around apartment room
    drawPixelBox(ctx, originX - 8, originY - 8, roomW + 16, roomH + 16, {
      fill: '#472515',
      border: '#120a07',
      innerHighlight: '#784224',
      innerShadow: '#2b1810',
      dropShadow: 'rgba(0, 0, 0, 0.55)',
      pixelSize: 2,
    });

    // 2. Indoor Room Tiles (Walls, Windows, Honey-Oak Floor, Kitchen Tiles, Exit Doormat)
    for (let ty = 0; ty < APT_HEIGHT; ty++) {
      for (let tx = 0; tx < APT_WIDTH; tx++) {
        const key = getApartmentTileKey(tx, ty, wallStyle, timeOfDay);
        drawApartmentTile(ctx, key, originX + tx * tilePx, originY + ty * tilePx, scale);
      }
    }

    // 3. Soft Window Light Shafts
    drawWindowLightShafts(timeOfDay);

    // 4. Flat Floor-Layer Placed Furniture (Rugs & Floor Cushions under player feet!)
    const placed = aptState.placedFurniture || [];
    for (const p of placed) {
      const cat = getFurnitureCatalogItem(p.itemId);
      if (!cat || cat.layer !== 'floor') continue;
      const sx = originX + Math.round((p.tileX + 0.5) * tilePx);
      const sy = originY + Math.round((p.tileY + 0.5) * tilePx);
      drawApartmentSprite(ctx, cat.spriteKey, sx, sy, scale, { anchorX: 0.5, anchorY: 0.5 });
    }

    // 5. Interactive Decor Grid Overlay (when Decor Mode is active)
    if (decorMode) {
      drawDecorGrid(aptState, aptUi, tNow);
    }

    // 6. Tap-to-walk ground marker (only outside Decor Mode)
    if (!decorMode && aptUi.walkTarget) {
      const wx = originX + Math.round(aptUi.walkTarget.x * scale);
      const wy = originY + Math.round(aptUi.walkTarget.y * scale);
      const pulse = 0.65 + 0.35 * Math.sin(tNow * 0.01);
      drawBarrioSprite(ctx, 'walk_target', wx, wy, scale, { anchorX: 0.5, anchorY: 0.5, alpha: pulse });
    }

    // 7. Y-Sorted Fixed Furnishings + Placed Prop Furniture + Player Avatar
    const drawables = [];

    for (const obj of APARTMENT_OBJECTS) {
      if (obj.id === 'la_puerta') continue; // Doormat is drawn on the tile layer
      const anchorY = obj.id === 'la_cama' ? 0.52 : obj.id === 'la_cocina' ? 0.55 : 0.72;
      const sortY = obj.id === 'la_cama' ? obj.y + 8 : obj.y + 4;
      drawables.push({
        sortY,
        draw: () => {
          const sx = originX + Math.round(obj.x * scale);
          const sy = originY + Math.round(obj.y * scale);
          drawApartmentSprite(ctx, obj.spriteKey, sx, sy, scale, { anchorX: 0.5, anchorY });
        },
      });
    }

    for (const p of placed) {
      const cat = getFurnitureCatalogItem(p.itemId);
      if (!cat || cat.layer === 'floor') continue;
      const wy = (p.tileY + 0.85) * TILE_SIZE;
      drawables.push({
        sortY: wy,
        draw: () => {
          const sx = originX + Math.round((p.tileX + 0.5) * tilePx);
          const sy = originY + Math.round(wy * scale);
          drawApartmentSprite(ctx, cat.spriteKey, sx, sy, scale, { anchorX: 0.5, anchorY: 0.85 });
        },
      });
    }

    // Player Avatar inside Apartment
    drawables.push({
      sortY: player.y + 2,
      draw: () => {
        const sx = originX + Math.round(player.x * scale);
        const sy = originY + Math.round(player.y * scale);
        drawAvatarSprite(
          ctx,
          lifeState.avatar,
          player.facing || 'up',
          aptUi.walkFrame || 0,
          sx,
          sy,
          scale,
          { anchorX: 0.5, anchorY: 1 }
        );
        const pName = lifeState.avatar?.name || 'Sol';
        ctx.save();
        ctx.font = `900 ${scale <= 2 ? 8.5 : 9.5}px ${FONT_CJK}`;
        const nw = Math.ceil(ctx.measureText(pName).width) + 8;
        const ny = sy - 20 * scale - 11;
        ctx.fillStyle = 'rgba(43, 24, 16, 0.72)';
        ctx.fillRect(sx - Math.floor(nw / 2), ny, nw, 12);
        ctx.fillStyle = '#fff5df';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pName, sx, ny + 6.5);
        ctx.restore();
      },
    });

    drawables.sort((a, b) => a.sortY - b.sortY);
    for (const d of drawables) d.draw();

    // 8. Indoor Time-of-Day Tint & Warm Lamp Halos
    if (timeOfDay === 'evening') {
      ctx.fillStyle = 'rgba(218, 92, 52, 0.14)';
      ctx.fillRect(originX, originY, roomW, roomH);
    } else if (timeOfDay === 'night') {
      ctx.fillStyle = 'rgba(18, 28, 60, 0.34)';
      ctx.fillRect(originX, originY, roomW, roomH);
    }
    drawLampHalos(placed, timeOfDay, tNow);

    // 9. Bouncing Interact Prompt (only when NOT in Decor Mode)
    if (!decorMode) {
      const promptObj = aptUi.nearestObject || aptUi.hoverObject || null;
      if (promptObj) {
        drawInteractPrompt(promptObj, tNow, lang);
      }

      // Bottom-left touch/keyboard hint pill (cleanly hides "Press E" on mobile <640px!)
      if (aptUi.showQuickHint) {
        const hintKey = width < 640 ? 'inspect.tapPrompt' : 'inspect.interactPrompt';
        const hintTxt = bt(lang, hintKey);
        ctx.font = `800 10px ${FONT_CJK}`;
        const hw = Math.ceil(ctx.measureText(hintTxt).width) + 14;
        drawPixelBox(ctx, 10, height - 30, hw, 22, {
          fill: 'rgba(43, 24, 16, 0.85)',
          border: '#f4b942',
          innerHighlight: null,
          innerShadow: null,
          dropShadow: null,
          pixelSize: 1,
        });
        ctx.fillStyle = '#ffe285';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(hintTxt, 10 + Math.floor(hw / 2), height - 19);
      }
    }

    ctx.restore();
  }

  return {
    resize,
    render,
    screenToWorld,
    screenToTile,
  };
}
