// ============================================================================
// GAMES-ARCADE.JS - Juegos de acción con física fluida delta-time (60/120fps):
// 1. El Búho Nocturno (8 rutas sin repetir)
// 2. Comecocos del Colibrí (4 laberintos tropicales reales + Súper-Flores)
// 3. Aventura Matemática: Sumas y Restas Reunificadas (Carriles o 360°, visual)
// 4. Super Aventura del Tucán y el Colibrí (Plataformas tipo Mario & Sonic)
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
    const low = k.toLowerCase();
    const wasHeld = heldKeys.has(low);
    heldKeys.add(low);
    if (onDown && !wasHeld) onDown(low, e);
  };
  activeKeyUpHandler = (e) => {
    heldKeys.delete(e.key.toLowerCase());
  };
  window.addEventListener("keydown", activeKeyDownHandler, { passive: false });
  window.addEventListener("keyup", activeKeyUpHandler);
}

function bindHoldButton(btn, keyName, onPress) {
  if (!btn) return;
  const start = (e) => {
    if (e.cancelable) e.preventDefault();
    heldKeys.add(keyName);
    btn.classList.add("pressed");
    if (onPress) onPress();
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

const retryMessagesDeck = new Deck([
  "¡No pasa nada, inténtalo de nuevo!",
  "¡Casi! Prueba otra vez, tú puedes.",
  "¡Ánimo, vuelve a intentarlo!",
  "¡Uy, por poquito! Busca bien el resultado.",
  "¡Tranquilo, inténtalo otra vez que lo vas a conseguir!",
  "¡Buen intento! Fíjate bien y prueba de nuevo.",
  "¡Sigue así, vuelve a probar!",
  "¡No te preocupes, inténtalo una vez más!",
  "¡Vas genial! Inténtalo de nuevo con calma.",
  "¡Muy cerca! Mira bien y vuelve a elegir."
]);

// ============================================================================
// JUEGO 1: EL BÚHO NOCTURNO (8 RUTAS SIN REPETIR + 10 CURIOSIDADES)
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
  },
  {
    name: "Claro de las Luciérnagas",
    start: { x: 95, y: 300 },
    mice: [
      { x: 310, y: 100, homeX: 310, homeY: 100, range: 45, phase: 1.4 },
      { x: 585, y: 310, homeX: 585, homeY: 310, range: 50, phase: 3.6 },
      { x: 930, y: 150, homeX: 930, homeY: 150, range: 45, phase: 0.8 }
    ],
    obstacles: [
      { x: 205, y: 185, w: 84, h: 76, type: "rock" },
      { x: 425, y: 145, w: 86, h: 86, type: "tree" },
      { x: 735, y: 235, w: 94, h: 88, type: "house" }
    ]
  },
  {
    name: "Colina de los Robles",
    start: { x: 95, y: 120 },
    mice: [
      { x: 360, y: 205, homeX: 360, homeY: 205, range: 44, phase: 2.0 },
      { x: 660, y: 95, homeX: 660, homeY: 95, range: 48, phase: 4.2 },
      { x: 945, y: 315, homeX: 945, homeY: 315, range: 44, phase: 1.0 }
    ],
    obstacles: [
      { x: 225, y: 265, w: 86, h: 86, type: "tree" },
      { x: 495, y: 185, w: 84, h: 76, type: "rock" },
      { x: 790, y: 115, w: 86, h: 86, type: "tree" }
    ]
  },
  {
    name: "Valle Estrellado",
    start: { x: 95, y: 210 },
    mice: [
      { x: 330, y: 90, homeX: 330, homeY: 90, range: 42, phase: 0.4 },
      { x: 640, y: 210, homeX: 640, homeY: 210, range: 52, phase: 2.7 },
      { x: 950, y: 95, homeX: 950, homeY: 95, range: 40, phase: 5.0 }
    ],
    obstacles: [
      { x: 220, y: 190, w: 94, h: 88, type: "house" },
      { x: 470, y: 80, w: 86, h: 86, type: "tree" },
      { x: 785, y: 235, w: 84, h: 76, type: "rock" }
    ]
  }
]);

const owlDietFactsDeck = new Deck([
  "¡Los búhos son aves rapaces nocturnas que se alimentan de pequeños ratones de campo, topillos e insectos!",
  "¡Gracias a su oído súper fino, el búho puede escuchar a un ratón caminar bajo la hierba en plena oscuridad!",
  "¡El búho se traga sus presas enteras y luego expulsa bolitas llamadas egagrópilas con los huesecitos!",
  "¡Los búhos cazan de noche en silencio total porque sus plumas tienen bordes suaves como terciopelo!",
  "¡Un búho puede girar la cabeza casi una vuelta entera para mirar detrás sin mover el cuerpo!",
  "¡Los búhos tienen tres párpados: uno para parpadear, otro para dormir y otro para limpiar sus ojos!",
  "¡Los ojos del búho son tan grandes que captan hasta el más pequeño rayito de luz de la luna!",
  "¡Muchos búhos no construyen su propio nido: usan huecos calentitos de árboles viejos!",
  "¡El ulular del búho se puede escuchar a más de un kilómetro de distancia en el bosque silencioso!",
  "¡Sus garras son muy fuertes y tienen dos dedos hacia delante y dos hacia atrás para agarrar mejor!"
]);

function startGame1(isNextRoute = false) {
  stopActiveLoops();
  clearArcadeInputs();
  const route = owlRoutesDeck.next();
  const box = document.getElementById("stage-content");
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title title-3d-sm">🦉 1. El Búho Nocturno — ${route.name}</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-scores" onclick="RealAudio.playBirdCall('buho')" title="Escuchar al búho">🔊 Búho</button>
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <div id="owl-mission-box" style="background:rgba(15,23,42,0.86); border:2px solid #38bdf8; padding:7px 18px; border-radius:14px; font-size:1.08rem; color:#fde047; margin-bottom:6px; text-align:center; width:100%; max-width:1100px;">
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
    hurtTimer: 0, bumpCooldown: 0, featherTimer: 0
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

        let kx = 0, ky = 0;
        if (heldKeys.has("arrowleft") || heldKeys.has("a")) kx -= 1;
        if (heldKeys.has("arrowright") || heldKeys.has("d")) kx += 1;
        if (heldKeys.has("arrowup") || heldKeys.has("w")) ky -= 1;
        if (heldKeys.has("arrowdown") || heldKeys.has("s")) ky += 1;

        const maxSpd = 325;
        if (kx !== 0 || ky !== 0) {
          owl.targetX = null; owl.targetY = null;
          const len = Math.hypot(kx, ky);
          owl.vx += ((kx / len) * maxSpd - owl.vx) * Math.min(1, dt * 10);
          owl.vy += ((ky / len) * maxSpd - owl.vy) * Math.min(1, dt * 10);
        } else if (owl.targetX !== null) {
          const dx = owl.targetX - owl.x;
          const dy = owl.targetY - owl.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 10) {
            owl.vx *= Math.pow(0.04, dt);
            owl.vy *= Math.pow(0.04, dt);
          } else {
            const spd = Math.min(maxSpd, dist * 4.5);
            owl.vx += ((dx / dist) * spd - owl.vx) * Math.min(1, dt * 11);
            owl.vy += ((dy / dist) * spd - owl.vy) * Math.min(1, dt * 11);
          }
        } else {
          owl.vx *= Math.pow(0.04, dt);
          owl.vy *= Math.pow(0.04, dt);
        }

        owl.x = Math.max(36, Math.min(canvas.width - 36, owl.x + owl.vx * dt));
        owl.y = Math.max(36, Math.min(canvas.height - 36, owl.y + owl.vy * dt));

        owl.featherTimer -= dt;
        if (Math.hypot(owl.vx, owl.vy) > 120 && owl.featherTimer <= 0) {
          owl.featherTimer = 0.24;
          particles.spawn(owl.x - owl.vx * 0.05, owl.y + 8, 1, {
            colors: ["#b45309", "#fde68a"], shape: "feather",
            minSpeed: 10, maxSpeed: 40, minR: 3, maxR: 5, gravity: 18, minLife: 0.45, maxLife: 0.8
          });
        }

        const owlR = 24;
        obstacles.forEach(obs => {
          const closestX = Math.max(obs.x + 8, Math.min(owl.x, obs.x + obs.w - 8));
          const closestY = Math.max(obs.y + 8, Math.min(owl.y, obs.y + obs.h - 8));
          const dx = owl.x - closestX;
          const dy = owl.y - closestY;
          const dist = Math.hypot(dx, dy);
          if (dist < owlR && dist > 0.001) {
            const push = (owlR - dist) + 3;
            const nx = dx / dist, ny = dy / dist;
            owl.x += nx * push; owl.y += ny * push;
            owl.vx = nx * 170; owl.vy = ny * 170;
            owl.targetX = null; owl.targetY = null;
            if (owl.bumpCooldown <= 0) {
              owl.bumpCooldown = 1.1; owl.hurtTimer = 0.45; shakeTimer = 0.22;
              RealAudio.playSoftError();
              particles.spawn(closestX, closestY, 8, { colors: ["#cbd5e1", "#fde68a", "#34d399"], minSpeed: 40, maxSpeed: 130, gravity: 80 });
              particles.addPopup(owl.x, owl.y - 24, "¡Cuidado!", "#fca5a5");
              speakSequential("¡Uy! Rodea ese obstáculo.");
            }
          }
        });

        mice.forEach(m => {
          const prevX = m.x;
          m.x = m.homeX + Math.sin(elapsed * 1.35 + m.phase) * m.range;
          m.y = m.homeY + Math.cos(elapsed * 0.9 + m.phase) * 14;
          m.dirX = m.x >= prevX ? 1 : -1;
        });

        for (let i = mice.length - 1; i >= 0; i--) {
          const m = mice[i];
          if (Math.hypot(m.x - owl.x, m.y - owl.y) < 44) {
            mice.splice(i, 1);
            recordResult(true);
            RealAudio.playMouseSqueak();
            RealAudio.playStepChime(3 - mice.length);
            particles.spawn(m.x, m.y, 18, { colors: ["#fde047", "#34d399", "#38bdf8", "#ffffff"], shape: "star", minSpeed: 60, maxSpeed: 210, gravity: 90 });
            particles.addPopup(m.x, m.y - 10, "¡ÑAM! +1 🌟", "#fde047");
            const remEl = document.getElementById("owl-mice-rem");
            if (remEl) remEl.innerText = mice.length;

            if (mice.length === 0) {
              routeCleared = true;
              soundBell();
              const dietFact = owlDietFactsDeck.next();
              document.getElementById("owl-mission-box").innerText = `💡 CURIOSIDAD DEL BÚHO: ${dietFact}`;
              speakSequential(`¡Muy bien! ${dietFact} Vamos a otra ruta nueva.`, () => {
                if (document.getElementById("owlCanvas")) startGame1(true);
              });
            }
          }
        }
      }

      ctx.save();
      if (shakeTimer > 0) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
      RealCanvasArt.drawMoonlitForestBg(ctx, canvas.width, canvas.height, elapsed, stars, fireflies);

      if (owl.targetX !== null && Math.hypot(owl.targetX - owl.x, owl.targetY - owl.y) > 18) {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(owl.targetX, owl.targetY, 12 + Math.sin(elapsed * 8) * 3, 0, Math.PI * 2);
        ctx.stroke();
      }

      obstacles.forEach(obs => RealCanvasArt.drawForestObstacle(ctx, obs, elapsed));
      mice.forEach(m => RealCanvasArt.drawAnimatedMouse(ctx, m.x, m.y, m.dirX, elapsed));

      let nearest = null, bestD = Infinity;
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
// JUEGO 2: COMECOCOS REAL DEL COLIBRÍ (4 LABERINTOS + SÚPER-FLORES)
// ============================================================================
const colibriFactsDeck2 = new Deck([
  "¡El colibrí es la única ave capaz de volar hacia atrás y quedarse quieto flotando en el aire!",
  "¡Sus diminutas alas se mueven hasta 80 veces por segundo haciendo un zumbido como una abeja!",
  "¡El colibrí necesita beber el néctar de cientos de flores cada día para tener tanta energía!",
  "¡Es el pájaro más pequeño del mundo, tanto que algunos caben en la palma de una mano!",
  "¡La lengua del colibrí es larguísima y tiene forma de pajita para beber el néctar dulce de las flores!",
  "¡Al visitar tantas flores, el colibrí ayuda a llevar el polen para que nazcan nuevas plantas!",
  "¡Por la noche, el colibrí ahorra energía durmiendo muy profundo como si hibernara un ratito!",
  "¡Sus plumas brillan con colores esmeralda y rubí cuando les da la luz del sol!"
]);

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
  ],
  [
    "#####################",
    "#P..F...#...#...F..P#",
    "#.##.##.#.#.#.##.##.#",
    "#....#....C....#....#",
    " .##.#.#######.#.##. ",
    "#F...#....F....#...F#",
    "#.####.##.#.##.####.#",
    "#..S......F......C..#",
    "#####################"
  ]
];

