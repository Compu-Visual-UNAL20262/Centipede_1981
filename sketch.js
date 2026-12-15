let score = 0;
let lives = 3;
let gameState = 'START';
let currentLevel = 1;
let highScore = DEFAULT_HIGH_SCORE;
let isNewHighScore = false;

let mushrooms = [];
let centipedes = [];
let bullets = [];
let explosions = [];
let flea = null;
let fleaCooldown = 0;
let floatingScores = [];
let particles = [];
let spider = null;

let player;
let gridManager;

let spriteSheet;
let playerSprites;
let bulletSprite;
let mushroomSprites;
let centipedeSprites;
let spiderSprites;
let fleaSprites;
let explosionSprites;

// Visual FX & Banner State
let shakeFrames = 0;
let shakeMagnitude = 0;
let bannerText = '';
let bannerSubText = '';
let bannerTimer = 0;
let bannerDuration = 90;
let bannerColor = '#00ff66';

let crtEnabled = true;
let reducedFX = false;
let uiInitialized = false;
let lastHudSnapshot = { state: '', level: -1, score: -1, high: -1 };

if (typeof window !== 'undefined') {
  window.touchInput = window.touchInput || {
    left: false,
    right: false,
    up: false,
    down: false,
    fire: false
  };
}

function resetTouchInput() {
  if (typeof window === 'undefined' || !window.touchInput) return;
  window.touchInput.left = false;
  window.touchInput.right = false;
  window.touchInput.up = false;
  window.touchInput.down = false;
  window.touchInput.fire = false;
  const knob = document.getElementById('touch-knob');
  const joy = document.getElementById('touch-joystick');
  const fireBtn = document.getElementById('btn-touch-fire');
  if (knob) knob.style.transform = 'translate(-50%, -50%)';
  if (joy) joy.classList.remove('is-active');
  if (fireBtn) fireBtn.classList.remove('is-pressed');
}

function getLevelAccent() {
  const idx = (currentLevel - 1) % LEVEL_ACCENT_COLORS.length;
  return LEVEL_ACCENT_COLORS[idx] || LEVEL_ACCENT_COLORS[0];
}

function applyLevelThemeToDOM() {
  if (typeof document === 'undefined') return;
  const accent = getLevelAccent();
  document.documentElement.style.setProperty('--accent-primary', accent.primary);
}

function loadPersistedState() {
  try {
    const savedHigh = localStorage.getItem(HIGH_SCORE_STORAGE_KEY);
    if (savedHigh !== null) {
      const parsed = parseInt(savedHigh, 10);
      if (Number.isFinite(parsed) && parsed >= DEFAULT_HIGH_SCORE) {
        highScore = parsed;
      }
    }

    const rawSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (rawSettings) {
      const s = JSON.parse(rawSettings);
      if (typeof s.muted === 'boolean') gameAudio.setMuted(s.muted);
      if (typeof s.crtEnabled === 'boolean') crtEnabled = s.crtEnabled;
      if (typeof s.reducedFX === 'boolean') reducedFX = s.reducedFX;
    }
  } catch (e) {
    // Ignore storage access issues in restricted contexts
  }
}

function saveSettings() {
  try {
    localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({
        muted: gameAudio.muted,
        crtEnabled,
        reducedFX
      })
    );
  } catch (e) {}
}

function saveHighScore() {
  try {
    localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(highScore));
  } catch (e) {}
}

function announceSR(message) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById('sr-announcer');
  if (el) {
    el.textContent = message;
  }
}

function triggerScreenShake(magnitude, frames) {
  if (reducedFX) return;
  shakeMagnitude = Math.max(shakeMagnitude, magnitude);
  shakeFrames = Math.max(shakeFrames, frames);
}

function triggerPlayerDeathFX(cx, cy) {
  triggerScreenShake(7, 18);
  const accent = getLevelAccent();
  spawnParticles(cx, cy, 24, accent.secondary, 3.4);
  spawnParticles(cx, cy, 14, '#ff4769', 2.6);
}

function spawnMuzzleSparks(x, y) {
  if (reducedFX) return;
  const accent = getLevelAccent();
  spawnParticles(x, y, 4, accent.secondary, 1.8, -1.6);
}

function spawnParticles(x, y, count, colorHex, speedScale = 2.2, biasY = 0) {
  if (reducedFX) return;
  for (let i = 0; i < count; i++) {
    if (particles.length >= MAX_PARTICLES) {
      particles.shift();
    }
    const angle = random(TWO_PI);
    const spd = random(0.6, speedScale);
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd + biasY,
      size: random() < 0.35 ? 3 : 2,
      life: Math.floor(random(14, 28)),
      maxLife: 28,
      color: colorHex
    });
  }
}

function updateAndRenderParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.vx *= 0.94;
    pt.vy *= 0.94;
    pt.life--;

    if (pt.life <= 0) {
      particles.splice(i, 1);
      continue;
    }

    const alpha = Math.floor(map(pt.life, 0, pt.maxLife, 40, 255, true));
    const c = color(pt.color);
    c.setAlpha(alpha);
    push();
    noStroke();
    fill(c);
    rect(Math.floor(pt.x), Math.floor(pt.y), pt.size, pt.size);
    pop();
  }
}

function showBanner(textStr, subStr = '', colorHex = null, duration = 90) {
  bannerText = textStr;
  bannerSubText = subStr;
  bannerColor = colorHex || getLevelAccent().primary;
  bannerDuration = duration;
  bannerTimer = duration;
}

