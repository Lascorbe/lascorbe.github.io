import { entries, extras } from './content.js';
import { createState, move, nearby, maps, petCat, updateCat } from './world.js';
import { render } from './render.js?v=click-start-1';
import { PocketAudio, records } from './audio.js';
import { startBattle, advanceBattle, moves } from './battle.js';

const $ = id => document.getElementById(id);
const canvas = $('world'), dialog = $('story-dialog');
const state = createState(), audio = new PocketAudio();
state.boot = true;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const storageKey = 'lascorbe-field-notes-v1';
let found = new Set(), lastStep = 0, stepAt = -1000, toastTimer, controlsHintTimer;
let heldDirection = null, pointerButton = null, lastFrame = 0, returnFocus = canvas, audioBusy = false;
try { state.losses = Math.max(0, Math.floor(Number(localStorage.getItem('lascorbe-cactus-losses')) || 0)); } catch { /* Optional save. */ }
const heldKeys = new Map();
try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(stored)) found = new Set(stored.filter(k => Object.hasOwn(entries, k)));
} catch { /* Private mode and corrupted saves must never stop the game. */ }

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify([...found])); } catch { /* Optional convenience only. */ }
}

function stopMoving() {
  heldDirection = null;
  heldKeys.clear();
  pointerButton?.classList.remove('pressed');
  pointerButton = null;
}

function showStory(story, key) {
  stopMoving();
  returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : canvas;
  const firstFind = key && Object.hasOwn(entries, key) && !found.has(key);
  if (key && Object.hasOwn(entries, key)) { found.add(key); save(); }
  $('story-eyebrow').textContent = story.number ? 'UPSTAIRS · WORK & LIFE' : 'A LITTLE OFFLINE LIFE';
  $('story-title').textContent = story.title;
  $('story-subtitle').textContent = story.subtitle || '';
  $('story-subtitle').hidden = !story.subtitle;
  $('story-body').replaceChildren(...story.paragraphs.map(text => { const p = document.createElement('p'); p.textContent = text; return p; }));
  if (key === 'vinyl') {
    const controls = document.createElement('div'); controls.className = 'vinyl-controls'; controls.setAttribute('aria-label', 'Choose a record');
    records.forEach((record, index) => {
      const button = document.createElement('button'); button.textContent = `Play ${index + 1} · ${record.title}`;
      button.setAttribute('aria-pressed', String(audio.record === index));
      button.addEventListener('click', async () => {
        audio.select(index);
        if (!audio.enabled) await toggleSound();
        controls.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
        status.textContent = audio.enabled ? `Now playing: ${record.title} · ${record.artist}` : `Selected: ${record.title}. Sound is unavailable.`;
      }); controls.append(button);
    });
    const status = document.createElement('p'); status.setAttribute('role', 'status');
    status.textContent = audio.enabled ? `Now playing: ${records[audio.record].title}` : 'Select a record to enable sound and play.';
    $('story-body').append(controls, status);
  }
  $('story-links').replaceChildren(...(story.links || []).map(link => {
    const a = document.createElement('a'); a.href = link.url; a.textContent = `${link.label} ↗`; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a;
  }));
  $('story-footer').textContent = firstFind ? `${found.size} OF 5 STORIES FOUND` : 'A LITTLE PIECE OF MY WORLD';
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('close-story').focus({ preventScroll: true });
  if (firstFind) { audio.effect('discover'); $('announcements').textContent = `${story.label} discovered. ${found.size} of 5 stories found.`; }
}

function closeStory() { if (dialog.open) dialog.close(); }
dialog.addEventListener('close', () => { stopMoving(); returnFocus.focus({ preventScroll: true }); });
$('close-story').addEventListener('click', closeStory);
$('continue-button').addEventListener('click', closeStory);
dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeStory(); } });

function updateLocation() {
  const map = maps[state.map];
  $('location-name').textContent = map.name.toUpperCase();
  $('area-code').textContent = map.short;
  canvas.setAttribute('role', state.boot ? 'button' : 'img');
  canvas.setAttribute('aria-label', state.boot ? 'Click to start the game. Press Enter or Space to start with the keyboard.' : `${map.name}. Interactive pixel-art world. Arrow keys or WASD to move. Enter or Z to inspect.`);
}

function updatePrompt() {
  if (state.boot) {
    $('interaction-prompt').textContent = 'Click or tap the screen to start. Sound is optional.';
    return;
  }
  if (state.battle) {
    const b = state.battle;
    const text = b.phase === 'select' ? `↑ ↓ ← → choose · A confirm: ${moves[b.selected].name}` : `${b.text} · A to continue`;
    $('interaction-prompt').textContent = text;
    canvas.setAttribute('aria-label', `Cactus battle. Luis HP ${b.hp} of 100. Cactus HP 100 of 100. ${text}`); return;
  }
  const target = nearby(state);
  const now = performance.now();
  const text = state.cat.reactionUntil > now ? state.cat.reaction : state.map === 'town' && state.dog.reactionUntil > now ? state.dog.reaction : target ? target.name : state.map === 'bedroom' ? 'Stairs ↘ · Workbench ↖' : state.map === 'downstairs' ? 'Vinyl ↗ · Outside ↓' : 'Ticon wants pets. The cactus wants trouble.';
  if ($('interaction-prompt').textContent !== text) $('interaction-prompt').textContent = text;
}

