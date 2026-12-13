// crew-and-abilities.js — five crew, twenty abilities, fourteen boarders.
// Every silhouette is different on purpose: hat, coat and tool tell you the
// job before you read a single stat.

export const CREW = [
  {
    role: 'conductor', name: 'MARA VOSS', title: 'Conductor',
    coat: '#1f6f6b', hat: 'cap', tool: 'lantern',
    hp: 14, move: 3, range: 2, dmg: 3,
    abilities: ['Reorder Cars', 'Cut Loose', 'All Aboard!', 'Timetable'],
    blurb: 'Moves cars, so she moves the turn order itself.',
  },
  {
    role: 'brakeman', name: 'TOMAS REY', title: 'Brakeman',
    coat: '#b5502a', hat: 'flat', tool: 'brake wheel',
    hp: 18, move: 3, range: 1, dmg: 5,
    abilities: ['Shove', 'Brace', 'Wheel Lock', 'Drag to Safety'],
    blurb: 'Pushes boarders between cars. Sometimes off them.',
  },
  {
    role: 'sniper', name: 'INES KADE', title: 'Signal Sniper',
    coat: '#3d4e8f', hat: 'hood', tool: 'signal rifle',
    hp: 10, move: 2, range: 9, dmg: 6,
    abilities: ['Long Signal', 'Warning Shot', 'Rope Cutter', 'Overwatch'],
    blurb: 'Range runs the length of the train. Tunnels hate her.',
  },
  {
    role: 'stoker', name: 'BRAM HOLLOW', title: 'Stoker',
    coat: '#8f2f3d', hat: 'bandana', tool: 'ember shovel',
    hp: 15, move: 2, range: 3, dmg: 4,
    abilities: ['Ember Arc', 'Coal Dust', 'Stoke the Boiler', 'Ash Screen'],
    blurb: 'Throws fire in arcs. Fire spreads. So does regret.',
  },
  {
    role: 'smith', name: 'PETRA LIND', title: 'Coupling Smith',
    coat: '#6b4e9e', hat: 'goggles', tool: 'coupling wrench',
    hp: 13, move: 3, range: 2, dmg: 3,
    abilities: ['Mend Coupling', 'Remote Release', 'Rivet Barricade', 'Spare Link'],
    blurb: 'Keeps the train one train. Or decides it is two.',
  },
];

export const BOARDERS = [
  { kind: 'ropehand', name: 'Ropehand', hp: 8, move: 3, range: 1, dmg: 3, note: 'Swings in, runs for the locomotive.' },
  { kind: 'hookman', name: 'Hookman', hp: 10, move: 2, range: 1, dmg: 4, note: 'Drags crew toward the rear.' },
  { kind: 'sawyer', name: 'Coupling Sawyer', hp: 9, move: 2, range: 1, dmg: 2, note: 'Ignores crew. Saws couplings.' },
  { kind: 'lanternthief', name: 'Lantern Thief', hp: 7, move: 4, range: 1, dmg: 2, note: 'Steals cargo, then runs.' },
  { kind: 'balloonist', name: 'Balloonist', hp: 8, move: 2, range: 3, dmg: 3, note: 'Drops sandbags from above.' },
  { kind: 'emberimp', name: 'Ember Imp', hp: 6, move: 3, range: 2, dmg: 3, note: 'Sets roofs alight.' },
  { kind: 'brakebreaker', name: 'Brake Breaker', hp: 12, move: 2, range: 1, dmg: 5, note: 'Slow, armoured, inevitable.' },
  { kind: 'signaljack', name: 'Signal Jack', hp: 8, move: 3, range: 4, dmg: 3, note: 'Shoots your sniper first.' },
  { kind: 'cratebaron', name: 'Crate Baron', hp: 14, move: 1, range: 1, dmg: 4, note: 'Sits on cargo. Will not move.' },
  { kind: 'twinhook', name: 'Twin Hook', hp: 9, move: 3, range: 1, dmg: 3, note: 'Arrives in pairs, always.' },
  { kind: 'ashrunner', name: 'Ash Runner', hp: 7, move: 5, range: 1, dmg: 2, note: 'Fast enough to outrun the wind.' },
  { kind: 'ironwidow', name: 'Iron Widow', hp: 16, move: 2, range: 2, dmg: 5, note: 'The reason the trestle has its name.' },
  { kind: 'mailraider', name: 'Mail Raider', hp: 9, move: 3, range: 1, dmg: 3, note: 'Only here for the letters.' },
  { kind: 'gorgeghost', name: 'Gorge Ghost', hp: 8, move: 3, range: 2, dmg: 4, note: 'Climbs up from the cut cars.' },
];

export function crewByRole(role) {
  return CREW.find((c) => c.role === role);
}

export function boarderByKind(kind) {
  return BOARDERS.find((b) => b.kind === kind);
}

export const ABILITY_COUNT = CREW.reduce((sum, c) => sum + c.abilities.length, 0);
