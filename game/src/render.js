// render.js — sunset desert, a giant locomotive, and a train whose roofs
// are the tactics grid. Everything is drawn with canvas paths: no images,
// no fonts to load, readable at a glance when the cover shrinks.

import { COLS, ROWS } from './car-grid-and-couplings.js';
import { turnOrder } from './turn-order-is-car-order.js';
import { arrivalReport } from './cargo-and-stations.js';

export const W = 1280;
export const H = 720;

export function carRect(index) {
  if (index === 0) return { x: 26, y: 318, w: 306, h: 196, roofY: 318 };
  const i = index - 1;
  const roofY = 322 - i * 15;
  return { x: 346 + i * 224, y: roofY, w: 210, h: 168 - i * 6, roofY };
}

export function tileCenter(car, col, row) {
  const r = carRect(car);
  const tileW = r.w / COLS;
  return {
    x: r.x + tileW * (col + 0.5),
    y: r.roofY + 6 + row * 30,
    tileW,
    tileH: 30,
  };
}

export function hudButtons() {
  return [
    { id: 'end', label: 'END TURN ▸', x: 1046, y: 632, w: 210, h: 64, fill: '#1f6f6b' },
    { id: 'uncouple', label: '✂ CUT LAST CAR', x: 818, y: 632, w: 216, h: 64, fill: '#8f2f3d' },
    { id: 'reorder', label: '⇄ REORDER CARS', x: 590, y: 632, w: 216, h: 64, fill: '#6b4e9e' },
  ];
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, '#3b2a5e');
  sky.addColorStop(0.42, '#a03d63');
  sky.addColorStop(0.72, '#e86a33');
  sky.addColorStop(1, '#ffb84d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 520);
  // Sun disc, low and huge.
  const sun = ctx.createRadialGradient(1010, 372, 10, 1010, 372, 190);
  sun.addColorStop(0, 'rgba(255,236,170,0.95)');
  sun.addColorStop(0.35, 'rgba(255,190,90,0.85)');
  sun.addColorStop(1, 'rgba(255,140,60,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(780, 140, 500, 380);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(1010, 372, 74, 0, Math.PI * 2);
  ctx.fill();
  // Cloud bands.
  ctx.fillStyle = 'rgba(70,36,84,0.55)';
  const bands = [[120, 120, 420, 20], [640, 88, 520, 16], [240, 196, 360, 15], [880, 168, 330, 14]];
  for (const [x, y, w, h] of bands) {
    rr(ctx, x + Math.sin(t / 9000 + y) * 8, y, w, h, h / 2);
    ctx.fill();
  }
  // Mesas.
  ctx.fillStyle = '#5e2f4e';
  mesa(ctx, -40, 470, 360, 150);
  mesa(ctx, 900, 470, 430, 118);
  ctx.fillStyle = '#7a3a52';
  mesa(ctx, 330, 478, 300, 92);
  mesa(ctx, 1080, 482, 260, 76);
}

function mesa(ctx, x, baseY, w, h) {
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x + w * 0.16, baseY - h);
  ctx.lineTo(x + w * 0.78, baseY - h);
  ctx.lineTo(x + w, baseY);
  ctx.closePath();
  ctx.fill();
}

function drawGround(ctx, t) {
  const g = ctx.createLinearGradient(0, 470, 0, H);
  g.addColorStop(0, '#c96a35');
  g.addColorStop(0.5, '#9c4a2b');
  g.addColorStop(1, '#6e3226');
  ctx.fillStyle = g;
  ctx.fillRect(0, 470, W, H - 470);
  // Scrub and stones, scrolling with the train.
  ctx.fillStyle = 'rgba(60,26,30,0.8)';
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173 - (t / 14) % 173) + W) % W;
    const y = 500 + (i * 37) % 96;
    ctx.beginPath();
    ctx.ellipse(x, y, 16 + (i % 4) * 5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cacti silhouettes.
  ctx.fillStyle = '#3d2438';
  for (const [x, s] of [[90, 1], [1196, 0.8], [700, 0.55]]) {
    const sx = ((x - (t / 22) % 1400) + 1400) % 1400 - 60;
    cactus(ctx, sx, 548, s);
  }
  // Rails and sleepers.
  ctx.fillStyle = '#4a2a2e';
  for (let x = -((t / 6) % 46); x < W; x += 46) ctx.fillRect(x, 548, 30, 9);
  ctx.fillStyle = '#d9d3c8';
  ctx.fillRect(0, 542, W, 5);
  ctx.fillStyle = '#8d8578';
  ctx.fillRect(0, 558, W, 4);
}

