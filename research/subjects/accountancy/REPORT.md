# Accountancy Research Report — NBSE Class 12 (HSSLC) → 2027 Exam

**Agent:** ACCOUNTANCY research agent · **Date:** 27 Dec 2026 · **Deliverable:** `data/accountancy.json` (+ per-year files in `research/subjects/accountancy/years/`)

---

## 1. Sources used

| Year | Type | Origin | Extraction file | PDF |
|---|---|---|---|---|
| 2021 | official PYQ | nbsenl.edu.in doc 124 — NB/XII/ACC (NC)/1 (New Course, 17 Qs) | `research/extracted/pyq-2021-accountancy.txt` | `research/sources/pyq-2021-accountancy.pdf` |
| 2022 | official PYQ | nbsenl.edu.in doc 279 — NB/XII/ACC/1 (24 Qs) | `research/extracted/pyq-2022-accountancy.txt` | `research/sources/pyq-2022-accountancy.pdf` |
| 2023 | official PYQ | HSSLC 2023 compilation, ACC section (pages NB/XII/ACC/1) | `research/extracted/pyq-2023-hsslc-compiled.txt` (lines 791–1002) | `research/sources/pyq-2023-hsslc-compiled.pdf` (pp. 23–27) |
| 2024 | official PYQ | HSSLC 2024 compilation, ACC section | `research/extracted/pyq-2024-hsslc-compiled.txt` (lines 2831–3099) | `research/sources/pyq-2024-hsslc-compiled.pdf` |
| 2025 | official PYQ | HSSLC 2025 compilation, ACC section | `research/extracted/pyq-2025-hsslc-compiled.txt` (lines 2519–2823) | `research/sources/pyq-2025-hsslc-compiled.pdf` (pp. 65–71) |
| 2027 | official blueprint | `research/bp/bp-2027-accountancy.txt` | — | `research/sources/blueprint-hsslc-2027.pdf` |
| 2026 | official blueprint | `research/bp/bp-2026-accountancy.txt` | — | `research/sources/blueprint-hsslc-2026.pdf` |

All extractions were spot-verified against the PDFs with `pdftotext -layout` (per-page). Where the PDF's own table layout is offset (2025 Q25a Sewak Limited), the mapping was reconstructed from the label-offset pattern and **confirmed by the column totals tying exactly** (9,35,000 / 6,70,000 both sides).

## 2. Per-year question counts (digitized vs printed)

| Year | Printed questions | DB entries | Note |
|---|---|---|---|
| 2021 | 17 | 23 | Internal-choice sub-parts split into separate entries (13a/b, 14a/b/c, 15a/b, 16a/b, 17a/b); old NC pattern |
| 2022 | 24 | 24 | 1:1 |
| 2023 | 24 | 24 | 1:1 |
| 2024 | 25 | 30 | New 25-Q pattern; a/b parts of Q21–25 split |
| 2025 | 25 | 30 | a/b parts of Q21–25 split; Q20 kept as one 4-mark entry (2+2) |
| **Total** | **115 printed** | **131 entries** (123 current-syllabus + 8 legacy NPO) | Every printed question number 1…N accounted for in every year (automated check: no missing numbers) |

**Skipped items: NONE.** No question was skipped; garbled/ambiguous items are digitized verbatim with flagged, clearly-reasoned model answers (see §4).

## 3. Coverage table (chapter × year asked)

| Chapter (2027 unit) | Weightage | 2021 | 2022 | 2023 | 2024 | 2025 | Total entries |
|---|---|---|---|---|---|---|---|
| acc-ch1 Partnership Firm (I) | 24 | 8 | 7 | 10 | 10 | 9 | 44 |
| acc-ch2 Companies (II) | 24 | 6 | 6 | 9 | 12 | 12 | 45 |
| acc-ch3 Analysis of Financial Statements (III) | 12 | 3 | 4 | 3 | 5 | 5 | 20 |
| acc-ch4 Cash Flow Statement (IV) | 10 | 2 | 3 | 2 | 3 | 4 | 14 |
| legacy: NPO accounts (removed after 2022) | — | 4 | 4 | 0 | 0 | 0 | 8 |

Topic coverage: ch1 11/12 topics asked (only "kinds of partners" unasked); ch2 11/11; ch3 11/11; ch4 8/9 (CFS limitations/advantages never asked in 2021–25).

## 4. Flagged / uncertain items (verbatim questions retained; flags in answers)

