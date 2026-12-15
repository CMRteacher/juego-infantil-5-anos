// ============================================================================
// GAMES-ARCADE.JS - Juegos de acción con física fluida delta-time (60/120fps),
// teclado + táctil + D-Pad continuo, Comecocos real con laberinto y superpoderes,
// bosque nocturno vivo y cielo alpino con paralaje.
// ============================================================================

let activeKeyDownHandler = null;
let activeKeyUpHandler = null;
let heldKeys = new Set();

function clearArcadeInputs() {
  heldKeys.clear();
  if (activeKeyDownHandler) {
    window.removeEventListener("keydown", activeKeyDownHandler);
    activeKeyDownHandler = null;
  }
  if (activeKeyUpHandler) {
    window.removeEventListener("keyup", activeKeyUpHandler);
    activeKeyUpHandler = null;
  }
}

function bindArcadeKeys(onDown) {
  clearArcadeInputs();
  activeKeyDownHandler = (e) => {
    const k = e.key;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(k)) {
      e.preventDefault();
    }
    heldKeys.add(k.toLowerCase());
    if (onDown) onDown(k.toLowerCase(), e);
  };
  activeKeyUpHandler = (e) => {
    heldKeys.delete(e.key.toLowerCase());
  };
  window.addEventListener("keydown", activeKeyDownHandler, { passive: false });
  window.addEventListener("keyup", activeKeyUpHandler);
}

// Helper for press-and-hold D-Pad buttons
function bindHoldButton(btn, keyName) {
  if (!btn) return;
  const start = (e) => {
    if (e.cancelable) e.preventDefault();
    heldKeys.add(keyName);
    btn.classList.add("pressed");
  };
  const stop = () => {
    heldKeys.delete(keyName);
    btn.classList.remove("pressed");
  };
  btn.addEventListener("pointerdown", start);
  btn.addEventListener("pointerup", stop);
  btn.addEventListener("pointerleave", stop);
  btn.addEventListener("pointercancel", stop);
}

// ============================================================================
// JUEGO 1: EL BÚHO Y SU ALIMENTACIÓN (BOSQUE NOCTURNO VIVO Y FÍSICA REAL)
// ============================================================================
const owlRoutesDeck = new Deck([
  {
    name: "Bosque de la Luna Llena",
    start: { x: 95, y: 205 },
    mice: [
      { x: 350, y: 95, homeX: 350, homeY: 95, range: 45, phase: 0 },
      { x: 685, y: 315, homeX: 685, homeY: 315, range: 52, phase: 1.8 },
      { x: 965, y: 120, homeX: 965, homeY: 120, range: 42, phase: 3.4 }
    ],
    obstacles: [
      { x: 225, y: 155, w: 86, h: 86, type: "tree" },
      { x: 515, y: 72, w: 94, h: 88, type: "house" },
      { x: 795, y: 215, w: 84, h: 76, type: "rock" }
    ]
  },
  {
    name: "Aldea Dormida",
    start: { x: 95, y: 95 },
    mice: [
      { x: 285, y: 325, homeX: 285, homeY: 325, range: 48, phase: 0.5 },
      { x: 645, y: 100, homeX: 645, homeY: 100, range: 50, phase: 2.1 },
      { x: 955, y: 300, homeX: 955, homeY: 300, range: 44, phase: 4.0 }
    ],
    obstacles: [
      { x: 215, y: 108, w: 94, h: 88, type: "house" },
      { x: 475, y: 215, w: 86, h: 86, type: "tree" },
      { x: 755, y: 118, w: 94, h: 88, type: "house" }
    ]
  },
  {
    name: "Sendero de los Pinos",
    start: { x: 95, y: 310 },
    mice: [
      { x: 385, y: 105, homeX: 385, homeY: 105, range: 46, phase: 1.1 },
      { x: 700, y: 295, homeX: 700, homeY: 295, range: 52, phase: 2.8 },
      { x: 960, y: 95, homeX: 960, homeY: 95, range: 40, phase: 4.9 }
    ],
    obstacles: [
      { x: 235, y: 205, w: 86, h: 86, type: "tree" },
      { x: 535, y: 108, w: 84, h: 76, type: "rock" },
      { x: 805, y: 185, w: 86, h: 86, type: "tree" }
    ]
  },
  {
    name: "Graneros del Río",
    start: { x: 95, y: 205 },
    mice: [
      { x: 325, y: 315, homeX: 325, homeY: 315, range: 45, phase: 0.3 },
      { x: 615, y: 95, homeX: 615, homeY: 95, range: 50, phase: 2.4 },
      { x: 945, y: 255, homeX: 945, homeY: 255, range: 44, phase: 5.1 }
    ],
    obstacles: [
      { x: 208, y: 78, w: 94, h: 88, type: "house" },
      { x: 458, y: 208, w: 84, h: 76, type: "rock" },
      { x: 738, y: 108, w: 86, h: 86, type: "tree" }
    ]
  },
  {
    name: "Bosque Encantado",
    start: { x: 95, y: 112 },
    mice: [
      { x: 410, y: 295, homeX: 410, homeY: 295, range: 46, phase: 0.9 },
      { x: 690, y: 110, homeX: 690, homeY: 110, range: 48, phase: 3.1 },
      { x: 955, y: 308, homeX: 955, homeY: 308, range: 42, phase: 4.5 }
    ],
    obstacles: [
      { x: 235, y: 188, w: 86, h: 86, type: "tree" },
      { x: 518, y: 88, w: 94, h: 88, type: "house" },
      { x: 788, y: 208, w: 94, h: 88, type: "house" }
    ]
  }
]);

const owlDietFactsDeck = new Deck([
  "¡Los búhos son aves rapaces nocturnas que se alimentan principalmente de pequeños ratones de campo, topillos e insectos!",
  "¡Gracias a su oído súper fino, el búho puede escuchar a un ratón caminar bajo la hierba o la nieve en plena oscuridad!",
  "¡El búho se traga sus presas enteras y luego expulsa bolitas llamadas egagrópilas con los huesecitos y el pelo!",
  "¡Los búhos cazan de noche en silencio total porque sus plumas tienen bordes suaves que no hacen ruido al volar!"
]);

