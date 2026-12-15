// constants.js
// ─── Shared Constants (Engine Base) ──────────────────────────────────
const TILE_SIZE = 16;
const COLS = 30;
const ROWS = 32;
const CANVAS_WIDTH = COLS * TILE_SIZE;
const CANVAS_HEIGHT = ROWS * TILE_SIZE;

// Top Y boundary for player movement (restricted to bottom area)
const PLAYER_AREA_Y = ROWS * 0.75 * TILE_SIZE;

// General collision radius for p5.dist() checks
const COLLISION_RADIUS = 8;

// Global visual scale factor for sprite sheet entities (maps native pixel art to canvas)
const SPRITE_SCALE = 2;

// ─── Player & Bullet Settings ────────────────────────────────────────
const PLAYER_SPEED = 4;
const SHOOT_COOLDOWN_FRAMES = 10;
const BULLET_SPEED = -8;

// Mushroom
const MUSHROOM_PROBABILITY = 0.05;

// ─── Player Sprite Coordinates (source rectangles in sprite sheet) ───
const PLAYER_SPRITES = {
  idle:     { x: 4,  y: 7,  w: 7, h: 10 },
  shooting: { x: 21, y: 9,  w: 7, h: 8  },
  bullet:   { x: 24, y: 2,  w: 1, h: 6  },
};

// ─── Player Death Animation Sprites (disappearance sequence) ────────
const PLAYER_DEATH_SPRITES = [
  { x: 34,  y: 0, w: 16, h: 8 },
  { x: 51,  y: 0, w: 16, h: 8 },
  { x: 68,  y: 0, w: 16, h: 8 },
  { x: 85,  y: 0, w: 16, h: 8 },
  { x: 103, y: 0, w: 14, h: 7 },
  { x: 121, y: 0, w: 12, h: 7 },
  { x: 140, y: 0, w: 8,  h: 6 },
  { x: 158, y: 3, w: 5,  h: 3 }
];
const PLAYER_DEATH_FRAME_DELAY = 6;

const MUSHROOM_SPRITES = {
  life_4: { x: 68,  y: 81,  w: 8, h: 8 },
  life_3: { x: 77, y: 81,  w: 8, h: 8 },
  life_2: { x: 86, y: 81,  w: 8, h: 8 },
  destroyed:{ x: 95, y: 81,  w: 8, h: 8 },
};

const CENTIPEDE_SPRITES = {
  centipedeHead: { x:4, y: 18, w: 7, h:8},
  centipedeBodyA: { x:4, y: 36, w: 7, h:8},
  centipedeBodyB: { x:38, y: 36, w: 7, h:8},
  centipedeBodyC: { x:72, y: 36, w: 7, h:8},
  centipedeBodyD: { x:106, y: 36, w: 7, h:8},
};

// ─── Flea Sprite Coordinates & Settings ──────────────────────────────
const FLEA_SPRITES = [
  { x: 3,  y: 63, w: 9, h: 8 },
  { x: 20, y: 63, w: 9, h: 8 },
  { x: 37, y: 63, w: 9, h: 8 },
  { x: 54, y: 63, w: 9, h: 8 }
];

const FLEA_BASE_SPEED = 2;
const FLEA_FAST_SPEED = 4;
const FLEA_SPEED_THRESHOLD_SCORE = 60000;
const FLEA_HEALTH = 2;
const FLEA_ANIMATION_DELAY = 6;
const FLEA_POINTS = 200;
const FLEA_DROP_MUSHROOM_CHANCE = 0.25;
const FLEA_SPAWN_CHANCE_INITIAL = 0.0012; // Probabilidad reducida al inicio (~cada 12-14s a 60fps)
const FLEA_SPAWN_CHANCE_NORMAL = 0.003;   // Probabilidad en juego avanzado
const FLEA_INITIAL_SCORE_THRESHOLD = 3000; // Puntos requeridos para pasar de spawn inicial a normal
const FLEA_SPAWN_COOLDOWN_FRAMES = 300;   // Cooldown mínimo (~5s a 60fps) entre apariciones de pulgas

const SPIDER_SPRITES = {
  spiderA: {x:0, y:54, w:15, h:8},
  spiderB: {x:34, y:54, w:15, h:8},
  spiderC: {x:68, y:54, w:15, h:8},
}