1. **2023 Q22 (Z Limited)** — the printed paper does **not state the rate of interest** on calls in arrears although it asks to "calculate the amount of interest". Answer gives the full journal set and the interest formula (2,400×r×4/12 + 1,800×r×2/12 = 1,100r) with the omission flagged. *Human review suggested: check NBSE marking scheme for the intended rate.*
2. **2023 Q23 (CFS)** — printed figures do not reconcile to the rupee under any standard variant (closest variant: net increase 90,000 vs balance-sheet cash increase 85,000 — a 5,000 gap equal to the book value of the asset sold). Standard AS-3 presentation given; inconsistency flagged in the answer.
3. **2022 Q24 (CFS)** — the balance sheets contain **no cash line at all** (asset sides total without any cash item). The computed net increase of ₹20,000 is presented as the statement's balancing figure; flagged.
4. **2025 Q13** — profit-sharing ratio of A, B, C **not printed**; method + equal-share result (₹900) given with flag.
5. **2025 Q15** — purchase consideration (1,92,000) exceeds net assets acquired (2,20,000 − 40,000 = 1,80,000) by 12,000; entries balanced with a 12,000 loss item and the printed inconsistency flagged.
6. **2025 Q24a** — (a) the goodwill clause ("his proportion of the total profits for the three preceding years") is ambiguous — two readings given (₹40,000 used; literal ₹1,20,000 alternative noted); (b) the post-death balance sheet **cannot tally** with the printed figures under any standard treatment (the profit-share + goodwill-share claims are unfunded — proven algebraically); flagged.
7. **2025 Q25a (Sewak Ltd)** — official PDF table is label-offset; reconstructed as PP&E 5,00,000/3,00,000, NCI 1,40,000/2,00,000, Inventories 1,00,000/50,000, Receivables 1,70,000/1,00,000, Cash 25,000/20,000 (totals tie exactly; CFS reconciles to the rupee). *Note: a parallel process at one point produced a swapped PP&E/NCI mapping — it was rejected; the label-offset mapping above is the one consistent with the PDF layout.*
8. **2021 Q17b** — "Shares were allotted on pro-rata to the applicants of 30,000 shares" is ambiguous; the reading "applications for 30,000 shares accepted for pro-rata (factor 4/5), 9,000 rejected" makes Gama's 4,800 allotment consistent (he applied for 6,000); flagged in the answer.
9. **2021 Q15a** — "2 5 th share" is a flattened fraction glyph (verified in the PDF byte stream): read as **2/5th share**; the balance sheet then tallies exactly at 24,500.
10. **2024 Q12** — old profit-sharing ratio of A, B, C not given; journal given with the 45,000 (excess WCR over claim) distributed "in old ratio" (equal → 15,000 each) and noted.
11. **Missing ratios assumed equal (noted in answers):** 2021 Q15b (X & Y), 2022 Q13 (X & Y), 2022 Q20 alternative noted, 2023 Q20 (D, G, T).
12. **2025 Q24b** — balance-sheet title says "A, B and C" but only A and B appear (ratio 3:2); noted as a paper typo.
13. **2024 Q3 (MCQ)** — correct option is **(b) Sacrifice 1/14** (B: 3/7 − 1/2 = −1/14); option (a) "Gain 1/14" is A's effect. Answer key in DB reflects (b).

## 5. Mirror-paper findings (pre-2021, best-effort)

- **Official NBSE question bank** (nbsenl.edu.in/qn-bank/qp) lists Class 12 sessions back to 2000-2001 (incl. 2018-2019, 2019-2020, 2020-2021), but download links are JS-generated; static fetch returns no direct PDF URLs. The 2020-2021 session paper is the 2021 paper already in hand (doc 124).
- **docs.aglasem.com / schools.aglasem.com / onlinefreenotes.com / indcareer.com** mirrors surfaced in search, but guessed direct URLs returned 404 and no verifiable NBSE-format 2018–2020 Accountancy paper could be retrieved within the effort budget.
- **Conclusion:** pre-2021 (2018–2020) papers were **not obtained**; nothing was passed off as official. The DB deliberately covers 2021–2025 (all official). If pre-2021 papers are wanted, they must be pulled interactively from the NBSE question bank (session filter 2018-2019 / 2019-2020 → Accountancy → Class 12 → Commerce).

## 6. Blueprint analysis & syllabus evolution

