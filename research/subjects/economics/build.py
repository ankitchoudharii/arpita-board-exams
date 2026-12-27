#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build data/economics.json from year files (verbatim PYQs + answers) and
content files (chapter notes, MCQs, repeated/expected, coverage).

Usage: python3 build.py   (run from research/subjects/economics/)
Also writes intermediates years/<year>.json.
"""
import importlib.util
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))  # project root
OUT_JSON = os.path.join(ROOT, "data", "economics.json")
YEARS_DIR = os.path.join(HERE, "years")
CONTENT_DIR = os.path.join(HERE, "content")

YEARS = [2021, 2022, 2023, 2024, 2025]
CHAPTER_IDS = ["eco-p1c1", "eco-p1c2", "eco-p1c3", "eco-p1c4", "eco-p1c5",
               "eco-p2c1", "eco-p2c2", "eco-p2c3", "eco-p2c4", "eco-p2c5"]
CONTENT_FILES = {
    "eco-p1c1": "p1c1.py", "eco-p1c2": "p1c2.py", "eco-p1c3": "p1c3.py",
    "eco-p1c4": "p1c4.py", "eco-p1c5": "p1c5.py", "eco-p2c1": "p2c1.py",
    "eco-p2c2": "p2c2.py", "eco-p2c3": "p2c3.py", "eco-p2c4": "p2c4.py",
    "eco-p2c5": "p2c5.py",
}


def load_module(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def qid(year, no, option=None, vi=False):
    base = "eco-%d-q%d" % (year, no)
    if vi:
        return "%svi-%s" % (base, option or "x")
    if option:
        return "%s%s" % (base, option)
    return base


def main():
    errors = []
    chapters = {}
    for cid in CHAPTER_IDS:
        mod = load_module(os.path.join(CONTENT_DIR, CONTENT_FILES[cid]), "content_" + cid)
        chapters[cid] = mod.CHAPTER

    # sanity: chapter ids match
    for cid, ch in chapters.items():
        if ch["id"] != cid:
            errors.append("chapter id mismatch: %s vs %s" % (cid, ch["id"]))

    # load years
    year_data = {}
    all_ids = set()
    for y in YEARS:
        mod = load_module(os.path.join(YEARS_DIR, "%d.py" % y), "year_%d" % y)
        qs = []
        for q in mod.QUESTIONS:
            entry = dict(q)
            _id = qid(y, q["no"], q.get("option"), q.get("vi", False))
            if _id in all_ids:
                errors.append("duplicate id %s" % _id)
            all_ids.add(_id)
            entry["id"] = _id
            entry["year"] = y
            entry["source"] = "official"
            if q.get("chapter") not in chapters:
                errors.append("%s: unknown chapter %s" % (_id, q.get("chapter")))
            qs.append(entry)
        year_data[y] = {"paper": mod.PAPER, "questions": qs}

    # verify referenced ids in repeated/expected exist
    for cid, ch in chapters.items():
        for grp in ("repeated",):
            for r in ch.get(grp, []):
                for rid in r.get("questionIds", []):
                    if rid not in all_ids:
                        errors.append("%s: repeated references unknown id %s" % (cid, rid))
        # coverage indices valid
        n_topics = len(ch["syllabusTopics"])
        for i in ch.get("coveredTopicIdx", []):
            if not (0 <= i < n_topics):
                errors.append("%s: coveredTopicIdx out of range %s" % (cid, i))

    # build per-chapter pyq lists
    pyqs_by_chapter = {cid: [] for cid in CHAPTER_IDS}
    for y in YEARS:
        for q in year_data[y]["questions"]:
            pyqs_by_chapter[q["chapter"]].append(q)
    for cid in pyqs_by_chapter:
        pyqs_by_chapter[cid].sort(key=lambda q: (q["year"], q["no"], q.get("option") or "", q.get("vi", False)))

    # ---- write intermediates years/<year>.json ----
    os.makedirs(YEARS_DIR, exist_ok=True)
    for y in YEARS:
        out = {"year": y, "paper": year_data[y]["paper"],
               "questions": [{k: v for k, v in q.items() if k != "source"} | {"source": "official"}
                              for q in year_data[y]["questions"]]}
        with open(os.path.join(YEARS_DIR, "%d.json" % y), "w", encoding="utf-8") as f:
            json.dump(out, f, ensure_ascii=False, indent=1)

    # ---- blueprint ----
    blueprint = {
        "2027": {
            "source": "Blueprint of question paper 2027, NBSE Annexure-I, Subject: Economics (research/bp/bp-2027-economics.txt; blueprint-hsslc-2027.pdf p.12; NBSE doc 61)",
            "totalMarks": 80, "duration": "3 hours", "totalQuestions": 28,
            "structure": {"MCQ(1)": 10, "SA-I(2)": 8, "SA-II(4)": 5, "LA-I(6)": 3, "LA-II(8)": 2},
            "notes": [
                "Figures within brackets ( ) indicate marks per question; figures outside the bracket indicate number of questions.",
                "* denotes internal choice; internal option is provided in 6 and 8 marks questions.",
            ],
            "units": {
                "part-I": {
                    "name": "Macroeconomics", "totalMarks": 44,
                    "units": [
                        {"unit": 1, "name": "Introduction", "MCQ": "1(1)", "SA-I": "0", "SA-II": "1(4)", "LA-I": "0", "LA-II": "0", "questions": 2, "marks": 5},
                        {"unit": 2, "name": "National Income and Related Aggregates: Basic Concepts and measurements", "MCQ": "0", "SA-I": "2(2)", "SA-II": "1(4)", "LA-I": "1(6)*", "LA-II": "0", "questions": 4, "marks": 14},
                        {"unit": 3, "name": "Theory of Income and Employment", "MCQ": "0", "SA-I": "2(2)", "SA-II": "0", "LA-I": "0", "LA-II": "1(8)*", "questions": 3, "marks": 12},
                        {"unit": 4, "name": "Money and Banking", "MCQ": "2(1)", "SA-I": "0", "SA-II": "1(4)", "LA-I": "0", "LA-II": "0", "questions": 3, "marks": 6},
                        {"unit": 5, "name": "Monetary Policy, Fiscal Policy and Government Budget", "MCQ": "1(1)", "SA-I": "0", "SA-II": "0", "LA-I": "1(6)*", "LA-II": "0", "questions": 2, "marks": 7},
                    ],
                    "totals": {"MCQ": "4(1)", "SA-I": "4(2)", "SA-II": "3(4)", "LA-I": "2(6)", "LA-II": "1(8)", "questions": 14, "marks": 44},
                },
                "part-II": {
                    "name": "Indian Economic Development", "totalMarks": 36,
                    "units": [
                        {"unit": 1, "name": "Introduction", "MCQ": "1(1)", "SA-I": "2(2)", "SA-II": "0", "LA-I": "0", "LA-II": "0", "questions": 3, "marks": 5},
                        {"unit": 2, "name": "Structural Changes in the Indian Economy after Liberalization", "MCQ": "1(1)", "SA-I": "0", "SA-II": "0", "LA-I": "1(6)*", "LA-II": "0", "questions": 2, "marks": 7},
                        {"unit": 3, "name": "Current Challenges facing Indian economy", "MCQ": "2(1)", "SA-I": "0", "SA-II": "0", "LA-I": "0", "LA-II": "1(8)*", "questions": 3, "marks": 10},
                        {"unit": 4, "name": "Planning and Economic Development in India", "MCQ": "0", "SA-I": "1(2)", "SA-II": "1(4)", "LA-I": "0", "LA-II": "0", "questions": 2, "marks": 6},
                        {"unit": 5, "name": "Economic Growth and Development", "MCQ": "2(1)", "SA-I": "1(2)", "SA-II": "1(4)", "LA-I": "0", "LA-II": "0", "questions": 4, "marks": 8},
                    ],
                    "totals": {"MCQ": "6(1)", "SA-I": "4(2)", "SA-II": "2(4)", "LA-I": "1(6)", "LA-II": "1(8)", "questions": 14, "marks": 36},
                },
            },
        },
        "2026": {
            "source": "Blueprint of question paper 2026, NBSE Annexure-I, Subject: Economics (research/bp/bp-2026-economics.txt; blueprint-hsslc-2026.pdf p.12; NBSE doc 51)",
            "totalMarks": 80, "duration": "3 hours", "totalQuestions": 28,
            "structure": {"MCQ(1)": 10, "SA-I(2)": 8, "SA-II(4)": 5, "LA-I(6)": 3, "LA-II(8)": 2},
            "differencesFrom2027": [
                "Part I Unit 1 (Introduction): 2026 = 1 MCQ(1) + 2 SA-I(2) = 3 questions, 5 marks; 2027 = 1 MCQ(1) + 1 SA-II(4) = 2 questions, 5 marks.",
                "Part I Unit 3 (Theory of Income and Employment): 2026 = 1 SA-II(4) + 1 LA-II(8)* = 2 questions, 12 marks; 2027 = 2 SA-I(2) + 1 LA-II(8)* = 3 questions, 12 marks.",
                "Part II identical except spelling 'Liberalisation' (2026) vs 'Liberalization' (2027). Grand totals identical (28 questions, 80 marks).",
            ],
            "units": {
                "part-I": {
                    "name": "Macroeconomics", "totalMarks": 44,
                    "units": [
                        {"unit": 1, "name": "Introduction", "MCQ": "1(1)", "SA-I": "2(2)", "SA-II": "0", "LA-I": "0", "LA-II": "0", "questions": 3, "marks": 5},
                        {"unit": 2, "name": "National Income and Related Aggregates: Basic Concepts and measurements", "MCQ": "0", "SA-I": "2(2)", "SA-II": "1(4)", "LA-I": "1(6)*", "LA-II": "0", "questions": 4, "marks": 14},
                        {"unit": 3, "name": "Theory of Income and Employment", "MCQ": "0", "SA-I": "0", "SA-II": "1(4)", "LA-I": "0", "LA-II": "1(8)*", "questions": 2, "marks": 12},
                        {"unit": 4, "name": "Money and Banking", "MCQ": "2(1)", "SA-I": "0", "SA-II": "1(4)", "LA-I": "0", "LA-II": "0", "questions": 3, "marks": 6},
                        {"unit": 5, "name": "Monetary Policy, Fiscal Policy and Government Budget", "MCQ": "1(1)", "SA-I": "0", "SA-II": "0", "LA-I": "1(6)*", "LA-II": "0", "questions": 2, "marks": 7},
                    ],
                    "totals": {"MCQ": "4(1)", "SA-I": "4(2)", "SA-II": "3(4)", "LA-I": "2(6)", "LA-II": "1(8)", "questions": 14, "marks": 44},
                },
                "part-II": {
                    "name": "Indian Economic Development", "totalMarks": 36,
                    "units": [
                        {"unit": 1, "name": "Introduction", "MCQ": "1(1)", "SA-I": "2(2)", "SA-II": "0", "LA-I": "0", "LA-II": "0", "questions": 3, "marks": 5},
                        {"unit": 2, "name": "Structural Changes in the Indian Economy after Liberalisation", "MCQ": "1(1)", "SA-I": "0", "SA-II": "0", "LA-I": "1(6)*", "LA-II": "0", "questions": 2, "marks": 7},
                        {"unit": 3, "name": "Current Challenges facing Indian economy", "MCQ": "2(1)", "SA-I": "0", "SA-II": "0", "LA-I": "0", "LA-II": "1(8)*", "questions": 3, "marks": 10},
                        {"unit": 4, "name": "Planning and Economic Development in India", "MCQ": "0", "SA-I": "1(2)", "SA-II": "1(4)", "LA-I": "0", "LA-II": "0", "questions": 2, "marks": 6},
                        {"unit": 5, "name": "Economic Growth and Development", "MCQ": "2(1)", "SA-I": "1(2)", "SA-II": "1(4)", "LA-I": "0", "LA-II": "0", "questions": 4, "marks": 8},
                    ],
                    "totals": {"MCQ": "6(1)", "SA-I": "4(2)", "SA-II": "2(4)", "LA-I": "1(6)", "LA-II": "1(8)", "questions": 14, "marks": 36},
                },
            },
        },
    }

    # ---- exam pattern ----
    exam_pattern = {
        "theoryMarks": 80,
        "duration": "3 hours",
        "structure": "Per Blueprint 2027: 10 MCQ(1) + 8 SA-I(2) + 5 SA-II(4) + 3 LA-I(6) + 2 LA-II(8) = 28 questions, 80 marks; internal choice in 6- and 8-mark questions.",
        "historicalPatterns": [
            "2021: 90 marks (header prints 'Total marks : 90'); 31 questions — 10x1 + 5x2 + 6x4 + 3x6 + 2x6 + 2x8; no MCQ section.",
            "2022-2023: 80 marks; 32 questions — 10x1 + 5x2 + choice groups (3x4, 2x4, 2x6, 2x6) + 2x8; no MCQ section.",
            "2024-2025: 80 marks; 28 questions — 10 MCQ(1) + 8x2 + 5x4 + 3x6 + 2x8, matching the blueprint structure.",
            "2023 paper carries an extra Q30 (PPP comparison) printed without marks, outside the '27-29' choice group; the 80-mark total is achieved without it (anomaly logged).",
        ],
    }

    # ---- sources ----
    sources = [
        {"id": "pyq-2021", "year": 2021, "type": "official-paper",
         "description": "NBSE HSSLC 2021 Economics (NB/XII/ECO/1), 31 questions, header 'Total marks : 90'",
         "localFile": "research/extracted/pyq-2021-economics.txt", "pdf": "research/sources/pyq-2021-economics.pdf",
         "officialUrl": "https://nbsenl.edu.in/cms/document/144/qn_banks", "status": "official"},
        {"id": "pyq-2022", "year": 2022, "type": "official-paper",
         "description": "NBSE HSSLC 2022 Economics (NB/XII/ECO/1), 32 questions, 80 marks",
         "localFile": "research/extracted/pyq-2022-economics.txt", "pdf": "research/sources/pyq-2022-economics.pdf",
         "officialUrl": "https://nbsenl.edu.in/cms/document/289/qn_banks", "status": "official"},
        {"id": "pyq-2023", "year": 2023, "type": "official-paper",
         "description": "NBSE HSSLC 2023 Economics (NB/XII/ECO/1), 32 questions, 80 marks (Economics section of all-subject compilation)",
         "localFile": "research/extracted/pyq-2023-hsslc-compiled.txt (lines 3344-3462)", "pdf": "research/sources/pyq-2023-hsslc-compiled.pdf pages 86-88",
         "officialUrl": "https://nbsenl.edu.in/cms/document/308/qn_banks", "status": "official"},
        {"id": "pyq-2024", "year": 2024, "type": "official-paper",
         "description": "NBSE HSSLC 2024 Economics (NB/XII/ECO/1), 28 questions, 80 marks (Economics section of all-subject compilation)",
         "localFile": "research/extracted/pyq-2024-hsslc-compiled.txt (lines 4553-4684)", "pdf": "research/sources/pyq-2024-hsslc-compiled.pdf pages 112-114",
         "officialUrl": "https://nbsenl.edu.in/cms/document/315/qn_banks", "status": "official"},
        {"id": "pyq-2025", "year": 2025, "type": "official-paper",
         "description": "NBSE HSSLC 2025 Economics (NB/XII/ECO/1), 28 questions, 80 marks (Economics section of all-subject compilation)",
         "localFile": "research/extracted/pyq-2025-hsslc-compiled.txt (lines 3882-4026)", "pdf": "research/sources/pyq-2025-hsslc-compiled.pdf pages 98-100",
         "officialUrl": "https://nbsenl.edu.in/cms/document/320/qn_banks", "status": "official"},
        {"id": "bp-2027", "year": None, "type": "official-blueprint",
         "description": "Blueprint of question paper 2027, Class XII Economics (Annexure-I)",
         "localFile": "research/bp/bp-2027-economics.txt", "pdf": "research/sources/blueprint-hsslc-2027.pdf page 12",
         "officialUrl": "https://nbsenl.edu.in/cms/document/61/syllabi", "status": "official"},
        {"id": "bp-2026", "year": None, "type": "official-blueprint",
         "description": "Blueprint of question paper 2026, Class XII Economics (Annexure-I)",
         "localFile": "research/bp/bp-2026-economics.txt", "pdf": "research/sources/blueprint-hsslc-2026.pdf page 12",
         "officialUrl": "https://nbsenl.edu.in/cms/document/51/syllabi", "status": "official"},
        {"id": "syllabus-rationalised", "year": None, "type": "official-syllabus",
         "description": "Rationalised Higher Secondary Syllabus Classes XI and XII (NBSE, 2022-23 session) — unit-wise weightage + reduced/deleted contents for Economics Class XII",
         "localFile": "research/sources/syllabus-rationalised-hs.pdf (downloaded 2026-12-27)",
         "officialUrl": "https://nbsenl.edu.in/cms/document/23/syllabi", "status": "official"},
        {"id": "mirror-2018-2020", "year": None, "type": "mirror-check",
         "description": "Best-effort mirror check for 2018-2020 Economics papers: official NBSE question-paper index (qp-index.json, 321 docs) contains NO Class 12 Economics entries for sessions 2018-2019/2019-2020 (earliest Class 12 Economics = doc 144, session 2020-2021). Old nbsenagaland.com PDF links (e.g. .../c12/2019/Economics12_2019_Set-1.pdf) are dead — the domain now hosts an unrelated guide site. Third-party mirrors (aglasem etc.) claim a 2019 paper but are unofficial; excluded from the dataset per zero-fabrication policy. See REPORT.md.",
         "status": "not-found-excluded"},
    ]

    # ---- assemble chapters ----
    out_chapters = []
    total_pyqs = 0
    for cid in CHAPTER_IDS:
        ch = chapters[cid]
        pyqs = []
        for q in pyqs_by_chapter[cid]:
            entry = {
                "id": q["id"], "year": q["year"], "type": q["type"], "marks": q["marks"],
                "question": q["question"], "answer": q["answer"], "source": "official",
            }
            if q.get("markSplit"):
                entry["markSplit"] = q["markSplit"]
            if q.get("choice"):
                entry["choiceGroup"] = q["choice"]
            if q.get("option"):
                entry["option"] = q["option"]
            if q.get("vi"):
                entry["visuallyImpairedAlternate"] = True
            if q.get("anomalyNote"):
                entry["anomalyNote"] = q["anomalyNote"]
            pyqs.append(entry)
        total_pyqs += len(pyqs)
        out_chapters.append({
            "id": ch["id"],
            "name": ch["name"],
            "part": ch["part"],
            "partName": ch["partName"],
            "blueprintUnit": ch["blueprintUnit"],
            "weightage": ch["weightage"],
            "syllabusSourceNote": ch["syllabusSourceNote"],
            "syllabusTopics": ch["syllabusTopics"],
            "notes": ch["notes"],
            "pyqs": pyqs,
            "repeated": ch["repeated"],
            "expected": ch["expected"],
            "mcqs": ch["mcqs"],
            "coverage": {
                "topicsInSyllabus": len(ch["syllabusTopics"]),
                "topicsWithQuestions": len(ch["coveredTopicIdx"]),
                "note": ch["coveredTopicNote"],
            },
        })

    doc = {
        "subject": "economics",
        "displayName": "Economics",
        "medium": "English",
        "examPattern": exam_pattern,
        "sources": sources,
        "blueprint": blueprint,
        "chapters": out_chapters,
        "meta": {
            "builtBy": "research/subjects/economics/build.py",
            "yearFiles": ["research/subjects/economics/years/%d.json" % y for y in YEARS],
            "uniqueQuestionsTranscribed": len(set((q["year"], q["no"]) for y in YEARS for q in year_data[y]["questions"])),
            "pyqEntries": total_pyqs,
            "conventions": [
                "Each pyq entry is one printed question (or one option of an internal-choice question, or one visually-impaired alternate). Internal-choice questions (a. ... Or b. ...) are split into per-option entries so each option sits in its own chapter; both option texts are verbatim.",
                "type: MCQ = 1-mark multiple choice; VSA = 1-mark descriptive; SA-I = 2 marks; SA-II = 4 marks; LA-I = 6 marks; LA-II = 8 marks (blueprint 2027 naming).",
                "source 'official' = transcribed verbatim from an official NBSE paper (2021-2025). 'expected' entries are composed-blueprint-based predictions, never presented as official.",
                "Rupee amounts restored as ₹ where the PDF text layer dropped the symbol (2024 Q13, 2025 Q13); flagged in each entry's answer/note and in REPORT.md.",
            ],
            "anomaliesLogged": [
                "2021 paper header prints 'Total marks : 90' (verified by summation); later papers print 80.",
                "2023 Q30 printed without marks and outside the '27-29' choice group; 80-mark total achieved without it — treated as extraneous/misprint, transcribed verbatim.",
                "2024 Q28b printed with label 'c.' (misprint for 'b.'); 2024 Q13 rupee symbol lost in text layer; 2024 Q27a 'S ̶ I' combining-diacritic artifact read as 'S–I'.",
                "2025 Q13 rupee symbols lost in text layer, restored as ₹; 2025 Q5 statement/option split across pages reassembled verbatim.",
            ],
        },
    }

    os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, indent=1)

    # ---- report ----
    print("Wrote", OUT_JSON)
    print("Chapters:", len(out_chapters))
    for ch in out_chapters:
        years = sorted(set(p["year"] for p in ch["pyqs"]))
        print("  %-9s %-52s pyqs=%2d years=%s mcqs=%2d repeated=%d expected=%d coverage=%d/%d" % (
            ch["id"], ch["name"][:52], len(ch["pyqs"]), years, len(ch["mcqs"]),
            len(ch["repeated"]), len(ch["expected"]),
            ch["coverage"]["topicsWithQuestions"], ch["coverage"]["topicsInSyllabus"]))
    print("Total pyq entries:", total_pyqs)
    if errors:
        print("ERRORS:")
        for e in errors:
            print("  -", e)
        sys.exit(1)
    print("No validation errors.")


if __name__ == "__main__":
    main()