function cactus(ctx, x, baseY, s) {
  ctx.fillRect(x - 7 * s, baseY - 86 * s, 14 * s, 86 * s);
  ctx.fillRect(x - 30 * s, baseY - 62 * s, 12 * s, 34 * s);
  ctx.fillRect(x - 30 * s, baseY - 62 * s, 24 * s, 11 * s);
  ctx.fillRect(x + 18 * s, baseY - 74 * s, 12 * s, 42 * s);
  ctx.fillRect(x + 6 * s, baseY - 74 * s, 24 * s, 11 * s);
}

function wheel(ctx, x, y, r, t) {
  ctx.fillStyle = '#241a26';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, r - 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    const a = t / 160 + (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(a) * (r - 6), y - Math.sin(a) * (r - 6));
    ctx.lineTo(x + Math.cos(a) * (r - 6), y + Math.sin(a) * (r - 6));
    ctx.stroke();
  }
}

function drawLocomotive(ctx, t) {
  const r = carRect(0);
  const bob = Math.sin(t / 240) * 2;
  ctx.save();
  ctx.translate(0, bob);
  // Boiler.
  const boiler = ctx.createLinearGradient(0, r.roofY, 0, r.roofY + 130);
  boiler.addColorStop(0, '#3d5a73');
  boiler.addColorStop(0.5, '#274156');
  boiler.addColorStop(1, '#16242f');
  ctx.fillStyle = boiler;
  rr(ctx, r.x + 6, r.roofY + 34, 196, 96, 44);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(r.x + 40, r.roofY + 34, 10, 96);
  ctx.fillRect(r.x + 120, r.roofY + 34, 10, 96);
  // Chimney and smoke.
  ctx.fillStyle = '#1c2b38';
  ctx.beginPath();
  ctx.moveTo(r.x + 34, r.roofY + 40);
  ctx.lineTo(r.x + 44, r.roofY - 34);
  ctx.lineTo(r.x + 78, r.roofY - 34);
  ctx.lineTo(r.x + 86, r.roofY + 40);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 7; i++) {
    const p = (t / 1400 + i / 7) % 1;
    ctx.fillStyle = `rgba(255,244,224,${0.75 * (1 - p)})`;
    ctx.beginPath();
    ctx.arc(r.x + 62 + p * 150, r.roofY - 52 - p * 88, 16 + p * 42, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cab.
  ctx.fillStyle = '#7a2e35';
  rr(ctx, r.x + 196, r.roofY - 6, 104, 142, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  rr(ctx, r.x + 216, r.roofY + 14, 62, 54, 6);
  ctx.fill();
  ctx.fillStyle = '#2a1c22';
  ctx.beginPath();
  ctx.arc(r.x + 248, r.roofY + 46, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(r.x + 230, r.roofY + 58, 36, 12);
  ctx.fillStyle = '#1c2b38';
  rr(ctx, r.x + 188, r.roofY - 20, 120, 18, 8);
  ctx.fill();
  // Cowcatcher and lamp.
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.moveTo(r.x + 2, r.roofY + 196);
  ctx.lineTo(r.x + 44, r.roofY + 118);
  ctx.lineTo(r.x + 66, r.roofY + 196);
  ctx.closePath();
  ctx.fill();
  const lamp = ctx.createRadialGradient(r.x + 16, r.roofY + 62, 2, r.x + 16, r.roofY + 62, 60);
  lamp.addColorStop(0, 'rgba(255,240,180,0.95)');
  lamp.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(r.x - 26, r.roofY + 2, 120, 120);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(r.x + 16, r.roofY + 62, 13, 0, Math.PI * 2);
  ctx.fill();
  // Name plate.
  ctx.fillStyle = '#f5e9c9';
  rr(ctx, r.x + 52, r.roofY + 140, 150, 30, 6);
  ctx.fill();
  text(ctx, 'THE UNCOUPLED', r.x + 127, r.roofY + 156, 19, '#40260f', 'center', 900);
  wheel(ctx, r.x + 66, r.roofY + 196, 30, t);
  wheel(ctx, r.x + 150, r.roofY + 188, 40, t);
  wheel(ctx, r.x + 248, r.roofY + 188, 40, t);
  ctx.restore();
}

function drawCar(ctx, car, t) {
  const r = carRect(car.id);
  const drift = car.cut ? Math.min(1, car.cutDrift) : 0;
  const dx = drift * 46;
  const dy = drift * 34 + Math.sin(t / 260 + car.id * 2) * (car.cut ? 0 : 2);
  const scale = 1 - drift * 0.14;
  ctx.save();
  ctx.translate(r.x + r.w / 2 + dx, r.roofY + dy);
  ctx.scale(scale, scale);
  ctx.translate(-r.w / 2, 0);
  const body = ctx.createLinearGradient(0, 0, 0, r.h);
  body.addColorStop(0, car.paint);
  body.addColorStop(1, '#241a26');
  ctx.fillStyle = body;
  rr(ctx, 0, 26, r.w, r.h - 26, 10);
  ctx.fill();
  // Planks and rivets.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(6, 26 + i * ((r.h - 40) / 5));
    ctx.lineTo(r.w - 6, 26 + i * ((r.h - 40) / 5));
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,240,200,0.75)';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(14 + i * ((r.w - 28) / 7), 40, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cargo door with the named cargo painted on it.
  ctx.fillStyle = 'rgba(20,12,20,0.55)';
  rr(ctx, 34, 66, r.w - 68, 74, 8);
  ctx.fill();
  ctx.strokeStyle = '#f5e9c9';
  ctx.lineWidth = 3;
  rr(ctx, 34, 66, r.w - 68, 74, 8);
  ctx.stroke();
  if (car.cargo) {
    text(ctx, 'CARGO', r.w / 2, 84, 14, '#e8c34a', 'center', 900);
    const label = car.cargo.name.replace(/^(the|a) /, '').toUpperCase();
    const words = label.split(' ');
    const lines = words.length <= 2 ? words : [words.slice(0, -1).join(' '), words[words.length - 1]];
    lines.forEach((line, i) => {
      const size = line.length > 11 ? 17 : 21;
      text(ctx, line, r.w / 2, 106 + i * 24, size, '#fff6dd', 'center', 900);
    });
  }
  text(ctx, car.label, r.w / 2, r.h - 8, 15, '#f5e9c9', 'center', 900);
  wheel(ctx, 42, r.h + 22, 24, t);
  wheel(ctx, r.w - 42, r.h + 22, 24, t);
  ctx.restore();
}

function drawRoofGrid(ctx, state) {
  for (const car of state.cars) {
    if (car.kind !== 'car') continue;
    const r = carRect(car.id);
    const drift = car.cut ? Math.min(1, car.cutDrift) : 0;
    const dx = drift * 46;
    const dy = drift * 34;
    // Roof slab.
    ctx.fillStyle = car.cut ? '#4a3a44' : '#2e2233';
    rr(ctx, r.x - 4 + dx, r.roofY - 8 + dy, r.w + 8, ROWS * 30 + 18, 8);
    ctx.fill();
    // Tiles: thick pale lines so the grid reads when shrunk.
    for (let col = 0; col < COLS; col++) {
      for (let row = 0; row < ROWS; row++) {
        const c = tileCenter(car.id, col, row);
        ctx.fillStyle = (col + row) % 2 ? 'rgba(255,214,150,0.16)' : 'rgba(255,255,255,0.07)';
        ctx.fillRect(c.x - c.tileW / 2 + 2 + dx, c.y - 14 + dy, c.tileW - 4, 28);
        ctx.strokeStyle = 'rgba(255,246,221,0.9)';
        ctx.lineWidth = 3;
        ctx.strokeRect(c.x - c.tileW / 2 + 2 + dx, c.y - 14 + dy, c.tileW - 4, 28);
      }
    }
    // Bridge walkway to the next car.
    if (car.id < state.cars.length - 1 && !state.cars[car.id + 1].cut) {
      ctx.fillStyle = '#8a6a3b';
      ctx.fillRect(r.x + r.w + dx, r.roofY + 2 + dy, 16, 12);
    }
  }
  // Locomotive roof tiles too: boarders can stand there, so it is grid.
  const r = carRect(0);
  ctx.fillStyle = '#2e2233';
  rr(ctx, r.x + 188, r.roofY - 34, 120, 20, 8);
  ctx.fill();
}

function drawHighlights(ctx, state, ui) {
  // Boarder intent tiles, painted red with a warning mark.
  for (const unit of state.units) {
    if (unit.side !== 'boarder' || unit.hp <= 0 || !unit.intent) continue;
    const intent = unit.intent;
    if (intent.type === 'advance') continue;
    const c = tileCenter(intent.car, intent.col, intent.row);
    ctx.fillStyle = 'rgba(230,50,50,0.5)';
    ctx.fillRect(c.x - c.tileW / 2 + 3, c.y - 13, c.tileW - 6, 26);
    text(ctx, '⚠', c.x, c.y - 34, 24, '#ffdf6b', 'center', 900);
  }
  if (!ui.selected) return;
  const sel = ui.selected;
  // Move tiles, cyan.
  for (const tile of ui.moveTiles) {
    const c = tileCenter(tile.car, tile.col, tile.row);
    ctx.fillStyle = 'rgba(64,224,255,0.55)';
    ctx.fillRect(c.x - c.tileW / 2 + 3, c.y - 13, c.tileW - 6, 26);
    ctx.strokeStyle = '#bffbff';
    ctx.lineWidth = 3;
    ctx.strokeRect(c.x - c.tileW / 2 + 3, c.y - 13, c.tileW - 6, 26);
  }
  // Range band along the train for long-range crew.
  if (sel.range >= 4) {
    const from = tileCenter(sel.car, sel.col, sel.row);
    const toCar = Math.min(state.cars.length - 1, sel.car + 3);
    const to = tileCenter(toCar, COLS - 1, sel.row);
    ctx.fillStyle = 'rgba(255,70,60,0.20)';
    ctx.fillRect(from.x, from.y - 58, to.x - from.x, 44);
    ctx.strokeStyle = 'rgba(255,90,80,0.95)';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(from.x, from.y - 58, to.x - from.x, 44);
    ctx.setLineDash([]);
    text(ctx, `RANGE ${sel.range} — THE WHOLE TRAIN`, (from.x + to.x) / 2, from.y - 76, 19, '#ffd9d4', 'center', 900);
  }
  // Selected ring.
  const c = tileCenter(sel.car, sel.col, sel.row);
  ctx.strokeStyle = '#ffe45e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(c.x, c.y + 8, 30, 11, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawUnit(ctx, unit, t) {
  if (unit.hp <= 0) return;
  const c = tileCenter(unit.car, unit.col, unit.row);
  const car = unit.car;
  const drift = 0;
  const x = c.x;
  const feetY = c.y + 12;
  const bob = Math.sin(t / 300 + unit.id * 1.7) * 2;
  const h = unit.side === 'crew' ? 96 : 90;
  ctx.save();
  ctx.translate(x, feetY + bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4 - bob, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  const coat = unit.side === 'crew' ? unit.coat : '#2a2233';
  // Legs.
  ctx.strokeStyle = '#241a26';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-13, 0);
  ctx.moveTo(7, -34);
  ctx.lineTo(15, 0);
  ctx.stroke();
  // Coat: a big readable trapezoid.
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-24, -6);
  ctx.lineTo(-15, -h + 26);
  ctx.lineTo(15, -h + 26);
  ctx.lineTo(24, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = unit.side === 'crew' ? '#f5e9c9' : '#c23b3b';
  ctx.fillRect(-16, -h + 52, 32, 8); // belt / sash
  // Arm + tool.
  ctx.strokeStyle = coat;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(12, -h + 36);
  ctx.lineTo(34, -h + 58);
  ctx.stroke();
  drawTool(ctx, unit, h);
  // Head.
  ctx.fillStyle = unit.side === 'crew' ? '#e8b08a' : '#c98d64';
  ctx.beginPath();
  ctx.arc(0, -h + 12, 15, 0, Math.PI * 2);
  ctx.fill();
  drawHat(ctx, unit, h);
  ctx.restore();
  // Name tag + HP.
  const label = unit.side === 'crew' ? unit.title.toUpperCase() : unit.name.toUpperCase();
  ctx.font = '900 14px "Trebuchet MS", Verdana, sans-serif';
  const w = ctx.measureText(label).width + 16;
  ctx.fillStyle = unit.side === 'crew' ? 'rgba(20,40,44,0.88)' : 'rgba(64,18,24,0.9)';
  rr(ctx, x - w / 2, feetY - h - 34, w, 22, 6);
  ctx.fill();
  text(ctx, label, x, feetY - h - 22, 14, '#fff6dd', 'center', 900);
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(x - 24, feetY - h - 10, 48, 7);
  ctx.fillStyle = unit.hp / unit.maxHp > 0.4 ? '#7ee787' : '#ff6b5e';
  ctx.fillRect(x - 24, feetY - h - 10, 48 * Math.max(0, unit.hp / unit.maxHp), 7);
  if (unit.acted && unit.side === 'crew') {
    text(ctx, '✓', x + 30, feetY - h - 22, 20, '#7ee787', 'center', 900);
  }
  void car; void drift;
}

function drawHat(ctx, unit, h) {
  const y = -h + 2;
  ctx.fillStyle = unit.side === 'crew' ? '#241a26' : '#17101d';
  switch (unit.hat) {
    case 'cap':
      ctx.fillRect(-16, y - 8, 32, 12);
      ctx.fillRect(8, y + 2, 20, 6);
      ctx.fillStyle = '#e8c34a';
      ctx.fillRect(-16, y + 1, 32, 4);
      break;
    case 'flat':
      ctx.beginPath();
      ctx.ellipse(0, y, 19, 8, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(6, y - 2, 18, 5);
      break;
    case 'hood':
      ctx.beginPath();
      ctx.arc(0, y + 8, 20, Math.PI * 0.95, Math.PI * 2.05);
      ctx.lineTo(16, y + 26);
      ctx.lineTo(-16, y + 26);
      ctx.closePath();
      ctx.fillStyle = '#2c3a6e';
      ctx.fill();
      break;
    case 'bandana':
      ctx.fillStyle = '#c23b3b';
      ctx.beginPath();
      ctx.arc(0, y + 4, 16, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(-16, y + 2, 32, 6);
      break;
    case 'goggles':
      ctx.fillRect(-16, y - 6, 32, 10);
      ctx.fillStyle = '#9be7ff';
      ctx.beginPath();
      ctx.arc(-8, y + 8, 7, 0, Math.PI * 2);
      ctx.arc(8, y + 8, 7, 0, Math.PI * 2);
      ctx.fill();
      break;
    default:
      // Boarder: wide-brim hat with a red feather.
      ctx.fillRect(-24, y + 2, 48, 7);
      ctx.fillRect(-13, y - 14, 26, 18);
      ctx.strokeStyle = '#ff5a4e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(12, y - 12);
      ctx.quadraticCurveTo(28, y - 30, 34, y - 16);
      ctx.stroke();
  }
}

function drawTool(ctx, unit, h) {
  ctx.save();
  ctx.translate(36, -h + 60);
  ctx.strokeStyle = '#3a2a20';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  if (unit.role === 'sniper') {
    ctx.beginPath();
    ctx.moveTo(-8, 6);
    ctx.lineTo(52, -8);
    ctx.stroke();
    ctx.fillStyle = '#e8c34a';
    ctx.fillRect(18, -16, 12, 7);
  } else if (unit.role === 'stoker') {
    ctx.beginPath();
    ctx.moveTo(-6, 10);
    ctx.lineTo(26, -22);
    ctx.stroke();
    ctx.fillStyle = '#ff8a3d';
    ctx.beginPath();
    ctx.arc(30, -28, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23d';
    ctx.beginPath();
    ctx.arc(30, -28, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (unit.role === 'conductor') {
    ctx.fillStyle = '#2a2a33';
    ctx.fillRect(-8, -20, 18, 26);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(-4, -15, 10, 15);
  } else if (unit.role === 'smith') {
    ctx.beginPath();
    ctx.moveTo(-4, 12);
    ctx.lineTo(24, -18);
    ctx.stroke();
    ctx.strokeStyle = '#c9ccd6';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(30, -24, 10, 0.6, 5.2);
    ctx.stroke();
  } else if (unit.role === 'brakeman') {
    ctx.strokeStyle = '#c23b3b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(14, -8, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3, -8);
    ctx.lineTo(31, -8);
    ctx.moveTo(14, -25);
    ctx.lineTo(14, 9);
    ctx.stroke();
  } else {
    // Boarder hook.
    ctx.strokeStyle = '#c9ccd6';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(12, -14, 13, 2.6, 6.4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCouplings(ctx, state, t) {
  for (let i = 1; i < state.cars.length; i++) {
    const car = state.cars[i];
    if (car.cut) continue;
    const r = carRect(i);
    const x = r.x - 8;
    const y = r.roofY + 92;
    const glow = 0.6 + Math.sin(t / 220) * 0.4;
    ctx.fillStyle = `rgba(255,200,60,${0.35 * glow})`;
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd23d';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(x - 8, y, 11, 0, Math.PI * 2);
    ctx.arc(x + 8, y, 11, 0, Math.PI * 2);
    ctx.stroke();
    // Coupling HP pips.
    for (let p = 0; p < 5; p++) {
      ctx.fillStyle = car.couplingHp > p * 2 ? '#7ee787' : 'rgba(255,255,255,0.25)';
      ctx.fillRect(x - 22 + p * 10, y + 22, 8, 6);
    }
  }
}

function drawHud(ctx, state, ui) {
  // Turn-order strip: mini cars in order, front first.
  ctx.fillStyle = 'rgba(24,14,32,0.88)';
  rr(ctx, 18, 14, 1244, 58, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  rr(ctx, 18, 14, 1244, 58, 12);
  ctx.stroke();
  text(ctx, `TURN ${state.turn}`, 40, 43, 26, '#ffe9a8', 'left', 900);
  text(ctx, 'CAR ORDER = TURN ORDER', 196, 43, 20, '#f5e9c9', 'left', 900);
  const order = turnOrder(state);
  let x = 520;
  for (const car of state.cars) {
    if (car.cut) continue;
    ctx.fillStyle = car.paint;
    rr(ctx, x, 28, 86, 30, 6);
    ctx.fill();
    ctx.strokeStyle = '#fff6dd';
    ctx.lineWidth = 2;
    rr(ctx, x, 28, 86, 30, 6);
    ctx.stroke();
    text(ctx, car.kind === 'locomotive' ? 'LOCO' : `CAR ${car.id}`, x + 43, 44, 15, '#fff6dd', 'center', 900);
    const aboard = order.filter((u) => u.car === car.id).length;
    if (aboard) {
      ctx.fillStyle = '#e8c34a';
      ctx.beginPath();
      ctx.arc(x + 86, 28, 13, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, String(aboard), x + 86, 29, 15, '#40260f', 'center', 900);
    }
    x += 100;
    if (car.id < state.cars.length - 1) text(ctx, '⛓', x - 12, 43, 16, '#e8c34a', 'center');
  }
  // Objective banner.
  const kept = state.cars.filter((car) => car.cargo && !car.cut).length;
  ctx.fillStyle = 'rgba(64,24,20,0.9)';
  rr(ctx, 318, 82, 644, 44, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffb84d';
  ctx.lineWidth = 3;
  rr(ctx, 318, 82, 644, 44, 10);
  ctx.stroke();
  text(
    ctx,
    `REACH ${state.station} — ${state.stopsLeft} STOP${state.stopsLeft === 1 ? '' : 'S'} LEFT · CARGO ${kept}/${state.cargoTotal}`,
    640, 105, 23, '#fff6dd', 'center', 900,
  );
  // One-rule panel.
  ctx.fillStyle = 'rgba(24,14,32,0.9)';
  rr(ctx, 18, 470, 316, 92, 12);
  ctx.fill();
  ctx.strokeStyle = '#e8c34a';
  ctx.lineWidth = 3;
  rr(ctx, 18, 470, 316, 92, 12);
  ctx.stroke();
  text(ctx, 'ONE RULE:', 36, 494, 20, '#e8c34a', 'left', 900);
  text(ctx, 'YOU CAN ALWAYS CUT', 36, 520, 21, '#fff6dd', 'left', 900);
  text(ctx, 'THE LAST CAR LOOSE.', 36, 546, 21, '#fff6dd', 'left', 900);
  // Bottom bar: crew cards + buttons.
  ctx.fillStyle = 'rgba(20,12,26,0.94)';
  ctx.fillRect(0, 618, W, 102);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(0, 618, W, 3);
  const crew = state.units.filter((u) => u.side === 'crew');
  crew.forEach((unit, i) => {
    const cx = 18 + i * 112;
    const selected = ui.selected === unit;
    ctx.fillStyle = unit.hp <= 0 ? '#3a2a33' : selected ? '#f5e9c9' : '#2e2233';
    rr(ctx, cx, 632, 104, 64, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffe45e' : unit.coat;
    ctx.lineWidth = selected ? 5 : 3;
    rr(ctx, cx, 632, 104, 64, 10);
    ctx.stroke();
    text(ctx, unit.title.toUpperCase(), cx + 52, 650, 14, selected ? '#40260f' : '#fff6dd', 'center', 900);
    text(ctx, unit.hp <= 0 ? 'DOWN' : `HP ${unit.hp}/${unit.maxHp}`, cx + 52, 672, 15, selected ? '#7a2e35' : '#7ee787', 'center', 900);
    text(ctx, `MV ${unit.move} · RG ${unit.range}`, cx + 52, 689, 12, selected ? '#5e4632' : '#d8cfae', 'center', 800);
  });
  for (const button of hudButtons()) {
    ctx.fillStyle = button.fill;
    rr(ctx, button.x, button.y, button.w, button.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#fff6dd';
    ctx.lineWidth = 3;
    rr(ctx, button.x, button.y, button.w, button.h, 12);
    ctx.stroke();
    text(ctx, button.label, button.x + button.w / 2, button.y + 33, 21, '#ffffff', 'center', 900);
  }
  // Selected crew ability line.
  if (ui.selected && ui.selected.side === 'crew') {
    const s = ui.selected;
    ctx.fillStyle = 'rgba(24,14,32,0.92)';
    rr(ctx, 352, 566, 576, 40, 10);
    ctx.fill();
    text(ctx, `${s.name} — ${s.abilities.join(' · ')}`, 640, 587, 18, '#ffe9a8', 'center', 900);
  }
  if (state.message) {
    ctx.fillStyle = 'rgba(24,14,32,0.92)';
    const w = Math.min(900, 60 + state.message.length * 11);
    rr(ctx, 640 - w / 2, 136, w, 40, 10);
    ctx.fill();
    text(ctx, state.message, 640, 157, 20, '#fff6dd', 'center', 900);
  }
}

function drawCallouts(ctx, state) {
  // The decision the whole game is about, labelled with an arrow.
  const rear = [...state.cars].reverse().find((car) => !car.cut && car.kind === 'car');
  if (rear && state.scene === 'cover') {
    const aboard = state.units.filter((u) => u.car === rear.id && u.side === 'boarder' && u.hp > 0).length;
    const r = carRect(rear.id);
    const labelX = Math.min(1010, r.x - 60);
    ctx.fillStyle = '#8f2f3d';
    rr(ctx, labelX, 150, 252, 64, 12);
    ctx.fill();
    ctx.strokeStyle = '#ffd23d';
    ctx.lineWidth = 4;
    rr(ctx, labelX, 150, 252, 64, 12);
    ctx.stroke();
    text(ctx, 'UNCOUPLE?', labelX + 126, 172, 26, '#ffffff', 'center', 900);
    text(ctx, `${aboard} BOARDERS ABOARD`, labelX + 126, 198, 18, '#ffe9a8', 'center', 900);
    ctx.strokeStyle = '#ffd23d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(labelX + 60, 214);
    ctx.lineTo(r.x - 8, r.roofY + 84);
    ctx.stroke();
    ctx.fillStyle = '#ffd23d';
    ctx.beginPath();
    ctx.moveTo(r.x - 8, r.roofY + 92);
    ctx.lineTo(r.x - 26, r.roofY + 70);
    ctx.lineTo(r.x + 8, r.roofY + 66);
    ctx.closePath();
    ctx.fill();
  }
  if (state.scene === 'uncouple') {
    ctx.fillStyle = 'rgba(24,14,32,0.92)';
    rr(ctx, 742, 150, 500, 76, 14);
    ctx.fill();
    ctx.strokeStyle = '#ffd23d';
    ctx.lineWidth = 4;
    rr(ctx, 742, 150, 500, 76, 14);
    ctx.stroke();
    text(ctx, 'UNCOUPLED!', 992, 178, 34, '#ffffff', 'center', 900);
    text(ctx, 'CARGO LOST · CREW SAFE · TRAIN ROLLS ON', 992, 208, 19, '#ffe9a8', 'center', 900);
  }
}

function drawJunction(ctx, state) {
  ctx.fillStyle = 'rgba(18,10,24,0.72)';
  ctx.fillRect(0, 126, W, 492);
  text(ctx, '⚠ JUNCTION AHEAD — CHOOSE THE FORK', 640, 168, 36, '#ffe9a8', 'center', 900);
  text(ctx, 'The terrain rewrites the plan. The boarders know it too.', 640, 204, 20, '#f5e9c9', 'center', 800);
  state.junctionOptions.forEach((option, i) => {
    const x = 66 + i * 404;
    ctx.fillStyle = '#2e2233';
    rr(ctx, x, 238, 372, 300, 16);
    ctx.fill();
    ctx.strokeStyle = ['#ff8a3d', '#9be7ff', '#7ee787'][i];
    ctx.lineWidth = 5;
    rr(ctx, x, 238, 372, 300, 16);
    ctx.stroke();
    text(ctx, ['🌋', '🚇', '🌉'][i], x + 186, 284, 50, '#fff', 'center');
    text(ctx, option.name, x + 186, 334, 27, '#ffffff', 'center', 900);
    wrapText(ctx, option.rule, x + 186, 374, 320, 21, '#ffe9a8');
    wrapText(ctx, option.detail, x + 186, 452, 320, 18, '#d8cfae');
    ctx.fillStyle = ['#ff8a3d', '#3d6e8f', '#2e6e4e'][i];
    rr(ctx, x + 86, 492, 200, 34, 9);
    ctx.fill();
    text(ctx, `TAKE THIS FORK [${i + 1}]`, x + 186, 510, 17, '#ffffff', 'center', 900);
  });
}

function wrapText(ctx, str, cx, y, maxWidth, size, color) {
  ctx.font = `800 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, cx, y + i * (size + 6), size, color, 'center', 800));
}

function drawArrival(ctx, state) {
  const report = arrivalReport(state);
  ctx.fillStyle = 'rgba(18,10,24,0.62)';
  ctx.fillRect(0, 126, W, 492);
  // Station sign.
  ctx.fillStyle = '#f5e9c9';
  rr(ctx, 290, 168, 700, 92, 14);
  ctx.fill();
  ctx.strokeStyle = '#7a2e35';
  ctx.lineWidth = 6;
  rr(ctx, 290, 168, 700, 92, 14);
  ctx.stroke();
  text(ctx, state.station, 640, 204, 44, '#40260f', 'center', 900);
  text(ctx, 'END OF THE LINE · THE MAP ENDS HERE', 640, 240, 19, '#7a2e35', 'center', 900);
  ctx.fillStyle = 'rgba(24,14,32,0.95)';
  rr(ctx, 330, 292, 620, 210, 16);
  ctx.fill();
  ctx.strokeStyle = '#e8c34a';
  ctx.lineWidth = 4;
  rr(ctx, 330, 292, 620, 210, 16);
  ctx.stroke();
  text(ctx, report.headline, 640, 336, 27, '#ffffff', 'center', 900);
  text(ctx, `Cargo kept ${report.cargoKept}/${report.cargoTotal} · Cars cut loose ${report.carsCut}`, 640, 384, 23, '#ffe9a8', 'center', 900);
  text(ctx, `Crew standing ${report.crewStanding}/5 · Turns ${state.turn}`, 640, 420, 23, '#f5e9c9', 'center', 900);
  text(ctx, 'Every car you kept was a choice. Every car you cut was too.', 640, 462, 19, '#d8cfae', 'center', 800);
}

function drawTitle(ctx, state) {
  if (state.scene !== 'cover') return;
  ctx.save();
  ctx.shadowColor = 'rgba(30,10,40,0.9)';
  ctx.shadowBlur = 10;
  text(ctx, 'THE UNCOUPLED', 36, 152, 40, '#ffe9a8', 'left', 900);
  text(ctx, 'EVERY CAR IS A SQUAD ·', 38, 186, 19, '#fff6dd', 'left', 900);
  text(ctx, 'UNCOUPLING IS THE WEAPON', 38, 210, 19, '#fff6dd', 'left', 900);
  ctx.restore();
}

export function drawGame(ctx, state, ui, t) {
  drawSky(ctx, t);
  drawGround(ctx, t);
  drawLocomotive(ctx, t);
  for (const car of state.cars) {
    if (car.kind === 'car') drawCar(ctx, car, t);
  }
  drawRoofGrid(ctx, state);
  drawCouplings(ctx, state, t);
  const units = state.units.filter((u) => u.hp > 0)
    .sort((a, b) => (a.row - b.row) || (a.car - b.car));
  for (const unit of units) drawUnit(ctx, unit, t);
  drawHighlights(ctx, state, ui);
  // Floating effect text.
  for (const fx of ui.effects) {
    const c = tileCenter(fx.car, fx.col, fx.row);
    text(ctx, fx.text, c.x, c.y - 120 - fx.age * 40, 26, '#ffe45e', 'center', 900);
  }
  drawCallouts(ctx, state);
  drawTitle(ctx, state);
  drawHud(ctx, state, ui);
  if (state.phase === 'junction') drawJunction(ctx, state);
  if (state.phase === 'arrived') drawArrival(ctx, state);
  if (state.phase === 'lost') {
    ctx.fillStyle = 'rgba(18,10,24,0.7)';
    ctx.fillRect(0, 126, W, 492);
    text(ctx, 'THE TRAIN ROLLS ON WITHOUT YOU', 640, 330, 42, '#ff8a7a', 'center', 900);
    text(ctx, state.log[state.log.length - 1] ?? '', 640, 384, 22, '#f5e9c9', 'center', 800);
  }
}
