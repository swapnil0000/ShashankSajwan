import { useEffect, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import { saveContent, useContent } from '../context/ContentContext';


// NCERT MCQ question banks.
// - Built-in banks ship with the site (BUILT_IN). An upload from Admin → NCERT MCQs replaces one.
// - Uploaded banks live in `mcq_books/{bookId}` as { questions: [...] }.
// - `content/mcqIndex` holds { counts: { bookId: n } } so the class / subject / book picker can show
//   which books are ready without downloading every question bank.
// Question: { chapter, q, options: [A, B, C, D], answer: 'A'|'B'|'C'|'D', explanation }

// Built-in banks are loaded only when a quiz opens, so they don't weigh down every page.
const BUILT_IN_LOADERS = {
  'c6-geography-the-earth-our-habitat': () => import('../data/mcq/class6Geography'),
};
export const BUILT_IN_COUNTS = { 'c6-geography-the-earth-our-habitat': 84 };
export const loadBuiltIn = async (bookId) => (BUILT_IN_LOADERS[bookId] ? (await BUILT_IN_LOADERS[bookId]()).default : []);
export const LETTERS = ['A', 'B', 'C', 'D'];

// Number of questions per book: built-in counts, overridden by what the admin uploaded.
export const useMcqCounts = () => {
  const { counts = {} } = useContent('mcqIndex');
  return { ...BUILT_IN_COUNTS, ...counts };
};

// Loads one book's questions (uploaded bank if any, else the built-in one).
export const useMcqBook = (bookId) => {
  const [state, setState] = useState({ loading: true, questions: [], source: 'none' });
  useEffect(() => {
    let alive = true;
    setState({ loading: true, questions: [], source: 'none' });
    const fallback = () => loadBuiltIn(bookId).then((qs) => alive && setState({ loading: false, questions: qs, source: qs.length ? 'built-in' : 'none' }));
    if (!db) { fallback(); return () => { alive = false; }; }
    getDoc(doc(db, 'mcq_books', bookId))
      .then((snap) => {
        if (!alive) return;
        if (snap.exists() && Array.isArray(snap.data().questions)) setState({ loading: false, questions: snap.data().questions, source: 'uploaded' });
        else fallback();
      })
      .catch(fallback);
    return () => { alive = false; };
  }, [bookId]);
  return state;
};

// ---------- admin: save / remove ----------
export const saveMcqBook = async (bookId, questions, counts, email) => {
  await setDoc(doc(db, 'mcq_books', bookId), { questions, updatedAt: serverTimestamp(), updatedBy: email || '' });
  await saveContent('mcqIndex', { counts: { ...counts, [bookId]: questions.length } });
};
export const removeMcqBook = async (bookId, counts) => {
  await deleteDoc(doc(db, 'mcq_books', bookId));
  const next = { ...counts };
  if (BUILT_IN_COUNTS[bookId]) next[bookId] = BUILT_IN_COUNTS[bookId]; else delete next[bookId];
  await saveContent('mcqIndex', { counts: next });
};

// ---------- CSV ----------
export const CSV_COLUMNS = ['chapter', 'question', 'option_a', 'option_b', 'option_c', 'option_d', 'answer', 'explanation'];

// RFC 4180 parser: quoted fields, "" escapes, commas and line breaks inside quotes, CRLF, BOM.
export const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const s = text.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i];
    if (quoted) {
      if (c === '"' && s[i + 1] === '"') { field += '"'; i += 1; } else if (c === '"') quoted = false; else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i += 1;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim() !== ''));
};

const cell = (v) => {
  const t = String(v ?? '');
  return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

// CSV that Excel opens correctly (UTF-8 BOM keeps °, ′, —, ₹ intact).
export const toCsv = (questions) => `﻿${[CSV_COLUMNS, ...questions.map((q) => [q.chapter, q.q, ...q.options, q.answer, q.explanation || ''])].map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`;

export const TEMPLATE_ROWS = [{
  chapter: 'Chapter 1: The Earth in the Solar System',
  q: 'Which of the following is a star?',
  options: ['Earth', 'Moon', 'Sun', 'Jupiter'],
  answer: 'C',
  explanation: 'The Sun produces its own heat and light, so it is a star. Earth and Jupiter are planets; the Moon is a satellite.',
}];

// Header names people tend to type in Excel → our column keys.
const HEADER_ALIASES = {
  chapter: ['chapter', 'chapter name', 'chapter_name', 'topic'],
  question: ['question', 'questions', 'q', 'question text'],
  option_a: ['option_a', 'option a', 'a', 'opt a', 'optiona'],
  option_b: ['option_b', 'option b', 'b', 'opt b', 'optionb'],
  option_c: ['option_c', 'option c', 'c', 'opt c', 'optionc'],
  option_d: ['option_d', 'option d', 'd', 'opt d', 'optiond'],
  answer: ['answer', 'correct', 'correct answer', 'correct_answer', 'correct option', 'ans', 'key'],
  explanation: ['explanation', 'explain', 'solution', 'reason'],
};

// Turns an answer cell into a letter: accepts A–D, 1–4, "Option B", "(b)" or the option text itself.
const normaliseAnswer = (raw, options) => {
  const v = String(raw || '').trim();
  const m = v.match(/^\(?\s*(?:option\s*)?([a-d1-4])\s*\)?\.?$/i);
  if (m) return /\d/.test(m[1]) ? LETTERS[Number(m[1]) - 1] : m[1].toUpperCase();
  const hit = options.findIndex((o) => o.trim().toLowerCase() === v.toLowerCase());
  return hit >= 0 ? LETTERS[hit] : '';
};

// CSV text → { questions, errors, warnings }. Rows with errors are left out and listed.
export const importCsv = (text) => {
  const rows = parseCsv(text);
  if (!rows.length) return { questions: [], errors: ['The file is empty.'], warnings: [] };
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const col = {};
  Object.entries(HEADER_ALIASES).forEach(([key, names]) => { col[key] = header.findIndex((h) => names.includes(h)); });
  const missing = ['question', 'option_a', 'option_b', 'option_c', 'option_d', 'answer'].filter((k) => col[k] < 0);
  if (missing.length) {
    return { questions: [], errors: [`Missing column(s): ${missing.join(', ')}. The first row must be the header: ${CSV_COLUMNS.join(', ')}.`], warnings: [] };
  }

  const questions = [];
  const errors = [];
  const warnings = [];
  let lastChapter = '';
  rows.slice(1).forEach((r, i) => {
    const line = i + 2; // spreadsheet row number
    const get = (k) => (col[k] >= 0 ? String(r[col[k]] ?? '').trim() : '');
    const chapter = get('chapter') || lastChapter; // blank chapter = same as the row above
    lastChapter = chapter;
    const q = get('question');
    const options = [get('option_a'), get('option_b'), get('option_c'), get('option_d')];
    const answer = normaliseAnswer(get('answer'), options);
    const problems = [];
    if (!q) problems.push('question is empty');
    if (options.some((o) => !o)) problems.push('all four options are needed');
    if (!answer) problems.push(`answer "${get('answer')}" should be A, B, C or D`);
    if (problems.length) { errors.push(`Row ${line}: ${problems.join('; ')}`); return; }
    if (!chapter) warnings.push(`Row ${line}: no chapter name`);
    questions.push({ chapter, q, options, answer, explanation: get('explanation') });
  });
  return { questions, errors, warnings };
};

export const downloadText = (filename, text, type = 'text/csv;charset=utf-8') => {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
