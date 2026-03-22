import { INITIAL_VALUES, SOUND } from "./constants.js";

class Visualizer {
  constructor() {
    this.array = [];
    this.speed = 5;
    this.length = INITIAL_VALUES.SIZE;
    this.container = null;
    this.statusElement = null;
    this.isRunning = false;
    this.activeSortName = null;
    this.soundEnabled = SOUND.ENABLED;

    this.audioContext = null;
    this.audioReady = false;
    this.lastToneAt = 0;
  }

  initialize(containerId) {
    this.container = document.getElementById(containerId);
    this.statusElement = document.getElementById("statusText");

    this.updateSpeed(INITIAL_VALUES.SPEED);
    this.generateArray();
    this.setupSoundControl();
    this.setupAudio();
    this.setupAudioUnlock();
    this.updateStatus("Ready for launch");
  }

  setupAudio() {
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) {
      return;
    }

    this.audioContext = new AudioContextCtor();
  }

  setupSoundControl() {
    const toggle = document.getElementById("soundToggle");
    if (!toggle) {
      return;
    }

    toggle.checked = this.soundEnabled;
    toggle.addEventListener("change", async (event) => {
      this.soundEnabled = event.target.checked;

      if (this.soundEnabled) {
        const ready = await this.forceAudioReady();
        if (ready) {
          this.playStepTone((INITIAL_VALUES.MIN_HEIGHT + INITIAL_VALUES.MAX_HEIGHT) / 2);
        }
      }
    });
  }

  setupAudioUnlock() {
    const unlockAudio = async () => {
      await this.forceAudioReady();
    };

    window.addEventListener("pointerdown", unlockAudio, { once: true });
    window.addEventListener("keydown", unlockAudio, { once: true });
  }

  async forceAudioReady() {
    if (!this.audioContext) {
      return false;
    }

    if (this.audioContext.state === "suspended") {
      try {
        await this.audioContext.resume();
      } catch {
        this.audioReady = false;
        return false;
      }
    }

    this.audioReady = this.audioContext.state === "running";
    return this.audioReady;
  }

  getSpeedNormalized() {
    const minSpeed = 1;
    const maxSpeed = 220;
    const clamped = Math.max(minSpeed, Math.min(maxSpeed, this.speed));
    return 1 - (clamped - minSpeed) / (maxSpeed - minSpeed);
  }

  getToneGapMs() {
    const speedNormalized = this.getSpeedNormalized();
    return (
      SOUND.MIN_GAP_MS_SLOW -
      speedNormalized * (SOUND.MIN_GAP_MS_SLOW - SOUND.MIN_GAP_MS_FAST)
    );
  }

  getFrequency(value) {
    const valueRange = INITIAL_VALUES.MAX_HEIGHT - INITIAL_VALUES.MIN_HEIGHT;
    const valueNormalized = Math.max(
      0,
      Math.min(1, (value - INITIAL_VALUES.MIN_HEIGHT) / valueRange),
    );

    const speedNormalized = this.getSpeedNormalized();

    return (
      SOUND.MIN_FREQ +
      valueNormalized * (SOUND.MAX_FREQ - SOUND.MIN_FREQ) +
      speedNormalized * SOUND.SPEED_FREQ_BOOST
    );
  }

  playStepTone(value) {
    if (!this.soundEnabled || !this.audioReady || !this.audioContext) {
      return;
    }

    const nowMs = performance.now();
    if (nowMs - this.lastToneAt < this.getToneGapMs()) {
      return;
    }

    const now = this.audioContext.currentTime;
    const speedNormalized = this.getSpeedNormalized();
    const frequency = this.getFrequency(value);
    const gainTarget =
      SOUND.MIN_GAIN + speedNormalized * (SOUND.MAX_GAIN - SOUND.MIN_GAIN);

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = SOUND.WAVEFORM;
    oscillator.frequency.setValueAtTime(frequency, now);

    gainNode.gain.setValueAtTime(SOUND.SILENT_GAIN, now);
    gainNode.gain.linearRampToValueAtTime(gainTarget, now + SOUND.ATTACK);
    gainNode.gain.exponentialRampToValueAtTime(SOUND.SILENT_GAIN, now + SOUND.DECAY);

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + SOUND.DECAY + 0.005);

    this.lastToneAt = nowMs;
  }

  playCompletionTone() {
    if (!this.soundEnabled || !this.audioReady || !this.audioContext) {
      return;
    }

    const startAt = this.audioContext.currentTime + 0.01;

    SOUND.COMPLETE_NOTES.forEach((frequency, index) => {
      const noteStart = startAt + index * SOUND.COMPLETE_NOTE_GAP;
      const noteEnd = noteStart + SOUND.COMPLETE_NOTE_DURATION;

      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, noteStart);

      gainNode.gain.setValueAtTime(SOUND.SILENT_GAIN, noteStart);
      gainNode.gain.linearRampToValueAtTime(SOUND.COMPLETE_GAIN, noteStart + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(SOUND.SILENT_GAIN, noteEnd);

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.start(noteStart);
      oscillator.stop(noteEnd + 0.01);
    });
  }

  generateArray() {
    this.array = [];
    this.container.innerHTML = "";
    this.container.style.setProperty("--bar-count", String(this.length));
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < this.length; i++) {
      const value =
        Math.floor(
          Math.random() *
            (INITIAL_VALUES.MAX_HEIGHT - INITIAL_VALUES.MIN_HEIGHT + 1),
        ) + INITIAL_VALUES.MIN_HEIGHT;
      this.array.push(value);
      fragment.appendChild(this.createBar(value));
    }

    this.container.appendChild(fragment);
  }

  createBar(height) {
    const element = document.createElement("div");
    element.style.height = `${height}%`;
    return element;
  }

  async delay(soundValue = INITIAL_VALUES.MIN_HEIGHT) {
    return new Promise((resolve) =>
      setTimeout(() => {
        this.playStepTone(soundValue);
        return resolve();
      }, this.speed),
    );
  }

  updateSpeed(value) {
    const minSpeed = 1;
    const maxSpeed = 220;
    const normalizedValue = value / 5000;
    const a = minSpeed;
    const b = Math.log(maxSpeed / minSpeed);
    this.speed = a * Math.exp(b * normalizedValue);
  }

  updateSize(value) {
    if (this.isRunning) {
      return;
    }

    this.length = value;
    this.generateArray();
    this.updateStatus(`Array resized to ${value} bars`);
  }

  updateBar(index, height) {
    if (this.container.children[index]) {
      this.container.children[index].style.height = `${height}%`;
    }
  }

  updateBarColor(index, color) {
    if (this.container.children[index]) {
      this.container.children[index].style.backgroundColor = color;
    }
  }

  async swap(i, j) {
    if (!this.container || i === j) {
      return;
    }

    const bars = this.container.children;
    const barA = bars[i];
    const barB = bars[j];

    if (!barA || !barB) {
      return;
    }

    const firstA = barA.getBoundingClientRect();
    const firstB = barB.getBoundingClientRect();

    [this.array[i], this.array[j]] = [this.array[j], this.array[i]];

    const placeholder = document.createElement("span");
    this.container.replaceChild(placeholder, barA);
    this.container.replaceChild(barA, barB);
    this.container.replaceChild(barB, placeholder);

    const lastA = barA.getBoundingClientRect();
    const lastB = barB.getBoundingClientRect();

    const deltaXA = firstA.left - lastA.left;
    const deltaXB = firstB.left - lastB.left;

    const duration = Math.max(24, Math.min(140, this.speed * 0.6));

    barA.style.transition = "none";
    barB.style.transition = "none";
    barA.style.transform = `translateX(${deltaXA}px)`;
    barB.style.transform = `translateX(${deltaXB}px)`;

    requestAnimationFrame(() => {
      barA.style.transition = `transform ${duration}ms ease`;
      barB.style.transition = `transform ${duration}ms ease`;
      barA.style.transform = "translateX(0)";
      barB.style.transform = "translateX(0)";
    });

    this.playStepTone((this.array[i] + this.array[j]) / 2);
  }

  beginSort(algorithmName) {
    if (this.isRunning) {
      return false;
    }

    this.isRunning = true;
    this.activeSortName = algorithmName;
    this.setControlsDisabled(true);
    this.updateStatus(`Running ${algorithmName}...`);

    if (this.soundEnabled) {
      this.forceAudioReady();
    }

    return true;
  }

  finishSort(algorithmName) {
    if (this.activeSortName !== algorithmName) {
      return;
    }

    const finished = this.isRunning;
    this.isRunning = false;
    this.activeSortName = null;
    this.setControlsDisabled(false);
    if (finished) {
      this.playCompletionTone();
    }
    this.updateStatus(
      finished ? `${algorithmName} complete` : `${algorithmName} interrupted`,
    );
  }

  markAllSorted() {
    for (let i = 0; i < this.array.length; i++) {
      this.updateBarColor(i, "var(--bar-sorted)");
    }
  }

  setControlsDisabled(disabled) {
    const controlIds = [
      "bubble-sort",
      "insertion-sort",
      "quick-sort",
      "merge-sort",
      "heap-sort",
      "selection-sort",
      "shell-sort",
      "sizeRange",
      "speedRange",
      "soundToggle",
    ];

    controlIds.forEach((id) => {
      const element = document.getElementById(id);
      if (element) {
        element.disabled = disabled;
      }
    });

    if (this.container) {
      this.container.setAttribute("aria-busy", disabled ? "true" : "false");
    }
  }

  updateStatus(message) {
    if (this.statusElement) {
      this.statusElement.textContent = message;
    }
  }

  reset() {
    this.isRunning = false;
    this.activeSortName = null;
    this.setControlsDisabled(false);
    this.generateArray();
    this.updateStatus("Array reset. Ready for launch");
  }
}

export const visualizer = new Visualizer();