const mazeDeck2 = new Deck([0, 1, 2, 3]);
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
  const W = COLS * TILE;
  const H = ROWS * TILE;

  const box = document.getElementById("stage-content");
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title title-3d-sm">🌺 2. Comecocos del Colibrí — Laberinto ${mazeIdx + 1}</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-scores" onclick="RealAudio.playBirdCall('colibri')">🔊 Colibrí</button>
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <div id="colibri-hud" style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; width:100%; max-width:1050px; background:rgba(6,78,59,0.9); border:2px solid #34d399; padding:6px 16px; border-radius:16px; margin-bottom:6px;">
      <div style="display:flex; gap:14px; align-items:center; font-weight:700; font-size:1.05rem;">
        <span id="pac-lives">❤️❤️❤️</span>
        <span style="color:#fde047;">🌺 Flores: <strong id="pac-flowers">0 / 6</strong></span>
        <span style="color:#6ee7b7;">⭐ Puntos: <strong id="pac-score">0</strong></span>
      </div>
      <div id="colibri-mission" style="font-size:0.96rem; color:#fef08a; font-weight:700; text-align:right;">
        ✨ ¡Come las flores y coge la ⭐ Súper-Flor dorada para asustar a los Comecocos!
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

  const walls = [], pellets = [], flowers = [], powerUps = [], chaserSpawns = [];
  let startPos = { x: TILE * 4.5, y: TILE * 7.5 };
  let flowerColorIdx = 0;

  for (let r = 0; r < ROWS; r++) {
    walls[r] = [];
    for (let c = 0; c < COLS; c++) {
      const ch = rawMaze[r][c];
      const cx = c * TILE + TILE / 2;
      const cy = r * TILE + TILE / 2;
      walls[r][c] = (ch === "#");
      if (ch === ".") pellets.push({ x: cx, y: cy, eaten: false });
      if (ch === "F") flowers.push({ x: cx, y: cy, eaten: false, palette: FLOWER_PALETTES[flowerColorIdx++ % FLOWER_PALETTES.length] });
      if (ch === "P") powerUps.push({ x: cx, y: cy, eaten: false });
      if (ch === "S") startPos = { x: cx, y: cy };
      if (ch === "C") chaserSpawns.push({ x: cx, y: cy });
    }
  }

  const totalFlowers = flowers.length;
  let pacScore = 0, lives = 3, powerTimer = 0, invulnTimer = 0, shakeTimer = 0, roundOver = false;

  const updateHud = () => {
    const eatenF = flowers.filter(f => f.eaten).length;
    const flEl = document.getElementById("pac-flowers");
    const scEl = document.getElementById("pac-score");
    const lvEl = document.getElementById("pac-lives");
    if (flEl) flEl.innerText = `${eatenF} / ${totalFlowers}`;
    if (scEl) scEl.innerText = pacScore;
    if (lvEl) lvEl.innerText = "❤️".repeat(Math.max(0, lives)) + "🖤".repeat(Math.max(0, 3 - lives));
  };

  const player = { x: startPos.x, y: startPos.y, dirX: 1, dirY: 0, wantX: 1, wantY: 0, angle: 0, speed: 178 };
  const chaserConfigs = [
    { color: "#ef4444", speed: 92, chaseBias: 0.62 },
    { color: "#f97316", speed: 82, chaseBias: 0.45 }
  ];
  const chasers = chaserSpawns.slice(0, 2).map((sp, i) => ({
    x: sp.x, y: sp.y, homeX: sp.x, homeY: sp.y,
    dirX: i === 0 ? -1 : 1, dirY: 0,
    color: chaserConfigs[i % 2].color,
    speed: chaserConfigs[i % 2].speed,
    chaseBias: chaserConfigs[i % 2].chaseBias,
    angle: 0, respawnTimer: 0
  }));

  function isWallTile(col, row) {
    if (row < 0 || row >= ROWS) return true;
    if (col < 0 || col >= COLS) return false;
    return walls[row][col];
  }
  function canMoveDir(x, y, dx, dy) {
    return !isWallTile(Math.floor(x / TILE) + dx, Math.floor(y / TILE) + dy);
  }

  let pointerTarget = null;
  const setDirFromPointer = (e) => {
    if (e.cancelable) e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const cx = (e.touches && e.touches.length > 0) ? e.touches[0].clientX : e.clientX;
    const cy = (e.touches && e.touches.length > 0) ? e.touches[0].clientY : e.clientY;
    pointerTarget = { x: ((cx - rect.left) / rect.width) * W, y: ((cy - rect.top) / rect.height) * H };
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
    bindHoldButton(el, keyName, () => { pointerTarget = null; player.wantX = dx; player.wantY = dy; });
  };
  bindPacBtn("pac-up", 0, -1, "arrowup");
  bindPacBtn("pac-down", 0, 1, "arrowdown");
  bindPacBtn("pac-left", -1, 0, "arrowleft");
  bindPacBtn("pac-right", 1, 0, "arrowright");
  updateHud();

  let elapsed = 0, lastTs = performance.now();

  function moveEntityInMaze(ent, dt, spd, chooseDirFn) {
    const col = Math.floor(ent.x / TILE);
    const row = Math.floor(ent.y / TILE);
    const centerX = col * TILE + TILE / 2;
    const centerY = row * TILE + TILE / 2;
    const distToCenter = Math.hypot(ent.x - centerX, ent.y - centerY);

    if (chooseDirFn && ent.wantX !== undefined) {
      if (ent.wantX === -ent.dirX && ent.wantY === -ent.dirY && (ent.wantX !== 0 || ent.wantY !== 0)) {
        ent.dirX = ent.wantX; ent.dirY = ent.wantY;
      }
    }
    if (distToCenter <= Math.max(8, spd * dt * 1.45)) {
      if (chooseDirFn) chooseDirFn(ent, col, row, centerX, centerY);
      if (isWallTile(col + ent.dirX, row + ent.dirY)) {
        ent.x = centerX; ent.y = centerY; return;
      }
    }
    ent.x += ent.dirX * spd * dt;
    ent.y += ent.dirY * spd * dt;
    if (ent.dirX !== 0) ent.y += (centerY - ent.y) * Math.min(1, dt * 16);
    if (ent.dirY !== 0) ent.x += (centerX - ent.x) * Math.min(1, dt * 16);
    if (ent.x < -TILE * 0.35) ent.x = W + TILE * 0.3;
    if (ent.x > W + TILE * 0.35) ent.x = -TILE * 0.3;
    if (ent.dirX !== 0 || ent.dirY !== 0) ent.angle = Math.atan2(ent.dirY, ent.dirX);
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

        if (heldKeys.has("arrowup") || heldKeys.has("w")) { player.wantX = 0; player.wantY = -1; }
        else if (heldKeys.has("arrowdown") || heldKeys.has("s")) { player.wantX = 0; player.wantY = 1; }
        else if (heldKeys.has("arrowleft") || heldKeys.has("a")) { player.wantX = -1; player.wantY = 0; }
        else if (heldKeys.has("arrowright") || heldKeys.has("d")) { player.wantX = 1; player.wantY = 0; }
        else if (pointerTarget) {
          const dx = pointerTarget.x - player.x, dy = pointerTarget.y - player.y;
          if (Math.hypot(dx, dy) < 16) pointerTarget = null;
          else {
            const horiz = { dx: dx >= 0 ? 1 : -1, dy: 0 }, vert = { dx: 0, dy: dy >= 0 ? 1 : -1 };
            const primary = Math.abs(dx) >= Math.abs(dy) ? horiz : vert;
            const secondary = Math.abs(dx) >= Math.abs(dy) ? vert : horiz;
            if (canMoveDir(player.x, player.y, primary.dx, primary.dy)) { player.wantX = primary.dx; player.wantY = primary.dy; }
            else if (canMoveDir(player.x, player.y, secondary.dx, secondary.dy)) { player.wantX = secondary.dx; player.wantY = secondary.dy; }
          }
        }

        const pSpeed = powerTimer > 0 ? player.speed * 1.18 : player.speed;
        moveEntityInMaze(player, dt, pSpeed, (ent, col, row, cx, cy) => {
          if ((ent.wantX !== ent.dirX || ent.wantY !== ent.dirY) && !isWallTile(col + ent.wantX, row + ent.wantY)) {
            ent.x = cx; ent.y = cy; ent.dirX = ent.wantX; ent.dirY = ent.wantY;
          }
        });

        if (Math.random() < (powerTimer > 0 ? 0.45 : 0.16)) {
          particles.spawn(player.x - Math.cos(player.angle) * 14, player.y - Math.sin(player.angle) * 14, 1, {
            colors: powerTimer > 0 ? ["#fde047", "#38bdf8"] : ["#34d399", "#a7f3d0"],
            minSpeed: 8, maxSpeed: 30, minR: 2, maxR: 4, gravity: 0, minLife: 0.25, maxLife: 0.45
          });
        }

        pellets.forEach(p => {
          if (!p.eaten && Math.hypot(p.x - player.x, p.y - player.y) < 22) {
            p.eaten = true; pacScore += 5; RealAudio.playPollenChomp(); updateHud();
          }
        });

        powerUps.forEach(pu => {
          if (!pu.eaten && Math.hypot(pu.x - player.x, pu.y - player.y) < 28) {
            pu.eaten = true; powerTimer = 7.5; pacScore += 50;
            RealAudio.playPowerUp();
            particles.spawn(pu.x, pu.y, 24, { colors: ["#fde047", "#f59e0b", "#ffffff", "#38bdf8"], shape: "star", minSpeed: 70, maxSpeed: 240, gravity: 40 });
            particles.addPopup(pu.x, pu.y - 12, "⚡ ¡SÚPER PODER!", "#fde047");
            const mEl = document.getElementById("colibri-mission");
            if (mEl) mEl.innerText = "⚡ ¡SÚPER PODER ACTIVO! ¡Ahora puedes asustar a los Comecocos azules!";
            updateHud();
          }
        });

        flowers.forEach(fl => {
          if (!fl.eaten && Math.hypot(fl.x - player.x, fl.y - player.y) < 28) {
            fl.eaten = true; pacScore += 25; recordResult(true);
            RealAudio.playNectarSip();
            particles.spawn(fl.x, fl.y, 20, { colors: [fl.palette.petal, fl.palette.center, "#fde047", "#ffffff"], shape: "star", minSpeed: 60, maxSpeed: 200, gravity: 60 });
            particles.addPopup(fl.x, fl.y - 12, "🌺 ¡NÉCTAR! +25", "#f9a8d4");
            updateHud();
            if (flowers.every(f => f.eaten)) {
              roundOver = true; soundBell();
              const cFact = colibriFactsDeck2.next();
              const mEl = document.getElementById("colibri-mission");
              if (mEl) mEl.innerText = `🌺 CURIOSIDAD DEL COLIBRÍ: ${cFact}`;
              speakSequential(`¡Fantástico! Has recogido todas las flores. ${cFact} Vamos a otro laberinto.`, () => {
                if (document.getElementById("colibriCanvas")) startGame2(true);
              });
            }
          }
        });

        const dirs = [{ dx: 1, dy: 0 }, { dx: -1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }];
        chasers.forEach(ch => {
          if (ch.respawnTimer > 0) { ch.respawnTimer -= dt; return; }
          const chSpeed = powerTimer > 0 ? ch.speed * 0.72 : ch.speed;
          moveEntityInMaze(ch, dt, chSpeed, (ent, col, row, cx, cy) => {
            const valid = dirs.filter(d => !isWallTile(col + d.dx, row + d.dy) && !(d.dx === -ent.dirX && d.dy === -ent.dirY));
            const choices = valid.length > 0 ? valid : dirs.filter(d => !isWallTile(col + d.dx, row + d.dy));
            if (choices.length === 0) return;
            let picked = choices[0];
            if (powerTimer > 0) {
              let maxD = -1;
              choices.forEach(d => {
                const dist = Math.hypot((col + d.dx) * TILE + TILE / 2 - player.x, (row + d.dy) * TILE + TILE / 2 - player.y);
                if (dist > maxD) { maxD = dist; picked = d; }
              });
            } else if (Math.random() < ent.chaseBias) {
              let minD = Infinity;
              choices.forEach(d => {
                const dist = Math.hypot((col + d.dx) * TILE + TILE / 2 - player.x, (row + d.dy) * TILE + TILE / 2 - player.y);
                if (dist < minD) { minD = dist; picked = d; }
              });
            } else {
              picked = choices[Math.floor(Math.random() * choices.length)];
            }
            if (picked.dx !== ent.dirX || picked.dy !== ent.dirY) { ent.x = cx; ent.y = cy; ent.dirX = picked.dx; ent.dirY = picked.dy; }
          });

          if (Math.hypot(ch.x - player.x, ch.y - player.y) < 30) {
            if (powerTimer > 0) {
              pacScore += 100; recordResult(true); RealAudio.playChaserZap();
              particles.spawn(ch.x, ch.y, 24, { colors: ["#38bdf8", "#fde047", "#ffffff"], shape: "star", minSpeed: 80, maxSpeed: 240, gravity: 40 });
              particles.addPopup(ch.x, ch.y - 14, "¡ZAS! +100 ⭐", "#38bdf8");
              ch.x = ch.homeX; ch.y = ch.homeY; ch.respawnTimer = 2.8; updateHud();
            } else if (invulnTimer <= 0) {
              lives--; recordResult(false); shakeTimer = 0.3; RealAudio.playSoftError();
              particles.spawn(player.x, player.y, 18, { colors: ["#ef4444", "#fde047", "#f97316"], minSpeed: 70, maxSpeed: 190, gravity: 90 });
              updateHud();
              if (lives <= 0) {
                roundOver = true;
                triggerGameOverModal("👾 ¡TE ATRAPÓ EL COMECOCOS!");
              } else {
                invulnTimer = 2.4; player.x = startPos.x; player.y = startPos.y; pointerTarget = null;
                particles.addPopup(player.x, player.y - 22, "¡Cuidado! ❤️", "#fca5a5");
                speakSequential("¡Uy, casi! Todavía tienes vidas, sigue buscando flores.");
              }
            }
          }
        });
      }

      ctx.save();
      if (shakeTimer > 0) ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#022c22"); bg.addColorStop(0.5, "#042f2e"); bg.addColorStop(1, "#052e16");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (!walls[r][c]) continue;
          const wx = c * TILE + 4, wy = r * TILE + 4, ws = TILE - 8;
          const wGrad = ctx.createLinearGradient(wx, wy, wx, wy + ws);
          wGrad.addColorStop(0, "#059669"); wGrad.addColorStop(1, "#064e3b");
          ctx.fillStyle = wGrad; ctx.beginPath(); ctx.roundRect(wx, wy, ws, ws, 11); ctx.fill();
          ctx.strokeStyle = "#34d399"; ctx.lineWidth = 2.4; ctx.stroke();
        }
      }
      [0, W - 8].forEach(tx => { ctx.fillStyle = "rgba(56, 189, 248, 0.35)"; ctx.fillRect(tx, 4 * TILE + 6, 8, TILE - 12); });
      pellets.forEach(p => { if (!p.eaten) { ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2); ctx.fill(); } });
      flowers.forEach(fl => { if (!fl.eaten) RealCanvasArt.drawExoticFlower(ctx, fl.x, fl.y, fl.palette, elapsed, false); });
      powerUps.forEach(pu => { if (!pu.eaten) RealCanvasArt.drawExoticFlower(ctx, pu.x, pu.y, null, elapsed, true); });

      if (powerTimer > 0) {
        const ratio = powerTimer / 7.5;
        ctx.fillStyle = "rgba(15, 23, 42, 0.7)";
        ctx.beginPath(); ctx.roundRect(W / 2 - 140, 8, 280, 14, 7); ctx.fill();
        ctx.fillStyle = powerTimer < 2.2 && Math.floor(elapsed * 10) % 2 === 0 ? "#f8fafc" : "#fde047";
        ctx.beginPath(); ctx.roundRect(W / 2 - 138, 10, 276 * ratio, 10, 5); ctx.fill();
      }

      const blinking = powerTimer > 0 && powerTimer < 2.2 && Math.floor(elapsed * 10) % 2 === 0;
      chasers.forEach(ch => { if (ch.respawnTimer <= 0) RealCanvasArt.drawComecocosChaser(ctx, ch.x, ch.y, ch.angle, ch.color, elapsed, powerTimer > 0, blinking); });
      RealCanvasArt.drawAnimatedHummingbird(ctx, player.x, player.y, player.angle, elapsed, powerTimer > 0, invulnTimer > 0);
      particles.updateAndDraw(ctx, dt);
      ctx.restore();
    }
    activeLoopId = requestAnimationFrame(loopPac);
  }
  activeLoopId = requestAnimationFrame(loopPac);
}

