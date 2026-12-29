// ============================================================================
// REAL AUDIO ENGINE - Música multi-instrumento con reverb, auto-ducking,
// cantos realistas de aves y efectos foley naturales (Web Audio API)
// ============================================================================

const RealAudio = (() => {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let reverbNode = null;
  let reverbWetGain = null;
  let noiseBuffer = null;

  let isMusicPlaying = false;
  let isDucking = false;
  let currentStyle = "sabana";
  let schedulerTimer = null;
  let nextNoteTime = 0;
  let currentStep = 0;

  // Real royalty-free MP3 music tracks (Kevin MacLeod — incompetech.com, CC BY 4.0)
  const MP3_TRACKS = {
    sabana: "./music-sabana.mp3",
    aventura: "./music-aventura.mp3",
    bosque: "./music-bosque.mp3",
    alegre: "./music-alegre.mp3"
  };
  let mp3Audio = null;
  let mp3Active = false;
  let mp3VolTimer = null;

  function ensureMp3Element() {
    if (!mp3Audio) {
      mp3Audio = new Audio();
      mp3Audio.loop = true;
      mp3Audio.preload = "none";
      mp3Audio.volume = 0.36;
    }
    return mp3Audio;
  }

  function fadeMp3Volume(targetVol) {
    if (!mp3Audio) return;
    if (mp3VolTimer) clearInterval(mp3VolTimer);
    mp3VolTimer = setInterval(() => {
      if (!mp3Audio) { clearInterval(mp3VolTimer); return; }
      const diff = targetVol - mp3Audio.volume;
      if (Math.abs(diff) < 0.015) {
        mp3Audio.volume = Math.max(0, Math.min(1, targetVol));
        clearInterval(mp3VolTimer);
        mp3VolTimer = null;
      } else {
        mp3Audio.volume = Math.max(0, Math.min(1, mp3Audio.volume + diff * 0.25));
      }
    }, 35);
  }

  function init() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioCtx();

    // Master chain: Compressor -> Destination (warm, never clipping on classroom speakers)
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, ctx.currentTime);
    compressor.knee.setValueAtTime(18, ctx.currentTime);
    compressor.ratio.setValueAtTime(4, ctx.currentTime);
    compressor.attack.setValueAtTime(0.005, ctx.currentTime);
    compressor.release.setValueAtTime(0.2, ctx.currentTime);

    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.88, ctx.currentTime);

    musicGain = ctx.createGain();
    musicGain.gain.setValueAtTime(0.42, ctx.currentTime);

    sfxGain = ctx.createGain();
    sfxGain.gain.setValueAtTime(0.72, ctx.currentTime);

    // Procedural Studio Hall Reverb impulse response (warm 1.6s tail)
    reverbNode = ctx.createConvolver();
    reverbNode.buffer = createImpulseResponse(ctx, 1.5, 2.4);
    reverbWetGain = ctx.createGain();
    reverbWetGain.gain.setValueAtTime(0.26, ctx.currentTime);

    // Routing
    musicGain.connect(masterGain);
    musicGain.connect(reverbNode);
    sfxGain.connect(masterGain);
    sfxGain.connect(reverbNode);
    reverbNode.connect(reverbWetGain);
    reverbWetGain.connect(masterGain);
    masterGain.connect(compressor);
    compressor.connect(ctx.destination);

    // Pre-generate white/pink noise buffer for realistic wind, feathers, applause, percussion
    noiseBuffer = createNoiseBuffer(ctx, 2.0);
    return ctx;
  }

  function createImpulseResponse(audioCtx, duration, decay) {
    const rate = audioCtx.sampleRate;
    const len = Math.floor(rate * duration);
    const impulse = audioCtx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        data[i] = (Math.random() * 2 - 1) * env;
      }
    }
    return impulse;
  }

  function createNoiseBuffer(audioCtx, duration) {
    const len = Math.floor(audioCtx.sampleRate * duration);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      // Soft pink-ish tilt for natural organic texture
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.8));
    }
    return buf;
  }

  function setDucking(duck) {
    isDucking = duck;
    if (mp3Audio && mp3Active) {
      fadeMp3Volume(duck ? 0.11 : 0.36);
    }
    if (!ctx || !musicGain) return;
    const target = duck ? 0.14 : 0.42;
    const now = ctx.currentTime;
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setTargetAtTime(target, now, 0.15);
  }

  // ==========================================================================
  // SYNTHESIZED ACOUSTIC INSTRUMENTS (for rich realistic music)
  // ==========================================================================

  // 1. Acoustic Grand Piano (additive harmonics + soft felt hammer transient)
  function playPianoNote(freq, time, dur, vel = 0.22, dest = musicGain) {
    if (!freq || freq <= 0) return;
    const noteGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.min(5200, freq * 6.5), time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.8), time + dur * 0.9);

    noteGain.gain.setValueAtTime(0.0001, time);
    noteGain.gain.linearRampToValueAtTime(vel, time + 0.012);
    noteGain.gain.exponentialRampToValueAtTime(vel * 0.45, time + Math.min(0.22, dur * 0.35));
    noteGain.gain.exponentialRampToValueAtTime(0.0005, time + dur);

    // Fundamental + 2nd + 3rd harmonic for warm acoustic resonance
    const harmonics = [
      { mult: 1, amp: 1.0, type: "triangle" },
      { mult: 2, amp: 0.35, type: "sine" },
      { mult: 3, amp: 0.14, type: "sine" }
    ];
    harmonics.forEach(h => {
      const osc = ctx.createOscillator();
      const hg = ctx.createGain();
      osc.type = h.type;
      osc.frequency.setValueAtTime(freq * h.mult, time);
      hg.gain.setValueAtTime(h.amp, time);
      osc.connect(hg);
      hg.connect(filter);
      osc.start(time);
      osc.stop(time + dur + 0.04);
    });

    filter.connect(noteGain);
    noteGain.connect(dest);
  }

  // 2. Warm Orchestral Strings Pad (detuned sawtooth pair + lush lowpass swell)
  function playStringsPad(freqs, time, dur, vel = 0.09, dest = musicGain) {
    const padGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1150, time);
    filter.Q.setValueAtTime(0.8, time);

    padGain.gain.setValueAtTime(0.0001, time);
    padGain.gain.linearRampToValueAtTime(vel, time + Math.min(0.32, dur * 0.35));
    padGain.gain.setValueAtTime(vel * 0.85, time + dur * 0.72);
    padGain.gain.exponentialRampToValueAtTime(0.0005, time + dur);

    freqs.forEach(freq => {
      [-5, 5].forEach(detune => {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, time);
        osc.detune.setValueAtTime(detune, time);
        osc.connect(filter);
        osc.start(time);
        osc.stop(time + dur + 0.05);
      });
    });

    filter.connect(padGain);
    padGain.connect(dest);
  }

  // 3. Noble French Horn / Brass Lead (for Aventura Jurásica)
  function playFrenchHorn(freq, time, dur, vel = 0.18, dest = musicGain) {
    if (!freq || freq <= 0) return;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, time);
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 0.5, time); // subtle sub octave warmth

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(freq * 1.4, time);
    filter.frequency.exponentialRampToValueAtTime(freq * 4.2, time + 0.14);
    filter.frequency.exponentialRampToValueAtTime(freq * 2.1, time + dur);
    filter.Q.setValueAtTime(1.4, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vel, time + 0.09);
    gain.gain.setValueAtTime(vel * 0.85, time + dur * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.0006, time + dur);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.28, time);
    osc.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(time);
    osc2.start(time);
    osc.stop(time + dur + 0.05);
    osc2.stop(time + dur + 0.05);
  }

  // 4. Wooden Marimba / Kalimba (for Bosque & Arcade)
  function playMarimba(freq, time, dur, vel = 0.22, dest = musicGain) {
    if (!freq || freq <= 0) return;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const otGain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, time);

    // Classic marimba 4th harmonic resonance that decays fast
    overtone.type = "sine";
    overtone.frequency.setValueAtTime(freq * 4, time);
    otGain.gain.setValueAtTime(vel * 0.28, time);
    otGain.gain.exponentialRampToValueAtTime(0.0005, time + 0.065);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vel, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0005, time + Math.min(dur, 0.52));

    osc.connect(gain);
    overtone.connect(otGain);
    otGain.connect(gain);
    gain.connect(dest);

    osc.start(time);
    overtone.start(time);
    osc.stop(time + dur + 0.03);
    overtone.stop(time + 0.08);
  }

  // 5. Breathy Woodland Flute (for Bosque Suave)
  function playFlute(freq, time, dur, vel = 0.14, dest = musicGain) {
    if (!freq || freq <= 0) return;
    const osc = ctx.createOscillator();
    const vib = ctx.createOscillator();
    const vibGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, time);

    vib.frequency.setValueAtTime(5.2, time);
    vibGain.gain.setValueAtTime(freq * 0.012, time);
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    // Soft breath air noise
    const breath = ctx.createBufferSource();
    breath.buffer = noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(freq * 2, time);
    bp.Q.setValueAtTime(3.5, time);
    const bGain = ctx.createGain();
    bGain.gain.setValueAtTime(0.0001, time);
    bGain.gain.linearRampToValueAtTime(vel * 0.16, time + 0.07);
    bGain.gain.exponentialRampToValueAtTime(0.0005, time + dur);
    breath.connect(bp);
    bp.connect(bGain);
    bGain.connect(dest);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vel, time + 0.09);
    gain.gain.setValueAtTime(vel * 0.85, time + dur * 0.72);
    gain.gain.exponentialRampToValueAtTime(0.0005, time + dur);

    osc.connect(gain);
    gain.connect(dest);

    osc.start(time);
    vib.start(time);
    breath.start(time);
    osc.stop(time + dur + 0.04);
    vib.stop(time + dur + 0.04);
    breath.stop(time + dur + 0.04);
  }

  // 6. Plucked Acoustic Harp / Guitar Bass
  function playHarpPluck(freq, time, dur, vel = 0.18, dest = musicGain) {
    if (!freq || freq <= 0) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(freq * 5, time);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.4, time + dur);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vel, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0005, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  // 7. Soft Orchestral Timpani / Kick & Crisp Shaker Percussion
  function playSoftPerc(type, time, vel = 0.16, dest = musicGain) {
    if (type === "timpani" || type === "kick") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const startF = type === "timpani" ? 116.54 : 135;
      const endF = type === "timpani" ? 78 : 48;
      osc.frequency.setValueAtTime(startF, time);
      osc.frequency.exponentialRampToValueAtTime(endF, time + 0.14);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vel, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0006, time + 0.28);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(time);
      osc.stop(time + 0.3);
    } else if (type === "shaker") {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(5200, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vel * 0.45, time + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0005, time + 0.055);
      src.connect(hp);
      hp.connect(gain);
      gain.connect(dest);
      src.start(time);
      src.stop(time + 0.06);
    }
  }

  // ==========================================================================
  // 4 RICH MULTI-INSTRUMENT MUSICAL ARRANGEMENTS
  // ==========================================================================
  const THEMES = {
    // 1. Aventura Jurásica: Epic French Horn + Strings Pad + Harp + Soft Timpani
    jurasica: {
      stepDur: 0.44,
      length: 32,
      melody: [
        466.16, 440.00, 466.16, 0,  349.23, 311.13, 0, 0,
        466.16, 440.00, 466.16, 0,  349.23, 311.13, 0, 0,
        466.16, 440.00, 523.25, 523.25, 587.33, 0, 466.16, 0,
        622.25, 587.33, 466.16, 392.00, 349.23, 0, 0, 0
      ],
      bass: [
        116.54, 0, 174.61, 0,  155.56, 0, 116.54, 0,
        116.54, 0, 174.61, 0,  155.56, 0, 116.54, 0,
        116.54, 0, 130.81, 0,  146.83, 0, 116.54, 0,
        155.56, 0, 146.83, 0,  174.61, 0, 116.54, 0
      ],
      chords: {
        0: [233.08, 293.66, 349.23],
        4: [196.00, 233.08, 311.13],
        8: [233.08, 293.66, 349.23],
        12: [196.00, 233.08, 311.13],
        16: [233.08, 293.66, 349.23],
        20: [220.00, 293.66, 349.23],
        24: [196.00, 233.08, 311.13],
        28: [174.61, 220.00, 261.63]
      },
      scheduleStep(step, time) {
        const d = this.stepDur;
        const m = this.melody[step];
        const b = this.bass[step];
        if (m) playFrenchHorn(m, time, d * 1.45, 0.16);
        if (b) playHarpPluck(b, time, d * 1.6, 0.18);
        if (this.chords[step]) playStringsPad(this.chords[step], time, d * 3.8, 0.075);
        if (step % 4 === 0) playSoftPerc("timpani", time, 0.14);
        if (step % 2 === 1 && m) playHarpPluck(m * 0.5, time, d * 0.9, 0.08);
      }
    },

    // 2. Bosque Suave: Woodland Flute + Acoustic Harp + Soft Marimba + Distant Bird Chirps
    bosque: {
      stepDur: 0.52,
      length: 16,
      melody: [
        392.00, 440.00, 523.25, 440.00,
        392.00, 329.63, 293.66, 0,
        329.63, 392.00, 440.00, 523.25,
        587.33, 523.25, 440.00, 0
      ],
      arp: [
        261.63, 329.63, 392.00, 329.63,
        220.00, 261.63, 329.63, 261.63,
        174.61, 220.00, 261.63, 220.00,
        196.00, 246.94, 293.66, 246.94
      ],
      chords: {
        0: [130.81, 196.00, 261.63],
        4: [110.00, 164.81, 220.00],
        8: [174.61, 220.00, 261.63],
        12: [196.00, 246.94, 293.66]
      },
      scheduleStep(step, time) {
        const d = this.stepDur;
        const m = this.melody[step];
        const a = this.arp[step];
        if (m) playFlute(m, time, d * 1.35, 0.12);
        if (a) playHarpPluck(a, time, d * 1.4, 0.13);
        if (this.chords[step]) playStringsPad(this.chords[step], time, d * 3.8, 0.055);
        // Subtle organic forest bird chirp every ~8 steps
        if (step === 7 || step === 15) {
          scheduleSubtleForestBird(time + 0.12);
        }
      }
    },

    // 3. Arcade Alegre: Bouncy Marimba + Piano Chords + Groovy Bass + Soft Beat
    arcade: {
      stepDur: 0.28,
      length: 16,
      melody: [
        523.25, 0, 659.25, 587.33,
        523.25, 440.00, 392.00, 0,
        440.00, 523.25, 659.25, 783.99,
        659.25, 587.33, 523.25, 0
      ],
      bass: [
        130.81, 0, 196.00, 0,
        146.83, 0, 196.00, 0,
        174.61, 0, 220.00, 0,
        196.00, 0, 130.81, 0
      ],
      scheduleStep(step, time) {
        const d = this.stepDur;
        const m = this.melody[step];
        const b = this.bass[step];
        if (m) playMarimba(m, time, d * 1.25, 0.21);
        if (b) playHarpPluck(b, time, d * 1.3, 0.19);
        if (step % 4 === 0) playSoftPerc("kick", time, 0.16);
        if (step % 2 === 1) playSoftPerc("shaker", time, 0.11);
        if (step === 0) playPianoNote(261.63, time, d * 3.5, 0.11);
        if (step === 8) playPianoNote(349.23, time, d * 3.5, 0.11);
      }
    },

    // 4. Piano Tranquilo: Expressive Acoustic Grand Piano Arpeggios & Warm Harmony
    piano: {
      stepDur: 0.56,
      length: 16,
      melody: [
        329.63, 392.00, 493.88, 392.00,
        293.66, 349.23, 440.00, 349.23,
        261.63, 329.63, 392.00, 523.25,
        493.88, 392.00, 329.63, 0
      ],
      bass: [
        164.81, 0, 246.94, 0,
        146.83, 0, 220.00, 0,
        130.81, 0, 196.00, 0,
        196.00, 0, 146.83, 0
      ],
      scheduleStep(step, time) {
        const d = this.stepDur;
        const m = this.melody[step];
        const b = this.bass[step];
        if (m) playPianoNote(m, time, d * 1.85, 0.18);
        if (b) playPianoNote(b, time, d * 2.4, 0.16);
      }
    }
  };

  function scheduleSubtleForestBird(time) {
    if (!ctx) return;
    const base = 2400 + Math.random() * 900;
    for (let i = 0; i < 2; i++) {
      const t = time + i * 0.11;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 1.32, t + 0.05);
      osc.frequency.exponentialRampToValueAtTime(base * 0.92, t + 0.09);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.032, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0004, t + 0.095);
      osc.connect(g);
      g.connect(musicGain);
      osc.start(t);
      osc.stop(t + 0.1);
    }
  }

  function runScheduler() {
    if (!isMusicPlaying || !ctx) return;
    const theme = THEMES[currentStyle] || THEMES.jurasica;
    const lookahead = 0.18;
    while (nextNoteTime < ctx.currentTime + lookahead) {
      if (!window.isGamePaused) {
        theme.scheduleStep(currentStep % theme.length, nextNoteTime);
        currentStep = (currentStep + 1) % theme.length;
      }
      nextNoteTime += theme.stepDur;
    }
  }

  function startSynthFallback() {
    init();
    if (schedulerTimer) return;
    nextNoteTime = ctx.currentTime + 0.06;
    schedulerTimer = setInterval(runScheduler, 50);
  }

  function startMusic() {
    init();
    if (isMusicPlaying) return;
    isMusicPlaying = true;
    const btn = document.getElementById("music-btn");
    if (btn) btn.innerText = "🎵 Música: ON";

    const trackUrl = MP3_TRACKS[currentStyle] || MP3_TRACKS.sabana;
    const el = ensureMp3Element();
    if (!el.src || !el.src.endsWith(trackUrl.replace("./", ""))) {
      el.src = trackUrl;
    }
    el.volume = isDucking ? 0.11 : 0.36;
    mp3Active = true;
    const p = el.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        mp3Active = false;
        if (isMusicPlaying) startSynthFallback();
      });
    }
  }

  function stopMusic() {
    isMusicPlaying = false;
    mp3Active = false;
    if (mp3Audio) {
      try { mp3Audio.pause(); } catch (e) {}
    }
    if (schedulerTimer) {
      clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
    const btn = document.getElementById("music-btn");
    if (btn) btn.innerText = "🎵 Música: OFF";
  }

  function toggleMusic() {
    if (isMusicPlaying) stopMusic();
    else startMusic();
  }

  function setStyle(style) {
    currentStyle = MP3_TRACKS[style] ? style : "sabana";
    currentStep = 0;
    if (isMusicPlaying) {
      if (schedulerTimer) { clearInterval(schedulerTimer); schedulerTimer = null; }
      const el = ensureMp3Element();
      el.src = MP3_TRACKS[currentStyle];
      el.volume = isDucking ? 0.11 : 0.36;
      mp3Active = true;
      const p = el.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          mp3Active = false;
          if (isMusicPlaying) startSynthFallback();
        });
      }
    }
  }

  // ==========================================================================
  // REALISTIC FOLEY, NATURE & BIRD SOUND EFFECTS
  // ==========================================================================

  // Realistic wooden roulette peg tick
  function playRoulettePeg(speedRatio = 1) {
    init();
    const now = ctx.currentTime;
    // Crisp wooden knock (bandpass noise + resonant wood body)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    const pitch = 520 + speedRatio * 260 + (Math.random() - 0.5) * 40;
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.032);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.045);

    const click = ctx.createBufferSource();
    click.buffer = noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1900, now);
    bp.Q.setValueAtTime(2.5, now);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.22, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
    click.connect(bp);
    bp.connect(cg);
    cg.connect(sfxGain);
    click.start(now);
    click.stop(now + 0.02);
  }

  // Warm joyful celebration fanfare (Glockenspiel + Harp + Shimmer)
  function playVictoryChime() {
    init();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => {
      const t = now + i * 0.065;
      playMarimba(f, t, 0.55, 0.28, sfxGain);
      playPianoNote(f * 0.5, t, 0.7, 0.16, sfxGain);
    });
    if (typeof window.burstConfetti === "function") window.burstConfetti();
  }

  // Gentle soft wooden error sound (friendly for 5-year-olds, never harsh)
  function playSoftError() {
    init();
    const now = ctx.currentTime;
    [250, 185].forEach((f, i) => {
      const t = now + i * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.78, t + 0.13);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  // Realistic cloud thunder puff / soft explosion
  function playCloudPop() {
    init();
    const now = ctx.currentTime;
    // Soft low rumble + airy cloud puff
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.28);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.32);

    const puff = ctx.createBufferSource();
    puff.buffer = noiseBuffer;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(950, now);
    lp.frequency.exponentialRampToValueAtTime(180, now + 0.26);
    const pg = ctx.createGain();
    pg.gain.setValueAtTime(0.3, now);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    puff.connect(lp);
    lp.connect(pg);
    pg.connect(sfxGain);
    puff.start(now);
    puff.stop(now + 0.3);
  }

  // Realistic soft wing flap whoosh
  function playWingFlap(pitch = 1.0) {
    init();
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(340 * pitch, now);
    bp.frequency.exponentialRampToValueAtTime(760 * pitch, now + 0.06);
    bp.frequency.exponentialRampToValueAtTime(260 * pitch, now + 0.14);
    bp.Q.setValueAtTime(1.4, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(sfxGain);
    src.start(now);
    src.stop(now + 0.17);
  }

  // Classic crisp Pac-Man / Comecocos chomp + pollen pickup
  let chompToggle = false;
  function playPollenChomp() {
    init();
    const now = ctx.currentTime;
    chompToggle = !chompToggle;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    const f1 = chompToggle ? 360 : 480;
    const f2 = chompToggle ? 590 : 320;
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(f2, now + 0.065);
    g.gain.setValueAtTime(0.15, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  // Sparkling nectar flower sip
  function playNectarSip() {
    init();
    const now = ctx.currentTime;
    [659.25, 880, 1174.66].forEach((f, i) => {
      playMarimba(f, now + i * 0.045, 0.35, 0.25, sfxGain);
    });
  }

  // Super-Flower Power-Up sound!
  function playPowerUp() {
    init();
    const now = ctx.currentTime;
    [440, 554.37, 659.25, 880, 1108.73, 1318.51].forEach((f, i) => {
      playPianoNote(f, now + i * 0.045, 0.38, 0.24, sfxGain);
    });
  }

  // Scaring / eating a blue Comecocos chaser!
  function playChaserZap() {
    init();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(1240, now + 0.16);
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  // Cute field mouse squeak when owl catches it
  function playMouseSqueak() {
    init();
    const now = ctx.currentTime;
    [0, 0.09].forEach(offset => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1900, t);
      osc.frequency.exponentialRampToValueAtTime(2900, t + 0.035);
      osc.frequency.exponentialRampToValueAtTime(1600, t + 0.075);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(t);
      osc.stop(t + 0.085);
    });
  }

  // Musical step chime (e.g., for syllables, card finds)
  function playStepChime(stepIdx = 0) {
    init();
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const f = scale[stepIdx % scale.length];
    playMarimba(f, ctx.currentTime, 0.35, 0.26, sfxGain);
  }

  // ==========================================================================
  // REALISTIC SPECIES BIRD CALLS (for Museum & Games!)
  // ==========================================================================
  function playBirdCall(species = "canario") {
    init();
    const now = ctx.currentTime;

    if (species === "buho" || species === "lechuza") {
      // Resonant nocturnal "Hoo - Hoooo" owl hoot
      const hoots = species === "buho"
        ? [{ t: 0, dur: 0.26, f1: 370, f2: 340 }, { t: 0.38, dur: 0.52, f1: 355, f2: 300 }]
        : [{ t: 0, dur: 0.35, f1: 580, f2: 490 }, { t: 0.44, dur: 0.45, f1: 540, f2: 440 }];
      hoots.forEach(h => {
        const osc = ctx.createOscillator();
        const vib = ctx.createOscillator();
        const vg = ctx.createGain();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(h.f1, now + h.t);
        osc.frequency.exponentialRampToValueAtTime(h.f2, now + h.t + h.dur);
        vib.frequency.setValueAtTime(6.2, now + h.t);
        vg.gain.setValueAtTime(6, now + h.t);
        vib.connect(vg);
        vg.connect(osc.frequency);
        g.gain.setValueAtTime(0.001, now + h.t);
        g.gain.linearRampToValueAtTime(0.28, now + h.t + 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + h.t + h.dur);
        osc.connect(g);
        g.connect(sfxGain);
        osc.start(now + h.t);
        vib.start(now + h.t);
        osc.stop(now + h.t + h.dur + 0.03);
        vib.stop(now + h.t + h.dur + 0.03);
      });
      return;
    }

    if (species === "aguila" || species === "halcon" || species === "buitre") {
      // Soaring raptor cry with FM grit
      const osc = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modG = ctx.createGain();
      const bp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(2200, now);
      osc.frequency.exponentialRampToValueAtTime(2850, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(1450, now + 0.65);
      mod.frequency.setValueAtTime(42, now);
      modG.gain.setValueAtTime(95, now);
      mod.connect(modG);
      modG.connect(osc.frequency);
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(2300, now);
      bp.Q.setValueAtTime(2.6, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.22, now + 0.07);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      osc.connect(bp);
      bp.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      mod.start(now);
      osc.stop(now + 0.75);
      mod.stop(now + 0.75);
      return;
    }

    if (species === "colibri") {
      // Soft humming wing buzz + tiny high chirps
      const buzz = ctx.createOscillator();
      const bg = ctx.createGain();
      buzz.type = "triangle";
      buzz.frequency.setValueAtTime(86, now);
      bg.gain.setValueAtTime(0.001, now);
      bg.gain.linearRampToValueAtTime(0.16, now + 0.08);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      buzz.connect(bg);
      bg.connect(sfxGain);
      buzz.start(now);
      buzz.stop(now + 0.48);

      [0.06, 0.16, 0.28].forEach(off => {
        const c = ctx.createOscillator();
        const cg = ctx.createGain();
        c.type = "sine";
        c.frequency.setValueAtTime(3400, now + off);
        c.frequency.exponentialRampToValueAtTime(4400, now + off + 0.04);
        cg.gain.setValueAtTime(0.001, now + off);
        cg.gain.linearRampToValueAtTime(0.12, now + off + 0.012);
        cg.gain.exponentialRampToValueAtTime(0.001, now + off + 0.06);
        c.connect(cg);
        cg.connect(sfxGain);
        c.start(now + off);
        c.stop(now + off + 0.065);
      });
      return;
    }

    if (species === "ciguena") {
      // Authentic stork bill-clattering ("crotoreo")!
      for (let i = 0; i < 7; i++) {
        const t = now + i * 0.072;
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1450 + (i % 2) * 180, t);
        bp.Q.setValueAtTime(5, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.32, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
        src.connect(bp);
        bp.connect(g);
        g.connect(sfxGain);
        src.start(t);
        src.stop(t + 0.036);
      }
      return;
    }

    if (species === "pato" || species === "cisne" || species === "flamenco" || species === "pelicano") {
      // Waterfowl quack / honk formant
      [0, 0.22].forEach(off => {
        const t = now + off;
        const osc = ctx.createOscillator();
        const bp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = "sawtooth";
        const base = species === "pato" ? 310 : 420;
        osc.frequency.setValueAtTime(base, t);
        osc.frequency.exponentialRampToValueAtTime(base * 0.72, t + 0.16);
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1150, t);
        bp.frequency.exponentialRampToValueAtTime(680, t + 0.16);
        bp.Q.setValueAtTime(3.2, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.28, t + 0.025);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
        osc.connect(bp);
        bp.connect(g);
        g.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.18);
      });
      return;
    }

    if (species === "loro" || species === "tucan" || species === "pavoreal" || species === "cuervo" || species === "gaviota") {
      // Tropical squawk / gull cry
      const osc = ctx.createOscillator();
      const bp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      const startF = species === "cuervo" ? 520 : 980;
      osc.frequency.setValueAtTime(startF, now);
      osc.frequency.exponentialRampToValueAtTime(startF * 1.45, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(startF * 0.85, now + 0.34);
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1600, now);
      bp.Q.setValueAtTime(2.2, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.22, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(bp);
      bp.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.38);
      return;
    }

    if (species === "carpintero") {
      // Realistic woodpecker rapid tree-trunk drumming!
      for (let i = 0; i < 8; i++) {
        const t = now + i * 0.052;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(640 + (i % 2) * 80, t);
        osc.frequency.exponentialRampToValueAtTime(190, t + 0.028);
        g.gain.setValueAtTime(0.32, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
        osc.connect(g);
        g.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.04);
      }
      return;
    }

    if (species === "abubilla") {
      // Distinctive hoopoe "oop-oop-oop" call!
      [0, 0.19, 0.38].forEach(off => {
        const t = now + off;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(510, t);
        osc.frequency.exponentialRampToValueAtTime(430, t + 0.13);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.24, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        osc.connect(g);
        g.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.15);
      });
      return;
    }

    // Default: Cheerful melodic songbird trill (canario, jilguero, golondrina, paloma, petirrojo, martin, abejaruco)
    const freqs = species === "martin" ? [3200, 3600, 3100, 3800]
      : species === "petirrojo" ? [2600, 3200, 2900, 3500, 2700]
      : [2200, 2750, 2400, 3100, 2600];
    freqs.forEach((f, i) => {
      const t = now + i * 0.085;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.22, t + 0.04);
      osc.frequency.exponentialRampToValueAtTime(f * 0.94, t + 0.075);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.15, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(t);
      osc.stop(t + 0.085);
    });
  }

  // Platformer & Memory Game SFX (Mario/Sonic-style joyful crisp sounds)
  function playJump() {
    init();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.14);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  function playDoubleJump() {
    init();
    playWingFlap(1.3);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(460, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  function playCoinRing() {
    init();
    const now = ctx.currentTime;
    playMarimba(987.77, now, 0.22, 0.26, sfxGain);
    playMarimba(1318.51, now + 0.055, 0.36, 0.28, sfxGain);
  }

  function playMysteryBlock() {
    init();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      playPianoNote(f, now + i * 0.045, 0.32, 0.24, sfxGain);
    });
  }

  function playBounceMushroom() {
    init();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.22);
    g.gain.setValueAtTime(0.3, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  function playSpeedBoost() {
    init();
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(450, now);
    bp.frequency.exponentialRampToValueAtTime(2600, now + 0.28);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    src.connect(bp);
    bp.connect(g);
    g.connect(sfxGain);
    src.start(now);
    src.stop(now + 0.34);
    playMarimba(880, now, 0.25, 0.2, sfxGain);
    playMarimba(1174.66, now + 0.07, 0.3, 0.22, sfxGain);
  }

  function playCardFlip() {
    init();
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.setValueAtTime(1800, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    src.connect(hp);
    hp.connect(g);
    g.connect(sfxGain);
    src.start(now);
    src.stop(now + 0.07);
  }

  return {
    init,
    startMusic,
    stopMusic,
    toggleMusic,
    setStyle,
    setDucking,
    isMusicActive: () => isMusicPlaying,
    playRoulettePeg,
    playVictoryChime,
    playSoftError,
    playCloudPop,
    playWingFlap,
    playPollenChomp,
    playNectarSip,
    playPowerUp,
    playChaserZap,
    playMouseSqueak,
    playStepChime,
    playBirdCall,
    playJump,
    playDoubleJump,
    playCoinRing,
    playMysteryBlock,
    playBounceMushroom,
    playSpeedBoost,
    playCardFlip
  };
})();
