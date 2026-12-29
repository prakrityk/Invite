/* ============================================================
   Interactive Wedding Invitation Logic
   - Populates content from window.WEDDING_DATA (data.js)
   - Two-stage theatrical opening: sage doors -> pleated curtains -> fountain
   - Interactive HTML5 canvas scratch-off sage foil heart + sparkles
   - Live Nepal-time countdown timer
   - Soft optional Web Audio harmonic chime
   ============================================================ */

(function () {
  // Always start at the top, as a first-time visitor would
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo({ top: 0, behavior: "instant" });

  const data = window.WEDDING_DATA;
  if (!data) return;

  const $ = (id) => document.getElementById(id);

  /* ---------- 1. Hydrate Content from WEDDING_DATA ---------- */
  document.title = data.pageTitle;
  $("sanskritInvocation").textContent = data.invocation.sanskrit;
  $("heroQuote").textContent = data.invocation.heroQuote;
  const [m1, m2] = data.couple.monogram;
  $("monogramMark").innerHTML = `<span>${m1}</span><span>${m2}</span>`;
  $("heroCouple").textContent = data.couple.displayLine;

  $("openingPoem").textContent = data.invitation.openingPoem;
  $("heavenlyLabel").textContent = data.invitation.heavenlyBlessingsLabel;
  $("grandparents").textContent = data.invitation.grandparents;
  $("hostsLine").textContent = data.invitation.hosts;
  $("requestLine").innerHTML = data.invitation.requestLine.replace(
    /(Mr\.\s*Kali\s+Bahadur\s+Shahi)/,
    `<span class="name-strong">$1</span>`
  );
  $("partner1Name").textContent = data.couple.partner1;
  $("partner2Name").textContent = data.couple.partner2;
  $("groomParentsLine").textContent = data.invitation.groomParentsLine;
  $("presenceNote").textContent = data.invitation.presenceNote;
  $("welcomeLead").textContent = data.invitation.welcomeLead;
  $("welcomeCouple").textContent = data.couple.displayLine;
  $("welcomeClosing").textContent = data.invitation.welcomeClosing;

  $("revealWeekday").textContent = data.saveTheDate.weekday;
  $("revealDate").textContent = data.saveTheDate.dateNumeric;
  $("revealMonth").textContent = data.saveTheDate.monthLabel;

  // Render ceremony cards
  const eventsContainer = $("eventsList");
  const pinIcon = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>`;

  eventsContainer.innerHTML = data.events
    .map(
      (ev) => `
      <article class="event-card reveal">
        <h3 class="event-title">${ev.title}</h3>
        <p class="event-tagline">${ev.tagline}</p>
        <p class="event-date">${ev.dateLine}</p>
        <div class="event-times">${ev.times.map((t) => `<div>${t}</div>`).join("")}</div>
        <p class="event-venue-label">Venue:</p>
        <p class="event-venue">${ev.venueLines.join("<br />")}</p>
        ${
          ev.dressCode
            ? `<p class="event-dress"><strong>Dress Code:</strong> ${ev.dressCode}</p>`
            : ""
        }
        <a class="map-pill" href="${ev.mapUrl}" target="_blank" rel="noopener noreferrer">
          ${pinIcon}
          <span>View on Map</span>
        </a>
      </article>`
    )
    .join("");

  $("complimentsHeading").textContent = data.closing.complimentsHeading;
  $("complimentsLines").innerHTML = data.closing.complimentsLines.join("<br />");
  $("regardsHeading").textContent = data.closing.regardsHeading;
  $("regardsLines").innerHTML = data.closing.regardsLines.join("<br />");
  $("finalNote").textContent = data.closing.finalNote;
  $("weddingHashtag").textContent = data.couple.hashtag;

  /* ---------- 2. Theatrical Gatefold -> Curtain -> Fountain Reveal ---------- */
  const openingStage = $("openingStage");
  const openTrigger = $("openTrigger");
  const replayBtn = $("replayBtn");
  let stageBusy = false;

  /* ---------- Fabric curtains, shared by the opening and the card ---------- */
  const hero = $("hero");
  const heroSvg = document.querySelector(".hero-curtains-svg");

  // Hide the old flat side curtains; the swags and urns stay
  const art = [...heroSvg.children].filter((el) => el.tagName !== "defs");
  art.slice(0, 20).forEach((el) => (el.style.display = "none"));

  const heroCanvas = document.createElement("canvas");
  heroCanvas.setAttribute("class", "hero-curtains-svg");
  hero.insertBefore(heroCanvas, heroSvg);

  const openingCanvas = document.createElement("canvas");
  openingCanvas.className = "curtain-canvas";
  document.querySelector(".curtain-layer").appendChild(openingCanvas);

  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const mix = (a, b, t) => a + (b - a) * t;

  // Width of one curtain (share of the stage) at height v (0 top, 1 floor)
  function curtainWidth(v, t) {
    const tie = 0.45;
    const tied =
      v < tie
        ? mix(0.3, 0.07, Math.pow(v / tie, 1.7))
        : mix(0.07, 0.2, Math.sin(((v - tie) / (1 - tie)) * Math.PI * 0.5));
    const local = ease(t * 1.4 - Math.abs(v - tie) * 0.55);
    const swing = Math.sin(t * Math.PI * 2 - v * 3) * 0.035 * v * (1 - t);
    const slim = hero.offsetWidth < 480 ? 0.48 : 1; // keeps text clear on phones
    return mix(0.505, tied * slim, local) + swing;
  }

  // Both canvases take the hero's size, so the last frame lines up exactly
  function drawCurtains(canvas, t) {
    const w = hero.offsetWidth;
    const h = hero.offsetHeight;
    canvas.width = w;
    canvas.height = h;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    const c = canvas.getContext("2d");
    const PLEATS = 9;
    const ROWS = 40;

    [false, true].forEach((mirror) => {
      c.save();
      if (mirror) {
        c.translate(w, 0);
        c.scale(-1, 1);
      }
      const edge = (u, v) => [
        u * w * curtainWidth(v, t) + Math.sin(u * 9 + v * 4) * 3 * u,
        v * h,
      ];
      const trace = (u, from, step) => {
        for (let r = 0; r <= ROWS; r++) {
          const [x, y] = edge(u, (from + r * step) / ROWS);
          c.lineTo(x, y);
        }
      };
      for (let i = 0; i < PLEATS; i++) {
        const a = i / PLEATS;
        const b = (i + 1) / PLEATS;
        const g = c.createLinearGradient(edge(a, 0.3)[0], 0, edge(b, 0.3)[0] + 1, 0);
        g.addColorStop(0, "#dca594");
        g.addColorStop(0.45, "#fbe4dc");
        g.addColorStop(1, "#e4b2a1");
        c.fillStyle = g;
        c.beginPath();
        trace(a, 0, 1);
        trace(b, ROWS, -1);
        c.closePath();
        c.fill();
      }
      c.strokeStyle = "#c98a63";
      c.lineWidth = 7;
      c.lineCap = "round";
      c.setLineDash([1, 12]);
      c.beginPath();
      trace(1, 0, 1);
      c.stroke();
      c.restore();
    });
  }

  function swoopCurtains() {
    const start = performance.now();
    (function frame(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 2300));
      drawCurtains(openingCanvas, t);
      if (t < 1) requestAnimationFrame(frame);
    })(start);
  }

  function resetCurtains() {
    drawCurtains(heroCanvas, 1);
    if (!stageBusy) drawCurtains(openingCanvas, 0);
  }
  window.addEventListener("resize", resetCurtains);
  window.addEventListener("load", resetCurtains);
  document.fonts.ready.then(resetCurtains);

  function openInvitation() {
    if (stageBusy) return;
    stageBusy = true;

    // Gentle chime on first tap if user hasn't explicitly muted
    playGentleChime();
    startMusic();
    showerPetals();

    // Stage 1: Sage embossed double doors slide apart revealing blush curtains
    openingStage.classList.add("stage-doors");

    // Stage 2: Blush-peach pleated curtains part revealing the palace fountain
    setTimeout(() => {
      openingStage.classList.add("stage-curtains");
      swoopCurtains();
    }, 900);

    // Stage 3: Soft crossfade from courtyard fountain into the wedding hero
    setTimeout(() => {
      openingStage.classList.add("stage-reveal");
      document.body.classList.remove("locked");
    }, 3300);

    // Cleanup overlay interaction
    setTimeout(() => {
      openingStage.classList.add("done");
      stageBusy = false;
    }, 4300);
  }

  /* A single, gentle shower of rose petals and small blossoms */
  function showerPetals() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = document.createElement("canvas");
    c.className = "confetti-canvas petal-shower";
    c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = w * dpr;
    c.height = h * dpr;
    const g = c.getContext("2d");
    g.scale(dpr, dpr);

    const pinks = ["#f7c8d0", "#eea3b4", "#f4b6c2", "#dc8298", "#fbdde1"];
    const rand = (a, b) => a + Math.random() * (b - a);
    const petals = Array.from({ length: 55 }, (_, i) => ({
      x: rand(0, w),
      y: rand(-h * 0.45, -20),
      speed: h * rand(0.22, 0.34), // px per second
      sway: rand(12, 34),
      phase: rand(0, 6.3),
      spin: rand(-0.9, 0.9),
      size: rand(8, 14),
      color: pinks[i % pinks.length],
      flower: i % 7 === 0,
    }));

    function petal(s) {
      g.beginPath();
      // narrow base, broad rounded tip: no notch, so it never reads as a heart
      g.moveTo(0, s);
      g.bezierCurveTo(-s * 0.45, s * 0.8, -s * 0.95, s * 0.1, -s * 0.78, -s * 0.4);
      g.bezierCurveTo(-s * 0.5, -s * 0.98, s * 0.5, -s * 0.98, s * 0.78, -s * 0.4);
      g.bezierCurveTo(s * 0.95, s * 0.1, s * 0.45, s * 0.8, 0, s);
      g.fill();
    }

    const start = performance.now();
    requestAnimationFrame(function frame(now) {
      const t = Math.max(0, (now - start) / 1000);
      g.clearRect(0, 0, w, h);
      g.globalAlpha = 0.9 * Math.max(0, Math.min(1, (6 - t) / 1.5));
      petals.forEach((p) => {
        g.save();
        g.translate(p.x + Math.sin(t * 1.6 + p.phase) * p.sway, p.y + p.speed * t);
        g.rotate(p.phase + p.spin * t);
        g.fillStyle = p.color;
        if (p.flower) {
          for (let k = 0; k < 5; k++) {
            g.rotate((Math.PI * 2) / 5);
            g.save();
            g.translate(0, -p.size * 0.55);
            petal(p.size * 0.6);
            g.restore();
          }
          g.fillStyle = "#e8d3a8";
          g.beginPath();
          g.arc(0, 0, p.size * 0.22, 0, Math.PI * 2);
          g.fill();
        } else {
          g.scale(0.45 + 0.55 * Math.abs(Math.cos(t * 2 + p.phase)), 1); // soft flutter
          petal(p.size);
        }
        g.restore();
      });
      if (t < 6) requestAnimationFrame(frame);
      else c.remove();
    });
  }

  function replayOpening() {
    // A full reload resets the cover, scroll position, scratch heart and music
    window.location.reload();
  }

  resetCurtains();
  openTrigger.addEventListener("click", openInvitation);
  openingStage.querySelector(".gatefold-layer").addEventListener("click", openInvitation);
  replayBtn.addEventListener("click", replayOpening);

  /* ---------- 3. Soft Web Audio Harmonic Chime (No External MP3) ---------- */
  const audioBtn = $("audioBtn");
  let audioCtx = null;
  let isPlayingLoop = false;
  let loopTimer = null;

  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function playNote(freq, startOffset, duration, gainPeak) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime + startOffset;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  function playGentleChime() {
    try {
      ensureAudioCtx();
      // Soft pentatonic wedding chime (Sa-Ga-Pa-Sa')
      [293.66, 369.99, 440.0, 587.33].forEach((f, idx) => {
        playNote(f, idx * 0.14, 2.2, 0.035);
      });
    } catch (_) {}
  }

  function playAmbientBar() {
    if (!isPlayingLoop) return;
    const chords = [
      [293.66, 440.0, 587.33],
      [329.63, 493.88, 659.25],
      [369.99, 440.0, 739.99],
      [293.66, 369.99, 587.33],
    ];
    const bar = chords[Math.floor(Date.now() / 3600) % chords.length];
    bar.forEach((f, i) => playNote(f, i * 0.35, 3.2, 0.018));
  }

  /* Opening music: put your track at assets/opening_music.mp3 */
  const music = new Audio("assets/opening_music.mp3");
  music.loop = true;
  music.preload = "auto";
  let musicMissing = false;
  music.addEventListener("error", () => (musicMissing = true));

  function showPlaying(on) {
    audioBtn.classList.toggle("playing", on);
    audioBtn.setAttribute("aria-pressed", String(on));
  }
  music.addEventListener("play", () => showPlaying(true));
  music.addEventListener("pause", () => showPlaying(false));

  // Must run inside the tap itself, or phones block the sound
  function startMusic() {
    if (musicMissing) return;
    music.volume = 0;
    music.play().then(() => {
      let v = 0;
      const fade = setInterval(() => {
        v = Math.min(0.6, v + 0.03);
        music.volume = v;
        if (v >= 0.6) clearInterval(fade);
      }, 120);
    }).catch(() => {});
  }

  audioBtn.addEventListener("click", () => {
    // With a music file, the button pauses and resumes it; otherwise it loops the chime
    if (!musicMissing) {
      if (music.paused) {
        music.volume = 0.6;
        music.play().catch(() => {});
      } else music.pause();
      return;
    }
    ensureAudioCtx();
    isPlayingLoop = !isPlayingLoop;
    audioBtn.classList.toggle("playing", isPlayingLoop);
    audioBtn.setAttribute("aria-pressed", String(isPlayingLoop));
    if (isPlayingLoop) {
      playAmbientBar();
      loopTimer = setInterval(playAmbientBar, 3600);
    } else {
      clearInterval(loopTimer);
    }
  });

  /* ---------- 4. Interactive Scratch-Off Sage Foil Heart ---------- */
  const heartStage = $("heartStage");
  const canvas = $("scratchCanvas");
  const ctx = canvas.getContext("2d");
  const scratchHint = $("scratchHint");
  const tapRevealBtn = $("tapRevealBtn");
  const confettiCanvas = $("confettiCanvas");

  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const W = 280;
  const H = 256;
  let isDrawing = false;
  let isRevealed = false;
  let lastPoint = null;
  let moveCounter = 0;

  function traceHeartPath(c, scaleX, scaleY) {
    c.beginPath();
    c.moveTo(140 * scaleX, 232 * scaleY);
    c.bezierCurveTo(140 * scaleX, 232 * scaleY, 18 * scaleX, 162 * scaleY, 18 * scaleX, 82 * scaleY);
    c.bezierCurveTo(18 * scaleX, 34 * scaleY, 62 * scaleX, 14 * scaleY, 98 * scaleX, 28 * scaleY);
    c.bezierCurveTo(118 * scaleX, 36 * scaleY, 132 * scaleX, 52 * scaleY, 140 * scaleX, 66 * scaleY);
    c.bezierCurveTo(148 * scaleX, 52 * scaleY, 162 * scaleX, 36 * scaleY, 182 * scaleX, 28 * scaleY);
    c.bezierCurveTo(218 * scaleX, 14 * scaleY, 262 * scaleX, 34 * scaleY, 262 * scaleX, 82 * scaleY);
    c.bezierCurveTo(262 * scaleX, 162 * scaleY, 140 * scaleX, 232 * scaleY, 140 * scaleX, 232 * scaleY);
    c.closePath();
  }

  function initScratchHeart() {
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    ctx.save();
    traceHeartPath(ctx, 1, 1);
    ctx.clip();

    // Metallic sage-green foil gradient
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#9ab892");
    grad.addColorStop(0.28, "#c2d5b7");
    grad.addColorStop(0.55, "#8fae87");
    grad.addColorStop(0.8, "#b7ccb0");
    grad.addColorStop(1, "#7b9b75");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle foil sheen diagonal stripe
    const sheen = ctx.createLinearGradient(40, 20, 240, 220);
    sheen.addColorStop(0, "rgba(255,255,255,0)");
    sheen.addColorStop(0.45, "rgba(255,255,255,0.22)");
    sheen.addColorStop(0.55, "rgba(255,255,255,0.06)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, W, H);

    // Fine foil sparkle specks
    for (let i = 0; i < 220; i++) {
      const rx = Math.random() * W;
      const ry = Math.random() * H;
      const alpha = Math.random() * 0.14;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(60,82,58,${alpha * 0.7})`;
      ctx.fillRect(rx, ry, 1.5, 1.5);
    }

    // Center foil typography
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255, 252, 246, 0.94)";
    ctx.font = '500 22px "Cinzel", Georgia, serif';
    ctx.fillText("SCRATCH", W / 2, 118);

    ctx.fillStyle = "rgba(255, 252, 246, 0.88)";
    ctx.font = 'italic 16px "Cormorant Garamond", Georgia, serif';
    ctx.fillText("to reveal the date", W / 2, 144);
    ctx.restore();

    // Subtle inner rim highlight
    ctx.save();
    traceHeartPath(ctx, 1, 1);
    ctx.strokeStyle = "rgba(255,255,255,0.38)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function getPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  }

  function scratchLine(from, to) {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();
  }

  function checkRevealProgress() {
    if (isRevealed) return;
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    // Sample grid inside heart center bounding box
    let cleared = 0;
    let total = 0;
    const step = 12 * DPR;
    const xStart = Math.floor(45 * DPR);
    const xEnd = Math.floor(235 * DPR);
    const yStart = Math.floor(45 * DPR);
    const yEnd = Math.floor(210 * DPR);
    for (let y = yStart; y < yEnd; y += step) {
      for (let x = xStart; x < xEnd; x += step) {
        const idx = (y * canvas.width + x) * 4 + 3;
        total++;
        if (pixels[idx] < 90) cleared++;
      }
    }
    if (total > 0 && cleared / total > 0.42) {
      completeReveal();
    }
  }

  function completeReveal() {
    if (isRevealed) return;
    isRevealed = true;
    canvas.classList.add("cleared");
    heartStage.classList.add("revealed");
    scratchHint.textContent = "We can't wait to celebrate with you!";
    fireSparkleBurst();
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (isRevealed) return;
    isDrawing = true;
    canvas.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    scratchLine(pt, { x: pt.x + 0.1, y: pt.y + 0.1 });
    lastPoint = pt;
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!isDrawing || isRevealed) return;
    const pt = getPoint(e);
    scratchLine(lastPoint || pt, pt);
    lastPoint = pt;
    moveCounter++;
    if (moveCounter % 6 === 0) checkRevealProgress();
  });

  ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => {
    canvas.addEventListener(ev, () => {
      if (!isDrawing) return;
      isDrawing = false;
      lastPoint = null;
      checkRevealProgress();
    });
  });

  tapRevealBtn.addEventListener("click", completeReveal);

  /* Sparkle / gold-blush confetti burst on reveal */
  function fireSparkleBurst() {
    const c = confettiCanvas;
    const cctx = c.getContext("2d");
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    const rect = heartStage.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const colors = ["#d8a55f", "#f0b9b4", "#a9c4a0", "#e9d4b4", "#ffffff"];
    const particles = Array.from({ length: 65 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.4 + Math.random() * 5.6;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        size: 3 + Math.random() * 4.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.25,
      };
    });

    function tick() {
      cctx.clearRect(0, 0, c.width, c.height);
      let alive = false;
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.life -= 0.017;
        p.rot += p.vrot;
        if (p.life > 0) {
          alive = true;
          cctx.save();
          cctx.globalAlpha = Math.max(0, p.life);
          cctx.translate(p.x, p.y);
          cctx.rotate(p.rot);
          cctx.fillStyle = p.color;
          cctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          cctx.restore();
        }
      });
      if (alive) requestAnimationFrame(tick);
      else cctx.clearRect(0, 0, c.width, c.height);
    }
    requestAnimationFrame(tick);
  }

  initScratchHeart();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (!isRevealed) initScratchHeart();
    });
  }

  /* ---------- 5. Live Countdown Timer ---------- */
  const targetTime = new Date(data.saveTheDate.countdownTargetISO).getTime();
  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

  function updateCountdown() {
    const diff = targetTime - Date.now();
    if (diff <= 0) {
      $("cdDays").textContent = "00";
      $("cdHours").textContent = "00";
      $("cdMinutes").textContent = "00";
      $("cdSeconds").textContent = "00";
      return;
    }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    $("cdDays").textContent = pad(days);
    $("cdHours").textContent = pad(hours);
    $("cdMinutes").textContent = pad(minutes);
    $("cdSeconds").textContent = pad(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------- 6. Scroll Reveal ---------- */
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
})();

