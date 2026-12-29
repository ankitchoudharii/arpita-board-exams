/* For Arpita ♥ — NBSE Class 12 Commerce Board Exam Hub
   Clean vanilla JS SPA: hash router, async cached data, localStorage progress. */

"use strict";

/* ================= Config ================= */

const EXAM_SCHEDULE = [
  { id: "english", name: "English Core", date: "2027-02-10T09:00:00+05:30", end: "2027-02-10T12:00:00+05:30", day: "Wed", shortDate: "10 Feb", gap: "First exam" },
  { id: "alternative-english", name: "Alternative English", date: "2027-02-12T09:00:00+05:30", end: "2027-02-12T12:00:00+05:30", day: "Fri", shortDate: "12 Feb", gap: "1d gap" },
  { id: "accountancy", name: "Accountancy", date: "2027-02-15T09:00:00+05:30", end: "2027-02-15T12:00:00+05:30", day: "Mon", shortDate: "15 Feb", gap: "2d gap" },
  { id: "entrepreneurship", name: "Entrepreneurship", date: "2027-02-17T09:00:00+05:30", end: "2027-02-17T12:00:00+05:30", day: "Wed", shortDate: "17 Feb", gap: "1d gap" },
  { id: "business-studies", name: "Business Studies", date: "2027-02-19T09:00:00+05:30", end: "2027-02-19T12:00:00+05:30", day: "Fri", shortDate: "19 Feb", gap: "1d gap" },
  { id: "economics", name: "Economics", date: "2027-02-22T09:00:00+05:30", end: "2027-02-22T12:00:00+05:30", day: "Mon", shortDate: "22 Feb", gap: "2d gap" },
];

const examBySubject = (id) => EXAM_SCHEDULE.find((e) => e.id === id) || null;
const getNextExam = (now = Date.now()) => EXAM_SCHEDULE.find((e) => new Date(e.end).getTime() > now) || null;

const SUBJECT_META = [
  { id: "accountancy", name: "Accountancy", icon: "📒", marks: "70 + 30 internal" },
  { id: "business-studies", name: "Business Studies", icon: "👔", marks: "80 marks" },
  { id: "economics", name: "Economics", icon: "📈", marks: "80 marks" },
  { id: "english", name: "English Core", icon: "📚", marks: "80 + 20 internal" },
  { id: "alternative-english", name: "Alternative English", icon: "📖", marks: "80 + 20 internal" },
  { id: "entrepreneurship", name: "Entrepreneurship", icon: "🚀", marks: "70 + 30 internal" },
];

const MOCK_DURATIONS = {
  accountancy: 180,
  "business-studies": 180,
  economics: 180,
  english: 180,
  "alternative-english": 180,
  entrepreneurship: 180,
};

const STORE_KEY = "arpita_board_hub_v1";
const THEME_KEY = "arpita_theme";

const app = document.getElementById("app");
const bottomNav = document.getElementById("bottomnav");
const fabEl = document.getElementById("reviseFab");
const toastEl = document.getElementById("toast");

let mockState = null;
let toastTimer = null;

/* ================= Utilities ================= */

const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const $ = (sel, el = document) => (el ? el.querySelector(sel) : null);
const $$ = (sel, el = document) => (el ? [...el.querySelectorAll(sel)] : []);

function shuffle(arr) {
  const a = [...(arr || [])];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function fmtTime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function fmtDurationLabel(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}:${String(m).padStart(2, "0")}:00`;
}

function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2400);
}

function animateMount() {
  if (!app) return;
  app.classList.remove("view-enter");
  void app.offsetWidth;
  app.classList.add("view-enter");
}

function clearMockTimer() {
  if (mockState?.timer) {
    clearInterval(mockState.timer);
    mockState.timer = null;
  }
}

function removeConfirmBar() {
  const existing = document.getElementById("confirmBar");
  if (existing) existing.remove();
}

function showConfirmBar(message, onConfirm, confirmLabel = "Confirm") {
  removeConfirmBar();
  const bar = document.createElement("div");
  bar.id = "confirmBar";
  bar.className = "confirm-bar";
  bar.innerHTML = `
    <p>${esc(message)}</p>
    <div class="confirm-actions">
      <button type="button" class="btn ghost" id="confirmCancel">Cancel</button>
      <button type="button" class="btn primary" id="confirmOk">${esc(confirmLabel)}</button>
    </div>`;
  document.body.appendChild(bar);
  $("#confirmCancel", bar).onclick = removeConfirmBar;
  $("#confirmOk", bar).onclick = () => {
    removeConfirmBar();
    onConfirm();
  };
}

/* ================= Theme ================= */

function getEffectiveTheme() {
  const saved = document.documentElement.getAttribute("data-theme");
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function toggleTheme() {
  const next = getEffectiveTheme() === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {}
  const btn = document.getElementById("themeToggle");
  if (btn) {
    btn.textContent = next === "dark" ? "☀️" : "🌙";
    btn.setAttribute("aria-label", next === "dark" ? "Switch to light mode" : "Switch to dark mode");
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute("content", next === "dark" ? "#141110" : "#9d2e5d");
}

function wireThemeButton() {
  const btn = document.getElementById("themeToggle");
  if (!btn) return;
  const cur = getEffectiveTheme();
  btn.textContent = cur === "dark" ? "☀️" : "🌙";
  btn.setAttribute("aria-label", cur === "dark" ? "Switch to light mode" : "Switch to dark mode");
  btn.onclick = toggleTheme;
}

/* ================= Progress Store ================= */

function loadStore() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveStore(s) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(s));
  } catch {}
}

function touchStreak() {
  const s = loadStore();
  const today = new Date().toDateString();
  const st = s.streak || { last: null, count: 0 };
  if (st.last !== today) {
    const yest = new Date(Date.now() - 86400000).toDateString();
    st.count = st.last === yest ? st.count + 1 : 1;
    st.last = today;
    s.streak = st;
    saveStore(s);
  }
  return st.count;
}

const progress = {
  isRevised(subjId, chId) {
    return (loadStore().revised?.[subjId] || []).includes(chId);
  },
  toggleRevised(subjId, chId) {
    const s = loadStore();
    s.revised = s.revised || {};
    const list = s.revised[subjId] || (s.revised[subjId] = []);
    const i = list.indexOf(chId);
    if (i >= 0) list.splice(i, 1);
    else list.push(chId);
    saveStore(s);
    return i < 0;
  },
  setAllRevised(subjId, chIds, markDone) {
    const s = loadStore();
    s.revised = s.revised || {};
    s.revised[subjId] = markDone ? [...new Set(chIds)] : [];
    saveStore(s);
  },
  bestQuiz(subjId, chId) {
    const val = loadStore().quizzes?.[subjId]?.[chId]?.best;
    return typeof val === "number" ? val : null;
  },
  saveQuiz(subjId, chId, pct) {
    const s = loadStore();
    s.quizzes = s.quizzes || {};
    s.quizzes[subjId] = s.quizzes[subjId] || {};
    const cur = s.quizzes[subjId][chId] || { best: 0, attempts: 0 };
    cur.best = Math.max(cur.best, pct);
    cur.attempts += 1;
    s.quizzes[subjId][chId] = cur;
    saveStore(s);
  },
  addMock(mock) {
    const s = loadStore();
    (s.mocks = s.mocks || []).unshift({ ...mock, date: new Date().toISOString() });
    s.mocks = s.mocks.slice(0, 30);
    saveStore(s);
  },
  mocks() {
    return loadStore().mocks || [];
  },
  setLastVisited(entry) {
    const s = loadStore();
    s.lastVisited = entry;
    saveStore(s);
  },
  lastVisited() {
    return loadStore().lastVisited || null;
  },
};

/* ================= Data Loading ================= */

const dataCache = {};

async function loadManifest() {
  if (dataCache.__manifest) return dataCache.__manifest;
  try {
    const r = await fetch("data/manifest.json");
    if (!r.ok) throw new Error("manifest missing");
    dataCache.__manifest = await r.json();
  } catch {
    dataCache.__manifest = SUBJECT_META.map((m) => ({ ...m, file: `${m.id}.json` }));
  }
  return dataCache.__manifest;
}

async function loadSubject(id) {
  if (dataCache[id]) return dataCache[id];
  const r = await fetch(`data/${id}.json`);
  if (!r.ok) throw new Error(`Could not load ${id}`);
  dataCache[id] = await r.json();
  return dataCache[id];
}

async function loadAllSubjects(manifest) {
  const entries = await Promise.all(
    manifest.map(async (m) => {
      try {
        const data = await loadSubject(m.id);
        return [m.id, data];
      } catch {
        return [m.id, null];
      }
    })
  );
  return Object.fromEntries(entries);
}

function subjectName(subjId, manifest, loadedMap) {
  return (
    loadedMap?.[subjId]?.displayName ||
    manifest?.find((m) => m.id === subjId)?.name ||
    SUBJECT_META.find((m) => m.id === subjId)?.name ||
    subjId
  );
}

/* ================= Navigation & FAB ================= */

function setNav(active, focusMode = false) {
  document.body.classList.toggle("focus-mode", focusMode);
  if (bottomNav) {
    bottomNav.hidden = focusMode;
    $$("#bottomnav a").forEach((a) => a.classList.toggle("active", a.dataset.nav === active));
  }
}

function hideFab() {
  if (!fabEl) return;
  fabEl.hidden = true;
  fabEl.onclick = null;
  fabEl.classList.remove("done");
}

function showSubjectFab(subjId, chapterIds, allDone) {
  if (!fabEl || !chapterIds.length) return hideFab();
  fabEl.hidden = false;
  fabEl.classList.toggle("done", allDone);
  fabEl.textContent = allDone ? "📗 All revised" : "✅ Mark all revised";
  fabEl.onclick = () => {
    const nextState = !allDone;
    progress.setAllRevised(subjId, chapterIds, nextState);
    showToast(nextState ? "All chapters marked revised!" : "Revision marks cleared");
    viewSubject(subjId);
  };
}

/* ================= Shared UI Components ================= */

function headerHTML(sub) {
  const isDark = getEffectiveTheme() === "dark";
  return `<header class="app-header">
    <div class="header-brand">
      <div class="brand-mark" aria-hidden="true">💌</div>
      <div style="min-width:0">
        <h1>For Arpita</h1>
        <div class="tagline">${esc(sub || "NBSE Class 12 Commerce · Board Exam Hub")}</div>
      </div>
    </div>
    <button type="button" class="theme-btn" id="themeToggle" aria-label="${isDark ? "Switch to light mode" : "Switch to dark mode"}">${isDark ? "☀️" : "🌙"}</button>
  </header>`;
}

function countdownHTML(streak = 0) {
  const now = Date.now();
  const nextExam = getNextExam(now);
  const streakPill = streak > 0 ? `<span class="streak-pill">🔥 ${streak}-day streak</span>` : "";
  if (!nextExam) {
    return `<section class="countdown-card">
      <div class="cd-top">
        <div class="cd-label">NBSE HSSLC 2027</div>
        ${streakPill}
      </div>
      <div class="cd-num" style="font-size:1.5rem">All 6 exams done — proud of you, Arpita! 🎓</div>
    </section>`;
  }
  const targetMs = new Date(nextExam.date).getTime();
  const diff = Math.max(0, targetMs - now);
  const inExam = diff === 0;
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  const isFirst = nextExam.id === EXAM_SCHEDULE[0].id;
  const label = inExam
    ? `${nextExam.name} in progress · You've got this!`
    : isFirst
      ? `NBSE HSSLC 2027 begins in · ${nextExam.name}`
      : `Next exam in · ${nextExam.name}`;
  return `<section class="countdown-card" aria-label="Exam countdown">
    <div class="cd-top">
      <div class="cd-label">${esc(label)}</div>
      ${streakPill}
    </div>
    <div class="cd-digits">
      <div class="cd-unit"><div class="cd-num" data-cd="d">${d}</div><div class="cd-cap">days</div></div>
      <div class="cd-unit"><div class="cd-num" data-cd="h">${String(h).padStart(2, "0")}</div><div class="cd-cap">hrs</div></div>
      <div class="cd-unit"><div class="cd-num" data-cd="m">${String(m).padStart(2, "0")}</div><div class="cd-cap">min</div></div>
      <div class="cd-unit"><div class="cd-num" data-cd="s">${String(s).padStart(2, "0")}</div><div class="cd-cap">sec</div></div>
    </div>
    <div class="cd-note">Official NBSE Routine (Notif. 94/2026) · ${esc(nextExam.day)}, ${esc(nextExam.shortDate)} 2027 · 9 AM – 12 Noon</div>
  </section>`;
}

