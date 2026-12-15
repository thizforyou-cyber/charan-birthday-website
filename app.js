(() => {
  const cfg = Object.assign(
    { name: "Charan", age: 25, date: "2026-12-14T00:00:00", photos: [], videos: [], letter: [], signature: "" },
    window.BIRTHDAY || {}
  );
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  document.querySelectorAll("[data-name]").forEach((el) => (el.textContent = cfg.name));
  document.title = `Happy ${cfg.age}th Birthday, ${cfg.name}`;

  /* ───── Confetti ───── */
  const canvas = $("#confetti");
  const ctx = canvas.getContext("2d");
  const colors = ["#f2c879", "#f0a582", "#d9667a", "#f7ead7", "#efdcc2"];
  let parts = [];
  let raf = null;
  const resize = () => {
    canvas.width = innerWidth * devicePixelRatio;
    canvas.height = innerHeight * devicePixelRatio;
  };
  resize();
  addEventListener("resize", resize);

  function burst(x = innerWidth / 2, y = innerHeight / 2, n = 160) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 4 + Math.random() * 9;
      parts.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 6,
        w: 6 + Math.random() * 8,
        h: 4 + Math.random() * 6,
        r: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        c: colors[(Math.random() * colors.length) | 0],
        life: 160 + Math.random() * 80,
        round: Math.random() < 0.3,
      });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    const d = devicePixelRatio;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parts = parts.filter((p) => p.life > 0 && p.y < innerHeight + 40);
    for (const p of parts) {
      p.vy += 0.22; p.vx *= 0.985; p.vy *= 0.985;
      p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life--;
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life / 40);
      ctx.translate(p.x * d, p.y * d);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      if (p.round) { ctx.beginPath(); ctx.arc(0, 0, (p.w / 2) * d, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect((-p.w / 2) * d, (-p.h / 2) * d * Math.cos(p.r * 3), p.w * d, p.h * d * Math.cos(p.r * 3));
      ctx.restore();
    }
    raf = parts.length ? requestAnimationFrame(tick) : (ctx.clearRect(0, 0, canvas.width, canvas.height), null);
  }


  /* ───── Uploaded birthday background music ───── */
  const musicButton = $("#musicToggle");
  const birthdayAudio = window.BIRTHDAY_AUDIO || new Audio("https://raw.githubusercontent.com/thizforyou-cyber/birthday-website-45f5c7/main/media/birthday.mp3");
  birthdayAudio.loop = true;
  birthdayAudio.preload = "auto";
  birthdayAudio.volume = 0.55;
  let musicOn = !birthdayAudio.paused;

  async function setMusic(enabled) {
    if (enabled) {
      try {
        await birthdayAudio.play();
        musicOn = true;
      } catch (err) {
        musicOn = false;
        console.warn("Background music could not start:", err);
      }
    } else {
      birthdayAudio.pause();
      musicOn = false;
    }
    musicButton.setAttribute("aria-pressed", String(musicOn));
    musicButton.setAttribute("aria-label", musicOn ? "Turn birthday music off" : "Turn birthday music on");
    musicButton.querySelector("span").textContent = musicOn ? "Birthday music on" : "Birthday music off";
  }
  musicButton.addEventListener("click", () => setMusic(!musicOn));

  /* ───── One-tap birthday entrance ───── */
  const gate = $("#gate");
  const gateButton = $("#openGate");
  const gateHint = $("#gateHint");
  let gateOpened = false;

  // The inline entrance in index.html works immediately, even while the
  // photo archive is downloading. This handler adds confetti and music when
  // the main app has finished loading.
  if (gate && gateButton) {
    if (gate.dataset.opened !== "true") document.body.classList.add("locked");
    gateButton.disabled = false;
    gate.setAttribute("aria-busy", "false");
    if (gateHint) gateHint.textContent = "tap 25 to open your surprise";

    function openBirthdayGate() {
      if (gateOpened || gate.dataset.opened === "true") return;
      gateOpened = true;
      const r = gateButton.getBoundingClientRect();
      gate.dataset.opened = "true";
      gate.classList.add("open");
      document.body.classList.remove("locked");
      document.body.classList.add("ready");
      burst(r.left + r.width / 2, r.top + r.height / 2, 180);
      setMusic(true);
      setTimeout(() => gate.remove(), 950);
    }
    gateButton.addEventListener("click", openBirthdayGate);
  }

  /* ───── Annual birthday countdown ───── */
  // cfg.date supplies the birthday month/day. Pick the next occurrence using
  // the visitor's local calendar, then roll forward automatically after the day.
  const birthdayDate = new Date(cfg.date);
  const cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  const pad = (n) => String(n).padStart(2, "0");
  let celebratedThisVisit = false;

  function getNextBirthdayTarget(now = new Date()) {
    if (isNaN(birthdayDate.getTime())) return NaN;
    let year = now.getFullYear();
    let target = new Date(year, birthdayDate.getMonth(), birthdayDate.getDate(), 0, 0, 0, 0);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (target < today) target = new Date(++year, birthdayDate.getMonth(), birthdayDate.getDate(), 0, 0, 0, 0);
    return target.getTime();
  }

  function updateCountdown() {
    const now = new Date();
    const target = getNextBirthdayTarget(now);
    const diff = target - now.getTime();
    if (isNaN(target)) {
      $("#countdown").hidden = true;
      $("#countdownDone").hidden = false;
      return;
    }
    if (diff <= 0) {
      $("#countdown").hidden = true;
      $("#countdownDone").hidden = false;
      if (!celebratedThisVisit) {
        celebratedThisVisit = true;
        burst(innerWidth / 2, innerHeight / 3, 260);
      }
      return;
    }
    celebratedThisVisit = false;
    $("#countdown").hidden = false;
    $("#countdownDone").hidden = true;
    cd.d.textContent = pad(Math.floor(diff / 864e5));
    cd.h.textContent = pad(Math.floor((diff / 36e5) % 24));
    cd.m.textContent = pad(Math.floor((diff / 6e4) % 60));
    cd.s.textContent = pad(Math.floor((diff / 1e3) % 60));
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ───── Photos: polaroid table ───── */
  const tints = [
    ["#6e2233", "#d9667a"], ["#521626", "#f0a582"], ["#3a0f1a", "#f2c879"],
    ["#6e2233", "#f0a582"], ["#521626", "#d9667a"], ["#3a0f1a", "#efdcc2"],
    ["#6e2233", "#f2c879"], ["#521626", "#efdcc2"],
  ];
  const placeholderCaptions = ["your photo here", "a favourite memory", "that one trip", "best friends", "the big laugh", "baby pictures?", "golden hour", "us, always"];
  const photos = cfg.photos.length
    ? cfg.photos
    : placeholderCaptions.map((c) => ({ caption: c, placeholder: true }));

  const table = $("#table");
  let zTop = 10;

  function placeholderHTML(i) {
    const [a, b] = tints[i % tints.length];
    return `<div class="placeholder" style="background:radial-gradient(circle at 30% 25%, ${b}88, ${a})">
      <div>photo ${pad(i + 1)}<small>add to media/photos</small></div></div>`;
  }

  photos.forEach((p, i) => {
    const el = document.createElement("figure");
    el.className = "polaroid";
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", p.caption ? `Open photo: ${p.caption}` : `Open photo ${i + 1}`);
    el.innerHTML = `<div class="ph">${
      p.placeholder ? placeholderHTML(i) : `<img src="${esc(p.src)}" alt="${esc(p.caption || `${cfg.name}, photo ${i + 1}`)}" loading="lazy" draggable="false">`
    }</div><p>${esc(p.caption || "")}</p>`;
    const img = el.querySelector("img");
    if (img) img.addEventListener("error", () => { el.querySelector(".ph").innerHTML = placeholderHTML(i); });
    el._data = p;
    el._i = i;
    table.appendChild(el);
  });

  /* Chapter three: all uploaded photos become a gently animated memory film. */
  const motionTrack = $("#motionTrack");
  if (motionTrack) {
    const motionCards = photos.map((p, i) => {
      const image = p.placeholder
        ? placeholderHTML(i)
        : `<img src="${esc(p.src)}" alt="${esc(p.caption || `${cfg.name}, memory ${i + 1}`)}" loading="lazy" decoding="async" draggable="false">`;
      return `<button class="motion-card" type="button" data-motion-index="${i}" aria-label="Open memory ${i + 1}">
        <span class="motion-card__image">${image}</span>
        <span class="motion-card__label">${esc(p.caption || "A moment to remember")}</span>
      </button>`;
    }).join("");
    motionTrack.innerHTML = motionCards + motionCards;
    motionTrack.addEventListener("click", (event) => {
      const card = event.target.closest("[data-motion-index]");
      if (card) {
        const index = Number(card.dataset.motionIndex);
        openPhoto(photos[index], index);
      }
    });
  }

  function scatter(animate) {
    const W = table.clientWidth, H = table.clientHeight;
    [...table.children].forEach((el, i) => {
      const w = el.offsetWidth, h = el.offsetHeight;
      const cols = Math.max(2, Math.round(W / (w * 0.9)));
      const col = i % cols, row = Math.floor(i / cols);
      const rows = Math.ceil(table.children.length / cols);
      const cellW = (W - w) / Math.max(1, cols - 1);
      const cellH = (H - h) / Math.max(1, rows - 1 || 1);
      const x = Math.min(W - w, Math.max(0, col * cellW + (Math.random() - 0.5) * 60));
      const y = Math.min(H - h, Math.max(0, (rows === 1 ? (H - h) / 2 : row * cellH) + (Math.random() - 0.5) * 50));
      const r = (Math.random() - 0.5) * 26;
      el.style.transition = animate ? "transform .9s cubic-bezier(.2,.8,.2,1), box-shadow .3s, scale .3s" : "";
      el._pos = { x, y, r };
      el.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg)`;
    });
  }
  requestAnimationFrame(() => scatter(false));
  let lastW = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== lastW) { lastW = innerWidth; scatter(false); } });
  $("#shuffle").addEventListener("click", (e) => {
    scatter(true);
    const r = e.currentTarget.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top, 60);
  });

  // dragging
  table.addEventListener("pointerdown", (e) => {
    const el = e.target.closest(".polaroid");
    if (!el) return;
    el.setPointerCapture(e.pointerId);
    el.style.transition = "box-shadow .3s, scale .3s";
    el.style.zIndex = ++zTop;
    el.classList.add("dragging");
    const start = { cx: e.clientX, cy: e.clientY, x: el._pos.x, y: el._pos.y, r: el._pos.r };
    let moved = 0;
    const move = (ev) => {
      const dx = ev.clientX - start.cx, dy = ev.clientY - start.cy;
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      const W = table.clientWidth - el.offsetWidth, H = table.clientHeight - el.offsetHeight;
      el._pos.x = Math.min(W, Math.max(0, start.x + dx));
      el._pos.y = Math.min(H, Math.max(0, start.y + dy));
      el._pos.r = start.r + dx * 0.03;
      el.style.transform = `translate(${el._pos.x}px, ${el._pos.y}px) rotate(${el._pos.r}deg)`;
    };
    const up = () => {
      el.classList.remove("dragging");
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      if (moved < 6) openPhoto(el._data, el._i);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  });
  table.addEventListener("keydown", (e) => {
    const el = e.target.closest(".polaroid");
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openPhoto(el._data, el._i); }
  });

  /* ───── Letter ───── */
  $("#letterBody").innerHTML = cfg.letter.map((p) => `<p>${esc(p)}</p>`).join("");
  $("#signature").textContent = cfg.signature ? `${cfg.signature} ♡` : "";

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.2 });
  document.querySelectorAll(".reveal-on-scroll").forEach((el) => io.observe(el));

  /* ───── Final surprise ───── */
  const openFinalLetter = $("#openFinalLetter");
  const finalLetter = $("#finalLetter");
  openFinalLetter.addEventListener("click", () => {
    finalLetter.hidden = false;
    openFinalLetter.setAttribute("aria-expanded", "true");
    openFinalLetter.classList.add("is-open");
    openFinalLetter.querySelector("span:nth-child(2)").textContent = "Your little surprise";
    const memory = $("#finalMemory");
    if (photos.length && !photos[0].placeholder) {
      memory.innerHTML = `<img src="${esc(photos[0].src)}" alt="${esc(photos[0].caption || "A memory to keep")}" loading="lazy"><span>${esc(photos[0].caption || "A little memory to keep")}</span>`;
      memory.hidden = false;
    }
    finalLetter.scrollIntoView({ behavior: "smooth", block: "center" });
    burst(innerWidth / 2, innerHeight / 2, 90);
  }, { once: true });
  $("#replayStory").addEventListener("click", () => window.location.reload());

  /* ───── Cake ───── */
  const candles = $("#candles");
  const count = Math.min(25, Math.max(1, cfg.age || 25));
  // 25 candles is a lot for a small cake, so group them: 5 big candles, each = 5 years
  const groups = count >= 10 ? 5 : count;
  let lit = groups;
  for (let i = 0; i < groups; i++) {
    const c = document.createElement("button");
    c.className = "candle";
    c.setAttribute("aria-label", `Blow out candle ${i + 1}`);
    c.innerHTML = `<span class="flame"></span>`;
    c.addEventListener("click", () => {
      if (c.classList.contains("out")) return;
      c.classList.add("out");
      c.disabled = true;
      lit--;
      const r = c.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top, 25);
      if (lit === 0) {
        $("#cakeHint").textContent = "your wish is on its way";
        $("#wish").hidden = false;
        setTimeout(() => {
          burst(innerWidth * 0.25, innerHeight * 0.6, 160);
          burst(innerWidth * 0.75, innerHeight * 0.6, 160);
          const finale = $("#finale");
          finale.hidden = false;
          finale.classList.add("finale--show");
          finale.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 700);
      }
    });
    candles.appendChild(c);
  }

})();