# -*- coding: utf-8 -*-
"""Assemble and validate data/alternative-english.json."""
import json
import os
import sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, HERE)

from part1_prose_poetry import PROSE_AND_POETRY_CHAPTERS
from part2_drama_fiction import DRAMA_AND_FICTION_CHAPTERS
from part3_grammar_reading import GRAMMAR_AND_READING_CHAPTERS

chapters = (
    PROSE_AND_POETRY_CHAPTERS
    + DRAMA_AND_FICTION_CHAPTERS
    + GRAMMAR_AND_READING_CHAPTERS
)

# Rotate MCQ options deterministically per question index so answers are strictly ~25% each on 0, 1, 2, 3
idx_counter = 0
for ch in chapters:
    for m in ch["mcqs"]:
        target = idx_counter % 4
        cur = m["answer"]
        opts = list(m["options"])
        if cur != target:
            opts[cur], opts[target] = opts[target], opts[cur]
            m["options"] = opts
            m["answer"] = target
        idx_counter += 1

data = {
    "subject": "alternative-english",
    "displayName": "Alternative English",
    "medium": "English medium",
    "examPattern": {
        "theoryMarks": 80,
        "internalMarks": 20,
        "duration": "3 hours",
        "totalQuestions": 28,
        "structure": "Blueprint 2027: 7 MCQ(1) + 5 VSA(1) + 6 SA-I(2) + 3 SA-II(3) + 3 SA-III(4) + 4 LA-I(5) = 28 questions, 80 marks; Sections A (Literature: Prose, Poetry, Drama, Fiction), B (Grammar), C (Reading)."
    },
    "sources": [
        {
            "id": "bp-2027",
            "type": "official",
            "label": "NBSE Blueprint of Question Paper 2027 — Alternative English (Annexure I)",
            "file": "research/bp/bp-2027-alternative-english.txt"
        },
        {
            "id": "bp-2026",
            "type": "official",
            "label": "NBSE Blueprint of Question Paper 2026 — Alternative English (Annexure I)",
            "file": "research/bp/bp-2026-alternative-english.txt"
        },
        {
            "id": "pyq-2021",
            "type": "official",
            "label": "NBSE HSSLC 2021 Alternative English (NB/XII/AEN/1)",
            "file": "research/extracted/pyq-2021-alternative-english.txt",
            "note": "Full marks 90; includes Section F Writing (Q22 Essay, 10m), removed from 2022 onwards. Prepositions & Conjunctions were 5m each."
        },
        {
            "id": "pyq-2022",
            "type": "official",
            "label": "NBSE HSSLC 2022 Alternative English (NB/XII/AEN/1)",
            "file": "research/extracted/pyq-2022-alternative-english.txt",
            "note": "Full marks 80; Common Errors added (3m) and Conjunctions 4m. Minor printing typos noted ('goal' for 'gaol' in Q5; 'decribed' in Q12)."
        },
        {
            "id": "pyq-2023",
            "type": "official",
            "label": "NBSE HSSLC 2023 Alternative English (NB/XII/AEN/1)",
            "file": "research/extracted/pyq-2023-hsslc-compiled.txt",
            "note": "Full marks 80; Grammar fixed at 3+3+4 = 10 marks."
        },
        {
            "id": "pyq-2024",
            "type": "official",
            "label": "NBSE HSSLC 2024 Alternative English (NB/XII/AEN/1)",
            "file": "research/extracted/pyq-2024-alternative-english.txt",
            "note": "Full marks 80; first year with MCQ pattern (4 prose + 2 poetry + 4 reading MCQs)."
        },
        {
            "id": "pyq-2025",
            "type": "official",
            "label": "NBSE HSSLC 2025 Alternative English (NB/XII/AEN/1)",
            "file": "research/extracted/pyq-2025-alternative-english.txt",
            "note": "Full marks 80; follows MCQ + extract + grammar + reading pattern."
        }
    ],
    "syllabusEvolution": (
        "In 2021, Alternative English carried 90 theory marks including a 10-mark Essay (Section F Writing) "
        "and 5 marks each for Prepositions and Conjunctions (no Common Errors). From 2022 onwards, the Essay section "
        "was discontinued, Common Errors was added, and total theory marks became 80 (Grammar: 3 Prepositions + 3 Conjunctions "
        "+ 4 Common Errors from 2023 onwards; 2022 had 4 Conjunctions + 3 Common Errors). In 2024, NBSE introduced MCQs "
        "in Literature and Reading. Blueprint 2026 vs 2027 keep the exact same 14 chapters and 28-question / 80-mark structure, "
        "shifting only internal Prose and Poetry question distributions (e.g., Letter to My Daughter 5→7, Of Followers and Friends 3→6, "
        "The Last Lesson 8→4, Knowledge and Wisdom 4→3, My Last Duchess 1→2, Indian Weavers 2→1)."
    ),
    "blueprint": {
        "2027": {
            "totalQuestions": 28,
            "totalMarks": 80,
            "breakdown": "7 MCQ(1) + 5 VSA(1) + 6 SA-I(2) + 3 SA-II(3) + 3 SA-III(4) + 4 LA-I(5)",
            "rowTotals": {
                "alt-prose-1": {"questions": 3, "marks": 7},
                "alt-prose-2": {"questions": 2, "marks": 3},
                "alt-prose-3": {"questions": 2, "marks": 6},
                "alt-prose-4": {"questions": 2, "marks": 4},
                "alt-poem-1": {"questions": 2, "marks": 6},
                "alt-poem-2": {"questions": 2, "marks": 6},
                "alt-poem-3": {"questions": 1, "marks": 2},
                "alt-poem-4": {"questions": 1, "marks": 1},
                "alt-drama-1": {"questions": 3, "marks": 10},
                "alt-fiction-1": {"questions": 5, "marks": 15},
                "alt-gram-1": {"questions": 1, "marks": 3},
                "alt-gram-2": {"questions": 1, "marks": 3},
                "alt-gram-3": {"questions": 1, "marks": 4},
                "alt-reading-1": {"questions": 2, "marks": 10}
            }
        }
    },
    "chapters": chapters
}

