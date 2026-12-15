export const TILE = 16;
export const WIDTH = 20;
export const HEIGHT = 16;
export const directions = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const item = (kind, x, y, w, h, entry, name) => ({ kind, x, y, w, h, entry, name });

export const maps = {
  bedroom: {
    name: 'Luis’s bedroom', short: '01 / UPSTAIRS', inside: true,
    objects: [
      item('desk', 3, 3, 3, 2, 'apps', 'Workbench · Apps & projects'),
      item('board', 9, 2, 3, 1, 'community', 'Noticeboard · NSSpain & talks'),
      item('bed', 14, 3, 3, 5, 'about', 'Backpack · About me'),
      item('books', 2, 8, 2, 2, 'cv', 'Bookshelf · Experience / CV'),
      item('radio', 14, 10, 2, 1, 'contact', 'Radio · Social & contact'),
      item('plant', 3, 12, 1, 1, 'plant', 'A leafy friend')
    ],
    exits: [{ x: 17, y: 13, to: 'downstairs', spawn: [17, 5], facing: 'down', name: 'Go downstairs' }]
  },
  downstairs: {
    name: 'A place to recharge', short: '02 / DOWNSTAIRS', inside: true,
    objects: [
      item('kitchen', 2, 3, 5, 2, 'kitchen', 'The coffee corner'),
      item('picture', 10, 2, 2, 1, 'climbing', 'Chalk bag · Climbing'),
      item('vinyl', 12, 4, 3, 2, 'vinyl', 'Vinyl player · Change the record'),
      item('table', 4, 8, 4, 3, 'lifestyle', 'Small habits · 30kg later'),
      item('sofa', 12, 8, 4, 2, 'twitter', 'The doomscrolling sofa'),
      item('climbing', 2, 12, 2, 2, 'climbing', 'Climbing shoes · One more try'),
      item('plant', 17, 11, 1, 1, 'plant', 'A leafy friend'),
      item('picture', 9, 6, 1, 1, 'music', 'Music for the way home')
    ],
    exits: [
      { x: 17, y: 4, to: 'bedroom', spawn: [17, 12], facing: 'up', name: 'Go upstairs' },
      { x: 9, y: 14, to: 'town', spawn: [9, 9], facing: 'down', name: 'Step outside' },
      { x: 10, y: 14, to: 'town', spawn: [9, 9], facing: 'down', name: 'Step outside' }
    ]
  },
  town: {
    name: 'A little hometown', short: '03 / FRESH AIR', inside: false,
    objects: [
      item('house', 6, 2, 7, 6, null, 'Home'),
      item('sign', 3, 10, 2, 1, 'garden', 'Garden rules · Read before hugging'),
      item('cactus', 15, 9, 2, 2, 'cactus', 'Wild cactus · Definitely not huggable'),
      item('pond', 13, 12, 5, 3, 'pond', 'Take a quiet moment'),
      item('flowers', 2, 4, 2, 3, 'plant', 'Something is growing')
    ],
    exits: [{ x: 9, y: 8, to: 'downstairs', spawn: [9, 13], facing: 'up', name: 'Go inside' }]
  }
};

export function createState() {
  return { map: 'bedroom', x: 9, y: 10, facing: 'up', steps: 0,
    dog: { x: 7, y: 10, following: false, reaction: '', reactionUntil: 0 },
    cat: { map: 'town', x: 5, y: 13, stage: 0, action: null, reaction: '', reactionUntil: 0 }, losses: 0 };
}

export function canWalk(mapId, x, y) {
  const map = maps[mapId];
  if (!map || x < 1 || x > 18 || y < 3 || y > 14) return false;
  return !map.objects.some(o => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h);
}

export function move(state, direction) {
  const vector = directions[direction];
  if (!vector || state.cat.action?.kind === 'backflip') return { moved: false, transition: false };
  state.facing = direction;
  const x = state.x + vector[0], y = state.y + vector[1];
  if (state.map === 'town' && !state.dog.following && x === state.dog.x && y === state.dog.y) return { moved: false, transition: false };
  if (state.cat.map === state.map && !state.cat.action && x === state.cat.x && y === state.cat.y) return { moved: false, transition: false };
  const leavingBed = state.inBed && state.map === 'bedroom' && x >= 14 && x <= 16 && y >= 3 && y <= 7;
  if (!canWalk(state.map, x, y) && !leavingBed) return { moved: false, transition: false };
  const previous = { x: state.x, y: state.y };
  state.x = x; state.y = y; state.steps++;
  if (!leavingBed) state.inBed = false;
  if (state.map === 'town' && state.dog.following) Object.assign(state.dog, previous);
  const exit = maps[state.map].exits.find(e => e.x === x && e.y === y);
  if (exit) {
    state.map = exit.to;
    [state.x, state.y] = exit.spawn;
    state.facing = exit.facing;
    if (state.map === 'town' && state.dog.following) { state.dog.x = state.x; state.dog.y = state.y + 1; }
  }
  return { moved: true, transition: Boolean(exit) };
}