function updateLevelSprites() {
  let paletteIndex = (currentLevel - 1) % PALETTE_OFFSETS.length;
  let p = PALETTE_OFFSETS[paletteIndex];

  mushroomSprites = {
    life_4: spriteSheet.get(p.x + MUSHROOM_SPRITES.life_4.x, p.y + MUSHROOM_SPRITES.life_4.y, MUSHROOM_SPRITES.life_4.w, MUSHROOM_SPRITES.life_4.h),
    life_3: spriteSheet.get(p.x + MUSHROOM_SPRITES.life_3.x, p.y + MUSHROOM_SPRITES.life_3.y, MUSHROOM_SPRITES.life_3.w, MUSHROOM_SPRITES.life_3.h),
    life_2: spriteSheet.get(p.x + MUSHROOM_SPRITES.life_2.x, p.y + MUSHROOM_SPRITES.life_2.y, MUSHROOM_SPRITES.life_2.w, MUSHROOM_SPRITES.life_2.h),
    life_1: spriteSheet.get(p.x + MUSHROOM_SPRITES.destroyed.x, p.y + MUSHROOM_SPRITES.destroyed.y, MUSHROOM_SPRITES.destroyed.w, MUSHROOM_SPRITES.destroyed.h)
  };

  playerSprites = {
    idle: spriteSheet.get(p.x + PLAYER_SPRITES.idle.x, p.y + PLAYER_SPRITES.idle.y, PLAYER_SPRITES.idle.w, PLAYER_SPRITES.idle.h),
    shooting: spriteSheet.get(p.x + PLAYER_SPRITES.shooting.x, p.y + PLAYER_SPRITES.shooting.y, PLAYER_SPRITES.shooting.w, PLAYER_SPRITES.shooting.h)
  };

  bulletSprite = spriteSheet.get(p.x + PLAYER_SPRITES.bullet.x, p.y + PLAYER_SPRITES.bullet.y, PLAYER_SPRITES.bullet.w, PLAYER_SPRITES.bullet.h);

  centipedeSprites = {
    centipedeHead: spriteSheet.get(p.x + CENTIPEDE_SPRITES.centipedeHead.x, p.y + CENTIPEDE_SPRITES.centipedeHead.y, CENTIPEDE_SPRITES.centipedeHead.w, CENTIPEDE_SPRITES.centipedeHead.h),
    centipedeBodyA: spriteSheet.get(p.x + CENTIPEDE_SPRITES.centipedeBodyA.x, p.y + CENTIPEDE_SPRITES.centipedeBodyA.y, CENTIPEDE_SPRITES.centipedeBodyA.w, CENTIPEDE_SPRITES.centipedeBodyA.h),
    centipedeBodyB: spriteSheet.get(p.x + CENTIPEDE_SPRITES.centipedeBodyB.x, p.y + CENTIPEDE_SPRITES.centipedeBodyB.y, CENTIPEDE_SPRITES.centipedeBodyB.w, CENTIPEDE_SPRITES.centipedeBodyB.h),
    centipedeBodyC: spriteSheet.get(p.x + CENTIPEDE_SPRITES.centipedeBodyC.x, p.y + CENTIPEDE_SPRITES.centipedeBodyC.y, CENTIPEDE_SPRITES.centipedeBodyC.w, CENTIPEDE_SPRITES.centipedeBodyC.h),
    centipedeBodyD: spriteSheet.get(p.x + CENTIPEDE_SPRITES.centipedeBodyD.x, p.y + CENTIPEDE_SPRITES.centipedeBodyD.y, CENTIPEDE_SPRITES.centipedeBodyD.w, CENTIPEDE_SPRITES.centipedeBodyD.h),
  };

  spiderSprites = {
    spiderA: spriteSheet.get(p.x + SPIDER_SPRITES.spiderA.x, p.y + SPIDER_SPRITES.spiderA.y, SPIDER_SPRITES.spiderA.w, SPIDER_SPRITES.spiderA.h),
    spiderB: spriteSheet.get(p.x + SPIDER_SPRITES.spiderB.x, p.y + SPIDER_SPRITES.spiderB.y, SPIDER_SPRITES.spiderB.w, SPIDER_SPRITES.spiderB.h),
    spiderC: spriteSheet.get(p.x + SPIDER_SPRITES.spiderC.x, p.y + SPIDER_SPRITES.spiderC.y, SPIDER_SPRITES.spiderC.w, SPIDER_SPRITES.spiderC.h),
  };

  explosionSprites = {
    explosionA: spriteSheet.get(p.x + EXPLOSION_SPRITES.explosionA.x, p.y + EXPLOSION_SPRITES.explosionA.y, EXPLOSION_SPRITES.explosionA.w, EXPLOSION_SPRITES.explosionA.h),
    explosionB: spriteSheet.get(p.x + EXPLOSION_SPRITES.explosionB.x, p.y + EXPLOSION_SPRITES.explosionB.y, EXPLOSION_SPRITES.explosionB.w, EXPLOSION_SPRITES.explosionB.h),
    explosionC: spriteSheet.get(p.x + EXPLOSION_SPRITES.explosionC.x, p.y + EXPLOSION_SPRITES.explosionC.y, EXPLOSION_SPRITES.explosionC.w, EXPLOSION_SPRITES.explosionC.h),
  };

  fleaSprites = FLEA_SPRITES.map(s =>
    spriteSheet.get(p.x + s.x, p.y + s.y, s.w, s.h)
  );

  if (player) {
    player.sprites = playerSprites;
  }

  applyLevelThemeToDOM();
}

async function setup() {
  loadPersistedState();

  spriteSheet = await loadImage('assets/sprite.png');
  const cnv = createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);
  if (typeof document !== 'undefined' && document.getElementById('canvas-holder')) {
    cnv.parent('canvas-holder');
  }
  noSmooth();

  mushrooms = [];
  bullets = [];
  centipedes = [];
  explosions = [];
  floatingScores = [];
  particles = [];
  spider = null;
  flea = null;
  fleaCooldown = 0;

  score = 0;
  lives = 3;
  gameState = 'START';
  currentLevel = 1;
  updateLevelSprites();

  gridManager = new GridManager();
  gridManager.generateLevel();
  spawnCentipede();

  initUIControls();
  syncDOMState();
}

