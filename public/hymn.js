/**
 * Gentle Instrumental Hymn & Celestial Chime Synthesizer (Web Audio API)
 * Zero external audio dependencies — works offline and online.
 */
(function (global) {
  const NOTE_FREQS = {
    C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00
  };

  const HYMNS = {
    amazing_grace: {
      title: 'Amazing Grace (Chimes)',
      bpm: 72,
      // [note, beats, optional chord]
      sequence: [
        ['C4', 1, ['F3', 'A3', 'C4']],
        ['F4', 2, ['F3', 'A3', 'C4']], ['A4', 0.5, null], ['F4', 0.5, null],
        ['A4', 2, ['Bb3', 'D4', 'F4']], ['G4', 1, null],
        ['F4', 2, ['F3', 'A3', 'C4']], ['D4', 1, null],
        ['C4', 2, ['C3', 'G3', 'Bb3']], ['C4', 1, null],
        ['F4', 2, ['F3', 'A3', 'C4']], ['A4', 0.5, null], ['F4', 0.5, null],
        ['A4', 2, ['D3', 'F3', 'A3']], ['G4', 1, null],
        ['C5', 3, ['C3', 'E3', 'G3']],
        ['C5', 1, ['F3', 'A3', 'C4']],
        ['A4', 2, ['F3', 'A3', 'C4']], ['C5', 0.5, null], ['A4', 0.5, null],
        ['F4', 2, ['Bb3', 'D4', 'F4']], ['C4', 1, null],
        ['D4', 2, ['D3', 'F3', 'A3']], ['F4', 0.5, null], ['D4', 0.5, null],
        ['C4', 2, ['C3', 'G3', 'Bb3']], ['C4', 1, null],
        ['F4', 2, ['F3', 'A3', 'C4']], ['A4', 0.5, null], ['F4', 0.5, null],
        ['A4', 2, ['C3', 'E3', 'G3']], ['G4', 1, null],
        ['F4', 3, ['F3', 'A3', 'C4']],
        [null, 1.5, null]
      ]
    },
    it_is_well: {
      title: 'It Is Well With My Soul (Pad)',
      bpm: 66,
      sequence: [
        ['G4', 1, ['C3', 'E3', 'G3']],
        ['G4', 2, ['C3', 'E3', 'G3']], ['F4', 1, null], ['E4', 1, null],
        ['E4', 2, ['A3', 'C4', 'E4']], ['D4', 1, null], ['E4', 1, null],
        ['F4', 2, ['F3', 'A3', 'C4']], ['A4', 1, null], ['G4', 1, null],
        ['F4', 2, ['G3', 'B3', 'D4']], ['E4', 2, null],
        ['G4', 1, ['C3', 'E3', 'G3']],
        ['C5', 2, ['C3', 'E3', 'G3']], ['B4', 1, null], ['A4', 1, null],
        ['A4', 2, ['F3', 'A3', 'C4']], ['G4', 1, null], ['F4', 1, null],
        ['E4', 2, ['G3', 'C4', 'E4']], ['D4', 2, ['G3', 'B3', 'D4']],
        ['C4', 3, ['C3', 'E3', 'G3']],
        [null, 1.5, null]
      ]
    }
  };

  class HymnPlayer {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.isPlaying = false;
      this.currentHymnKey = 'amazing_grace';
      this.stepIndex = 0;
      this.timerId = null;
      this.volume = 0.28;
      this.onStateChange = null;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0001;

        const lowpass = this.ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 2100;
        this.masterGain.connect(lowpass);
        lowpass.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return true;
    }

    playChimeNote(freq, durationSec) {
      if (!this.ctx || !freq) return;
      const now = this.ctx.currentTime;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now);

      const harmonicGain = this.ctx.createGain();
      harmonicGain.gain.setValueAtTime(0.14, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.24, now + 0.045);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + Math.max(durationSec * 1.35, 0.8));

      osc1.connect(noteGain);
      osc2.connect(harmonicGain);
      harmonicGain.connect(noteGain);
      noteGain.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      const stopAt = now + Math.max(durationSec * 1.4, 0.9);
      osc1.stop(stopAt);
      osc2.stop(stopAt);
    }

    playPadChord(notes, durationSec) {
      if (!this.ctx || !notes || !notes.length) return;
      const now = this.ctx.currentTime;
      notes.forEach((n) => {
        const freq = NOTE_FREQS[n];
        if (!freq) return;
        const osc = this.ctx.createOscillator();
        const padGain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        padGain.gain.setValueAtTime(0.0001, now);
        padGain.gain.linearRampToValueAtTime(0.055, now + 0.35);
        padGain.gain.exponentialRampToValueAtTime(0.001, now + durationSec + 0.6);

        osc.connect(padGain);
        padGain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + durationSec + 0.7);
      });
    }

    scheduleNext() {
      if (!this.isPlaying) return;
      const hymn = HYMNS[this.currentHymnKey] || HYMNS.amazing_grace;
      const step = hymn.sequence[this.stepIndex % hymn.sequence.length];
      const [note, beats, chord] = step;
      const beatSec = 60 / hymn.bpm;
      const durationSec = beats * beatSec;

      if (note && NOTE_FREQS[note]) {
        this.playChimeNote(NOTE_FREQS[note], durationSec);
      }
      if (chord) {
        this.playPadChord(chord, durationSec * 1.8);
      }

      this.stepIndex = (this.stepIndex + 1) % hymn.sequence.length;
      this.timerId = global.setTimeout(() => this.scheduleNext(), durationSec * 1000);
    }

    start() {
      if (!this.ensureContext()) return false;
      if (this.isPlaying) return true;
      this.isPlaying = true;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.8);
      this.scheduleNext();
      if (this.onStateChange) this.onStateChange(this.getState());
      return true;
    }

    pause() {
      if (!this.isPlaying) return;
      this.isPlaying = false;
      if (this.timerId) {
        global.clearTimeout(this.timerId);
        this.timerId = null;
      }
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      }
      if (this.onStateChange) this.onStateChange(this.getState());
    }

    toggle() {
      if (this.isPlaying) {
        this.pause();
      } else {
        this.start();
      }
      return this.isPlaying;
    }

    setHymn(key) {
      if (!HYMNS[key]) return;
      this.currentHymnKey = key;
      this.stepIndex = 0;
      if (this.isPlaying) {
        if (this.timerId) global.clearTimeout(this.timerId);
        this.scheduleNext();
      }
      if (this.onStateChange) this.onStateChange(this.getState());
    }

    setVolume(val) {
      this.volume = Math.max(0.05, Math.min(0.6, Number(val) || 0.28));
      if (this.ctx && this.masterGain && this.isPlaying) {
        this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.1);
      }
    }

    getState() {
      return {
        isPlaying: this.isPlaying,
        currentHymnKey: this.currentHymnKey,
        title: (HYMNS[this.currentHymnKey] || HYMNS.amazing_grace).title
      };
    }
  }

  global.HymnPlayer = new HymnPlayer();
})(window);