const EXPLOSION_SPRITES = {
  explosionA: {x:72, y:63, w:8, h:8},
  explosionB: {x:106, y:63, w:8, h:8},
  explosionC: {x:140, y:63, w:8, h:8},
}

const PALETTE_OFFSETS = [
  { x: 0,   y: 0   }, // Nivel 1
  { x: 170, y: 0   }, // Nivel 2
  { x: 340, y: 0   }, // Nivel 3
  { x: 510, y: 0   }, // Nivel 4
  { x: 0,   y: 117 }, // Nivel 5
  { x: 170, y: 117 }, // Nivel 6
  { x: 340, y: 117 }, // Nivel 7
  { x: 510, y: 117 }, // Nivel 8
  { x: 0,   y: 234 }, // Nivel 9
  { x: 170, y: 234 }, // Nivel 10
  { x: 340, y: 234 }, // Nivel 11
  { x: 510, y: 234 }, // Nivel 12
  { x: 170,   y: 351 }, // Nivel 13
  { x: 340, y: 351 }  // Nivel 14
];

// Accent colors matched to each level's sprite palette in assets/sprite.png
const LEVEL_ACCENT_COLORS = [
  { primary: '#00ff66', secondary: '#ffffc1' }, // Nivel 1
  { primary: '#ff2ec4', secondary: '#ffc100' }, // Nivel 2
  { primary: '#00ffc0', secondary: '#ff3b3b' }, // Nivel 3
  { primary: '#00ffc0', secondary: '#ffc000' }, // Nivel 4
  { primary: '#00ffc1', secondary: '#ffff00' }, // Nivel 5
  { primary: '#00ffff', secondary: '#4d7cff' }, // Nivel 6
  { primary: '#00ff66', secondary: '#ffff00' }, // Nivel 7
  { primary: '#00ffff', secondary: '#ffff00' }, // Nivel 8
  { primary: '#ff3bff', secondary: '#ff4242' }, // Nivel 9
  { primary: '#00ffc0', secondary: '#ffc000' }, // Nivel 10
  { primary: '#00ffc1', secondary: '#ffffc1' }, // Nivel 11
  { primary: '#00ff66', secondary: '#ff4242' }, // Nivel 12
  { primary: '#ffff00', secondary: '#ff4242' }, // Nivel 13
  { primary: '#00ff66', secondary: '#ffffc1' }  // Nivel 14
];

// ─── Persistence & Visual FX Settings ────────────────────────────────
const HIGH_SCORE_STORAGE_KEY = 'centipede_1981_high_score';
const SETTINGS_STORAGE_KEY = 'centipede_1981_settings';
const DEFAULT_HIGH_SCORE = 16543;
const MAX_PARTICLES = 90;
const HUD_HEIGHT = 44;

// ─── Dynamic Burst & Cooldown Settings ──────────────────────────────
const NORMAL_SHOOT_COOLDOWN = 24;
const RAPID_SHOOT_COOLDOWN = 4;
const BURST_BULLET_COUNT = 3;
const MIN_POST_BURST_COOLDOWN = 6;
const MAX_POST_BURST_COOLDOWN = 18;
const MIN_SCAN_DISTANCE = 0;
const MAX_SCAN_DISTANCE = CANVAS_HEIGHT;

// Centipede
const CENTIPEDE_LENGTH = 12;
const INITIAL_X_CENTIPEDE = 5;
const INITIAL_Y_CENTIPEDE = 3;
const MIN_CENTIPEDE_SPEED = 3;

// ─── Sound Settings & Audio Assets ───────────────────────────────────
const SOUND_PATHS = {
  dead: 'assets/Dead.wav',
  shoot: 'assets/Shoot.wav',
  spider: 'assets/Spider.wav',
  track: 'assets/Track.wav'
};

const SOUNDS = {
  dead: typeof Audio !== 'undefined' ? new Audio(SOUND_PATHS.dead) : null,
  shoot: typeof Audio !== 'undefined' ? new Audio(SOUND_PATHS.shoot) : null,
  spider: typeof Audio !== 'undefined' ? new Audio(SOUND_PATHS.spider) : null,
  track: typeof Audio !== 'undefined' ? new Audio(SOUND_PATHS.track) : null
};