function step(direction) {
  if (dialog.open) return;
  if (state.boot) return;
  if (state.battle) {
    if (state.battle.phase === 'select') {
      const b = state.battle;
      b.selected ^= direction === 'up' || direction === 'down' ? 2 : 1;
      audio.effect('tap'); updatePrompt();
    }
    lastStep = performance.now(); return;
  }
  const result = move(state, direction);
  const now = performance.now();
  stepAt = result.moved ? now : stepAt;
  lastStep = now;
  if (result.transition) {
    updateLocation(); audio.effect('door');
    $('location-toast').textContent = maps[state.map].name.toUpperCase();
    $('location-toast').classList.add('visible');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => $('location-toast').classList.remove('visible'), 1800);
    $('announcements').textContent = `Entered ${maps[state.map].name}.`;
  }
  updatePrompt();
  render(canvas, state, now, stepAt, reducedMotion.matches);
}

function startGame() {
  if (!state.boot) return;
  stopMoving();
  state.boot = null;
  canvas.focus({ preventScroll: true });
  audio.booting = false; audio.effect('boot'); audio.schedule();
  updateLocation(); updatePrompt();
  render(canvas, state, performance.now(), stepAt, reducedMotion.matches);
}

function interact() {
  if (dialog.open || state.cat.action?.kind === 'backflip') return;
  if (state.boot) { startGame(); return; }
  if (state.battle) {
    stopMoving();
    if (state.battle.phase === 'blackout') {
      state.battle = null; state.map = 'bedroom'; state.x = 15; state.y = 5; state.inBed = true; state.facing = 'down';
      audio.setBattle(false); updateLocation();
      $('announcements').textContent = `Luis blacked out and woke up in bed. Cactus ${state.losses}, Luis zero.`;
    } else {
      const wasSelecting = state.battle.phase === 'select'; advanceBattle(state.battle); if (wasSelecting) audio.effect('hit');
      if (state.battle.phase === 'blackout') {
        state.losses++; try { localStorage.setItem('lascorbe-cactus-losses', String(state.losses)); } catch { /* Optional save. */ }
      }
    }
    updatePrompt(); return;
  }
  const target = nearby(state);
  if (target?.entry === 'cactus') {
    stopMoving(); state.battle = startBattle(performance.now()); audio.setBattle(true); updatePrompt();
  } else if (target?.entry === 'cat') {
    stopMoving();
    const reaction = petCat(state, performance.now());
    audio.effect('pet'); $('announcements').textContent = reaction; updatePrompt();
  } else if (target?.entry === 'dog') {
    state.dog.following = true;
    const reactions = ['Ticon: tail wag at maximum speed. ♥', 'Ticon has adopted Luis. You may proceed.', 'Ticon: 10/10 pets. Would follow again.'];
    state.dog.reaction = reactions[Math.floor(Math.random() * reactions.length)]; state.dog.reactionUntil = performance.now() + 2400;
    audio.effect('pet'); $('announcements').textContent = `${state.dog.reaction} Ticon will now follow one tile behind.`; updatePrompt();
  } else if (target) showStory(entries[target.entry] || extras[target.entry], target.entry);
  else { audio.effect('tap'); $('interaction-prompt').textContent = 'A bit closer! Walk beside a desk, shelf, or keepsake.'; }
}

const keyDirections = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (dialog.open) {
    if (['b', 'B'].includes(event.key) && !event.repeat) { event.preventDefault(); closeStory(); }
    return;
  }
  // Keyboard shortcuts are local to the game. Navigation and the rest of the page stay native.
  if (!canvas.closest('.game-section').contains(document.activeElement)) return;
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  const direction = keyDirections[key];
  if (direction) {
    event.preventDefault();
    if (!event.repeat) { heldKeys.set(event.code, direction); heldDirection = direction; step(direction); }
  } else if (key === 'Enter' || key === ' ' || key === 'z') {
    // Native buttons keep their own Enter/Space activation, avoiding double events.
    if (document.activeElement !== canvas) return;
    event.preventDefault(); if (!event.repeat) interact();
  } else if (key === 'b' || key === 'Escape') { event.preventDefault(); back(); }
});
document.addEventListener('keyup', event => {
  heldKeys.delete(event.code);
  heldDirection = [...heldKeys.values()].at(-1) || (pointerButton?.dataset.direction ?? null);
});
window.addEventListener('blur', stopMoving);
document.addEventListener('visibilitychange', stopMoving);
// iOS can interrupt the context after a lock, phone call, or app switch.
// Never enable audio here: only recover sound the user already opted into.
// A held mouse press can move immediately; touch activation starts on release.
document.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse') audio.resume();
}, { capture: true });
document.addEventListener('pointerup', () => audio.resume(), { capture: true });
document.addEventListener('click', () => audio.resume(), { capture: true });
document.addEventListener('keydown', () => audio.resume(), { capture: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) audio.resume(); });
document.addEventListener('focusout', event => { if (!event.relatedTarget || !canvas.closest('.game-section').contains(event.relatedTarget)) stopMoving(); });