function timetableHTML() {
  const now = Date.now();
  const nextExam = getNextExam(now);
  const rows = EXAM_SCHEDULE.map((e) => {
    const startMs = new Date(e.date).getTime();
    const endMs = new Date(e.end).getTime();
    const isDone = now >= endMs;
    const isNext = nextExam && nextExam.id === e.id;
    const daysLeft = Math.max(0, Math.ceil((startMs - now) / 86400000));
    const statusText = isDone ? "Done ✓" : now >= startMs ? "Today!" : daysLeft === 1 ? "Tomorrow" : `${daysLeft}d left`;
    return `<a class="tt-row${isNext ? " next" : ""}${isDone ? " done" : ""}" href="#/subject/${esc(e.id)}">
      <div class="tt-date">
        <span class="tt-day">${esc(e.day)}</span>
        <strong>${esc(e.shortDate)}</strong>
      </div>
      <div class="tt-info">
        <div class="tt-name">${esc(e.name)}</div>
        <div class="tt-sub">9:00 AM – 12:00 Noon · <span class="tt-gap">${esc(e.gap)}</span></div>
      </div>
      <div class="tt-left">${esc(statusText)}</div>
    </a>`;
  }).join("");
  return `<section class="card timetable-card" aria-label="Official NBSE 2027 Exam Timetable">
    <div class="tt-head">
      <h2>📅 Exam Timetable · Feb 2027</h2>
      <span class="badge">Notif. 94/2026</span>
    </div>
    <div class="tt-list">${rows}</div>
  </section>`;
}

function startCountdownTicker() {
  clearInterval(window.__cdTimer);
  window.__cdTimer = setInterval(() => {
    const dEl = $('[data-cd="d"]');
    const hEl = $('[data-cd="h"]');
    const mEl = $('[data-cd="m"]');
    const sEl = $('[data-cd="s"]');
    const nextExam = getNextExam(Date.now());
    if (!dEl || !hEl || !mEl || !sEl || !nextExam) {
      clearInterval(window.__cdTimer);
      window.__cdTimer = null;
      return;
    }
    const diff = Math.max(0, new Date(nextExam.date).getTime() - Date.now());
    dEl.textContent = Math.floor(diff / 86400000);
    hEl.textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, "0");
    mEl.textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
    sEl.textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
  }, 1000);
}

function footerHTML() {
  return `<footer class="love-footer">made with <span class="heart">♥</span> for Arpita — go ace those boards</footer>`;
}

function chapterStats(ch) {
  const pyq = (ch.pyqs || []).length;
  const rep = (ch.repeated || []).length;
  const exp = (ch.expected || []).length;
  const mcq = (ch.mcqs || []).length;
  const cov = ch.coverage?.topicsInSyllabus
    ? Math.round((100 * (ch.coverage.topicsWithQuestions || 0)) / ch.coverage.topicsInSyllabus)
    : null;
  return { pyq, rep, exp, mcq, cov };
}

function readinessVerdict(pct) {
  if (pct >= 90) return "Board-Ready Star! 🌟";
  if (pct >= 65) return "Strong Momentum! 💪";
  if (pct >= 30) return "Steady Progress 📈";
  if (pct > 0) return "Great Start! Keep Going ✨";
  return "Ready to Begin? 💌";
}

/* ================= View: Home ================= */

