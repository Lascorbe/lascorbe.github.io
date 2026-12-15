import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, move, nearby, maps, canWalk, directions, petCat, updateCat } from '../world.js';
import { startBattle, advanceBattle, moves } from '../battle.js';

test('every pair of cactus tactics loses, and the cactus never loses HP', () => {
  for (let first = 0; first < moves.length; first++) for (let second = 0; second < moves.length; second++) {
    const b = startBattle(0); b.phase = 'intro'; advanceBattle(b);
    for (const choice of [first, second]) {
      if (b.phase === 'blackout') break;
      b.selected = choice; advanceBattle(b);
      for (let i = 0; i < 10 && b.phase === 'result'; i++) advanceBattle(b);
    }
    assert.equal(b.phase, 'blackout'); assert.equal(b.hp, 0); assert.equal(b.cactusHP, 100);
  }
});

test('Ticon can be petted and follows exactly the previous tile, even on turns', () => {
  const s = createState(); Object.assign(s, { map: 'town', x: 8, y: 10, facing: 'left' });
  assert.equal(nearby(s).entry, 'dog');
  assert.equal(move(s, 'left').moved, false, 'unpetted Ticon occupies his tile');
  s.dog.following = true;
  for (const direction of ['down', 'right', 'up', 'right', 'down', 'left']) {
    const previous = [s.x, s.y]; assert.equal(move(s, direction).moved, true);
    assert.deepEqual([s.dog.x, s.dog.y], previous);
    assert.equal(Math.abs(s.x - s.dog.x) + Math.abs(s.y - s.dog.y), 1);
  }
});

test('Luis can get out of bed after blacking out, but cannot walk back through it', () => {
  const s = createState(); Object.assign(s, { x: 15, y: 5, inBed: true });
  for (let i = 0; i < 3; i++) assert.equal(move(s, 'down').moved, true);
  assert.equal(s.y, 8); assert.equal(s.inBed, false); assert.equal(move(s, 'up').moved, false);
});

test('all rooms, exits, and stories are reachable without walking through furniture', () => {
  const initial = createState(), queue = [initial], seen = new Set(); const stories = new Set(), rooms = new Set();
  while (queue.length) {
    const s = queue.shift(), key = `${s.map},${s.x},${s.y}`;
    if (seen.has(key)) continue; seen.add(key); rooms.add(s.map);
    for (const facing of Object.keys(directions)) {
      const n = { ...s, facing, dog: { ...s.dog } }, target = nearby(n);
      if (target) stories.add(target.entry);
      if (move(n, facing).moved) queue.push(n);
    }
  }
  assert.deepEqual([...rooms].sort(), Object.keys(maps).sort());
  for (const key of ['about','apps','community','cv','contact','climbing','lifestyle','twitter','music','vinyl','dog','cat','cactus']) assert.ok(stories.has(key), `${key} is reachable`);
  for (const room of Object.values(maps)) for (const exit of room.exits) assert.ok(canWalk(exit.to, ...exit.spawn));
  for (const object of maps.downstairs.objects) assert.ok(!['about','apps','community','cv','contact'].includes(object.entry));
});

test('Zizou runs through the house, kicks Luis on the third pet, and repeats the cycle', () => {
  const s = createState();
  let now = 0;
  for (let i = 0; i < 6; i++) {
    Object.assign(s, { map: s.cat.map, x: s.cat.x, y: s.cat.y + 1, facing: 'up' });
    assert.match(nearby(s).name, /Zizou/);
    assert.equal(move(s, 'up').moved, false, 'idle Zizou occupies his tile');
    assert.match(petCat(s, now), /Zizou/);
    assert.equal(petCat(s, now), null, 'cannot pet a fleeing or flipping cat again');
    const thirdPet = i % 3 === 2;
    if (thirdPet) {
      assert.equal(s.cat.action.kind, 'backflip');
      const before = [s.x, s.y];
      assert.equal(move(s, 'right').moved, false, 'hold Luis in place until the kick lands');
      assert.equal(updateCat(s, now + 800), true);
      assert.notDeepEqual([s.x, s.y], before, 'kick knocks Luis back');
      assert.ok(canWalk(s.map, s.x, s.y));
      assert.equal(updateCat(s, now + 850), false, 'only one kick per pet');
      updateCat(s, now + 1100);
    }
    const route = s.cat.action.route;
    let previous = { ...s.cat };
    for (const point of route) {
      assert.ok(canWalk(point.map, point.x, point.y), 'cat never runs through furniture');
      if (point.map === previous.map) assert.equal(Math.abs(point.x - previous.x) + Math.abs(point.y - previous.y), 1);
      else assert.ok(maps[previous.map].exits.some(e => e.x === previous.x && e.y === previous.y && e.to === point.map && e.spawn[0] === point.x && e.spawn[1] === point.y), 'cat changes rooms only through doors/stairs');
      previous = point;
    }
    now += 20000;
    assert.equal(updateCat(s, now), false);
    assert.equal(s.cat.action, null);
    assert.equal(s.cat.map, ['downstairs', 'bedroom', 'town'][i % 3]);
    assert.ok(canWalk(s.cat.map, s.cat.x, s.cat.y));
  }
});

test('Zizou respects reduced motion, and never settles on Luis or kicks him through furniture', () => {
  const s = createState();
  Object.assign(s, { map: 'town', x: 5, y: 12 });
  petCat(s, 0);
  Object.assign(s, { map: 'downstairs', x: 9, y: 11 });
  updateCat(s, 1, true);
  assert.equal(s.cat.map, 'downstairs'); assert.equal(s.cat.action, null);
  assert.notDeepEqual([s.cat.x, s.cat.y], [s.x, s.y]);
  Object.assign(s, { x: s.cat.x, y: s.cat.y + 1 });
  petCat(s, 2); updateCat(s, 3, true);
  Object.assign(s, { map: 'bedroom', x: 12, y: 8 });
  petCat(s, 4);
  assert.equal(updateCat(s, 404, true), true);
  assert.ok(canWalk('bedroom', s.x, s.y));
  updateCat(s, 604, true);
  assert.equal(s.cat.map, 'town'); assert.equal(s.cat.action, null);
});
