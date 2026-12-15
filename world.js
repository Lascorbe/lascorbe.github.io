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
      item('cat', 5, 13, 1, 1, 'cat', 'The neighbourhood cat'),
      item('flowers', 2, 4, 2, 3, 'plant', 'Something is growing')
    ],
    exits: [{ x: 9, y: 8, to: 'downstairs', spawn: [9, 13], facing: 'up', name: 'Go inside' }]
  }
};

export function createState() {
  return { map: 'bedroom', x: 9, y: 10, facing: 'up', steps: 0,
    dog: { x: 7, y: 10, following: false, reaction: '', reactionUntil: 0 }, losses: 0 };
}

export function canWalk(mapId, x, y) {
  const map = maps[mapId];
  if (!map || x < 1 || x > 18 || y < 3 || y > 14) return false;
  return !map.objects.some(o => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h);
}

export function move(state, direction) {
  const vector = directions[direction];
  if (!vector) return { moved: false, transition: false };
  state.facing = direction;
  const x = state.x + vector[0], y = state.y + vector[1];
  if (state.map === 'town' && !state.dog.following && x === state.dog.x && y === state.dog.y) return { moved: false, transition: false };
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
  const dog = { kind: 'dog', x: state.dog.x, y: state.dog.y, w: 1, h: 1, entry: 'dog', name: 'Corcho · Pet the good dog' };
  const objects = state.map === 'town' ? [...map.objects, dog] : map.objects;
  const adjacent = objects.filter(o => o.entry && (
    (state.x >= o.x && state.x < o.x + o.w && (state.y === o.y - 1 || state.y === o.y + o.h)) ||
    (state.y >= o.y && state.y < o.y + o.h && (state.x === o.x - 1 || state.x === o.x + o.w))
  ));
  return adjacent.find(o => state.x + dx >= o.x && state.x + dx < o.x + o.w && state.y + dy >= o.y && state.y + dy < o.y + o.h) || adjacent[0] || null;
}