async function viewHome() {
  setNav("home");
  hideFab();
  const manifest = await loadManifest();
  const loaded = await loadAllSubjects(manifest);
  const store = loadStore();
  const streak = touchStreak();

  let totalCh = 0;
  let totalRev = 0;
  let totalPyq = 0;
  let totalMcq = 0;
  let cards = "";
  let recommended = null;

  for (const m of manifest) {
    const data = loaded[m.id];
    const chapters = data?.chapters || [];
    const revIds = store.revised?.[m.id] || [];
    const revised = chapters.filter((c) => revIds.includes(c.id)).length;
    const pyqCount = chapters.reduce((n, c) => n + (c.pyqs || []).length, 0);
    const mcqCount = chapters.reduce((n, c) => n + (c.mcqs || []).length, 0);
    const pct = chapters.length ? Math.round((100 * revised) / chapters.length) : 0;

    totalCh += chapters.length;
    totalRev += revised;
    totalPyq += pyqCount;
    totalMcq += mcqCount;

    if (!recommended && revised < chapters.length) {
      const nextCh = chapters.find((c) => !revIds.includes(c.id));
      if (nextCh) {
        recommended = {
          href: `#/subject/${m.id}/ch/${nextCh.id}/notes`,
          label: "Up next",
          title: `${data?.displayName || m.name}: ${nextCh.name}`,
          cta: "Start →",
        };
      }
    }

    const examInfo = examBySubject(m.id);
    cards += `<a class="subject-card" data-subject="${esc(m.id)}" href="#/subject/${esc(m.id)}">
      <div class="sc-top">
        <div class="sc-icon" aria-hidden="true">${m.icon}</div>
        <div class="sc-head-text">
          <div class="sc-name">${esc(data?.displayName || m.name)}</div>
          <div class="sc-marks">${esc(m.marks)} · ${chapters.length} ch</div>
        </div>
      </div>
      <div class="sc-meta-pills">
        ${examInfo ? `<span class="sc-pill">📅 ${esc(examInfo.shortDate)}</span>` : ""}
        <span class="sc-pill">📝 ${pyqCount} PYQs</span>
        <span class="sc-pill">🎯 ${mcqCount} MCQs</span>
      </div>
      <div class="sc-bar"><span style="width:${pct}%"></span></div>
      <div class="sc-foot">
        <span>${revised}/${chapters.length} revised</span>
        <strong>${pct}%</strong>
      </div>
    </a>`;
  }

  const overallPct = totalCh ? Math.round((100 * totalRev) / totalCh) : 0;
  const ringR = 27;
  const ringCirc = 2 * Math.PI * ringR;
  const ringOffset = ringCirc * (1 - overallPct / 100);

  const last = progress.lastVisited();
  const nba = last
    ? { href: last.href, label: "Continue where you left off", title: last.title, cta: "Resume →" }
    : recommended || { href: "#/subjects", label: "Explore your library", title: "All 6 Commerce subjects ready", cta: "Open →" };

  if (!app) return;
  app.innerHTML = `
    ${headerHTML("NBSE Class 12 Commerce · Board Exam Hub")}
    ${countdownHTML(streak)}

    <section class="readiness-card" aria-label="Overall readiness">
      <div class="readiness-row">
        <div class="mini-ring" aria-hidden="true">
          <svg viewBox="0 0 68 68">
            <circle class="ring-bg" cx="34" cy="34" r="${ringR}"></circle>
            <circle class="ring-fill" cx="34" cy="34" r="${ringR}"
              stroke-dasharray="${ringCirc.toFixed(2)}"
              stroke-dashoffset="${ringOffset.toFixed(2)}"></circle>
          </svg>
          <div class="ring-val">${overallPct}%</div>
        </div>
        <div class="readiness-info">
          <div class="readiness-title">${readinessVerdict(overallPct)}</div>
          <div class="readiness-sub">${totalRev} of ${totalCh} chapters revised across ${manifest.length} subjects. One focused chapter at a time!</div>
        </div>
      </div>
      <div class="nba-bar">
        <div class="nba-text">
          <span>${esc(nba.label)}</span>
          <b>${esc(nba.title)}</b>
        </div>
        <a class="btn primary sm" href="${esc(nba.href)}">${esc(nba.cta)}</a>
      </div>
    </section>

    <div class="home-metrics">
      <div class="hm-tile"><div class="hm-num">${totalCh}</div><div class="hm-lbl">Chapters</div></div>
      <div class="hm-tile"><div class="hm-num">${totalPyq}</div><div class="hm-lbl">Official PYQs</div></div>
      <div class="hm-tile"><div class="hm-num">${totalMcq}</div><div class="hm-lbl">MCQs</div></div>
    </div>

    ${timetableHTML()}

    <div class="section-heading">
      <h2>Your Subjects</h2>
      <a class="muted-link" href="#/subjects">View all →</a>
    </div>
    <div class="grid-2">${cards}</div>
    ${footerHTML()}`;

  wireThemeButton();
  animateMount();
  startCountdownTicker();
}

/* ================= View: Subjects ================= */

async function viewSubjects() {
  setNav("subjects");
  hideFab();
  const manifest = await loadManifest();
  const loaded = await loadAllSubjects(manifest);
  const store = loadStore();

  let rows = "";
  for (const m of manifest) {
    const data = loaded[m.id];
    const chapters = data?.chapters || [];
    const revIds = store.revised?.[m.id] || [];
    const revised = chapters.filter((c) => revIds.includes(c.id)).length;
    const pct = chapters.length ? Math.round((100 * revised) / chapters.length) : 0;
    const pyqCount = chapters.reduce((n, c) => n + (c.pyqs || []).length, 0);
    const repCount = chapters.reduce((n, c) => n + (c.repeated || []).length, 0);
    const expCount = chapters.reduce((n, c) => n + (c.expected || []).length, 0);
    const mcqCount = chapters.reduce((n, c) => n + (c.mcqs || []).length, 0);

    rows += `<div class="subject-card subject-card-wide" data-subject="${esc(m.id)}">
      <a href="#/subject/${esc(m.id)}" style="display:flex;flex-direction:column;gap:10px">
        <div class="sc-top">
          <div class="sc-icon" aria-hidden="true">${m.icon}</div>
          <div class="sc-head-text">
            <div class="sc-name">${esc(data?.displayName || m.name)}</div>
            <div class="sc-marks">${esc(m.marks)} · ${chapters.length} chapters · ${revised} revised</div>
          </div>
          <strong style="color:var(--subj-color);font-variant-numeric:tabular-nums">${pct}%</strong>
        </div>
        <div class="sc-meta-pills">
          ${examBySubject(m.id) ? `<span class="sc-pill">📅 ${esc(examBySubject(m.id).day)}, ${esc(examBySubject(m.id).shortDate)} · ${esc(examBySubject(m.id).gap)}</span>` : ""}
          <span class="sc-pill">📝 ${pyqCount} PYQs</span>
          <span class="sc-pill">🔁 ${repCount} repeated</span>
          <span class="sc-pill">⭐ ${expCount} expected</span>
          <span class="sc-pill">🎯 ${mcqCount} MCQs</span>
        </div>
        <div class="sc-bar"><span style="width:${pct}%"></span></div>
      </a>
      <div class="sc-wide-actions">
        <a class="btn ghost sm" style="flex:1" href="#/subject/${esc(m.id)}">📖 Chapters</a>
        <a class="btn primary sm" style="flex:1" href="#/subject/${esc(m.id)}/mock">🎯 Mock Test</a>
      </div>
    </div>`;
  }

  if (!app) return;
  app.innerHTML = `
    ${headerHTML("All 6 Commerce Subjects")}
    <div class="subject-list">${rows}</div>
    ${footerHTML()}`;

  wireThemeButton();
  animateMount();
}

/* ================= View: Subject ================= */

