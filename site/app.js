(() => {
  const C = window.SUPERINFRA;
  const $ = (s) => document.querySelector(s);
  const LAST = 9;
  const DEPLOY = 6; // steps 1-5 are the product tour

  // ---------- fit the 1600x900 stage to any screen ----------
  const stage = $("#stage");
  const fit = () => {
    const s = Math.min(innerWidth / 1600, innerHeight / 900);
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  };
  addEventListener("resize", fit);
  window.visualViewport?.addEventListener("resize", fit);
  fit();

  // ---------- language ----------
  const pickLang = () => {
    const q = new URLSearchParams(location.search).get("lang");
    let saved = null; try { saved = localStorage.getItem("superinfra-lang"); } catch {}
    const guess = (navigator.language || "en").toLowerCase().startsWith("fr") ? "fr" : "en";
    return [q, saved, guess].find((l) => l && C.text[l]) || "en";
  };
  let lang = pickLang();
  const T = () => C.text[lang];
  const U = (key, vars = {}) => T().ui[key].replace(/\{(\w+)\}/g, (_, k) => vars[k]);
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = U(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = U(el.dataset.i18nHtml); });
    document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    $("#finale-eta").textContent = T().eta;
    $("#welcome-title").textContent = T().welcome.title;
    $("#welcome-body").textContent = T().welcome.body;
    $("#releases").innerHTML = T().releases.map(([v, change, by, when, back]) =>
      `<tr><td class="mono">${v}</td><td>${change}</td><td>${by}</td><td>${when}</td><td><span class="pill ${back ? "muted" : "ok"}">${U(back ? "rolledBack" : "live")}</span></td></tr>`).join("");
  }
  function setLang(l) {
    if (!C.text[l] || l === lang) return;
    lang = l;
    try { localStorage.setItem("superinfra-lang", l); } catch {}
    reset(); // also re-renders the language-dependent parts
  }

  // ---------- static text ----------
  $("#org-name").textContent = C.org;
  $("#cluster-name").textContent = C.cluster;
  $("#region").textContent = C.region;
  $("#rv-ref").textContent = `registry.superinfra.dev/${C.org}/${C.image}`;
  $("#bpm").textContent = C.bpm;
  $("#heart").style.animationDuration = 60 / C.bpm + "s";
  $("#finale-cluster").textContent = C.cluster;
  const photo = $("#photo");
  for (const img of [photo, $("#finale-photo")]) {
    img.onerror = () => { img.onerror = null; img.src = C.photoFallback; };
    img.src = C.photo;
  }

  // ---------- sparklines ----------
  const series = new Map(); // canvas -> {data, color, kind}
  const walk = (base, n = 40) => Array.from({ length: n }, () => base + (Math.random() - 0.5) * 12);
  function draw(cv) {
    const { data, color, data2 } = series.get(cv);
    const ctx = cv.getContext("2d"), w = cv.width, h = cv.height;
    ctx.clearRect(0, 0, w, h);
    const line = (d, col, lw) => {
      ctx.beginPath();
      d.forEach((v, i) => {
        const x = (i / (d.length - 1)) * w, y = h - (v / 100) * h;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      });
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.stroke();
    };
    if (data2) line(data2, "#8FA3E8", 2);
    line(data, color, 2);
  }
  function addSpark(cv, base, color, kind = "walk") {
    const data = kind === "ecg" ? Array.from({ length: 60 }, (_, i) => [85, 10, 45, 30, 30, 30][i % 6]) : walk(base);
    series.set(cv, { data, color, kind, base, t: 0 });
    draw(cv);
  }
  function tickSparks() {
    for (const [cv, s] of series) {
      if (!cv.isConnected) { series.delete(cv); continue; }
      if (s.kind === "ecg") {
        // heartbeat: spike every ~6 samples (fast, like 150 bpm)
        for (let k = 0; k < 2; k++) {
          s.t++;
          const p = s.t % 6;
          s.data.push(p === 0 ? 85 : p === 1 ? 10 : p === 2 ? 45 : 30);
          s.data.shift();
        }
      } else {
        const last = s.data[s.data.length - 1];
        s.data.push(Math.max(5, Math.min(95, last + (s.base - last) * 0.2 + (Math.random() - 0.5) * 10)));
        s.data.shift();
        if (s.data2) {
          const l2 = s.data2[s.data2.length - 1];
          s.data2.push(Math.max(5, Math.min(95, l2 + (s.base2 - l2) * 0.2 + (Math.random() - 0.5) * 6)));
          s.data2.shift();
        }
      }
      draw(cv);
    }
  }
  setInterval(tickSparks, 700);

  // cluster load chart
  const load = $("#load");
  addSpark(load, 38, "#2A4FD6");
  Object.assign(series.get(load), { data2: walk(55), base2: 55 });

  // ---------- nodes ----------
  const nodesEl = $("#nodes");
  function nodeCard(name, cpu, mem) {
    const el = document.createElement("div");
    el.className = "node";
    el.innerHTML = `
      <div class="node-top"><span class="node-name">${name}</span><span class="node-state"><span class="dot ok"></span>${U("running")}</span></div>
      <div class="node-stats"><span>${U("cpu")}<b>${cpu}%</b></span><span>${U("memory")}<b>${mem}%</b></span><span>${U("restarts")}<b>0</b></span></div>
      <canvas width="420" height="40"></canvas>`;
    return el;
  }
  function babyCard(animate) {
    const el = document.createElement("div");
    el.className = "node baby" + (animate ? " enter" : "");
    el.innerHTML = `
      <div class="node-top"><span class="node-name">${C.newNode}</span><span class="node-state"><span class="dot pending"></span>${U("pending")}</span></div>
      <canvas width="420" height="40"></canvas>
      <div class="eta"><small>${U("estimatedReady")}</small>${T().eta}</div>`;
    return el;
  }
  function renderNodes(withBaby, animate) {
    nodesEl.innerHTML = "";
    const stats = [[34, 61], [41, 58]];
    C.nodes.forEach((n, i) => {
      const card = nodeCard(n, ...stats[i % 2]);
      nodesEl.append(card);
      addSpark(card.querySelector("canvas"), stats[i % 2][0], "#2A4FD6");
    });
    if (withBaby) {
      const b = babyCard(animate);
      nodesEl.append(b);
      addSpark(b.querySelector("canvas"), 0, "#E0547E", "ecg");
    } else {
      const slot = document.createElement("div");
      slot.className = "node slot";
      slot.textContent = U("slot");
      nodesEl.append(slot);
    }
  }

  // ---------- step engine ----------
  let step = 0, gen = 0, fast = false, busy = false;
  const term = $("#terminal"), body = $("#term-body"), status = $("#term-status");
  const deployBtn = $("#deploy");

  class Cancelled extends Error {}
  const wait = (ms) => {
    const g = gen;
    if (fast) return Promise.resolve();
    return new Promise((res, rej) => setTimeout(() => (g === gen ? res() : rej(new Cancelled())), ms));
  };
  const checkGen = (g) => { if (g !== gen) throw new Cancelled(); };

  function addLine(kind, text) {
    const d = document.createElement("div");
    d.className = `line ${kind}`;
    d.textContent = text;
    body.append(d);
    while (body.children.length > 40) body.firstChild.remove();
    return d;
  }
  async function typeLine(kind, text) {
    const d = addLine(kind, "");
    const cur = document.createElement("span");
    cur.className = "cursor"; cur.textContent = " ";
    for (let i = 1; i <= text.length; i++) {
      d.textContent = text.slice(0, i); d.append(cur);
      await wait(28);
    }
    cur.remove();
  }

  // ---------- product tour (coach marks) ----------
  const tour = $("#tour"), spot = $("#spot"), tip = $("#tip"), welcome = $("#welcome");
  function rectInStage(el) {
    let x = 0, y = 0, n = el;
    while (n && n !== stage) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  }
  function showTip(i) {
    const t = T().tour[i - 1];
    const r = rectInStage($(C.tourTargets[i - 1])), pad = 10;
    Object.assign(spot.style, { left: r.x - pad + "px", top: r.y - pad + "px", width: r.w + pad * 2 + "px", height: r.h + pad * 2 + "px" });
    $("#tip-count").textContent = U("stepOf", { i, n: T().tour.length });
    $("#tip-title").textContent = t.title;
    $("#tip-body").textContent = t.body;
    $("#tip-next").style.display = i === T().tour.length ? "none" : "";
    tour.classList.add("open");
    welcome.classList.remove("open");
    // place below the target if there is room, otherwise above; keep inside the stage
    const W = 420, below = r.y + r.h + pad + 18;
    const top = below + 230 < 900 ? below : r.y - pad - 18 - tip.offsetHeight;
    const left = Math.max(250, Math.min(1600 - W - 24, r.x + r.w / 2 - W / 2));
    Object.assign(tip.style, { left: left + "px", top: top + "px" });
    tip.classList.remove("pop"); void tip.offsetWidth; tip.classList.add("pop");
  }
  function hideTour() { tour.classList.remove("open"); welcome.classList.remove("open"); }

  const steps = {
    1() { showTip(1); }, 2() { showTip(2); }, 3() { showTip(3); }, 4() { showTip(4); }, 5() { showTip(5); },
    // 6: deploy + logs
    async 6() {
      hideTour();
      deployBtn.disabled = true; deployBtn.textContent = U("deploying");
      term.classList.add("open");
      status.textContent = U("termRunning"); status.classList.remove("done");
      await wait(600);
      for (const [kind, text] of T().logs) {
        if (kind === "cmd") await typeLine(kind, text);
        else addLine(kind, text);
        await wait(kind === "warn" ? 1500 : 1000);
      }
    },
    // 7: pull image + inspector
    async 7() {
      addLine("cmd", U("pulling", { image: C.image }));
      for (const [hash, label, size] of T().layers) {
        const row = document.createElement("div");
        row.className = "layer";
        row.innerHTML = `<span>${hash}</span><span>${label}</span><span class="bar"><i></i></span><span>${size} MB</span>`;
        body.append(row);
        const bar = row.querySelector("i");
        for (let p = 0; p <= 100; p += 10) { bar.style.width = p + "%"; await wait(70); }
        row.classList.add("done");
        await wait(150);
      }
      addLine("ok", U("pulled", { image: C.image }));
      await wait(900);
      // full-screen reveal: photo, live heartbeat, then the notes one by one
      const notes = $("#rv-notes");
      notes.innerHTML = T().notes.map(([kind, text]) => `<li class="${kind}">${text}</li>`).join("");
      $("#reveal").classList.add("open");
      ecg.start();
      const frame = $(".photo-frame");
      if (fast) { frame.classList.add("shown"); notes.querySelectorAll("li").forEach((li) => li.classList.add("in")); return; }
      await wait(800); frame.classList.add("wiping"); await wait(3400);
      for (const li of notes.querySelectorAll("li")) { li.classList.add("in"); await wait(1400); }
    },
    // 8: scale replicas 2 -> 3
    async 8() {
      $("#reveal").classList.remove("open"); ecg.stop();
      term.classList.add("compact");
      addLine("info", U("scaling", { cluster: C.cluster }));
      await wait(800);
      const count = $("#count");
      count.textContent = "3";
      if (!fast) { count.classList.remove("bump"); void count.offsetWidth; count.classList.add("bump"); }
      renderNodes(true, !fast);
      addLine("ok", U("scheduled", { node: C.newNode, eta: T().eta }));
      status.textContent = U("termDone"); status.classList.add("done");
      deployBtn.textContent = U("deployed");
    },
    // 9: finale
    async 9() {
      term.classList.remove("open");
      $("#finale").classList.add("open");
      startConfetti(fast);
      if (!fast) song.play();
    },
  };

  function resetUI() {
    applyLang();
    stopConfetti();
    song.stop();
    tour.classList.remove("open"); welcome.classList.add("open");
    body.innerHTML = "";
    term.classList.remove("open", "compact");
    $("#reveal").classList.remove("open"); ecg.stop();
    $(".photo-frame").classList.remove("wiping", "shown");
    $("#rv-notes").innerHTML = "";
    $("#finale").classList.remove("open");
    $("#count").textContent = "2";
    $("#count").classList.remove("bump");
    deployBtn.disabled = false; deployBtn.textContent = U("deploy");
    renderNodes(false);
  }

  async function goto(target) {
    target = Math.max(0, Math.min(LAST, target));
    // already on the finale: more taps = more confetti, the song keeps playing
    if (target === LAST && step === LAST) { startConfetti(false); return; }
    gen++; const g = gen;
    if (target < step || busy) {
      // rebuild instantly up to the step before target
      resetUI();
      fast = true;
      for (let i = 1; i < target; i++) await steps[i]();
      fast = false;
      checkGen(g);
      if (target < step) { step = target; await settle(target, g, true); return; }
      if (target < DEPLOY) { step = target; await settle(target, g, true); return; } // tour steps: no replay needed
    }
    step = target;
    await settle(target, g, false);
  }
  async function settle(target, g, instant) {
    $("#stepdot").textContent = target;
    document.body.classList.toggle("at-start", target === 0);
    if (target === 0) return;
    busy = true;
    fast = instant;
    try { await steps[target](); } catch (e) { if (!(e instanceof Cancelled)) throw e; }
    finally { if (g === gen) { busy = false; fast = false; } }
  }

  deployBtn.addEventListener("click", () => { if (step < DEPLOY) goto(DEPLOY); });
  $("#tip-next").addEventListener("click", () => goto(step + 1));
  $("#welcome-start").addEventListener("click", () => goto(1));
  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
  addEventListener("keydown", (e) => {
    if (e.key === " " || e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); goto(step + 1); }
    else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); goto(step - 1); }
    else if (e.key === "r" || e.key === "R") reset();
    else if (e.key === "h" || e.key === "H") $("#stepdot").classList.toggle("hidden");
    else if (e.key === "f" || e.key === "F") document.fullscreenElement ? document.exitFullscreen() : goFullscreen();
  });

  function reset() {
    gen++; step = 0; busy = false; fast = false; resetUI();
    $("#stepdot").textContent = 0; document.body.classList.add("at-start");
  }
  async function goFullscreen() {
    const el = document.documentElement;
    try {
      await (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: "hide" });
      await screen.orientation?.lock?.("landscape");
    } catch { /* not supported (e.g. iPhone): carry on in the browser */ }
    fit();
  }

  // ---------- touch: tap = next, swipe right = back, long-press logo = reset ----------
  let t0 = null, pressTimer = 0;
  addEventListener("contextmenu", (e) => e.preventDefault());
  addEventListener("touchstart", (e) => {
    if (e.touches.length > 1) { t0 = null; return; }
    const t = e.touches[0];
    t0 = { x: t.clientX, y: t.clientY, onBrand: !!e.target.closest("#brand"), onDeploy: e.target === deployBtn, lang: e.target.closest(".lang button")?.dataset.lang };
    if (t0.onBrand) pressTimer = setTimeout(() => { t0 = null; reset(); navigator.vibrate?.(60); }, 900);
  }, { passive: true });
  addEventListener("touchmove", (e) => { e.preventDefault(); }, { passive: false });
  addEventListener("touchend", (e) => {
    clearTimeout(pressTimer);
    if (!t0) return;
    const t = e.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y;
    const start = t0; t0 = null;
    e.preventDefault(); // no synthetic click / double-tap zoom
    if (start.lang) { setLang(start.lang); return; }
    const fsSupported = document.fullscreenEnabled || document.webkitFullscreenEnabled;
    if (fsSupported && !(document.fullscreenElement || document.webkitFullscreenElement)) goFullscreen(); // and keep going: never swallow a tap
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) { goto(dx > 0 ? step - 1 : step + 1); return; }
    if (Math.abs(dx) < 15 && Math.abs(dy) < 15) goto(start.onDeploy && step < DEPLOY ? DEPLOY : step + 1);
  }, { passive: false });

  // ---------- song: official YouTube embed, loops a ~10s clip of the chorus ----------
  const song = (() => {
    let player = null, ready = false, loopTimer = 0, wantPlay = false;
    const S = C.song;
    if (S && S.videoId && navigator.onLine !== false) {
      window.onYouTubeIframeAPIReady = () => {
        player = new YT.Player("yt", {
          width: 256, height: 144, videoId: S.videoId,
          playerVars: { start: S.start, controls: 0, disablekb: 1, modestbranding: 1, rel: 0, playsinline: 1, fs: 0, iv_load_policy: 3 },
          events: { onReady: () => { ready = true; player.setVolume(S.volume ?? 80); if (wantPlay) play(); } },
        });
      };
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.onerror = () => {}; // offline: the reveal still works, just without music
      document.head.append(tag);
    }
    function play() {
      wantPlay = true;
      $("#nowplaying").classList.add("open");
      if (!ready) return;
      player.seekTo(S.start, true); player.playVideo();
      clearInterval(loopTimer);
      loopTimer = setInterval(() => {
        if (player.getCurrentTime() >= S.start + S.length) player.seekTo(S.start, true);
      }, 200);
    }
    function stop() {
      wantPlay = false; clearInterval(loopTimer);
      $("#nowplaying").classList.remove("open");
      if (ready) player.pauseVideo();
    }
    return { play, stop };
  })();

  // ---------- big heartbeat monitor on the reveal ----------
  const ecg = (() => {
    const cv = $("#ecg"), g = cv.getContext("2d"), W = cv.width, H = cv.height;
    const period = 60000 / C.bpm, STEP = 4; // one pixel per 4 ms of signal
    const bump = (ph, c, w, a) => a * Math.exp(-(((ph - c) / w) ** 2) / 2);
    const wave = (ph) => bump(ph, .12, .03, .12) + bump(ph, .22, .009, -.15) + bump(ph, .25, .011, 1) + bump(ph, .28, .01, -.3) + bump(ph, .5, .05, .28);
    let buf = new Array(W).fill(0), raf = 0, last = 0, clock = 0;
    function frame(t) {
      const dt = Math.min(100, t - (last || t)); last = t;
      for (let k = 0; k < dt / STEP; k++) { clock += STEP; buf.push(wave((clock % period) / period)); buf.shift(); }
      g.clearRect(0, 0, W, H);
      g.beginPath();
      buf.forEach((v, x) => { const y = H * 0.72 - v * H * 0.6; x ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.strokeStyle = "#ff6f9a"; g.lineWidth = 3; g.lineJoin = "round";
      g.shadowColor = "#e0547e"; g.shadowBlur = 12; g.stroke(); g.shadowBlur = 0;
      raf = requestAnimationFrame(frame);
    }
    return {
      start() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } },
      stop() { cancelAnimationFrame(raf); raf = 0; },
    };
  })();

  // ---------- confetti ----------
  const cv = $("#confetti"), cx = cv.getContext("2d");
  let parts = [], raf = 0;
  const COLORS = ["#E0547E", "#2A4FD6", "#13895F", "#F0C36A", "#8FA3E8", "#FFB3C7"];
  function burst(n) {
    for (let i = 0; i < n; i++) parts.push({
      x: 800 + (Math.random() - 0.5) * 300, y: 520,
      vx: (Math.random() - 0.5) * 22, vy: -Math.random() * 22 - 8,
      w: 8 + Math.random() * 8, h: 5 + Math.random() * 6,
      r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
      c: COLORS[(Math.random() * COLORS.length) | 0],
    });
  }
  function frame() {
    cx.clearRect(0, 0, 1600, 900);
    parts = parts.filter((p) => p.y < 960);
    for (const p of parts) {
      p.vy += 0.45; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r);
      cx.fillStyle = p.c; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)));
      cx.restore();
    }
    raf = parts.length ? requestAnimationFrame(frame) : 0;
  }
  let confettiTimers = [];
  function startConfetti(quiet) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fire = (n) => { burst(n); if (!raf) raf = requestAnimationFrame(frame); };
    fire(quiet ? 80 : 260);
    if (!quiet) confettiTimers = [setTimeout(() => fire(160), 700), setTimeout(() => fire(160), 1500)];
  }
  function stopConfetti() {
    confettiTimers.forEach(clearTimeout); confettiTimers = [];
    parts = []; cancelAnimationFrame(raf); raf = 0; cx.clearRect(0, 0, 1600, 900);
  }

  resetUI();
  $("#stepdot").textContent = 0;
  document.body.classList.add("at-start");
})();