function draw() {
  background(0);

  switch (gameState) {
    case 'INGAME':
      updateGameplay();
      renderWorldWithShake();
      drawBanner();
      drawUI();
      break;

    case 'PAUSED':
      gameAudio.syncSpiderLoop(false);
      renderWorldScene();
      drawUI();
      drawPauseOverlay();
      break;

    case 'ENDGAME':
      gameAudio.syncSpiderLoop(false);
      renderWorldScene();
      drawUI();
      drawGameOverScreen();
      break;

    case 'START':
    default:
      gameAudio.syncSpiderLoop(false);
      for (let m of mushrooms) {
        m.render();
      }
      for (let c of centipedes) {
        c.update();
        c.render();
      }
      drawStartScreen();
      break;
  }

  syncSidePanelStats();
}

function updateGameplay() {
  for (let c of centipedes) {
    if (!player.isDying) {
      c.update();
      checkCentipedeCollision();
    }
  }

  if (spider) {
    spider.update();
    checkSpiderCollision();
    if (spider.isOutOfBoundX()) {
      spider = null;
    }
  } else if (random() < SPIDER_SPAWN_CHANCE) {
    spider = new Spider(spiderSprites);
  }

  gameAudio.syncSpiderLoop(Boolean(spider && !player.isDying));

  if (flea) {
    flea.update(score);
    if (!flea.isActive) {
      flea = null;
      fleaCooldown = FLEA_SPAWN_COOLDOWN_FRAMES;
    }
  } else if (fleaCooldown > 0) {
    fleaCooldown--;
  } else {
    const spawnChance = (currentLevel === 1 && score < FLEA_INITIAL_SCORE_THRESHOLD)
      ? FLEA_SPAWN_CHANCE_INITIAL
      : FLEA_SPAWN_CHANCE_NORMAL;

    if (random() < spawnChance) {
      flea = new Flea(floor(random(COLS)), fleaSprites);
    }
  }

  if (
    keyIsDown(' ') ||
    keyIsDown(32) ||
    (typeof window !== 'undefined' && window.touchInput && window.touchInput.fire)
  ) {
    player.shoot(bulletSprite);
  }

  player.update();

  for (let i = bullets.length - 1; i >= 0; i--) {
    let b = bullets[i];
    b.move();
    if (!b.isActive) {
      bullets.splice(i, 1);
    }
  }

  checkCollisions();
}

function renderWorldWithShake() {
  push();
  if (!reducedFX && shakeFrames > 0) {
    const sx = random(-shakeMagnitude, shakeMagnitude);
    const sy = random(-shakeMagnitude, shakeMagnitude);
    translate(Math.round(sx), Math.round(sy));
    shakeFrames--;
    shakeMagnitude *= 0.88;
    if (shakeFrames <= 0) shakeMagnitude = 0;
  }
  renderWorldScene();
  pop();
}

function drawPlayerAreaBoundary() {
  const accent = getLevelAccent();
  const c = color(accent.primary);
  c.setAlpha(55);
  push();
  stroke(c);
  strokeWeight(1);
  for (let x = 0; x < width; x += 12) {
    line(x, PLAYER_AREA_Y, x + 5, PLAYER_AREA_Y);
  }
  pop();
}

function renderWorldScene() {
  drawPlayerAreaBoundary();

  for (let m of mushrooms) {
    m.render();
  }

  for (let c of centipedes) {
    c.render();
  }

  if (spider) {
    spider.render();
  }

  if (flea) {
    flea.render();
  }

  if (player) {
    player.render();
  }

  for (let b of bullets) {
    b.render();
  }

  for (let i = explosions.length - 1; i >= 0; i--) {
    const explosion = explosions[i];
    explosion.render();
    if (explosion.finished) {
      explosions.splice(i, 1);
    }
  }

  updateAndRenderParticles();

  for (let i = floatingScores.length - 1; i >= 0; i--) {
    const fs = floatingScores[i];
    if (gameState === 'INGAME') {
      fs.y -= 0.45;
      fs.timer--;
    }

    if (fs.timer <= 0) {
      floatingScores.splice(i, 1);
      continue;
    }

    // Crisp backing pill for high contrast over mushrooms
    const textW = fs.text.length * 11;
    const fx = Math.floor(constrain(fs.x, 4, width - textW - 8));
    const fy = Math.floor(constrain(fs.y, HUD_HEIGHT + 4, height - 16));
    push();
    noStroke();
    fill(0, 0, 0, 190);
    rect(fx - 3, fy - 2, textW + 6, 15, 3);
    pop();
    drawRetroText(fs.text, fx, fy, 11);
  }
}

function drawBanner() {
  if (bannerTimer <= 0 || !bannerText) return;
  bannerTimer--;

  const boxW = Math.max(210, bannerText.length * 16 + 36);
  const boxH = bannerSubText ? 48 : 32;
  const bx = Math.floor((width - boxW) / 2);
  const by = HUD_HEIGHT + 12;

  push();
  fill(6, 8, 20, 225);
  stroke(bannerColor);
  strokeWeight(2);
  rect(bx, by, boxW, boxH, 6);
  pop();

  const titleW = bannerText.length * 14;
  drawRetroText(bannerText, Math.floor((width - titleW) / 2), by + 8, 14);

  if (bannerSubText) {
    const subW = bannerSubText.length * 9;
    drawRetroText(bannerSubText, Math.floor((width - subW) / 2), by + 29, 9);
  }
}

