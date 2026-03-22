export const INITIAL_VALUES = {
  SPEED: 2500,
  SIZE: 50,
  MIN_HEIGHT: 10,
  MAX_HEIGHT: 92,
};

export const COLORS = {
  DEFAULT: "var(--bar-default)",
  COMPARE: "var(--bar-compare)",
  SWAP: "var(--bar-swap)",
  SORTED: "var(--bar-sorted)",
};

export const SOUND = {
  ENABLED: true,
  WAVEFORM: "triangle",
  MIN_FREQ: 180,
  MAX_FREQ: 1100,
  SPEED_FREQ_BOOST: 160,
  MIN_GAIN: 0.03,
  MAX_GAIN: 0.12,
  ATTACK: 0.002,
  DECAY: 0.05,
  MIN_GAP_MS_FAST: 12,
  MIN_GAP_MS_SLOW: 36,
  SILENT_GAIN: 0.0001,
  COMPLETE_NOTES: [520, 660, 880],
  COMPLETE_NOTE_DURATION: 0.07,
  COMPLETE_NOTE_GAP: 0.05,
  COMPLETE_GAIN: 0.08,
};
