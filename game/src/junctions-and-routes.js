// junctions-and-routes.js — the ten named desert routes the train can run.
// A route is a chain of stops; at every junction the conductor picks one of
// three forks and the fork's terrain rewrites the tactical plan for the leg.

export const ROUTES = [
  { name: 'Salt Station Run', stops: 4, blurb: 'Flat pans, long sight lines, boarders come by balloon.' },
  { name: 'Cinder Gorge Line', stops: 5, blurb: 'A gorge on the left: cut cars fall a long, long way.' },
  { name: 'The Lantern Cut', stops: 4, blurb: 'Tunnels swallow the sniper\u2019s line every other leg.' },
  { name: 'Widowmaker Trestle', stops: 5, blurb: 'High bridges. The wind shoves everyone one tile.' },
  { name: 'Ember Flats Crossing', stops: 4, blurb: 'Dry brush: stray embers spread to the next car.' },
  { name: 'The Piano Road', stops: 6, blurb: 'Named cargo, nervous passengers, no shortcuts.' },
  { name: 'Glasshouse Spur', stops: 4, blurb: 'Greenhouses to the right, nowhere to hide.' },
  { name: 'Night Mail Direct', stops: 5, blurb: 'No stops to spare. Hold the couplings or lose the mail.' },
  { name: 'The Seed Vault Run', stops: 6, blurb: 'One vault car carries next year\u2019s harvest.' },
  { name: 'Last Light Local', stops: 3, blurb: 'Short, golden, and absolutely crawling with boarders.' },
];

export const JUNCTIONS = [
  {
    id: 'gorge',
    name: 'CINDER GORGE',
    rule: 'Cut cars fall far: uncoupling also shakes every boarder aboard.',
    detail: 'The drop does your fighting for you \u2014 but cargo falls too.',
  },
  {
    id: 'tunnel',
    name: 'LANTERN TUNNEL',
    rule: 'Roof sight lines break at each car: sniper range stops at the gap.',
    detail: 'Boarders drop from the tunnel mouth onto the rear cars.',
  },
  {
    id: 'trestle',
    name: 'WIDOWMAKER TRESTLE',
    rule: 'Bridge wind: every unit slides one tile toward the rear each turn.',
    detail: 'Brace against the couplings or ride the wind backwards.',
  },
];

export function routeByName(name) {
  return ROUTES.find((route) => route.name === name) ?? ROUTES[0];
}

export function junctionChoices(seed) {
  // Deterministic rotation so a run is reproducible from its seed.
  const start = Math.abs(seed) % JUNCTIONS.length;
  return [0, 1, 2].map((i) => JUNCTIONS[(start + i) % JUNCTIONS.length]);
}