function drawRetroText(textStr, startX, startY, renderSize = 16, paletteIdx = null) {
  let str = String(textStr).toUpperCase();

  let charW = 8;
  let charH = 8;

  let pIdx = (paletteIdx !== null) ? paletteIdx : ((currentLevel - 1) % PALETTE_OFFSETS.length);
  let p = PALETTE_OFFSETS[pIdx];

  for (let i = 0; i < str.length; i++) {
    let char = str[i];
    let dx = startX + i * renderSize;
    let dy = startY;

    if (char === ' ') continue;

    let sx = -1;
    let sy = -1;
    let code = char.charCodeAt(0);

    if (code >= 48 && code <= 57) {
      sx = p.x + (code - 48) * 9;
      sy = p.y + 108;
      charH = 8;
    } else if (code >= 65 && code <= 79) {
      sx = p.x + (code - 65) * 9;
      sy = p.y + 91;
      charH = 7;
    } else if (code >= 80 && code <= 90) {
      sx = p.x + (code - 80) * 9;
      sy = p.y + 100;
      charH = 7;
    } else if (char === '©' || char === '@') {
      sx = p.x + 99;
      sy = p.y + 100;
      charH = 7;
    } else if (char === ':') {
      sx = p.x + 126;
      sy = p.y + 108;
      charH = 8;
    }

    if (sx !== -1 && sy !== -1 && spriteSheet) {
      image(spriteSheet, dx, dy, renderSize, renderSize, sx, sy, charW, charH);
    }
  }
}

function hasHighScoreTextAt(targetCol, targetRow) {
  const startRow = 3;
  const lineIdx = targetRow - startRow;
  if (lineIdx < 0 || lineIdx >= HIGH_SCORES_TEXT.length) return false;

  const line = HIGH_SCORES_TEXT[lineIdx];
  if (!line || line.length === 0) return false;

  const lineStartCol = Math.floor((COLS - line.length) / 2);
  const charIdx = targetCol - lineStartCol;

  if (charIdx >= 0 && charIdx < line.length && line[charIdx] !== ' ') {
    return true;
  }
  return false;
}

function spawnCentipede() {
  centipedes = [];
  let tmp = [];
  for (let i = 0; i < CENTIPEDE_LENGTH; i++) {
    tmp.push(new CentipedeSegment(INITIAL_X_CENTIPEDE + i, INITIAL_Y_CENTIPEDE, -1, i === 0, centipedeSprites));
  }
  centipedes.push(new Centipede(tmp));
}

function levelUp() {
  currentLevel++;
  bullets = [];
  updateLevelSprites();
  spawnCentipede();
  showBanner('LEVEL ' + currentLevel, 'SPEED UP', getLevelAccent().primary, 95);
  announceSR('Nivel ' + currentLevel);
}

function checkSpiderCollision() {
  if (!spider) return;
  const spiderBounds = spider.getBounds();

  for (let m = mushrooms.length - 1; m >= 0; m--) {
    const mushroom = mushrooms[m];
    if (rectsOverlap(spiderBounds, mushroom.getBounds())) {
      mushrooms.splice(m, 1);
    }
  }
}

function checkCentipedeCollision() {
  for (let c = centipedes.length - 1; c >= 0; c--) {
    let centipede = centipedes[c];

    for (let s = c; s >= 0; s--) {
      let otherCentipede = centipedes[s];

      let sameCol = centipede.segments[0].col === otherCentipede.segments[0].col;
      let sameRow = centipede.segments[0].row === otherCentipede.segments[0].row;

      if (sameCol && sameRow && centipede !== otherCentipede) {
        centipedes[c].segments[0].moveDownRow();
      }
    }
  }
}

function checkCollisions() {
  const accent = getLevelAccent();

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    const bulletBounds = b.getBounds();

    for (let j = mushrooms.length - 1; j >= 0; j--) {
      const m = mushrooms[j];
      const mBounds = m.getBounds();

      if (rectsOverlap(bulletBounds, mBounds)) {
        const mCenterX = mBounds.x + mBounds.w / 2;
        const mCenterY = mBounds.y + mBounds.h / 2;
        b.isActive = false;
        bullets.splice(i, 1);

        if (m.takeDamage()) {
          mushrooms.splice(j, 1);
          addScore(1);
          spawnParticles(mCenterX, mCenterY, 8, accent.primary, 2.1);
        } else {
          spawnParticles(mCenterX, mCenterY, 4, accent.secondary, 1.5);
        }
        break;
      }
    }

    if (!b.isActive) continue;

    for (let c = centipedes.length - 1; c >= 0; c--) {
      const centipede = centipedes[c];

      for (let s = centipede.segments.length - 1; s >= 0; s--) {
        const segment = centipede.segments[s];
        const segBounds = segment.getBounds();

        if (rectsOverlap(bulletBounds, segBounds)) {
          const segCenterX = segBounds.x + segBounds.w / 2;
          const segCenterY = segBounds.y + segBounds.h / 2;
          explosions.push(new Explosion(segment.x, segment.y, explosionSprites));
          spawnParticles(segCenterX, segCenterY, segment.isHead ? 14 : 9, accent.primary, 2.5);

          mushrooms.push(new Mushroom(segment.col, segment.row));
          b.isActive = false;
          bullets.splice(i, 1);
          addScore(5);

          if (segment.isHead) {
            addScore(15);
            triggerScreenShake(2.5, 6);
            floatingScores.push({
              text: '20',
              x: segment.x,
              y: segment.y,
              timer: 28
            });
          }

          const newCentipede = centipede.hitSegment(s);

          if (newCentipede !== null) {
            centipedes.push(newCentipede);
          }

          if (centipede.isDead()) {
            centipedes.splice(c, 1);
          }
          break;
        }
      }

      if (!b.isActive) {
        break;
      }
    }

    if (b.isActive && spider) {
      const spiderBounds = spider.getBounds();

      if (rectsOverlap(bulletBounds, spiderBounds)) {
        const spiderCenterX = spiderBounds.x + spiderBounds.w / 2;
        const spiderCenterY = spiderBounds.y + spiderBounds.h / 2;
        explosions.push(new Explosion(spider.x, spider.y, explosionSprites));
        spawnParticles(spiderCenterX, spiderCenterY, 16, accent.secondary, 2.9);
        triggerScreenShake(3.2, 8);

        b.isActive = false;
        bullets.splice(i, 1);

        const pts = calculateSpiderPoints(spider, player);
        addScore(pts);
        floatingScores.push({
          text: String(pts),
          x: spider.x,
          y: spider.y,
          timer: 40
        });

        spider = null;
        gameAudio.syncSpiderLoop(false);
      }
    }

    if (b.isActive && flea) {
      const fleaBounds = flea.getBounds();

      if (rectsOverlap(bulletBounds, fleaBounds)) {
        const fleaCenterX = fleaBounds.x + fleaBounds.w / 2;
        const fleaCenterY = fleaBounds.y + fleaBounds.h / 2;
        b.isActive = false;
        bullets.splice(i, 1);

        if (flea.takeDamage()) {
          explosions.push(new Explosion(flea.x, flea.y, explosionSprites));
          spawnParticles(fleaCenterX, fleaCenterY, 14, accent.primary, 2.6);
          triggerScreenShake(2.5, 6);

          const pts = (typeof FLEA_POINTS !== 'undefined' ? FLEA_POINTS : 200);
          addScore(pts);
          floatingScores.push({
            text: String(pts),
            x: flea.x,
            y: flea.y,
            timer: 40
          });
          flea = null;
          fleaCooldown = FLEA_SPAWN_COOLDOWN_FRAMES;
        } else {
          spawnParticles(fleaCenterX, fleaCenterY, 6, accent.secondary, 1.8);
        }
      }
    }
  }

  if (centipedes.length === 0) {
    levelUp();
  }
}

