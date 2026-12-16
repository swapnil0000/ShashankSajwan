import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Tab, Tabs, Typography,
} from '@mui/material';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { CLASSES, NCERT_BOOKS } from '../data/ncertBooks';
import {
  BUILT_IN_COUNTS, TEMPLATE_ROWS, loadBuiltIn, downloadText, importCsv, removeMcqBook, saveMcqBook, toCsv, useMcqCounts,
} from '../lib/mcq';

const fileName = (b) => `ncert-mcq-class${b.cls}-${b.subjectSlug}-${b.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;

// The questions a book has right now: the uploaded bank, else the built-in one.
// If Firestore refuses (rules not published yet), still hand back the built-in bank / template.
const RULES_HINT = 'Firebase blocked this (permission denied). Publish the latest firestore.rules: Firebase Console → Firestore Database → Rules → paste → Publish.';
const currentQuestions = async (bookId) => {
  try {
    const snap = await getDoc(doc(db, 'mcq_books', bookId));
    if (snap.exists()) return { questions: snap.data().questions || [], uploaded: true };
  } catch (e) {
    return { questions: await loadBuiltIn(bookId), uploaded: false, error: e };
  }
  return { questions: await loadBuiltIn(bookId), uploaded: false };
};
const errText = (e) => (e?.code === 'permission-denied' ? RULES_HINT : e?.message || String(e));

// Admin → NCERT MCQs: every class / subject / book with its question count;
// download a book as CSV, fill it in Excel, upload it back.
const McqAdmin = () => {
  const { user } = useAuth();
  const counts = useMcqCounts();
  const [cls, setCls] = useState('6');
  const [busy, setBusy] = useState('');
  const [msg, setMsgRaw] = useState(null); // { severity, text }
  const [saveError, setSaveError] = useState('');
  // Messages show at the top of the page, so bring them into view.
  const setMsg = (m) => { setMsgRaw(m); if (m) window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const [preview, setPreview] = useState(null); // { book, questions, errors, warnings, fileName }
  const fileInput = useRef(null);
  const uploadFor = useRef(null);

  const books = NCERT_BOOKS.filter((b) => b.cls === cls);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  const download = async (b) => {
    setBusy(b.id);
    try {
      const { questions, error } = await currentQuestions(b.id);
      downloadText(fileName(b), toCsv(questions.length ? questions : TEMPLATE_ROWS));
      if (error) setMsg({ severity: 'warning', text: `Downloaded ${questions.length ? 'the built-in questions' : 'the template'}, but could not check for uploaded questions. ${errText(error)}` });
    } catch (e) { setMsg({ severity: 'error', text: errText(e) }); }
    setBusy('');
  };

  const chooseFile = (b) => { uploadFor.current = b; fileInput.current.value = ''; fileInput.current.click(); };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    const b = uploadFor.current;
    if (!file || !b) return;
    if (/\.xlsx?$/i.test(file.name)) {
      setMsg({ severity: 'warning', text: 'Excel files (.xlsx) can’t be read directly. In Excel use File → Save As → “CSV UTF-8 (Comma delimited)”, then upload that file.' });
      return;
    }
    try {
      const text = await file.text();
      setSaveError('');
      setPreview({ book: b, fileName: file.name, ...importCsv(text) });
    } catch (err) { setMsg({ severity: 'error', text: `Could not read ${file.name}: ${err.message}` }); }
  };

  const save = async () => {
    const { book, questions } = preview;
    setBusy('save');
    try {
      await saveMcqBook(book.id, questions, counts, user?.email);
      setMsg({ severity: 'success', text: `Saved ${questions.length} questions for Class ${book.cls} · ${book.title}. They are live on the website now.` });
      setPreview(null);
    } catch (e) {
      setSaveError(errText(e));
    }
    setBusy('');
  };

  const remove = async (b) => {
    const back = BUILT_IN_COUNTS[b.id];
    // eslint-disable-next-line no-alert
    if (!window.confirm(back ? `Remove the uploaded questions for "${b.title}" and go back to the ${back} built-in questions?` : `Remove all questions for "${b.title}"? It will show “Coming soon”.`)) return;
    setBusy(b.id);
    try {
      await removeMcqBook(b.id, counts);
      setMsg({ severity: 'success', text: `Removed the uploaded questions for ${b.title}.` });
    } catch (e) { setMsg({ severity: 'error', text: errText(e) }); }
    setBusy('');
  };

  const chapterCount = preview ? new Set(preview.questions.map((q) => q.chapter)).size : 0;
  const explained = preview ? preview.questions.filter((q) => q.explanation).length : 0;

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} flexWrap="wrap">
        <Box>
          <Typography variant="h2">NCERT MCQs</Typography>
          <Typography color="text.secondary">{total} questions live · Class 6–12 · book-wise quizzes</Typography>
        </Box>
        <Stack direction="row" gap={1}>
          <Button variant="outlined" color="inherit" startIcon={<DownloadRoundedIcon />} onClick={() => downloadText('ncert-mcq-template.csv', toCsv(TEMPLATE_ROWS))} sx={{ borderColor: 'divider' }}>CSV template</Button>
          <Button component={Link} to="/resources/ncert-mcqs" target="_blank" endIcon={<OpenInNewRoundedIcon />}>View</Button>
        </Stack>
      </Stack>

      <Alert severity="info" sx={{ mt: 2, borderRadius: '14px' }}>
        <b>How to add or update questions</b>
        <Box component="ol" sx={{ m: 0, mt: 0.5, pl: 2.5 }}>
          <li><b>Download</b> the book’s CSV (or the template) and open it in Excel.</li>
          <li>One question per row. Columns: chapter, question, option_a … option_d, answer (A/B/C/D), explanation (optional).</li>
          <li>In Excel: <b>File → Save As → “CSV UTF-8 (Comma delimited)”</b>.</li>
          <li><b>Upload</b> it on the book below, check the preview, then <b>Save</b>. The upload replaces that book’s questions.</li>
        </Box>
        To add explanations later, download the book, fill the <b>explanation</b> column and upload it again.
      </Alert>

      {msg && <Alert severity={msg.severity} onClose={() => setMsg(null)} sx={{ mt: 2, borderRadius: '14px' }}>{msg.text}</Alert>}

      <Tabs value={cls} onChange={(e, v) => setCls(v)} variant="scrollable" allowScrollButtonsMobile sx={{ mt: 2, borderBottom: 1, borderColor: 'divider' }}>
        {CLASSES.map((c) => {
          const n = NCERT_BOOKS.filter((b) => b.cls === c).reduce((s, b) => s + (counts[b.id] || 0), 0);
          return <Tab key={c} value={c} label={`Class ${c}${n ? ` · ${n}` : ''}`} />;
        })}
      </Tabs>

      <Stack gap={1.2} sx={{ mt: 2 }}>
        {books.map((b) => {
          const n = counts[b.id] || 0;
          const builtIn = Boolean(BUILT_IN_COUNTS[b.id]);
          return (
            <Stack key={b.id} direction={{ xs: 'column', md: 'row' }} alignItems={{ md: 'center' }} gap={1.5} sx={{ p: 2, borderRadius: '16px', bgcolor: 'background.paper', border: 1, borderColor: 'divider' }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>{b.subject}</Typography>
                <Typography sx={{ fontWeight: 800 }}>{b.title}{b.note && <Typography component="span" variant="body2" color="text.secondary"> · {b.note}</Typography>}</Typography>
              </Box>
              <Chip size="small" label={n ? `${n} questions` : 'Coming soon'} color={n ? 'success' : 'default'} variant={n ? 'filled' : 'outlined'} sx={{ alignSelf: { xs: 'flex-start', md: 'center' } }} />
              <Stack direction="row" gap={1} flexWrap="wrap">
                <Button size="small" variant="contained" startIcon={<UploadFileRoundedIcon />} onClick={() => chooseFile(b)} disabled={Boolean(busy)}>Upload CSV</Button>
                <Button size="small" variant="outlined" color="inherit" startIcon={busy === b.id ? <CircularProgress size={14} /> : <DownloadRoundedIcon />} onClick={() => download(b)} disabled={Boolean(busy)} sx={{ borderColor: 'divider' }}>{n ? 'Download' : 'Template'}</Button>
                {n > 0 && <Button size="small" component={Link} to={`/resources/ncert-mcqs/${b.id}`} target="_blank">Open</Button>}
                {n > 0 && (counts[b.id] !== BUILT_IN_COUNTS[b.id] || !builtIn) && <Button size="small" color="error" onClick={() => remove(b)} disabled={Boolean(busy)}>{builtIn ? 'Reset' : 'Remove'}</Button>}
              </Stack>
            </Stack>
          );
        })}
      </Stack>

      <input ref={fileInput} type="file" accept=".csv,text/csv,.xlsx,.xls" hidden onChange={onFile} />

      {/* Upload preview */}
      <Dialog open={Boolean(preview)} onClose={() => busy !== 'save' && setPreview(null)} fullWidth maxWidth="md">
        {preview && (
          <>
            <DialogTitle sx={{ pb: 0.5 }}>
              Check before saving
              <Typography variant="body2" color="text.secondary">Class {preview.book.cls} · {preview.book.subject} · {preview.book.title} — {preview.fileName}</Typography>
            </DialogTitle>
            <DialogContent dividers>
              <Stack direction="row" gap={1} flexWrap="wrap" sx={{ mb: 2 }}>
                <Chip color={preview.questions.length ? 'success' : 'default'} label={`${preview.questions.length} questions ready`} />
                <Chip label={`${chapterCount} chapter${chapterCount === 1 ? '' : 's'}`} />
                <Chip label={`${explained} with explanation`} />
                {preview.errors.length > 0 && <Chip color="error" label={`${preview.errors.length} row${preview.errors.length === 1 ? '' : 's'} with problems`} />}
              </Stack>
              {preview.errors.length > 0 && (
                <Alert severity="error" sx={{ mb: 2, borderRadius: '12px', maxHeight: 180, overflow: 'auto' }}>
                  These rows were skipped. Fix them in Excel and upload again, or save without them:
                  <Box component="ul" sx={{ m: 0, pl: 2.5 }}>{preview.errors.slice(0, 50).map((er) => <li key={er}>{er}</li>)}</Box>
                </Alert>
              )}
              {preview.warnings.length > 0 && <Alert severity="warning" sx={{ mb: 2, borderRadius: '12px' }}>{preview.warnings.slice(0, 5).join(' · ')}{preview.warnings.length > 5 ? ` · and ${preview.warnings.length - 5} more` : ''}</Alert>}
              <Stack gap={1}>
                {preview.questions.slice(0, 30).map((q, i) => (
                  <Box key={i} sx={{ p: 1.5, borderRadius: '12px', border: 1, borderColor: 'divider' }}>
                    <Typography variant="caption" color="text.secondary">Q{i + 1} · {q.chapter || 'No chapter'}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, whiteSpace: 'pre-line' }}>{q.q}</Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 0.3, mt: 0.5 }}>
                      {q.options.map((o, k) => (
                        <Typography key={k} variant="body2" sx={{ color: 'ABCD'[k] === q.answer ? 'success.main' : 'text.secondary', fontWeight: 'ABCD'[k] === q.answer ? 800 : 400 }}>{'ABCD'[k]}. {o}</Typography>
                      ))}
                    </Box>
                    {q.explanation && <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>💡 {q.explanation}</Typography>}
                  </Box>
                ))}
                {preview.questions.length > 30 && <Typography variant="body2" color="text.secondary">…and {preview.questions.length - 30} more.</Typography>}
              </Stack>
            </DialogContent>
            {saveError && <Alert severity="error" sx={{ mx: 3, mt: 2, borderRadius: '12px' }}>Not saved. {saveError}</Alert>}
            <DialogActions sx={{ px: 3, py: 2 }}>
              <Button onClick={() => setPreview(null)} disabled={busy === 'save'} color="inherit">Cancel</Button>
              <Button variant="contained" onClick={save} disabled={!preview.questions.length || busy === 'save'} startIcon={busy === 'save' ? <CircularProgress size={16} color="inherit" /> : null}>
                Save {preview.questions.length} questions
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default McqAdmin;
