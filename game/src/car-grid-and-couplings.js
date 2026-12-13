// car-grid-and-couplings.js — every car is a 4x2 tactics grid on its roof,
// joined to the next car by a narrow bridge and a coupling with hit points.
// The locomotive is car 0. Cutting the last car loose is always legal.

import { cargoForCar } from './cargo-and-stations.js';

export const COLS = 4;
export const ROWS = 2;

export function makeTrain(carCount = 5) {
  const paint = ['#274156', '#1f6f6b', '#b5502a', '#c99a2e', '#5d3a6e', '#7a3b2e'];
  const cars = [];
  for (let i = 0; i < carCount; i++) {
    cars.push({
      id: i,
      kind: i === 0 ? 'locomotive' : 'car',
      label: i === 0 ? 'LOCOMOTIVE' : `CAR ${i}`,
      paint: paint[i % paint.length],
      cargo: i === 0 ? null : cargoForCar(i - 1),
      couplingHp: 10,
      couplingMax: 10,
      cut: false,
      cutDrift: 0,
    });
  }
  return cars;
}

export function tileKey(car, col, row) {
  return `${car}:${col}:${row}`;
}

export function unitAt(state, car, col, row) {
  return state.units.find(
    (u) => u.hp > 0 && u.car === car && u.col === col && u.row === row,
  ) ?? null;
}

export function neighbours(state, car, col, row) {
  const out = [];
  const steps = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dc, dr] of steps) {
    const c = col + dc;
    const r = row + dr;
    if (c >= 0 && c < COLS && r >= 0 && r < ROWS) out.push({ car, col: c, row: r });
  }
  // Bridges: the rear edge of a car meets the front edge of the next car,
  // but only on the walkway row, and only while the coupling holds.
  if (col === COLS - 1 && row === 0 && car + 1 < state.cars.length && !state.cars[car + 1].cut) {
    out.push({ car: car + 1, col: 0, row: 0, bridge: true });
  }
  if (col === 0 && row === 0 && car > 0 && !state.cars[car].cut) {
    out.push({ car: car - 1, col: COLS - 1, row: 0, bridge: true });
  }
  return out;
}

export function reachableTiles(state, unit) {
  const seen = new Map();
  const queue = [{ car: unit.car, col: unit.col, row: unit.row, cost: 0 }];
  seen.set(tileKey(unit.car, unit.col, unit.row), 0);
  while (queue.length) {
    const here = queue.shift();
    if (here.cost >= unit.move) continue;
    for (const next of neighbours(state, here.car, here.col, here.row)) {
      const key = tileKey(next.car, next.col, next.row);
      if (seen.has(key)) continue;
      const occupant = unitAt(state, next.car, next.col, next.row);
      if (occupant && occupant.side !== unit.side) continue;
      seen.set(key, here.cost + 1);
      queue.push({ ...next, cost: here.cost + 1 });
    }
  }
  seen.delete(tileKey(unit.car, unit.col, unit.row));
  return [...seen.keys()].map((key) => {
    const [car, col, row] = key.split(':').map(Number);
    return { car, col, row };
  }).filter((tile) => !unitAt(state, tile.car, tile.col, tile.row));
}

export function tileDistance(a, b) {
  // Distance along the train: tiles within a car plus four per car crossed.
  return Math.abs(a.car - b.car) * COLS + Math.abs(a.col - b.col) + Math.abs(a.row - b.row);
}

export function inRange(state, attacker, target) {
  if (tileDistance(attacker, target) > attacker.range) return false;
  // In the lantern tunnel, sight lines break at every car gap.
  if (state.junction === 'tunnel' && attacker.range > 2 && attacker.car !== target.car) {
    return false;
  }
  return true;
}

export function uncoupleRearCar(state) {
  const rear = [...state.cars].reverse().find((car) => !car.cut && car.kind === 'car');
  if (!rear) return null;
  rear.cut = true;
  rear.cutDrift = 1;
  state.carsCut += 1;
  const aboard = state.units.filter((u) => u.car === rear.id && u.hp > 0);
  for (const unit of aboard) {
    unit.hp = 0;
    unit.lostWithCar = true;
  }
  return { car: rear, aboard };
}

export function reorderCars(state, index) {
  // The conductor swaps two neighbouring cars. Because car order is turn
  // order, this literally rewrites who acts first next round.
  if (index < 1 || index + 1 >= state.cars.length) return false;
  const a = state.cars[index];
  const b = state.cars[index + 1];
  if (a.cut || b.cut) return false;
  state.cars[index] = b;
  state.cars[index + 1] = a;
  for (const unit of state.units) {
    if (unit.car === a.id) unit.car = index + 1;
    else if (unit.car === b.id) unit.car = index;
  }
  a.id = index + 1;
  b.id = index;
  a.label = `CAR ${a.id}`;
  b.label = `CAR ${b.id}`;
  return true;
}