function addScore(points) {
  if (typeof points !== 'number' || points <= 0) return;
  let prevScore = score;
  score += points;

  if (score > highScore) {
    highScore = score;
    isNewHighScore = true;
    saveHighScore();
  }

  // Bonus de vida extra cada 12000 puntos
  if (typeof BONUS_LIFE_SCORE !== 'undefined') {
    let prevBonuses = Math.floor(prevScore / BONUS_LIFE_SCORE);
    let currentBonuses = Math.floor(score / BONUS_LIFE_SCORE);
    if (currentBonuses > prevBonuses) {
      lives += (currentBonuses - prevBonuses);
      showBanner('EXTRA LIFE', '1UP AWARDED', '#ffffc1', 90);
      spawnParticles(width / 2, HUD_HEIGHT / 2, 16, '#ffffc1', 2.8);
      announceSR('Vida extra obtenida');
    }
  }
}

function calculateSpiderPoints(sp, pl) {
  if (!sp || !pl) return (typeof SPIDER_POINTS_FAR !== 'undefined' ? SPIDER_POINTS_FAR : 300);
  const spBounds = typeof sp.getBounds === 'function'
    ? sp.getBounds()
    : { x: sp.x, y: sp.y, w: SPIDER_SPRITES.spiderA.w * SPRITE_SCALE, h: SPIDER_SPRITES.spiderA.h * SPRITE_SCALE };
  const plBounds = typeof pl.getBounds === 'function'
    ? pl.getBounds()
    : { x: pl.x, y: pl.y, w: pl.width || TILE_SIZE, h: pl.height || TILE_SIZE };
  const spCenterX = spBounds.x + spBounds.w / 2;
  const spCenterY = spBounds.y + spBounds.h / 2;
  const plCenterX = plBounds.x + plBounds.w / 2;
  const plCenterY = plBounds.y + plBounds.h / 2;

  const d = dist(spCenterX, spCenterY, plCenterX, plCenterY);

  if (d <= (typeof SPIDER_DISTANCE_CLOSE !== 'undefined' ? SPIDER_DISTANCE_CLOSE : 60)) {
    return (typeof SPIDER_POINTS_CLOSE !== 'undefined' ? SPIDER_POINTS_CLOSE : 900);
  } else if (d <= (typeof SPIDER_DISTANCE_MEDIUM !== 'undefined' ? SPIDER_DISTANCE_MEDIUM : 140)) {
    return (typeof SPIDER_POINTS_MEDIUM !== 'undefined' ? SPIDER_POINTS_MEDIUM : 600);
  } else {
    return (typeof SPIDER_POINTS_FAR !== 'undefined' ? SPIDER_POINTS_FAR : 300);
  }
}

function onGameOver() {
  gameState = 'ENDGAME';
  resetTouchInput();
  gameAudio.stopAllLoops();
  if (score >= highScore && score > 0) {
    highScore = score;
    saveHighScore();
  }
  syncDOMState();
  announceSR('Fin del juego. Puntaje final: ' + score);
}

function togglePause() {
  if (gameState === 'INGAME') {
    gameState = 'PAUSED';
    resetTouchInput();
    gameAudio.syncSpiderLoop(false);
    syncDOMState();
    announceSR('Juego en pausa');
  } else if (gameState === 'PAUSED') {
    gameState = 'INGAME';
    syncDOMState();
    announceSR('Juego reanudado');
  }
}