// ============================================================================
// JUEGO 3: AVENTURA MATEMÁTICA REUNIFICADA (SUMAS, RESTAS Y MIXTAS EN EL CIELO)
// Elige Operación (Sumas / Restas / Mixtas) + Nivel (Inicial / Avanzado)
// + Modo (Carriles del Águila o Vuelo Libre 360°) + Escena Visual Animada!
// ============================================================================
let mathOpMode = "mix";      // "suma", "resta", "mix"
let mathLvlMode = "inicial"; // "inicial", "avanzado"
let mathFlyMode = "carriles";// "carriles", "libre"
let eagleLane = 1;
let mathDoneCount = 0;

const sumInitDeck = new Deck([
  { op: "+", a: 1, b: 1 }, { op: "+", a: 2, b: 1 }, { op: "+", a: 1, b: 2 }, { op: "+", a: 2, b: 2 },
  { op: "+", a: 3, b: 1 }, { op: "+", a: 1, b: 3 }, { op: "+", a: 3, b: 2 }, { op: "+", a: 2, b: 3 },
  { op: "+", a: 4, b: 1 }, { op: "+", a: 3, b: 3 }, { op: "+", a: 4, b: 2 }, { op: "+", a: 2, b: 4 },
  { op: "+", a: 5, b: 1 }, { op: "+", a: 4, b: 3 }, { op: "+", a: 3, b: 4 }, { op: "+", a: 5, b: 2 },
  { op: "+", a: 4, b: 4 }, { op: "+", a: 5, b: 3 }, { op: "+", a: 6, b: 2 }, { op: "+", a: 5, b: 4 },
  { op: "+", a: 6, b: 3 }, { op: "+", a: 5, b: 5 }, { op: "+", a: 7, b: 2 }, { op: "+", a: 7, b: 3 }
]);
const subInitDeck = new Deck([
  { op: "-", a: 3, b: 1 }, { op: "-", a: 4, b: 1 }, { op: "-", a: 4, b: 2 }, { op: "-", a: 5, b: 2 },
  { op: "-", a: 5, b: 3 }, { op: "-", a: 6, b: 2 }, { op: "-", a: 6, b: 3 }, { op: "-", a: 6, b: 4 },
  { op: "-", a: 7, b: 2 }, { op: "-", a: 7, b: 3 }, { op: "-", a: 7, b: 4 }, { op: "-", a: 8, b: 3 },
  { op: "-", a: 8, b: 4 }, { op: "-", a: 8, b: 5 }, { op: "-", a: 9, b: 3 }, { op: "-", a: 9, b: 4 },
  { op: "-", a: 9, b: 5 }, { op: "-", a: 10, b: 2 }, { op: "-", a: 10, b: 3 }, { op: "-", a: 10, b: 4 },
  { op: "-", a: 10, b: 5 }, { op: "-", a: 10, b: 6 }, { op: "-", a: 8, b: 2 }, { op: "-", a: 9, b: 2 }
]);
const sumAdvDeck = new Deck([
  { op: "+", a: 6, b: 5 }, { op: "+", a: 7, b: 5 }, { op: "+", a: 8, b: 4 }, { op: "+", a: 8, b: 5 },
  { op: "+", a: 9, b: 4 }, { op: "+", a: 7, b: 6 }, { op: "+", a: 7, b: 7 }, { op: "+", a: 8, b: 6 },
  { op: "+", a: 9, b: 5 }, { op: "+", a: 9, b: 6 }, { op: "+", a: 8, b: 7 }, { op: "+", a: 8, b: 8 },
  { op: "+", a: 10, b: 5 }, { op: "+", a: 10, b: 6 }, { op: "+", a: 9, b: 7 }, { op: "+", a: 9, b: 8 },
  { op: "+", a: 10, b: 7 }, { op: "+", a: 11, b: 6 }, { op: "+", a: 12, b: 5 }, { op: "+", a: 10, b: 8 },
  { op: "+", a: 9, b: 9 }, { op: "+", a: 10, b: 9 }, { op: "+", a: 11, b: 8 }, { op: "+", a: 10, b: 10 }
]);
const subAdvDeck = new Deck([
  { op: "-", a: 11, b: 3 }, { op: "-", a: 11, b: 5 }, { op: "-", a: 12, b: 4 }, { op: "-", a: 12, b: 5 },
  { op: "-", a: 12, b: 7 }, { op: "-", a: 13, b: 4 }, { op: "-", a: 13, b: 6 }, { op: "-", a: 13, b: 8 },
  { op: "-", a: 14, b: 5 }, { op: "-", a: 14, b: 6 }, { op: "-", a: 14, b: 8 }, { op: "-", a: 15, b: 6 },
  { op: "-", a: 15, b: 7 }, { op: "-", a: 15, b: 8 }, { op: "-", a: 15, b: 9 }, { op: "-", a: 16, b: 7 },
  { op: "-", a: 16, b: 8 }, { op: "-", a: 17, b: 7 }, { op: "-", a: 17, b: 9 }, { op: "-", a: 18, b: 8 },
  { op: "-", a: 18, b: 9 }, { op: "-", a: 19, b: 7 }, { op: "-", a: 20, b: 6 }, { op: "-", a: 20, b: 10 }
]);

