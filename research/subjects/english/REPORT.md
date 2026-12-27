# ENGLISH (Core) — Research Report
**Project:** Premium NBSE Class 12 Commerce exam-prep app · **Subject:** English Core (NBSE Nagaland)
**Prepared:** 27 Dec 2026 · **Agent:** ENGLISH research subagent

---

## 1. Sources used

### Official (NBSE, nbsenl.edu.in — already downloaded by the orchestrator)
| File | Content | Notes |
|---|---|---|
| `research/extracted/pyq-2021-english.txt` | 2021 English paper (doc 120), 6 printed pages | Header prints **"Full marks : 90"** with 13 questions; the sum of printed sub-marks is ≈87. Transcribed exactly as printed; discrepancy noted, not "corrected". |
| `research/extracted/pyq-2022-english.txt` | 2022 English paper (doc 268), 7 pages | Full marks 80, 14 questions. |
| `research/extracted/pyq-2023-hsslc-compiled.txt` | 2023 all-subject compilation | English section = lines 1–262 (NB/XII/ENG/1), transcribed from there. |
| `research/extracted/pyq-2024-hsslc-compiled.txt` | 2024 compilation (9 printed pages) | English section = lines 1–371. First year with MCQs in Section A (16 questions). |
| `research/extracted/pyq-2025-hsslc-compiled.txt` | 2025 compilation (7 printed pages) | English section = lines 1–328 (16 questions). |
| `research/bp/bp-2027-english.txt` (+ PDF re-extracted with `pdftotext -layout`) | Blueprint 2027 | Authoritative chapter list & question-type grid. |
| `research/bp/bp-2026-english.txt` | Blueprint 2026 | Used for cross-checking the grid. |

### Primary-text verification (fetched live during this task)
| Source | Used to verify |
|---|---|
| Project Gutenberg **Whirligigs** (pg1595) — O. Henry | *The Ransom of Red Chief* full text: "Great pirates of Penzance!" (speaker = **Sam**, the narrator), ransom figures ($2,000 planned / $1,500 demanded / $250 counter-proposal), the bear-hunting excuse, the scalping/burning sentences, the "howl like a calliope" ending. |
| Project Gutenberg **pg14522** — Oscar Wilde, *The Canterville Ghost* (1906 ed.) | Full novel: all seven chapters, character details, the 17-August plan, the "Ye Otis Ghoste" curtain hoax, the Garden of Death passage, the library-window prophecy, the jewels interview, the funeral, the closing lines. |
| Project Gutenberg **pg1522** — Shakespeare, *Julius Caesar* | The entire funeral oration (III.2): "seventy-five drachmas", the walks/arbors/orchards bequest, the mantle scene, and every citizens' interjection quoted in the "progression of reactions" answer. |
| Wikipedia — **Louis MacNeice** | *Prayer Before Birth* (1944 collection) authorship; MacNeice biography. |
| Wikipedia — **Ellen Johnson Sirleaf** | Speaker verification for *A Voice for Freedom*: President of Liberia 2006–2018, first elected female head of state in Africa, Nobel Peace Prize 2011 (with Gbowee & Karman), Finance Minister 1979–80, 1985 sedition imprisonment, memoir *This Child Will Be Great*. |
| Wikipedia — **Spring and Fall** (disambiguation) | Poem attribution to Gerard Manley Hopkins. |

### Mirrors / 2018–2020 papers
**None found or used.** The `websearch` tool returned zero results for every query in this environment, and DuckDuckGo/Brave/Mojeek/Bing/SearxNG were bot-blocked or returned garbage; Google Books API rate-limited. Consequently **no 2018–2020 papers were recovered**, and no mirror content was used anywhere. Nothing in `data/english.json` is sourced from a mirror.

---

## 2. Per-year question counts (as recorded in `data/english.json`)

Granularity: every sub-question/alternative is one record.

| Year | Numbered questions | Records | Marks (printed) |
|---|---|---|---|
| 2021 | 13 | 30 | header says 90; printed sub-marks sum ≈87 |
| 2022 | 14 | 38 | 80 |
| 2023 | 14 | 38 | 80 |
| 2024 | 16 | 27 | 80 |
| 2025 | 16 | 27 | 80 |
| **Total** | **73** | **160** | — |