const gameAudio = {
  muted: false,
  autoplayBlocked: false,
  spiderLoopActive: false,
  setMuted(value) {
    this.muted = Boolean(value);
    if (this.muted) {
      this.stopAllLoops();
    }
  },
  markBlocked() {
    if (!this.autoplayBlocked) {
      this.autoplayBlocked = true;
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('centipede:audioblocked'));
      }
    }
  },
  markUnlocked() {
    if (this.autoplayBlocked) {
      this.autoplayBlocked = false;
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('centipede:audiounlocked'));
      }
    }
  },
  syncSpiderLoop(shouldPlay) {
    if (!SOUNDS.spider) return;
    if (this.muted || !shouldPlay) {
      if (this.spiderLoopActive) {
        try {
          SOUNDS.spider.pause();
          SOUNDS.spider.currentTime = 0;
        } catch (e) {}
        this.spiderLoopActive = false;
      }
      return;
    }

    if (!this.spiderLoopActive) {
      try {
        SOUNDS.spider.loop = true;
        SOUNDS.spider.volume = 0.45;
        const p = SOUNDS.spider.play();
        this.spiderLoopActive = true;
        if (p && typeof p.then === 'function') {
          p.then(() => this.markUnlocked()).catch(() => {
            this.spiderLoopActive = false;
            this.markBlocked();
          });
        }
      } catch (e) {
        this.spiderLoopActive = false;
      }
    }
  },
  stopAllLoops() {
    this.spiderLoopActive = false;
    try {
      if (SOUNDS.spider) {
        SOUNDS.spider.pause();
        SOUNDS.spider.currentTime = 0;
      }
      if (SOUNDS.track) {
        SOUNDS.track.pause();
        SOUNDS.track.currentTime = 0;
      }
    } catch (e) {}
  }
};

/**
 * Utility function to play an audio effect safely with support for overlaps.
 * Uses cloneNode() to allow overlapping sound instances (e.g., rapid fire).
 * Respects mute state and handles autoplay restrictions gracefully.
 * @param {HTMLAudioElement|null} sound
 * @param {number} [volume=0.65]
 * @returns {HTMLAudioElement|null}
 */
function playSound(sound, volume = 0.65) {
  if (!sound || gameAudio.muted) return null;
  try {
    if (typeof sound.cloneNode === 'function') {
      const clone = sound.cloneNode();
      clone.volume = volume;
      const playPromise = clone.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => gameAudio.markUnlocked()).catch(() => gameAudio.markBlocked());
      }
      return clone;
    } else if (typeof sound.play === 'function') {
      sound.volume = volume;
      sound.currentTime = 0;
      const playPromise = sound.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => gameAudio.markUnlocked()).catch(() => gameAudio.markBlocked());
      }
      return sound;
    }
  } catch (err) {
    // Gracefully ignore audio errors (e.g. headless/Node testing or browser policies)
  }
  return null;
}
const MIN_CENTIPEDE_DELAY = 3;
const CENTIPEDE_INITIAL_DELAY = 7;

// Spider
const SPIDER_SPEED = 2;
const SPIDER_SPAWN_CHANCE = 0.003;
const MIN_SPIDER_MOVE_DELAY = 30;
const COLLISION_RADIUS_SPIDER = COLLISION_RADIUS * 2;
const SPIDER_POINTS_CLOSE = 900;
const SPIDER_POINTS_MEDIUM = 600;
const SPIDER_POINTS_FAR = 300;
const SPIDER_DISTANCE_CLOSE = 60;   // Proximidad al jugador en px (~3-4 tiles)
const SPIDER_DISTANCE_MEDIUM = 140; // Distancia media en px

const BONUS_LIFE_SCORE = 12000;


//high scores
const HIGH_SCORES_TEXT = [
  "HIGH SCORES",
  "16543 EJD",
  "15432 DFT",
  "14320 CAD",
  "13210 DCB",
  "13010 ED ",
  "12805 DEW",
  "12201 DFW",
  "12102 GJR",
  "",
  "CREDITS 2",
  "BONUS EVERY 12000",
  "",
  "",
  "",
  "",
  "PRESS ENTER TO START",
];