const eagleFactsDeck = new Deck([
  "¡El águila tiene una vista ocho veces más potente que la nuestra y ve un conejo a dos kilómetros!",
  "¡Las águilas construyen los nidos más grandes del mundo en lo alto de los árboles y montañas!",
  "¡Pueden planear aprovechando el aire caliente sin mover apenas sus enormes alas!",
  "¡El halcón peregrino es el animal más rápido de la Tierra: supera los 300 kilómetros por hora!",
  "¡El águila real puede vivir más de treinta años surcando las altas montañas!",
  "¡Sus ojos tienen un párpado especial transparente que los protege del viento y el sol!",
  "¡Pueden volar a más de tres mil metros de altura sobre las nubes!",
  "¡Al nacer, los polluelos de águila están cubiertos de un plumón blanco súper suave!"
]);

const VISUAL_COUNTERS = ["🐦", "🐟", "🦋", "🍓", "🌺"];

function startGame3() {
  stopActiveLoops();
  clearArcadeInputs();
  mathDoneCount = 0;
  renderMathSetupScreen();
  RealAudio.playBirdCall("aguila");
  speakSequential("Bienvenido a Sumas y Restas en el Cielo. Elige si quieres sumas, restas o combinadas, el nivel y el modo de vuelo.");
}

function renderMathSetupScreen() {
  const box = document.getElementById("stage-content");
  const pill = (active, bg) => active
    ? `box-shadow: 0 0 0 4px #fde047, 0 8px 20px rgba(0,0,0,0.4); transform:scale(1.05); ${bg}`
    : `opacity:0.78; ${bg}`;
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title title-3d-sm">🦅 3. Sumas y Restas en el Cielo — Elige tu Aventura</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-scores" onclick="RealAudio.playBirdCall('aguila')">🔊 Águila</button>
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <div style="display:flex; flex-direction:column; gap:14px; align-items:center; width:100%; max-width:900px; margin:auto;">
      <div style="text-align:center;">
        <div style="color:#fde047; font-weight:700; margin-bottom:6px; font-size:1.1rem;">1️⃣ ¿Qué operación quieres practicar?</div>
        <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center;">
          <button class="btn-pill btn-scores" style="font-size:1.12rem; padding:12px 22px; ${pill(mathOpMode==='suma','')}" onclick="mathOpMode='suma'; renderMathSetupScreen();">➕ Solo Sumas</button>
          <button class="btn-pill btn-roulette" style="font-size:1.12rem; padding:12px 22px; ${pill(mathOpMode==='resta','')}" onclick="mathOpMode='resta'; renderMathSetupScreen();">➖ Solo Restas</button>
          <button class="btn-pill btn-pause" style="font-size:1.12rem; padding:12px 22px; ${pill(mathOpMode==='mix','')}" onclick="mathOpMode='mix'; renderMathSetupScreen();">🔀 Sumas y Restas</button>
        </div>
      </div>

      <div style="text-align:center;">
        <div style="color:#fde047; font-weight:700; margin-bottom:6px; font-size:1.1rem;">2️⃣ Nivel de dificultad:</div>
        <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center;">
          <button class="btn-pill btn-music" style="font-size:1.12rem; padding:12px 22px; background:linear-gradient(135deg,#10b981,#059669); color:#fff; ${pill(mathLvlMode==='inicial','')}" onclick="mathLvlMode='inicial'; renderMathSetupScreen();">🟢 Inicial (Hasta 10 con dibujos animados)</button>
          <button class="btn-pill btn-menu" style="font-size:1.12rem; padding:12px 22px; ${pill(mathLvlMode==='avanzado','')}" onclick="mathLvlMode='avanzado'; renderMathSetupScreen();">🔴 Avanzado (Hasta el 20)</button>
        </div>
      </div>

      <div style="text-align:center;">
        <div style="color:#fde047; font-weight:700; margin-bottom:6px; font-size:1.1rem;">3️⃣ Modo de vuelo del Águila:</div>
        <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center;">
          <button class="btn-pill btn-scores" style="font-size:1.1rem; padding:12px 22px; ${pill(mathFlyMode==='carriles','')}" onclick="mathFlyMode='carriles'; renderMathSetupScreen();">🦅 Carriles (Subir y Bajar)</button>
          <button class="btn-pill btn-roulette" style="font-size:1.1rem; padding:12px 22px; ${pill(mathFlyMode==='libre','')}" onclick="mathFlyMode='libre'; renderMathSetupScreen();">☁️ Vuelo Libre 360° (Arrastra al ave)</button>
        </div>
      </div>

      <button class="btn-pill btn-pause" style="font-size:1.4rem; padding:15px 40px; margin-top:6px; box-shadow:0 8px 25px rgba(245,158,11,0.5);" onclick="runUnifiedMathRound()">🚀 ¡DESPEGAR AHORA!</button>
    </div>
  `;
}

function pickNextMathProblem() {
  const isAdd = mathOpMode === "suma" ? true : mathOpMode === "resta" ? false : (Math.random() < 0.5);
  if (mathLvlMode === "inicial") {
    return isAdd ? sumInitDeck.next() : subInitDeck.next();
  }
  return isAdd ? sumAdvDeck.next() : subAdvDeck.next();
}

function runUnifiedMathRound() {
  stopActiveLoops();
  clearArcadeInputs();
  const prob = pickNextMathProblem();
  const isAdd = prob.op === "+";
  const a = prob.a, b = prob.b;
  const ans = isAdd ? (a + b) : (a - b);
  const icon = VISUAL_COUNTERS[mathDoneCount % VISUAL_COUNTERS.length];

  // Rich animated visual counting bar!
  let visualHTML = "";
  if (mathLvlMode === "inicial") {
    if (isAdd) {
      const grpA = Array.from({ length: a }, (_, i) => `<span class="bird-stay" style="animation-delay:${(i * 0.12).toFixed(2)}s;">${icon}</span>`).join("");
      const grpB = Array.from({ length: b }, (_, i) => `<span class="bird-stay" style="animation-delay:${(0.2 + i * 0.12).toFixed(2)}s;">${icon}</span>`).join("");
      visualHTML = `<div style="display:flex; align-items:center; gap:8px; font-size:1.55rem; flex-wrap:wrap; justify-content:center;"><span>${grpA}</span><span style="color:#38bdf8;font-weight:800;">➕</span><span>${grpB}</span></div>`;
    } else {
      const stay = Array.from({ length: ans }, (_, i) => `<span class="bird-stay" style="animation-delay:${(i * 0.12).toFixed(2)}s;">${icon}</span>`).join("");
      const away = Array.from({ length: b }, (_, i) => `<span class="bird-fly-away" style="animation-delay:${(0.35 + i * 0.14).toFixed(2)}s;">🕊️</span>`).join("");
      visualHTML = `<div style="display:flex; align-items:center; gap:5px; font-size:1.55rem; flex-wrap:wrap; justify-content:center;">${stay}${away}</div>`;
    }
  }

  const box = document.getElementById("stage-content");
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title title-3d-sm">🦅 3. ${isAdd ? "Sumas" : "Restas"} en el Cielo (${mathLvlMode.toUpperCase()})</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-scores" onclick="renderMathSetupScreen()">⚙️ Opciones</button>
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <div id="eagle-fact-bar" style="background:rgba(15,23,42,0.9); border:3px solid #fbbf24; padding:7px 22px; border-radius:18px; display:flex; align-items:center; gap:18px; margin-bottom:4px; flex-wrap:wrap; justify-content:center; width:100%; max-width:1080px;">
      <span style="font-family:'Righteous'; font-size:2.2rem; color:#fde047;">${a} ${isAdd ? "+" : "−"} ${b} = ?</span>
      ${visualHTML}
    </div>
    <canvas id="eagleCanvas" class="pdi-canvas" width="1100" height="390"></canvas>
    ${mathFlyMode === "carriles" ? `
      <div class="dpad-center">
        <div class="dpad-row">
          <button class="dpad-btn" style="width:175px; font-size:1.22rem;" onclick="moveEagleLane(-1)">⬆️ SUBIR</button>
          <button class="dpad-btn" style="width:175px; font-size:1.22rem;" onclick="moveEagleLane(1)">⬇️ BAJAR</button>
        </div>
      </div>
    ` : `<p style="font-size:1rem; color:#fef08a; font-weight:700; margin-top:4px;">👆 Arrastra o toca directamente la nube correcta (o usa las flechas del teclado)</p>`}
  `;
  speakSequential(isAdd ? `Cuánto es ${a} más ${b}` : `Cuánto es ${a} menos ${b}`);

  const canvas = document.getElementById("eagleCanvas");
  const ctx = canvas.getContext("2d");
  const particles = RealCanvasArt.createParticleSystem();

  const optsSet = new Set([ans]);
  while (optsSet.size < 3) {
    const fake = Math.max(0, ans + (Math.floor(Math.random() * 6) - 3));
    optsSet.add(fake);
  }
  const shuffledOpts = Array.from(optsSet).sort(() => Math.random() - 0.5);
  const laneY = [78, 195, 312];

  const clouds = mathFlyMode === "carriles"
    ? shuffledOpts.map((val, idx) => ({ x: 1030 + idx * 35, y: laneY[idx], lane: idx, val, vx: -(mathLvlMode === "inicial" ? 95 : 135), vy: 0, exploded: false }))
    : shuffledOpts.map((val, idx) => {
        const sp = [{ x: 430, y: 110, vx: 46, vy: 44 }, { x: 700, y: 275, vx: -46, vy: -50 }, { x: 930, y: 155, vx: -42, vy: 46 }][idx];
        return { ...sp, lane: idx, val, exploded: false };
      });

  const bird = { x: 165, y: laneY[eagleLane], vx: 0, vy: 0, targetX: null, targetY: null, facingLeft: false };

  window.moveEagleLane = (delta) => {
    const next = Math.max(0, Math.min(2, eagleLane + delta));
    if (next !== eagleLane) { eagleLane = next; RealAudio.playWingFlap(delta < 0 ? 1.15 : 0.85); }
  };

  bindArcadeKeys((k) => {
    if (mathFlyMode === "carriles") {
      if (k === "arrowup" || k === "w") window.moveEagleLane(-1);
      if (k === "arrowdown" || k === "s") window.moveEagleLane(1);
    }
  });

  let roundResolved = false, scrollX = 0, elapsed = 0, lastTs = performance.now();

  function resolveCloud(cl) {
    if (cl.exploded || roundResolved) return;
    if (cl.val === ans) {
      roundResolved = true;
      mathDoneCount++;
      recordResult(true);
      soundBell();
      particles.spawn(cl.x, cl.y, 28, { colors: ["#fde047", "#38bdf8", "#34d399", "#ffffff"], shape: "star", minSpeed: 80, maxSpeed: 260, gravity: 80 });
      particles.addPopup(cl.x, cl.y - 18, `¡${ans}! 🌟`, "#fde047");

      const phrase = isAdd ? `${a} más ${b} son ${ans}` : `${a} menos ${b} son ${ans}`;
      if (mathDoneCount % 3 === 0) {
        const fact = eagleFactsDeck.next();
        document.getElementById("eagle-fact-bar").innerHTML = `<span style="font-size:1.1rem; color:#6ee7b7; font-weight:700;">🦅 ${fact}</span>`;
        speakSequential(`¡Excelente! ${phrase}. ${fact}`, () => {
          if (document.getElementById("eagleCanvas")) runUnifiedMathRound();
        });
      } else {
        speakSequential(`¡Excelente! ${phrase}`, () => {
          if (document.getElementById("eagleCanvas")) runUnifiedMathRound();
        });
      }
    } else {
      cl.exploded = true;
      recordResult(false);
      RealAudio.playCloudPop();
      speakSequential(retryMessagesDeck.next());
      particles.spawn(cl.x, cl.y, 20, { colors: ["#e2e8f0", "#cbd5e1", "#94a3b8", "#fca5a5"], shape: "smoke", minSpeed: 40, maxSpeed: 150, gravity: -20, minR: 7, maxR: 15 });
      particles.addPopup(cl.x, cl.y - 10, "¡Prueba otra!", "#fca5a5");
    }
  }

  const handleTouch = (e, isTap) => {
    if (e.cancelable) e.preventDefault();
    if (isGamePaused || roundResolved) return;
    const rect = canvas.getBoundingClientRect();
    const cx = (e.touches && e.touches.length > 0) ? e.touches[0].clientX : e.clientX;
    const cy = (e.touches && e.touches.length > 0) ? e.touches[0].clientY : e.clientY;
    const x = Math.max(40, Math.min(canvas.width - 40, ((cx - rect.left) / rect.width) * canvas.width));
    const y = Math.max(40, Math.min(canvas.height - 40, ((cy - rect.top) / rect.height) * canvas.height));

    if (mathFlyMode === "carriles") {
      const nl = y < 136 ? 0 : (y < 254 ? 1 : 2);
      if (nl !== eagleLane) { eagleLane = nl; RealAudio.playWingFlap(1.0); }
    } else {
      bird.targetX = x; bird.targetY = y;
      if (isTap) RealAudio.playWingFlap(1.0);
    }

    if (isTap) {
      clouds.forEach(cl => {
        if (!cl.exploded && Math.hypot(cl.x - x, cl.y - y) < 76) {
          if (mathFlyMode === "carriles") eagleLane = cl.lane;
          else { bird.x = cl.x; bird.y = cl.y; }
          resolveCloud(cl);
        }
      });
    }
  };
  canvas.addEventListener("pointerdown", (e) => handleTouch(e, true));
  canvas.addEventListener("pointermove", (e) => { if (e.buttons === 1) handleTouch(e, false); });
  canvas.addEventListener("touchstart", (e) => handleTouch(e, true), { passive: false });
  canvas.addEventListener("touchmove", (e) => handleTouch(e, false), { passive: false });

  function loopMath(now) {
    if (!document.getElementById("eagleCanvas")) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (!isGamePaused) {
      elapsed += dt;
      scrollX += (mathFlyMode === "carriles" ? 85 : 42) * dt;

      if (mathFlyMode === "carriles") {
        const targetY = laneY[eagleLane];
        const prevY = bird.y;
        bird.y += (targetY - bird.y) * Math.min(1, dt * 11);
        bird.vy = (bird.y - prevY) / Math.max(0.001, dt);
        bird.vx = 160;
        bird.facingLeft = false;
      } else if (!roundResolved) {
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
          const dx = bird.targetX - bird.x, dy = bird.targetY - bird.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 10) { bird.vx *= Math.pow(0.04, dt); bird.vy *= Math.pow(0.04, dt); }
          else {
            const spd = Math.min(maxSpd, dist * 5.2);
            bird.vx += ((dx / dist) * spd - bird.vx) * Math.min(1, dt * 12);
            bird.vy += ((dy / dist) * spd - bird.vy) * Math.min(1, dt * 12);
          }
        } else {
          bird.vx *= Math.pow(0.04, dt); bird.vy *= Math.pow(0.04, dt);
        }
        bird.x = Math.max(42, Math.min(canvas.width - 42, bird.x + bird.vx * dt));
        bird.y = Math.max(42, Math.min(canvas.height - 42, bird.y + bird.vy * dt));
        if (Math.abs(bird.vx) > 25) bird.facingLeft = bird.vx < 0;
      }

      if (!roundResolved) {
        clouds.forEach(cl => {
          if (cl.exploded) return;
          cl.x += cl.vx * dt;
          cl.y += cl.vy * dt;
          if (mathFlyMode === "carriles") {
            if (cl.x < -90) cl.x = canvas.width + 90;
          } else {
            if (cl.x < 260 || cl.x > 1015) cl.vx *= -1;
            if (cl.y < 68 || cl.y > 330) cl.vy *= -1;
          }
          if (Math.hypot(cl.x - bird.x, cl.y - bird.y) < 66) resolveCloud(cl);
        });
      }

      RealCanvasArt.drawAlpineSkyBg(ctx, canvas.width, canvas.height, elapsed, scrollX);
      if (mathFlyMode === "carriles") {
        laneY.forEach(ly => {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
          ctx.lineWidth = 2; ctx.setLineDash([16, 18]);
          ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(canvas.width, ly); ctx.stroke();
          ctx.setLineDash([]);
        });
      }
      clouds.forEach(cl => {
        if (!cl.exploded) RealCanvasArt.drawVolumetricCloud(ctx, cl.x, cl.y, cl.val, elapsed, mathFlyMode === "carriles" && cl.lane === eagleLane);
      });
      RealCanvasArt.drawAnimatedEagle(ctx, bird.x, bird.y, bird.vx, bird.vy, elapsed, bird.facingLeft);
      particles.updateAndDraw(ctx, dt);
    }
    activeLoopId = requestAnimationFrame(loopMath);
  }
  activeLoopId = requestAnimationFrame(loopMath);
}