Every numbered question of all five papers is accounted for (including both/all alternatives of choice-based questions, extract passages, and grammar sub-items). **Skipped items: none.** Illegible items: none — all five extractions were complete and legible; only PDF line-wrap artifacts were removed (wording untouched).

---

## 3. Coverage table — chapter × year (official PYQ appearances)

| Ch | Chapter | 2021 | 2022 | 2023 | 2024 | 2025 | BP-27 weight |
|---|---|---|---|---|---|---|---|
| 1 | A Piece of Bread | ✓ (2) | ✓ (2) | ✓ (2) | ✓ (2) | ✓ (2) | 5 |
| 2 | Sonnet 116 | ✓ (4) | ✓ (3) | ✓ (4) | ✓ (1) | ✓ (2) | 1* |
| 3 | A Voice for Freedom | ✓ (1) | ✓ (1) | ✓ (2) | ✓ (2) | ✓ (2) | 3 |
| 4 | Prayer Before Birth | ✓ (3) | ✓ (3) | ✓ (4) | ✓ (2) | ✓ (2) | 4 |
| 5 | Sunshine Susan | ✓ (2) | ✓ (2) | ✓ (1) | ✓ (1) | ✓ (2) | 3 |
| 6 | Spring and Fall | — | ✓ (4) | ✓ (3) | ✓ (2) | ✓ (2) | 4 |
| 7 | The Ransom of Red Chief | ✓ (2) | ✓ (2) | ✓ (2) | ✓ (2) | ✓ (1) | 3 |
| 8 | Self Measure… | — | ✓ (2) | ✓ (2) | ✓ (2) | ✓ (2) | 1* |
| 9 | Charge of the Light Brigade | ✓ (3) | ✓ (4) | ✓ (3) | ✓ (2) | ✓ (1) | 1* |
| 10 | Mark Antony's Speech | ✓ (3) | ✓ (4) | ✓ (4) | ✓ (2) | ✓ (2) | 5 |
| 11 | The Canterville Ghost | ✓ (3) | ✓ (3) | ✓ (3) | ✓ (1×3 alt) | ✓ (1×3 alt) | 10 |
| 12 | Reading Comprehension | ✓ | ✓ | ✓ | ✓ | ✓ | 8 |
| 13 | Note Making | ✓ | ✓ | ✓ | ✓ | ✓ | 7 |
| 14 | Message/Ad/Opinion/Form | ✓ | ✓ | ✓ | ✓ | ✓ | 4 |
| 15 | Article/Report/Speech | ✓ | ✓ | ✓ | ✓ | ✓ | 5 |
| 16 | Business Letter/Job Application | ✓ | ✓ | ✓ | ✓ | ✓ | 6 |
| 17 | Tense | ✓ | ✓ | ✓ | ✓ | ✓ | 3 |
| 18 | Idioms and Phrases | — | ✓ | ✓ | ✓ | ✓ | 3 |
| 19 | Modal Auxiliaries | ✓ | ✓ | ✓ | ✓ | ✓ | 4 |

**All 19 blueprint chapters carry official PYQs.** Chapters 1, 3, 5, 7, 10, 11 and all of B/C/D sections were asked in **every** year 2021–2025.

\* See §5 — the blueprint's printed row totals for ch 2, 8, 9 are internally inconsistent with their entry columns.

---

## 4. Repeated-question highlights (topics in 2+ years)

**Verbatim repeats (identical wording across years):**
1. *"Define Emotional Intelligence. Explain the four factors of Emotional Intelligence."* — 2022 Q2(c) ≡ 2025 Q3(b) (5 marks each).
2. *"What was the excuse Bill and Sam made up to convince the boy to go home?"* — 2022 Q1(e) ≡ 2025 Q2(c).
3. *"Even after realizing that their commander had 'blundered', the soldiers kept charging forward…"* — 2022 Q4(b) ≡ 2024 Q6(b) (4 marks each).
4. *"The impact of Advertisement on the younger generations"* article — 2021 Q10-or ≡ 2025 Q12-or (near-identical wording).

