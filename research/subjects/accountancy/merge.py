# -*- coding: utf-8 -*-
"""Merge per-year PYQ files + chapter content into data/accountancy.json."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chapter_content import CH1, CH2, CH3, CH4, LEGACY_NPO

BASE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
YEARS = os.path.join(BASE, "research", "subjects", "accountancy", "years")

years_data = {}
for y in (2021, 2022, 2023, 2024, 2025):
    with open(os.path.join(YEARS, f"{y}.json"), encoding="utf-8") as f:
        years_data[y] = json.load(f)

# ---------------- chapters ----------------
def mk_chapter(cid, name, unit, weightage, content, pyqs):
    return {
        "id": cid,
        "name": name,
        "blueprintUnit": unit,
        "weightage": weightage,
        "syllabusTopics": content["syllabusTopics"],
        "notes": content["notes"],
        "pyqs": pyqs,
        "repeated": [],   # filled below
        "expected": content["expected"],
        "mcqs": content["mcqs"],
        "coverage": {"topicsInSyllabus": len(content["syllabusTopics"]), "topicsWithQuestions": 0},
    }

chapters = [
    mk_chapter("acc-ch1", "Accounting for Partnership Firm", "I", 24, CH1, []),
    mk_chapter("acc-ch2", "Accounting for Companies", "II", 24, CH2, []),
    mk_chapter("acc-ch3", "Analysis of Financial Statements", "III", 12, CH3, []),
    mk_chapter("acc-ch4", "Cash Flow Statement", "IV", 10, CH4, []),
]
legacy_questions = []

for y in (2021, 2022, 2023, 2024, 2025):
    for q in years_data[y]["questions"]:
        q = dict(q)
        q["year"] = y
        if q["chapter"] in ("legacy-npo", "legacy-syl-npo"):
            lq = dict(q)
            lq["legacy"] = True
            lq["legacyTopic"] = "Not-for-Profit Organisation accounts (in syllabus until 2022; removed from 2023 onward)"
            legacy_questions.append(lq)
        else:
            for ch in chapters:
                if ch["id"] == q["chapter"]:
                    ch["pyqs"].append(q)
                    break
            else:
                raise SystemExit(f"unmapped chapter {q['chapter']} for {q['id']}")

# coverage counts (manually verified against the question sets)
coverage = {"acc-ch1": (12, 11), "acc-ch2": (11, 11), "acc-ch3": (11, 11), "acc-ch4": (9, 8)}
for ch in chapters:
    ch["coverage"] = {"topicsInSyllabus": coverage[ch["id"]][0], "topicsWithQuestions": coverage[ch["id"]][1]}

# ---------------- repeated analysis ----------------
repeated = {
    "acc-ch1": [
        {"question": "Admission of a partner — prepare Revaluation A/c, Partners' Capital A/cs and new Balance Sheet (goodwill, revaluation, reserves)", "years": [2021, 2022, 2024], "pattern": "8–10 mark LA with balance sheet; goodwill premium in cash; revaluation of selected assets; reserves distributed in old ratio", "answer": "See acc-2021-q15a, acc-2022-q19, acc-2024-q24a for full worked solutions."},
        {"question": "Retirement of a partner — revaluation, goodwill share through gaining partners, capital/loan treatment", "years": [2022, 2024], "pattern": "10/8-mark LA; goodwill valued and share adjusted through remaining partners' capitals; fixed capital or loan-account options", "answer": "See acc-2022-q20 and acc-2024-q24b."},
        {"question": "Death of a partner — executor's entitlements (capital, reserves, profit share on average basis, goodwill)", "years": [2023, 2025], "pattern": "8–10 mark LA; profit up to death on average of past years' profits (sometimes less X%); goodwill per deed; executor's account", "answer": "See acc-2023-q19 and acc-2025-q24a."},
        {"question": "Dissolution of a firm — Realisation A/c, Bank A/c, Partners' Capital A/cs", "years": [2021, 2023, 2025], "pattern": "10/8-mark LA; assets sold/taken by partners at agreed values; discount on creditors; realisation expenses; joint-life policy variants", "answer": "See acc-2021-q15b, acc-2023-q20, acc-2025-q24b."},
        {"question": "Interest on capital with varying capitals/dates", "years": [2023, 2025], "pattern": "3–4 mark SA; period-wise computation @ fixed rate", "answer": "See acc-2023-q8 and acc-2025-q18."},
        {"question": "Change in profit-sharing ratio — sacrificing/gaining computation and goodwill/reserve adjustments", "years": [2021, 2023, 2024], "pattern": "3-mark SA journal + 1-mark MCQ variant (2024 Q3 gain/sacrifice)", "answer": "See acc-2021-q9, acc-2023-q9, acc-2024-q3."},
        {"question": "Sacrificing ratio vs gaining ratio (differences)", "years": [2023, 2025], "pattern": "3/4-mark theory; 3–4 points of difference", "answer": "See acc-2023-q10 and acc-2025-q19."},
        {"question": "Partnership deed (meaning/also called/mandatory?)", "years": [2021, 2024, 2025], "pattern": "1-mark VSA/MCQ definition", "answer": "Deed = Articles of Partnership; not mandatory; default Act rules apply in its absence (acc-2021-q3, acc-2024-q1, acc-2025-q1)."},
        {"question": "P&L Appropriation Account — why prepared / with salary & commission", "years": [2021, 2022], "pattern": "1-mark reason + 6-mark preparation with sequential commissions", "answer": "See acc-2021-q4, acc-2022-q13."},
        {"question": "Realisation Account — meaning/nature", "years": [2022, 2025], "pattern": "1-mark definition; nominal account", "answer": "See acc-2022-q5, acc-2025-q2."},
        {"question": "Treatment of accumulated profits/reserves on reconstitution", "years": [2021, 2023, 2024], "pattern": "1-mark treatment + 2-mark journal (WCR with claim)", "answer": "Old ratio distribution; see acc-2021-q5, acc-2023-q3, acc-2024-q12."},
    ],
    "acc-ch2": [
        {"question": "Sources/methods of redemption of debentures", "years": [2021, 2022, 2023, 2024], "pattern": "3-mark explain (2021/2022/2023) and 2-mark brief (2024) — asked in FOUR consecutive years", "answer": "Out of profits (via DRR), new issue proceeds, securities premium/capital profits, market purchase, sale of assets; methods: instalments, conversion, market purchase (acc-2021-q12, acc-2022-q10, acc-2023-q12, acc-2024-q14)."},
        {"question": "Difference between a share and a debenture", "years": [2022, 2024], "pattern": "6 marks — six bases/points of difference", "answer": "Ownership vs debt; fixed interest vs dividend; risk; repayment; voting; security; priority (acc-2022-q15, acc-2024-q22a)."},
        {"question": "Reserve capital vs capital reserve", "years": [2023, 2025], "pattern": "6 marks — six differences", "answer": "Uncalled capital callable only on winding up vs capital profits reserve; special resolution; utilisation; winding-up treatment (acc-2023-q13, acc-2025-q21b)."},
        {"question": "Equity shares vs preference shares", "years": [2021, 2025], "pattern": "3 marks (2021, three points) / 2 marks (2025, two points)", "answer": "Fixed vs fluctuating dividend; priority; arrears; repayment; voting (acc-2021-q10, acc-2025-q14)."},
        {"question": "Purchase of business/assets paid by issue of shares/debentures (purchase consideration)", "years": [2021, 2024, 2025], "pattern": "3-mark journal (2021), 6-mark with par/premium/discount variants (2024), 2-mark premium issue (2025 Q15), 6-mark mixed payment (2025 Q22b)", "answer": "Business Purchase & Vendor accounts; debentures at issue price; discount/premium accounts (acc-2021-q11, acc-2024-q22b, acc-2025-q15, acc-2025-q22b)."},
        {"question": "Issue of shares with calls, pro-rata allotment and defaulters (calls-in-arrears)", "years": [2021, 2022, 2023, 2024], "pattern": "6–10 mark journal; excess application money adjustment; interest on arrears", "answer": "See acc-2021-q17b, acc-2022-q21, acc-2023-q21/q22, acc-2024-q21b."},
        {"question": "Forfeiture and re-issue of shares", "years": [2023, 2024], "pattern": "6-mark journal (2023 Q14 full forfeiture+reissue; 2024 Q21b forfeiture only)", "answer": "Share Capital Dr to Share Forfeiture; reissue gain to Capital Reserve (acc-2023-q14, acc-2024-q21b)."},
        {"question": "Features of debentures / types of debentures", "years": [2022, 2023], "pattern": "6 marks — six features (2022 Q22) or six types (2023 Q15)", "answer": "See acc-2022-q22, acc-2023-q15."},
    ],
    "acc-ch3": [
        {"question": "Current ratio & quick ratio (compute/find)", "years": [2021, 2023, 2024, 2025], "pattern": "6-mark computation (2021 Q14b, 2023 Q18) + MCQs on ideal ratios (2024 Q10, 2025 Q7/Q8)", "answer": "CR = CA/CL (ideal 2:1); QR = QA/CL (ideal 1:1); see acc-2021-q14b, acc-2023-q18."},
        {"question": "Comparative Statement (Balance Sheet / Profit & Loss)", "years": [2022, 2023, 2025], "pattern": "6-mark preparation — absolute and % changes", "answer": "See acc-2022-q17 (BS), acc-2023-q17 (P&L), acc-2025-q23a (P&L)."},
        {"question": "Common-size statement (P&L / Balance Sheet)", "years": [2021, 2024], "pattern": "6-mark preparation with % of base", "answer": "See acc-2021-q14c (P&L), acc-2024-q23a (BS)."},
        {"question": "Objectives/uses/limitations of financial analysis & interested users", "years": [2021, 2022, 2023, 2024, 2025], "pattern": "Theory every year — 6/3/2 marks; users (2021), objectives (2022, 2025), limitations (2023), uses (2024)", "answer": "See acc-2021-q14a, acc-2022-q11, acc-2023-q16, acc-2024-q15, acc-2025-q17."},
        {"question": "Turnover / other ratios (GP ratio, WCT, proprietary, total-assets-to-debt, receivables/payables turnover, inventory turnover)", "years": [2022, 2024, 2025], "pattern": "3–6 mark computation; multiple ratios in one question", "answer": "See acc-2022-q18, acc-2024-q16/q23b, acc-2025-q23b."},
    ],
    "acc-ch4": [
        {"question": "Prepare a Cash Flow Statement from two Balance Sheets (with internal choice)", "years": [2021, 2022, 2023, 2024, 2025], "pattern": "THE annual heavyweight: 10 marks in 2021–2023 (two alternatives), 8 marks in 2024–2025 (internal choice); always 2 variants", "answer": "See acc-2021-q16a/b, acc-2022-q23/24, acc-2023-q23/24, acc-2024-q25a/b, acc-2025-q25a/b."},
        {"question": "Classification of cash flows / non-cash items", "years": [2022, 2024, 2025], "pattern": "1–2 mark: examples of non-cash items (2022 Q2), inflow/outflow/no-flow classification (2024 Q17), AS-3 & planning-range MCQs (2025 Q9/Q10)", "answer": "See acc-2022-q2, acc-2024-q17, acc-2025-q9/q10."},
    ],
}
for ch in chapters:
    ch["repeated"] = repeated[ch["id"]]

# ---------------- blueprint ----------------
blueprint = {
    "2027": {
        "totalQuestions": 25, "totalTheoryMarks": 70, "internalMarks": 30, "duration": "3 hours",
        "units": {
            "I": {"name": "Accounting for Partnership Firm", "marks": 24, "questions": 9,
                  "pattern": "MCQ 4×1; SA 2×2; SA 2×4; LA-II 1×8 (internal choice)"},
            "II": {"name": "Accounting for Companies", "marks": 24, "questions": 9,
                   "pattern": "MCQ 4×1; SA 2×2; SA 1×4; LA-I 2×6 (internal choice)"},
            "III": {"name": "Analysis of Financial Statement", "marks": 12, "questions": 4,
                    "pattern": "SA 3×2; LA-I 1×6 (internal choice)"},
            "IV": {"name": "Cash Flow Statement", "marks": 10, "questions": 3,
                   "pattern": "MCQ 2×1; LA-II 1×8 (internal choice)"},
        },
        "overallTypeDistribution": "MCQ 10×1 + SA 7×2 + SA 3×4 + LA 3×6 + LA 2×8 = 25 questions / 70 marks; *internal choice in all 6- and 8-mark questions",
    },
    "2026": {
        "totalQuestions": 25, "totalTheoryMarks": 70, "internalMarks": 30, "duration": "3 hours",
        "units": {
            "I": {"name": "Accounting for Partnership Firm", "marks": 24, "questions": 9,
                  "pattern": "MCQ 4×1; SA 2×2; SA 2×4; LA-II 1×8 (internal choice)"},
            "II": {"name": "Accounting for Companies", "marks": 24, "questions": 9,
                   "pattern": "MCQ 4×1; SA 2×2; SA 1×4; LA-I 2×6 (internal choice)"},
            "III": {"name": "Analysis of Financial Statement", "marks": 12, "questions": 5,
                    "pattern": "MCQ 2×1; SA 2×2; LA-I 1×6 (internal choice)"},
            "IV": {"name": "Cash Flow Statement", "marks": 10, "questions": 2,
                   "pattern": "SA 1×2; LA-II 1×8 (internal choice)"},
        },
        "overallTypeDistribution": "MCQ 10×1 + SA 7×2 + SA 3×4 + LA 3×6 + LA 2×8 = 25 questions / 70 marks (same totals as 2027; unit-level distribution differs)",
    },
}

syllabus_evolution = (
    "The 2027 and 2026 blueprints contain the SAME four units with identical weightage — I Accounting for Partnership Firm (24), "
    "II Accounting for Companies (24), III Analysis of Financial Statement (12), IV Cash Flow Statement (10) = 70 theory + 30 internal. "
    "Neither blueprint includes Not-for-Profit Organisation (NPO) accounts. The unit-level question patterns differ slightly: 2026 Unit III "
    "= 2 MCQ + 2 SA-I + 1 LA-I (5 questions) vs 2027 Unit III = 3 SA-I + 1 LA-I (4 questions); 2026 Unit IV = 1 SA-I + 1 LA-II (2 questions) "
    "vs 2027 Unit IV = 2 MCQ + 1 LA-II (3 questions); overall totals are identical (25 questions, 10 MCQ + 7 SA-I + 3 SA-II + 3 LA-I + 2 LA-II). "
    "Syllabus evolution visible in the PYQs: the 2021 paper (last year of the old 'New Course' pattern, 17 questions) and the 2022 paper (24 questions) "
    "still carried NPO questions (legacy/dead... i.e., legacy, entrance fee, Receipts & Payments, Income & Expenditure, Subscription, P&L Adjustment A/c). "
    "From 2023 onward NPO disappeared entirely. The 2024 and 2025 papers introduced the current 25-question pattern (10 MCQs + structured SA/LA with "
    "internal choice in 6/8-mark questions) that matches the 2026/2027 blueprints. Partnership fundamentals (deed, rights/duties, liability) remain "
    "within Unit I; no separate 'partnership fundamentals' unit exists in either blueprint."
)

sources = [
    {"year": 2021, "type": "official PYQ", "origin": "nbsenl.edu.in doc 124 (NB/XII/ACC (NC)/1 — New Course, 17 questions)", "file": "research/extracted/pyq-2021-accountancy.txt", "pdf": "research/sources/pyq-2021-accountancy.pdf"},
    {"year": 2022, "type": "official PYQ", "origin": "nbsenl.edu.in doc 279 (NB/XII/ACC/1, 24 questions)", "file": "research/extracted/pyq-2022-accountancy.txt", "pdf": "research/sources/pyq-2022-accountancy.pdf"},
    {"year": 2023, "type": "official PYQ", "origin": "nbsenl.edu.in HSSLC 2023 compilation, ACC section (pages NB/XII/ACC/1)", "file": "research/extracted/pyq-2023-hsslc-compiled.txt (lines 791–1002)", "pdf": "research/sources/pyq-2023-hsslc-compiled.pdf (pages 23–27)"},
    {"year": 2024, "type": "official PYQ", "origin": "nbsenl.edu.in HSSLC 2024 compilation, ACC section (pages NB/XII/ACC/1)", "file": "research/extracted/pyq-2024-hsslc-compiled.txt (lines 2831–3099)", "pdf": "research/sources/pyq-2024-hsslc-compiled.pdf"},
    {"year": 2025, "type": "official PYQ", "origin": "nbsenl.edu.in HSSLC 2025 compilation, ACC section (pages NB/XII/ACC/1)", "file": "research/extracted/pyq-2025-hsslc-compiled.txt (lines 2519–2823)", "pdf": "research/sources/pyq-2025-hsslc-compiled.pdf (pages 65–71)"},
    {"year": None, "type": "official blueprint", "origin": "nbsenl.edu.in Blueprint HSSLC 2027 — Accountancy", "file": "research/bp/bp-2027-accountancy.txt", "pdf": "research/sources/blueprint-hsslc-2027.pdf"},
    {"year": None, "type": "official blueprint", "origin": "nbsenl.edu.in Blueprint HSSLC 2026 — Accountancy", "file": "research/bp/bp-2026-accountancy.txt", "pdf": "research/sources/blueprint-hsslc-2026.pdf"},
]

data = {
    "subject": "accountancy",
    "displayName": "Accountancy",
    "medium": "English",
    "examPattern": {
        "theoryMarks": 70,
        "internalMarks": 30,
        "duration": "3 hours",
        "structure": "25 questions: 10 MCQ(1) + 7 SA-I(2) + 3 SA-II(4) + 3 LA-I(6) + 2 LA-II(8), internal choice in 6- and 8-mark questions — per Blueprint 2027",
    },
    "sources": sources,
    "syllabusEvolution": syllabus_evolution,
    "blueprint": blueprint,
    "chapters": chapters,
    "legacySyllabus": [
        {
            "id": "acc-legacy-npo",
            "name": "Not-for-Profit Organisation Accounts (LEGACY — not in 2026/2027 syllabus)",
            "flag": "Questions from the old syllabus (asked in 2021–2022 papers). Retained for practice and for older-papers reference only; NOT expected for 2027.",
            "syllabusTopics": LEGACY_NPO["syllabusTopics"],
            "pyqs": legacy_questions,
        }
    ],
}

out = os.path.join(BASE, "data", "accountancy.json")
with open(out, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=1)

# stats
total = sum(len(c["pyqs"]) for c in chapters) + len(legacy_questions)
per_year = {}
for y in (2021, 2022, 2023, 2024, 2025):
    per_year[y] = len(years_data[y]["questions"])
print("written:", out)
print("total question entries:", total)
print("per-year entries:", per_year)
for c in chapters:
    print(c["id"], "pyqs:", len(c["pyqs"]), "mcqs:", len(c["mcqs"]), "expected:", len(c["expected"]), "repeated:", len(c["repeated"]))
print("legacy:", len(legacy_questions))