function startGame1(isNextRoute = false) {
  stopActiveLoops();
  clearArcadeInputs();
  const route = owlRoutesDeck.next();
  const box = document.getElementById("stage-content");
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title neon-title">🦉 1. El Búho y su Alimentación — ${route.name}</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-scores" onclick="RealAudio.playBirdCall('buho')" title="Escuchar al búho">🔊 Búho</button>
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <div id="owl-mission-box" style="background:rgba(30,58,138,0.85); border:2px solid #38bdf8; padding:8px 18px; border-radius:14px; font-size:1.1rem; color:#fde047; margin-bottom:6px; text-align:center; width:100%; max-width:1100px;">
      🌙 ¡Vuela en silencio por el bosque! Esquiva árboles, casas y rocas para atrapar los <strong id="owl-mice-rem">3</strong> ratones.
    </div>
    <canvas id="owlCanvas" class="pdi-canvas" width="1100" height="410"></canvas>
    <div class="dpad-center">
      <div class="dpad-row"><button id="owl-up" class="dpad-btn">⬆️</button></div>
      <div class="dpad-row">
        <button id="owl-left" class="dpad-btn">⬅️</button>
        <button id="owl-down" class="dpad-btn">⬇️</button>
        <button id="owl-right" class="dpad-btn">➡️</button>
      </div>
    </div>
  `;

  RealAudio.playBirdCall("buho");
  if (!isNextRoute) {
    speakSequential("Guía al búho por el bosque nocturno evitando árboles, casas y rocas para cazar los ratones.");
  }

  const canvas = document.getElementById("owlCanvas");
  const ctx = canvas.getContext("2d");
  const particles = RealCanvasArt.createParticleSystem();

  const stars = Array.from({ length: 65 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * (canvas.height * 0.65),
    r: Math.random() * 1.8 + 0.7,
    speed: 1.5 + Math.random() * 2.5,
    phase: Math.random() * Math.PI * 2
  }));
  const fireflies = Array.from({ length: 18 }, () => ({
    x: Math.random() * canvas.width,
    y: 80 + Math.random() * (canvas.height - 130),
    sx: 0.6 + Math.random() * 1.1,
    sy: 0.7 + Math.random() * 1.2,
    phase: Math.random() * Math.PI * 2
  }));

  const owl = {
    x: route.start.x, y: route.start.y,
    vx: 0, vy: 0,
    targetX: null, targetY: null,
    hurtTimer: 0,
    bumpCooldown: 0,
    featherTimer: 0
  };
  let mice = route.mice.map(m => ({ ...m, dirX: 1 }));
  const obstacles = route.obstacles.map(o => ({ ...o }));

  bindArcadeKeys();
  bindHoldButton(document.getElementById("owl-up"), "arrowup");
  bindHoldButton(document.getElementById("owl-down"), "arrowdown");
  bindHoldButton(document.getElementById("owl-left"), "arrowleft");
  bindHoldButton(document.getElementById("owl-right"), "arrowright");

  const setPointerTarget = (e) => {
    if (e.cancelable) e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const cx = (e.touches && e.touches.length > 0) ? e.touches[0].clientX : e.clientX;
    const cy = (e.touches && e.touches.length > 0) ? e.touches[0].clientY : e.clientY;
    owl.targetX = Math.max(36, Math.min(canvas.width - 36, ((cx - rect.left) / rect.width) * canvas.width));
    owl.targetY = Math.max(36, Math.min(canvas.height - 36, ((cy - rect.top) / rect.height) * canvas.height));
  };
  canvas.addEventListener("pointerdown", (e) => { RealAudio.playWingFlap(0.85); setPointerTarget(e); });
  canvas.addEventListener("pointermove", (e) => { if (e.buttons === 1) setPointerTarget(e); });
  canvas.addEventListener("touchstart", setPointerTarget, { passive: false });
  canvas.addEventListener("touchmove", setPointerTarget, { passive: false });

  let routeCleared = false;
  let elapsed = 0;
  let lastTs = performance.now();
  let shakeTimer = 0;

  function loopOwl(now) {
    if (!document.getElementById("owlCanvas")) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (!isGamePaused) {
      elapsed += dt;
      if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

      if (!routeCleared) {
        if (owl.hurtTimer > 0) owl.hurtTimer -= dt;
        if (owl.bumpCooldown > 0) owl.bumpCooldown -= dt;

        // Keyboard / D-pad movement takes priority over touch target
        let kx = 0, ky = 0;
        if (heldKeys.has("arrowleft") || heldKeys.has("a")) kx -= 1;
        if (heldKeys.has("arrowright") || heldKeys.has("d")) kx += 1;
        if (heldKeys.has("arrowup") || heldKeys.has("w")) ky -= 1;
        if (heldKeys.has("arrowdown") || heldKeys.has("s")) ky += 1;

        const maxSpd = 320;
        if (kx !== 0 || ky !== 0) {
          owl.targetX = null; owl.targetY = null;
          const len = Math.hypot(kx, ky);
          const desVx = (kx / len) * maxSpd;
          const desVy = (ky / len) * maxSpd;
          owl.vx += (desVx - owl.vx) * Math.min(1, dt * 10);
          owl.vy += (desVy - owl.vy) * Math.min(1, dt * 10);
        } else if (owl.targetX !== null) {
          const dx = owl.targetX - owl.x;
          const dy = owl.targetY - owl.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 10) {
            owl.vx *= Math.pow(0.04, dt);
            owl.vy *= Math.pow(0.04, dt);
          } else {
            const spd = Math.min(maxSpd, dist * 4.5);
            const desVx = (dx / dist) * spd;
            const desVy = (dy / dist) * spd;
            owl.vx += (desVx - owl.vx) * Math.min(1, dt * 11);
            owl.vy += (desVy - owl.vy) * Math.min(1, dt * 11);
          }
        } else {
          owl.vx *= Math.pow(0.04, dt);
          owl.vy *= Math.pow(0.04, dt);
        }

        owl.x = Math.max(36, Math.min(canvas.width - 36, owl.x + owl.vx * dt));
        owl.y = Math.max(36, Math.min(canvas.height - 36, owl.y + owl.vy * dt));

        // Soft feathers while flying fast
        owl.featherTimer -= dt;
        if (Math.hypot(owl.vx, owl.vy) > 120 && owl.featherTimer <= 0) {
          owl.featherTimer = 0.24;
          particles.spawn(owl.x - owl.vx * 0.05, owl.y + 8, 1, {
            colors: ["#b45309", "#fde68a"],
            shape: "feather",
            minSpeed: 10, maxSpeed: 40, minR: 3, maxR: 5, gravity: 18, minLife: 0.45, maxLife: 0.8
          });
        }

        // Smooth circle-vs-rounded-rect obstacle collision sliding
        const owlR = 24;
        obstacles.forEach(obs => {
          const closestX = Math.max(obs.x + 8, Math.min(owl.x, obs.x + obs.w - 8));
          const closestY = Math.max(obs.y + 8, Math.min(owl.y, obs.y + obs.h - 8));
          const dx = owl.x - closestX;
          const dy = owl.y - closestY;
          const dist = Math.hypot(dx, dy);
          if (dist < owlR && dist > 0.001) {
            const push = (owlR - dist) + 3;
            const nx = dx / dist;
            const ny = dy / dist;
            owl.x += nx * push;
            owl.y += ny * push;
            owl.vx = nx * 170;
            owl.vy = ny * 170;
            owl.targetX = null;
            owl.targetY = null;
            if (owl.bumpCooldown <= 0) {
              owl.bumpCooldown = 1.1;
              owl.hurtTimer = 0.45;
              shakeTimer = 0.22;
              RealAudio.playSoftError();
              particles.spawn(closestX, closestY, 8, {
                colors: ["#cbd5e1", "#fde68a", "#34d399"],
                minSpeed: 40, maxSpeed: 130, gravity: 80
              });
              particles.addPopup(owl.x, owl.y - 24, "¡Cuidado!", "#fca5a5");
              speakSequential("¡Uy! Rodea ese obstáculo.");
            }
          }
        });

        // Animate gently scurrying field mice
        mice.forEach(m => {
          const prevX = m.x;
          m.x = m.homeX + Math.sin(elapsed * 1.35 + m.phase) * m.range;
          m.y = m.homeY + Math.cos(elapsed * 0.9 + m.phase) * 14;
          m.dirX = m.x >= prevX ? 1 : -1;
        });

        // Catch mice!
        for (let i = mice.length - 1; i >= 0; i--) {
          const m = mice[i];
          if (Math.hypot(m.x - owl.x, m.y - owl.y) < 44) {
            mice.splice(i, 1);
            recordResult(true);
            RealAudio.playMouseSqueak();
            RealAudio.playStepChime(3 - mice.length);
            particles.spawn(m.x, m.y, 18, {
              colors: ["#fde047", "#34d399", "#38bdf8", "#ffffff"],
              shape: "star", minSpeed: 60, maxSpeed: 210, gravity: 90
            });
            particles.addPopup(m.x, m.y - 10, "¡ÑAM! +1 🌟", "#fde047");
            const remEl = document.getElementById("owl-mice-rem");
            if (remEl) remEl.innerText = mice.length;

            if (mice.length === 0) {
              routeCleared = true;
              soundBell();
              const dietFact = owlDietFactsDeck.next();
              document.getElementById("owl-mission-box").innerText = `💡 ALIMENTACIÓN DEL BÚHO: ${dietFact}`;
              speakSequential(`¡Muy bien! ${dietFact} Vamos a otra ruta nueva.`, () => {
                if (document.getElementById("owlCanvas")) startGame1(true);
              });
            }
          }
        }
      }

      // Render living scene
      ctx.save();
      if (shakeTimer > 0) {
        ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
      }
      RealCanvasArt.drawMoonlitForestBg(ctx, canvas.width, canvas.height, elapsed, stars, fireflies);

      // Draw touch target subtle ripple if active
      if (owl.targetX !== null && Math.hypot(owl.targetX - owl.x, owl.targetY - owl.y) > 18) {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(owl.targetX, owl.targetY, 12 + Math.sin(elapsed * 8) * 3, 0, Math.PI * 2);
        ctx.stroke();
      }

      obstacles.forEach(obs => RealCanvasArt.drawForestObstacle(ctx, obs, elapsed));
      mice.forEach(m => RealCanvasArt.drawAnimatedMouse(ctx, m.x, m.y, m.dirX, elapsed));

      // Find nearest mouse for owl's gaze!
      let nearest = null;
      let bestD = Infinity;
      mice.forEach(m => {
        const d = Math.hypot(m.x - owl.x, m.y - owl.y);
        if (d < bestD) { bestD = d; nearest = m; }
      });
      RealCanvasArt.drawAnimatedOwl(ctx, owl.x, owl.y, owl.vx, owl.vy, elapsed, nearest, owl.hurtTimer > 0);
      particles.updateAndDraw(ctx, dt);
      ctx.restore();
    }

    activeLoopId = requestAnimationFrame(loopOwl);
  }
  activeLoopId = requestAnimationFrame(loopOwl);
}

// ============================================================================
// JUEGO 2: COMECOCOS REAL DEL COLIBRÍ
// Laberinto tropical real con túneles laterales, bolitas de polen, 6 flores,
// 2 Super-Flores (Power-Up que vuelve azules a los comecocos), 3 vidas,
// corner-assist suave para niños de 5 años, táctil + D-Pad + teclado.
// ============================================================================
const colibriFactsDeck2 = new Deck([
  "¡El colibrí es la única ave capaz de volar hacia atrás y quedarse quieto flotando en el aire!",
  "¡Sus diminutas alas se mueven hasta 80 veces por segundo haciendo un zumbido como una abeja!",
  "¡El colibrí necesita beber el néctar de cientos de flores cada día para tener tanta energía!",
  "¡Es el pájaro más pequeño del mundo, tanto que algunos caben en la palma de una mano!"
]);

// 3 tropical maze layouts (21 cols x 9 rows, tile = 50px -> 1050x450 logical canvas!)
// '#' = leafy bamboo wall, '.' = golden pollen dot, 'F' = exotic flower (6), 'P' = super-flower power pellet (2),
// 'S' = hummingbird start, 'C' = chaser nest, ' ' = open path/tunnel
const COMECOCOS_MAZES = [
  [
    "#####################",
    "#P..#.....F.....#..P#",
    "#.#.#.###.#.###.#.#.#",
    "#F....#...C...#....F#",
    " .###.#.## ##.#.###. ",
    "#.....#.......#.....#",
    "#.#.###.##.##.###.#.#",
    "#F..S.....F.....C..F#",
    "#####################"
  ],
  [
    "#####################",
    "#P.F....#...#....F.P#",
    "#.#####.#.#.#.#####.#",
    "#.....#...C...#.....#",
    " .###.###. .###.###. ",
    "#F....#...F...#....F#",
    "#.###.#.#####.#.###.#",
    "#..S......F......C..#",
    "#####################"
  ],
  [
    "#####################",
    "#P....#...F...#....P#",
    "#.##.##.#####.##.##.#",
    "#F......# C #......F#",
    " .#####.#   #.#####. ",
    "#.....#.......#.....#",
    "#.##.###.###.###.##.#",
    "#F..S.....F.....C..F#",
    "#####################"
  ]
];

const mazeDeck2 = new Deck([0, 1, 2]);
const FLOWER_PALETTES = [
  { petal: "#f43f5e", center: "#fde047" },
  { petal: "#ec4899", center: "#fef08a" },
  { petal: "#f59e0b", center: "#78350f" },
  { petal: "#a855f7", center: "#fde047" },
  { petal: "#38bdf8", center: "#fef08a" },
  { petal: "#fb7185", center: "#ffffff" }
];

function startGame2(isNextStage = false) {
  stopActiveLoops();
  clearArcadeInputs();

  const mazeIdx = mazeDeck2.next();
  const rawMaze = COMECOCOS_MAZES[mazeIdx];
  const ROWS = rawMaze.length;
  const COLS = rawMaze[0].length;
  const TILE = 50;
  const W = COLS * TILE; // 1050
  const H = ROWS * TILE; // 450

  const box = document.getElementById("stage-content");
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title neon-title">🌺 2. Comecocos del Colibrí — Laberinto ${mazeIdx + 1}</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-scores" onclick="RealAudio.playBirdCall('colibri')" title="Escuchar al colibrí">🔊 Colibrí</button>
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <div id="colibri-hud" style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; width:100%; max-width:1050px; background:rgba(6,78,59,0.88); border:2px solid #34d399; padding:6px 16px; border-radius:16px; margin-bottom:6px;">
      <div style="display:flex; gap:14px; align-items:center; font-weight:700; font-size:1.05rem;">
        <span id="pac-lives">❤️❤️❤️</span>
        <span style="color:#fde047;">🌺 Flores: <strong id="pac-flowers">0 / 6</strong></span>
        <span style="color:#6ee7b7;">⭐ Puntos: <strong id="pac-score">0</strong></span>
      </div>
      <div id="colibri-mission" style="font-size:0.98rem; color:#fef08a; font-weight:700; text-align:right;">
        ✨ ¡Come las flores y busca la ⭐ Súper-Flor dorada para asustar a los Comecocos!
      </div>
    </div>
    <canvas id="colibriCanvas" class="pdi-canvas" width="${W}" height="${H}" style="max-width:1050px;"></canvas>
    <div class="dpad-center">
      <div class="dpad-row"><button id="pac-up" class="dpad-btn">⬆️</button></div>
      <div class="dpad-row">
        <button id="pac-left" class="dpad-btn">⬅️</button>
        <button id="pac-down" class="dpad-btn">⬇️</button>
        <button id="pac-right" class="dpad-btn">➡️</button>
      </div>
    </div>
  `;

  if (!isNextStage) {
    RealAudio.playBirdCall("colibri");
    speakSequential("¡Bienvenido al Comecocos del Colibrí! Recoge las flores por el laberinto. Si coges una súper flor dorada podrás asustar a los comecocos.");
  }

  const canvas = document.getElementById("colibriCanvas");
  const ctx = canvas.getContext("2d");
  const particles = RealCanvasArt.createParticleSystem();

  // Parse maze into grid, pellets, flowers, powerups, spawn points
  const walls = [];
  const pellets = [];
  const flowers = [];
  const powerUps = [];
  let startPos = { x: TILE * 4.5, y: TILE * 7.5 };
  const chaserSpawns = [];
  let flowerColorIdx = 0;

  for (let r = 0; r < ROWS; r++) {
    walls[r] = [];
    for (let c = 0; c < COLS; c++) {
      const ch = rawMaze[r][c];
      const cx = c * TILE + TILE / 2;
      const cy = r * TILE + TILE / 2;
      walls[r][c] = (ch === "#");
      if (ch === ".") pellets.push({ x: cx, y: cy, eaten: false });
      if (ch === "F") {
        flowers.push({ x: cx, y: cy, eaten: false, palette: FLOWER_PALETTES[flowerColorIdx++ % FLOWER_PALETTES.length] });
      }
      if (ch === "P") powerUps.push({ x: cx, y: cy, eaten: false });
      if (ch === "S") startPos = { x: cx, y: cy };
      if (ch === "C") chaserSpawns.push({ x: cx, y: cy });
    }
  }

  const totalFlowers = flowers.length;
  const updateHud = () => {
    const eatenF = flowers.filter(f => f.eaten).length;
    const flEl = document.getElementById("pac-flowers");
    const scEl = document.getElementById("pac-score");
    const lvEl = document.getElementById("pac-lives");
    if (flEl) flEl.innerText = `${eatenF} / ${totalFlowers}`;
    if (scEl) scEl.innerText = pacScore;
    if (lvEl) lvEl.innerText = "❤️".repeat(Math.max(0, lives)) + "🖤".repeat(Math.max(0, 3 - lives));
  };

  let pacScore = 0;
  let lives = 3;
  let powerTimer = 0;
  let invulnTimer = 0;
  let shakeTimer = 0;
  let roundOver = false;

  const player = {
    x: startPos.x,
    y: startPos.y,
    dirX: 1, dirY: 0,
    wantX: 1, wantY: 0,
    angle: 0,
    speed: 175
  };

  const chaserConfigs = [
    { color: "#ef4444", speed: 94, chaseBias: 0.65 },
    { color: "#f97316", speed: 84, chaseBias: 0.45 }
  ];
  const chasers = chaserSpawns.slice(0, 2).map((sp, i) => ({
    x: sp.x, y: sp.y,
    homeX: sp.x, homeY: sp.y,
    dirX: i === 0 ? -1 : 1, dirY: 0,
    color: chaserConfigs[i % 2].color,
    speed: chaserConfigs[i % 2].speed,
    chaseBias: chaserConfigs[i % 2].chaseBias,
    angle: 0,
    respawnTimer: 0
  }));

  function isWallTile(col, row) {
    if (row < 0 || row >= ROWS) return true;
    // Allow horizontal tunnel wrap-around!
    if (col < 0 || col >= COLS) return false;
    return walls[row][col];
  }

  function canMoveDir(x, y, dx, dy) {
    const col = Math.floor(x / TILE);
    const row = Math.floor(y / TILE);
    return !isWallTile(col + dx, row + dy);
  }

  // Pointer drag / tap direction steering (super intuitive on tablets & smartboards!)
  let pointerTarget = null;
  const setDirFromPointer = (e) => {
    if (e.cancelable) e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const cx = (e.touches && e.touches.length > 0) ? e.touches[0].clientX : e.clientX;
    const cy = (e.touches && e.touches.length > 0) ? e.touches[0].clientY : e.clientY;
    pointerTarget = {
      x: ((cx - rect.left) / rect.width) * W,
      y: ((cy - rect.top) / rect.height) * H
    };
  };
  canvas.addEventListener("pointerdown", setDirFromPointer);
  canvas.addEventListener("pointermove", (e) => { if (e.buttons === 1) setDirFromPointer(e); });
  canvas.addEventListener("touchstart", setDirFromPointer, { passive: false });
  canvas.addEventListener("touchmove", setDirFromPointer, { passive: false });

  bindArcadeKeys((k) => {
    pointerTarget = null;
    if (k === "arrowup" || k === "w") { player.wantX = 0; player.wantY = -1; }
    if (k === "arrowdown" || k === "s") { player.wantX = 0; player.wantY = 1; }
    if (k === "arrowleft" || k === "a") { player.wantX = -1; player.wantY = 0; }
    if (k === "arrowright" || k === "d") { player.wantX = 1; player.wantY = 0; }
  });

  const bindPacBtn = (id, dx, dy, keyName) => {
    const el = document.getElementById(id);
    if (!el) return;
    bindHoldButton(el, keyName);
    el.addEventListener("pointerdown", () => {
      pointerTarget = null;
      player.wantX = dx;
      player.wantY = dy;
    });
  };
  bindPacBtn("pac-up", 0, -1, "arrowup");
  bindPacBtn("pac-down", 0, 1, "arrowdown");
  bindPacBtn("pac-left", -1, 0, "arrowleft");
  bindPacBtn("pac-right", 1, 0, "arrowright");

  updateHud();

  let elapsed = 0;
  let lastTs = performance.now();

  function moveEntityInMaze(ent, dt, spd, chooseDirFn) {
    const col = Math.floor(ent.x / TILE);
    const row = Math.floor(ent.y / TILE);
    const centerX = col * TILE + TILE / 2;
    const centerY = row * TILE + TILE / 2;
    const distToCenter = Math.hypot(ent.x - centerX, ent.y - centerY);

    // Smooth reversal anytime
    if (chooseDirFn && ent.wantX !== undefined) {
      if (ent.wantX === -ent.dirX && ent.wantY === -ent.dirY && (ent.wantX !== 0 || ent.wantY !== 0)) {
        ent.dirX = ent.wantX;
        ent.dirY = ent.wantY;
      }
    }

    // Corner-assist turning when near tile center (generous 11px snap for 5-year-olds!)
    if (distToCenter <= Math.max(8, spd * dt * 1.45)) {
      if (chooseDirFn) chooseDirFn(ent, col, row, centerX, centerY);
      // Stop cleanly at center if wall ahead
      if (isWallTile(col + ent.dirX, row + ent.dirY)) {
        ent.x = centerX;
        ent.y = centerY;
        return;
      }
    }

    ent.x += ent.dirX * spd * dt;
    ent.y += ent.dirY * spd * dt;

    // Keep smoothly aligned to corridor centerline on perpendicular axis
    if (ent.dirX !== 0) ent.y += (centerY - ent.y) * Math.min(1, dt * 16);
    if (ent.dirY !== 0) ent.x += (centerX - ent.x) * Math.min(1, dt * 16);

    // Side tunnel wrap-around!
    if (ent.x < -TILE * 0.35) ent.x = W + TILE * 0.3;
    if (ent.x > W + TILE * 0.35) ent.x = -TILE * 0.3;

    if (ent.dirX !== 0 || ent.dirY !== 0) {
      ent.angle = Math.atan2(ent.dirY, ent.dirX);
    }
  }

  function loopPac(now) {
    if (!document.getElementById("colibriCanvas")) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (!isGamePaused) {
      elapsed += dt;
      if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

      if (!roundOver) {
        if (powerTimer > 0) powerTimer = Math.max(0, powerTimer - dt);
        if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);

        // Held keys update desired direction continuously
        if (heldKeys.has("arrowup") || heldKeys.has("w")) { player.wantX = 0; player.wantY = -1; }
        else if (heldKeys.has("arrowdown") || heldKeys.has("s")) { player.wantX = 0; player.wantY = 1; }
        else if (heldKeys.has("arrowleft") || heldKeys.has("a")) { player.wantX = -1; player.wantY = 0; }
        else if (heldKeys.has("arrowright") || heldKeys.has("d")) { player.wantX = 1; player.wantY = 0; }
        else if (pointerTarget) {
          const dx = pointerTarget.x - player.x;
          const dy = pointerTarget.y - player.y;
          if (Math.hypot(dx, dy) < 16) {
            pointerTarget = null;
          } else {
            // Smart corridor-aware preference toward finger!
            const horiz = { dx: dx >= 0 ? 1 : -1, dy: 0 };
            const vert = { dx: 0, dy: dy >= 0 ? 1 : -1 };
            const primary = Math.abs(dx) >= Math.abs(dy) ? horiz : vert;
            const secondary = Math.abs(dx) >= Math.abs(dy) ? vert : horiz;
            if (canMoveDir(player.x, player.y, primary.dx, primary.dy)) {
              player.wantX = primary.dx; player.wantY = primary.dy;
            } else if (canMoveDir(player.x, player.y, secondary.dx, secondary.dy)) {
              player.wantX = secondary.dx; player.wantY = secondary.dy;
            }
          }
        }

        const pSpeed = powerTimer > 0 ? player.speed * 1.18 : player.speed;
        moveEntityInMaze(player, dt, pSpeed, (ent, col, row, cx, cy) => {
          if ((ent.wantX !== ent.dirX || ent.wantY !== ent.dirY) && !isWallTile(col + ent.wantX, row + ent.wantY)) {
            ent.x = cx;
            ent.y = cy;
            ent.dirX = ent.wantX;
            ent.dirY = ent.wantY;
          }
        });

        // Subtle sparkling trail when moving
        if (Math.random() < (powerTimer > 0 ? 0.45 : 0.16)) {
          particles.spawn(player.x - Math.cos(player.angle) * 14, player.y - Math.sin(player.angle) * 14, 1, {
            colors: powerTimer > 0 ? ["#fde047", "#38bdf8"] : ["#34d399", "#a7f3d0"],
            minSpeed: 8, maxSpeed: 30, minR: 2, maxR: 4, gravity: 0, minLife: 0.25, maxLife: 0.45
          });
        }

        // Collect golden pollen dots
        pellets.forEach(p => {
          if (!p.eaten && Math.hypot(p.x - player.x, p.y - player.y) < 22) {
            p.eaten = true;
            pacScore += 5;
            RealAudio.playPollenChomp();
            updateHud();
          }
        });

        // Collect Super-Flores (Power-Up!)
        powerUps.forEach(pu => {
          if (!pu.eaten && Math.hypot(pu.x - player.x, pu.y - player.y) < 28) {
            pu.eaten = true;
            powerTimer = 7.5;
            pacScore += 50;
            RealAudio.playPowerUp();
            particles.spawn(pu.x, pu.y, 24, {
              colors: ["#fde047", "#f59e0b", "#ffffff", "#38bdf8"],
              shape: "star", minSpeed: 70, maxSpeed: 240, gravity: 40
            });
            particles.addPopup(pu.x, pu.y - 12, "⚡ ¡SÚPER PODER!", "#fde047");
            const mEl = document.getElementById("colibri-mission");
            if (mEl) mEl.innerText = "⚡ ¡SÚPER PODER ACTIVO! ¡Ahora puedes asustar a los Comecocos azules!";
            updateHud();
          }
        });

        // Collect Exotic Flowers (main objective!)
        flowers.forEach(fl => {
          if (!fl.eaten && Math.hypot(fl.x - player.x, fl.y - player.y) < 28) {
            fl.eaten = true;
            pacScore += 25;
            recordResult(true);
            RealAudio.playNectarSip();
            particles.spawn(fl.x, fl.y, 20, {
              colors: [fl.palette.petal, fl.palette.center, "#fde047", "#ffffff"],
              shape: "star", minSpeed: 60, maxSpeed: 200, gravity: 60
            });
            particles.addPopup(fl.x, fl.y - 12, "🌺 ¡NÉCTAR! +25", "#f9a8d4");
            updateHud();

            if (flowers.every(f => f.eaten)) {
              roundOver = true;
              soundBell();
              const cFact = colibriFactsDeck2.next();
              const mEl = document.getElementById("colibri-mission");
              if (mEl) mEl.innerText = `🌺 CURIOSIDAD DEL COLIBRÍ: ${cFact}`;
              speakSequential(`¡Fantástico! Has recogido todas las flores. ${cFact} Vamos a un laberinto nuevo.`, () => {
                if (document.getElementById("colibriCanvas")) startGame2(true);
              });
            }
          }
        });

        // Update Comecocos Chasers with real maze navigation!
        const dirs = [{ dx: 1, dy: 0 }, { dx: -1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }];
        chasers.forEach(ch => {
          if (ch.respawnTimer > 0) {
            ch.respawnTimer -= dt;
            return;
          }
          const chSpeed = powerTimer > 0 ? ch.speed * 0.72 : ch.speed;
          moveEntityInMaze(ch, dt, chSpeed, (ent, col, row, cx, cy) => {
            // Find valid exits (avoid reversing unless dead end)
            const valid = dirs.filter(d =>
              !isWallTile(col + d.dx, row + d.dy) &&
              !(d.dx === -ent.dirX && d.dy === -ent.dirY)
            );
            const choices = valid.length > 0 ? valid : dirs.filter(d => !isWallTile(col + d.dx, row + d.dy));
            if (choices.length === 0) return;

            let picked = choices[0];
            if (powerTimer > 0) {
              // Flee AWAY from hummingbird!
              let maxD = -1;
              choices.forEach(d => {
                const nx = (col + d.dx) * TILE + TILE / 2;
                const ny = (row + d.dy) * TILE + TILE / 2;
                const dist = Math.hypot(nx - player.x, ny - player.y);
                if (dist > maxD) { maxD = dist; picked = d; }
              });
            } else if (Math.random() < ent.chaseBias) {
              // Smart chase toward hummingbird
              let minD = Infinity;
              choices.forEach(d => {
                const nx = (col + d.dx) * TILE + TILE / 2;
                const ny = (row + d.dy) * TILE + TILE / 2;
                const dist = Math.hypot(nx - player.x, ny - player.y);
                if (dist < minD) { minD = dist; picked = d; }
              });
            } else {
              picked = choices[Math.floor(Math.random() * choices.length)];
            }
            if (picked.dx !== ent.dirX || picked.dy !== ent.dirY) {
              ent.x = cx;
              ent.y = cy;
              ent.dirX = picked.dx;
              ent.dirY = picked.dy;
            }
          });

          // Collision between hummingbird and chaser
          if (Math.hypot(ch.x - player.x, ch.y - player.y) < 30) {
            if (powerTimer > 0) {
              // ZAP! Scared Comecocos sent back to nest for bonus points!
              pacScore += 100;
              recordResult(true);
              RealAudio.playChaserZap();
              particles.spawn(ch.x, ch.y, 24, {
                colors: ["#38bdf8", "#fde047", "#ffffff"],
                shape: "star", minSpeed: 80, maxSpeed: 240, gravity: 40
              });
              particles.addPopup(ch.x, ch.y - 14, "¡ZAS! +100 ⭐", "#38bdf8");
              ch.x = ch.homeX;
              ch.y = ch.homeY;
              ch.respawnTimer = 2.8;
              updateHud();
            } else if (invulnTimer <= 0) {
              lives--;
              recordResult(false);
              shakeTimer = 0.3;
              RealAudio.playSoftError();
              particles.spawn(player.x, player.y, 18, {
                colors: ["#ef4444", "#fde047", "#f97316"],
                minSpeed: 70, maxSpeed: 190, gravity: 90
              });
              updateHud();
              if (lives <= 0) {
                roundOver = true;
                triggerGameOverModal("👾 ¡TE ATRAPÓ EL COMECOCOS!");
              } else {
                invulnTimer = 2.4;
                player.x = startPos.x;
                player.y = startPos.y;
                pointerTarget = null;
                particles.addPopup(player.x, player.y - 22, "¡Cuidado! ❤️", "#fca5a5");
                speakSequential("¡Uy, casi! Todavía tienes vidas, sigue buscando flores.");
              }
            }
          }
        });
      }

      // ===== RENDER LUSH TROPICAL PAC-MAN MAZE =====
      ctx.save();
      if (shakeTimer > 0) ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);

      // Deep lush rainforest floor gradient
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#022c22");
      bg.addColorStop(0.5, "#042f2e");
      bg.addColorStop(1, "#052e16");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle mossy grid pattern on corridors
      ctx.strokeStyle = "rgba(16, 185, 129, 0.07)";
      ctx.lineWidth = 1;
      for (let c = 0; c <= COLS; c++) {
        ctx.beginPath(); ctx.moveTo(c * TILE, 0); ctx.lineTo(c * TILE, H); ctx.stroke();
      }
      for (let r = 0; r <= ROWS; r++) {
        ctx.beginPath(); ctx.moveTo(0, r * TILE); ctx.lineTo(W, r * TILE); ctx.stroke();
      }

      // Glowing tropical hedge / neon bamboo walls
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (!walls[r][c]) continue;
          const wx = c * TILE + 4;
          const wy = r * TILE + 4;
          const ws = TILE - 8;
          const wGrad = ctx.createLinearGradient(wx, wy, wx, wy + ws);
          wGrad.addColorStop(0, "#059669");
          wGrad.addColorStop(1, "#064e3b");
          ctx.fillStyle = wGrad;
          ctx.beginPath();
          ctx.roundRect(wx, wy, ws, ws, 11);
          ctx.fill();
          ctx.strokeStyle = "#34d399";
          ctx.lineWidth = 2.4;
          ctx.stroke();

          // Tiny leaf highlight inside wall block
          ctx.fillStyle = "rgba(167, 243, 208, 0.16)";
          ctx.beginPath();
          ctx.ellipse(wx + ws * 0.35, wy + ws * 0.3, 8, 4, -0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Side tunnel glow markers
      [0, W - 8].forEach(tx => {
        ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
        ctx.fillRect(tx, 4 * TILE + 6, 8, TILE - 12);
      });

      // Golden pollen pellets
      pellets.forEach(p => {
        if (p.eaten) return;
        ctx.fillStyle = "#fde68a";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Exotic flowers & Super-Flores
      flowers.forEach(fl => {
        if (!fl.eaten) RealCanvasArt.drawExoticFlower(ctx, fl.x, fl.y, fl.palette, elapsed, false);
      });
      powerUps.forEach(pu => {
        if (!pu.eaten) RealCanvasArt.drawExoticFlower(ctx, pu.x, pu.y, null, elapsed, true);
      });

      // Touch guide marker
      if (pointerTarget) {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(pointerTarget.x, pointerTarget.y, 12 + Math.sin(elapsed * 9) * 3, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Power-up timer bar at top of canvas
      if (powerTimer > 0) {
        const ratio = powerTimer / 7.5;
        ctx.fillStyle = "rgba(15, 23, 42, 0.7)";
        ctx.beginPath(); ctx.roundRect(W / 2 - 140, 8, 280, 14, 7); ctx.fill();
        ctx.fillStyle = powerTimer < 2.2 && Math.floor(elapsed * 10) % 2 === 0 ? "#f8fafc" : "#fde047";
        ctx.beginPath(); ctx.roundRect(W / 2 - 138, 10, 276 * ratio, 10, 5); ctx.fill();
      }

      // Comecocos chasers
      const blinking = powerTimer > 0 && powerTimer < 2.2 && Math.floor(elapsed * 10) % 2 === 0;
      chasers.forEach(ch => {
        if (ch.respawnTimer > 0) return;
        RealCanvasArt.drawComecocosChaser(ctx, ch.x, ch.y, ch.angle, ch.color, elapsed, powerTimer > 0, blinking);
      });

      // Hummingbird hero
      RealCanvasArt.drawAnimatedHummingbird(ctx, player.x, player.y, player.angle, elapsed, powerTimer > 0, invulnTimer > 0);
      particles.updateAndDraw(ctx, dt);
      ctx.restore();
    }

    activeLoopId = requestAnimationFrame(loopPac);
  }
  activeLoopId = requestAnimationFrame(loopPac);
}

// ============================================================================
// JUEGO 3: ÁGUILA DE LAS SUMAS (CIELO ALPINO PARALAJE Y ÁGUILA REAL ARTICULADA)
// ============================================================================
const retryMessagesDeck = new Deck([
  "¡No pasa nada, inténtalo de nuevo!",
  "¡Casi! Prueba otra vez, tú puedes.",
  "¡Ánimo, vuelve a intentarlo!",
  "¡Uy, por poquito! Busca bien el resultado.",
  "¡Tranquilo, inténtalo otra vez que lo vas a conseguir!",
  "¡Buen intento! Fíjate bien y prueba de nuevo.",
  "¡Sigue así, vuelve a probar!",
  "¡No te preocupes, inténtalo una vez más!"
]);

let sumDifficulty = "facil";
let eagleLane = 1;
let sumsCompletedInSession = 0;

const sumsDeckFacil = new Deck([
  { a: 1, b: 1 }, { a: 2, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 2 },
  { a: 3, b: 1 }, { a: 1, b: 3 }, { a: 3, b: 2 }, { a: 2, b: 3 },
  { a: 4, b: 1 }, { a: 1, b: 4 }, { a: 3, b: 3 }, { a: 4, b: 2 }
]);
const sumsDeckMedio = new Deck([
  { a: 4, b: 3 }, { a: 5, b: 2 }, { a: 3, b: 5 }, { a: 4, b: 4 },
  { a: 5, b: 3 }, { a: 6, b: 2 }, { a: 5, b: 4 }, { a: 6, b: 3 },
  { a: 7, b: 2 }, { a: 6, b: 4 }, { a: 7, b: 3 }, { a: 5, b: 5 }
]);
const sumsDeckDificil = new Deck([
  { a: 8, b: 5 }, { a: 9, b: 4 }, { a: 7, b: 7 }, { a: 9, b: 6 },
  { a: 8, b: 8 }, { a: 10, b: 5 }, { a: 9, b: 8 }, { a: 10, b: 7 },
  { a: 11, b: 6 }, { a: 12, b: 5 }, { a: 10, b: 9 }, { a: 11, b: 8 }
]);

const eagleFactsDeck = new Deck([
  "¡Curiosidad del Águila: Su vista es hasta ocho veces más potente que la de las personas y puede ver un conejo a dos kilómetros!",
  "¡Curiosidad del Águila: Construyen los nidos más grandes del mundo en lo alto de los árboles y rocas, y los usan muchos años!",
  "¡Curiosidad del Águila: Sus garras son tan fuertes que pueden atrapar peces y presas volando a gran velocidad!",
  "¡Curiosidad del Águila: Pueden aprovechar las corrientes de aire caliente para planear sin mover apenas sus enormes alas!",
  "¡Curiosidad del Águila: Cuando un águila pierde una pluma de un ala, también pierde la misma pluma del otro lado para mantener el equilibrio!",
  "¡Curiosidad del Águila: El águila real puede vivir más de treinta años en libertad surcando las altas montañas!",
  "¡Curiosidad del Águila: Sus ojos tienen dos párpados especiales que limpian y protegen su vista del viento y el sol!",
  "¡Curiosidad del Águila: Pueden volar a más de tres mil metros de altura donde casi no llegan otras aves!",
  "¡Curiosidad del Águila: Al nacer, los aguiluchos están cubiertos de un plumón blanco muy suave y calentito!"
]);

function startGame3() {
  stopActiveLoops();
  clearArcadeInputs();
  sumsCompletedInSession = 0;
  const box = document.getElementById("stage-content");
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title neon-title">🦅 3. Águila de las Sumas — Elige Nivel</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-scores" onclick="RealAudio.playBirdCall('aguila')">🔊 Águila</button>
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <p style="font-size:1.3rem; color:#fde047; text-align:center; margin-bottom:15px;">Selecciona el nivel de dificultad para el águila matemática:</p>
    <div style="display:flex; gap:20px; justify-content:center; flex-wrap:wrap; margin:auto;">
      <button class="btn-pill btn-scores" style="font-size:1.35rem; padding:18px 32px;" onclick="initSumLevel('facil')">🟢 Nivel Fácil (Visual)</button>
      <button class="btn-pill btn-pause" style="font-size:1.35rem; padding:18px 32px;" onclick="initSumLevel('medio')">🟡 Nivel Medio (Más rápido)</button>
      <button class="btn-pill btn-menu" style="font-size:1.35rem; padding:18px 32px;" onclick="initSumLevel('dificil')">🔴 Nivel Difícil (Hasta el 20)</button>
    </div>
  `;
  RealAudio.playBirdCall("aguila");
  speakSequential("Elige el nivel de dificultad para las sumas del águila: fácil, medio o difícil.");
}

function initSumLevel(lvl) {
  sumDifficulty = lvl;
  runSumGameLoop();
}

function runSumGameLoop() {
  stopActiveLoops();
  clearArcadeInputs();
  const problem = sumDifficulty === "facil" ? sumsDeckFacil.next()
    : sumDifficulty === "medio" ? sumsDeckMedio.next()
    : sumsDeckDificil.next();
  const { a, b } = problem;
  const ans = a + b;

  const box = document.getElementById("stage-content");
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title neon-title">🦅 3. Águila de las Sumas (${sumDifficulty.toUpperCase()})</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <div id="eagle-fact-bar" style="background:rgba(15,23,42,0.9); border:3px solid #fbbf24; padding:6px 22px; border-radius:18px; display:flex; align-items:center; gap:20px; margin-bottom:4px; flex-wrap:wrap; justify-content:center;">
      <span style="font-family:'Righteous'; font-size:2.2rem; color:#fde047;">${a} + ${b} = ?</span>
      ${sumDifficulty === "facil" ? `<span style="font-size:1.55rem;">${"🐟".repeat(a)} ➕ ${"🐟".repeat(b)}</span>` : ""}
    </div>
    <canvas id="eagleCanvas" class="pdi-canvas" width="1100" height="390"></canvas>
    <div class="dpad-center">
      <div class="dpad-row">
        <button class="dpad-btn" style="width:175px; font-size:1.22rem;" onclick="moveEagleLane(-1)">⬆️ SUBIR</button>
        <button class="dpad-btn" style="width:175px; font-size:1.22rem;" onclick="moveEagleLane(1)">⬇️ BAJAR</button>
      </div>
    </div>
  `;
  speakSequential(`Cuánto es ${a} más ${b}`);

  const canvas = document.getElementById("eagleCanvas");
  const ctx = canvas.getContext("2d");
  const particles = RealCanvasArt.createParticleSystem();

  const laneY = [78, 195, 312];
  let eagleY = laneY[eagleLane];
  let eagleVy = 0;

  window.moveEagleLane = (delta) => {
    const next = Math.max(0, Math.min(2, eagleLane + delta));
    if (next !== eagleLane) {
      eagleLane = next;
      RealAudio.playWingFlap(delta < 0 ? 1.15 : 0.85);
    }
  };
  bindArcadeKeys((k) => {
    if (k === "arrowup" || k === "w") window.moveEagleLane(-1);
    if (k === "arrowdown" || k === "s") window.moveEagleLane(1);
  });

  const optsSet = new Set([ans]);
  while (optsSet.size < 3) optsSet.add(Math.max(1, ans + (Math.floor(Math.random() * 6) - 3)));
  const shuffledOpts = Array.from(optsSet).sort(() => Math.random() - 0.5);
  const clouds = shuffledOpts.map((val, idx) => ({
    x: 1030 + idx * 35, y: laneY[idx], lane: idx, val, exploded: false
  }));

  const cloudSpeed = sumDifficulty === "facil" ? 95 : sumDifficulty === "medio" ? 130 : 155;
  let roundResolved = false;
  let scrollX = 0;
  let elapsed = 0;
  let lastTs = performance.now();

  function resolveEagleCloud(cl) {
    if (cl.exploded || roundResolved) return;
    if (cl.val === ans) {
      roundResolved = true;
      sumsCompletedInSession++;
      recordResult(true);
      soundBell();
      particles.spawn(cl.x, cl.y, 28, {
        colors: ["#fde047", "#38bdf8", "#34d399", "#ffffff"],
        shape: "star", minSpeed: 80, maxSpeed: 260, gravity: 80
      });
      particles.addPopup(cl.x, cl.y - 18, `¡${ans}! 🌟`, "#fde047");

      if (sumsCompletedInSession % 3 === 0) {
        const fact = eagleFactsDeck.next();
        document.getElementById("eagle-fact-bar").innerHTML = `<span style="font-size:1.1rem; color:#6ee7b7; font-weight:700;">🦅 ${fact}</span>`;
        speakSequential(`¡Excelente! ${a} más ${b} son ${ans}. ${fact}`, () => {
          if (document.getElementById("eagleCanvas")) runSumGameLoop();
        });
      } else {
        speakSequential(`¡Excelente! ${a} más ${b} son ${ans}`, () => {
          if (document.getElementById("eagleCanvas")) runSumGameLoop();
        });
      }
    } else {
      cl.exploded = true;
      recordResult(false);
      RealAudio.playCloudPop();
      speakSequential(retryMessagesDeck.next());
      particles.spawn(cl.x, cl.y, 20, {
        colors: ["#e2e8f0", "#cbd5e1", "#94a3b8", "#fca5a5"],
        shape: "smoke", minSpeed: 40, maxSpeed: 150, gravity: -20, minR: 7, maxR: 15
      });
      particles.addPopup(cl.x, cl.y - 10, "¡Prueba otra!", "#fca5a5");
    }
  }

  const handleTap = (e) => {
    if (e.cancelable) e.preventDefault();
    if (isGamePaused || roundResolved) return;
    const rect = canvas.getBoundingClientRect();
    const cx = (e.touches && e.touches.length > 0) ? e.touches[0].clientX : e.clientX;
    const cy = (e.touches && e.touches.length > 0) ? e.touches[0].clientY : e.clientY;
    const x = ((cx - rect.left) / rect.width) * canvas.width;
    const y = ((cy - rect.top) / rect.height) * canvas.height;

    const newLane = y < 136 ? 0 : (y < 254 ? 1 : 2);
    if (newLane !== eagleLane) {
      eagleLane = newLane;
      RealAudio.playWingFlap(1.0);
    }
    clouds.forEach(cl => {
      if (!cl.exploded && Math.hypot(cl.x - x, cl.y - y) < 76) {
        eagleLane = cl.lane;
        resolveEagleCloud(cl);
      }
    });
  };
  canvas.addEventListener("pointerdown", handleTap);
  canvas.addEventListener("touchstart", handleTap, { passive: false });

  function loopEagle(now) {
    if (!document.getElementById("eagleCanvas")) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (!isGamePaused) {
      elapsed += dt;
      scrollX += 85 * dt;

      // Smooth damped vertical flight between lanes
      const targetY = laneY[eagleLane];
      const prevY = eagleY;
      eagleY += (targetY - eagleY) * Math.min(1, dt * 11);
      eagleVy = (eagleY - prevY) / Math.max(0.001, dt);

      if (!roundResolved) {
        clouds.forEach(cl => {
          if (cl.exploded) return;
          cl.x -= cloudSpeed * dt;
          if (Math.abs(cl.x - 165) < 62 && Math.abs(cl.y - eagleY) < 46) {
            resolveEagleCloud(cl);
          }
          if (cl.x < -90) cl.x = canvas.width + 90;
        });
      }

      // Render parallax alpine sky!
      RealCanvasArt.drawAlpineSkyBg(ctx, canvas.width, canvas.height, elapsed, scrollX);

      // Soft wind lane guides
      laneY.forEach(ly => {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
        ctx.lineWidth = 2;
        ctx.setLineDash([16, 18]);
        ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(canvas.width, ly); ctx.stroke();
        ctx.setLineDash([]);
      });

      clouds.forEach(cl => {
        if (!cl.exploded) RealCanvasArt.drawVolumetricCloud(ctx, cl.x, cl.y, cl.val, elapsed, cl.lane === eagleLane);
      });

      // Wind slipstream streaks behind eagle
      ctx.strokeStyle = "rgba(255,255,255,0.35)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const wy = eagleY - 12 + i * 12;
        const len = 26 + Math.sin(elapsed * 10 + i) * 12;
        ctx.beginPath();
        ctx.moveTo(118 - i * 8, wy);
        ctx.lineTo(118 - i * 8 - len, wy);
        ctx.stroke();
      }

      RealCanvasArt.drawAnimatedEagle(ctx, 165, eagleY, 160, eagleVy, elapsed, false);
      particles.updateAndDraw(ctx, dt);
    }

    activeLoopId = requestAnimationFrame(loopEagle);
  }
  activeLoopId = requestAnimationFrame(loopEagle);
}

// ============================================================================
// JUEGO 12: CAZA DE NUBES - VUELO LIBRE 360° EN VALLE ALPINO REAL
// ============================================================================
let game12Level = "inicial";

const mathDeckInicial = new Deck([
  { isAddition: true, a: 3, b: 2, ans: 5 },
  { isAddition: false, a: 5, b: 2, ans: 3 },
  { isAddition: true, a: 4, b: 3, ans: 7 },
  { isAddition: false, a: 6, b: 3, ans: 3 },
  { isAddition: true, a: 5, b: 4, ans: 9 },
  { isAddition: false, a: 8, b: 4, ans: 4 },
  { isAddition: true, a: 6, b: 3, ans: 9 },
  { isAddition: false, a: 7, b: 2, ans: 5 },
  { isAddition: true, a: 5, b: 5, ans: 10 },
  { isAddition: false, a: 9, b: 4, ans: 5 }
]);
const mathDeckAvanzado = new Deck([
  { isAddition: true, a: 8, b: 6, ans: 14 },
  { isAddition: false, a: 14, b: 5, ans: 9 },
  { isAddition: true, a: 9, b: 7, ans: 16 },
  { isAddition: false, a: 15, b: 6, ans: 9 },
  { isAddition: true, a: 10, b: 8, ans: 18 },
  { isAddition: false, a: 13, b: 7, ans: 6 },
  { isAddition: true, a: 11, b: 7, ans: 18 },
  { isAddition: false, a: 12, b: 4, ans: 8 },
  { isAddition: true, a: 9, b: 9, ans: 18 },
  { isAddition: false, a: 15, b: 8, ans: 7 },
  { isAddition: true, a: 12, b: 7, ans: 19 },
  { isAddition: false, a: 14, b: 6, ans: 8 },
  { isAddition: true, a: 10, b: 10, ans: 20 },
  { isAddition: false, a: 15, b: 9, ans: 6 },
  { isAddition: true, a: 13, b: 6, ans: 19 },
  { isAddition: false, a: 13, b: 5, ans: 8 }
]);

function startGame12() {
  stopActiveLoops();
  clearArcadeInputs();
  const box = document.getElementById("stage-content");
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title neon-title">☁️ 12. Caza de Nubes: Sumas y Restas Combinadas</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <p style="font-size:1.35rem; color:#fde047; text-align:center; margin-bottom:15px;">Selecciona el nivel de cálculo matemático en el cielo:</p>
    <div style="display:flex; gap:20px; justify-content:center; flex-wrap:wrap; margin:auto;">
      <button class="btn-pill btn-scores" style="font-size:1.35rem; padding:18px 32px;" onclick="initGame12Level('inicial')">🟢 Nivel Inicial (Hasta 10 con Aves)</button>
      <button class="btn-pill btn-menu" style="font-size:1.35rem; padding:18px 32px;" onclick="initGame12Level('avanzado')">🔴 Nivel Avanzado (Sumas hasta 20 / Restas desde 15)</button>
    </div>
  `;
  speakSequential("Elige el nivel de sumas y restas: nivel inicial hasta 10, o nivel avanzado.");
}

function initGame12Level(lvl) {
  game12Level = lvl;
  nextOperation12();
}

function nextOperation12() {
  stopActiveLoops();
  clearArcadeInputs();
  const problem = (game12Level === "inicial") ? mathDeckInicial.next() : mathDeckAvanzado.next();
  const { isAddition, a, b, ans } = problem;

  const box = document.getElementById("stage-content");
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title neon-title">☁️ 12. Caza de Nubes (${game12Level.toUpperCase()})</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <div style="background:rgba(15,23,42,0.9); border:3px solid #fbbf24; padding:6px 20px; border-radius:18px; display:flex; align-items:center; justify-content:space-between; width:100%; max-width:980px; margin-bottom:6px; flex-wrap:wrap; gap:10px;">
      <div style="display:flex; align-items:center; gap:8px;">
        <span style="font-size:1.5rem;">${"🐦".repeat(Math.min(a, 6))} <strong>(${a})</strong></span>
        <span style="font-size:1.9rem; font-weight:800; color:#38bdf8;">${isAddition ? "➕" : "➖"}</span>
        <span style="font-size:1.5rem;">${isAddition ? "🐦".repeat(Math.min(b, 6)) : "❌".repeat(Math.min(b, 6))} <strong>(${b})</strong></span>
      </div>
      <span style="font-family:'Righteous'; font-size:2.2rem; color:#fde047;">= ¿ ?</span>
    </div>
    <p style="font-size:1.05rem; color:#bae6fd; margin-bottom:4px;">👆 Arrastra o toca las nubes con el dedo (o usa las flechas del teclado)</p>
    <canvas id="cloudsCanvas12" class="pdi-canvas" width="1100" height="410"></canvas>
  `;

  speakSequential(isAddition ? `Cuánto es ${a} más ${b}` : `Cuánto es ${a} menos ${b}`);

  const canvas = document.getElementById("cloudsCanvas12");
  const ctx = canvas.getContext("2d");
  const particles = RealCanvasArt.createParticleSystem();

  const optsSet = new Set([ans]);
  while (optsSet.size < 3) {
    const diff = Math.floor(Math.random() * 5) - 2;
    const fake = Math.max(1, ans + (diff === 0 ? 1 : diff));
    optsSet.add(fake);
  }
  const optsArray = Array.from(optsSet).sort(() => Math.random() - 0.5);

  const starts = [
    { x: 430, y: 110, vx: 48, vy: 45 },
    { x: 690, y: 280, vx: -46, vy: -52 },
    { x: 930, y: 155, vx: -42, vy: 48 }
  ];
  const clouds = optsArray.map((val, i) => ({ ...starts[i], val, exploded: false }));
  const bird = { x: 155, y: 205, vx: 0, vy: 0, targetX: null, targetY: null, facingLeft: false };

  bindArcadeKeys();
  let roundEnded = false;
  let elapsed = 0;
  let scrollX = 0;
  let lastTs = performance.now();

  function resolveCloud(c) {
    if (c.exploded || roundEnded) return;
    if (c.val === ans) {
      roundEnded = true;
      recordResult(true);
      soundBell();
      particles.spawn(c.x, c.y, 28, {
        colors: ["#fde047", "#38bdf8", "#34d399", "#ffffff"],
        shape: "star", minSpeed: 70, maxSpeed: 240, gravity: 70
      });
      particles.addPopup(c.x, c.y - 16, `¡${ans}! 🌟`, "#fde047");
      speakSequential(`¡Genial! El resultado es ${ans}`, () => {
        if (document.getElementById("cloudsCanvas12")) nextOperation12();
      });
    } else {
      c.exploded = true;
      recordResult(false);
      RealAudio.playCloudPop();
      speakSequential(retryMessagesDeck.next());
      particles.spawn(c.x, c.y, 20, {
        colors: ["#e2e8f0", "#cbd5e1", "#94a3b8", "#fca5a5"],
        shape: "smoke", minSpeed: 40, maxSpeed: 150, gravity: -20, minR: 7, maxR: 15
      });
      particles.addPopup(c.x, c.y - 10, "¡Uy, otra!", "#fca5a5");
    }
  }

  const onTouch = (e, isTap = false) => {
    if (e.cancelable) e.preventDefault();
    if (isGamePaused || roundEnded) return;
    const rect = canvas.getBoundingClientRect();
    const cx = (e.touches && e.touches.length > 0) ? e.touches[0].clientX : e.clientX;
    const cy = (e.touches && e.touches.length > 0) ? e.touches[0].clientY : e.clientY;
    const x = Math.max(40, Math.min(canvas.width - 40, ((cx - rect.left) / rect.width) * canvas.width));
    const y = Math.max(40, Math.min(canvas.height - 40, ((cy - rect.top) / rect.height) * canvas.height));
    bird.targetX = x;
    bird.targetY = y;
    if (isTap) {
      RealAudio.playWingFlap(1.0);
      clouds.forEach(c => {
        if (!c.exploded && Math.hypot(c.x - x, c.y - y) < 76) {
          bird.x = c.x;
          bird.y = c.y;
          resolveCloud(c);
        }
      });
    }
  };
  canvas.addEventListener("pointerdown", (e) => onTouch(e, true));
  canvas.addEventListener("pointermove", (e) => { if (e.buttons === 1) onTouch(e, false); });
  canvas.addEventListener("touchstart", (e) => onTouch(e, true), { passive: false });
  canvas.addEventListener("touchmove", (e) => onTouch(e, false), { passive: false });

  function loop12(now) {
    if (!document.getElementById("cloudsCanvas12")) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (!isGamePaused) {
      elapsed += dt;
      scrollX += 42 * dt;

      if (!roundEnded) {
        let kx = 0, ky = 0;
        if (heldKeys.has("arrowleft") || heldKeys.has("a")) kx -= 1;
        if (heldKeys.has("arrowright") || heldKeys.has("d")) kx += 1;
        if (heldKeys.has("arrowup") || heldKeys.has("w")) ky -= 1;
        if (heldKeys.has("arrowdown") || heldKeys.has("s")) ky += 1;

        const maxSpd = 350;
        if (kx !== 0 || ky !== 0) {
          bird.targetX = null; bird.targetY = null;
          const len = Math.hypot(kx, ky);
          bird.vx += ((kx / len) * maxSpd - bird.vx) * Math.min(1, dt * 10);
          bird.vy += ((ky / len) * maxSpd - bird.vy) * Math.min(1, dt * 10);
        } else if (bird.targetX !== null) {
          const dx = bird.targetX - bird.x;
          const dy = bird.targetY - bird.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 10) {
            bird.vx *= Math.pow(0.04, dt);
            bird.vy *= Math.pow(0.04, dt);
          } else {
            const spd = Math.min(maxSpd, dist * 5.2);
            bird.vx += ((dx / dist) * spd - bird.vx) * Math.min(1, dt * 12);
            bird.vy += ((dy / dist) * spd - bird.vy) * Math.min(1, dt * 12);
          }
        } else {
          bird.vx *= Math.pow(0.04, dt);
          bird.vy *= Math.pow(0.04, dt);
        }

        bird.x = Math.max(42, Math.min(canvas.width - 42, bird.x + bird.vx * dt));
        bird.y = Math.max(42, Math.min(canvas.height - 42, bird.y + bird.vy * dt));
        if (Math.abs(bird.vx) > 25) bird.facingLeft = bird.vx < 0;

        clouds.forEach(c => {
          if (c.exploded) return;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          if (c.x < 260 || c.x > 1015) c.vx *= -1;
          if (c.y < 68 || c.y > 335) c.vy *= -1;
          if (Math.hypot(c.x - bird.x, c.y - bird.y) < 68) {
            resolveCloud(c);
          }
        });
      }

      RealCanvasArt.drawAlpineSkyBg(ctx, canvas.width, canvas.height, elapsed, scrollX);
      clouds.forEach(c => {
        if (!c.exploded) RealCanvasArt.drawVolumetricCloud(ctx, c.x, c.y, c.val, elapsed, false);
      });
      RealCanvasArt.drawAnimatedEagle(ctx, bird.x, bird.y, bird.vx, bird.vy, elapsed, bird.facingLeft);
      particles.updateAndDraw(ctx, dt);
    }

    activeLoopId = requestAnimationFrame(loop12);
  }
  activeLoopId = requestAnimationFrame(loop12);
}
