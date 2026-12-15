// The cactus is undefeated. These are original, deliberately terrible tactics.
export const moves = [
  { name: 'BOULDER HUG', lines: ['Luis used BOULDER HUG!', 'Not every hold is a climbing hold.', 'Cactus used PERSONAL SPACE.', 'It was painfully effective.'], damage: 52 },
  { name: 'TOUCH GRASS', lines: ['Luis used TOUCH GRASS!', 'He touched the wrong plant.', 'Cactus used POINT TAKEN.', 'A sharp learning experience.'], damage: 58 },
  { name: 'DOOMSCROLL', lines: ['Luis used DOOMSCROLL!', '“One more post,” he whispered.', 'Cactus used RATIO.', 'Luis lost HP and 3 hours.'], damage: 65 },
  { name: 'RUN AWAY', lines: ['Luis tried to run away!', 'His shoelace had other plans.', 'Cactus stood completely still.', 'Somehow, a critical hit.'], damage: 100 }
];
export function startBattle(now) {
  return { phase: 'wipe', started: now, hp: 100, cactusHP: 100, selected: 0, turn: 0, text: 'A wild CACTUS appeared!', lines: [] };
}
export function chooseMove(battle, index) {
  const move = moves[index];
  battle.turn++; battle.hp = Math.max(0, battle.hp - move.damage);
  battle.lines = [...move.lines, ...(battle.hp === 0 ? ['Luis blacked out.'] : ['The cactus looks well hydrated.'])];
  battle.text = battle.lines.shift(); battle.phase = 'result';
}
export function advanceBattle(battle) {
  if (battle.phase === 'intro') { battle.phase = 'select'; battle.text = 'What will Luis do?'; }
  else if (battle.phase === 'select') chooseMove(battle, battle.selected);
  else if (battle.phase === 'result') {
    if (battle.lines.length) battle.text = battle.lines.shift();
    else if (battle.hp === 0) { battle.phase = 'blackout'; battle.text = 'Luis blacked out.'; }
    else { battle.phase = 'select'; battle.text = 'What will Luis do?'; }
  }
}