const controls = document.querySelector('.console-controls');
function clearControlsHint() {
  clearTimeout(controlsHintTimer);
  controls.classList.remove('show-controls');
}
canvas.addEventListener('click', () => {
  if (state.boot) { startGame(); return; }
  clearControlsHint();
  controls.classList.add('show-controls');
  controlsHintTimer = setTimeout(clearControlsHint, 2400);
  $('announcements').textContent = 'Use the D-pad to move, A to explore, and B to go back.';
});
controls.addEventListener('pointerdown', clearControlsHint);
// A held touch is game input, not a request for the browser's context menu.
controls.addEventListener('contextmenu', event => event.preventDefault());
document.querySelectorAll('[data-direction]').forEach(button => {
  button.addEventListener('pointerdown', event => {
    event.preventDefault(); stopMoving(); canvas.focus({ preventScroll: true });
    pointerButton = button; button.classList.add('pressed'); heldDirection = button.dataset.direction;
    button.setPointerCapture(event.pointerId); step(heldDirection);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(name, () => { if (pointerButton === button) stopMoving(); });
  button.addEventListener('click', event => { if (event.detail === 0) step(button.dataset.direction); });
});
$('action-button').addEventListener('click', interact);
function back() {
  if (dialog.open) closeStory();
  else if (state.battle?.phase === 'select') { state.battle.selected = 3; updatePrompt(); }
  else { stopMoving(); updatePrompt(); canvas.focus({ preventScroll: true }); }
}
$('back-button').addEventListener('click', back);
canvas.addEventListener('pointerdown', () => canvas.focus({ preventScroll: true }));
async function toggleSound() {
  if (audioBusy) return;
  audioBusy = true;
  try {
    const enabled = await audio.toggle();
    $('sound-button').setAttribute('aria-pressed', String(enabled));
    $('sound-button').replaceChildren();
    const note = document.createElement('span'); note.textContent = '♪'; note.setAttribute('aria-hidden', 'true');
    $('sound-button').append(note, enabled ? ' SOUND ON' : ' SOUND OFF');
  } catch { $('announcements').textContent = 'Audio is unavailable in this browser. The world is still fully playable.'; }
  finally { audioBusy = false; }
}
$('sound-button').addEventListener('click', toggleSound);

$('help-button').addEventListener('click', () => showStory({
  title: 'A little guide to getting lost', subtitle: 'There’s no wrong way to explore.',
  paragraphs: [
    'Click or tap the screen to start, or focus it and press Enter or Space. Then use the arrow keys or W / A / S / D to move. On your phone, hold the D-pad. Press Enter, Space, Z, or the round A button to inspect something nearby. Press B or Escape to close a story.',
    'Walk beside the computer, backpack on the bed, conference board, bookshelf, and radio to find five stories. An exclamation mark shows when something is ready to explore.',
    'The stairs in the bottom-right lead downstairs. The front door leads to Logroño. You can return whenever you like.',
    'Sound starts off; use the sound button whenever you want music. Downstairs, choose one of three original records at the vinyl player. Outside, pet Ticon and challenge the cactus. The cactus always wins. Pet Zizou the cat and follow him downstairs, then upstairs. A third pet earns a backflip kick and a return to the garden. The garden has its own two-minute day/night cycle. Prefer reading? Use “Just the words” in the header.'
  ]
}));

function frame(now) {
  if (!document.hidden && !dialog.open) {
    if (updateCat(state, now, reducedMotion.matches)) { audio.effect('hit'); $('announcements').textContent = 'Zizou landed a backflip kick! Luis is fine. His dignity is not.'; }
    if (state.battle?.phase === 'wipe' && now - state.battle.started >= (reducedMotion.matches ? 150 : 650)) {
      state.battle.phase = 'intro'; updatePrompt();
    }
    if (heldDirection && now - lastStep >= 145) step(heldDirection);
    if (now - lastFrame >= 80) { render(canvas, state, now, stepAt, reducedMotion.matches); if (!state.boot && !state.battle) updatePrompt(); lastFrame = now; }
  }
  requestAnimationFrame(frame);
}
updateLocation(); updatePrompt();
render(canvas, state, performance.now(), stepAt, reducedMotion.matches);
requestAnimationFrame(frame);
