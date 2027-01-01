// Every sound is generated with Web Audio, so there are no audio files to download.
const GameSound = (function () {
  const STORAGE_KEY = 'pocket-games-sound';
  const VOLUME = 2;
  const COMBO_TIME = 0.7;
  const COMBO_LIMIT = 12;
  const COMBO_STEP = 1.06;
  const MIN_INTERVALS = { eat: 0.045, sand: 0.06, bump: 0.12 };
  const SOUNDS = {
    eat: function (start, step) {
      const pitch = 330 * Math.pow(COMBO_STEP, step);
      tone({ start: start, from: pitch, to: pitch * 1.7, time: 0.09, volume: 0.22 });
    },
    grow: function (start) {
      tone({ start: start, from: 523, time: 0.1, volume: 0.16, type: 'triangle' });
      tone({ start: start + 0.08, from: 784, time: 0.18, volume: 0.16, type: 'triangle' });
    },
    bomb: function (start) {
      noise({ start: start, from: 900, to: 80, time: 0.4, volume: 0.6 });
      tone({ start: start, from: 150, to: 40, time: 0.35, volume: 0.5 });
    },
    stuck: function (start) {
      tone({ start: start, from: 240, to: 110, time: 0.22, volume: 0.25, type: 'triangle' });
    },
    release: function (start) {
      tone({ start: start, from: 180, to: 620, time: 0.14, volume: 0.25 });
    },
    sand: function (start) {
      noise({ start: start, from: 3200, to: 2400, time: 0.09, volume: 0.16, filter: 'bandpass' });
    },
    drive: function (start) {
      tone({ start: start, from: 90, to: 190, time: 0.3, volume: 0.16, type: 'sawtooth', cutoff: 700 });
      noise({ start: start, from: 500, to: 1100, time: 0.28, volume: 0.1 });
    },
    full: function (start) {
      tone({ start: start, from: 880, time: 0.12, volume: 0.16, type: 'triangle' });
      tone({ start: start + 0.07, from: 1319, time: 0.24, volume: 0.14, type: 'triangle' });
      noise({ start: start + 0.05, from: 500, to: 2200, time: 0.3, volume: 0.07, filter: 'bandpass' });
    },
    bump: function (start) {
      tone({ start: start, from: 170, to: 80, time: 0.12, volume: 0.35 });
      noise({ start: start, from: 700, to: 200, time: 0.08, volume: 0.18 });
    },
    denied: function (start) {
      tone({ start: start, from: 220, time: 0.09, volume: 0.18, type: 'triangle' });
      tone({ start: start + 0.11, from: 185, time: 0.14, volume: 0.18, type: 'triangle' });
    },
    booster: function (start) {
      [523, 659, 880].forEach(function (pitch, index) {
        tone({ start: start + index * 0.06, from: pitch, time: 0.12, volume: 0.14, type: 'triangle' });
      });
    },
    undo: function (start) {
      tone({ start: start, from: 760, to: 260, time: 0.26, volume: 0.2 });
    },
    reveal: function (start) {
      tone({ start: start, from: 988, time: 0.08, volume: 0.1, type: 'triangle' });
      tone({ start: start + 0.06, from: 1480, time: 0.16, volume: 0.1, type: 'triangle' });
    },
    star: function (start, step) {
      tone({ start: start, from: 784 * Math.pow(1.19, step), time: 0.3, volume: 0.2, type: 'triangle' });
    },
    complete: function (start) {
      [523, 659, 784, 1047].forEach(function (pitch, index) {
        tone({ start: start + index * 0.1, from: pitch, time: index === 3 ? 0.5 : 0.16, volume: 0.2, type: 'triangle' });
      });
    },
    lost: function (start) {
      [392, 330, 262].forEach(function (pitch, index) {
        tone({ start: start + index * 0.16, from: pitch, time: index === 2 ? 0.45 : 0.18, volume: 0.2, type: 'triangle' });
      });
    }
  };

  const buttons = document.querySelectorAll('.sound-toggle');
  const lastPlayed = {};
  let enabled = readStored(STORAGE_KEY) !== false;
  let context = null;
  let output = null;
  let noiseBuffer = null;
  let combo = 0;

  // iOS only starts or restarts audio from a touch.
  ['pointerdown', 'pointerup', 'touchend', 'click'].forEach(function (name) {
    document.addEventListener(name, unlock, { capture: true, passive: true });
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && context && context.state === 'running') {
      context.suspend().catch(ignore);
    }
  });
  buttons.forEach(function (button) {
    button.addEventListener('click', toggle);
  });
  updateButtons();

  return { play: play };

  function unlock() {
    if (!enabled) {
      return;
    }
    if (!context) {
      createContext();
    }
    if (context && context.state !== 'running') {
      context.resume().catch(ignore);
    }
  }

  function createContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }
    // Ambient audio respects the silent switch and keeps the user's music playing.
    if (navigator.audioSession) {
      navigator.audioSession.type = 'ambient';
    }
    context = new AudioContextClass();
    const limiter = context.createDynamicsCompressor();
    output = context.createGain();
    output.gain.value = VOLUME;
    output.connect(limiter);
    limiter.connect(context.destination);

    noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let index = 0; index < samples.length; index++) {
      samples[index] = Math.random() * 2 - 1;
    }
  }

  function play(name, step) {
    if (!enabled || !context || context.state !== 'running') {
      return;
    }
    const now = context.currentTime;
    const elapsed = name in lastPlayed ? now - lastPlayed[name] : Infinity;
    if (elapsed < (MIN_INTERVALS[name] || 0)) {
      return;
    }
    lastPlayed[name] = now;
    if (name === 'eat') {
      combo = elapsed < COMBO_TIME ? Math.min(COMBO_LIMIT, combo + 1) : 0;
      step = combo;
    }
    SOUNDS[name](now, step || 0);
  }

  function tone(options) {
    const oscillator = context.createOscillator();
    const end = options.start + options.time;
    oscillator.type = options.type || 'sine';
    oscillator.frequency.setValueAtTime(options.from, options.start);
    oscillator.frequency.exponentialRampToValueAtTime(options.to || options.from, end);
    if (options.cutoff) {
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = options.cutoff;
      oscillator.connect(filter);
      connectEnvelope(filter, options);
    } else {
      connectEnvelope(oscillator, options);
    }
    oscillator.start(options.start);
    oscillator.stop(end + 0.02);
  }

  function noise(options) {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const end = options.start + options.time;
    source.buffer = noiseBuffer;
    filter.type = options.filter || 'lowpass';
    filter.frequency.setValueAtTime(options.from, options.start);
    filter.frequency.exponentialRampToValueAtTime(options.to, end);
    source.connect(filter);
    connectEnvelope(filter, options);
    source.start(options.start, Math.random() * 0.5);
    source.stop(end + 0.02);
  }

  function connectEnvelope(node, options) {
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, options.start);
    gain.gain.exponentialRampToValueAtTime(options.volume, options.start + Math.min(0.012, options.time * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, options.start + options.time);
    node.connect(gain);
    gain.connect(output);
  }

  function toggle() {
    enabled = !enabled;
    writeStored(STORAGE_KEY, enabled);
    updateButtons();
    if (enabled) {
      unlock();
    }
  }

  function updateButtons() {
    buttons.forEach(function (button) {
      button.textContent = enabled ? 'Sound: On' : 'Sound: Off';
      button.setAttribute('aria-pressed', String(enabled));
    });
  }

  function ignore() {
    return null;
  }
})();
