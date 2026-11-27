// ============================================================
// RiskType — Chill Café Jazz Background Music (Web Audio API)
// Authentic Swing Walking Bass + Rhodes Comping + Brushed Ride
// ============================================================

class ChillJazzPlayer {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.noiseBuffer = null;
    this.isPlaying = false;
    this.isMuted = false;
    this.hasUserInteracted = false;
    this.loopTimer = null;
    this.barIndex = 0;

    // 84 BPM relaxed lounge jazz tempo
    this.bpm = 84;
    this.beatSec = 60 / this.bpm; // ~0.714s per beat
    this.swingRatio = 0.64;       // classic lazy jazz swing feel

    // 8-bar Jazz Standard progression in F Major (ii - V - I - VI)
    this.bars = [
      {
        // Bar 1: Gm9
        bass: [98.00, 116.54, 146.83, 138.59], // G2 - Bb2 - D3 - Db3 (chromatic walk)
        chord: [233.08, 293.66, 349.23, 440.00], // Bb3, D4, F4, A4
        melody: [
          { beat: 0.5, freq: 523.25, dur: 0.65 },
          { beat: 1.64, freq: 587.33, dur: 0.45 },
          { beat: 2.5, freq: 659.25, dur: 0.9 }
        ]
      },
      {
        // Bar 2: C13
        bass: [130.81, 146.83, 164.81, 174.61], // C3 - D3 - E3 - F3
        chord: [233.08, 293.66, 329.63, 440.00], // Bb3, D4, E4, A4
        melody: [
          { beat: 0.64, freq: 587.33, dur: 0.55 },
          { beat: 2.0, freq: 523.25, dur: 0.85 }
        ]
      },
      {
        // Bar 3: Fmaj9
        bass: [87.31, 110.00, 130.81, 146.83], // F2 - A2 - C3 - D3
        chord: [220.00, 261.63, 329.63, 392.00], // A3, C4, E4, G4
        melody: [
          { beat: 0.0, freq: 440.00, dur: 1.1 },
          { beat: 2.64, freq: 523.25, dur: 0.7 }
        ]
      },
      {
        // Bar 4: D9 (turnaround)
        bass: [146.83, 130.81, 110.00, 103.83], // D3 - C3 - A2 - Ab2
        chord: [246.94, 261.63, 329.63, 369.99], // B3, C4, E4, F#4
        melody: [
          { beat: 1.0, freq: 493.88, dur: 0.75 },
          { beat: 2.64, freq: 440.00, dur: 0.85 }
        ]
      },
      {
        // Bar 5: Gm9
        bass: [98.00, 110.00, 116.54, 123.47], // G2 - A2 - Bb2 - B2
        chord: [233.08, 293.66, 349.23, 440.00],
        melody: [
          { beat: 0.0, freq: 587.33, dur: 0.8 },
          { beat: 1.64, freq: 523.25, dur: 0.55 },
          { beat: 2.64, freq: 440.00, dur: 0.9 }
        ]
      },
      {
        // Bar 6: C9
        bass: [130.81, 116.54, 98.00, 110.00], // C3 - Bb2 - G2 - A2
        chord: [233.08, 293.66, 329.63, 392.00],
        melody: [
          { beat: 0.64, freq: 466.16, dur: 0.65 }, // tasteful Bb blue note
          { beat: 2.0, freq: 440.00, dur: 0.7 },
          { beat: 3.0, freq: 392.00, dur: 0.65 }
        ]
      },
      {
        // Bar 7: Am7 -> D7alt
        bass: [110.00, 130.81, 146.83, 155.56], // A2 - C3 - D3 - Eb3
        chord: [261.63, 311.13, 349.23, 392.00], // warm passing color
        melody: [
          { beat: 0.5, freq: 523.25, dur: 0.9 },
          { beat: 2.5, freq: 493.88, dur: 0.85 }
        ]
      },
      {
        // Bar 8: Fmaj9 (resolve & breathe)
        bass: [87.31, 130.81, 110.00, 92.50], // F2 - C3 - A2 - F#2 (walk to G2)
        chord: [220.00, 261.63, 329.63, 392.00],
        melody: [
          { beat: 0.0, freq: 523.25, dur: 1.5 }
        ]
      }
    ];
  }

  initContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.isMuted ? 0 : 0.16;

    // Warm master low-pass to give cozy café acoustic vibe
    this.masterFilter = this.ctx.createBiquadFilter();
    this.masterFilter.type = 'lowpass';
    this.masterFilter.frequency.value = 2400;
    this.masterFilter.Q.value = 0.5;

    this.masterFilter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    // Pre-generate short white noise buffer for soft jazz brush ride cymbal
    const bufLen = Math.floor(this.ctx.sampleRate * 0.25);
    this.noiseBuffer = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  // Upright Walking Bass (warm plucked acoustic tone)
  playBass(freq, startTime, duration) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, startTime);
    filter.frequency.exponentialRampToValueAtTime(190, startTime + duration * 0.8);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.32, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.14, startTime + duration * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.96);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterFilter);

    osc.start(startTime);
    sub.start(startTime);
    osc.stop(startTime + duration + 0.04);
    sub.stop(startTime + duration + 0.04);
  }

  // Warm Jazz Rhodes Electric Piano note
  playRhodes(freq, startTime, duration, volume = 0.1) {
    if (!this.ctx) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const harmGain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    // Soft bell-like 2nd harmonic (Rhodes tine)
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    harmGain.gain.setValueAtTime(volume * 0.28, startTime);
    harmGain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.min(0.45, duration));

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(volume * 0.45, startTime + duration * 0.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(gain);
    osc2.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(this.masterFilter);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  // Soft Jazz Brush Ride Cymbal ("tsst ... tsst-a")
  playBrush(startTime, accent = false) {
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = accent ? 6200 : 5200;
    filter.Q.value = 1.8;

    const gain = this.ctx.createGain();
    const peak = accent ? 0.042 : 0.024;
    const decay = accent ? 0.14 : 0.085;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    src.start(startTime);
    src.stop(startTime + decay + 0.02);
  }

  playChordVoicing(notes, startTime, duration, volume = 0.085) {
    notes.forEach((freq, i) => {
      // Gentle human piano roll (25ms between fingers)
      this.playRhodes(freq, startTime + i * 0.024, duration, volume);
    });
  }

  scheduleBar() {
    if (!this.isPlaying || !this.ctx) return;
    const now = this.ctx.currentTime + 0.06;
    const b = this.beatSec;
    const bar = this.bars[this.barIndex % this.bars.length];

    // 1. Walking Upright Bass on every beat (1, 2, 3, 4)
    bar.bass.forEach((freq, beatIdx) => {
      this.playBass(freq, now + beatIdx * b, b * 0.94);
    });

    // 2. Swing Jazz Comping Chords (Beat 1 + syncopated "and" of Beat 2)
    this.playChordVoicing(bar.chord, now, b * 1.35, 0.082);
    this.playChordVoicing(bar.chord, now + (1 + this.swingRatio) * b, b * 1.45, 0.068);
    // Occasional gentle pickup chord on the "and" of Beat 4
    if (this.barIndex % 2 === 1) {
      this.playChordVoicing(bar.chord, now + (3 + this.swingRatio) * b, b * 0.55, 0.048);
    }

    // 3. Soft Brushed Jazz Ride Swing Pattern: 1, 2, 2-a, 3, 4, 4-a
    this.playBrush(now + 0 * b, true);
    this.playBrush(now + 1 * b, false);
    this.playBrush(now + (1 + this.swingRatio) * b, false);
    this.playBrush(now + 2 * b, true);
    this.playBrush(now + 3 * b, false);
    this.playBrush(now + (3 + this.swingRatio) * b, false);

    // 4. Delicate Jazz Lounge Rhodes Melody
    bar.melody.forEach((m) => {
      this.playRhodes(m.freq, now + m.beat * b, m.dur * b, 0.062);
    });

    this.barIndex = (this.barIndex + 1) % this.bars.length;
    this.loopTimer = setTimeout(() => this.scheduleBar(), 4 * b * 1000);
  }

  start() {
    this.initContext();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.isPlaying) {
      this.isPlaying = true;
      this.scheduleBar();
    }
    this.updateGain();
  }

  updateGain() {
    if (!this.ctx || !this.masterGain) return;
    const target = this.isMuted ? 0 : 0.16;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
  }

  toggleMute() {
    this.hasUserInteracted = true;
    if (!this.isPlaying) {
      this.isMuted = false;
      this.start();
    } else {
      this.isMuted = !this.isMuted;
      this.updateGain();
    }
    return !this.isMuted;
  }

  startOnFirstInteraction() {
    if (this.hasUserInteracted) return;
    this.hasUserInteracted = true;
    if (!this.isMuted) {
      this.start();
    }
  }
}

window.chillAudio = new ChillJazzPlayer();