export function nearby(state) {
  const map = maps[state.map];
  const [dx, dy] = directions[state.facing];
  const dog = { kind: 'dog', x: state.dog.x, y: state.dog.y, w: 1, h: 1, entry: 'dog', name: 'Ticon · Pet the good dog' };
  const cat = { kind: 'cat', x: state.cat.x, y: state.cat.y, w: 1, h: 1, entry: 'cat', name: 'Zizou · Pet the cat' };
  const objects = [...map.objects];
  if (state.map === 'town') objects.push(dog);
  if (state.cat.map === state.map && !state.cat.action) objects.push(cat);
  const adjacent = objects.filter(o => o.entry && (
    (state.x >= o.x && state.x < o.x + o.w && (state.y === o.y - 1 || state.y === o.y + o.h)) ||
    (state.y >= o.y && state.y < o.y + o.h && (state.x === o.x - 1 || state.x === o.x + o.w))
  ));
  return adjacent.find(o => state.x + dx >= o.x && state.x + dx < o.x + o.w && state.y + dy >= o.y && state.y + dy < o.y + o.h) || adjacent[0] || null;
}

const catHomes = [{ map: 'town', x: 5, y: 13 }, { map: 'downstairs', x: 9, y: 11 }, { map: 'bedroom', x: 11, y: 8 }];

// A fleeing cat uses the same walkable floor, doors, and stairs as Luis.
function catPath(map, from, to) {
  const queue = [{ ...from, path: [] }], seen = new Set();
  while (queue.length) {
    const p = queue.shift(), key = `${p.x},${p.y}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (p.x === to.x && p.y === to.y) return p.path;
    for (const [dx, dy] of Object.values(directions)) {
      const x = p.x + dx, y = p.y + dy;
      if (canWalk(map, x, y) && !seen.has(`${x},${y}`)) queue.push({ x, y, path: [...p.path, { map, x, y }] });
    }
  }
  return [];
}

function flee(cat, started) {
  const legs = cat.stage === 1 ? [
    { map: 'town', x: 9, y: 8 }, { map: 'downstairs', x: 9, y: 13 }
  ] : cat.stage === 2 ? [
    { map: 'downstairs', x: 17, y: 4 }, { map: 'bedroom', x: 17, y: 12 }
  ] : [
    { map: 'bedroom', x: 17, y: 13 }, { map: 'downstairs', x: 17, y: 5 },
    { map: 'downstairs', x: 9, y: 14 }, { map: 'town', x: 9, y: 9 }
  ];
  legs.push(catHomes[cat.stage]);
  let position = { map: cat.map, x: cat.x, y: cat.y };
  const route = [];
  for (const target of legs) {
    if (target.map === position.map) route.push(...catPath(position.map, position, target));
    else route.push({ ...target });
    position = target;
  }
  cat.action = { kind: 'run', route, started, step: 0 };
}

export function petCat(state, now) {
  const cat = state.cat;
  if (cat.action || cat.map !== state.map || Math.abs(state.x - cat.x) + Math.abs(state.y - cat.y) !== 1) return null;
  cat.stage = (cat.stage + 1) % 3;
  cat.reaction = [
    'Zizou used BACKFLIP KICK. It’s super effective. Back to the garden!',
    'Zizou: absolutely not. Retreating to the house! Find him downstairs.',
    'Zizou: still no. Upstairs to the bedroom. Surely Luis won’t follow?'
  ][cat.stage];
  cat.reactionUntil = now + 4500;
  if (cat.stage === 0) cat.action = { kind: 'backflip', started: now, player: { x: state.x, y: state.y }, kicked: false };
  else flee(cat, now);
  return cat.reaction;
}

export function updateCat(state, now, reduceMotion = false) {
  const cat = state.cat;
  let kicked = false;
  if (cat.action?.kind === 'backflip') {
    const action = cat.action, duration = reduceMotion ? 550 : 1100;
    if (!action.kicked && now - action.started >= duration * .65) {
      action.kicked = kicked = true;
      cat.impact = { map: state.map, ...action.player, until: now + 280 };
      const away = [state.x - cat.x, state.y - cat.y];
      const candidates = [away, ...Object.values(directions).filter(([dx, dy]) => dx !== -away[0] || dy !== -away[1])];
      const destination = candidates.map(([dx, dy]) => ({ x: state.x + dx, y: state.y + dy })).find(p =>
        canWalk(state.map, p.x, p.y) && !maps[state.map].exits.some(e => e.x === p.x && e.y === p.y));
      if (destination) Object.assign(state, destination);
    }
    if (now - action.started >= duration) flee(cat, action.started + duration);
  }
  if (cat.action?.kind === 'run') {
    const action = cat.action;
    const step = reduceMotion ? action.route.length : Math.min(action.route.length, Math.floor((now - action.started) / 90));
    if (step > action.step) { Object.assign(cat, action.route[step - 1]); action.step = step; }
    if (step === action.route.length) {
      // If Luis followed quickly, settle beside him rather than on his tile.
      const occupied = (x, y) => (cat.map === state.map && x === state.x && y === state.y) ||
        (cat.map === 'town' && x === state.dog.x && y === state.dog.y);
      if (occupied(cat.x, cat.y)) {
        const free = Object.values(directions).map(([dx, dy]) => ({ x: cat.x + dx, y: cat.y + dy })).find(p =>
          canWalk(cat.map, p.x, p.y) && !occupied(p.x, p.y));
        if (free) Object.assign(cat, free);
      }
      cat.action = null;
    }
  }
  return kicked;
}