function startNewGame() {
  score = 0;
  lives = 3;
  currentLevel = 1;
  isNewHighScore = false;
  shakeFrames = 0;
  shakeMagnitude = 0;
  bannerTimer = 0;
  resetTouchInput();
  updateLevelSprites();

  gameState = 'INGAME';

  player = new Player(CANVAS_WIDTH / 2 - PLAYER_SPRITES.idle.w, CANVAS_HEIGHT - TILE_SIZE * 2, playerSprites);
  bullets = [];
  explosions = [];
  floatingScores = [];
  particles = [];

  spider = null;
  flea = null;
  fleaCooldown = FLEA_SPAWN_COOLDOWN_FRAMES;

  gridManager.generateLevel();
  spawnCentipede();

  gameAudio.stopAllLoops();
  showBanner('LEVEL 1', 'GET READY', getLevelAccent().primary, 75);
  syncDOMState();
  announceSR('Partida iniciada, nivel 1');
}

function drawStartScreen() {
  const accent = getLevelAccent();

  // Dim animated background so arcade panel stays crystal clear
  push();
  noStroke();
  fill(4, 6, 16, 198);
  rect(20, 56, width - 40, height - 76, 10);
  noFill();
  stroke(accent.primary);
  strokeWeight(2);
  rect(20, 56, width - 40, height - 76, 10);
  pop();

  // Title header
  const title = 'CENTIPEDE';
  const titleSize = 26;
  const titleX = Math.floor((width - title.length * titleSize) / 2);
  drawRetroText(title, titleX, 74, titleSize);

  const sub = '1981 ARCADE';
  const subSize = 12;
  drawRetroText(sub, Math.floor((width - sub.length * subSize) / 2), 110, subSize);

  // High score leaderboard
  const tableLines = HIGH_SCORES_TEXT.slice(0, 9);
  for (let i = 0; i < tableLines.length; i++) {
    let line = tableLines[i];
    if (i === 1 && highScore > DEFAULT_HIGH_SCORE) {
      line = String(highScore) + ' YOU';
    }
    const size = i === 0 ? 14 : 13;
    const x = Math.floor((width - line.length * size) / 2);
    const y = 140 + i * 22;
    drawRetroText(line, x, y, size);
  }

  const bonusLine = 'BONUS EVERY 12000';
  drawRetroText(bonusLine, Math.floor((width - bonusLine.length * 12) / 2), 358, 12);

  const controlsHint = 'ARROWS MOVE  SPACE FIRE';
  drawRetroText(controlsHint, Math.floor((width - controlsHint.length * 12) / 2), 388, 12);

  // Blinking start prompt
  if (Math.floor(frameCount / 28) % 2 === 0) {
    const prompt = 'PRESS ENTER TO START';
    drawRetroText(prompt, Math.floor((width - prompt.length * 14) / 2), 434, 14);
  }

  drawUI();
}

function drawPauseOverlay() {
  const accent = getLevelAccent();
  push();
  noStroke();
  fill(4, 6, 16, 190);
  rect(0, HUD_HEIGHT, width, height - HUD_HEIGHT);

  const cardW = 340;
  const cardH = 170;
  const cx = Math.floor((width - cardW) / 2);
  const cy = Math.floor((height - cardH) / 2);

  fill(8, 11, 24, 245);
  stroke(accent.primary);
  strokeWeight(2);
  rect(cx, cy, cardW, cardH, 10);
  pop();

  const title = 'PAUSED';
  drawRetroText(title, Math.floor((width - title.length * 24) / 2), Math.floor(height / 2 - 58), 24);

  const resumeLine = 'ENTER OR P TO RESUME';
  drawRetroText(resumeLine, Math.floor((width - resumeLine.length * 11) / 2), Math.floor(height / 2 + 2), 11);

  const restartLine = 'R TO RESTART';
  drawRetroText(restartLine, Math.floor((width - restartLine.length * 11) / 2), Math.floor(height / 2 + 30), 11);
}

function drawGameOverScreen() {
  const accent = getLevelAccent();
  push();
  noStroke();
  fill(4, 6, 16, 205);
  rect(0, HUD_HEIGHT, width, height - HUD_HEIGHT);

  const cardW = 376;
  const cardH = 264;
  const cx = Math.floor((width - cardW) / 2);
  const cy = Math.floor((height - cardH) / 2) + 8;

  fill(8, 11, 24, 245);
  stroke(isNewHighScore ? accent.secondary : '#ff4769');
  strokeWeight(2);
  rect(cx, cy, cardW, cardH, 10);
  pop();

  const title = 'GAME OVER';
  drawRetroText(title, Math.floor((width - title.length * 22) / 2), Math.floor(height / 2 - 96), 22);

  if (isNewHighScore && Math.floor(frameCount / 20) % 2 === 0) {
    const badge = 'NEW HIGH SCORE';
    drawRetroText(badge, Math.floor((width - badge.length * 13) / 2), Math.floor(height / 2 - 54), 13);
  }

  const scoreLine = 'SCORE:' + String(score);
  drawRetroText(scoreLine, Math.floor((width - scoreLine.length * 14) / 2), Math.floor(height / 2 - 18), 14);

  const highLine = 'HIGH:' + String(highScore);
  drawRetroText(highLine, Math.floor((width - highLine.length * 12) / 2), Math.floor(height / 2 + 12), 12);

  const levelLine = 'LEVEL:' + String(currentLevel);
  drawRetroText(levelLine, Math.floor((width - levelLine.length * 12) / 2), Math.floor(height / 2 + 40), 12);

  if (Math.floor(frameCount / 26) % 2 === 0) {
    const retry = 'PRESS ENTER TO RETRY';
    drawRetroText(retry, Math.floor((width - retry.length * 12) / 2), Math.floor(height / 2 + 86), 12);
  }
}

