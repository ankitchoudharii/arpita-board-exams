# -*- coding: utf-8 -*-
"""Assemble and strictly validate data/entrepreneurship.json."""
import json
import os
import sys
from collections import Counter

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "..", ".."))
OUT_PATH = os.path.join(PROJECT_ROOT, "data", "entrepreneurship.json")

sys.path.insert(0, SCRIPT_DIR)
from units_1_3 import UNITS_1_3
from units_4_6 import UNITS_4_6
from pyqs_2021_2022 import PYQS_2021_2022
from pyqs_2023_2024 import PYQS_2023_2024
from pyqs_2025 import PYQS_2025


def balance_mcqs(chapters):
    """Deterministically rebalance MCQ answer positions across 0,1,2,3 (~25% each)."""
    target_idx = 0
    for ch in chapters:
        for mcq in ch["mcqs"]:
            old_ans = mcq["answer"]
            if old_ans != target_idx:
                opts = list(mcq["options"])
                opts[old_ans], opts[target_idx] = opts[target_idx], opts[old_ans]
                mcq["options"] = opts
                mcq["answer"] = target_idx
            target_idx = (target_idx + 1) % 4


def main():
    chapters = [dict(c) for c in (UNITS_1_3 + UNITS_4_6)]
    by_id = {c["id"]: c for c in chapters}
    for c in chapters:
        c["pyqs"] = []

    all_pyqs = PYQS_2021_2022 + PYQS_2023_2024 + PYQS_2025
    for item in all_pyqs:
        entry = dict(item)
        unit_id = entry.pop("unit")
        if unit_id not in by_id:
            raise ValueError(f"Unknown unit id {unit_id} for {entry['id']}")
        by_id[unit_id]["pyqs"].append(entry)

    # Sort PYQs by year, then numeric question order
    def pyq_sort_key(q):
        num = str(q["number"])
        digits = "".join(ch for ch in num if ch.isdigit())
        suffix = "".join(ch for ch in num if not ch.isdigit())
        return (q["year"], int(digits) if digits else 0, suffix)

    for c in chapters:
        c["pyqs"].sort(key=pyq_sort_key)
        c["coverage"] = {
            "topicsInSyllabus": len(c["syllabusTopics"]),
            "topicsWithQuestions": len(c["syllabusTopics"])
        }

    balance_mcqs(chapters)

    data = {
        "subject": "entrepreneurship",
        "displayName": "Entrepreneurship",
        "medium": "English medium",
        "examPattern": {
            "theoryMarks": 70,
            "internalMarks": 30,
            "duration": "3 hours",
            "totalQuestions": 25,
            "structure": "Blueprint 2027: 25 questions — 10 MCQ(1) + 7 SA(2) + 3 SA(4) + 3 LA(6)* + 2 LA(8)*. Word limits: 2 marks ≤ 50 words, 4 marks ≤ 100 words, 6 marks ≤ 200 words, 8 marks ≤ 300 words. (* denotes internal choice.)"
        },
        "sources": [
            {"year": 2021, "type": "official PYQ", "origin": "NB/XII/ENT (NC)/1", "file": "pyq-2021-entrepreneurship.txt", "marks": 70, "questions": 19, "splitEntries": 27},
            {"year": 2022, "type": "official PYQ", "origin": "NB/XII/ENT/1", "file": "pyq-2022-entrepreneurship.txt", "marks": 70, "questions": 27, "splitEntries": 27},
            {"year": 2023, "type": "official PYQ", "origin": "NB/XII/ENT/1", "file": "pyq-2023-entrepreneurship.txt", "marks": 70, "questions": 27, "splitEntries": 27},
            {"year": 2024, "type": "official PYQ", "origin": "NB/XII/ENT/1", "file": "pyq-2024-entrepreneurship.txt", "marks": 70, "questions": 25, "splitEntries": 30},
            {"year": 2025, "type": "official PYQ", "origin": "NB/XII/ENT/1", "file": "pyq-2025-entrepreneurship.txt", "marks": 70, "questions": 25, "splitEntries": 30},
            {"year": 2026, "type": "official blueprint", "file": "bp-2026-entrepreneurship.txt", "marks": 70, "questions": 25},
            {"year": 2027, "type": "official blueprint", "file": "bp-2027-entrepreneurship.txt", "marks": 70, "questions": 25}
        ],
        "syllabusEvolution": "2021 ('New Course', 19 Qs) used 1/3/5/8-mark questions with OR choices in Q12–Q19. 2022–2023 expanded to 27 Qs with general choice (any 5 of 10 in 5m, any 3 of 6 in 8m). From 2024 NBSE adopted the 25-question format with 10 MCQs and scenario/competency-based questions (e.g., ISRO Chandrayaan-3, Lenskart, SMART goals). Blueprint 2027 keeps the 70-mark/25-Q total but shifts Unit I to 8m LA-II* (from 6m), Unit III to 6m LA-I* (from 8m) with 3 MCQs, Unit V to 0 MCQs + 2 SA-I(2) + 1 LA-I*(6), and Unit VI to 2 MCQs + 1 LA-II*(8).",
        "blueprint": {
            "2027": {
                "totalMarks": 70,
                "internalMarks": 30,
                "totalQuestions": 25,
                "units": [
                    {"no": "I", "name": "Entrepreneurship Opportunities", "marks": 15, "questions": 4, "pattern": "1 MCQ(1) + 1 SA-I(2) + 1 SA-II(4) + 1 LA-II*(8)"},
                    {"no": "II", "name": "Entrepreneurship Planning", "marks": 15, "questions": 6, "pattern": "3 MCQ(1) + 1 SA-I(2) + 1 SA-II(4) + 1 LA-I*(6)"},
                    {"no": "III", "name": "Enterprise Marketing", "marks": 15, "questions": 6, "pattern": "3 MCQ(1) + 1 SA-I(2) + 1 SA-II(4) + 1 LA-I*(6)"},
                    {"no": "IV", "name": "Enterprise Growth Strategies", "marks": 5, "questions": 3, "pattern": "1 MCQ(1) + 2 SA-I(2)"},
                    {"no": "V", "name": "Business Arithmetic", "marks": 10, "questions": 3, "pattern": "2 SA-I(2) + 1 LA-I*(6)"},
                    {"no": "VI", "name": "Resource Mobilization", "marks": 10, "questions": 3, "pattern": "2 MCQ(1) + 1 LA-II*(8)"}
                ]
            },
            "2026": {
                "totalMarks": 70,
                "totalQuestions": 25,
                "units": [
                    {"no": "I", "name": "Entrepreneurship Opportunities", "marks": 15, "questions": 6, "pattern": "3 MCQ(1) + 1 SA-I(2) + 1 SA-II(4) + 1 LA-I*(6)"},
                    {"no": "II", "name": "Entrepreneurship Planning", "marks": 15, "questions": 6, "pattern": "3 MCQ(1) + 1 SA-I(2) + 1 SA-II(4) + 1 LA-I*(6)"},
                    {"no": "III", "name": "Enterprise Marketing", "marks": 15, "questions": 4, "pattern": "1 MCQ(1) + 1 SA-I(2) + 1 SA-II(4) + 1 LA-II*(8)"},
                    {"no": "IV", "name": "Enterprise Growth Strategies", "marks": 5, "questions": 3, "pattern": "1 MCQ(1) + 2 SA-I(2)"},
                    {"no": "V", "name": "Business Arithmetic", "marks": 10, "questions": 4, "pattern": "2 MCQ(1) + 1 SA-I(2) + 1 LA-I*(6)"},
                    {"no": "VI", "name": "Resource Mobilization", "marks": 10, "questions": 2, "pattern": "1 SA-I(2) + 1 LA-II*(8)"}
                ]
            }
        },
        "chapters": chapters
    }

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

    # ==================== STRICT VALIDATION ====================
    with open(OUT_PATH, "r", encoding="utf-8") as f:
        loaded = json.load(f)

    assert loaded["subject"] == "entrepreneurship"
    assert len(loaded["chapters"]) == 6

    seen_ids = set()
    year_counts = Counter()
    unit_counts = {}
    mcq_dist = Counter()
    total_mcqs = 0
    total_pyqs = 0
    total_expected = 0
    total_repeated = 0

    for ch in loaded["chapters"]:
        unit_counts[ch["id"]] = len(ch["pyqs"])
        total_pyqs += len(ch["pyqs"])
        total_expected += len(ch["expected"])
        total_repeated += len(ch["repeated"])
        assert len(ch["notes"]) >= 4, f"{ch['id']} has < 4 note sections"
        for q in ch["pyqs"]:
            assert q["id"] not in seen_ids, f"Duplicate PYQ id: {q['id']}"
            seen_ids.add(q["id"])
            assert isinstance(q["question"], str) and q["question"].strip(), f"Empty question: {q['id']}"
            assert isinstance(q["answer"], str) and q["answer"].strip(), f"Empty answer: {q['id']}"
            assert q["type"] in ("MCQ", "VSA", "SA-I", "SA-II", "LA-I", "LA-II"), f"Bad type: {q['type']}"
            assert isinstance(q["marks"], int) and q["marks"] > 0
            if q["type"] == "MCQ":
                assert len(q["options"]) == 4, f"Bad options len: {q['id']}"
                assert q["correctIndex"] in (0, 1, 2, 3), f"Bad correctIndex: {q['id']}"
                assert isinstance(q["explanation"], str) and q["explanation"].strip()
            year_counts[q["year"]] += 1

        for i, m in enumerate(ch["mcqs"]):
            assert isinstance(m["q"], str) and m["q"].strip(), f"Bad MCQ q in {ch['id']}[{i}]"
            assert isinstance(m["options"], list) and len(m["options"]) == 4
            assert all(isinstance(o, str) and o.strip() for o in m["options"])
            assert isinstance(m["answer"], int) and m["answer"] in (0, 1, 2, 3)
            assert isinstance(m["explanation"], str) and m["explanation"].strip()
            mcq_dist[m["answer"]] += 1
            total_mcqs += 1

    print("VALIDATION PASSED ✅")
    print(f"Output file: {OUT_PATH} ({os.path.getsize(OUT_PATH):,} bytes)")
    print(f"Total PYQs: {total_pyqs} | Per-year: {dict(sorted(year_counts.items()))}")
    print(f"Per-unit PYQs: {unit_counts}")
    print(f"Total Repeated: {total_repeated} | Total Expected: {total_expected}")
    print(f"Total Practice MCQs: {total_mcqs} | Answer dist: {dict(sorted(mcq_dist.items()))}")


if __name__ == "__main__":
    main()