**Near-verbatim / same extract:**
5. Sonnet 116 *"If this be error…"* extract — 2022 Q3(I) & 2024 Q5(b).
6. *Prayer Before Birth* *"I am not yet born; provide me / With water to dandle me…"* — 2023 Q3(II) & 2024 Q4(a).
7. *Spring and Fall* *"Ah! As the heart grows older…"* — 2023 Q3(III) & 2025 Q4(c).
8. Sonnet 116 "central idea through images" — 2021 Q4 & 2025 Q6(a).

**Rotating-but-persistent themes:** Mark Antony's speech (every year, 5 marks), Canterville Ghost (two 5-mark questions every year), Jean-Victor/A Piece of Bread (every year), Susan/Sunshine Susan (every year), Sirleaf/A Voice for Freedom (every year), EQ/Self Measure (every year since 2022), tense transformations & modal fill-ins (every year), idioms (2022–2025), note making (every year), comprehension (every year).

Full per-chapter lists are in each chapter's `repeated` array.

---

## 5. Blueprint anomalies (flagged, not "fixed")

The official 2027 (and 2026) blueprint table is internally inconsistent for three rows:
- **Ch 2 (Sonnet 116):** entries `MCQ 1(1) + LA-I 1(4)*` (= 2 questions / 5 marks) but printed row total `1 / 1`.
- **Ch 8 (Self Measure):** entries `MCQ 1(1) + LA-II 1(5)*` (= 2 / 6) but printed total `1 / 1`.
- **Ch 9 (Charge of the Light Brigade):** entries `MCQ 1(1) + SA-II 1(3)*` (= 2 / 4) but printed total `1 / 1`.

The **printed row totals** sum exactly to the official grand totals (30 questions / 80 marks) — verified by re-extracting the PDF with `pdftotext -layout` and checking column x-positions. The entry-column sums instead give 33 questions / 92 marks. The same inconsistency pattern exists in the 2026 blueprint (rows 2, 5, 9), so it is systematic, not a transcription error.

**Decision:** `weightage` fields use the **printed row totals** (5,1,3,4,3,4,3,1,1,5,10,8,7,4,5,6,3,3,4 → Σ80 ✓); the `blueprint2027` field on each chapter records the printed **entries** as well. The `expected` entries for ch 2/8/9 note both readings. **Human review recommended** with NBSE if exact mark splits matter.

Also noted: the 2021 paper header prints "Full marks : 90" while its printed sub-marks sum to ≈87 (and 2022–2025 papers print 80). Transcribed as printed; no marks were invented.

---

## 6. Verification status per literature chapter

| Ch | Chapter | Status |
|---|---|---|
| 1 | A Piece of Bread | ⚠ **PARTIALLY VERIFIED — see §7** |
| 2 | Sonnet 116 | ✓ Standard Shakespeare canon; quotations standard |
| 3 | A Voice for Freedom | ⚠ Speaker (Sirleaf) & co-laureates (Gbowee, Karman) **verified via Wikipedia**; the lesson's exact composition (which speech/excerpts, whether Karman/Maathai appear) **unverified** |
| 4 | Prayer Before Birth | ✓ MacNeice verified (Wikipedia; 2025 paper itself names him) |
| 5 | Sunshine Susan | ⚠ **PARTIALLY VERIFIED — see §7** |
| 6 | Spring and Fall | ✓ Hopkins verified (Wikipedia disambiguation; poem standard) |
| 7 | The Ransom of Red Chief | ✓ **Full text verified** (Gutenberg pg1595) |
| 8 | Self Measure in the Making of Brilliant Leaders | ⚠ **PARTIALLY VERIFIED — see §7** |
| 9 | The Charge of the Light Brigade | ✓ Standard Tennyson canon |
| 10 | Mark Antony's Speech | ✓ **Full text verified** (Gutenberg pg1522) |
| 11 | The Canterville Ghost | ✓ **Full text verified** (Gutenberg pg14522) |

---

## 7. ⚠ Items flagged for human review (do NOT ship without textbook check)

Web search was unavailable in this environment (search tool dead; all engines bot-blocked). Four Orchids chapters are **Nagaland-board-specific texts with no retrievable online mirrors**, so their notes/MCQs were reconstructed from the chapter's trail across the five official papers (which is self-consistent) plus the task brief — **not** from the textbook itself:

