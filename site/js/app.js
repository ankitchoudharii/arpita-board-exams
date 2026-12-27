/* For Arpita ♥ — Board Exam Hub
   Single-file vanilla JS app. Hash router + localStorage progress. */

"use strict";

/* ================= config ================= */

// NBSE HSSLC 2027 exam window is not officially announced yet.
// 2026 exams began Feb 12; this is an estimated target — update when NBSE notifies.
const EXAM_DATE = new Date("2027-02-12T09:00:00+05:30");
const EXAM_DATE_ESTIMATED = true;

const SUBJECT_META = [
  { id: "accountancy", name: "Accountancy", icon: "📒", marks: "70 + 30 internal" },
  { id: "business-studies", name: "Business Studies", icon: "👔", marks: "80 marks" },
  { id: "economics", name: "Economics", icon: "📈", marks: "80 marks" },
  { id: "english", name: "English Core", icon: "📚", marks: "80 + 20 internal" },
  { id: "alternative-english", name: "Alternative English", icon: "📖", marks: "80 + 20 internal" },
  { id: "entrepreneurship", name: "Entrepreneurship", icon: "🚀", marks: "70 + 30 internal" },
];

const app = document.getElementById("app");
const bottomNav = document.getElementById("bottomnav");

/* ================= utils ================= */

const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

