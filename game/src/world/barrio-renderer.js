/**
 * Barrio del Sol — 16-Bit Top-Down Walkable Plaza Canvas Renderer
 * Crisp pixel art (imageSmoothingEnabled = false), Y-sorted depth rendering,
 * smooth integer-snapped camera, time-of-day atmosphere, and tap-to-walk hit mapping.
 */

import {
  TILE_SIZE,
  MAP_WIDTH,
  MAP_HEIGHT,
  MAP_PIXEL_WIDTH,
  MAP_PIXEL_HEIGHT,
  BARRIO_TILES,
  BARRIO_OBJECTS,
  BARRIO_PROPS,
  BARRIO_BUILDINGS,
} from './barrio-map.js';
import {
  drawAvatarSprite,
  drawBarrioSprite,
  drawBarrioTile,
  prebakeBarrioSprites,
} from './barrio-sprites.js';
import { drawPixelBox } from '../render/pixel-sprites.js';
import { normalizeLang } from '../data/i18n.js';
import { bt, getBarrioObjectCopy } from '../data/barrio-i18n.js';

const FONT_CJK = '"PingFang HK", "Microsoft JhengHei", "Noto Sans TC", "Trebuchet MS", "Segoe UI", sans-serif';

function snap(v) {
  return Math.round(v);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function createBarrioRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  prebakeBarrioSprites();

  let width = 1280;
  let height = 720;
  let dpr = 1;
  let scale = 3;
  let camX = 0;
  let camY = 0;
  let cameraInitialized = false;

  // Deterministic twinkling pixel stars for Night mode
  const stars = Array.from({ length: 28 }, (_, i) => ({
    u: ((i * 73 + 19) % 97) / 97,
    v: ((i * 41 + 11) % 37) / 100,
    phase: i * 0.9,
  }));

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(320, Math.round(rect.width || window.innerWidth));
    height = Math.max(360, Math.round(rect.height || window.innerHeight - 80));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    scale = width < 540 ? 2 : 3;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }

  function getCameraBounds() {
    const worldW = MAP_PIXEL_WIDTH * scale;
    const worldH = MAP_PIXEL_HEIGHT * scale;
    const minX = worldW <= width ? Math.floor((worldW - width) / 2) : 0;
    const maxX = worldW <= width ? minX : worldW - width;
    const minY = worldH <= height ? Math.floor((worldH - height) / 2) : 0;
    const maxY = worldH <= height ? minY : worldH - height;
    return { minX, maxX, minY, maxY };
  }

  function updateCamera(player, dtMs) {
    const targetX = player.x * scale - width / 2;
    const targetY = player.y * scale - height / 2;
    const { minX, maxX, minY, maxY } = getCameraBounds();
    const clampedX = clamp(targetX, minX, maxX);
    const clampedY = clamp(targetY, minY, maxY);

    if (!cameraInitialized) {
      camX = clampedX;
      camY = clampedY;
      cameraInitialized = true;
    } else {
      const alpha = 1 - Math.exp(-dtMs * 0.012);
      camX += (clampedX - camX) * alpha;
      camY += (clampedY - camY) * alpha;
    }
  }

  function screenToWorld(sx, sy) {
    return {
      x: (sx + Math.round(camX)) / scale,
      y: (sy + Math.round(camY)) / scale,
    };
  }

  function worldToScreen(wx, wy) {
    return {
      x: Math.round(wx * scale - Math.round(camX)),
      y: Math.round(wy * scale - Math.round(camY)),
    };
  }

  function drawTiles(viewCamX, viewCamY) {
    const tilePx = TILE_SIZE * scale;
    const startCol = Math.max(0, Math.floor(viewCamX / tilePx) - 1);
    const endCol = Math.min(MAP_WIDTH - 1, Math.ceil((viewCamX + width) / tilePx) + 1);
    const startRow = Math.max(0, Math.floor(viewCamY / tilePx) - 1);
    const endRow = Math.min(MAP_HEIGHT - 1, Math.ceil((viewCamY + height) / tilePx) + 1);

    // Warm sunlit limestone fill outside map bounds if viewport > map
    ctx.fillStyle = '#5a7d3a';
    ctx.fillRect(0, 0, width, height);

    for (let ty = startRow; ty <= endRow; ty++) {
      const row = BARRIO_TILES[ty];
      const sy = ty * tilePx - viewCamY;
      for (let tx = startCol; tx <= endCol; tx++) {
        const tileKey = row[tx];
        const sx = tx * tilePx - viewCamX;
        drawBarrioTile(ctx, tileKey, sx, sy, scale);
      }
    }
  }

  function drawBuildingSigns(viewCamX, viewCamY, lang) {
    const tilePx = TILE_SIZE * scale;
    ctx.save();
    ctx.font = `900 ${scale === 2 ? 9.5 : 11}px ${FONT_CJK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const b of BARRIO_BUILDINGS) {
      const cx = Math.round((b.tileX + b.w / 2) * tilePx - viewCamX);
      const cy = Math.round((b.tileY + 0.5) * tilePx - viewCamY);
      const label = b.labelEs;
      const tw = Math.ceil(ctx.measureText(label).width) + 16;
      const th = scale === 2 ? 18 : 22;

      const isStall = b.id === 'mercado';
      drawPixelBox(ctx, cx - Math.floor(tw / 2), cy - Math.floor(th / 2), tw, th, {
        fill: isStall ? '#c84b31' : '#1d4e89',
        border: '#2b1810',
        innerHighlight: isStall ? '#e6724c' : '#3b7dd8',
        innerShadow: isStall ? '#8c2b1d' : '#122f59',
        dropShadow: 'rgba(43, 24, 16, 0.35)',
        pixelSize: 2,
      });

      ctx.fillStyle = '#fff5df';
      ctx.fillText(label, cx, cy + 0.5);

      // Subtle localized helper subtitle on desktop if EN/粵語
      if (lang !== 'es' && scale >= 3) {
        const objId = b.id === 'mercado' ? 'mercado_stall' : b.id === 'apartment' ? 'apartment_door' : 'tienda_door';
        const copy = getBarrioObjectCopy(lang, objId);
        if (copy?.title && copy.title !== label) {
          ctx.font = `800 9.5px ${FONT_CJK}`;
          const sw = Math.ceil(ctx.measureText(copy.title).width) + 10;
          ctx.fillStyle = 'rgba(43, 24, 16, 0.78)';
          ctx.fillRect(cx - Math.floor(sw / 2), cy + Math.floor(th / 2) + 2, sw, 14);
          ctx.fillStyle = '#ffe285';
          ctx.fillText(copy.title, cx, cy + Math.floor(th / 2) + 9);
          ctx.font = `900 11px ${FONT_CJK}`;
        }
      }
    }
    ctx.restore();
  }

  function drawAtmosphere(timeOfDay, viewCamX, viewCamY, tNow) {
    const isNight = timeOfDay === 'night';
    const isEvening = timeOfDay === 'evening';

    if (timeOfDay === 'afternoon') {
      ctx.fillStyle = 'rgba(255, 198, 72, 0.08)';
      ctx.fillRect(0, 0, width, height);
    } else if (isEvening) {
      ctx.fillStyle = 'rgba(218, 92, 52, 0.2)';
      ctx.fillRect(0, 0, width, height);
    } else if (isNight) {
      ctx.fillStyle = 'rgba(18, 32, 68, 0.42)';
      ctx.fillRect(0, 0, width, height);
    }

    // Warm pixel lamppost glow halos during evening & night!
    if (isEvening || isNight) {
      ctx.save();
      const pulse = 0.85 + 0.15 * Math.sin(tNow * 0.005);
      for (const prop of BARRIO_PROPS) {
        if (!prop.isLamp) continue;
        const lx = Math.round(prop.x * scale - viewCamX);
        const ly = Math.round((prop.y - 16) * scale - viewCamY);
        const r = (isNight ? 38 : 26) * scale;
        const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, r);
        glow.addColorStop(0, `rgba(255, 215, 110, ${(isNight ? 0.36 : 0.22) * pulse})`);
        glow.addColorStop(0.55, `rgba(255, 175, 64, ${(isNight ? 0.14 : 0.08) * pulse})`);
        glow.addColorStop(1, 'rgba(255, 175, 64, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(lx, ly, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cozy warm glow over Mercado del Sol stall counter
      const stallObj = BARRIO_OBJECTS.find((o) => o.id === 'mercado_stall');
      if (stallObj) {
        const sx = Math.round(stallObj.x * scale - viewCamX);
        const sy = Math.round((stallObj.y + 4) * scale - viewCamY);
        const r = 46 * scale;
        const glow = ctx.createRadialGradient(sx, sy, 6, sx, sy, r);
        glow.addColorStop(0, `rgba(255, 200, 95, ${0.28 * pulse})`);
        glow.addColorStop(1, 'rgba(255, 200, 95, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle twinkling pixel stars near top sky border at night
      if (isNight) {
        for (const s of stars) {
          const on = Math.sin(tNow * 0.004 + s.phase) > 0.25;
          if (!on) continue;
          ctx.fillStyle = '#fff5df';
          ctx.fillRect(Math.round(s.u * width), Math.round(s.v * height * 0.4), 2, 2);
        }
      }
      ctx.restore();
    }
  }

  function drawInteractPrompt(obj, viewCamX, viewCamY, tNow, lang) {
    if (!obj) return;
    const isTouchWidth = width < 640;
    const sx = Math.round(obj.x * scale - viewCamX);
    // Offset cleanly above building signboards & fountain rim so badges never crowd signs
    const verticalLift = obj.id === 'mercado_stall' ? 36 : obj.id === 'plaza_fountain' ? 28 : 18;
    const baseY = Math.round((obj.y - verticalLift) * scale - viewCamY);
    const bob = Math.round(Math.sin(tNow * 0.008) * 3);

    // Bouncing golden pixel `!` badge
    drawBarrioSprite(ctx, 'interact_badge', sx, baseY + bob - 16, 2, { anchorX: 0.5, anchorY: 1 });

    // Crisp Spanish prompt pill right above the badge (omit desktop [E] key on touch widths)
    const copy = getBarrioObjectCopy(lang, obj.id);
    const label = isTouchWidth ? copy.titleEs : `${copy.titleEs} · [E]`;
    ctx.save();
    ctx.font = `900 ${scale === 2 ? 10 : 11}px ${FONT_CJK}`;
    const tw = Math.ceil(ctx.measureText(label).width) + 14;
    const th = scale === 2 ? 18 : 21;
    const px = clamp(sx - Math.floor(tw / 2), 6, width - tw - 6);
    const py = Math.max(6, baseY + bob - 38 - th);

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

  function render(lifeState, barrioUi = {}, dtMs = 16) {
    if (!lifeState) return;
    const tNow = barrioUi.nowMs || performance.now();
    const lang = normalizeLang(barrioUi.lang || 'en');
    const player = lifeState.player;
    const timeOfDay = lifeState.timeOfDay || 'morning';
    const isNightish = timeOfDay === 'evening' || timeOfDay === 'night';

    updateCamera(player, dtMs);
    const viewCamX = Math.round(camX);
    const viewCamY = Math.round(camY);

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, width, height);

    // 1. Tiled Plaza Ground & Building Facades
    drawTiles(viewCamX, viewCamY);

    // 2. Tap-to-walk destination ground marker
    if (barrioUi.walkTarget) {
      const wt = barrioUi.walkTarget;
      const wx = Math.round(wt.x * scale - viewCamX);
      const wy = Math.round(wt.y * scale - viewCamY);
      const pulse = 0.65 + 0.35 * Math.sin(tNow * 0.01);
      drawBarrioSprite(ctx, 'walk_target', wx, wy, scale, { anchorX: 0.5, anchorY: 0.5, alpha: pulse });
    }

    // 3. Y-Sorted Depth Entities (Objects + Props + Player Avatar)
    const fountainFrame = Math.floor(tNow / 380) % 2;
    const drawables = [];

    for (const obj of BARRIO_OBJECTS) {
      // Doors are rendered directly by tilemap; all standalone props render in Y-sort
      if (obj.id === 'apartment_door' || obj.id === 'tienda_door') continue;
      const key = obj.id === 'plaza_fountain'
        ? (fountainFrame === 0 ? 'fountain_0' : 'fountain_1')
        : obj.spriteKey;
      const sortY = obj.id === 'mercado_stall' ? obj.y + 14 : obj.y + 6;
      const anchorY = obj.id === 'mercado_stall' ? 0.5 : obj.id === 'plaza_fountain' ? 0.55 : 0.85;
      drawables.push({
        sortY,
        draw: () => {
          const sx = Math.round(obj.x * scale - viewCamX);
          const sy = Math.round(obj.y * scale - viewCamY);
          drawBarrioSprite(ctx, key, sx, sy, scale, { anchorX: 0.5, anchorY });
        },
      });
    }

    for (const prop of BARRIO_PROPS) {
      const key = prop.isLamp
        ? (isNightish ? 'lamp_post_night' : 'lamp_post_day')
        : prop.spriteKey;
      drawables.push({
        sortY: prop.y + 4,
        draw: () => {
          const sx = Math.round(prop.x * scale - viewCamX);
          const sy = Math.round(prop.y * scale - viewCamY);
          drawBarrioSprite(ctx, key, sx, sy, scale, { anchorX: 0.5, anchorY: 0.88 });
        },
      });
    }

    // Player Avatar (feet-anchored at player.x, player.y)
    drawables.push({
      sortY: player.y + 3,
      draw: () => {
        const sx = Math.round(player.x * scale - viewCamX);
        const sy = Math.round(player.y * scale - viewCamY);
        drawAvatarSprite(
          ctx,
          lifeState.avatar,
          player.facing || 'down',
          barrioUi.walkFrame || 0,
          sx,
          sy,
          scale,
          { anchorX: 0.5, anchorY: 1 }
        );

        // Subtle floating player name pill above avatar head
        const pName = lifeState.avatar?.name || 'Sol';
        ctx.save();
        ctx.font = `900 ${scale === 2 ? 8.5 : 9.5}px ${FONT_CJK}`;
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
    for (const item of drawables) item.draw();

    // 4. Readable Neighborhood Building Signboards
    drawBuildingSigns(viewCamX, viewCamY, lang);

    // 5. Time-of-Day Lighting & Warm Lamppost Halos
    drawAtmosphere(timeOfDay, viewCamX, viewCamY, tNow);

    // 6. Bouncing Interact Prompt above nearest/hovered object
    const promptObj = barrioUi.nearestObject || barrioUi.hoverObject || null;
    if (promptObj) {
      drawInteractPrompt(promptObj, viewCamX, viewCamY, tNow, lang);
    }

    // 7. Subtle interactive plaza hint badge in bottom-left when idle (clean touch wording on <640px)
    if (barrioUi.showQuickHint) {
      const hintTxt = bt(lang, width < 640 ? 'inspect.tapPrompt' : 'inspect.interactPrompt');
      ctx.font = `800 10px ${FONT_CJK}`;
      const hw = Math.ceil(ctx.measureText(hintTxt).width) + 14;
      drawPixelBox(ctx, 10, height - 30, hw, 22, {
        fill: 'rgba(43, 24, 16, 0.82)',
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

    ctx.restore();
  }

  return {
    resize,
    render,
    screenToWorld,
    worldToScreen,
    resetCamera() {
      cameraInitialized = false;
    },
  };
}
