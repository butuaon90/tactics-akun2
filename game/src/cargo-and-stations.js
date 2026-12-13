// cargo-and-stations.js — named cargo, stations, and what "arriving" means.
// You win by reaching the station with the locomotive; cargo kept is the
// score, cars cut loose are the price you chose to pay.

export const NAMED_CARGO = [
  { name: 'the seed vault', weight: 3, note: 'Next year\u2019s harvest. The whole valley is waiting.' },
  { name: 'grandmother\u2019s piano', weight: 2, note: 'Still in tune. Somehow. Do not drop it.' },
  { name: 'the night mail', weight: 2, note: 'Four hundred letters, one wedding invitation.' },
  { name: 'a crate of lanterns', weight: 1, note: 'For the station festival at dusk.' },
  { name: 'the water barrels', weight: 2, note: 'The next town has been dry for a week.' },
  { name: 'a sleeping lion', weight: 3, note: 'Circus property. Please keep the lid on.' },
];

export const STATIONS = [
  'SALT STATION', 'EMBER HALT', 'LANTERN CUT', 'WIDOWMAKER SIDING',
  'GLASSHOUSE', 'PIANO ROAD END', 'NIGHT MAIL DEPOT', 'LAST LIGHT',
];

export function cargoForCar(index) {
  return NAMED_CARGO[index % NAMED_CARGO.length];
}

export function arrivalReport(state) {
  const kept = state.cars.filter((car) => car.cargo && !car.cut).length;
  const total = state.cargoTotal;
  return {
    arrived: state.stopsLeft <= 0,
    cargoKept: kept,
    cargoTotal: total,
    carsCut: state.carsCut,
    crewStanding: state.units.filter((u) => u.side === 'crew' && u.hp > 0).length,
    headline: kept === total
      ? 'ARRIVED \u00b7 EVERY CRATE ACCOUNTED FOR'
      : `ARRIVED \u00b7 CARGO ${kept}/${total} \u00b7 ${state.carsCut} CAR${state.carsCut === 1 ? '' : 'S'} CUT LOOSE`,
  };
}