// ============================================================================
// JUEGO 4 (¡NUEVO!): SUPER AVENTURA DEL TUCÁN Y EL COLIBRÍ (TIPO MARIO & SONIC)
// Plataformas laterales con trampolines de setas, bloques "?", anillos turbo,
// frutas/néctar brillantes, doble salto con aleteo y nido arcoíris final!
// ============================================================================
let platformerHero = "tucan"; // "tucan" o "colibri"

const PLATFORMER_LEVELS = [
  {
    name: "Selva Tropical de las Frutas",
    theme: "jungle",
    worldWidth: 2700,
    platforms: [
      { x: 0, y: 345, w: 520, h: 75 },
      { x: 580, y: 315, w: 280, h: 105 },
      { x: 340, y: 225, w: 170, h: 30, cloud: true },
      { x: 920, y: 345, w: 420, h: 75 },
      { x: 1020, y: 205, w: 190, h: 30, cloud: true },
      { x: 1410, y: 295, w: 300, h: 125 },
      { x: 1780, y: 345, w: 460, h: 75 },
      { x: 1890, y: 210, w: 200, h: 30, cloud: true },
      { x: 2300, y: 325, w: 400, h: 95 }
    ],
    mushrooms: [
      { x: 470, y: 345 },
      { x: 1270, y: 345 },
      { x: 2170, y: 345 }
    ],
    blocks: [
      { x: 280, y: 215 },
      { x: 1100, y: 215 },
      { x: 1970, y: 225 }
    ],
    rings: [
      { x: 720, y: 245 },
      { x: 1560, y: 225 }
    ],
    beetles: [
      { x: 1040, y: 335, minX: 950, maxX: 1220 },
      { x: 1960, y: 335, minX: 1810, maxX: 2130 }
    ],
    goalX: 2560, goalY: 325
  },
  {
    name: "Islas de las Nubes Doradas",
    theme: "clouds",
    worldWidth: 2750,
    platforms: [
      { x: 0, y: 345, w: 440, h: 75 },
      { x: 490, y: 275, w: 240, h: 34, cloud: true },
      { x: 780, y: 215, w: 240, h: 34, cloud: true },
      { x: 1070, y: 335, w: 420, h: 85 },
      { x: 1550, y: 265, w: 250, h: 34, cloud: true },
      { x: 1850, y: 200, w: 250, h: 34, cloud: true },
      { x: 2150, y: 330, w: 600, h: 90 }
    ],
    mushrooms: [
      { x: 390, y: 345 },
      { x: 1430, y: 335 }
    ],
    blocks: [
      { x: 600, y: 155 },
      { x: 1250, y: 205 },
      { x: 1950, y: 95 }
    ],
    rings: [
      { x: 900, y: 155 },
      { x: 1680, y: 195 }
    ],
    beetles: [
      { x: 1180, y: 325, minX: 1100, maxX: 1390 },
      { x: 2280, y: 320, minX: 2180, maxX: 2440 }
    ],
    goalX: 2610, goalY: 330
  },
  {
    name: "Cascada del Arcoíris",
    theme: "rainbow",
    worldWidth: 2800,
    platforms: [
      { x: 0, y: 345, w: 480, h: 75 },
      { x: 540, y: 295, w: 260, h: 125 },
      { x: 860, y: 235, w: 230, h: 32, cloud: true },
      { x: 1140, y: 345, w: 460, h: 75 },
      { x: 1660, y: 260, w: 250, h: 32, cloud: true },
      { x: 1960, y: 345, w: 320, h: 75 },
      { x: 2330, y: 315, w: 470, h: 105 }
    ],
    mushrooms: [
      { x: 430, y: 345 },
      { x: 1540, y: 345 },
      { x: 2230, y: 345 }
    ],
    blocks: [
      { x: 650, y: 175 },
      { x: 1320, y: 215 },
      { x: 2080, y: 215 }
    ],
    rings: [
      { x: 970, y: 165 },
      { x: 1780, y: 190 }
    ],
    beetles: [
      { x: 1260, y: 335, minX: 1170, maxX: 1490 },
      { x: 2050, y: 335, minX: 1980, maxX: 2200 }
    ],
    goalX: 2650, goalY: 315
  }
];