1. **Ch 1 — A Piece of Bread.** Author **unknown/unverified** (do not attribute). Plot skeleton (Jean-Victor ↔ Hardimont the chair mender ↔ the Duke ↔ the bread-in-the-mud episode ↔ volunteering in the Duke's place) is solidly evidenced by PYQs 2021–2025, but scene-level detail is reconstructed. Every ch-1 note point carries a `[verify]` marker; low-confidence PYQ answers (2021 Q1(a)/(b), 2022 Q1(a)/Q2(a), 2023 Q1(a)/Q2(c), 2024 Q1(a)/Q3(a), 2025 Q1(a)/Q2(a)) are flagged in-record.
2. **Ch 5 — Sunshine Susan.** The brief attributes it to **Ved Mehta — this attribution could NOT be verified** and is flagged in-record; do not print the author without checking the book. Plot (Susan, motorbike, grandma's frog story, "Sunshine girl" nickname, qualities MCQ) is PYQ-evidenced.
3. **Ch 3 — A Voice for Freedom.** Sirleaf biography fully verified; but **which speech/excerpts the lesson contains** (and whether Tawakkul Karman / Wangari Maathai actually appear in the text, as the 2025 MCQ options suggest) is unverified. 2024 Q1(b) ("signs Sirleaf sees") was answered "(iv) Optimism and hope" with **low-medium confidence — please check the lesson's exact wording**.
4. **Ch 8 — Self Measure in the Making of Brilliant Leaders.** The brief attributes it to **A.P.J. Abdul Kalam — unverified**; the content is clearly the standard four-domain EI framework (self-awareness, self-management, social awareness, relationship management) + neuro-leadership, all PYQ-consistent. Authorship must be checked.

Also low-confidence single MCQ keys (flagged in-record): 2024 Q1(a) "life of wretchedness" → (iii) Miserable life; 2024 Q1(b) → (iv) Optimism and hope; 2025 Q1(a) trade → (iii) Apprentice; 2024 Q4(c) "jaws of Death" → metaphor (personification is a defensible distractor in some keys).

---

## 8. What was produced

- `research/subjects/english/years/2021.json … 2025.json` — verbatim question records with chapter mapping, full model answers (literature = mark-proportionate developed answers; writing = complete formatted model answers incl. every alternative; grammar = answers + rules; comprehension = passage text + answers + vocabulary; note-making = model notes + ~80-word summary).
- `research/subjects/english/chapters-part1.json`, `chapters-part2.json` — per-chapter notes (author, summary, themes, characters, devices, quotes, expected themes), `repeated` lists, `expected` 2027 predictions (source: `composed-blueprint-based`, with rationale + confidence), and practice MCQs (8–14 per chapter, 4 options, one correct key, explanation).
- `research/subjects/english/build.py` — merge script (reproducible).
- **`data/english.json`** — final merged dataset: 19 chapters, 160 PYQ records (0 unmapped, 0 missing answers), 202 practice MCQs, 45 `repeated` entries, 29 `expected` entries, blueprint 2026/2027 metadata, sources list, quality notes. `python3 -m json.tool data/english.json` passes.

### MCQ counts per chapter
ch1:10, ch2:12, ch3:12, ch4:12, ch5:10, ch6:12, ch7:12, ch8:10, ch9:12, ch10:12, ch11:14 (literature subtotal 128); ch12:8, ch13:8, ch14:8, ch15:8, ch16:8 (writing/reading 40); ch17:10, ch18:12, ch19:12 (grammar 34) → **202 total** (every literature chapter ≥8 ✓; grammar units included ✓).

### Expected-2027 count
29 `expected` entries across the 19 chapters (source: `composed-blueprint-based`; never presented as official).

---

## 9. Quality-gate checklist

- [x] `python3 -m json.tool data/english.json` passes.
- [x] Every official question 2021–2025 accounted for (160 records; 0 skipped, 0 illegible).
- [x] Author attributions verified where possible (Gutenberg/Wikipedia); uncertainties flagged rather than guessed (§6, §7).
- [x] This REPORT.md: sources, per-year counts, coverage table, skipped items (none), mirror findings (none), uncertainties.
- [x] No files modified outside `research/subjects/english/` and `data/english.json`; `site/` and other subjects untouched.
- [x] Verbatim transcription: PDF line-wrap artifacts removed only; wording, marks and choices unchanged; 2021 "90 marks" header preserved as printed.
