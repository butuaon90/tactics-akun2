// turn-order-is-car-order.js — the twist, in one file.
// Units act in the order of the cars they stand on, front car first.
// Move a car and you have moved everyone aboard it in the turn order.

export function turnOrder(state) {
  return state.units
    .filter((u) => u.hp > 0)
    .slice()
    .sort((a, b) => (a.car - b.car) || (a.col - b.col) || (a.row - b.row));
}

export function nextToAct(state) {
  return turnOrder(state).find((u) => !u.acted) ?? null;
}

export function beginRound(state) {
  state.turn += 1;
  state.phase = 'crew';
  for (const unit of state.units) {
    unit.acted = false;
    unit.moved = false;
  }
  if (state.junction === 'trestle') {
    // Bridge wind shoves everyone one tile toward the rear.
    for (const unit of turnOrder(state).reverse()) {
      if (unit.col < 3) unit.col += 1;
    }
    state.log.push('Bridge wind: everyone slides one tile aft.');
  }
}

export function endCrewPhase(state) {
  state.phase = 'boarders';
  for (const unit of state.units) {
    if (unit.side === 'crew') unit.acted = true;
  }
}

export function trainAdvances(state) {
  // One leg closer to the station. The map ends; that is the point.
  state.stopsLeft = Math.max(0, state.stopsLeft - 1);
  state.leg += 1;
  if (state.stopsLeft === 0) {
    state.phase = 'arrived';
    state.log.push(`The brakes sigh. ${state.station} at last.`);
  }
}

export function checkDefeat(state) {
  const crewStanding = state.units.some((u) => u.side === 'crew' && u.hp > 0);
  if (!crewStanding) {
    state.phase = 'lost';
    state.log.push('No crew left standing. The train rolls on without you.');
    return true;
  }
  const boardersOnLoco = state.units.filter(
    (u) => u.side === 'boarder' && u.hp > 0 && u.car === 0,
  ).length;
  if (boardersOnLoco >= 3) {
    state.phase = 'lost';
    state.log.push('Boarders hold the locomotive. The route is theirs now.');
    return true;
  }
  return false;
}
