// main.js — boot, input and the turn loop for THE UNCOUPLED.
// Click a crew member, click a cyan tile to move, click a boarder in range
// to strike. The buttons cut the last car, reorder cars, or end the turn.
// Scene URLs (?scene=cover|uncouple|junction|arrive) stage the screenshots;
// every scene is the real game state, fully playable from there.

import { CREW } from './crew-and-abilities.js';
import {
  makeTrain, reachableTiles, inRange, uncoupleRearCar, reorderCars, unitAt,
} from './car-grid-and-couplings.js';
import { beginRound, endCrewPhase, trainAdvances, checkDefeat } from './turn-order-is-car-order.js';
import { makeBoarder, refreshIntents, runBoarderPhase, spawnBoarders } from './boarder-intent-ai.js';
import { junctionChoices } from './junctions-and-routes.js';
import { drawGame, tileCenter, carRect, hudButtons, W, H } from './render.js';
import { unlockAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

function makeCrewUnit(def, car, col, row, id) {
  return {
    id, side: 'crew', role: def.role, name: def.name, title: def.title,
    coat: def.coat, hat: def.hat, abilities: def.abilities,
    car, col, row, hp: def.hp, maxHp: def.hp,
    move: def.move, range: def.range, dmg: def.dmg,
    acted: false, moved: false, intent: null,
  };
}

export function newGame(scene = 'cover') {
  const state = {
    scene,
    cars: makeTrain(5),
    units: [],
    turn: 4,
    leg: 2,
    stopsLeft: 2,
    station: 'SALT STATION',
    junction: null,
    junctionOptions: junctionChoices(7),
    phase: 'crew',
    cargoTotal: 4,
    carsCut: 0,
    message: '',
    log: ['Turn 4. Boarders on the rear cars. Hold the locomotive.'],
  };
  const spots = [
    ['conductor', 1, 1, 0],
    ['brakeman', 2, 2, 0],
    ['sniper', 1, 3, 1],
    ['stoker', 3, 1, 0],
    ['smith', 2, 0, 1],
  ];
  spots.forEach(([role, car, col, row], i) => {
    state.units.push(makeCrewUnit(CREW.find((c) => c.role === role), car, col, row, i + 1));
  });
  // Boarders already aboard the rear cars, intent telegraphed.
  state.units.push(makeBoarder('ropehand', 4, 3, 0));
  state.units.push(makeBoarder('hookman', 4, 2, 1));
  state.units.push(makeBoarder('sawyer', 4, 0, 0));
  state.units.push(makeBoarder('balloonist', 3, 3, 1));
  state.units.push(makeBoarder('twinhook', 3, 2, 0));
  refreshIntents(state);
  return state;
}

function stageScene(state, scene) {
  if (scene === 'uncouple') {
    const result = uncoupleRearCar(state);
    if (result) result.car.cutDrift = 1;
    state.message = '';
    state.log.push('Cut loose: cargo lost, crew safe, train rolls on.');
  } else if (scene === 'junction') {
    state.phase = 'junction';
    state.message = '';
  } else if (scene === 'arrive') {
    state.stopsLeft = 0;
    state.phase = 'arrived';
    state.carsCut = 1;
    state.cars[4].cut = true;
    state.cars[4].cutDrift = 1;
    for (const unit of state.units) {
      if (unit.side === 'boarder') unit.hp = 0;
    }
    state.message = '';
  }
  return state;
}

const params = new URLSearchParams(location.search);
const scene = params.get('scene') ?? 'cover';
const state = stageScene(newGame(scene), scene);
const ui = { selected: null, moveTiles: [], effects: [] };

function select(unit) {
  ui.selected = unit;
  ui.moveTiles = unit && !unit.moved && !unit.acted ? reachableTiles(state, unit) : [];
  if (unit) sfx.select();
}

function addEffect(kind, car, col, row, text) {
  ui.effects.push({ kind, car, col, row, text, age: 0 });
}

function strike(attacker, target) {
  target.hp = Math.max(0, target.hp - attacker.dmg);
  addEffect('hit', target.car, target.col, target.row, `-${attacker.dmg}`);
  if (attacker.role === 'sniper') sfx.shot();
  else if (attacker.role === 'stoker') sfx.ember();
  else sfx.strike();
  state.log.push(`${attacker.name} hits ${target.name} for ${attacker.dmg}.`);
  if (target.hp <= 0) state.log.push(`${target.name} is down.`);
  attacker.acted = true;
  ui.moveTiles = [];
  checkDefeat(state);
}

function doUncouple() {
  const result = uncoupleRearCar(state);
  if (!result) {
    state.message = 'Nothing left to cut but the locomotive.';
    return;
  }
  sfx.uncouple();
  const boarders = result.aboard.filter((u) => u.side === 'boarder').length;
  const crew = result.aboard.filter((u) => u.side === 'crew').length;
  state.message = `${result.car.label} cut loose — ${boarders} boarders gone${crew ? `, ${crew} crew lost with it` : ''}.`;
  state.log.push(state.message);
  ui.selected = null;
  ui.moveTiles = [];
  refreshIntents(state);
  checkDefeat(state);
}

function doReorder() {
  const conductor = state.units.find((u) => u.role === 'conductor' && u.hp > 0);
  if (!conductor || conductor.acted) {
    state.message = 'The conductor has already acted this turn.';
    return;
  }
  const index = Math.max(1, Math.min(conductor.car, state.cars.length - 2));
  if (reorderCars(state, index)) {
    conductor.acted = true;
    sfx.coupling();
    state.message = `Cars ${index} and ${index + 1} swapped — turn order rewritten.`;
    state.log.push(state.message);
    select(null);
    refreshIntents(state);
  } else {
    state.message = 'Those cars cannot be reordered now.';
  }
}

function doEndTurn() {
  if (state.phase !== 'crew') return;
  select(null);
  endCrewPhase(state);
  sfx.whistle();
  const effects = [];
  runBoarderPhase(state, effects);
  for (const fx of effects) addEffect(fx.kind, fx.car, fx.col, fx.row, fx.text);
  if (checkDefeat(state)) return;
  trainAdvances(state);
  if (state.phase === 'arrived') {
    sfx.arrive();
    return;
  }
  state.phase = 'junction';
  state.junctionOptions = junctionChoices(state.turn * 3 + state.leg);
  sfx.junction();
}

function chooseJunction(option) {
  state.junction = option.id;
  state.message = `${option.name}: ${option.rule}`;
  state.log.push(state.message);
  spawnBoarders(state, 2);
  beginRound(state);
  refreshIntents(state);
}

function tileFromPoint(x, y) {
  for (let car = 0; car < state.cars.length; car++) {
    if (state.cars[car].cut) continue;
    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 2; row++) {
        const c = tileCenter(car, col, row);
        if (Math.abs(x - c.x) < c.tileW / 2 && y > c.y - 104 && y < c.y + 22) {
          return { car, col, row };
        }
      }
    }
  }
  return null;
}

