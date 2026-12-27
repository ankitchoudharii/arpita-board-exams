#!/usr/bin/env python3
"""Merge per-year PYQ files + chapter files into data/english.json (NBSE Class 12 English Core)."""
import json, os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
SUB = os.path.join(ROOT, 'research', 'subjects', 'english')

def load(p):
    with open(os.path.join(SUB, p), encoding='utf-8') as f:
        return json.load(f)

# ---- load inputs ----
years = {}
for y in (2021, 2022, 2023, 2024, 2025):
    years[y] = load(f'years/{y}.json')

chapters = []
for part in ('chapters-part1.json', 'chapters-part2.json'):
    chapters.extend(load(part)['chapters'])

# ---- index PYQs by chapter ----
by_chapter = {c['id']: [] for c in chapters}
unmapped = []
for y, yd in years.items():
    for q in yd['questions']:
        ch = q.get('chapter')
        if ch in by_chapter:
            # carry over confidence/sourceText flags if present
            rec = dict(q)
            by_chapter[ch].append(rec)
        else:
            unmapped.append(q['id'])

# ---- chapter meta ----
KIND = {
 'eng-ch1':'prose','eng-ch2':'poetry','eng-ch3':'speech','eng-ch4':'poetry','eng-ch5':'prose',
 'eng-ch6':'poetry','eng-ch7':'prose','eng-ch8':'prose','eng-ch9':'poetry','eng-ch10':'speech',
 'eng-ch11':'long-reading','eng-ch12':'reading','eng-ch13':'note-making','eng-ch14':'writing',
 'eng-ch15':'writing','eng-ch16':'writing','eng-ch17':'grammar','eng-ch18':'grammar','eng-ch19':'grammar'}
WEIGHT = {1:5,2:1,3:3,4:4,5:3,6:4,7:3,8:1,9:1,10:5,11:10,12:8,13:7,14:4,15:5,16:6,17:3,18:3,19:4}
BP27 = {  # per-row entries from Blueprint 2027 (as printed)
 'eng-ch1':'LA-I 1(5)*','eng-ch2':'MCQ 1(1) + LA-I 1(4)*','eng-ch3':'MCQ 1(1) + VSA 1(2)',
 'eng-ch4':'LA-I 1(4)*','eng-ch5':'MCQ 1(1) + VSA 1(2)','eng-ch6':'MCQ 1(1) + SA-II 1(3)*',
 'eng-ch7':'MCQ 1(1) + VSA 1(2)','eng-ch8':'MCQ 1(1) + LA-II 1(5)*','eng-ch9':'MCQ 1(1) + SA-II 1(3)*',
 'eng-ch10':'LA-I 1(5)*','eng-ch11':'LA-II 2(5)*','eng-ch12':'MCQ 3(1) + VSA 3(1) + SA-I 1(2)',
 'eng-ch13':'LA-III 1(7)','eng-ch14':'LA-I 1(4)*','eng-ch15':'LA-I 1(5)*','eng-ch16':'LA-II 1(6)',
 'eng-ch17':'VSA 3#(1)','eng-ch18':'VSA 3#(1)','eng-ch19':'VSA 4#(1)'}

out_chapters = []
for i, c in enumerate(chapters, 1):
    cid = c['id']
    assert cid == f'eng-ch{i}', f'chapter order mismatch at {cid}'
    rec = {
        'id': cid,
        'name': c['name'],
        'kind': KIND[cid],
        'weightage': WEIGHT[i],
        'blueprint2027': BP27[cid],
        'syllabusTopics': c.get('syllabusTopics', []),
        'notes': c.get('notes', []),
        'pyqs': by_chapter[cid],
        'repeated': c.get('repeated', []),
        'expected': c.get('expected', []),
        'mcqs': c.get('mcqs', []),
        'coverage': c.get('coverage', {'topicsInSyllabus': 0, 'topicsWithQuestions': 0}),
    }
    if c.get('verificationNote'):
        rec['verificationNote'] = c['verificationNote']
    out_chapters.append(rec)