async function viewSubject(subjId) {
  setNav("subjects");
  let data;
  try {
    data = await loadSubject(subjId);
  } catch {
    hideFab();
    if (!app) return;
    app.innerHTML = `
      ${headerHTML("Subject")}
      <div class="card">
        <h2>Coming soon 💛</h2>
        <p class="info-line" style="margin-bottom:12px">This subject's question bank could not be loaded.</p>
        <a class="btn ghost" href="#/">← Home</a>
      </div>`;
    wireThemeButton();
    return;
  }

  const chapters = data.chapters || [];
  const revisedList = loadStore().revised?.[subjId] || [];
  const chIds = chapters.map((c) => c.id);
  const revisedCount = chapters.filter((c) => revisedList.includes(c.id)).length;
  const pct = chapters.length ? Math.round((100 * revisedCount) / chapters.length) : 0;
  const allDone = chapters.length > 0 && revisedCount === chapters.length;

  let rows = "";
  chapters.forEach((ch, i) => {
    const st = chapterStats(ch);
    const read = revisedList.includes(ch.id);
    const best = progress.bestQuiz(subjId, ch.id);
    rows += `<a class="chapter-row ${read ? "read" : ""}" data-search="${esc(ch.name.toLowerCase())}" href="#/subject/${esc(subjId)}/ch/${esc(ch.id)}/notes">
      <div class="ch-num">${read ? "✓" : i + 1}</div>
      <div class="ch-main">
        <div class="ch-name">${esc(ch.name)}</div>
        <div class="ch-meta">
          ${ch.weightage ? `<span>${esc(ch.weightage)}m</span>` : ""}
          <span>${st.pyq} PYQs</span>
          ${st.rep ? `<span>${st.rep} rep</span>` : ""}
          ${st.exp ? `<span>${st.exp} exp</span>` : ""}
          ${st.mcq ? `<span>${st.mcq} MCQs</span>` : ""}
          ${st.cov != null ? `<span class="pct-badge">${st.cov}% covered</span>` : ""}
          ${best != null ? `<span class="quiz-badge">Quiz ${best}%</span>` : ""}
        </div>
      </div>
      <div class="ch-right" aria-hidden="true">›</div>
    </a>`;
  });

  const legacyRows = (data.legacySyllabus || [])
    .map(
      (ch) => `<a class="chapter-row legacy" href="#/subject/${esc(subjId)}/ch/${esc(ch.id)}/pyq">
        <div class="ch-num">🕰</div>
        <div class="ch-main">
          <div class="ch-name">${esc(ch.name)}</div>
          <div class="ch-meta"><span>${(ch.pyqs || []).length} archived PYQs · removed from 2026/2027 syllabus</span></div>
        </div>
        <div class="ch-right" aria-hidden="true">›</div>
      </a>`
    )
    .join("");

  const pattern = data.examPattern || {};
  const theory = pattern.theoryMarks || pattern.externalMarks;
  const metaIcon = SUBJECT_META.find((m) => m.id === subjId)?.icon || "";

  if (!app) return;
  app.innerHTML = `
    <div data-subject="${esc(subjId)}">
      <div class="breadcrumb"><a href="#/">Home</a> / <a href="#/subjects">Subjects</a> / <span>${esc(data.displayName || subjId)}</span></div>
      <div class="page-hero">
        <div class="page-title">${metaIcon} ${esc(data.displayName || subjId)}</div>
        <div class="page-sub">${esc(data.medium || "English medium")} · ${esc(pattern.duration || "3 hours")}${theory ? ` · ${esc(theory)} marks` : ""}${examBySubject(subjId) ? ` · 📅 ${esc(examBySubject(subjId).day)}, ${esc(examBySubject(subjId).shortDate)} 2027 (9 AM–12 PM)` : ""}</div>
        <div class="sc-bar" style="margin-top:12px"><span style="width:${pct}%"></span></div>
        <div class="sc-foot" style="margin-top:6px">
          <span>${revisedCount}/${chapters.length} chapters revised</span>
          <strong>${pct}%</strong>
        </div>
      </div>

      ${pattern.structure || data.syllabusEvolution ? `
      <div class="card">
        <h2>📋 Paper Pattern (Blueprint 2027)</h2>
        ${pattern.structure ? `<p class="info-line">${esc(pattern.structure)}</p>` : ""}
        ${data.syllabusEvolution ? `<p class="info-line" style="margin-top:8px">ℹ️ ${esc(data.syllabusEvolution)}</p>` : ""}
      </div>` : ""}

      <div class="section-heading">
        <h2>📖 Chapters (${chapters.length})</h2>
        <a class="muted-link" href="#/subject/${esc(subjId)}/mock">Mock Test →</a>
      </div>

      ${chapters.length > 5 ? `
      <div class="search-wrap">
        <span class="search-ico" aria-hidden="true">🔍</span>
        <input type="search" class="search-input" id="chSearch" placeholder="Filter chapters…">
      </div>` : ""}

      <div class="chapter-list" id="chList">${rows || `<div class="empty-note">No chapters yet.</div>`}</div>

      ${legacyRows ? `
      <div class="card" style="margin-top:16px">
        <h2>🕰 Legacy Syllabus (Archive)</h2>
        <p class="info-line" style="margin-bottom:10px">Appeared in older papers, <b>not</b> in the 2027 syllabus — kept for reference only.</p>
        <div class="chapter-list">${legacyRows}</div>
      </div>` : ""}

      <a class="btn primary block" style="margin-top:18px" href="#/subject/${esc(subjId)}/mock">🎯 Take Full Mock Test</a>
    </div>
    ${footerHTML()}`;

  showSubjectFab(subjId, chIds, allDone);

  const search = $("#chSearch");
  if (search) {
    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      $$("#chList .chapter-row").forEach((row) => {
        row.style.display = !q || (row.dataset.search || "").includes(q) ? "" : "none";
      });
    });
  }

  animateMount();
}

/* ================= View: Chapter ================= */

const VALID_TABS = new Set(["notes", "pyq", "rep", "exp", "mcq"]);