- **2027 vs 2026:** identical units and weightage (I Partnership 24 / II Companies 24 / III Analysis 12 / IV Cash Flow 10 = 70 + 30 internal; 25 Qs: 10 MCQ(1) + 7 SA(2) + 3 SA(4) + 3 LA(6) + 2 LA(8), internal choice in 6/8-mark questions). Unit-level pattern differs slightly: Unit III 2026 = 2 MCQ + 2 SA-I + 1 LA-I (5 Qs) vs 2027 = 3 SA-I + 1 LA-I (4 Qs); Unit IV 2026 = 1 SA-I + 1 LA-II (2 Qs) vs 2027 = 2 MCQ + 1 LA-II (3 Qs).
- **NPO is legacy:** present in 2021 (Q1, Q2, Q13) and 2022 (Q1, Q3, Q8, Q9) papers; absent from 2023–2025 and from both blueprints → moved to top-level `legacySyllabus` (flagged, full answers retained).
- **Pattern evolution:** 2021 = old NC pattern (17 Qs, 10-mark LA); 2022–2023 = 24-Q pattern with general choice; 2024–2025 = current 25-Q pattern matching the blueprints (MCQs + structured SA/LA + internal choice).

## 7. Repeated-question highlights (26 entries in DB; top ones)

- **CFS preparation** — every single year, usually 2 alternatives (2021 Q16, 2022 Q23/24, 2023 Q23/24, 2024 Q25, 2025 Q25).
- **Redemption of debentures (sources/methods)** — 4 consecutive years (2021 Q12, 2022 Q10, 2023 Q12, 2024 Q14).
- **Share vs debenture** (2022 Q15, 2024 Q22a); **reserve capital vs capital reserve** (2023 Q13, 2025 Q21b); **equity vs preference** (2021 Q10, 2025 Q14); **sacrificing vs gaining ratio** (2023 Q10, 2025 Q19).
- **Admission** (2021 Q15a, 2022 Q19, 2024 Q24a); **retirement** (2022 Q20, 2024 Q24b); **death** (2023 Q19, 2025 Q24a); **dissolution/realisation** (2021 Q15b, 2023 Q20, 2025 Q24b).
- **Interest on capital** (2023 Q8, 2025 Q18); **share issue with calls/default** (2021 Q17b, 2022 Q21, 2023 Q21/22, 2024 Q21b); **purchase consideration via shares/debentures** (2021 Q11, 2024 Q22b, 2025 Q15/22b); **comparative/common-size statements** (2022 Q17, 2023 Q17, 2024 Q23a, 2021 Q14c, 2025 Q23a); **financial-analysis theory** (every year 2021–2025).

## 8. Expected questions for 2027

11 composed expected questions (ch1: 3, ch2: 3, ch3: 3, ch4: 2), each with rationale + confidence (high/medium) and `source: "composed-blueprint-based"` — clearly distinguished from official PYQs. Built from blueprint weightage × PYQ frequency × topics not asked recently (e.g., CFS limitations never asked; purchase-consideration due after 2021/2023 gap; forfeiture-reissue after 2023).

## 9. Quality gates executed

- ✅ `python3 -m json.tool data/accountancy.json` passes.
- ✅ Per-year counts reconciled against printed papers — every printed question number present (automated check, §2).
- ✅ 5 numerical answers re-verified end-to-end with fresh independent computations: 2022 Q23 (CFS net +10,000 ✓), 2023 Q19 (BS tallies 85,000 ✓), 2024 Q24a (BS tallies 10,50,000 ✓), 2025 Q25b (CFS net +1,000 ✓), 2021 Q14b (CR 6.25:1, QR 5:1 ✓). All CFS questions in the DB reconcile to the cash change except the two flagged papers (2022 Q24 no-cash-line; 2023 Q23 printed inconsistency).
- ✅ Every balance sheet / realisation / capital-account answer internally tallies (bank = final payments; BS both sides equal) except the flagged defective papers.
- ✅ MCQs: 44 practice MCQs (11 per chapter) with 4 options, single correct answer, explanation; 20 official MCQs (2024/2025) carry options + answer index + explanation.
- ✅ No content outside `research/subjects/accountancy/`, `data/accountancy.json` was modified.

## 10. Uncertainties / for human review

1. **2023 Q22 interest rate** (item §4.1) — marking scheme needed.
2. **2025 Q24a goodwill clause** — two readings; ₹40,000 (1-year purchase of average profit) used.
3. **2021 Q17b pro-rata wording** — 4/5-factor reading used.
4. **Parallel-process conflict:** during this run another process overwrote `years/2025.json` (17:08) with a variant lacking MCQ `options` arrays and containing a swapped Sewak PP&E/NCI mapping; the verified version was restored and re-merged. The same process also added a benign `number` field to the year files and created `research/subjects/accountancy/build/` (ch*.json, meta.json) — left untouched. **If that pipeline is intentional, its outputs should be reconciled with this DB.**
5. Pre-2021 papers not obtained (§5) — optional next step.
6. 2024 Q8 MCQ (DRR → General Reserve) verified against multiple current answer keys; 2025 Q4 (discount on debentures = capital loss) follows the standard treatment.