canvas.addEventListener('pointerdown', (event) => {
  unlockAudio();
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (W / rect.width);
  const y = (event.clientY - rect.top) * (H / rect.height);
  if (state.phase === 'junction') {
    const index = Math.floor((x - 66) / 404);
    if (index >= 0 && index < 3 && y > 238 && y < 538) chooseJunction(state.junctionOptions[index]);
    return;
  }
  if (state.phase !== 'crew') return;
  for (const button of hudButtons()) {
    if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) {
      if (button.id === 'end') doEndTurn();
      if (button.id === 'uncouple') doUncouple();
      if (button.id === 'reorder') doReorder();
      return;
    }
  }
  const tile = tileFromPoint(x, y);
  if (!tile) return;
  const occupant = unitAt(state, tile.car, tile.col, tile.row);
  if (occupant && occupant.side === 'crew' && !occupant.acted) {
    select(occupant);
    return;
  }
  if (!ui.selected) return;
  if (occupant && occupant.side === 'boarder' && inRange(state, ui.selected, occupant)) {
    strike(ui.selected, occupant);
    return;
  }
  const move = ui.moveTiles.find((t) => t.car === tile.car && t.col === tile.col && t.row === tile.row);
  if (move) {
    ui.selected.car = move.car;
    ui.selected.col = move.col;
    ui.selected.row = move.row;
    ui.selected.moved = true;
    ui.moveTiles = [];
    sfx.move();
    refreshIntents(state);
  }
});

window.addEventListener('keydown', (event) => {
  unlockAudio();
  if (state.phase === 'junction' && ['1', '2', '3'].includes(event.key)) {
    chooseJunction(state.junctionOptions[Number(event.key) - 1]);
    return;
  }
  if (state.phase !== 'crew') return;
  if (event.key === 'Enter' || event.key === ' ') doEndTurn();
  if (event.key.toLowerCase() === 'x') doUncouple();
  if (event.key.toLowerCase() === 'r') doReorder();
  if (event.key === 'Tab') {
    event.preventDefault();
    const crew = state.units.filter((u) => u.side === 'crew' && u.hp > 0 && !u.acted);
    const next = crew[(crew.indexOf(ui.selected) + 1) % Math.max(1, crew.length)];
    if (next) select(next);
  }
});

// Start with the brakeman selected: cyan move tiles on the cover prove the
// grid is a tactics grid before anyone reads a word.
const brakeman = state.units.find((u) => u.role === 'brakeman');
if (scene === 'cover' && brakeman) select(brakeman);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  for (const fx of ui.effects) fx.age += dt;
  ui.effects = ui.effects.filter((fx) => fx.age < 1.1);
  for (const car of state.cars) {
    if (car.cut && car.cutDrift < 1) car.cutDrift = Math.min(1, car.cutDrift + dt * 0.7);
  }
  drawGame(ctx, state, ui, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

export { state, ui };