data = {
 'subject': 'english',
 'displayName': 'English Core',
 'medium': 'English',
 'examPattern': {
   'externalMarks': 80,
   'internalMarks': 20,
   'duration': '3 hours',
   'structure': '30 questions per Blueprint 2027; Sections A (Literature), B (Reading), C (Writing), D (Grammar); all questions compulsory with internal/general choice in starred questions'
 },
 'textbooks': [
   'Orchids Literature Reader XII (Madhuban Educational Books)',
   'Orchids Main Course Book XII',
   'The Canterville Ghost — Oscar Wilde (long reading text)'
 ],
 'sources': [
   {'id': 'official-pyq-2021', 'type': 'official', 'label': 'NBSE HSSLC 2021 English (doc 120)', 'file': 'research/extracted/pyq-2021-english.txt', 'note': 'Header prints Full marks: 90; 13 questions; sum of printed sub-marks approx 87 — transcribed as printed.'},
   {'id': 'official-pyq-2022', 'type': 'official', 'label': 'NBSE HSSLC 2022 English (doc 268)', 'file': 'research/extracted/pyq-2022-english.txt', 'note': 'Full marks 80; 14 questions.'},
   {'id': 'official-pyq-2023', 'type': 'official', 'label': 'NBSE HSSLC 2023 English (compiled paper, English section)', 'file': 'research/extracted/pyq-2023-hsslc-compiled.txt', 'note': 'English section at start of file; full marks 80; 14 questions.'},
   {'id': 'official-pyq-2024', 'type': 'official', 'label': 'NBSE HSSLC 2024 English (compiled paper, English section)', 'file': 'research/extracted/pyq-2024-hsslc-compiled.txt', 'note': 'Full marks 80; 16 questions; first MCQ-containing pattern.'},
   {'id': 'official-pyq-2025', 'type': 'official', 'label': 'NBSE HSSLC 2025 English (compiled paper, English section)', 'file': 'research/extracted/pyq-2025-hsslc-compiled.txt', 'note': 'Full marks 80; 16 questions.'},
   {'id': 'blueprint-2027', 'type': 'official', 'label': 'NBSE Blueprint of question paper 2027 (Annexure I)', 'file': 'research/bp/bp-2027-english.txt'},
   {'id': 'blueprint-2026', 'type': 'official', 'label': 'NBSE Blueprint of question paper 2026', 'file': 'research/bp/bp-2026-english.txt'},
   {'id': 'gutenberg-whirligigs', 'type': 'verification', 'label': "O. Henry, 'The Ransom of Red Chief' (Project Gutenberg, Whirligigs, pg1595)", 'note': 'Text verification of quotations.'},
   {'id': 'gutenberg-canterville', 'type': 'verification', 'label': "Oscar Wilde, 'The Canterville Ghost' (Project Gutenberg pg14522, 1906 ed.)", 'note': 'Full-text verification.'},
   {'id': 'gutenberg-jcaesar', 'type': 'verification', 'label': "Shakespeare, 'Julius Caesar' (Project Gutenberg pg1522)", 'note': 'Verification of funeral-oration quotations.'},
   {'id': 'wikipedia-macneice', 'type': 'verification', 'label': 'Wikipedia: Louis MacNeice', 'note': "Author verification for 'Prayer Before Birth' (collection 1944)."},
   {'id': 'wikipedia-sirleaf', 'type': 'verification', 'label': 'Wikipedia: Ellen Johnson Sirleaf', 'note': 'Author/speaker verification for A Voice for Freedom material.'},
   {'id': 'wikipedia-hopkins', 'type': 'verification', 'label': 'Wikipedia: Spring and Fall (disambiguation)', 'note': "Poem attribution to Gerard Manley Hopkins."}
 ],
 'blueprint': {
   '2027': {
     'totalQuestions': 30, 'totalMarks': 80,
     'rowTotals': {cid: {'questions': q, 'marks': m} for cid, (q, m) in zip(
        [f'eng-ch{i}' for i in range(1, 20)],
        [(1,5),(1,1),(2,3),(1,4),(2,3),(2,4),(2,3),(1,1),(1,1),(1,5),(2,10),(7,8),(1,7),(1,4),(1,5),(1,6),(1,3),(1,3),(1,4)])},
     'note': "Printed row totals sum to 30 questions / 80 marks and are treated as authoritative. Some rows' entry columns do not sum to their printed totals (e.g., ch2 prints '1(1) MCQ + 1(4)*' but total '1 / 1'); this inconsistency exists in both the 2026 and 2027 official blueprints and is flagged in REPORT.md."
   },
   '2026': {
     'totalQuestions': 30, 'totalMarks': 80,
     'note': 'Same structure as 2027 with minor per-chapter variations (see research/bp/bp-2026-english.txt).'
   }
 },
 'chapters': out_chapters,
 'meta': {
   'pyqYears': [2021, 2022, 2023, 2024, 2025],
   'totalPyqRecords': sum(len(by_chapter[c['id']]) for c in chapters) + len(unmapped),
   'unmappedQuestionIds': unmapped,
   'generatedBy': 'research/subjects/english/build.py',
   'qualityNotes': [
     'All 2021-2025 official questions transcribed verbatim (line-wrap artifacts of PDF extraction removed; wording unchanged).',
     'Literature chapters 1 (A Piece of Bread), 5 (Sunshine Susan), 3 (A Voice for Freedom) and 8 (Self Measure) could not be independently verified online (web search unavailable in build environment); their notes/MCQs are reconstructed from the official PYQ trail and flagged.',
     'The Ransom of Red Chief, The Canterville Ghost, Julius Caesar (Antony speech), Sonnet 116, Spring and Fall, Prayer Before Birth and The Charge of the Light Brigade were verified against primary texts (Project Gutenberg / Wikipedia).',
     'No 2018-2020 papers were used; no mirror sources were found or used.'
   ]
 }
}

out = os.path.join(ROOT, 'data', 'english.json')
with open(out, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=1)
print('wrote', out)
print('chapters:', len(out_chapters))
print('mapped pyq records:', sum(len(by_chapter[c['id']]) for c in chapters), '| unmapped:', unmapped)
