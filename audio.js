// Original synthesized miniatures: no recordings, samples, or covers.
export const records = [
  { title: 'Afterglow', artist: 'Ben Böhmer mood', speed: 240, melody: [76,null,79,83,81,79,76,74,72,null,76,79,78,76,74,null,76,79,84,83,81,null,79,76,74,76,79,78,76,74,72,null], bass: [48,48,53,53,55,55,48,55] },
  { title: 'Again, tomorrow', artist: 'Fred again.. mood', speed: 175, melody: [79,79,null,74,81,null,79,86,null,83,81,null,79,74,76,null,79,null,86,86,83,81,null,79,74,76,null,81,79,null,74,null], bass: [43,43,50,50,48,48,46,50] },
  { title: 'Moss & morning', artist: 'Christian Löffler mood', speed: 310, melody: [72,null,null,79,74,null,75,null,null,82,null,79,75,null,74,null,72,null,67,null,74,null,null,75,79,null,77,null,75,null,70,null], bass: [36,36,44,44,39,39,46,43] }
];
const battleTune = { speed: 125, melody: [64,67,71,76,75,71,67,63,64,69,72,76,79,76,72,69], bass: [40,40,41,43] };
export class PocketAudio {
  constructor() { this.enabled = false; this.context = null; this.timer = null; this.beat = 0; this.record = 0; this.battling = false; this.booting = true; }
  async toggle() {
    if (this.enabled) { this.stop(); return false; }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    this.context ||= new AudioContext();
    await this.context.resume();
    if (this.context.state !== 'running') return false;
    this.enabled = true;
    this.schedule();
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
  schedule() {
    clearInterval(this.timer); this.beat = 0;
    if (!this.enabled || this.booting) return;
    this.tick(); this.timer = setInterval(() => this.tick(), (this.battling ? battleTune : records[this.record]).speed);
  }
  select(index) { this.record = index; this.schedule(); }
  setBattle(active) { this.battling = active; this.schedule(); }
  tick() {
    if (document.hidden) return;
    const song = this.battling ? battleTune : records[this.record];
    this.note(song.melody[this.beat % song.melody.length], song.speed / 1300, 0.023, this.record === 2 && !this.battling ? 'triangle' : 'square');
    if (this.beat % 4 === 0) this.note(song.bass[(this.beat / 4) % song.bass.length], 0.55, 0.035, 'triangle');
    if (this.record === 1 && this.beat % 4 === 2 && !this.battling) this.note(36, 0.06, 0.035, 'triangle');
    this.beat++;
  }
  effect(kind) {
    if (!this.enabled) return;
    if (kind === 'boot') { this.note(84, 0.11, 0.045); setTimeout(() => this.note(96, 0.45, 0.035), 130); }
    else if (kind === 'discover' || kind === 'pet') { this.note(79, 0.15, 0.035); setTimeout(() => this.note(84, 0.2, 0.025), 100); }
    else if (kind === 'door') this.note(60, 0.18, 0.025, 'triangle');
    else if (kind === 'hit') this.note(45, 0.2, 0.045, 'sawtooth');
    else this.note(88, 0.04, 0.009, 'triangle');
  }
  stop() { this.enabled = false; clearInterval(this.timer); this.timer = null; this.context?.suspend(); }
}