/* ---------- Festive sparkles on the cover and the invite ---------- */
(function () {
  const rand = (a, b) => a + Math.random() * (b - a);

  function sprinkle(parent, layerClass, count, className, symbol, size, place) {
    const layer = document.createElement("div");
    layer.className = layerClass;
    layer.setAttribute("aria-hidden", "true");
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = className;
      el.textContent = symbol;
      const [x, y] = place ? place(i) : [rand(2, 96), rand(2, 96)];
      el.style.cssText = `left:${x}%;top:${y}%;font-size:${rand(...size)}px;animation-delay:-${rand(0, 9)}s;animation-duration:${className === "petal" ? rand(7, 12) : rand(1.6, 3.6)}s`;
      layer.appendChild(el);
    }
    parent.appendChild(layer);
  }

  const cover = document.querySelector(".stage-frame");
  if (!cover) return;
  sprinkle(cover, "festive cover-glitter", 45, "spark", "", [6, 11]);
  sprinkle(cover, "festive cover-glitter", 50, "spark dot", "", [3, 7]);
  sprinkle(cover, "festive cover-glitter", 16, "petal", "", [9, 17]);
  // Clustered in the four corners, with only a few drifting toward the middle
  const corners = (i) => {
    if (i >= 44) return [rand(8, 90), rand(8, 90)];
    const x = 1 + Math.random() ** 1.8 * 30;
    const y = 1 + Math.random() ** 1.8 * 24;
    return [i % 2 ? 98 - x : x, i % 4 > 1 ? 98 - y : y];
  };
  sprinkle(document.body, "festive invite-glitter", 48, "spark dot", "", [3, 8], corners);
})();
/* ---------- Personal greeting from the link: index.html?to=Name ---------- */
(function () {
  const guest = (new URLSearchParams(location.search).get("to") || "").trim().slice(0, 60);
  const quote = document.getElementById("heroQuote");
  if (!guest || !quote) return; // no name in the link: invitation looks as usual
  const line = document.createElement("p");
  line.className = "guest-name";
  line.textContent = "Dear " + guest + ",";
  quote.before(line);
})();