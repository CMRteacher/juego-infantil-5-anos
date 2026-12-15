// ============================================================================
// REAL CANVAS ART - Gráficos animados realistas en Canvas 2D:
// Aves articuladas con aleteo fluido, paisajes con paralaje, nubes 3D,
// partículas, niebla nocturna, luciérnagas y ruleta de feria luminosa.
// ============================================================================

const RealCanvasArt = (() => {

  // ==========================================================================
  // PARTICLE & FLOATING TEXT SYSTEM
  // ==========================================================================
  function createParticleSystem() {
    const particles = [];
    const popups = [];

    function spawn(x, y, count, opts = {}) {
      const colors = opts.colors || ["#fde047", "#38bdf8", "#34d399", "#f472b6"];
      for (let i = 0; i < count; i++) {
        const ang = opts.angle !== undefined
          ? opts.angle + (Math.random() - 0.5) * (opts.spread || Math.PI * 2)
          : Math.random() * Math.PI * 2;
        const spd = (opts.minSpeed || 40) + Math.random() * ((opts.maxSpeed || 190) - (opts.minSpeed || 40));
        particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd + (opts.vyBias || 0),
          r: (opts.minR || 3) + Math.random() * ((opts.maxR || 8) - (opts.minR || 3)),
          life: 0,
          maxLife: (opts.minLife || 0.35) + Math.random() * ((opts.maxLife || 0.75) - (opts.minLife || 0.35)),
          color: colors[Math.floor(Math.random() * colors.length)],
          gravity: opts.gravity ?? 120,
          shape: opts.shape || "circle", // circle, feather, star, smoke
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 6
        });
      }
    }

    function addPopup(x, y, text, color = "#fde047") {
      popups.push({ x, y, text, color, life: 0, maxLife: 1.05 });
    }

    function updateAndDraw(ctx, dt) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.vx *= 0.97;
        p.rot += p.vrot * dt;

        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;

        if (p.shape === "feather") {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.9, p.r * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "star") {
          drawStarPath(ctx, 0, 0, 5, p.r * 1.35, p.r * 0.55);
          ctx.fill();
        } else if (p.shape === "smoke") {
          const grow = 1 + (p.life / p.maxLife) * 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, p.r * grow, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.r * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      for (let i = popups.length - 1; i >= 0; i--) {
        const pop = popups[i];
        pop.life += dt;
        if (pop.life >= pop.maxLife) {
          popups.splice(i, 1);
          continue;
        }
        const t = pop.life / pop.maxLife;
        const yOff = -48 * (1 - Math.pow(1 - t, 2));
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - Math.pow(t, 1.8));
        ctx.font = "bold 24px 'Righteous', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 5;
        ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
        ctx.strokeText(pop.text, pop.x, pop.y + yOff);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y + yOff);
        ctx.restore();
      }
    }

    return { spawn, addPopup, updateAndDraw };
  }

  function drawStarPath(ctx, cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
  }

  // ==========================================================================
  // 1. ARTICULATED NOCTURNAL OWL (Juego 1)
  // ==========================================================================
  function drawAnimatedOwl(ctx, x, y, vx, vy, time, lookTarget, hurtFlash = false) {
    const speed = Math.hypot(vx, vy);
    const flapFreq = 6.5 + Math.min(8, speed * 0.02);
    const wingBeat = Math.sin(time * flapFreq);
    const bank = Math.max(-0.28, Math.min(0.28, vx * 0.0012));
    const bob = Math.sin(time * 4.5) * 2.5;

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(bank);

    // Subtle moonlight aura around owl
    const halo = ctx.createRadialGradient(0, 0, 8, 0, 0, 48);
    halo.addColorStop(0, hurtFlash ? "rgba(239,68,68,0.45)" : "rgba(254,240,138,0.22)");
    halo.addColorStop(1, "rgba(254,240,138,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.fill();

    // Articulated wings (left & right with layered feathers)
    const wingLift = wingBeat * 22;
    [-1, 1].forEach(side => {
      ctx.save();
      ctx.scale(side, 1);
      // Outer wing
      const wGrad = ctx.createLinearGradient(8, -8, 52, wingLift);
      wGrad.addColorStop(0, "#78350f");
      wGrad.addColorStop(0.6, "#92400e");
      wGrad.addColorStop(1, "#451a03");
      ctx.fillStyle = wGrad;
      ctx.beginPath();
      ctx.moveTo(10, -2);
      ctx.quadraticCurveTo(34, -22 + wingLift, 54, -4 + wingLift * 1.1);
      ctx.quadraticCurveTo(42, 14 + wingLift * 0.65, 28, 16 + wingLift * 0.4);
      ctx.quadraticCurveTo(18, 14, 10, 10);
      ctx.closePath();
      ctx.fill();

      // Feather tips detail
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(18, 4 + wingLift * 0.35);
      ctx.lineTo(44, -1 + wingLift * 0.9);
      ctx.moveTo(20, 9 + wingLift * 0.3);
      ctx.lineTo(39, 7 + wingLift * 0.7);
      ctx.stroke();
      ctx.restore();
    });

    // Tail feathers
    ctx.fillStyle = "#5c2d16";
    ctx.beginPath();
    ctx.moveTo(-10, 18);
    ctx.lineTo(0, 32);
    ctx.lineTo(10, 18);
    ctx.closePath();
    ctx.fill();

    // Plump feathered body
    const bodyGrad = ctx.createRadialGradient(-4, 0, 4, 0, 6, 26);
    bodyGrad.addColorStop(0, "#b45309");
    bodyGrad.addColorStop(1, "#78350f");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, 6, 20, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft speckled belly
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.ellipse(0, 10, 12, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#92400e";
    [[-4, 7], [4, 7], [0, 12], [-5, 15], [5, 15]].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, 1.7, 0, Math.PI * 2);
      ctx.fill();
    });

    // Ear tufts
    ctx.fillStyle = "#78350f";
    ctx.beginPath();
    ctx.moveTo(-14, -14); ctx.lineTo(-21, -28); ctx.lineTo(-6, -19); ctx.closePath();
    ctx.moveTo(14, -14); ctx.lineTo(21, -28); ctx.lineTo(6, -19); ctx.closePath();
    ctx.fill();

    // Round head
    ctx.fillStyle = "#b45309";
    ctx.beginPath();
    ctx.arc(0, -10, 17, 0, Math.PI * 2);
    ctx.fill();

    // Facial disc
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath();
    ctx.ellipse(-7, -10, 8, 8.5, 0, 0, Math.PI * 2);
    ctx.ellipse(7, -10, 8, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Golden expressive eyes looking at nearest mouse!
    let eyeDx = 0, eyeDy = 0;
    if (lookTarget) {
      const ang = Math.atan2(lookTarget.y - y, lookTarget.x - x);
      eyeDx = Math.cos(ang) * 2.2;
      eyeDy = Math.sin(ang) * 2.2;
    }
    [-7, 7].forEach(ex => {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(ex, -10, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(ex + eyeDx, -10 + eyeDy, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex + eyeDx - 1.2, -11.4 + eyeDy, 1.3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Curved beak
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(-3.5, -5);
    ctx.lineTo(3.5, -5);
    ctx.lineTo(0, 2);
    ctx.closePath();
    ctx.fill();

    // Tiny talons
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    [-6, 6].forEach(tx => {
      ctx.beginPath();
      ctx.moveTo(tx, 25);
      ctx.lineTo(tx - 2, 29);
      ctx.moveTo(tx, 25);
      ctx.lineTo(tx + 2, 29);
      ctx.stroke();
    });

    ctx.restore();
  }

  // ==========================================================================
  // 2. ANIMATED FIELD MOUSE (Juego 1)
  // ==========================================================================
  function drawAnimatedMouse(ctx, x, y, dirX, time) {
    const scurry = Math.sin(time * 14) * 2.2;
    const face = dirX >= 0 ? 1 : -1;

    ctx.save();
    ctx.translate(x, y);

    // Subtle pulsing moonlit ring so 5-year-olds spot targets easily
    const pulse = 24 + Math.sin(time * 5) * 4;
    ctx.strokeStyle = "rgba(253, 224, 71, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.scale(face, 1);

    // Wiggling pink tail
    ctx.strokeStyle = "#f9a8d4";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-14, 4);
    ctx.quadraticCurveTo(-24, 6 + scurry * 2.5, -30, -2 - scurry * 2);
    ctx.stroke();

    // Little body
    const g = ctx.createRadialGradient(2, -2, 3, 0, 2, 18);
    g.addColorStop(0, "#cbd5e1");
    g.addColorStop(1, "#64748b");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Round ears
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.arc(7, -9, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fbcfe8";
    ctx.beginPath();
    ctx.arc(7.5, -9, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Snout & pink nose
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.ellipse(14, 1, 8, 6, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f472b6";
    ctx.beginPath();
    ctx.arc(21, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    // Bright eye
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(13, -2, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(13.8, -2.8, 0.9, 0, Math.PI * 2);
    ctx.fill();

    // Whiskers
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(19, 1); ctx.lineTo(26, -2);
    ctx.moveTo(19, 2); ctx.lineTo(26, 4);
    ctx.stroke();

    ctx.restore();
  }

  // ==========================================================================
  // 3. REALISTIC HUMMINGBIRD (Juego 2 - Comecocos)
  // ==========================================================================
  function drawAnimatedHummingbird(ctx, x, y, angle, time, powered = false, invuln = false) {
    if (invuln && Math.floor(time * 16) % 2 === 0) return;

    ctx.save();
    ctx.translate(x, y);

    // Super-Power golden magical aura
    if (powered) {
      const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, 34);
      aura.addColorStop(0, "rgba(253, 224, 71, 0.65)");
      aura.addColorStop(0.6, "rgba(56, 189, 248, 0.25)");
      aura.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Flip vertically when flying left so the hummingbird stays upright!
    const cosA = Math.cos(angle);
    ctx.rotate(angle);
    if (cosA < 0) ctx.scale(1, -1);

    // Ultra-fast blurred figure-8 wings (realistic 80 beats/sec illusion!)
    const blur1 = Math.sin(time * 58);
    const blur2 = Math.cos(time * 58);
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = powered ? "#fde047" : "#6ee7b7";
    ctx.beginPath();
    ctx.ellipse(-4, -14 + blur1 * 5, 16, 7, -0.45 + blur1 * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = powered ? "#facc15" : "#34d399";
    ctx.beginPath();
    ctx.ellipse(-2, -11 + blur2 * 5, 14, 6, -0.25 + blur2 * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Forked emerald tail
    ctx.fillStyle = "#047857";
    ctx.beginPath();
    ctx.moveTo(-12, 2);
    ctx.lineTo(-26, -5);
    ctx.lineTo(-21, 3);
    ctx.lineTo(-25, 9);
    ctx.closePath();
    ctx.fill();

    // Iridescent emerald-teal body
    const bodyGrad = ctx.createLinearGradient(-12, -8, 12, 10);
    bodyGrad.addColorStop(0, powered ? "#fef08a" : "#34d399");
    bodyGrad.addColorStop(0.55, powered ? "#f59e0b" : "#059669");
    bodyGrad.addColorStop(1, "#0d9488");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(-1, 2, 15, 9, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = powered ? "#fde047" : "#10b981";
    ctx.beginPath();
    ctx.arc(10, -3, 8, 0, Math.PI * 2);
    ctx.fill();

    // Ruby-red iridescent throat gorget
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.ellipse(11, 2, 5.5, 4, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Slender long nectar beak
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(16, -3);
    ctx.lineTo(31, -2);
    ctx.stroke();

    // Expressive eye with glint
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(12.5, -5, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(13.2, -5.8, 0.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // ==========================================================================
  // 4. ANIMATED COMECOCOS CHASER / SCARED MODE (Juego 2)
  // ==========================================================================
  function drawComecocosChaser(ctx, x, y, angle, color, time, scared = false, blinking = false) {
    const mouth = 0.14 + Math.abs(Math.sin(time * 10)) * 0.48;
    const radius = 19;

    ctx.save();
    ctx.translate(x, y);

    // Glow shadow
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, radius + 10);
    const baseCol = scared ? (blinking ? "#f8fafc" : "#2563eb") : color;
    glow.addColorStop(0, scared ? "rgba(56,189,248,0.4)" : "rgba(239,68,68,0.35)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 10, 0, Math.PI * 2);
    ctx.fill();

    if (scared) {
      // Scared Pac-Man ghost/predator wobble!
      const wobble = Math.sin(time * 18) * 1.6;
      ctx.translate(wobble, 0);
      ctx.fillStyle = baseCol;
      ctx.beginPath();
      ctx.arc(0, -2, radius - 1, Math.PI, 0, false);
      ctx.lineTo(radius - 1, radius - 3);
      for (let i = 3; i >= -3; i--) {
        const px = (i / 3) * (radius - 1);
        const py = radius - 3 + (i % 2 === 0 ? 4 : -2);
        ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      // Scared wide eyes + wiggly mouth
      ctx.fillStyle = blinking ? "#1e293b" : "#ffffff";
      ctx.beginPath();
      ctx.arc(-6, -4, 3.5, 0, Math.PI * 2);
      ctx.arc(6, -4, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = blinking ? "#ef4444" : "#bae6fd";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-9, 6);
      ctx.lineTo(-5, 3);
      ctx.lineTo(0, 6);
      ctx.lineTo(5, 3);
      ctx.lineTo(9, 6);
      ctx.stroke();
    } else {
      // Glossy 3D-shaded chomping Comecocos predator!
      ctx.rotate(angle);
      const grad = ctx.createRadialGradient(-5, -6, 2, 0, 0, radius);
      grad.addColorStop(0, "#fef08a");
      grad.addColorStop(0.28, color);
      grad.addColorStop(1, "#7f1d1d");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, mouth, Math.PI * 2 - mouth);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Expressive fierce-cute eye
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(3, -9, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(5, -9, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(4, -10.2, 1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ==========================================================================
  // 5. EXOTIC FLOWER & SUPER-FLOR (Juego 2)
  // ==========================================================================
  function drawExoticFlower(ctx, x, y, palette, time, isSuper = false) {
    const pulse = 1 + Math.sin(time * (isSuper ? 7 : 3.5)) * (isSuper ? 0.16 : 0.08);
    const spin = isSuper ? time * 1.4 : Math.sin(time * 2 + x) * 0.12;
    const petals = isSuper ? 8 : 6;
    const r = isSuper ? 16 : 14;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);

    // Glow halo
    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.9);
    halo.addColorStop(0, isSuper ? "rgba(253, 224, 71, 0.78)" : "rgba(244, 114, 182, 0.45)");
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(spin);
    for (let i = 0; i < petals; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / petals);
      ctx.fillStyle = isSuper ? (i % 2 === 0 ? "#fde047" : "#f59e0b") : palette.petal;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.58, r * 0.36, r * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Center nectar jewel
    ctx.fillStyle = isSuper ? "#ffffff" : palette.center;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ==========================================================================
  // 6. REALISTIC SOARING GOLDEN EAGLE (Juegos 3 y 12)
  // ==========================================================================
  function drawAnimatedEagle(ctx, x, y, vx, vy, time, facingLeft = false) {
    const speed = Math.hypot(vx, vy);
    const flapSpeed = 6 + Math.min(8, speed * 0.015);
    const wingY = Math.sin(time * flapSpeed) * 26;
    const pitch = Math.max(-0.32, Math.min(0.32, vy * 0.0014));

    ctx.save();
    ctx.translate(x, y);
    if (facingLeft) ctx.scale(-1, 1);
    ctx.rotate(facingLeft ? -pitch : pitch);

    // Back wing (farther wing)
    ctx.fillStyle = "#451a03";
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.quadraticCurveTo(-18, -32 + wingY * 0.9, 10, -24 + wingY * 0.85);
    ctx.quadraticCurveTo(12, -8, 6, -2);
    ctx.closePath();
    ctx.fill();

    // Fan tail (white band + dark tip like real Golden/Bald eagle)
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-42, -10);
    ctx.lineTo(-44, 0);
    ctx.lineTo(-40, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Muscular aerodynamic body
    const bGrad = ctx.createLinearGradient(-20, -10, 20, 14);
    bGrad.addColorStop(0, "#78350f");
    bGrad.addColorStop(1, "#451a03");
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.ellipse(0, 2, 24, 13, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Front articulated wing with primary feathers
    const wGrad = ctx.createLinearGradient(0, -4, -18, -30 - wingY);
    wGrad.addColorStop(0, "#92400e");
    wGrad.addColorStop(0.7, "#5c2d16");
    wGrad.addColorStop(1, "#291408");
    ctx.fillStyle = wGrad;
    ctx.beginPath();
    ctx.moveTo(8, 2);
    ctx.quadraticCurveTo(-8, -34 - wingY, -34, -18 - wingY * 1.05);
    ctx.quadraticCurveTo(-22, -2 - wingY * 0.45, -14, 8);
    ctx.closePath();
    ctx.fill();

    // Feather edge sheen
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(2, -2);
    ctx.quadraticCurveTo(-10, -22 - wingY * 0.75, -28, -15 - wingY * 0.9);
    ctx.stroke();

    // White eagle head
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(21, -4, 12.5, 0, Math.PI * 2);
    ctx.fill();
    // Neck feather ruff
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(10, -12); ctx.lineTo(15, 7); ctx.lineTo(24, 4); ctx.lineTo(20, -14); ctx.closePath();
    ctx.fill();

    // Powerful golden hooked beak
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.moveTo(31, -8);
    ctx.quadraticCurveTo(44, -6, 42, 3);
    ctx.quadraticCurveTo(37, 0, 31, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Keen raptor eye + brow ridge
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(24, -6, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(24.7, -6, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(20, -10);
    ctx.lineTo(28, -8.5);
    ctx.stroke();

    ctx.restore();
  }

  // ==========================================================================
  // 7. VOLUMETRIC 3D FLUFFY CLOUD WITH NUMBER (Juegos 3 & 12)
  // ==========================================================================
  function drawVolumetricCloud(ctx, x, y, text, time, highlight = false) {
    const bob = Math.sin(time * 2.4 + x * 0.01) * 3.5;
    ctx.save();
    ctx.translate(x, y + bob);

    // Soft drop shadow
    ctx.fillStyle = "rgba(12, 74, 110, 0.25)";
    ctx.beginPath();
    ctx.ellipse(4, 16, 60, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Multi-puff cloud silhouette
    const puffs = [
      { cx: -34, cy: 4, r: 24 },
      { cx: 34, cy: 4, r: 24 },
      { cx: -16, cy: -12, r: 28 },
      { cx: 16, cy: -10, r: 26 },
      { cx: 0, cy: 5, r: 30 }
    ];

    // Base shading
    ctx.fillStyle = "#cbd5e1";
    puffs.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.cx, p.cy + 4, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Bright sunlit top puffs
    const cGrad = ctx.createLinearGradient(0, -36, 0, 28);
    cGrad.addColorStop(0, "#ffffff");
    cGrad.addColorStop(0.75, "#f1f5f9");
    cGrad.addColorStop(1, "#bae6fd");
    ctx.fillStyle = cGrad;
    puffs.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.cx, p.cy, p.r - 1.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Golden rim if hovered/highlighted
    if (highlight) {
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 30, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crisp bold number
    ctx.font = "bold 38px 'Righteous', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
    ctx.strokeText(String(text), 0, 3);
    ctx.fillStyle = "#0f172a";
    ctx.fillText(String(text), 0, 3);

    ctx.restore();
  }

  // ==========================================================================
  // 8. LIVING BACKGROUNDS & ILLUSTRATED OBSTACLES
  // ==========================================================================
  function drawMoonlitForestBg(ctx, w, h, time, stars, fireflies) {
    // Rich twilight-to-midnight gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#050a1f");
    sky.addColorStop(0.55, "#0f1d45");
    sky.addColorStop(1, "#132a3e");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Twinkling stars
    stars.forEach(s => {
      const alpha = 0.35 + 0.65 * Math.abs(Math.sin(time * s.speed + s.phase));
      ctx.fillStyle = `rgba(255, 252, 230, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Full glowing moon with atmospheric halo
    const mx = w - 115, my = 72;
    const mHalo = ctx.createRadialGradient(mx, my, 18, mx, my, 105);
    mHalo.addColorStop(0, "rgba(254, 249, 195, 0.42)");
    mHalo.addColorStop(0.5, "rgba(186, 230, 253, 0.14)");
    mHalo.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = mHalo;
    ctx.beginPath();
    ctx.arc(mx, my, 105, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fef9c3";
    ctx.beginPath();
    ctx.arc(mx, my, 32, 0, Math.PI * 2);
    ctx.fill();
    // Subtle moon craters
    ctx.fillStyle = "rgba(217, 179, 100, 0.25)";
    ctx.beginPath(); ctx.arc(mx - 10, my - 6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + 11, my + 8, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + 4, my - 13, 4, 0, Math.PI * 2); ctx.fill();

    // Distant pine silhouette ridge
    ctx.fillStyle = "#08142b";
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 28) {
      const treeH = 38 + Math.sin(x * 0.03) * 18 + (x % 56 === 0 ? 22 : 0);
      ctx.lineTo(x, h - treeH);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Drifting low moonlit mist
    const mistShift = (time * 18) % w;
    const mistGrad = ctx.createLinearGradient(0, h - 70, 0, h);
    mistGrad.addColorStop(0, "rgba(148, 163, 184, 0)");
    mistGrad.addColorStop(1, "rgba(148, 163, 184, 0.14)");
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, h - 70, w, 70);

    // Floating warm fireflies
    fireflies.forEach(f => {
      const fx = (f.x + Math.sin(time * f.sx + f.phase) * 28 + mistShift * 0.05) % w;
      const fy = f.y + Math.cos(time * f.sy + f.phase) * 18;
      const glow = 0.25 + 0.75 * Math.abs(Math.sin(time * 2.5 + f.phase));
      ctx.fillStyle = `rgba(253, 224, 71, ${glow})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.8, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawForestObstacle(ctx, obs, time) {
    const cx = obs.x + obs.w / 2;
    const cy = obs.y + obs.h / 2;
    ctx.save();
    ctx.translate(cx, cy);

    // Soft ground shadow
    ctx.fillStyle = "rgba(2, 6, 23, 0.52)";
    ctx.beginPath();
    ctx.ellipse(0, obs.h * 0.42, obs.w * 0.44, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    if (obs.type === "tree") {
      const sway = Math.sin(time * 1.8 + obs.x * 0.05) * 2.2;
      // Trunk
      ctx.fillStyle = "#5c2d16";
      ctx.fillRect(-7, 14, 14, 26);
      // 3 lush pine tiers with moonlit rim
      const tiers = [
        { y: 18, w: 38, h: 28, c: "#064e3b" },
        { y: 0, w: 31, h: 28, c: "#065f46" },
        { y: -18, w: 23, h: 26, c: "#047857" }
      ];
      tiers.forEach((t, idx) => {
        ctx.fillStyle = t.c;
        ctx.beginPath();
        ctx.moveTo(sway * (idx + 1) * 0.4, t.y - t.h);
        ctx.lineTo(-t.w, t.y);
        ctx.lineTo(t.w, t.y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(186, 230, 253, 0.22)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    } else if (obs.type === "house") {
      // Chimney + drifting smoke
      ctx.fillStyle = "#7f1d1d";
      ctx.fillRect(14, -34, 10, 18);
      for (let i = 0; i < 3; i++) {
        const st = (time * 0.9 + i * 0.33) % 1;
        ctx.fillStyle = `rgba(226, 232, 240, ${(1 - st) * 0.4})`;
        ctx.beginPath();
        ctx.arc(19 + Math.sin(time * 2 + i) * 5 + st * 8, -38 - st * 22, 4 + st * 6, 0, Math.PI * 2);
        ctx.fill();
      }
      // Cozy wooden cabin walls
      ctx.fillStyle = "#92400e";
      ctx.beginPath();
      ctx.roundRect(-28, -8, 56, 44, 5);
      ctx.fill();
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Pitched roof
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath();
      ctx.moveTo(-36, -6);
      ctx.lineTo(0, -38);
      ctx.lineTo(36, -6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Warm glowing windows & door
      const glow = 0.8 + Math.sin(time * 4 + obs.x) * 0.15;
      ctx.fillStyle = `rgba(253, 224, 71, ${glow})`;
      ctx.fillRect(-20, 4, 14, 14);
      ctx.fillRect(6, 4, 14, 14);
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 2;
      ctx.strokeRect(-20, 4, 14, 14);
      ctx.strokeRect(6, 4, 14, 14);
      ctx.fillStyle = "#451a03";
      ctx.fillRect(-6, 16, 12, 20);
    } else {
      // Mossy moonlit boulder
      const rGrad = ctx.createRadialGradient(-10, -14, 6, 0, 4, 40);
      rGrad.addColorStop(0, "#94a3b8");
      rGrad.addColorStop(0.65, "#475569");
      rGrad.addColorStop(1, "#1e293b");
      ctx.fillStyle = rGrad;
      ctx.beginPath();
      ctx.moveTo(-34, 24);
      ctx.quadraticCurveTo(-36, -12, -10, -24);
      ctx.quadraticCurveTo(18, -30, 32, -4);
      ctx.quadraticCurveTo(38, 22, 26, 28);
      ctx.lineTo(-26, 28);
      ctx.closePath();
      ctx.fill();
      // Moss patches
      ctx.fillStyle = "rgba(16, 185, 129, 0.45)";
      ctx.beginPath();
      ctx.ellipse(-8, -16, 14, 6, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawAlpineSkyBg(ctx, w, h, time, scrollX = 0) {
    // Warm radiant sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#0284c7");
    sky.addColorStop(0.55, "#38bdf8");
    sky.addColorStop(1, "#bae6fd");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Radiant golden sun with gentle beams
    const sx = w - 120, sy = 75;
    const sunHalo = ctx.createRadialGradient(sx, sy, 14, sx, sy, 130);
    sunHalo.addColorStop(0, "rgba(254, 249, 195, 0.95)");
    sunHalo.addColorStop(0.35, "rgba(253, 224, 71, 0.35)");
    sunHalo.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.fillStyle = sunHalo;
    ctx.beginPath();
    ctx.arc(sx, sy, 130, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(sx, sy, 28, 0, Math.PI * 2);
    ctx.fill();

    // Soft ambient distant clouds (parallax slow)
    ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 330 - scrollX * 0.12) % (w + 260) + (w + 260)) % (w + 260) - 130;
      const cy = 58 + (i % 2) * 52;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 68, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 26, cy - 8, 34, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 26, cy - 6, 36, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Far snow-capped mountain range (parallax medium)
    const farShift = (scrollX * 0.25) % 420;
    for (let rep = -1; rep < 4; rep++) {
      const bx = rep * 420 - farShift;
      // Mountain shaded body
      ctx.fillStyle = "#475569";
      ctx.beginPath();
      ctx.moveTo(bx, h);
      ctx.lineTo(bx + 150, h - 195);
      ctx.lineTo(bx + 290, h - 115);
      ctx.lineTo(bx + 365, h - 165);
      ctx.lineTo(bx + 470, h);
      ctx.closePath();
      ctx.fill();

      // Sunlit snow caps
      ctx.fillStyle = "#f1f5f9";
      ctx.beginPath();
      ctx.moveTo(bx + 150, h - 195);
      ctx.lineTo(bx + 112, h - 142);
      ctx.lineTo(bx + 138, h - 150);
      ctx.lineTo(bx + 156, h - 138);
      ctx.lineTo(bx + 186, h - 154);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(bx + 365, h - 165);
      ctx.lineTo(bx + 338, h - 128);
      ctx.lineTo(bx + 362, h - 134);
      ctx.lineTo(bx + 388, h - 125);
      ctx.closePath();
      ctx.fill();
    }

    // Foreground rolling green alpine hills (parallax faster)
    const nearShift = (scrollX * 0.5) % 520;
    ctx.fillStyle = "#15803d";
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 60; x += 26) {
      const hy = h - 42 - Math.sin((x + nearShift) * 0.012) * 24 - Math.cos((x + nearShift) * 0.025) * 10;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Distant soaring bird silhouettes
    ctx.strokeStyle = "rgba(15, 23, 42, 0.35)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const bx = ((w - ((time * 24 + i * 270) % (w + 120))) + w + 120) % (w + 120) - 60;
      const by = 100 + i * 28 + Math.sin(time * 3 + i) * 6;
      const flap = Math.sin(time * 7 + i * 2) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 10, by - flap);
      ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 10, by - flap);
      ctx.stroke();
    }
  }

  // ==========================================================================
  // 9. CARNIVAL GOLD ROULETTE WHEEL RENDERER
  // ==========================================================================
  function drawCarnivalWheel(canvas, list, statsMap, angleInRad, sliceColors, lightTick = 0) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const outerR = cx - 4;
    const wheelR = cx - 18;
    const numSlices = list.length;
    const sliceAngle = (Math.PI * 2) / numSlices;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Outer wooden-gold casino bezel
    const rimGrad = ctx.createRadialGradient(cx, cy, wheelR, cx, cy, outerR);
    rimGrad.addColorStop(0, "#78350f");
    rimGrad.addColorStop(0.5, "#f59e0b");
    rimGrad.addColorStop(1, "#92400e");
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.fill();

    // Chasing marquee bulbs around the bezel
    const numBulbs = 24;
    for (let b = 0; b < numBulbs; b++) {
      const ba = (b / numBulbs) * Math.PI * 2;
      const bx = cx + Math.cos(ba) * (outerR - 7);
      const by = cy + Math.sin(ba) * (outerR - 7);
      const lit = (b + lightTick) % 2 === 0;
      ctx.fillStyle = lit ? "#fef08a" : "#78350f";
      ctx.beginPath();
      ctx.arc(bx, by, lit ? 3.8 : 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rotating slices
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angleInRad);

    list.forEach((name, i) => {
      const startAngle = i * sliceAngle;
      const endAngle = (i + 1) * sliceAngle;
      const st = statsMap[name];

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, wheelR, startAngle, endAngle);
      ctx.closePath();

      ctx.fillStyle = (st && st.participated) ? "#1e293b" : sliceColors[i % sliceColors.length];
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Label
      ctx.save();
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = (st && st.participated) ? "#64748b" : "#ffffff";
      ctx.font = "bold 11px Fredoka, sans-serif";
      ctx.shadowColor = "rgba(0,0,0,0.55)";
      ctx.shadowBlur = 3;
      ctx.fillText(name, wheelR - 14, 4);
      ctx.restore();

      // Metallic divider peg at outer rim
      const px = Math.cos(startAngle) * (wheelR - 3);
      const py = Math.sin(startAngle) * (wheelR - 3);
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(px, py, 2.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Center glossy gold hub
    const hubGrad = ctx.createRadialGradient(-4, -4, 2, 0, 0, 22);
    hubGrad.addColorStop(0, "#fef9c3");
    hubGrad.addColorStop(0.5, "#f59e0b");
    hubGrad.addColorStop(1, "#92400e");
    ctx.fillStyle = hubGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.restore();
  }

  // ==========================================================================
  // 10. LIVING BACKGROUND FLYING BIRDS (para el cielo animado del menú)
  // ==========================================================================
  function drawSkyFlyerBird(ctx, x, y, scale, palette, time, dir = 1) {
    const flap = Math.sin(time * 9 + x * 0.02) * 16;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * scale, scale);

    // Back wing
    ctx.fillStyle = palette.wingDark;
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.quadraticCurveTo(-14, -20 + flap * 0.7, 6, -16 + flap * 0.6);
    ctx.closePath();
    ctx.fill();

    // Tail
    ctx.fillStyle = palette.tail;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-28, -6);
    ctx.lineTo(-25, 2);
    ctx.lineTo(-28, 7);
    ctx.closePath();
    ctx.fill();

    // Body
    ctx.fillStyle = palette.body;
    ctx.beginPath();
    ctx.ellipse(0, 1, 15, 7.5, -0.05, 0, Math.PI * 2);
    ctx.fill();

    // Front wing
    ctx.fillStyle = palette.wing;
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.quadraticCurveTo(-8, -22 - flap, -22, -10 - flap * 0.85);
    ctx.quadraticCurveTo(-10, 4, -6, 5);
    ctx.closePath();
    ctx.fill();

    // Head & Beak
    ctx.fillStyle = palette.head;
    ctx.beginPath();
    ctx.arc(13, -3, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette.beak;
    ctx.beginPath();
    ctx.moveTo(18, -5);
    ctx.lineTo(27, -2);
    ctx.lineTo(18, 0);
    ctx.closePath();
    ctx.fill();

    // Eye
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(15, -4, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // ==========================================================================
  // 11. MARIO/SONIC PLATFORMER ART (Juego 4: Super Aventura del Tucán y Colibrí)
  // ==========================================================================
  function drawAnimatedToucan(ctx, x, y, vx, vy, time, facingLeft, onGround, speedBoost = false, invuln = false) {
    if (invuln && Math.floor(time * 16) % 2 === 0) return;
    const speed = Math.abs(vx);
    const runCycle = onGround && speed > 20 ? Math.sin(time * 18) : 0;
    const wingBeat = onGround ? Math.sin(time * 6) * 4 : Math.sin(time * 28) * 18;

    ctx.save();
    ctx.translate(x, y);

    if (speedBoost) {
      const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, 38);
      aura.addColorStop(0, "rgba(253, 224, 71, 0.7)");
      aura.addColorStop(0.6, "rgba(56, 189, 248, 0.35)");
      aura.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();
    }

    if (facingLeft) ctx.scale(-1, 1);
    const tilt = onGround ? Math.min(0.14, speed * 0.0004) : Math.max(-0.25, Math.min(0.25, vy * 0.00045));
    ctx.rotate(tilt);

    // Animated running orange feet
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-4, 15); ctx.lineTo(-4 + runCycle * 10, 25);
    ctx.moveTo(5, 15); ctx.lineTo(5 - runCycle * 10, 25);
    ctx.stroke();

    // Tail feathers
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.moveTo(-14, 6);
    ctx.lineTo(-30, 12);
    ctx.lineTo(-27, 2);
    ctx.lineTo(-14, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(-17, 10, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Glossy dark toucan body
    const bGrad = ctx.createRadialGradient(-2, -4, 4, 0, 4, 24);
    bGrad.addColorStop(0, "#334155");
    bGrad.addColorStop(1, "#0f172a");
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.ellipse(-2, 4, 17, 15, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Articulated flapping wing
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.quadraticCurveTo(-18, -14 - wingBeat, -26, -2 - wingBeat * 0.8);
    ctx.quadraticCurveTo(-16, 12, -4, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Head + bright yellow chest bib
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(8, -8, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.ellipse(9, 1, 9.5, 11, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Giant iconic colorful Toucan Beak!
    const beakGrad = ctx.createLinearGradient(14, -14, 42, -2);
    beakGrad.addColorStop(0, "#fde047");
    beakGrad.addColorStop(0.55, "#f97316");
    beakGrad.addColorStop(1, "#dc2626");
    ctx.fillStyle = beakGrad;
    ctx.beginPath();
    ctx.moveTo(15, -16);
    ctx.quadraticCurveTo(42, -16, 41, -3);
    ctx.quadraticCurveTo(28, -1, 15, -3);
    ctx.closePath();
    ctx.fill();
    // Black tip dot
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(38, -6, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Bright turquoise eye ring + cheerful eye
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(11, -10, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(12, -10, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(11.3, -11, 1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawPlatformerBackdrop(ctx, w, h, camX, time, theme = "jungle") {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (theme === "clouds") {
      sky.addColorStop(0, "#0284c7");
      sky.addColorStop(0.55, "#38bdf8");
      sky.addColorStop(1, "#fef08a");
    } else if (theme === "rainbow") {
      sky.addColorStop(0, "#6366f1");
      sky.addColorStop(0.5, "#38bdf8");
      sky.addColorStop(1, "#fbcfe8");
    } else {
      sky.addColorStop(0, "#0ea5e9");
      sky.addColorStop(0.6, "#67e8f9");
      sky.addColorStop(1, "#dcfce7");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Warm sun
    const sx = w - 120, sy = 70;
    const sunG = ctx.createRadialGradient(sx, sy, 12, sx, sy, 115);
    sunG.addColorStop(0, "rgba(254, 249, 195, 0.95)");
    sunG.addColorStop(0.4, "rgba(253, 224, 71, 0.35)");
    sunG.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.fillStyle = sunG;
    ctx.beginPath(); ctx.arc(sx, sy, 115, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fef08a";
    ctx.beginPath(); ctx.arc(sx, sy, 28, 0, Math.PI * 2); ctx.fill();

    // Giant rainbow arc in rainbow theme
    if (theme === "rainbow") {
      const cols = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#38bdf8", "#a855f7"];
      cols.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(w * 0.5, h + 40, 360 - i * 15, Math.PI, 0);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
    }

    // Parallax fluffy sky clouds
    ctx.fillStyle = "rgba(255,255,255,0.68)";
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 290 - camX * 0.14) % (w + 280) + (w + 280)) % (w + 280) - 140;
      const cy = 54 + (i % 3) * 44;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 56, 19, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 24, cy - 8, 28, 15, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 22, cy - 6, 30, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Parallax distant emerald hills / peaks
    const hillShift = (camX * 0.3) % 480;
    ctx.fillStyle = theme === "clouds" ? "rgba(186, 230, 253, 0.55)" : "rgba(16, 185, 129, 0.35)";
    for (let r = -1; r < 4; r++) {
      const bx = r * 480 - hillShift;
      ctx.beginPath();
      ctx.moveTo(bx, h);
      ctx.quadraticCurveTo(bx + 120, h - 180, bx + 250, h - 85);
      ctx.quadraticCurveTo(bx + 365, h - 210, bx + 480, h);
      ctx.closePath();
      ctx.fill();
    }

    // Distant lush jungle canopy ridge
    if (theme !== "clouds") {
      const canopyShift = (camX * 0.52) % 360;
      ctx.fillStyle = "rgba(5, 150, 105, 0.38)";
      for (let r = -1; r < 5; r++) {
        const bx = r * 360 - canopyShift;
        ctx.beginPath();
        ctx.arc(bx + 60, h - 20, 75, Math.PI, 0);
        ctx.arc(bx + 170, h - 14, 90, Math.PI, 0);
        ctx.arc(bx + 290, h - 22, 78, Math.PI, 0);
        ctx.fill();
      }
    }
  }

  function drawGrassPlatform(ctx, x, y, w, h, isCloud = false) {
    ctx.save();
    if (isCloud) {
      // Fluffy floating cloud island!
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(1, "#bae6fd");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 18);
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.stroke();
    } else {
      // Rich earthy Mario-style soil block + lush green grass top!
      const soil = ctx.createLinearGradient(x, y, x, y + h);
      soil.addColorStop(0, "#b45309");
      soil.addColorStop(1, "#78350f");
      ctx.fillStyle = soil;
      ctx.beginPath();
      ctx.roundRect(x, y + 6, w, h - 6, [6, 6, 14, 14]);
      ctx.fill();

      // Subtle stone pebbles in soil
      ctx.fillStyle = "rgba(254, 243, 199, 0.14)";
      for (let px = x + 16; px < x + w - 16; px += 38) {
        ctx.beginPath();
        ctx.ellipse(px, y + Math.min(h - 10, 26), 8, 5, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bright lush grass cap
      const grass = ctx.createLinearGradient(x, y, x, y + 18);
      grass.addColorStop(0, "#4ade80");
      grass.addColorStop(1, "#16a34a");
      ctx.fillStyle = grass;
      ctx.beginPath();
      ctx.roundRect(x - 2, y, w + 4, 16, 10);
      ctx.fill();
      ctx.strokeStyle = "#14532d";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBouncyMushroom(ctx, x, y, bounceAnim = 0) {
    const sq = 1 + Math.sin(bounceAnim * Math.PI) * 0.28;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sq, 2 - sq);
    // Stem
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath();
    ctx.roundRect(-11, -16, 22, 20, 6);
    ctx.fill();
    // Red spotted bouncy cap
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.ellipse(0, -18, 28, 15, 0, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#991b1b";
    ctx.lineWidth = 2;
    ctx.stroke();
    // White polka dots
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-12, -24, 4.5, 0, Math.PI * 2);
    ctx.arc(0, -28, 5, 0, Math.PI * 2);
    ctx.arc(13, -23, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMysteryBlock(ctx, x, y, hit = false, bump = 0, time = 0) {
    const yOff = -Math.sin(bump * Math.PI) * 14;
    ctx.save();
    ctx.translate(x, y + yOff);
    const grad = ctx.createLinearGradient(0, 0, 0, 44);
    if (hit) {
      grad.addColorStop(0, "#94a3b8");
      grad.addColorStop(1, "#64748b");
    } else {
      grad.addColorStop(0, "#fde047");
      grad.addColorStop(1, "#d97706");
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(0, 0, 44, 44, 10);
    ctx.fill();
    ctx.strokeStyle = hit ? "#475569" : "#fffbeb";
    ctx.lineWidth = 3;
    ctx.stroke();

    if (!hit) {
      const pulse = 1 + Math.sin(time * 5) * 0.08;
      ctx.save();
      ctx.translate(22, 23);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 28px 'Righteous', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 4;
      ctx.strokeText("?", 0, 0);
      ctx.fillText("?", 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSpeedRing(ctx, x, y, time, used = false) {
    if (used) return;
    const scaleX = 0.45 + Math.abs(Math.cos(time * 4.5)) * 0.55;
    ctx.save();
    ctx.translate(x, y);
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 34);
    glow.addColorStop(0, "rgba(253,224,71,0.5)");
    glow.addColorStop(1, "rgba(253,224,71,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();

    ctx.scale(scaleX, 1);
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawBeetleEnemy(ctx, x, y, dir, time) {
    const leg = Math.sin(time * 16) * 3;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir >= 0 ? 1 : -1, 1);
    // Cute purple-red shell
    ctx.fillStyle = "#9333ea";
    ctx.beginPath();
    ctx.arc(0, 2, 17, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Little eyes
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(9, -3, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.arc(10.5, -3, 2, 0, Math.PI * 2); ctx.fill();
    // Tiny walking feet
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-7, 2); ctx.lineTo(-7 + leg, 9);
    ctx.moveTo(6, 2); ctx.lineTo(6 - leg, 9);
    ctx.stroke();
    ctx.restore();
  }

  function drawRainbowNestGoal(ctx, x, y, time) {
    ctx.save();
    ctx.translate(x, y);
    // Tall golden flagpole
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-4, -145, 8, 145);
    // Star finial
    ctx.fillStyle = "#fde047";
    drawStarPath(ctx, 0, -155, 5, 16, 7);
    ctx.fill();
    // Waving rainbow flag
    const wave = Math.sin(time * 6) * 6;
    const fGrad = ctx.createLinearGradient(4, -138, 72, -100);
    fGrad.addColorStop(0, "#ef4444");
    fGrad.addColorStop(0.35, "#facc15");
    fGrad.addColorStop(0.7, "#10b981");
    fGrad.addColorStop(1, "#38bdf8");
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.moveTo(4, -140);
    ctx.quadraticCurveTo(38, -146 + wave, 74, -132 + wave);
    ctx.lineTo(74, -96 + wave);
    ctx.quadraticCurveTo(38, -108 + wave, 4, -100);
    ctx.closePath();
    ctx.fill();

    // Cozy golden bird nest at base!
    ctx.fillStyle = "#92400e";
    ctx.beginPath();
    ctx.ellipse(0, -6, 42, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 3;
    ctx.stroke();
    // Cute golden eggs inside nest
    ctx.fillStyle = "#fef9c3";
    ctx.beginPath(); ctx.ellipse(-12, -13, 8, 11, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, -13, 8, 11, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  return {
    createParticleSystem,
    drawAnimatedOwl,
    drawAnimatedMouse,
    drawAnimatedHummingbird,
    drawComecocosChaser,
    drawExoticFlower,
    drawAnimatedEagle,
    drawVolumetricCloud,
    drawMoonlitForestBg,
    drawForestObstacle,
    drawAlpineSkyBg,
    drawCarnivalWheel,
    drawSkyFlyerBird,
    drawAnimatedToucan,
    drawPlatformerBackdrop,
    drawGrassPlatform,
    drawBouncyMushroom,
    drawMysteryBlock,
    drawSpeedRing,
    drawBeetleEnemy,
    drawRainbowNestGoal
  };
})();