function drawUI() {
  const accent = getLevelAccent();

  push();
  noStroke();
  fill(8, 10, 22);
  rect(0, 0, width, HUD_HEIGHT);
  fill(accent.primary);
  rect(0, HUD_HEIGHT - 2, width, 2);
  pop();

  // Left: Lives icons + Level badge
  const startX = 12;
  const lifeY = 14;
  const iconWidth = 12;
  const iconHeight = 16;
  const spacing = 15;
  const visibleLives = Math.min(Math.max(0, lives), 4);

  for (let i = 0; i < visibleLives; i++) {
    image(playerSprites.idle, startX + i * spacing, lifeY, iconWidth, iconHeight);
  }

  let lvX = startX + Math.max(1, visibleLives) * spacing + 4;
  if (lives > 4) {
    const extraTxt = String(lives);
    drawRetroText(extraTxt, startX + visibleLives * spacing, 17, 11);
    lvX += extraTxt.length * 11 + 6;
  }

  const lvStr = 'LV' + String(currentLevel).padStart(2, '0');
  drawRetroText(lvStr, lvX, 17, 11);

  // Center: Current Score
  drawRetroText('SCORE', Math.floor(width / 2 - (5 * 9) / 2), 4, 9);
  const scoreStr = String(score).padStart(2, '0');
  drawRetroText(scoreStr, Math.floor(width / 2 - (scoreStr.length * 14) / 2), 18, 14);

  // Right: High Score
  drawRetroText('HIGH', width - 10 - 4 * 9, 4, 9);
  const hiStr = String(highScore);
  drawRetroText(hiStr, width - 10 - hiStr.length * 12, 19, 12);
}

function keyPressed() {
  gameAudio.markUnlocked();

  if (key === 'Enter') {
    if (gameState === 'START' || gameState === 'ENDGAME') {
      startNewGame();
      return;
    }
    if (gameState === 'PAUSED') {
      togglePause();
      return;
    }
  }

  if ((key === 'r' || key === 'R') && gameState === 'PAUSED') {
    startNewGame();
    return;
  }

  if (key === 'p' || key === 'P' || key === 'Escape') {
    if (gameState === 'INGAME' || gameState === 'PAUSED') {
      togglePause();
      return;
    }
  }

  if (key === 'm' || key === 'M') {
    toggleMute();
    return;
  }

  if (key === 'c' || key === 'C') {
    toggleCRT();
    return;
  }

  if (key === 'v' || key === 'V') {
    toggleReducedFX();
    return;
  }

  if ((key === 'n' || key === 'N') && gameState === 'INGAME') {
    levelUp();
  }
}

function toggleMute() {
  gameAudio.setMuted(!gameAudio.muted);
  saveSettings();
  syncDOMState();
  announceSR(gameAudio.muted ? 'Sonido silenciado' : 'Sonido activado');
}

function toggleCRT() {
  crtEnabled = !crtEnabled;
  saveSettings();
  syncDOMState();
}

function toggleReducedFX() {
  reducedFX = !reducedFX;
  if (reducedFX) {
    shakeFrames = 0;
    shakeMagnitude = 0;
    particles = [];
  }
  saveSettings();
  syncDOMState();
}

function syncDOMState() {
  if (typeof document === 'undefined') return;

  const shell = document.getElementById('arcade-shell');
  const bezel = document.getElementById('cabinet-bezel');
  const btnPause = document.getElementById('btn-pause');
  const btnMute = document.getElementById('btn-mute');
  const btnCrt = document.getElementById('btn-crt');
  const btnFx = document.getElementById('btn-fx');
  const btnTouchAction = document.getElementById('btn-touch-action');
  const btnTouchRestart = document.getElementById('btn-touch-restart');

  if (shell) {
    shell.classList.toggle('reduced-fx', reducedFX);
  }

  if (bezel) {
    bezel.classList.toggle('crt-active', crtEnabled && !reducedFX);
  }

  if (btnPause) {
    const isPaused = gameState === 'PAUSED';
    const canPause = gameState === 'INGAME' || gameState === 'PAUSED';
    btnPause.disabled = !canPause;
    btnPause.classList.toggle('is-active', isPaused);
    btnPause.setAttribute('aria-pressed', String(isPaused));
  }

  if (btnTouchAction) {
    const actionLabels = {
      START: 'Iniciar',
      INGAME: 'Pausar',
      PAUSED: 'Reanudar',
      ENDGAME: 'Reintentar'
    };
    btnTouchAction.textContent = actionLabels[gameState] || 'Iniciar';
  }

  if (btnTouchRestart) {
    btnTouchRestart.hidden = gameState !== 'PAUSED';
  }

  if (btnMute) {
    const activeSound = !gameAudio.muted;
    btnMute.classList.toggle('is-active', activeSound);
    btnMute.classList.toggle('is-warning', gameAudio.muted);
    btnMute.setAttribute('aria-pressed', String(activeSound));
  }

  if (btnCrt) {
    const active = crtEnabled && !reducedFX;
    btnCrt.classList.toggle('is-active', active);
    btnCrt.setAttribute('aria-pressed', String(active));
  }

  if (btnFx) {
    const fxOn = !reducedFX;
    btnFx.classList.toggle('is-active', fxOn);
    btnFx.setAttribute('aria-pressed', String(fxOn));
  }
}

function syncSidePanelStats() {
  if (typeof document === 'undefined') return;

  const stateLabels = {
    START: 'INICIO',
    INGAME: 'EN JUEGO',
    PAUSED: 'PAUSA',
    ENDGAME: 'GAME OVER'
  };
  const label = stateLabels[gameState] || gameState;

  if (lastHudSnapshot.state !== label) {
    lastHudSnapshot.state = label;
    const el = document.getElementById('hud-state');
    if (el) el.textContent = label;
  }

  if (lastHudSnapshot.level !== currentLevel) {
    lastHudSnapshot.level = currentLevel;
    const el = document.getElementById('hud-level');
    if (el) el.textContent = String(currentLevel).padStart(2, '0');
  }

  if (lastHudSnapshot.score !== score) {
    lastHudSnapshot.score = score;
    const el = document.getElementById('hud-score');
    if (el) el.textContent = String(score);
  }

  if (lastHudSnapshot.high !== highScore) {
    lastHudSnapshot.high = highScore;
    const el = document.getElementById('hud-high');
    if (el) el.textContent = String(highScore);
  }
}