out_path = os.path.join(ROOT, "data", "alternative-english.json")
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

# ------------------ VALIDATION ------------------
raw = open(out_path, "r", encoding="utf-8").read()
assert "[verify]" not in raw.lower(), "Found [verify] marker!"
loaded = json.loads(raw)

assert loaded["subject"] == "alternative-english"
assert len(loaded["chapters"]) == 14, f"Expected 14 chapters, got {len(loaded['chapters'])}"

pyq_ids = set()
year_counts = Counter()
mcq_ans_dist = Counter()
total_pyqs = 0
total_mcqs = 0
total_exp = 0
total_rep = 0

weight_sum = 0
for ch in loaded["chapters"]:
    weight_sum += ch["weightage"]
    assert ch["id"] and ch["name"] and ch["kind"]
    assert len(ch["notes"]) >= 2, f"Few notes in {ch['id']}"
    for p in ch["pyqs"]:
        assert p["id"] not in pyq_ids, f"Duplicate pyq id: {p['id']}"
        pyq_ids.add(p["id"])
        assert isinstance(p["question"], str) and p["question"].strip(), f"Empty question {p['id']}"
        assert isinstance(p["answer"], str) and p["answer"].strip(), f"Empty answer {p['id']}"
        assert isinstance(p["year"], int) and 2021 <= p["year"] <= 2025
        year_counts[p["year"]] += 1
        total_pyqs += 1
        if p.get("type") == "MCQ":
            assert len(p["options"]) == 4
            assert isinstance(p["correctIndex"], int) and 0 <= p["correctIndex"] <= 3
            assert p.get("explanation", "").strip()
    for m in ch["mcqs"]:
        assert isinstance(m["q"], str) and m["q"].strip()
        assert isinstance(m["options"], list) and len(m["options"]) == 4
        assert all(isinstance(o, str) and o.strip() for o in m["options"])
        assert isinstance(m["answer"], int) and 0 <= m["answer"] <= 3
        assert isinstance(m["explanation"], str) and m["explanation"].strip()
        mcq_ans_dist[m["answer"]] += 1
        total_mcqs += 1
    for e in ch["expected"]:
        assert e["question"].strip() and e["answer"].strip()
        assert e["source"] == "composed-blueprint-based"
        total_exp += 1
    total_rep += len(ch["repeated"])

assert weight_sum == 80, f"Expected weightage sum 80, got {weight_sum}"

print("VALIDATION PASSED!")
print(f"Output: {out_path}")
print(f"Chapters: {len(loaded['chapters'])}, Total weightage: {weight_sum}")
print(f"Total PYQs: {total_pyqs}")
print(f"PYQs per year: {dict(sorted(year_counts.items()))}")
print(f"Total Repeated: {total_rep}, Total Expected: {total_exp}, Total MCQs: {total_mcqs}")
print(f"MCQ answer distribution: {dict(sorted(mcq_ans_dist.items()))}")
print("\nPer-chapter counts:")
for ch in loaded["chapters"]:
    print(f"  {ch['id']:14s} | {ch['weightage']:2d}m | pyq={len(ch['pyqs']):2d} | rep={len(ch['repeated'])} | exp={len(ch['expected'])} | mcq={len(ch['mcqs']):2d} | {ch['name']}")
