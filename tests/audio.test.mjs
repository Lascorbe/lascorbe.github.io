import test from 'node:test';
import assert from 'node:assert/strict';
import { PocketAudio } from '../audio.js';

function setup(t, { sessionSupported = true, sessionThrows = false, legacy = false } = {}) {
  const calls = [];
  let sessionType = 'auto';
  const session = {
    get type() { return sessionType; },
    set type(value) { if (sessionThrows) throw new Error('Unsupported'); sessionType = value; }
  };
  class AudioContext {
    constructor() { this.state = 'suspended'; this.sampleRate = 44100; this.currentTime = 0; this.destination = {}; calls.push('context'); }
    resume() {
      calls.push('resume');
      return Promise.resolve().then(() => { this.state = 'running'; });
    }
    suspend() { this.state = 'suspended'; calls.push('suspend'); return Promise.resolve(); }
    createBuffer() { return {}; }
    createBufferSource() {
      return { connect() {}, disconnect() {}, start() { calls.push('prime'); } };
    }
    createOscillator() {
      return { frequency: {}, connect() {}, start() { calls.push('tone'); }, stop() {} };
    }
    createGain() {
      return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} };
    }
  }
  for (const [key, value] of Object.entries({
    window: { [legacy ? 'webkitAudioContext' : 'AudioContext']: AudioContext },
    navigator: sessionSupported ? { audioSession: session } : {}, document: { hidden: false }
  })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => { if (original) Object.defineProperty(globalThis, key, original); else delete globalThis[key]; });
  }
  t.mock.method(globalThis, 'setInterval', () => { calls.push('timer'); return 1; });
  t.mock.method(globalThis, 'clearInterval', () => { calls.push('clear'); });
  return { audio: new PocketAudio(), calls, session };
}

test('sound remains opt-in and a tap starts the unlock buffer synchronously', async t => {
  const { audio, calls, session } = setup(t);
  await audio.resume();
  assert.deepEqual(calls, []);
  assert.equal(session.type, 'auto');
  const enabling = audio.toggle();
  assert.equal(session.type, 'playback');
  assert.deepEqual(calls, ['context', 'resume', 'prime'], 'unlock must start before the first await yields');
  assert.equal(audio.enabled, false);
  assert.equal(await enabling, true);
  assert.equal(audio.context.state, 'running');
  assert.ok(calls.includes('tone'), 'the boot screen gives audible sound-on feedback');
  assert.ok(!calls.includes('timer'), 'music waits for the boot animation');
});

test('interrupted audio recovers, but muting cannot be undone by later gestures', async t => {
  const { audio, calls, session } = setup(t);
  audio.booting = false;
  await audio.toggle();
  assert.ok(calls.includes('timer'));
  const tones = calls.filter(c => c === 'tone').length;
  audio.context.state = 'interrupted';
  audio.tick();
  assert.equal(calls.filter(c => c === 'tone').length, tones, 'do not queue sounds into an interrupted context');
  const recovering = audio.resume();
  assert.equal(calls.at(-1), 'prime', 'recovery is also bound to the new gesture');
  await recovering;
  audio.tick();
  assert.ok(calls.filter(c => c === 'tone').length > tones);
  assert.equal(await audio.toggle(), false);
  assert.equal(session.type, 'auto');
  assert.equal(audio.timer, null);
  const resumes = calls.filter(c => c === 'resume').length;
  await audio.resume();
  audio.tick();
  assert.equal(audio.enabled, false);
  assert.equal(audio.context.state, 'suspended');
  assert.equal(calls.filter(c => c === 'resume').length, resumes);
});

test('audio works without AudioSession support, including prefixed Web Audio', async t => {
  const { audio } = setup(t, { sessionSupported: false, legacy: true });
  assert.equal(await audio.toggle(), true);
  assert.equal(audio.context.state, 'running');
});

test('an unsupported AudioSession setter cannot prevent sound', async t => {
  const { audio } = setup(t, { sessionThrows: true });
  assert.equal(await audio.toggle(), true);
  assert.equal(await audio.toggle(), false);
});