function initTouchControls() {
  const joy = document.getElementById('touch-joystick');
  const knob = document.getElementById('touch-knob');
  const fireBtn = document.getElementById('btn-touch-fire');
  const actionBtn = document.getElementById('btn-touch-action');
  const restartBtn = document.getElementById('btn-touch-restart');

  if (joy && knob) {
    let activePointerId = null;
    const deadzone = 10;

    const updateStick = (clientX, clientY) => {
      const rect = joy.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxRadius = Math.max(24, rect.width / 2 - 22);

      let dx = clientX - cx;
      let dy = clientY - cy;
      const pointerDist = Math.hypot(dx, dy);
      if (pointerDist > maxRadius) {
        dx = (dx / pointerDist) * maxRadius;
        dy = (dy / pointerDist) * maxRadius;
      }

      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      window.touchInput.left = dx < -deadzone;
      window.touchInput.right = dx > deadzone;
      window.touchInput.up = dy < -deadzone;
      window.touchInput.down = dy > deadzone;
    };

    const releaseStick = () => {
      activePointerId = null;
      joy.classList.remove('is-active');
      knob.style.transform = 'translate(-50%, -50%)';
      window.touchInput.left = false;
      window.touchInput.right = false;
      window.touchInput.up = false;
      window.touchInput.down = false;
    };

    joy.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      gameAudio.markUnlocked();
      activePointerId = e.pointerId;
      if (typeof joy.setPointerCapture === 'function') {
        try { joy.setPointerCapture(e.pointerId); } catch (err) {}
      }
      joy.classList.add('is-active');
      updateStick(e.clientX, e.clientY);
    });

    joy.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activePointerId) return;
      e.preventDefault();
      updateStick(e.clientX, e.clientY);
    });

    joy.addEventListener('pointerup', (e) => {
      if (e.pointerId !== activePointerId) return;
      releaseStick();
    });

    joy.addEventListener('pointercancel', (e) => {
      if (e.pointerId !== activePointerId) return;
      releaseStick();
    });

    joy.addEventListener('lostpointercapture', releaseStick);
  }

  if (fireBtn) {
    let activeFirePointerId = null;

    const startFire = (e) => {
      e.preventDefault();
      gameAudio.markUnlocked();
      if (gameState === 'START' || gameState === 'ENDGAME') {
        startNewGame();
        return;
      }
      activeFirePointerId = e.pointerId;
      if (typeof fireBtn.setPointerCapture === 'function') {
        try { fireBtn.setPointerCapture(e.pointerId); } catch (err) {}
      }
      window.touchInput.fire = true;
      fireBtn.classList.add('is-pressed');
    };

    const stopFire = (e) => {
      if (e && e.pointerId !== undefined && activeFirePointerId !== null && e.pointerId !== activeFirePointerId) {
        return;
      }
      activeFirePointerId = null;
      window.touchInput.fire = false;
      fireBtn.classList.remove('is-pressed');
    };

    fireBtn.addEventListener('pointerdown', startFire);
    fireBtn.addEventListener('pointerup', stopFire);
    fireBtn.addEventListener('pointercancel', stopFire);
    fireBtn.addEventListener('lostpointercapture', () => stopFire());
  }

  if (actionBtn) {
    actionBtn.addEventListener('click', (e) => {
      gameAudio.markUnlocked();
      if (gameState === 'START' || gameState === 'ENDGAME') {
        startNewGame();
      } else if (gameState === 'INGAME' || gameState === 'PAUSED') {
        togglePause();
      }
      if (e.detail > 0) actionBtn.blur();
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener('click', (e) => {
      gameAudio.markUnlocked();
      if (gameState === 'PAUSED') {
        startNewGame();
      }
      if (e.detail > 0) restartBtn.blur();
    });
  }
}

function initUIControls() {
  if (uiInitialized || typeof document === 'undefined') return;
  uiInitialized = true;

  const bindClick = (id, fn) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', (e) => {
        fn();
        if (e.detail > 0) el.blur();
      });
    }
  };

  bindClick('btn-pause', () => {
    if (gameState === 'INGAME' || gameState === 'PAUSED') togglePause();
  });
  bindClick('btn-mute', toggleMute);
  bindClick('btn-crt', toggleCRT);
  bindClick('btn-fx', toggleReducedFX);

  initTouchControls();

  const canvasHolder = document.getElementById('canvas-holder');
  if (canvasHolder) {
    canvasHolder.addEventListener('click', () => {
      gameAudio.markUnlocked();
      if (gameState === 'START' || gameState === 'ENDGAME') {
        startNewGame();
      }
    });
    canvasHolder.addEventListener('keydown', (e) => {
      if (e.key === ' ' && (gameState === 'START' || gameState === 'ENDGAME')) {
        e.preventDefault();
        gameAudio.markUnlocked();
        startNewGame();
      }
    });
  }

  // Prevent arrow keys & space from scrolling the viewport
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }
  }, { passive: false });

  window.addEventListener('blur', resetTouchInput);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) resetTouchInput();
  });

  // Audio hint handling
  const audioHint = document.getElementById('audio-hint');
  window.addEventListener('centipede:audioblocked', () => {
    if (audioHint && !gameAudio.muted) audioHint.hidden = false;
  });
  window.addEventListener('centipede:audiounlocked', () => {
    if (audioHint) audioHint.hidden = true;
  });
  window.addEventListener('pointerdown', () => {
    gameAudio.markUnlocked();
  }, { once: true });
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    loadPersistedState();
    applyLevelThemeToDOM();
    initUIControls();
    syncDOMState();
  });
}