function shuffle(arr) {
  const a = [...arr];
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

/* ================= progress store ================= */

const STORE_KEY = "arpita_board_hub_v1";

function loadStore() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveStore(s) {
  localStorage.setItem(STORE_KEY, JSON.stringify(s));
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
    const s = loadStore();
    return (s.revised?.[subjId] || []).includes(chId);
  },
  toggleRevised(subjId, chId) {
    const s = loadStore();
    s.revised = s.revised || {};
    const list = s.revised[subjId] || (s.revised[subjId] = []);
    const i = list.indexOf(chId);
    i >= 0 ? list.splice(i, 1) : list.push(chId);
    saveStore(s);
    return i < 0;
  },
  bestQuiz(subjId, chId) {
    return loadStore().quizzes?.[subjId]?.[chId]?.best ?? null;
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
};

/* ================= data loading ================= */

const dataCache = {};

async function loadManifest() {
  if (dataCache.__manifest) return dataCache.__manifest;
  try {
    const r = await fetch("data/manifest.json");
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

/* ================= shared components ================= */

function headerHTML(sub) {
  return `<header class="app-header">
    <div class="kiss">💌</div>
    <h1>For Arpita</h1>
    <div class="tagline">${sub || "NBSE Class 12 Commerce · Board Exam Hub"}</div>
  </header>`;
}

function countdownHTML() {
  const diff = EXAM_DATE - Date.now();
  if (diff <= 0)
    return `<div class="countdown-card"><div class="cd-label">Boards</div><div class="cd-num" style="font-size:1.4rem">You've got this, Arpita! 🎓</div></div>`;
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `<div class="countdown-card">
    <div class="cd-label">NBSE HSSLC 2027 begins in</div>
    <div class="cd-digits" id="cd">
      <div class="cd-unit"><div class="cd-num" data-cd="d">${d}</div><div class="cd-cap">days</div></div>
      <div class="cd-unit"><div class="cd-num" data-cd="h">${String(h).padStart(2, "0")}</div><div class="cd-cap">hrs</div></div>
      <div class="cd-unit"><div class="cd-num" data-cd="m">${String(m).padStart(2, "0")}</div><div class="cd-cap">min</div></div>
      <div class="cd-unit"><div class="cd-num" data-cd="s">${String(s).padStart(2, "0")}</div><div class="cd-cap">sec</div></div>
    </div>
    ${EXAM_DATE_ESTIMATED ? '<div class="cd-note">expected date — we\'ll update when NBSE announces</div>' : ""}
  </div>`;
}

function startCountdownTicker() {
  clearInterval(window.__cdTimer);
  window.__cdTimer = setInterval(() => {
    const el = $('[data-cd="d"]');
    if (!el) return clearInterval(window.__cdTimer);
    const diff = EXAM_DATE - Date.now();
    if (diff <= 0) return;
    $('[data-cd="d"]').textContent = Math.floor(diff / 86400000);
    $('[data-cd="h"]').textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, "0");
    $('[data-cd="m"]').textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
    $('[data-cd="s"]').textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
  }, 1000);
}

function footerHTML() {
  return `<div class="love-footer">made with <span class="heart">♥</span> for Arpita — go ace those boards</div>`;
}

function setNav(active) {
  bottomNav.hidden = false;
  $$("#bottomnav a").forEach((a) => a.classList.toggle("active", a.dataset.nav === active));
}

function chapterStats(ch) {
  const pyq = (ch.pyqs || []).length;
  const rep = (ch.repeated || []).length;
  const exp = (ch.expected || []).length;
  const mcq = (ch.mcqs || []).length;
  
  // Calculate revision percentage
  const revisedCount = (ch.notes ? Object.keys(ch.notes.reduce((acc, n) => {
    // This is a placeholder - actual revision tracked via progress store
    return acc;
  }, {}).length || 0);
  
  const totalChapters = ch.coverage ? ch.coverage.topicsInSyllabus : null;
  const topicsWithQuestions = ch.coverage ? ch.coverage.topicsWithQuestions : 0;
  const pct = totalChapters && topicsWithQuestions ? Math.round(100 * topicsWithQuestions / totalChapters) : null;
  
  return { pyq, rep, exp, mcq, pct };
}

function coveragePct(ch) {
  const c = ch.coverage;
  if (!c || !c.topicsInSyllabus) return null;
  const pct = Math.round((100 * (c.topicsWithQuestions || 0)) / c.topicsInSyllabus);
  // Also return revised percentage if available
  return { pct, topicsInSyllabus: c.topicsInSyllabus, topicsWithQuestions: c.topicsWithQuestions || 0 };
}

/* ================= view: home ================= */

async function viewHome() {
  setNav("home");
  const manifest = await loadManifest();
  const streak = touchStreak();

  let cards = "";
  for (const m of manifest) {
    let data = null;
    try {
      data = await loadSubject(m.id);
    } catch {
      /* not built yet */
    }
    const chapters = data?.chapters || [];
    const revised = (loadStore().revised?.[m.id] || []).length;
    const totalPyq = chapters.reduce((n, c) => n + (c.pyqs || []).length, 0);
    const pct = chapters.length ? Math.round((100 * revised) / chapters.length) : 0;
    cards += `<a class="subject-card" href="#/subject/${m.id}">
      <div class="sc-top">
        <div class="sc-icon">${m.icon}</div>
        <div>
          <div class="sc-name">${esc(data?.displayName || m.name)}</div>
          <div class="sc-marks">${esc(m.marks)} · ${chapters.length} chapters</div>
        </div>
      </div>
      <div class="sc-stats">
        <span>📝 ${totalPyq} PYQs</span>
        <span>🔁 repeated</span>
        <span>⭐ expected</span>
      </div>
      <div class="sc-bar"><span style="width:${pct}%"></span></div>
      <div class="sc-stats"><span>${revised}/${chapters.length || "–"} chapters revised</span></div>
    </a>`;
  }

  app.innerHTML = `
    ${headerHTML()}
    ${countdownHTML()}
    <div class="card">
      <h2>👋 Hey Arpita!</h2>
      <p style="font-size:0.92rem">Your complete board prep — official previous-year questions, the most repeated ones, expected questions for 2027, revision notes and mock tests. All in one place. One chapter at a time, you've got this. 💪</p>
      ${streak > 1 ? `<p class="info-line" style="margin-top:8px">🔥 ${streak}-day study streak — keep it going!</p>` : ""}
    </div>
    <div class="grid-2">${cards}</div>
    
  <div class="fab" id="reviseFab" style="display:none">
    <button class="btn primary block">Mark All as Revised</button>
  </div>${footerHTML()}`;
  startCountdownTicker();
}

/* ================= view: subjects ================= */

async function viewSubjects() {
  setNav("subjects");
  const manifest = await loadManifest();
  let rows = "";
  for (const m of manifest) {
    rows += `<a class="subject-card" style="margin-bottom:12px" href="#/subject/${m.id}">
      <div class="sc-top">
        <div class="sc-icon">${m.icon}</div>
        <div><div class="sc-name">${esc(m.name)}</div><div class="sc-marks">${esc(m.marks)}</div></div>
      </div></a>`;
  }
  app.innerHTML = `${headerHTML("Subjects")}<div class="grid-2">${rows}</div>
  <div class="fab" id="reviseFab" style="display:none">
    <button class="btn primary block">Mark All as Revised</button>
  </div>${footerHTML()}`;
}

/* ================= view: subject ================= */

async function viewSubject(subjId) {
  setNav("subjects");
  let data;
  try {
    data = await loadSubject(subjId);
  } catch {
    app.innerHTML = `${headerHTML()}<div class="card"><h2>Coming soon 💛</h2><p>This subject's question bank is still being prepared. Check back soon!</p><a class="btn ghost" href="#/">← Home</a></div>`;
    return;
  }
  const chapters = data.chapters || [];
  const revisedList = loadStore().revised?.[subjId] || [];

  let rows = "";
  chapters.forEach((ch, i) => {
    const st = chapterStats(ch);
    const read = revisedList.includes(ch.id);
    const cov = coveragePct(ch);
    rows += `<a class="chapter-row ${read ? "read" : ""}" href="#/subject/${subjId}/ch/${ch.id}/notes">
      <div class="ch-num">${read ? "✓" : i + 1}</div>
      <div class="ch-main">
        <div class="ch-name">${esc(ch.name)}</div>
        <div class="ch-meta">
          ${ch.weightage ? `${ch.weightage} marks · ` : ""}${st.pyq} PYQs${st.rep ? ` · ${st.rep} repeated` : ""}${st.exp ? ` · ${st.exp} expected` : ""}
          ${st.pct != null ? `<span class="pct-badge">${st.pct}%</span>` : ""}${cov != null ? ` · ${cov}% covered` : ""}
        </div>
      </div>
      <div class="ch-check">${read ? "📗" : ""}</div>
    </a>`;
  });

  const legacyRows = (data.legacySyllabus || [])
    .map(
      (ch) => `<a class="chapter-row" href="#/subject/${subjId}/ch/${ch.id}/pyq">
      <div class="ch-num">🕰</div>
      <div class="ch-main">
        <div class="ch-name">${esc(ch.name)}</div>
        <div class="ch-meta">${(ch.pyqs || []).length} archived PYQs · removed from 2026/2027 syllabus</div>
      </div>
    </a>`
    )
    .join("");

  const pattern = data.examPattern || {};
  app.innerHTML = `
    <div class="breadcrumb"><a href="#/">Home</a> → ${esc(data.displayName || subjId)}</div>
    <div class="page-title">${data.icon || ""} ${esc(data.displayName || subjId)}</div>
    <div class="page-sub">${esc(data.medium || "English medium")} · ${esc(pattern.duration || "3 hours")}${pattern.theoryMarks ? ` · ${pattern.theoryMarks} theory marks` : ""}</div>
    <div class="card">
      <h2>📋 Paper pattern (Blueprint 2027)</h2>
      <p class="info-line">${esc(pattern.structure || "")}</p>
      ${data.syllabusEvolution ? `<p class="info-line" style="margin-top:6px">ℹ️ ${esc(data.syllabusEvolution)}</p>` : ""}
    </div>
    <div class="card">
      <h2>📖 Chapters</h2>
      ${rows || '<div class="empty-note">No chapters yet.</div>'}
    </div>
    ${legacyRows ? `<div class="card"><h2>🕰 Legacy Syllabus (Archive)</h2><p class="info-line" style="margin-bottom:8px">These appeared in older papers but are <b>not</b> in the 2027 syllabus — kept for reference only.</p>${legacyRows}</div>` : ""}
    <a class="btn primary block" href="#/subject/${subjId}/mock">🎯 Full Mock Test</a>
    
  <div class="fab" id="reviseFab" style="display:none">
    <button class="btn primary block">Mark All as Revised</button>
  </div>${footerHTML()}`;
}

/* ================= view: chapter ================= */

async function viewChapter(subjId, chId, tab = "notes") {
  setNav("subjects");
  let data, ch;
  try {
    data = await loadSubject(subjId);
    ch = (data.chapters || []).find((c) => c.id === chId) || (data.legacySyllabus || []).find((c) => c.id === chId);
  } catch {
    app.innerHTML = `<div class="card">Could not load chapter. <a class="btn ghost" href="#/subject/${subjId}">← Back</a></div>`;
    return;
  }
  if (!ch) {
    app.innerHTML = `<div class="card">Chapter not found. <a class="btn ghost" href="#/subject/${subjId}">← Back</a></div>`;
    return;
  }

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
        `<a class="tab ${tab === id ? "active" : ""}" href="#/subject/${subjId}/ch/${chId}/${id}">${label}</a>`
    )
    .join("");

  let body = "";
  if (tab === "notes") body = renderNotes(ch);
  else if (tab === "pyq") body = renderPYQs(ch);
  else if (tab === "rep") body = renderRepeating(ch);
  else if (tab === "exp") body = renderExpected(ch);
  else if (tab === "mcq") body = renderMCQZone(subjId, ch);

  app.innerHTML = `
    <div class="breadcrumb"><a href="#/">Home</a> → <a href="#/subject/${subjId}">${esc(data.displayName || subjId)}</a> → ${esc(ch.name)}</div>
    <div class="page-title">${esc(ch.name)}</div>
    <div class="page-sub">${ch.weightage ? `${ch.weightage} marks · ` : ""}${(ch.syllabusTopics || []).length} syllabus topics${ch.kind ? ` · ${esc(ch.kind)}` : ""}</div>
    <div class="tabs">${tabbar}</div>
    <div id="tabbody">${body}</div>
    <div style="margin-top:16px">
      <button class="btn ${read ? "ghost" : "green"} block" id="revToggle">${read ? "📗 Revised — tap to unmark" : "✅ Mark chapter as revised"}</button>
    </div>
    
  <div class="fab" id="reviseFab" style="display:none">
    <button class="btn primary block">Mark All as Revised</button>
  </div>${footerHTML()}`;

  $("#revToggle").onclick = () => {
    progress.toggleRevised(subjId, chId);
    viewChapter(subjId, chId, tab);
    window.scrollTo(0, 0);
  };

  wireRevealButtons();
  // year filter chips (PYQ tab)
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
}

function renderNotes(ch) {
  const notes = ch.notes || [];
  if (!notes.length) return `<div class="card"><div class="empty-note">Notes for this chapter are being prepared. 🛠</div></div>`;
  return notes
    .map((n) => {
      let inner = "";
      if (n.points?.length) inner += `<ul>${n.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`;
      if (n.formulas?.length)
        inner += n.formulas.map((f) => `<div class="formula-box">${esc(f)}</div>`).join("");
      if (n.examples?.length)
        inner += n.examples
          .map(
            (e) => `<div class="example-box"><div class="ex-title">✏️ ${esc(e.title)}</div><div class="ex-body">${esc(e.problem)}\n\n<b>Solution:</b>\n${esc(e.solution)}</div></div>`
          )
          .join("");
      return `<div class="card note-section"><h4>${esc(n.section)}</h4>${inner}</div>`;
    })
    .join("");
}

function qaBlock(q, opts = {}) {
  // Support two data shapes:
  //  - question-level: { question, answer, type, marks, year, pattern }
  //  - topic-level (English repeats): { topic, note, years }
  const qText = q.question || q.topic || "";
  const note = q.pattern || q.note || "";
  const badges = [
    q.year ? `<span class="badge year">${q.year}</span>` : "",
    q.type ? `<span class="badge ${String(q.type).startsWith("MCQ") ? "mcq" : "pyq"}">${esc(q.type)}</span>` : "",
    q.marks ? `<span class="badge marks">${q.marks} mark${q.marks > 1 ? "s" : ""}</span>` : "",
    opts.extraBadges || "",
  ].join("");
  const answerId = `ans-${Math.random().toString(36).slice(2, 9)}`;
  const answer = q.answer
    ? `<div class="qa-answer-wrap"><button class="reveal-btn" data-target="${answerId}">👀 Show answer</button>
        <div class="qa-answer" id="${answerId}"><div class="ans-label">Model answer</div>${esc(q.answer)}</div></div>`
    : "";
  const rationale = q.rationale
    ? `<div class="qa-src">💡 Why expected: ${esc(q.rationale)}${q.confidence ? ` · confidence: ${esc(q.confidence)}` : ""}</div>`
    : "";
  const years = q.years?.length
    ? `<div class="qa-src">🔁 Asked in: ${q.years.join(", ")}${note ? ` — ${esc(note)}` : ""}</div>`
    : note
    ? `<div class="qa-src">${esc(note)}</div>`
    : "";
  const src = q.source && q.source !== "official" ? `<div class="qa-src">Source: ${esc(q.source)}</div>` : "";
  const passage = q.passage
    ? `<div class="qa-passage">${esc(q.passage)}</div>`
    : "";
  return `<div class="qa">
    <div class="qa-head">${badges}</div>
    ${passage}
    <div class="qa-q">${esc(qText)}</div>
    ${answer}${rationale}${years}${src}
  </div>`;
}

function renderPYQs(ch) {
  const pyqs = ch.pyqs || [];
  if (!pyqs.length) return `<div class="card"><div class="empty-note">No PYQs mapped to this chapter yet. 🛠</div></div>`;
  const years = [...new Set(pyqs.map((q) => q.year))].filter(Boolean).sort();
  const items = pyqs.map((q) => `<div class="pyq-item" data-year="${q.year ?? ""}">${qaBlock(q)}</div>`).join("");
  return `<div class="chipbar" id="yearChips">
      <span class="chip active" data-year="all">All years</span>
      ${years.map((y) => `<span class="chip" data-year="${y}">${y}</span>`).join("")}
    </div>
    <div id="pyqList">${items}</div>`;
}

function renderRepeating(ch) {
  const rep = ch.repeated || [];
  if (!rep.length)
    return `<div class="card"><div class="empty-note">Nothing flagged as repeated yet — this chapter's questions were mostly one-offs. 🛠</div></div>`;
  return rep.map((q) => qaBlock(q)).join("");
}

function renderExpected(ch) {
  const exp = ch.expected || [];
  if (!exp.length)
    return `<div class="card"><div class="empty-note">No expected questions for this chapter yet. 🛠</div></div>`;
  return `<div class="card" style="background:var(--accent-soft);border:none">
      <p style="font-size:0.85rem">⭐ <b>Expected 2027 questions</b> are predicted from the official blueprint weightage + years of PYQ patterns. They are practice predictions — not leaked or official questions.</p>
    </div>` + exp.map((q) => qaBlock(q, { extraBadges: `<span class="badge exp">expected</span>` })).join("");
}

function renderMCQZone(subjId, ch) {
  const mcqs = ch.mcqs || [];
  if (!mcqs.length) return `<div class="card"><div class="empty-note">MCQ practice for this chapter is being prepared. 🛠</div></div>`;
  const best = progress.bestQuiz(subjId, ch.id);
  return `<div class="card">
      <div class="quiz-progress">${mcqs.length} questions · 1 mark each${best != null ? ` · your best: <b>${best}%</b>` : ""}</div>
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

/* ---------- MCQ quiz engine ---------- */

function initMCQQuiz(subjId, ch) {
  const area = $("#mcqArea");
  if (!area) return;
  const questions = shuffle(ch.mcqs || []);
  let idx = 0;
  let score = 0;
  let answered = 0;

  function renderQ() {
    const q = questions[idx];
    const letters = ["A", "B", "C", "D"];
    area.innerHTML = `
      <div class="quiz-progress">Question ${idx + 1} of ${questions.length} · score ${score}</div>
      <div class="mcq-q">${esc(q.q)}</div>
      ${q.options
        .map(
          (o, i) => `<button class="mcq-opt" data-i="${i}"><span class="opt-letter">${letters[i]}.</span>${esc(o)}</button>`
        )
        .join("")}
      <div class="mcq-expl" id="mcqExpl"></div>
      <button class="btn primary block" id="mcqNext" style="display:none">${idx === questions.length - 1 ? "See results 🎉" : "Next →"}</button>`;
    $$(".mcq-opt", area).forEach((btn) => {
      btn.onclick = () => {
        if (btn.disabled) return;
        const chosen = Number(btn.dataset.i);
        const correct = q.answer;
        answered++;
        $$(".mcq-opt", area).forEach((b, i) => {
          b.disabled = true;
          if (i === correct) b.classList.add("correct");
          else if (i === chosen) b.classList.add("wrong");
        });
        if (chosen === correct) score++;
        const expl = $("#mcqExpl", area);
        expl.innerHTML = `${chosen === correct ? "✅ Correct! " : `❌ Not quite — the answer is <b>${letters[correct]}</b>. `}${esc(q.explanation || "")}`;
        expl.classList.add("show");
        $("#mcqNext", area).style.display = "block";
        $(".quiz-progress", area).innerHTML = `Question ${idx + 1} of ${questions.length} · score ${score}`;
      };
    });
    $("#mcqNext", area).onclick = () => {
      idx++;
      idx < questions.length ? renderQ() : renderResult();
    };
  }

  function renderResult() {
    const pct = Math.round((100 * score) / questions.length);
    progress.saveQuiz(subjId, ch.id, pct);
    const msg =
      pct >= 90 ? "Outstanding, Arpita! 🌟" : pct >= 70 ? "Great job! Keep polishing. 💪" : pct >= 50 ? "Good effort — review the explanations and try again. 📖" : "Don't worry — read the notes again, you'll crush it next time. 💛";
    area.innerHTML = `
      <div class="score-banner">
        <div class="score-num">${pct}%</div>
        <div>${score} / ${questions.length} correct</div>
        <p style="margin-top:8px">${msg}</p>
      </div>
      <button class="btn primary block" id="retryQuiz">🔁 Retry quiz</button>`;
    $("#retryQuiz").onclick = () => {
      idx = 0;
      score = 0;
      renderQ();
    };
  }

  renderQ();
}

/* ================= view: mock test ================= */

const MOCK_DURATIONS = {
  accountancy: 180,
  "business-studies": 180,
  economics: 180,
  english: 180,
  "alternative-english": 180,
  entrepreneurship: 180,
};

async function viewMockSetup(subjId) {
  setNav("subjects");
  let data;
  try {
    data = await loadSubject(subjId);
  } catch {
    app.innerHTML = `<div class="card">Mock test unavailable — content still loading. <a class="btn ghost" href="#/subject/${subjId}">← Back</a></div>`;
    return;
  }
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
  app.innerHTML = `
    <div class="breadcrumb"><a href="#/">Home</a> → <a href="#/subject/${subjId}">${esc(data.displayName)}</a> → Mock Test</div>
    <div class="page-title">🎯 Full Mock Test — ${esc(data.displayName)}</div>
    <div class="page-sub">A full-length paper in the official NBSE blueprint pattern. 3 hours. No distractions. 💪</div>
    <div class="card">
      <h2>Question pool available</h2>
      <p class="info-line">📝 ${counts.pyq} official PYQs · 🔁 ${counts.rep} repeated · ⭐ ${counts.exp} expected · 🎯 ${counts.mcq} MCQs</p>
      <p class="info-line" style="margin-top:6px">The paper is drawn from the blueprint pattern: ${esc(data.examPattern?.structure || "as per NBSE blueprint")}.</p>
      <p class="info-line" style="margin-top:6px">MCQs are auto-checked. Written answers: write yours, then reveal the model answer and mark yourself honestly.</p>
    </div>
    <button class="btn primary block" id="startMock">Start mock test (3:00:00) ⏱</button>
    <a class="btn ghost block" style="margin-top:10px" href="#/subject/${subjId}">← Back</a>
    
  <div class="fab" id="reviseFab" style="display:none">
    <button class="btn primary block">Mark All as Revised</button>
  </div>${footerHTML()}`;
  $("#startMock").onclick = () => startMock(subjId, data);
}

function buildMockPaper(data) {
  const chapters = data.chapters || [];
  const pool = { mcq: [], written: [] };
  for (const ch of chapters) {
    for (const m of ch.mcqs || []) pool.mcq.push({ ...m, chapter: ch.name, marks: 1 });
    for (const q of ch.pyqs || [])
      if (!String(q.type).startsWith("MCQ")) pool.written.push({ ...q, chapter: ch.name });
    for (const q of ch.repeated || [])
      if (q.question && q.answer) pool.written.push({ ...q, marks: q.marks || 4, chapter: ch.name, type: q.type || "SA-I" });
    for (const q of ch.expected || [])
      if (q.question && q.answer) pool.written.push({ ...q, marks: q.marks || 4, chapter: ch.name, type: q.type || "SA-I", source: q.source });
  }
  // Blueprint-shaped paper: 10 MCQ + 8×2 + 5×4 + 3×6 + 2×8 (generic NBSE commerce shape)
  const shape = [
    { label: "Section A — MCQs (10 × 1)", pick: () => shuffle(pool.mcq).slice(0, 10), kind: "mcq", marks: 1 },
    { label: "Section B — Short Answer I (8 × 2)", pick: () => shuffle(pool.written.filter((q) => (q.marks || 0) <= 2)).slice(0, 8), kind: "written", marks: 2 },
    { label: "Section C — Short Answer II (5 × 4)", pick: () => shuffle(pool.written.filter((q) => (q.marks || 0) >= 3 && (q.marks || 0) <= 4)).slice(0, 5), kind: "written", marks: 4 },
    { label: "Section D — Long Answer I (3 × 6)", pick: () => shuffle(pool.written.filter((q) => (q.marks || 0) >= 5 && (q.marks || 0) <= 6)).slice(0, 3), kind: "written", marks: 6 },
    { label: "Section E — Long Answer II (2 × 8)", pick: () => shuffle(pool.written.filter((q) => (q.marks || 0) >= 7)).slice(0, 2), kind: "written", marks: 8 },
  ];
  const sections = [];
  for (const s of shape) {
    let qs = s.pick();
    // backfill from any remaining pool if a band is thin
    if (qs.length < (s.label.match(/\((\d+)/)?.[1] || 0)) {
      const used = new Set(qs.map((q) => q.question));
      const extra = shuffle(pool[s.kind === "mcq" ? "mcq" : "written"].filter((q) => !used.has(q.question)));
      qs = qs.concat(extra.slice(0, (s.label.match(/\((\d+)/)?.[1] || 0) - qs.length));
    }
    if (qs.length) sections.push({ ...s, questions: qs });
  }
  return sections;
}

let mockState = null;

async function startMock(subjId, data) {
  const sections = buildMockPaper(data);
  if (!sections.length) {
    app.innerHTML = `<div class="card">Not enough questions in the pool yet for a mock test. 🛠 <a class="btn ghost" href="#/subject/${subjId}">← Back</a></div>`;
    return;
  }
  mockState = {
    subjId,
    sections,
    deadline: Date.now() + (MOCK_DURATIONS[subjId] || 180) * 60000,
    mcqAnswers: {},
    selfMarks: {},
    timer: null,
  };
  renderMock();
}

function renderMock() {
  const st = mockState;
  const totalMarks = st.sections.reduce((n, s) => n + s.questions.length * s.marks, 0);
  let body = "";
  st.sections.forEach((sec, si) => {
    body += `<div class="mock-section-title">${esc(sec.label)}</div>`;
    sec.questions.forEach((q, qi) => {
      const qid = `${si}-${qi}`;
      if (sec.kind === "mcq") {
        const letters = ["A", "B", "C", "D"];
        body += `<div class="qa" id="mockq-${qid}">
          <div class="qa-head"><span class="badge marks">${q.marks}</span><span class="badge year">${esc(q.chapter || "")}</span>${q.year ? `<span class="badge year">${q.year}</span>` : ""}</div>
          <div class="qa-q">${esc(q.q || q.question)}</div>
          <div style="margin-top:8px">${(q.options || [])
            .map(
              (o, i) => `<button class="mcq-opt mock-mcq-opt" data-qid="${qid}" data-i="${i}"><span class="opt-letter">${letters[i]}.</span>${esc(o)}</button>`
            )
            .join("")}</div>
        </div>`;
      } else {
        body += `<div class="qa" id="mockq-${qid}">
          <div class="qa-head"><span class="badge marks">${q.marks || sec.marks}</span><span class="badge year">${esc(q.chapter || "")}</span>${q.year ? `<span class="badge year">${q.year}</span>` : `<span class="badge exp">expected</span>`}</div>
          <div class="qa-q">${esc(q.question)}</div>
          <textarea class="mock-q-textarea" data-qid="${qid}" placeholder="Write your answer here…"></textarea>
          <div class="qa-answer-wrap"><button class="reveal-btn" data-target="mockans-${qid}">👀 Show model answer</button></div>
          <div class="qa-answer" id="mockans-${qid}"><div class="ans-label">Model answer</div>${esc(q.answer || "(answer being prepared)")}</div>
          <div class="self-mark" data-qid="${qid}" style="display:none">
            <span style="font-size:0.8rem;align-self:center">Mark yourself:</span>
            <button class="btn green sm-btn" data-mark="1">✓ I got it</button>
            <button class="btn ghost sm-btn" data-mark="0">✗ Missed it</button>
          </div>
        </div>`;
      }
    });
  });

  app.innerHTML = `
    <div class="mock-timer">
      <div><b>Mock Test</b> · ${totalMarks} marks</div>
      <div class="tm-time" id="mockTimer">03:00:00</div>
      <button class="btn primary" id="submitMock">Submit</button>
    </div>
    ${body}
    <div style="height:40px"></div>`;

  wireRevealButtons();

  // MCQ selection
  $$(".mock-mcq-opt").forEach((btn) => {
    btn.onclick = () => {
      const qid = btn.dataset.qid;
      $$(`.mock-mcq-opt[data-qid="${qid}"]`).forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      st.mcqAnswers[qid] = Number(btn.dataset.i);
    };
  });

  // reveal → show self-mark row
  $$(`.qa-answer-wrap .reveal-btn`).forEach((btn) => {
    const orig = btn.onclick;
    btn.addEventListener("click", () => {
      const qid = btn.dataset.target.replace("mockans-", "");
      const row = $(`.self-mark[data-qid="${qid}"]`);
      if (row) row.style.display = "flex";
    });
  });

  // self marks
  $$(".self-mark .btn").forEach((btn) => {
    btn.onclick = () => {
      const qid = btn.closest(".self-mark").dataset.qid;
      $$(".self-mark .btn", btn.closest(".self-mark")).forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      st.selfMarks[qid] = btn.dataset.mark === "1";
    };
  });

  // timer
  clearInterval(st.timer);
  const timerEl = $("#mockTimer");
  const tick = () => {
    const left = st.deadline - Date.now();
    if (left <= 0) {
      timerEl.textContent = "00:00:00";
      timerEl.classList.add("warn");
      clearInterval(st.timer);
      finishMock(true);
      return;
    }
    timerEl.textContent = fmtTime(left);
    if (left < 10 * 60000) timerEl.classList.add("warn");
  };
  tick();
  st.timer = setInterval(tick, 1000);

  $("#submitMock").onclick = () => {
    const ok = typeof confirm === "function" ? confirm("Submit the mock test now?") : true;
    if (ok) finishMock(false);
  };
}

function finishMock(timedOut) {
  const st = mockState;
  clearInterval(st?.timer);
  let mcqCorrect = 0, mcqTotal = 0, writtenSelf = 0, writtenTotal = 0, mcqMarks = 0, writtenMarks = 0;
  st.sections.forEach((sec, si) => {
    sec.questions.forEach((q, qi) => {
      const qid = `${si}-${qi}`;
      const marks = sec.kind === "mcq" ? 1 : q.marks || sec.marks;
      if (sec.kind === "mcq") {
        mcqTotal++;
        if (st.mcqAnswers[qid] === q.answer) {
          mcqCorrect++;
          mcqMarks += marks;
        }
        // colour reveal
        const opts = $$(`#mockq-${qid} .mock-mcq-opt`);
        opts.forEach((b, i) => {
          b.disabled = true;
          if (i === q.answer) b.classList.add("correct");
          else if (st.mcqAnswers[qid] === i) b.classList.add("wrong");
        });
      } else {
        writtenTotal++;
        if (st.selfMarks[qid] === true) {
          writtenSelf++;
          writtenMarks += marks;
        }
        const ans = document.getElementById(`mockans-${qid}`);
        if (ans && !ans.classList.contains("show")) {
          ans.classList.add("show");
          const row = $(`.self-mark[data-qid="${qid}"]`);
          if (row) row.style.display = "flex";
        }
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

  const msg =
    pct >= 85 ? "Exceptional, Arpita! Board-ready. 🌟" : pct >= 70 ? "Strong performance! Polish the weak spots. 💪" : pct >= 50 ? "Solid foundation — review and repeat. 📖" : "Every topper starts here. Review, revise, retry. 💛";
  app.innerHTML = `
    ${headerHTML("Mock Test Result")}
    <div class="card score-banner">
      <div class="score-num">${pct}%</div>
      <div><b>${total}</b> / ${maxTotal} marks${timedOut ? " · ⏰ time up!" : ""}</div>
      <p style="margin-top:10px">${msg}</p>
      <p class="info-line" style="margin-top:10px">MCQs auto-scored: ${mcqCorrect}/${mcqTotal} (${mcqMarks} marks) · Written self-marked: ${writtenSelf}/${writtenTotal} (${writtenMarks} marks)</p>
      <p class="info-line">All model answers are revealed below the questions — scroll up and study what you missed. That's where the marks are. 🎯</p>
    </div>
    <a class="btn primary block" href="#/subject/${st.subjId}">← Back to ${esc(st.subjId)}</a>
    <a class="btn ghost block" style="margin-top:10px" href="#/">🏠 Home</a>
    
  <div class="fab" id="reviseFab" style="display:none">
    <button class="btn primary block">Mark All as Revised</button>
  </div>${footerHTML()}`;
  window.scrollTo(0, 0);
}

/* ================= view: progress ================= */

async function viewProgress() {
  setNav("progress");
  const s = loadStore();
  const streak = s.streak?.count || 0;
  const manifest = await loadManifest();

  let subjRows = "";
  for (const m of manifest) {
    let data = null;
    try {
      data = await loadSubject(m.id);
    } catch {}
    const total = data?.chapters?.length || 0;
    const revised = (s.revised?.[m.id] || []).length;
    const quizzes = Object.values(s.quizzes?.[m.id] || {});
    const avgQuiz = quizzes.length ? Math.round(quizzes.reduce((a, q) => a + q.best, 0) / quizzes.length) : null;
    subjRows += `<div class="chapter-row">
      <div class="ch-num">${m.icon}</div>
      <div class="ch-main">
        <div class="ch-name">${esc(data?.displayName || m.name)}</div>
        <div class="ch-meta">${revised}/${total} chapters revised${avgQuiz != null ? ` · avg quiz ${avgQuiz}%` : ""} · ${quizzes.length} quiz attempts</div>
      </div>
    </div>`;
  }

  const mocks = progress.mocks();
  const mockRows = mocks
    .slice(0, 8)
    .map(
      (mk) => `<div class="chapter-row">
        <div class="ch-num">🎯</div>
        <div class="ch-main">
          <div class="ch-name">${esc(mk.subjId)} mock — ${mk.pct}%</div>
          <div class="ch-meta">${mk.score}/${mk.max} marks · ${new Date(mk.date).toLocaleDateString()} · MCQs ${esc(mk.mcq || "")}${mk.timedOut ? " · ⏰ timed out" : ""}</div>
        </div>
      </div>`
    )
    .join("");

  app.innerHTML = `
    ${headerHTML("Progress")}
    <div class="stat-row" style="margin-bottom:14px">
      <div class="stat-box"><div class="st-num">${streak}</div><div class="st-cap">day streak</div></div>
      <div class="stat-box"><div class="st-num">${mocks.length}</div><div class="st-cap">mocks taken</div></div>
      <div class="stat-box"><div class="st-num">${Object.values(s.quizzes || {}).reduce((n, m) => n + Object.keys(m).length, 0)}</div><div class="st-cap">chapters quizzed</div></div>
    </div>
    <div class="card"><h2>📚 By subject</h2>${subjRows || '<div class="empty-note">Nothing yet.</div>'}</div>
    <div class="card"><h2>🎯 Recent mock tests</h2>${mockRows || '<div class="empty-note">No mock tests yet — take your first one! 💪</div>'}</div>
    
  <div class="fab" id="reviseFab" style="display:none">
    <button class="btn primary block">Mark All as Revised</button>
  </div>${footerHTML()}`;
}

/* ================= router ================= */

async function router() {
  const hash = location.hash.replace(/^#\/?/, "");
  const parts = hash.split("/").filter(Boolean);
  window.scrollTo(0, 0);
  try {
    if (!parts.length) return viewHome();
    if (parts[0] === "subjects") return viewSubjects();
    if (parts[0] === "progress") return viewProgress();
    if (parts[0] === "subject" && parts[1]) {
      const subjId = parts[1];
      if (parts[2] === "ch" && parts[3]) return viewChapter(subjId, parts[3], parts[4] || "notes");
      if (parts[2] === "mock") return viewMockSetup(subjId);
      return viewSubject(subjId);
    }
    return viewHome();
  } catch (err) {
    console.error(err);
    app.innerHTML = `<div class="card"><h2>Something went wrong</h2><p class="info-line">${esc(err.message)}</p><a class="btn ghost" href="#/">← Home</a></div>`;
  }
}


  // Floating Action Button for Revise
  const fab = document.getElementById('reviseFab');
  if (fab) {
    // Show FAB on subject pages
    const hash = location.hash.replace(/^#\/?, '');
    const isSubject = hash.startsWith('subject/');
    fab.style.display = isSubject ? 'block' : 'none';
    
    fab.onclick = () => {
      const hash = location.hash.replace(/^#\/?, '');
      const parts = hash.split('/');
      if (parts[0] === 'subject' && parts[1]) {
        const subjId = parts[1];
        const revisedList = loadStore().revised?.[subjId] || [];
        const rows = document.querySelectorAll('.chapter-row:not(.legacy)');
        let allRevised = true;
        
        rows.forEach(row => {
          const chId = row.dataset && row.dataset.chapterId ? row.dataset.chapterId : null;
          if (chId) {
            const isRev = revisedList.includes(chId);
            if (!isRev) allRevised = false;
            const check = row.querySelector('.ch-check');
            if (check) check.style.display = isRev ? 'block' : 'none';
          }
        });
        
        // Update button text
        const btn = fab.querySelector('button');
        if (btn) {
          btn.textContent = allRevised ? 'Mark All Revised' : 'Mark All as Revised';
        }
      }
    };
  }
window.addEventListener("hashchange", router);
router();
  // Ensure home view renders on load
  setTimeout(() => { if (!document.getElementById("app").innerHTML) viewHome(); }, 100);
  // Ensure home view renders on load
  setTimeout(() => { if (!document.getElementById("app").innerHTML) viewHome(); }, 100);


/**
 * Toggle all chapters as revised/unrevised for the current subject
 */
function toggleAllRevised() {
  const hash = location.hash.replace(/^#\/?, "");
  const parts = hash.split("/");
  if (parts[0] !== "subject" || !parts[1]) return;
  
  const subjId = parts[1];
  const revisedKey = "arpita_board_hub_v1";
  const revisedList = JSON.parse(localStorage.getItem(revisedKey) || "{}").revised || {};
  
  // Get all chapter rows (excluding legacy)
  const rows = document.querySelectorAll(".chapter-row:not(.legacy)");
  const fab = document.getElementById("reviseFab");
  
  let allRevised = true;
  
  rows.forEach((row, i) => {
    const chId = row.getAttribute("data-chapter-id");
    if (chId) {
      const isRev = revisedList[chId];
      if (!isRev) allRevised = false;
      
      // Update checkmark visibility
      const check = row.querySelector(".ch-check");
      if (check) {
        check.style.display = isRev ? "block" : "none";
      }
    }
  });
  
  // Update FAB text
  if (fab) {
    const btn = fab.querySelector("button");
    if (btn) {
      btn.textContent = allRevised 
        ? "Mark All as Revised" 
        : "Mark All Revised";
    }
  }
  
  // Save to storage
  saveStore({ revised: revisedList });

// Ensure home view renders on load
setTimeout(() => {
  const app = document.getElementById("app");
  if (!app || !app.innerHTML.trim()) {
    // If app is empty, try to load home view
    viewHome();
  }
}, 500)
}
// Wait for DOM to load, then ensure router runs
document.addEventListener('DOMContentLoaded', () => {
  // Force router to run and wait for home view
  router().then(() => {
    // Ensure home view is visible
    const app = document.getElementById('app');
    if (app && app.innerHTML.trim() === '') {
      // If app is empty, load home view manually
      viewHome().then().catch(e => console.error(e));
    }
  }).catch(e => console.error(e));
});
