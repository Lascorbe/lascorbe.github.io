import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, move, nearby, maps, canWalk, directions } from '../world.js';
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

test('Corcho can be petted and follows exactly the previous tile, even on turns', () => {
  const s = createState(); Object.assign(s, { map: 'town', x: 8, y: 10, facing: 'left' });
  assert.equal(nearby(s).entry, 'dog');
  assert.equal(move(s, 'left').moved, false, 'unpetted Corcho occupies his tile');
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
  for (const key of ['about','apps','community','cv','contact','climbing','lifestyle','twitter','music','vinyl','dog','cactus']) assert.ok(stories.has(key), `${key} is reachable`);
  for (const room of Object.values(maps)) for (const exit of room.exits) assert.ok(canWalk(exit.to, ...exit.spawn));
  for (const object of maps.downstairs.objects) assert.ok(!['about','apps','community','cv','contact'].includes(object.entry));
});
