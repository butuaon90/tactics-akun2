// boarder-intent-ai.js — sky boarders with telegraphed intent.
// Every boarder shows what it will do next turn: an icon over its head and
// the tile it means to strike, painted red. No surprises, only decisions.

import { neighbours, tileDistance, unitAt } from './car-grid-and-couplings.js';

export function telegraphBoarderIntent(state, boarder) {
  if (boarder.kind === 'sawyer') {
    const car = state.cars[boarder.car];
    return { type: 'saw', car: boarder.car, col: 0, row: 0, label: `SAW COUPLING ${car.couplingHp}HP` };
  }
  const crew = state.units.filter((u) => u.side === 'crew' && u.hp > 0);
  const nearest = crew.slice().sort(
    (a, b) => tileDistance(boarder, a) - tileDistance(boarder, b),
  )[0];
  if (nearest && tileDistance(boarder, nearest) <= boarder.range) {
    return { type: 'strike', car: nearest.car, col: nearest.col, row: nearest.row, target: nearest, label: `STRIKE ${nearest.name.split(' ')[0]} -${boarder.dmg}` };
  }
  return { type: 'advance', car: Math.max(0, boarder.car - 1), col: 3, row: boarder.row, label: 'ADVANCE TO LOCOMOTIVE' };
}

export function refreshIntents(state) {
  for (const unit of state.units) {
    if (unit.side === 'boarder' && unit.hp > 0) {
      unit.intent = telegraphBoarderIntent(state, unit);
    }
  }
}

function stepTowardLoco(state, boarder) {
  for (let step = 0; step < boarder.move; step++) {
    const options = neighbours(state, boarder.car, boarder.col, boarder.row)
      .filter((tile) => !unitAt(state, tile.car, tile.col, tile.row));
    if (!options.length) return;
    options.sort((a, b) => (a.car * 4 + a.col) - (b.car * 4 + b.col));
    const best = options[0];
    if (best.car * 4 + best.col >= boarder.car * 4 + boarder.col) return;
    boarder.car = best.car;
    boarder.col = best.col;
    boarder.row = best.row;
  }
}

export function runBoarderPhase(state, effects) {
  const boarders = state.units
    .filter((u) => u.side === 'boarder' && u.hp > 0)
    .sort((a, b) => a.car - b.car);
  for (const boarder of boarders) {
    const intent = boarder.intent ?? telegraphBoarderIntent(state, boarder);
    if (intent.type === 'saw') {
      const car = state.cars[boarder.car];
      car.couplingHp = Math.max(0, car.couplingHp - 3);
      effects.push({ kind: 'sparks', car: boarder.car, col: 0, row: 0, text: 'COUPLING -3' });
      state.log.push(`A sawyer chews the coupling of ${car.label} (${car.couplingHp} HP left).`);
      if (car.couplingHp === 0 && car.kind === 'car' && !car.cut) {
        car.cut = true;
        car.cutDrift = 1;
        state.carsCut += 1;
        for (const unit of state.units) {
          if (unit.car >= car.id && unit.hp > 0) { unit.hp = 0; unit.lostWithCar = true; }
        }
        state.log.push(`${car.label} breaks away on its own. Nobody chose that.`);
      }
    } else if (intent.type === 'strike' && intent.target.hp > 0
      && tileDistance(boarder, intent.target) <= boarder.range) {
      intent.target.hp = Math.max(0, intent.target.hp - boarder.dmg);
      effects.push({ kind: 'hit', car: intent.target.car, col: intent.target.col, row: intent.target.row, text: `-${boarder.dmg}` });
      state.log.push(`${boarder.name} hits ${intent.target.name} for ${boarder.dmg}.`);
    } else {
      stepTowardLoco(state, boarder);
    }
    boarder.acted = true;
  }
  refreshIntents(state);
}

export function spawnBoarders(state, wave) {
  // Boarders drop onto the rear cars from balloons and ropes.
  const rearCars = state.cars.filter((car) => !car.cut && car.kind === 'car');
  const kinds = ['ropehand', 'hookman', 'sawyer', 'lanternthief', 'balloonist', 'twinhook'];
  let spawned = 0;
  for (let i = 0; i < wave; i++) {
    const car = rearCars[rearCars.length - 1 - (i % Math.max(1, rearCars.length))];
    if (!car) break;
    const col = 3 - (i % 2);
    const row = i % 2;
    if (unitAt(state, car.id, col, row)) continue;
    const kind = kinds[(state.turn + i) % kinds.length];
    state.units.push(makeBoarder(kind, car.id, col, row));
    spawned += 1;
  }
  refreshIntents(state);
  return spawned;
}

import { boarderByKind } from './crew-and-abilities.js';

let nextId = 100;
export function makeBoarder(kind, car, col, row) {
  const base = boarderByKind(kind);
  return {
    id: nextId++, side: 'boarder', kind, name: base.name,
    car, col, row, hp: base.hp, maxHp: base.hp,
    move: base.move, range: base.range, dmg: base.dmg,
    acted: false, moved: false, intent: null,
  };
}
