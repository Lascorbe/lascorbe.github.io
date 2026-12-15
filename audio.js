// Original 16-bar miniature, synthesized locally. Nothing plays before opt-in.
const tune = [76, null, 79, 83, 81, 79, 76, 74, 72, null, 76, 79, 78, 76, 74, null,
  76, 79, 84, 83, 81, null, 79, 76, 74, 76, 79, 78, 76, 74, 72, null];
const bass = [48, 48, 53, 53, 55, 55, 48, 55];
export class PocketAudio {
  constructor() { this.enabled = false; this.context = null; this.timer = null; this.beat = 0; }
  async toggle() {
    if (this.enabled) { this.stop(); return false; }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    this.context ||= new AudioContext();
    await this.context.resume();
    if (this.context.state !== 'running') return false;
    this.enabled = true;
    this.beat = 0;
    this.tick();
    this.timer = setInterval(() => this.tick(), 230);
    return true;
  }
  note(midi, duration, volume = 0.025, type = 'square') {
    if (!this.enabled || !this.context || midi === null) return;
    const oscillator = this.context.createOscillator(), gain = this.context.createGain();
    const now = this.context.currentTime;
    oscillator.type = type;
    oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain); gain.connect(this.context.destination);
    oscillator.start(now); oscillator.stop(now + duration + 0.02);
  }
  tick() {
    if (document.hidden) return;
    this.note(tune[this.beat % tune.length], 0.17);
    if (this.beat % 4 === 0) this.note(bass[(this.beat / 4) % bass.length], 0.7, 0.035, 'triangle');
    this.beat++;
  }
  effect(kind) {
    if (kind === 'discover') { this.note(79, 0.15, 0.04); setTimeout(() => this.note(84, 0.25, 0.035), 100); }
    else if (kind === 'door') this.note(60, 0.18, 0.025, 'triangle');
    else this.note(88, 0.04, 0.009, 'triangle');
  }
  stop() { this.enabled = false; clearInterval(this.timer); this.timer = null; this.context?.suspend(); }
}
