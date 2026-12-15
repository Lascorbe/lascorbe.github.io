import { entries, extras } from './content.js';
import { createState, move, nearby, maps } from './world.js';
import { render } from './render.js';
import { PocketAudio } from './audio.js';

const $ = id => document.getElementById(id);
const canvas = $('world'), dialog = $('story-dialog');
const state = createState(), audio = new PocketAudio();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const storageKey = 'lascorbe-field-notes-v1';
let found = new Set(), lastStep = 0, stepAt = -1000, toastTimer;
let heldDirection = null, pointerButton = null, lastFrame = 0, returnFocus = canvas;
const heldKeys = new Map();
try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(stored)) found = new Set(stored.filter(k => Object.hasOwn(entries, k)));
} catch { /* Private mode and corrupted saves must never stop the game. */ }

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify([...found])); } catch { /* Optional convenience only. */ }
}

function updateNotes() {
  $('progress-count').textContent = `${found.size} / 5`;
  document.querySelectorAll('[data-entry]').forEach(button => {
    const unlocked = found.has(button.dataset.entry);
    button.disabled = !unlocked;
    button.closest('li').classList.toggle('discovered', unlocked);
    button.querySelector('.note-state').textContent = unlocked ? '✓' : '?';
    button.title = unlocked ? 'Read this story again' : 'Find this story in the world';
  });
  $('collection-note').textContent = found.size === 5 ? 'All five stories found. Thanks for stopping by.' : found.size ? 'Your discoveries stay on this device.' : 'Find a story to keep it here.';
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
  if (key && Object.hasOwn(entries, key)) { found.add(key); save(); updateNotes(); }
  $('story-eyebrow').textContent = story.number ? `FIELD NOTE ${story.number} / 05${firstFind ? ' — DISCOVERED' : ''}` : 'A SMALL DISCOVERY';
  $('story-title').textContent = story.title;
  $('story-subtitle').textContent = story.subtitle || '';
  $('story-subtitle').hidden = !story.subtitle;
  $('story-body').replaceChildren(...story.paragraphs.map(text => { const p = document.createElement('p'); p.textContent = text; return p; }));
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
  canvas.setAttribute('aria-label', `${map.name}. Interactive pixel-art world. Arrow keys or WASD to move. Enter or Z to inspect.`);
}

function updatePrompt() {
  const target = nearby(state);
  const text = target ? target.name : state.map === 'bedroom' ? 'Look around. The stairs are in the bottom-right.' : state.map === 'downstairs' ? 'Make yourself at home. The front door is below.' : 'Take a wander. The town board is to the left.';
  if ($('interaction-prompt').textContent !== text) $('interaction-prompt').textContent = text;
}

function step(direction) {
  if (dialog.open) return;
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

function interact() {
  if (dialog.open) return;
  const target = nearby(state);
  if (target) showStory(entries[target.entry] || extras[target.entry], target.entry);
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
  } else if (key === 'b' || key === 'Escape') { event.preventDefault(); $('interaction-prompt').textContent = 'Try the computer, backpack, board, bookshelf, or radio.'; }
});
document.addEventListener('keyup', event => {
  heldKeys.delete(event.code);
  heldDirection = [...heldKeys.values()].at(-1) || (pointerButton?.dataset.direction ?? null);
});
window.addEventListener('blur', stopMoving);
document.addEventListener('visibilitychange', stopMoving);
document.addEventListener('focusout', event => { if (!event.relatedTarget || !canvas.closest('.game-section').contains(event.relatedTarget)) stopMoving(); });

// A held touch is game input, not a request for the browser's context menu.
document.querySelector('.console-controls').addEventListener('contextmenu', event => event.preventDefault());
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
$('back-button').addEventListener('click', () => {
  if (dialog.open) closeStory();
  else { stopMoving(); $('interaction-prompt').textContent = 'A hint: the workbench is at the top-left of your room.'; canvas.focus({ preventScroll: true }); }
});
canvas.addEventListener('pointerdown', () => canvas.focus({ preventScroll: true }));
$('explore-button').addEventListener('click', () => { canvas.focus({ preventScroll: true }); canvas.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'center' }); });

$('sound-button').addEventListener('click', async () => {
  try {
    const enabled = await audio.toggle();
    $('sound-button').setAttribute('aria-pressed', String(enabled));
    $('sound-button').replaceChildren();
    const note = document.createElement('span'); note.textContent = '♪'; note.setAttribute('aria-hidden', 'true');
    $('sound-button').append(note, enabled ? ' SOUND ON' : ' SOUND OFF');
  } catch { $('announcements').textContent = 'Audio is unavailable in this browser. The world is still fully playable.'; }
});

$('help-button').addEventListener('click', () => showStory({
  title: 'A little guide to getting lost', subtitle: 'There’s no wrong way to explore.',
  paragraphs: [
    'Click the world, then use the arrow keys or W / A / S / D to move. On your phone, hold the D-pad. Press Enter, Space, Z, or the round A button to inspect something nearby. Press B or Escape to close a story.',
    'Walk beside the computer, backpack on the bed, conference board, bookshelf, and radio to find five stories. An exclamation mark shows when something is ready to explore.',
    'The stairs in the bottom-right lead downstairs. The front door leads to town. You can return whenever you like.',
    'Sound starts off. Tap SOUND OFF to hear an original little tune. Your found stories are saved on this device. Prefer reading? Use “Just the words” in the header.'
  ]
}));
document.querySelectorAll('[data-entry]').forEach(button => button.addEventListener('click', () => showStory(entries[button.dataset.entry], button.dataset.entry)));

function frame(now) {
  if (!document.hidden && !dialog.open) {
    if (heldDirection && now - lastStep >= 145) step(heldDirection);
    if (now - lastFrame >= 80) { render(canvas, state, now, stepAt, reducedMotion.matches); lastFrame = now; }
  }
  requestAnimationFrame(frame);
}
updateNotes(); updateLocation(); updatePrompt();
render(canvas, state, 0, stepAt, reducedMotion.matches);
requestAnimationFrame(frame);
