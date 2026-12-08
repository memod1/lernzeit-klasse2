/* Lernzeit – Klasse 2
   Aufbau: eine Aufgabe pro Bildschirm, kein Zeitdruck, kein rotes X.
   Vorlesen erst nach bewusstem zweiten Tipp (Lese-Anreiz statt Lese-Ersatz). */
(() => {
  "use strict";

  const KEY = "lernzeit.v1";
  const PIN = "1234";
  const STICKERS = ["🦊","🐼","🚀","⭐","🌈","🦋","🐙","🍀","🎈","🦄","🐢","🌟"];
  const TASKS_PER_SESSION = 3;
  const PRAISE = ["Super gemacht!","Genau richtig!","Klasse!","Stark!"];

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  /* ---------------- Speicher ---------------- */
  const blankStats = () => ({att:0, cor:0, hints:0, pauses:0, ms:0, _streak:0, _wstreak:0});
  const defaultStore = () => ({
    stickers: [],
    child: "",
    sessions: 0,
    stats: {deutsch:blankStats(), mathe:blankStats(), sachunterricht:blankStats(), englisch:blankStats()},
    level: {deutsch:1, mathe:1, sachunterricht:1, englisch:1},
    wrong: {deutsch:[], mathe:[], sachunterricht:[], englisch:[]},
    recent: []
  });

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultStore();
      const d = JSON.parse(raw);
      const base = defaultStore();
      return {
        ...base, ...d,
        stats: {...base.stats, ...(d.stats || {})},
        level: {...base.level, ...(d.level || {})},
        wrong: {...base.wrong, ...(d.wrong || {})}
      };
    } catch (e) { return defaultStore(); }
  }
  let store = load();
  const save = () => localStorage.setItem(KEY, JSON.stringify(store));

  const show = (id) => {
    $$(".screen").forEach(s => s.classList.remove("active"));
    $("#" + id).classList.add("active");
    window.scrollTo(0, 0);
  };

  /* ---------------- Session ---------------- */
  const session = {
    queue: [], idx: 0, correct: 0, wrong: 0,
    subj: null, task: null, started: 0, taskStart: 0, answered: false
  };

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickTask(subject, used) {
    const bank = BANK[subject].items;
    const lvl = store.level[subject] || 1;
    const key = (t) => subject + "|" + t.q;
    const taken = (t) => (used && used.has(key(t))) || store.recent.includes(key(t));

    /* Gewichtung: aktuelle Stufe dominiert, darunter wird gefestigt.
       So wiederholen sich Aufgaben nicht ständig, ohne dass es zu schwer wird. */
    /* Zuerst: falsch beantwortete Aufgaben – die kommen wieder, bis sie sitzen. */
    const wrongList = (store.wrong && store.wrong[subject]) || [];
    const retry = wrongList.map(q => bank.find(t => t.q === q))
      .find(t => t && !(used && used.has(key(t))));
    if (retry) {
      store.recent.push(key(retry));
      if (used) used.add(key(retry));
      save();
      return retry;
    }

    const weights = lvl === 1 ? {1: 1} : lvl === 2 ? {2: 0.75, 1: 0.25} : {3: 0.6, 2: 0.25, 1: 0.15};
    let pool = [];
    Object.entries(weights).forEach(([level, w]) => {
      const items = bank.filter(t => t.l === Number(level) && !taken(t));
      if (items.length) pool = pool.concat(items.map(t => ({t, w})));
    });
    if (!pool.length) {
      pool = bank.filter(t => t.l === lvl && !(used && used.has(key(t)))).map(t => ({t, w: 1}));
    }
    if (!pool.length) pool = bank.map(t => ({t, w: 1}));

    const total = pool.reduce((a, x) => a + x.w, 0);
    let r = Math.random() * total, chosen = pool[pool.length - 1].t;
    for (const x of pool) { r -= x.w; if (r <= 0) { chosen = x.t; break; } }

    store.recent.push(key(chosen));
    /* Nur die letzten 10 pro Fach merken – sonst ist der Vorrat zu schnell „verbraucht“. */
    const mine = store.recent.filter(r => r.startsWith(subject + "|")).slice(-10);
    store.recent = mine.concat(store.recent.filter(r => !r.startsWith(subject + "|")));
    if (store.recent.length > 60) store.recent = store.recent.slice(-60);
    if (used) used.add(key(chosen));
    save();
    return chosen;
  }

  function startSession(subject, cycle) {
    const used = new Set();
    session.queue = Array.from({length: TASKS_PER_SESSION}, (_, i) => {
      const s = cycle ? cycle[i] : subject;
      return {subject: s, task: pickTask(s, used)};
    });
    session.idx = 0;
    session.correct = 0;
    session.wrong = 0;
    session.started = Date.now();
    show("screen-task");
    renderTask();
  }

  function renderTask() {
    const slot = session.queue[session.idx];
    const t = slot.task;
    session.subj = slot.subject;
    session.task = t;
    session.taskStart = Date.now();
    session.answered = false;

    $("#task-subject").textContent = BANK[slot.subject].name;
    $("#task-count").textContent = `Aufgabe ${session.idx + 1} von ${TASKS_PER_SESSION}`;
    $("#progress-bar").style.width = `${(session.idx / TASKS_PER_SESSION) * 100}%`;

    const instr = $("#task-instruction");
    instr.textContent = "Lies zuerst die Aufgabe. Tippe dann auf die richtige Antwort.";
    instr.classList.remove("pulse");
    void instr.offsetWidth;           // Neustart der Animation erzwingen
    instr.classList.add("pulse");     // genau EIN sanftes Pulsieren, kein Dauerblinken

    $("#task-question").textContent = t.q;

    const answers = $("#answers");
    answers.innerHTML = "";
    shuffle(t.opts.map((text, i) => ({text, correct: i === t.a}))).forEach(o => {
      const b = document.createElement("button");
      b.className = "answer";
      b.type = "button";
      b.textContent = o.text;
      b.dataset.correct = o.correct ? "1" : "0";
      b.addEventListener("click", () => answer(b, o.correct, t));
      answers.appendChild(b);
    });

    const fb = $("#feedback");
    fb.className = "feedback hidden";
    fb.textContent = "";
    $("#btn-help").classList.remove("hidden");
    $("#read-hint").classList.add("hidden");
    $("#btn-read").classList.remove("waiting");
    $("#read-label").textContent = "Vorlesen";
    readArmed = false;
    window.scrollTo(0, 0);
  }

  function answer(btn, isCorrect, task) {
    if (session.answered) return;
    const st = store.stats[session.subj];
    const fb = $("#feedback");

    if (!isCorrect) {
      btn.classList.add("wrong");
      btn.disabled = true;
      session.wrong++;
      st.att++;
      st._wstreak = (st._wstreak || 0) + 1;
      st._streak = 0;
      const wl = store.wrong[session.subj] || (store.wrong[session.subj] = []);
      if (!wl.includes(task.q)) wl.push(task.q);
      if (wl.length > 20) wl.shift();
      if (st._wstreak >= 2 && (store.level[session.subj] || 1) > 1) {
        store.level[session.subj] = (store.level[session.subj] || 1) - 1;
        st._wstreak = 0;
      }
      save();
      fb.className = "feedback retry";
      fb.textContent = "Fast! Schau noch einmal genau hin. Du schaffst das.";
      fb.classList.remove("hidden");
      return;
    }

    session.answered = true;
    session.correct++;
    btn.classList.add("correct");
    $$(".answer").forEach(b => b.disabled = true);
    fb.className = "feedback ok";
    fb.textContent = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    fb.classList.remove("hidden");
    $("#btn-help").classList.add("hidden");

    st.att++;
    st.cor++;
    if (store.wrong[session.subj]) {
      store.wrong[session.subj] = store.wrong[session.subj].filter(q => q !== task.q);
    }
    st._streak = (st._streak || 0) + 1;
    st._wstreak = 0;
    if (st._streak >= 3 && (store.level[session.subj] || 1) < 3) {
      store.level[session.subj] = (store.level[session.subj] || 1) + 1;
      st._streak = 0;
      showLevelToast(store.level[session.subj]);
    }
    save();

    setTimeout(next, 950);
  }

  function next() {
    const st = store.stats[session.subj];
    st.ms += Date.now() - session.taskStart;
    save();
    session.idx++;
    if (session.idx >= TASKS_PER_SESSION) return finish();
    renderTask();
  }

  function finish() {
    store.sessions++;
    save();

    const unowned = STICKERS.filter(s => !store.stickers.includes(s));
    const pool = unowned.length ? unowned : STICKERS;
    const sticker = pool[Math.floor(Math.random() * pool.length)];
    if (!store.stickers.includes(sticker)) store.stickers.push(sticker);
    save();

    $("#reward-sticker").textContent = sticker;
    $("#reward-title").textContent = unowned.length >= 1 ? "Geschafft!" : "Wieder geschafft!";
    $("#reward-sub").textContent = `Du hast ${TASKS_PER_SESSION} Aufgaben gemacht.`;
    show("screen-reward");
  }

  /* ---------------- Vorlesen mit Lese-Anreiz ---------------- */
  let readArmed = false;

  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = 0.92;
    u.pitch = 1.02;
    const vs = window.speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith("de"));
    if (vs.length) u.voice = vs[0];
    window.speechSynthesis.speak(u);
  }

  $("#btn-read").addEventListener("click", () => {
    const hint = $("#read-hint");
    const instr = $("#task-instruction");
    if (!readArmed) {
      readArmed = true;
      hint.classList.remove("hidden");
      $("#btn-read").classList.add("waiting");
      $("#read-label").textContent = "Nochmal tippen zum Vorlesen";
      instr.classList.remove("pulse");
      void instr.offsetWidth;
      instr.classList.add("pulse");
      return;
    }
    if (!session.task) return;
    speak(`${instr.textContent} ${session.task.q} ${session.task.opts.join(". ")}`);
    $("#btn-read").classList.remove("waiting");
    $("#read-label").textContent = "Vorlesen";
  });

  $("#btn-help").addEventListener("click", () => {
    if (!session.task) return;
    store.stats[session.subj].hints++;
    save();
    const fb = $("#feedback");
    fb.className = "feedback retry";
    fb.textContent = "Tipp: " + session.task.h;
    fb.classList.remove("hidden");
  });

  /* ---------------- Pause / Wut ---------------- */
  let breathTimer = null;

  function startBreathing() {
    const circle = $("#breath");
    const label = $("#breath-label");
    const count = $("#breath-count");
    const plan = [
      {name:"Einatmen", secs:4, scale:1.65},
      {name:"Halten",   secs:4, scale:1.65},
      {name:"Ausatmen", secs:6, scale:1.0}
    ];
    let phase = 0, left = plan[0].secs;
    label.textContent = plan[0].name;
    circle.style.transform = `scale(${plan[0].scale})`;
    count.textContent = left;

    clearInterval(breathTimer);
    breathTimer = setInterval(() => {
      left--;
      count.textContent = Math.max(left, 0);
      if (left <= 0) {
        phase = (phase + 1) % plan.length;
        const p = plan[phase];
        left = p.secs;
        label.textContent = p.name;
        circle.style.transform = `scale(${p.scale})`;
        count.textContent = left;
      }
    }, 1000);
  }

  function openPause() {
    if (session.subj) { store.stats[session.subj].pauses++; save(); }
    show("screen-pause");
    startBreathing();
  }

  function closePause(toHome) {
    clearInterval(breathTimer);
    breathTimer = null;
    $("#breath").style.transform = "scale(1)";
    if (toHome) {
      if (session.subj && session.taskStart) {
        store.stats[session.subj].ms += Date.now() - session.taskStart;
        session.taskStart = 0;
        save();
      }
      show("screen-home");
      refreshHome();
    } else {
      show("screen-task");
      if (session.taskStart) session.taskStart = Date.now(); // Pause zählt nicht als Lernzeit
    }
  }

  /* ---------------- Sticker ---------------- */
  function renderStickers() {
    const grid = $("#sticker-grid");
    grid.innerHTML = "";
    STICKERS.forEach(s => {
      const d = document.createElement("div");
      const owned = store.stickers.includes(s);
      d.className = "sticker-cell" + (owned ? "" : " locked");
      d.textContent = owned ? s : "?";
      grid.appendChild(d);
    });
    $("#sticker-count").textContent = store.stickers.length;
  }

  /* ---------------- Elternbereich ---------------- */
  let pinEntry = "";

  function renderPinPad() {
    const pad = $("#pin-pad");
    pad.innerHTML = "";
    ["1","2","3","4","5","6","7","8","9","C","0","✓"].forEach(k => {
      const b = document.createElement("button");
      b.className = "pin-key";
      b.type = "button";
      b.textContent = k;
      b.addEventListener("click", () => {
        if (k === "C") pinEntry = "";
        else if (k === "✓") { checkPin(); return; }
        else if (pinEntry.length < 4) pinEntry += k;
        updateDots();
        if (pinEntry.length === 4) checkPin();
      });
      pad.appendChild(b);
    });
  }

  function updateDots() {
    $$(".pin-dot").forEach((d, i) => d.classList.toggle("filled", i < pinEntry.length));
  }

  function checkPin() {
    if (pinEntry === PIN) {
      $("#parent-gate").classList.add("hidden");
      $("#parent-stats").classList.remove("hidden");
      renderParentStats();
    } else {
      $("#pin-error").classList.remove("hidden");
      pinEntry = "";
      updateDots();
    }
  }

  function renderParentStats() {
    const rows = Object.keys(BANK).map(key => {
      const s = store.stats[key];
      const pct = s.att ? Math.round((s.cor / s.att) * 100) : 0;
      const min = Math.round(s.ms / 60000);
      return `<div class="stat-card">
        <strong>${BANK[key].name}</strong>
        <div class="stat-row"><span class="stat-label">Stufe</span><span class="stat-value">${store.level[key] || 1} von 3${(store.level[key] || 1) < 3 ? ` · noch ${Math.max(0, 3 - (s._streak || 0))} richtig in Folge` : ""}</span></div>
        <div class="stat-row"><span class="stat-label">Richtige Antworten</span><span class="stat-value">${s.cor} von ${s.att}</span></div>
        <div class="stat-bar"><i style="width:${pct}%"></i></div>
        <div class="stat-row"><span class="stat-label">Hinweise benutzt</span><span class="stat-value">${s.hints}</span></div>
        <div class="stat-row"><span class="stat-label">Pausen</span><span class="stat-value">${s.pauses}</span></div>
        <div class="stat-row"><span class="stat-label">Lernzeit</span><span class="stat-value">${min} Min.</span></div>
      </div>`;
    }).join("");

    $("#parent-stats").innerHTML = `<div class="stat-card">
        <div class="stat-row"><span class="stat-label">Abgeschlossene Einheiten</span><span class="stat-value">${store.sessions}</span></div>
        <div class="stat-row"><span class="stat-label">Sticker gesammelt</span><span class="stat-value">${store.stickers.length} von ${STICKERS.length}</span></div>
      </div>
      ${rows}
      <div class="stat-card">
        <strong>Einstellungen</strong>
        <div class="stat-row"><span class="stat-label">Name des Kindes</span>
          <input id="child-name" value="${(store.child||"").replace(/"/g,"&quot;")}" placeholder="z. B. Mia"
                 style="border:1px solid #EDE2D2;border-radius:10px;padding:8px 10px;font:inherit;width:150px">
        </div>
        <button class="ghost-btn" id="save-name" style="margin-top:10px">Namen speichern</button>
      </div>
      <div class="stat-card">
        <strong>Übungen ansehen</strong>
        <div class="stat-row"><span class="stat-label">Alle Aufgaben mit Lösung und Hinweis</span></div>
        <button class="ghost-btn" id="btn-bank" style="margin-top:10px">Übungen ansehen</button>
      </div>
      <div class="stat-card">
        <strong>Fortschritt</strong>
        <div class="stat-row"><span class="stat-label">Alles auf Anfang</span></div>
        <button class="ghost-btn" id="btn-reset" style="margin-top:10px">Fortschritt zurücksetzen</button>
        <div class="hint-box" style="margin-top:10px">Löscht Sticker, Zahlen, Stufen und Verlauf. Der Name bleibt erhalten. Zum Schutz musst du zweimal tippen.</div>
      </div>
      <div class="hint-box">
        <strong>So liest du die Zahlen:</strong><br>
        „Richtige von Versuchen“ zählt jeden Tipp – auch einen zweiten nach einem Fehler. So siehst du, ob sie nachdenkt oder rät.<br><br>
        Die Stufe pro Fach steigt nach drei richtigen Antworten in Folge und sinkt nach zwei Fehlern. Sie hängt also nie an einer zu schweren Aufgabe fest.
      </div>`;
  }

  function showLevelToast(level) {
    const d = document.createElement("div");
    d.className = "level-toast";
    d.textContent = `Stufe ${level} geschafft!`;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 2400);
  }

  /* ---------------- Übungen ansehen (Eltern) ---------------- */
  let bankSubj = "deutsch", bankLevel = 0;

  function renderBank() {
    const subj = BANK[bankSubj];
    $("#bank-subjects").innerHTML = Object.keys(BANK).map(k =>
      `<button class="chip ${k === bankSubj ? "active" : ""}" data-bank-subj="${k}">${BANK[k].name}</button>`
    ).join("");
    $("#bank-levels").innerHTML = [0,1,2,3].map(l =>
      `<button class="chip ${l === bankLevel ? "active" : ""}" data-bank-lvl="${l}">${l ? "Stufe " + l : "Alle"}</button>`
    ).join("");
    const items = subj.items.filter(it => !bankLevel || it.l === bankLevel);
    $("#bank-info").textContent = `${subj.name}: ${items.length} von ${subj.items.length} Aufgaben` +
      (bankLevel ? ` · Stufe ${bankLevel}` : " · alle Stufen") +
      ` · aktuell Stufe ${store.level[bankSubj] || 1} – nur für Eltern.`;
    $("#bank-list").innerHTML = items.map(it => `
      <div class="bank-item">
        <div class="bank-q">${it.q}<span class="bank-tag">Stufe ${it.l} · ${it.t}</span></div>
        <ul class="bank-opts">${it.opts.map((o, i) => `<li class="${i === it.a ? "correct" : ""}">${o}</li>`).join("")}</ul>
        <div class="bank-hint">Hinweis: ${it.h}</div>
      </div>`).join("");
  }

  /* ---------------- Navigation ---------------- */
  function refreshHome() {
    $("#sticker-count").textContent = store.stickers.length;
    const name = (store.child || "").trim();
    $("#hello").textContent = name ? `Hallo, ${name}!` : "Hallo!";
  }

  $("#btn-heute").addEventListener("click", () => {
    const order = shuffle(["mathe","deutsch","sachunterricht","englisch"]).slice(0, TASKS_PER_SESSION);
    startSession(order[0], order);
  });

  $$(".subject-card").forEach(card => {
    card.addEventListener("click", () => startSession(card.dataset.subject));
  });

  $("#btn-home").addEventListener("click", () => {
    if (session.subj && session.taskStart) {
      store.stats[session.subj].ms += Date.now() - session.taskStart;
      session.taskStart = 0;
      save();
    }
    show("screen-home");
    refreshHome();
  });

  $("#btn-pause").addEventListener("click", openPause);
  $("#btn-resume").addEventListener("click", () => closePause(false));
  $("#btn-pause-home").addEventListener("click", () => closePause(true));
  $("#btn-reward-home").addEventListener("click", () => { show("screen-home"); refreshHome(); });

  $("#btn-stickers").addEventListener("click", () => { renderStickers(); show("screen-stickers"); });
  $("#btn-stickers-back").addEventListener("click", () => show("screen-home"));

  $("#btn-parent").addEventListener("click", () => {
    pinEntry = "";
    updateDots();
    $("#pin-error").classList.add("hidden");
    $("#parent-gate").classList.remove("hidden");
    $("#parent-stats").classList.add("hidden");
    renderPinPad();
    show("screen-parent");
  });
  $("#btn-parent-back").addEventListener("click", () => show("screen-home"));

  let resetArmed = false, resetTimer = null;

  function doReset() {
    const keepName = store.child;
    store = defaultStore();
    store.child = keepName;
    save();
    refreshHome();
    renderParentStats();
    const note = document.createElement("div");
    note.className = "hint-box";
    note.style.marginTop = "10px";
    note.textContent = "Zurückgesetzt ✓ – Sticker, Zahlen und Stufen sind gelöscht.";
    const box = document.getElementById("parent-stats");
    if (box) box.prepend(note);
    setTimeout(() => note.remove(), 4000);
  }

  document.addEventListener("click", (e) => {
    if (e.target && e.target.id === "btn-bank") {
      renderBank();
      show("screen-bank");
      window.scrollTo(0, 0);
      return;
    }
    if (e.target && e.target.id === "btn-bank-back") {
      show("screen-parent");
      return;
    }
    if (e.target && e.target.dataset && e.target.dataset.bankSubj) {
      bankSubj = e.target.dataset.bankSubj;
      renderBank();
      return;
    }
    if (e.target && e.target.dataset && e.target.dataset.bankLvl !== undefined) {
      bankLevel = Number(e.target.dataset.bankLvl);
      renderBank();
      window.scrollTo(0, 0);
      return;
    }
    if (e.target && e.target.id === "btn-reset") {
      const btn = e.target;
      if (!resetArmed) {
        resetArmed = true;
        btn.textContent = "Wirklich löschen? Nochmal tippen";
        btn.classList.add("danger");
        resetTimer = setTimeout(() => {
          resetArmed = false;
          btn.textContent = "Fortschritt zurücksetzen";
          btn.classList.remove("danger");
        }, 5000);
      } else {
        clearTimeout(resetTimer);
        resetArmed = false;
        doReset();
      }
      return;
    }
    if (e.target && e.target.id === "save-name") {
      const input = document.getElementById("child-name");
      store.child = (input.value || "").trim().slice(0, 20);
      save();
      refreshHome();
      e.target.textContent = "Gespeichert ✓";
      setTimeout(() => { e.target.textContent = "Namen speichern"; }, 1600);
    }
  });

  /* ---------------- Start ---------------- */
  window.__appReady = true;
  if (location.protocol === "file:") {
    const b = document.getElementById("boot-warning");
    b.textContent = "Diese Datei wurde direkt geöffnet. Für die Installation und Offline-Funktion bitte über den Link im Browser öffnen.";
    b.classList.remove("hidden");
  }
  refreshHome();
  if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