const platformerLevelDeck = new Deck([0, 1, 2]);
const platformerFactsDeck = new Deck([
  "¡El tucán usa su enorme pico de colores como unas pinzas suaves para coger mangos y frutas de las ramas más altas!",
  "¡El pico del tucán es súper ligero porque por dentro es hueco como una esponja llena de aire!",
  "¡El colibrí vuela tan rápido hacia las flores que parece un pequeño superhéroe de la selva!",
  "¡Las aves de la selva ayudan a plantar árboles nuevos llevando semillas de fruta por todo el bosque!"
]);

function startGame4() {
  stopActiveLoops();
  clearArcadeInputs();
  const box = document.getElementById("stage-content");
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title title-3d-sm">🏃‍♂️ 4. Super Aventura del Tucán y el Colibrí</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <p style="font-size:1.25rem; color:#fde047; text-align:center; margin-bottom:10px; font-weight:700;">
      🌟 ¡Salta sobre setas trampolín, golpea bloques ?, atraviesa anillos turbo y llega al Nido Arcoíris!
    </p>
    <div class="cards-row" style="max-width:740px; grid-template-columns: repeat(2, 1fr);">
      <div class="animal-card" onclick="launchPlatformer('tucan')">
        <div class="drawing-frame" style="width:165px; height:165px;">${createRealCardThumbHTML("tucan")}</div>
        <div class="animal-name">🦜 TUCÁN SALTARÍN</div>
        <p style="color:#bae6fd; font-size:0.92rem; margin-top:4px;">Recoge frutas tropicales 🥭🍌🍓</p>
      </div>
      <div class="animal-card" onclick="launchPlatformer('colibri')">
        <div class="drawing-frame" style="width:165px; height:165px;">${createRealCardThumbHTML("colibri")}</div>
        <div class="animal-name">🐦 COLIBRÍ TURBO</div>
        <p style="color:#bae6fd; font-size:0.92rem; margin-top:4px;">¡Vuela hacia atrás sin girarse! 🌺✨</p>
      </div>
    </div>
  `;
  RealAudio.playBirdCall("tucan");
  speakSequential("¡Súper Aventura en la Selva! Elige tu protagonista: el Tucán Saltarín para recoger frutas, o el Colibrí Turbo para recoger néctar de las flores.");
}

function launchPlatformer(hero, isNextLevel = false) {
  platformerHero = hero || platformerHero;
  stopActiveLoops();
  clearArcadeInputs();

  const lvlIdx = platformerLevelDeck.next();
  const lvl = PLATFORMER_LEVELS[lvlIdx];
  const isToucan = platformerHero === "tucan";
  const foodIcons = isToucan ? ["🥭", "🍌", "🍓", "🍍", "🍉"] : ["🌺", "🌸", "🌻", "🌷", "🌼"];

  const box = document.getElementById("stage-content");
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title title-3d-sm">${isToucan ? "🦜" : "🐦"} 4. Super Aventura — ${lvl.name}</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-scores" onclick="startGame4()">🔄 Cambiar Ave</button>
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <div style="display:flex; flex-wrap:wrap; gap:12px; align-items:center; justify-content:space-between; width:100%; max-width:1100px; background:rgba(15,23,42,0.88); border:2px solid #fbbf24; padding:6px 16px; border-radius:16px; margin-bottom:6px;">
      <div style="display:flex; gap:14px; align-items:center; font-weight:700; font-size:1.05rem;">
        <span id="plat-lives">❤️❤️❤️</span>
        <span style="color:#fde047;">${foodIcons[0]} ${isToucan ? "Frutas" : "Néctar"}: <strong id="plat-foods">0</strong></span>
        <span style="color:#6ee7b7;">⭐ Puntos: <strong id="plat-score">0</strong></span>
      </div>
      <div id="plat-msg" style="font-size:0.95rem; color:#bae6fd; font-weight:700;">
        ${isToucan
          ? "🦘 ¡Pulsa SALTAR dos veces para aletear y llegar al Nido Arcoíris!"
          : "✨ ¡Prueba a ir hacia atrás (⬅️): el colibrí vuela hacia atrás SIN darse la vuelta!"}
      </div>
    </div>
    <canvas id="platCanvas" class="pdi-canvas" width="1100" height="420"></canvas>
    <div class="dpad-center" style="margin-top:6px;">
      <div class="dpad-row" style="gap:16px;">
        <button id="plat-left" class="dpad-btn" style="width:92px;">⬅️</button>
        <button id="plat-right" class="dpad-btn" style="width:92px;">➡️</button>
        <button id="plat-jump" class="dpad-btn" style="width:210px; background:linear-gradient(180deg,#f59e0b,#d97706); border-color:#fef08a; box-shadow:0 4px 0 #92400e; font-size:1.25rem;">🦘 SALTAR / VOLAR</button>
      </div>
    </div>
  `;

  if (!isNextLevel) {
    RealAudio.playBirdCall(platformerHero);
    speakSequential(`¡Adelante ${isToucan ? "Tucán" : "Colibrí"}! Recoge ${isToucan ? "frutas" : "néctar"}, salta en las setas y llega hasta la bandera del nido arcoíris.`);
  }

  const canvas = document.getElementById("platCanvas");
  const ctx = canvas.getContext("2d");
  const particles = RealCanvasArt.createParticleSystem();

  // Build world items
  const platforms = lvl.platforms.map(p => ({ ...p }));
  const mushrooms = lvl.mushrooms.map(m => ({ ...m, anim: 0 }));
  const blocks = lvl.blocks.map(b => ({ ...b, hit: false, bump: 0 }));
  const rings = lvl.rings.map(r => ({ ...r, used: false }));
  const beetles = lvl.beetles.map(b => ({ ...b, dir: 1, alive: true }));

  // Generate glowing arcs of fruits/nectar along platforms & above mushrooms!
  const collectibles = [];
  platforms.forEach((p, idx) => {
    if (idx === 0) {
      for (let i = 0; i < 3; i++) collectibles.push({ x: 190 + i * 55, y: p.y - 42, icon: foodIcons[i % foodIcons.length], got: false });
    } else if (p.x < lvl.goalX - 180) {
      const cnt = Math.min(4, Math.max(2, Math.floor(p.w / 95)));
      for (let i = 0; i < cnt; i++) {
        collectibles.push({
          x: p.x + 55 + i * ((p.w - 110) / Math.max(1, cnt - 1)),
          y: p.y - 44 - (i % 2) * 18,
          icon: foodIcons[(idx + i) % foodIcons.length],
          got: false
        });
      }
    }
  });
  mushrooms.forEach((m, i) => {
    for (let a = -1; a <= 1; a++) {
      collectibles.push({ x: m.x + a * 48, y: m.y - 125 - (a === 0 ? 28 : 0), icon: foodIcons[(i + a + 4) % foodIcons.length], got: false });
    }
  });

  const heroObj = {
    x: 90, y: 290, vx: 0, vy: 0,
    facingLeft: false, onGround: false,
    jumpsLeft: 2, coyoteTimer: 0,
    boostTimer: 0, invulnTimer: 0,
    reversePopupCd: 0,
    safeX: 90, safeY: 290
  };

  let score = 0, foodsGot = 0, lives = 3, camX = 0, levelWon = false, shakeTimer = 0;
  const updateHud = () => {
    const fEl = document.getElementById("plat-foods");
    const sEl = document.getElementById("plat-score");
    const lEl = document.getElementById("plat-lives");
    if (fEl) fEl.innerText = foodsGot;
    if (sEl) sEl.innerText = score;
    if (lEl) lEl.innerText = "❤️".repeat(Math.max(0, lives)) + "🖤".repeat(Math.max(0, 3 - lives));
  };

  function triggerJump() {
    if (isGamePaused || levelWon) return;
    if (heroObj.onGround || heroObj.coyoteTimer > 0) {
      heroObj.vy = -540;
      heroObj.onGround = false;
      heroObj.coyoteTimer = 0;
      heroObj.jumpsLeft = 1;
      RealAudio.playJump();
      particles.spawn(heroObj.x, heroObj.y + 20, 6, { colors: ["#ffffff", "#bbf7d0"], minSpeed: 20, maxSpeed: 80, gravity: 40 });
    } else if (heroObj.jumpsLeft > 0) {
      heroObj.vy = -490;
      heroObj.jumpsLeft--;
      RealAudio.playDoubleJump();
      particles.spawn(heroObj.x, heroObj.y + 10, 10, { colors: ["#fde047", "#38bdf8", "#34d399"], shape: "feather", minSpeed: 30, maxSpeed: 120, gravity: 30 });
    }
  }

  bindArcadeKeys((k) => {
    if (k === "arrowup" || k === "w" || k === " ") triggerJump();
  });
  bindHoldButton(document.getElementById("plat-left"), "arrowleft");
  bindHoldButton(document.getElementById("plat-right"), "arrowright");
  bindHoldButton(document.getElementById("plat-jump"), "space", triggerJump);

  // Tap on canvas: tap upper half to jump, left/right side to steer!
  canvas.addEventListener("pointerdown", (e) => {
    if (e.cancelable) e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    if (relY < 0.65) triggerJump();
    if (relX > 0.55) { heldKeys.add("arrowright"); setTimeout(() => heldKeys.delete("arrowright"), 320); }
    else if (relX < 0.35) { heldKeys.add("arrowleft"); setTimeout(() => heldKeys.delete("arrowleft"), 320); }
  });

  updateHud();
  let elapsed = 0, lastTs = performance.now();

  function loopPlat(now) {
    if (!document.getElementById("platCanvas")) return;
    const dt = Math.min(0.045, (now - lastTs) / 1000);
    lastTs = now;

    if (!isGamePaused) {
      elapsed += dt;
      if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

      if (!levelWon) {
        if (heroObj.boostTimer > 0) heroObj.boostTimer = Math.max(0, heroObj.boostTimer - dt);
        if (heroObj.invulnTimer > 0) heroObj.invulnTimer = Math.max(0, heroObj.invulnTimer - dt);
        if (heroObj.coyoteTimer > 0) heroObj.coyoteTimer = Math.max(0, heroObj.coyoteTimer - dt);
        if (heroObj.reversePopupCd > 0) heroObj.reversePopupCd = Math.max(0, heroObj.reversePopupCd - dt);

        // Horizontal run physics (snappy & responsive like Mario/Sonic!)
        const moveMax = heroObj.boostTimer > 0 ? 440 : 285;
        let moveDir = 0;
        if (heldKeys.has("arrowright") || heldKeys.has("d")) moveDir += 1;
        if (heldKeys.has("arrowleft") || heldKeys.has("a")) moveDir -= 1;

        if (moveDir !== 0) {
          heroObj.vx += (moveDir * moveMax - heroObj.vx) * Math.min(1, dt * 11);
          // Biological superpower: Hummingbird flies BACKWARDS without turning around!
          if (isToucan) {
            heroObj.facingLeft = moveDir < 0;
          } else {
            heroObj.facingLeft = false;
            if (moveDir < 0) {
              if (Math.random() < 0.45) {
                particles.spawn(heroObj.x + 18, heroObj.y, 1, {
                  colors: ["#34d399", "#38bdf8", "#fef08a"],
                  minSpeed: 25, maxSpeed: 75, minR: 2, maxR: 4.5, gravity: 0, minLife: 0.2, maxLife: 0.42
                });
              }
              if (heroObj.reversePopupCd <= 0) {
                heroObj.reversePopupCd = 4.5;
                particles.addPopup(heroObj.x, heroObj.y - 28, "✨ ¡Vuelo hacia atrás!", "#6ee7b7");
              }
            }
          }
        } else {
          heroObj.vx *= Math.pow(0.004, dt);
          if (Math.abs(heroObj.vx) < 4) heroObj.vx = 0;
        }

        // Gentle kid-friendly gravity (glides softly when falling!)
        const gravity = heroObj.vy > 0 ? 920 : 1220;
        heroObj.vy = Math.min(540, heroObj.vy + gravity * dt);

        const prevY = heroObj.y;
        heroObj.x = Math.max(28, Math.min(lvl.worldWidth - 36, heroObj.x + heroObj.vx * dt));
        heroObj.y += heroObj.vy * dt;

        // Platform landing collisions
        heroObj.onGround = false;
        platforms.forEach(p => {
          const withinX = heroObj.x + 18 > p.x && heroObj.x - 18 < p.x + p.w;
          if (withinX && heroObj.vy >= 0 && prevY + 24 <= p.y + 14 && heroObj.y + 24 >= p.y) {
            heroObj.y = p.y - 24;
            heroObj.vy = 0;
            heroObj.onGround = true;
            heroObj.jumpsLeft = 2;
            heroObj.coyoteTimer = 0.14;
            heroObj.safeX = Math.max(p.x + 40, Math.min(p.x + p.w - 40, heroObj.x));
            heroObj.safeY = p.y - 45;
          }
        });

        // Mario "?" Mystery Blocks (hit from underneath OR stand on top!)
        blocks.forEach(b => {
          if (b.bump > 0) b.bump = Math.max(0, b.bump - dt * 4);
          const overlapX = heroObj.x + 16 > b.x && heroObj.x - 16 < b.x + 44;
          if (overlapX && heroObj.vy < 0 && prevY - 18 >= b.y + 34 && heroObj.y - 18 <= b.y + 46) {
            heroObj.y = b.y + 62;
            heroObj.vy = 60;
            if (!b.hit) {
              b.hit = true; b.bump = 1;
              score += 50; recordResult(true);
              RealAudio.playMysteryBlock();
              particles.spawn(b.x + 22, b.y - 10, 20, { colors: ["#fde047", "#f59e0b", "#38bdf8", "#ffffff"], shape: "star", minSpeed: 70, maxSpeed: 220, gravity: 80 });
              particles.addPopup(b.x + 22, b.y - 22, "⭐ ¡SORPRESA +50!", "#fde047");
              updateHud();
            }
          } else if (overlapX && heroObj.vy >= 0 && prevY + 24 <= b.y + 12 && heroObj.y + 24 >= b.y) {
            heroObj.y = b.y - 24; heroObj.vy = 0; heroObj.onGround = true; heroObj.jumpsLeft = 2;
          }
        });

        // Bouncy Mushroom Trampolines!
        mushrooms.forEach(m => {
          if (m.anim > 0) m.anim = Math.max(0, m.anim - dt * 3);
          if (Math.abs(heroObj.x - m.x) < 34 && heroObj.y + 24 >= m.y - 34 && heroObj.y + 24 <= m.y + 8 && heroObj.vy >= -40) {
            heroObj.vy = -720;
            heroObj.onGround = false;
            heroObj.jumpsLeft = 2;
            m.anim = 1;
            RealAudio.playBounceMushroom();
            particles.spawn(m.x, m.y - 24, 14, { colors: ["#ef4444", "#ffffff", "#fde047"], minSpeed: 50, maxSpeed: 180, gravity: 90 });
            particles.addPopup(m.x, m.y - 45, "¡BOING! 🍄", "#fde047");
          }
        });

        // Sonic Speed Rings!
        rings.forEach(r => {
          if (!r.used && Math.hypot(heroObj.x - r.x, heroObj.y - r.y) < 38) {
            r.used = true;
            heroObj.boostTimer = 3.2;
            const boostSign = isToucan ? (heroObj.facingLeft ? -1 : 1) : (heroObj.vx < -20 ? -1 : 1);
            heroObj.vx = boostSign * 430;
            score += 30;
            RealAudio.playSpeedBoost();
            particles.spawn(r.x, r.y, 22, { colors: ["#fde047", "#38bdf8", "#f472b6", "#ffffff"], shape: "star", minSpeed: 80, maxSpeed: 250, gravity: 20 });
            particles.addPopup(r.x, r.y - 22, "⚡ ¡TURBO SONIC!", "#38bdf8");
            updateHud();
          }
        });

        // Turbo sparkle trail
        if (heroObj.boostTimer > 0 && Math.random() < 0.6) {
          particles.spawn(heroObj.x - heroObj.vx * 0.04, heroObj.y, 1, { colors: ["#fde047", "#38bdf8", "#f472b6"], shape: "star", minSpeed: 15, maxSpeed: 45, gravity: 0, minLife: 0.2, maxLife: 0.4 });
        }

        // Collect glowing fruits / nectar!
        collectibles.forEach(c => {
          if (!c.got && Math.hypot(heroObj.x - c.x, heroObj.y - c.y) < 34) {
            c.got = true;
            foodsGot++; score += 15;
            recordResult(true);
            RealAudio.playCoinRing();
            particles.spawn(c.x, c.y, 12, { colors: ["#fde047", "#34d399", "#f472b6", "#ffffff"], shape: "star", minSpeed: 40, maxSpeed: 150, gravity: 60 });
            particles.addPopup(c.x, c.y - 14, "+15 ✨", "#fde047");
            updateHud();
          }
        });

        // Patrolling jungle beetles (Mario stomp from above!)
        beetles.forEach(bt => {
          if (!bt.alive) return;
          bt.x += bt.dir * 75 * dt;
          if (bt.x < bt.minX) { bt.x = bt.minX; bt.dir = 1; }
          if (bt.x > bt.maxX) { bt.x = bt.maxX; bt.dir = -1; }
          if (Math.hypot(heroObj.x - bt.x, heroObj.y - bt.y) < 32) {
            if (heroObj.vy > 40 && heroObj.y < bt.y - 4) {
              // Stomp!
              bt.alive = false;
              heroObj.vy = -460;
              heroObj.jumpsLeft = 2;
              score += 40; recordResult(true);
              RealAudio.playBounceMushroom();
              particles.spawn(bt.x, bt.y, 18, { colors: ["#a855f7", "#fde047", "#ffffff"], shape: "star", minSpeed: 60, maxSpeed: 190, gravity: 90 });
              particles.addPopup(bt.x, bt.y - 18, "¡GENIAL +40!", "#c4b5fd");
              updateHud();
            } else if (heroObj.invulnTimer <= 0 && heroObj.boostTimer <= 0) {
              lives = Math.max(1, lives - 1);
              heroObj.invulnTimer = 2.0;
              heroObj.vy = -340;
              heroObj.vx = heroObj.x < bt.x ? -220 : 220;
              shakeTimer = 0.25;
              RealAudio.playSoftError();
              particles.addPopup(heroObj.x, heroObj.y - 24, "¡Salta encima!", "#fca5a5");
              updateHud();
            }
          }
        });

        // Forgiving flutter-rescue if slipping into a gap!
        if (heroObj.y > canvas.height + 35) {
          heroObj.x = heroObj.safeX;
          heroObj.y = heroObj.safeY - 40;
          heroObj.vx = 0; heroObj.vy = -120;
          heroObj.invulnTimer = 1.6;
          RealAudio.playDoubleJump();
          particles.addPopup(heroObj.x, heroObj.y - 20, "🪶 ¡Rescate Volador!", "#38bdf8");
        }

        // Reach Rainbow Nest Goal!
        if (Math.abs(heroObj.x - lvl.goalX) < 55 && Math.abs(heroObj.y - (lvl.goalY - 50)) < 110) {
          levelWon = true;
          score += 100;
          recordResult(true);
          soundBell();
          RealAudio.playBirdCall(platformerHero);
          updateHud();
          particles.spawn(lvl.goalX, lvl.goalY - 80, 45, { colors: ["#fde047", "#ef4444", "#38bdf8", "#34d399", "#f472b6"], shape: "star", minSpeed: 80, maxSpeed: 300, gravity: 90 });
          const fact = platformerFactsDeck.next();
          const msgEl = document.getElementById("plat-msg");
          if (msgEl) msgEl.innerText = `🏆 ¡META ALCANZADA! ${fact}`;
          speakSequential(`¡Bravo, llegaste al nido arcoíris! ${fact} ¡Vamos al siguiente mundo!`, () => {
            if (document.getElementById("platCanvas")) launchPlatformer(platformerHero, true);
          });
        }

        // Smooth camera follow
        const targetCam = Math.max(0, Math.min(lvl.worldWidth - canvas.width, heroObj.x - canvas.width * 0.34));
        camX += (targetCam - camX) * Math.min(1, dt * 7);
      }

      // ===== RENDER MARIO / SONIC SIDE-SCROLLING WORLD =====
      ctx.save();
      if (shakeTimer > 0) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
      RealCanvasArt.drawPlatformerBackdrop(ctx, canvas.width, canvas.height, camX, elapsed, lvl.theme);

      ctx.save();
      ctx.translate(-camX, 0);

      platforms.forEach(p => RealCanvasArt.drawGrassPlatform(ctx, p.x, p.y, p.w, p.h, !!p.cloud));
      mushrooms.forEach(m => RealCanvasArt.drawBouncyMushroom(ctx, m.x, m.y, m.anim));
      blocks.forEach(b => RealCanvasArt.drawMysteryBlock(ctx, b.x, b.y, b.hit, b.bump, elapsed));
      rings.forEach(r => RealCanvasArt.drawSpeedRing(ctx, r.x, r.y, elapsed, r.used));
      RealCanvasArt.drawRainbowNestGoal(ctx, lvl.goalX, lvl.goalY, elapsed);

      // Glowing collectibles
      collectibles.forEach(c => {
        if (c.got) return;
        const bob = Math.sin(elapsed * 4.5 + c.x * 0.03) * 5;
        ctx.save();
        ctx.translate(c.x, c.y + bob);
        const halo = ctx.createRadialGradient(0, 0, 3, 0, 0, 22);
        halo.addColorStop(0, "rgba(253, 224, 71, 0.55)");
        halo.addColorStop(1, "rgba(253, 224, 71, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
        ctx.font = "30px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(c.icon, 0, 0);
        ctx.restore();
      });

      beetles.forEach(bt => { if (bt.alive) RealCanvasArt.drawBeetleEnemy(ctx, bt.x, bt.y, bt.dir, elapsed); });

      if (isToucan) {
        RealCanvasArt.drawAnimatedToucan(ctx, heroObj.x, heroObj.y, heroObj.vx, heroObj.vy, elapsed, heroObj.facingLeft, heroObj.onGround, heroObj.boostTimer > 0, heroObj.invulnTimer > 0);
      } else {
        // Hummingbird ALWAYS faces forward (right) — even when flying backwards!
        // Subtle natural reverse-hover pitch tilt when moving backwards:
        const hAng = heroObj.vx < -25 ? -0.22 : (heroObj.vx > 25 ? 0.08 : 0);
        RealCanvasArt.drawAnimatedHummingbird(ctx, heroObj.x, heroObj.y, hAng, elapsed, heroObj.boostTimer > 0, heroObj.invulnTimer > 0);
      }

      particles.updateAndDraw(ctx, dt);
      ctx.restore();

      // Progress mini-bar to Rainbow Nest at top of screen
      const progress = Math.max(0, Math.min(1, heroObj.x / lvl.goalX));
      ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
      ctx.beginPath(); ctx.roundRect(canvas.width / 2 - 150, 10, 300, 14, 7); ctx.fill();
      const pg = ctx.createLinearGradient(canvas.width / 2 - 150, 0, canvas.width / 2 + 150, 0);
      pg.addColorStop(0, "#38bdf8"); pg.addColorStop(0.5, "#fde047"); pg.addColorStop(1, "#34d399");
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.roundRect(canvas.width / 2 - 148, 12, 296 * progress, 10, 5); ctx.fill();
      ctx.font = "14px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(isToucan ? "🦜" : "🐦", canvas.width / 2 - 146 + 292 * progress, 17);
      ctx.fillText("🏁", canvas.width / 2 + 156, 17);

      ctx.restore();
    }

    activeLoopId = requestAnimationFrame(loopPlat);
  }
  activeLoopId = requestAnimationFrame(loopPlat);
}