async function viewChapter(subjId, chId, requestedTab = "notes") {
  setNav("subjects");
  hideFab();
  const tab = VALID_TABS.has(requestedTab) ? requestedTab : "notes";

  let data, ch;
  try {
    data = await loadSubject(subjId);
    ch =
      (data.chapters || []).find((c) => c.id === chId) ||
      (data.legacySyllabus || []).find((c) => c.id === chId);
  } catch {
    if (!app) return;
    app.innerHTML = `<div class="card"><p class="info-line">Could not load chapter.</p><a class="btn ghost" style="margin-top:10px" href="#/subject/${esc(subjId)}">← Back</a></div>`;
    return;
  }
  if (!ch) {
    if (!app) return;
    app.innerHTML = `<div class="card"><p class="info-line">Chapter not found.</p><a class="btn ghost" style="margin-top:10px" href="#/subject/${esc(subjId)}">← Back</a></div>`;
    return;
  }

  progress.setLastVisited({
    href: `#/subject/${subjId}/ch/${ch.id}/${tab}`,
    title: `${data.displayName || subjId}: ${ch.name}`,
  });

  const tabs = [
    ["notes", "📝 Notes"],
    ["pyq", `🗂 PYQs (${(ch.pyqs || []).length})`],
    ["rep", `🔁 Repeated (${(ch.repeated || []).length})`],
    ["exp", `⭐ Expected (${(ch.expected || []).length})`],
    ["mcq", `🎯 MCQs (${(ch.mcqs || []).length})`],
  ];

  const read = progress.isRevised(subjId, chId);
  const tabbar = tabs
    .map(
      ([id, label]) =>
        `<a class="tab ${tab === id ? "active" : ""}" href="#/subject/${esc(subjId)}/ch/${esc(chId)}/${id}">${label}</a>`
    )
    .join("");

  let body = "";
  if (tab === "notes") body = renderNotes(ch);
  else if (tab === "pyq") body = renderPYQs(ch);
  else if (tab === "rep") body = renderRepeating(ch);
  else if (tab === "exp") body = renderExpected(ch);
  else body = renderMCQZone(subjId, ch);

  if (!app) return;
  app.innerHTML = `
    <div data-subject="${esc(subjId)}">
      <div class="breadcrumb"><a href="#/">Home</a> / <a href="#/subject/${esc(subjId)}">${esc(data.displayName || subjId)}</a> / <span>${esc(ch.name)}</span></div>
      <div class="page-hero">
        <div class="page-title">${esc(ch.name)}</div>
        <div class="page-sub">${ch.weightage ? `${esc(ch.weightage)} marks · ` : ""}${(ch.syllabusTopics || []).length} syllabus topics${ch.kind ? ` · ${esc(ch.kind)}` : ""}</div>
      </div>

      <div class="tabs" role="tablist">${tabbar}</div>
      <div id="tabbody">${body}</div>

      <div style="margin-top:16px">
        <button type="button" class="btn ${read ? "ghost" : "green"} block" id="revToggle">${read ? "📗 Revised — tap to unmark" : "✅ Mark chapter as revised"}</button>
      </div>
    </div>
    ${footerHTML()}`;

  const revBtn = $("#revToggle");
  if (revBtn) {
    revBtn.onclick = () => {
      const nowRead = progress.toggleRevised(subjId, chId);
      showToast(nowRead ? "Chapter marked revised! 📗" : "Marked as not revised");
      viewChapter(subjId, chId, tab);
    };
  }

  wireRevealButtons();
  $$("#yearChips .chip").forEach((chip) => {
    chip.onclick = () => {
      $$("#yearChips .chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const y = chip.dataset.year;
      $$(".pyq-item").forEach((it) => {
        it.style.display = y === "all" || String(it.dataset.year) === y ? "" : "none";
      });
    };
  });

  if (tab === "mcq") initMCQQuiz(subjId, ch);
  animateMount();
}

function renderNotes(ch) {
  const notes = ch.notes || [];
  if (!notes.length) {
    return `<div class="card"><div class="empty-note">Notes for this chapter are being prepared. 🛠</div></div>`;
  }
  return notes
    .map((n) => {
      let inner = "";
      if (n.points?.length) {
        inner += `<ul>${n.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`;
      }
      if (n.formulas?.length) {
        inner += n.formulas.map((f) => `<div class="formula-box">${esc(f)}</div>`).join("");
      }
      if (n.examples?.length) {
        inner += n.examples
          .map(
            (e) => `<div class="example-box">
              <div class="ex-title">✏️ ${esc(e.title)}</div>
              <div class="ex-body">${esc(e.problem)}\n\n<b>Solution:</b>\n${esc(e.solution)}</div>
            </div>`
          )
          .join("");
      }
      return `<div class="card note-section"><h4>${esc(n.section)}</h4>${inner}</div>`;
    })
    .join("");
}

function qaBlock(q, opts = {}) {
  const qText = q.question || q.topic || "";
  const note = q.pattern || q.note || "";
  const badges = [
    q.year ? `<span class="badge year">${esc(q.year)}</span>` : "",
    q.type ? `<span class="badge ${String(q.type).startsWith("MCQ") ? "mcq" : "pyq"}">${esc(q.type)}</span>` : "",
    q.marks ? `<span class="badge marks">${esc(q.marks)} mark${Number(q.marks) > 1 ? "s" : ""}</span>` : "",
    opts.extraBadges || "",
  ].join("");

  const answerId = `ans-${Math.random().toString(36).slice(2, 9)}`;
  const answer = q.answer
    ? `<div class="qa-answer-wrap">
        <button type="button" class="reveal-btn" data-target="${answerId}">👀 Show answer</button>
        <div class="qa-answer" id="${answerId}">
          <div class="ans-label">Model answer</div>${esc(q.answer)}
        </div>
      </div>`
    : "";

  const rationale = q.rationale
    ? `<div class="qa-src">💡 Why expected: ${esc(q.rationale)}${q.confidence ? ` · confidence: <b>${esc(q.confidence)}</b>` : ""}</div>`
    : "";

  const years = q.years?.length
    ? `<div class="qa-src">🔁 Asked in: ${q.years.map(esc).join(", ")}${note ? ` — ${esc(note)}` : ""}</div>`
    : note
    ? `<div class="qa-src">${esc(note)}</div>`
    : "";

  const src = q.source && q.source !== "official" ? `<div class="qa-src">Source: ${esc(q.source)}</div>` : "";
  const passage = q.passage ? `<div class="qa-passage">${esc(q.passage)}</div>` : "";

  return `<article class="qa">
    ${badges ? `<div class="qa-head">${badges}</div>` : ""}
    ${passage}
    <div class="qa-q">${esc(qText)}</div>
    ${answer}${rationale}${years}${src}
  </article>`;
}

function renderPYQs(ch) {
  const pyqs = ch.pyqs || [];
  if (!pyqs.length) {
    return `<div class="card"><div class="empty-note">No PYQs mapped to this chapter yet.</div></div>`;
  }
  const years = [...new Set(pyqs.map((q) => q.year))].filter(Boolean).sort();
  const items = pyqs.map((q) => `<div class="pyq-item" data-year="${esc(q.year ?? "")}">${qaBlock(q)}</div>`).join("");
  return `<div class="chipbar" id="yearChips">
      <button type="button" class="chip active" data-year="all">All (${pyqs.length})</button>
      ${years.map((y) => `<button type="button" class="chip" data-year="${esc(y)}">${esc(y)}</button>`).join("")}
    </div>
    <div id="pyqList">${items}</div>`;
}

function renderRepeating(ch) {
  const rep = ch.repeated || [];
  if (!rep.length) {
    return `<div class="card"><div class="empty-note">No questions flagged as repeated yet for this chapter.</div></div>`;
  }
  return rep.map((q) => qaBlock(q, { extraBadges: `<span class="badge rep">repeated</span>` })).join("");
}

function renderExpected(ch) {
  const exp = ch.expected || [];
  if (!exp.length) {
    return `<div class="card"><div class="empty-note">No expected questions for this chapter yet.</div></div>`;
  }
  return (
    `<div class="card card-callout-primary">
      <p class="info-line">⭐ <b>Expected 2027 questions</b> are predicted from the official NBSE blueprint weightage and past PYQ patterns. They are practice predictions — not leaked papers.</p>
    </div>` +
    exp.map((q) => qaBlock(q, { extraBadges: `<span class="badge exp">expected</span>` })).join("")
  );
}

function renderMCQZone(subjId, ch) {
  const mcqs = ch.mcqs || [];
  if (!mcqs.length) {
    return `<div class="card"><div class="empty-note">MCQ practice for this chapter is being prepared.</div></div>`;
  }
  const best = progress.bestQuiz(subjId, ch.id);
  return `<div class="card">
    <div class="quiz-head">
      <span>${mcqs.length} questions · 1 mark each</span>
      ${best != null ? `<span class="quiz-badge">Best: ${best}%</span>` : ""}
    </div>
    <div id="mcqArea"></div>
  </div>`;
}

function wireRevealButtons() {
  $$(".reveal-btn").forEach((btn) => {
    btn.onclick = () => {
      const el = document.getElementById(btn.dataset.target);
      if (!el) return;
      const showing = el.classList.toggle("show");
      btn.textContent = showing ? "🙈 Hide answer" : "👀 Show answer";
    };
  });
}

/* ================= MCQ Quiz Engine ================= */

function initMCQQuiz(subjId, ch) {
  const area = $("#mcqArea");
  if (!area) return;
  const letters = ["A", "B", "C", "D"];
  let questions = shuffle(ch.mcqs || []);
  let idx = 0;
  let score = 0;
  let mistakes = [];

  function renderQ() {
    const q = questions[idx];
    const opts = q.options || [];
    const progressPct = Math.round(((idx + 1) / questions.length) * 100);
    area.innerHTML = `
      <div class="quiz-head">
        <span>Question ${idx + 1} of ${questions.length}</span>
        <span>Score: <b>${score}</b></span>
      </div>
      <div class="quiz-track"><span style="width:${progressPct}%"></span></div>
      <div class="mcq-q">${esc(q.q)}</div>
      ${opts
        .map(
          (o, i) =>
            `<button type="button" class="mcq-opt" data-i="${i}"><span class="opt-letter">${letters[i] || i + 1}.</span><span>${esc(o)}</span></button>`
        )
        .join("")}
      <div class="mcq-expl" id="mcqExpl"></div>
      <button type="button" class="btn primary block" id="mcqNext" style="display:none">${idx === questions.length - 1 ? "See results 🎉" : "Next question →"}</button>`;

    $$(".mcq-opt", area).forEach((btn) => {
      btn.onclick = () => {
        if (btn.disabled) return;
        const chosen = Number(btn.dataset.i);
        const correct = q.answer;
        $$(".mcq-opt", area).forEach((b, i) => {
          b.disabled = true;
          if (i === correct) b.classList.add("correct");
          else if (i === chosen) b.classList.add("wrong");
        });
        if (chosen === correct) {
          score++;
        } else {
          mistakes.push({
            q: q.q,
            chosenText: `${letters[chosen] || ""}. ${opts[chosen] ?? ""}`,
            correctText: `${letters[correct] || ""}. ${opts[correct] ?? ""}`,
            explanation: q.explanation || "",
          });
        }
        const expl = $("#mcqExpl", area);
        if (expl) {
          expl.innerHTML = `${chosen === correct ? "✅ Correct! " : `❌ Not quite — answer is <b>${letters[correct] || ""}</b>. `}${esc(q.explanation || "")}`;
          expl.classList.add("show");
        }
        const nextBtn = $("#mcqNext", area);
        if (nextBtn) nextBtn.style.display = "flex";
        const scoreEl = $(".quiz-head span:last-child b", area);
        if (scoreEl) scoreEl.textContent = String(score);
      };
    });

    const nextBtn = $("#mcqNext", area);
    if (nextBtn) {
      nextBtn.onclick = () => {
        idx++;
        idx < questions.length ? renderQ() : renderResult();
      };
    }
  }

  function renderResult() {
    const prevBest = progress.bestQuiz(subjId, ch.id);
    const pct = Math.round((100 * score) / questions.length);
    progress.saveQuiz(subjId, ch.id, pct);
    const newBest = Math.max(prevBest ?? pct, pct);

    let perfClass = "performance-poor";
    let emoji = "💪";
    let message = "Keep practicing! Re-read the notes and give it another shot.";
    if (pct >= 90) {
      perfClass = "performance-excellent";
      emoji = "🌟";
      message = "Outstanding, Arpita! You've mastered this chapter.";
    } else if (pct >= 75) {
      perfClass = "performance-good";
      emoji = "🎯";
      message = "Great job! Review any missed questions to hit 100%.";
    } else if (pct >= 60) {
      perfClass = "performance-average";
      emoji = "📈";
      message = "Solid effort! Focus on the explanations and try again.";
    }

    let deltaText = "First attempt saved!";
    if (prevBest != null) {
      const diff = pct - prevBest;
      deltaText =
        diff > 0
          ? `📈 +${diff}% new personal best!`
          : diff === 0
          ? "🎯 Matched your best score!"
          : `Best stays ${prevBest}%`;
    }

    area.innerHTML = `
      <div class="score-banner ${perfClass}">
        <div class="score-emoji">${emoji}</div>
        <div class="score-num">${pct}%</div>
        <div class="score-sub">${score} / ${questions.length} correct</div>
        <div class="score-message">${message}</div>
        <div class="score-pills">
          <span class="badge pyq">${esc(deltaText)}</span>
          <span class="badge mcq">Best: ${newBest}%</span>
        </div>
      </div>
      <div class="quiz-actions">
        <button type="button" class="btn primary block" id="retryQuiz">🔁 Retry Quiz</button>
        ${mistakes.length ? `<button type="button" class="btn ghost block" id="reviewMistakes">📖 Review Mistakes (${mistakes.length})</button>` : ""}
      </div>`;

    $("#retryQuiz", area).onclick = () => {
      questions = shuffle(ch.mcqs || []);
      idx = 0;
      score = 0;
      mistakes = [];
      renderQ();
    };

    const reviewBtn = $("#reviewMistakes", area);
    if (reviewBtn) {
      reviewBtn.onclick = () => {
        area.innerHTML = `
          <h3 style="margin-bottom:4px">📖 Review Mistakes (${mistakes.length})</h3>
          <p class="info-line" style="margin-bottom:8px">Study these carefully — this is where marks are won.</p>
          <div class="review-list">
            ${mistakes
              .map(
                (m) => `<div class="review-item">
                  <div class="review-question">${esc(m.q)}</div>
                  <div class="review-line wrong">✗ Your pick: ${esc(m.chosenText)}</div>
                  <div class="review-line correct">✓ Correct: ${esc(m.correctText)}</div>
                  ${m.explanation ? `<div class="review-line expl">💡 ${esc(m.explanation)}</div>` : ""}
                </div>`
              )
              .join("")}
          </div>
          <button type="button" class="btn primary block" id="backToResults">← Back to Results</button>`;
        $("#backToResults", area).onclick = renderResult;
      };
    }
  }

  renderQ();
}

/* ================= View: Mock Test ================= */

async function viewMockSetup(subjId) {
  setNav("subjects");
  hideFab();
  let data;
  try {
    data = await loadSubject(subjId);
  } catch {
    if (!app) return;
    app.innerHTML = `<div class="card"><p class="info-line">Mock test unavailable — could not load subject.</p><a class="btn ghost" style="margin-top:10px" href="#/subject/${esc(subjId)}">← Back</a></div>`;
    return;
  }

  const displayName = data.displayName || subjId;
  const durationMin = MOCK_DURATIONS[subjId] || 180;
  const chapters = data.chapters || [];
  const counts = chapters.reduce(
    (a, c) => {
      a.pyq += (c.pyqs || []).length;
      a.mcq += (c.mcqs || []).length;
      a.rep += (c.repeated || []).length;
      a.exp += (c.expected || []).length;
      return a;
    },
    { pyq: 0, mcq: 0, rep: 0, exp: 0 }
  );

  if (!app) return;
  app.innerHTML = `
    <div data-subject="${esc(subjId)}">
      <div class="breadcrumb"><a href="#/">Home</a> / <a href="#/subject/${esc(subjId)}">${esc(displayName)}</a> / <span>Mock Test</span></div>
      <div class="page-hero">
        <div class="page-title">🎯 Full Mock Test — ${esc(displayName)}</div>
        <div class="page-sub">NBSE blueprint pattern · ${durationMin} minutes · zero distractions</div>
      </div>
      <div class="card">
        <h2>Question Pool Available</h2>
        <div class="sc-meta-pills" style="margin:8px 0 12px">
          <span class="sc-pill">📝 ${counts.pyq} PYQs</span>
          <span class="sc-pill">🔁 ${counts.rep} repeated</span>
          <span class="sc-pill">⭐ ${counts.exp} expected</span>
          <span class="sc-pill">🎯 ${counts.mcq} MCQs</span>
        </div>
        <p class="info-line">${esc(data.examPattern?.structure || "Structured per official NBSE blueprint.")}</p>
        <p class="info-line" style="margin-top:8px">MCQs are auto-graded. For written answers, type your points, reveal the model answer, and self-mark honestly.</p>
      </div>
      <button type="button" class="btn primary block" id="startMock">Start Mock Test (${fmtDurationLabel(durationMin)}) ⏱</button>
      <a class="btn ghost block" style="margin-top:10px" href="#/subject/${esc(subjId)}">← Back to Chapters</a>
    </div>
    ${footerHTML()}`;

  $("#startMock").onclick = () => startMock(subjId, data);
  animateMount();
}

function buildMockPaper(data) {
  const chapters = data.chapters || [];
  const pool = { mcq: [], written: [] };
  for (const ch of chapters) {
    for (const m of ch.mcqs || []) pool.mcq.push({ ...m, chapter: ch.name, marks: 1 });
    for (const q of ch.pyqs || []) {
      if (!String(q.type).startsWith("MCQ")) pool.written.push({ ...q, chapter: ch.name });
    }
    for (const q of ch.repeated || []) {
      if (q.question && q.answer) pool.written.push({ ...q, marks: q.marks || 4, chapter: ch.name, type: q.type || "SA-I" });
    }
    for (const q of ch.expected || []) {
      if (q.question && q.answer) pool.written.push({ ...q, marks: q.marks || 4, chapter: ch.name, type: q.type || "SA-I", source: q.source });
    }
  }

  const keyOf = (q) => q.q || q.question || "";
  const usedWritten = new Set();

  const shape = [
    { label: "Section A — MCQs", count: 10, kind: "mcq", marks: 1, filter: () => pool.mcq },
    { label: "Section B — Short Answer I", count: 8, kind: "written", marks: 2, filter: () => pool.written.filter((q) => (q.marks || 0) <= 2) },
    { label: "Section C — Short Answer II", count: 5, kind: "written", marks: 4, filter: () => pool.written.filter((q) => (q.marks || 0) >= 3 && (q.marks || 0) <= 4) },
    { label: "Section D — Long Answer I", count: 3, kind: "written", marks: 6, filter: () => pool.written.filter((q) => (q.marks || 0) >= 5 && (q.marks || 0) <= 6) },
    { label: "Section E — Long Answer II", count: 2, kind: "written", marks: 8, filter: () => pool.written.filter((q) => (q.marks || 0) >= 7) },
  ];

  const sections = [];
  for (const s of shape) {
    if (s.kind === "mcq") {
      const qs = shuffle(s.filter()).slice(0, s.count);
      if (qs.length) sections.push({ ...s, label: `${s.label} (${qs.length} × ${s.marks})`, questions: qs });
      continue;
    }
    const candidates = shuffle(s.filter().filter((q) => !usedWritten.has(keyOf(q))));
    let qs = candidates.slice(0, s.count);
    qs.forEach((q) => usedWritten.add(keyOf(q)));
    if (qs.length < s.count) {
      const extras = shuffle(pool.written.filter((q) => !usedWritten.has(keyOf(q)))).slice(0, s.count - qs.length);
      extras.forEach((q) => usedWritten.add(keyOf(q)));
      qs = qs.concat(extras);
    }
    if (qs.length) sections.push({ ...s, label: `${s.label} (${qs.length} × ${s.marks})`, questions: qs });
  }
  return sections;
}

function startMock(subjId, data) {
  const sections = buildMockPaper(data);
  if (!sections.length) {
    if (!app) return;
    app.innerHTML = `<div class="card"><p class="info-line">Not enough questions for a mock test yet.</p><a class="btn ghost" style="margin-top:10px" href="#/subject/${esc(subjId)}">← Back</a></div>`;
    return;
  }
  clearMockTimer();
  mockState = {
    subjId,
    displayName: data.displayName || subjId,
    sections,
    deadline: Date.now() + (MOCK_DURATIONS[subjId] || 180) * 60000,
    mcqAnswers: {},
    selfMarks: {},
    writtenAnswers: {},
    timer: null,
  };
  renderMock();
}

function renderMock() {
  const st = mockState;
  if (!st || !app) return;
  setNav("subjects", true); // Focus mode: hide bottom nav during active mock!
  hideFab();

  const totalMarks = st.sections.reduce((n, s) => n + s.questions.length * s.marks, 0);
  const letters = ["A", "B", "C", "D"];
  let body = "";

  st.sections.forEach((sec, si) => {
    body += `<div class="mock-section-title">${esc(sec.label)}</div>`;
    sec.questions.forEach((q, qi) => {
      const qid = `${si}-${qi}`;
      if (sec.kind === "mcq") {
        body += `<article class="qa" id="mockq-${qid}">
          <div class="qa-head">
            <span class="badge marks">${sec.marks} mark</span>
            <span class="badge year">${esc(q.chapter || "")}</span>
            ${q.year ? `<span class="badge year">${esc(q.year)}</span>` : ""}
          </div>
          <div class="qa-q">${esc(q.q || q.question)}</div>
          <div style="margin-top:10px">${(q.options || [])
            .map(
              (o, i) =>
                `<button type="button" class="mcq-opt mock-mcq-opt" data-qid="${qid}" data-i="${i}"><span class="opt-letter">${letters[i] || i + 1}.</span><span>${esc(o)}</span></button>`
            )
            .join("")}</div>
        </article>`;
      } else {
        body += `<article class="qa" id="mockq-${qid}">
          <div class="qa-head">
            <span class="badge marks">${esc(q.marks || sec.marks)} marks</span>
            <span class="badge year">${esc(q.chapter || "")}</span>
            ${q.year ? `<span class="badge year">${esc(q.year)}</span>` : `<span class="badge exp">expected</span>`}
          </div>
          <div class="qa-q">${esc(q.question)}</div>
          <textarea class="mock-q-textarea" data-qid="${qid}" placeholder="Write your answer points here…"></textarea>
          <div class="qa-answer-wrap">
            <button type="button" class="reveal-btn" data-target="mockans-${qid}">👀 Show model answer</button>
          </div>
          <div class="qa-answer" id="mockans-${qid}">
            <div class="ans-label">Model answer</div>${esc(q.answer || "(Model answer not yet available)")}
          </div>
          <div class="self-mark" data-qid="${qid}" style="display:none">
            <span style="font-size:0.8rem;color:var(--mute)">Mark yourself:</span>
            <button type="button" class="btn ghost sm" data-mark="1">✓ Got it</button>
            <button type="button" class="btn ghost sm" data-mark="0">✗ Missed</button>
          </div>
        </article>`;
      }
    });
  });

  app.innerHTML = `
    <div class="mock-timer">
      <div class="tm-meta"><b>${esc(st.displayName)} Mock</b>${totalMarks} marks</div>
      <div class="tm-time" id="mockTimer">${fmtDurationLabel(MOCK_DURATIONS[st.subjId] || 180)}</div>
      <button type="button" class="btn primary sm" id="submitMock">Submit</button>
    </div>
    ${body}
    <button type="button" class="btn primary block" id="submitMockBottom" style="margin-top:16px">Submit Mock Test</button>
    <div style="height:20px"></div>`;

  wireRevealButtons();

  $$(".mock-mcq-opt", app).forEach((btn) => {
    btn.onclick = () => {
      const qid = btn.dataset.qid;
      $$(`.mock-mcq-opt[data-qid="${qid}"]`, app).forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      st.mcqAnswers[qid] = Number(btn.dataset.i);
    };
  });

  $$(".mock-q-textarea", app).forEach((ta) => {
    ta.addEventListener("input", () => {
      st.writtenAnswers[ta.dataset.qid] = ta.value;
    });
  });

  $$(".qa-answer-wrap .reveal-btn", app).forEach((btn) => {
    btn.addEventListener("click", () => {
      const qid = btn.dataset.target.replace("mockans-", "");
      const row = $(`.self-mark[data-qid="${qid}"]`, app);
      if (row) row.style.display = "flex";
    });
  });

  $$(".self-mark .btn", app).forEach((btn) => {
    btn.onclick = () => {
      const wrap = btn.closest(".self-mark");
      const qid = wrap.dataset.qid;
      $$(".btn", wrap).forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      st.selfMarks[qid] = btn.dataset.mark === "1";
    };
  });

  clearMockTimer();
  const tick = () => {
    const timerEl = $("#mockTimer");
    if (!timerEl) {
      clearMockTimer();
      return;
    }
    const left = st.deadline - Date.now();
    if (left <= 0) {
      timerEl.textContent = "00:00:00";
      timerEl.classList.add("warn");
      clearMockTimer();
      finishMock(true);
      return;
    }
    timerEl.textContent = fmtTime(left);
    timerEl.classList.toggle("warn", left < 10 * 60000);
  };
  tick();
  st.timer = setInterval(tick, 1000);

  const askSubmit = () => showConfirmBar("Submit this mock test and view your score & answer key?", () => finishMock(false), "Submit Test");
  $("#submitMock").onclick = askSubmit;
  $("#submitMockBottom").onclick = askSubmit;
  window.scrollTo(0, 0);
}

function finishMock(timedOut) {
  const st = mockState;
  if (!st || !app) return;
  clearMockTimer();
  removeConfirmBar();
  setNav("subjects", false);

  const letters = ["A", "B", "C", "D"];
  let mcqCorrect = 0;
  let mcqTotal = 0;
  let writtenSelf = 0;
  let writtenTotal = 0;
  let mcqMarks = 0;
  let writtenMarks = 0;
  let reviewHTML = "";

  st.sections.forEach((sec, si) => {
    reviewHTML += `<div class="mock-section-title">${esc(sec.label)}</div>`;
    sec.questions.forEach((q, qi) => {
      const qid = `${si}-${qi}`;
      const marks = sec.kind === "mcq" ? 1 : q.marks || sec.marks;
      if (sec.kind === "mcq") {
        mcqTotal++;
        const picked = st.mcqAnswers[qid];
        const ok = picked === q.answer;
        if (ok) {
          mcqCorrect++;
          mcqMarks += marks;
        }
        const opts = q.options || [];
        reviewHTML += `<div class="review-item" style="margin-bottom:10px">
          <div class="review-question">${esc(q.q || q.question)}</div>
          <div class="review-line ${ok ? "correct" : "wrong"}">${ok ? "✓" : "✗"} Your answer: ${picked != null ? `${letters[picked]}. ${esc(opts[picked] ?? "")}` : "Not attempted"}</div>
          ${!ok ? `<div class="review-line correct">✓ Correct: ${letters[q.answer] || ""}. ${esc(opts[q.answer] ?? "")}</div>` : ""}
          ${q.explanation ? `<div class="review-line expl">💡 ${esc(q.explanation)}</div>` : ""}
        </div>`;
      } else {
        writtenTotal++;
        const got = st.selfMarks[qid] === true;
        if (got) {
          writtenSelf++;
          writtenMarks += marks;
        }
        reviewHTML += `<div class="review-item" style="margin-bottom:10px">
          <div class="review-question">${esc(q.question)}</div>
          <div class="review-line ${got ? "correct" : "wrong"}">${got ? "✓ Self-marked correct" : "✗ Missed / not marked"} (${marks} marks)</div>
          <div class="review-line expl"><b>Model answer:</b> ${esc(q.answer || "(Model answer not yet available)")}</div>
        </div>`;
      }
    });
  });

  const total = mcqMarks + writtenMarks;
  const maxTotal = st.sections.reduce((n, s) => n + s.questions.length * s.marks, 0);
  const pct = maxTotal ? Math.round((100 * total) / maxTotal) : 0;

  progress.addMock({
    subjId: st.subjId,
    score: total,
    max: maxTotal,
    pct,
    mcq: `${mcqCorrect}/${mcqTotal}`,
    timedOut,
  });

  const perfClass =
    pct >= 85 ? "performance-excellent" : pct >= 70 ? "performance-good" : pct >= 50 ? "performance-average" : "performance-poor";
  const msg =
    pct >= 85
      ? "Exceptional, Arpita! Board-ready. 🌟"
      : pct >= 70
      ? "Strong performance! Polish the weak spots. 💪"
      : pct >= 50
      ? "Solid foundation — review and repeat. 📖"
      : "Every topper starts here. Review, revise, retry. 💛";

  app.innerHTML = `
    ${headerHTML("Mock Test Result")}
    <div class="score-banner ${perfClass}">
      <div class="score-emoji">${pct >= 85 ? "🌟" : pct >= 70 ? "💪" : "📖"}</div>
      <div class="score-num">${pct}%</div>
      <div class="score-sub"><b>${total}</b> / ${maxTotal} marks${timedOut ? " · ⏰ Time up!" : ""}</div>
      <div class="score-message">${msg}</div>
      <div class="score-pills">
        <span class="badge mcq">MCQs: ${mcqCorrect}/${mcqTotal}</span>
        <span class="badge pyq">Written: ${writtenSelf}/${writtenTotal}</span>
      </div>
    </div>
    <div class="quiz-actions" style="margin-bottom:16px">
      <a class="btn primary block" href="#/subject/${esc(st.subjId)}">← Back to ${esc(st.displayName)}</a>
      <a class="btn ghost block" href="#/">🏠 Home</a>
    </div>
    <div class="card">
      <h2>📝 Full Answer Key & Review</h2>
      ${reviewHTML}
    </div>
    ${footerHTML()}`;

  mockState = null;
  wireThemeButton();
  window.scrollTo(0, 0);
}

/* ================= View: Progress ================= */

async function viewProgress() {
  setNav("progress");
  hideFab();
  const s = loadStore();
  const streak = s.streak?.count || 0;
  const manifest = await loadManifest();
  const loaded = await loadAllSubjects(manifest);

  let totalChapters = 0;
  let totalRevised = 0;
  let quizCount = 0;
  let quizSum = 0;

  const subjectCards = manifest
    .map((m) => {
      const data = loaded[m.id];
      const chapters = data?.chapters || [];
      const revIds = s.revised?.[m.id] || [];
      const revised = chapters.filter((c) => revIds.includes(c.id)).length;
      const pct = chapters.length ? Math.round((100 * revised) / chapters.length) : 0;
      const quizzes = Object.values(s.quizzes?.[m.id] || {});
      const avgQuiz = quizzes.length ? Math.round(quizzes.reduce((a, q) => a + q.best, 0) / quizzes.length) : null;
      const totalPyq = chapters.reduce((n, c) => n + (c.pyqs || []).length, 0);

      totalChapters += chapters.length;
      totalRevised += revised;
      quizCount += quizzes.length;
      quizSum += quizzes.reduce((a, q) => a + q.best, 0);

      return `<a class="subject-progress-card" data-subject="${esc(m.id)}" href="#/subject/${esc(m.id)}">
        <div class="sp-top">
          <div class="sp-name-wrap">
            <span class="sp-icon" aria-hidden="true">${m.icon}</span>
            <span class="sp-name">${esc(data?.displayName || m.name)}</span>
          </div>
          <span class="sp-pct">${pct}%</span>
        </div>
        <div class="sc-bar"><span style="width:${pct}%"></span></div>
        <div class="sp-meta">
          <span>${revised}/${chapters.length} revised</span>
          <span>📝 ${totalPyq} PYQs</span>
          <span>${avgQuiz != null ? `🎯 Avg quiz ${avgQuiz}%` : "No quizzes yet"}</span>
        </div>
      </a>`;
    })
    .join("");

  const overallPct = totalChapters ? Math.round((100 * totalRevised) / totalChapters) : 0;
  const avgQuizAll = quizCount ? `${Math.round(quizSum / quizCount)}%` : "—";
  const ringR = 66;
  const ringCirc = 2 * Math.PI * ringR;
  const ringOffset = ringCirc * (1 - overallPct / 100);

  const mocks = progress.mocks();
  const mockHTML = mocks.length
    ? mocks
        .slice(0, 10)
        .map((mk) => {
          const dt = new Date(mk.date);
          return `<div class="mock-test-item">
            <div class="mock-test-top">
              <div>
                <div class="mock-test-name">${esc(subjectName(mk.subjId, manifest, loaded))}</div>
                <div class="mock-test-date">${dt.toLocaleDateString()} · ${dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
              </div>
              <div class="mock-test-score">${mk.pct}%</div>
            </div>
            <div class="sc-bar"><span style="width:${mk.pct}%;background:var(--primary)"></span></div>
            <div class="mock-test-meta">
              <span>📝 ${mk.score}/${mk.max} marks</span>
              <span>🎯 MCQs ${esc(mk.mcq || "—")}</span>
              ${mk.timedOut ? `<span>⏰ Time up</span>` : ""}
            </div>
          </div>`;
        })
        .join("")
    : `<div class="empty-note">No mock tests taken yet — your first one builds huge confidence! 💪</div>
       <a class="btn primary block" href="#/subject/accountancy/mock">Start Accountancy Mock Test</a>`;

  if (!app) return;
  app.innerHTML = `
    ${headerHTML("Progress Analytics")}

    <div class="stat-row">
      <div class="stat-box"><div class="st-num">${streak}</div><div class="st-cap">Day Streak</div></div>
      <div class="stat-box"><div class="st-num">${totalRevised}/${totalChapters}</div><div class="st-cap">Revised</div></div>
      <div class="stat-box"><div class="st-num">${avgQuizAll}</div><div class="st-cap">Avg Quiz</div></div>
      <div class="stat-box"><div class="st-num">${mocks.length}</div><div class="st-cap">Mocks</div></div>
    </div>

    <div class="card" style="text-align:center">
      <h2>📊 Overall Readiness</h2>
      <div class="circular-chart">
        <svg viewBox="0 0 156 156">
          <circle class="circular-chart-bg" cx="78" cy="78" r="${ringR}"></circle>
          <circle class="circular-chart-fill" cx="78" cy="78" r="${ringR}"
            stroke-dasharray="${ringCirc.toFixed(2)}"
            stroke-dashoffset="${ringOffset.toFixed(2)}"></circle>
        </svg>
        <div class="circular-chart-text">
          <div class="circular-chart-value">${overallPct}%</div>
          <div class="circular-chart-label">Complete</div>
        </div>
      </div>
      <p class="info-line">${readinessVerdict(overallPct)}</p>
    </div>

    <div class="section-heading"><h2>📚 By Subject</h2></div>
    <div class="subject-progress-list">${subjectCards}</div>

    <div class="card" style="margin-top:16px">
      <h2>🎯 Mock Test History</h2>
      ${mockHTML}
    </div>
    ${footerHTML()}`;

  wireThemeButton();
  animateMount();
}

/* ================= Router ================= */

async function router() {
  clearMockTimer();
  removeConfirmBar();
  const hash = location.hash.replace(/^#\/?/, "");
  const parts = hash.split("/").filter(Boolean);
  window.scrollTo(0, 0);
  try {
    if (!parts.length) return await viewHome();
    if (parts[0] === "subjects") return await viewSubjects();
    if (parts[0] === "progress") return await viewProgress();
    if (parts[0] === "subject" && parts[1]) {
      const subjId = parts[1];
      if (parts[2] === "ch" && parts[3]) return await viewChapter(subjId, parts[3], parts[4] || "notes");
      if (parts[2] === "mock") return await viewMockSetup(subjId);
      return await viewSubject(subjId);
    }
    return await viewHome();
  } catch (err) {
    console.error(err);
    if (app) {
      app.innerHTML = `<div class="card"><h2>Something went wrong</h2><p class="info-line" style="margin-bottom:10px">${esc(err?.message || "Unexpected error")}</p><a class="btn ghost" href="#/">← Home</a></div>`;
    }
  }
}

window.addEventListener("hashchange", router);
router();
