// A simple synthesizer to avoid external assets dependencies
class SoundFX {
  ctx: AudioContext | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
  }

  private playTone(freq: number, type: OscillatorType, duration: number, vol: number = 0.1) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  hover() {
    this.playTone(400, 'square', 0.05, 0.05);
  }

  click() {
    this.playTone(800, 'square', 0.1, 0.1);
  }

  success() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.playTone(600, 'sine', 0.1, 0.1);
    setTimeout(() => this.playTone(800, 'sine', 0.1, 0.1), 100);
    setTimeout(() => this.playTone(1200, 'square', 0.3, 0.1), 200);
  }

  levelUp() {
    if (!this.ctx) return;
    [440, 554, 659, 880, 1108, 1318].forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 'sawtooth', 0.3, 0.1), i * 100);
    });
  }
}

export const sfx = new SoundFX();