import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Box, Breadcrumbs, Button, ButtonBase, CircularProgress, Container, LinearProgress, Link as MuiLink, Stack, Typography } from '@mui/material';
import { AnimatePresence, motion } from 'framer-motion';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import BatchPromo from '../../components/ui/BatchPromo';
import { bookById } from '../../data/ncertBooks';
import { LETTERS, useMcqBook } from '../../lib/mcq';
import { useApp } from '../../context/AppContext';

const GREEN = '#16A34A';
const RED = '#DC2626';

// Progress is kept for this browser tab only (session score, no login needed),
// so a refresh or a quick visit elsewhere doesn't lose the student's place.
const storeKey = (id) => `ss-mcq-${id}`;
const loadProgress = (id) => { try { return JSON.parse(sessionStorage.getItem(storeKey(id))) || null; } catch { return null; } };
const saveProgress = (id, p) => { try { sessionStorage.setItem(storeKey(id), JSON.stringify(p)); } catch { /* private mode: progress just isn't kept */ } };
const clearProgress = (id) => { try { sessionStorage.removeItem(storeKey(id)); } catch { /* ignore */ } };

const Shell = ({ book, children, promo = false }) => (
  <Box className="grid-bg" sx={{ minHeight: '100vh', pt: { xs: 9, md: 12 }, pb: { xs: 12, md: 6 } }}>
    <Container maxWidth="md" sx={{ px: { xs: 2, sm: 3 } }}>
      <Breadcrumbs sx={{ fontSize: 13, mb: 1.5 }}>
        <MuiLink component={Link} to="/resources/ncert-mcqs" underline="hover" color="text.secondary">NCERT MCQs</MuiLink>
        <MuiLink component={Link} to={`/resources/ncert-mcqs?class=${book.cls}&subject=${book.subjectSlug}`} underline="hover" color="text.secondary">Class {book.cls} · {book.subject}</MuiLink>
        <Typography sx={{ fontSize: 13, fontWeight: 600 }} color="text.primary" noWrap>{book.title}</Typography>
      </Breadcrumbs>
      {children}
    </Container>
    {promo && <BatchPromo />}
  </Box>
);

const Card = ({ children, sx }) => (
  <Box sx={{ p: { xs: 2, sm: 3 }, borderRadius: '24px', bgcolor: 'background.paper', border: 1, borderColor: 'divider', boxShadow: '0 30px 60px -40px rgba(11,22,64,.45)', ...sx }}>{children}</Box>
);

// Book page: Start → one question at a time → feedback + explanation → Next → "That's it for now".
const McqBook = () => {
  const { bookId } = useParams();
  const book = bookById(bookId);
  const { t } = useApp();
  const { loading, questions } = useMcqBook(bookId);
  const [progress, setProgress] = useState(() => loadProgress(bookId)); // { index, answers: { [i]: 'B' } } | null
  const [review, setReview] = useState(false);

  const total = questions.length;
  const started = Boolean(progress);
  const index = progress?.index ?? 0;
  const answers = useMemo(() => progress?.answers || {}, [progress]);
  const done = started && index >= total && total > 0;
  const current = questions[index];
  const picked = answers[index];

  const update = useCallback((next) => { setProgress(next); if (next) saveProgress(bookId, next); else clearProgress(bookId); }, [bookId]);
  const start = () => { setReview(false); update({ index: 0, answers: {} }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const choose = useCallback((letter) => { if (!picked && current) update({ index, answers: { ...answers, [index]: letter } }); }, [picked, current, index, answers, update]);
  const next = useCallback(() => { if (picked) { update({ index: index + 1, answers }); window.scrollTo({ top: 0, behavior: 'smooth' }); } }, [picked, index, answers, update]);

  // Keyboard: A–D or 1–4 to answer, Enter / → for Next.
  useEffect(() => {
    if (!started || done) return undefined;
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea')) return;
      const k = e.key.toUpperCase();
      const n = LETTERS.indexOf(k) >= 0 ? k : ['1', '2', '3', '4'].includes(k) ? LETTERS[Number(k) - 1] : '';
      if (n) choose(n);
      else if (e.key === 'Enter' || e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, done, choose, next]);

  const score = useMemo(() => questions.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0), [questions, answers]);
  const chapters = useMemo(() => [...new Set(questions.map((q) => q.chapter).filter(Boolean))], [questions]);

  if (!book) return <Navigate to="/resources/ncert-mcqs" replace />;

  if (loading && !total) {
    return <Shell book={book}><Stack alignItems="center" sx={{ py: 10 }}><CircularProgress /></Stack></Shell>;
  }

  if (!total) {
    return (
      <Shell book={book}>
        <Card sx={{ textAlign: 'center', py: 6 }}>
          <Typography variant="h3">{book.title}</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>Questions for this book are coming soon.</Typography>
          <Button component={Link} to="/resources/ncert-mcqs" variant="contained" sx={{ mt: 3 }}>Choose another book</Button>
        </Card>
      </Shell>
    );
  }

  // ---------- Book page (before Start) ----------
  if (!started) {
    return (
      <Shell book={book} promo>
        <Card>
          <Stack direction="row" gap={2} alignItems="center">
            <Box sx={{ width: 64, height: 64, flexShrink: 0, borderRadius: '18px', display: 'grid', placeItems: 'center', color: '#fff', background: 'var(--grad-navy)' }}><MenuBookRoundedIcon sx={{ fontSize: 32 }} /></Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase', color: 'secondary.main' }}>Class {book.cls} · {book.subject}</Typography>
              <Typography variant="h2" sx={{ fontSize: { xs: 26, md: 34 } }}>{book.title}</Typography>
            </Box>
          </Stack>
          <Stack direction="row" gap={1} flexWrap="wrap" sx={{ mt: 2.5 }}>
            {[`${total} questions`, `${chapters.length || 1} chapter${chapters.length === 1 ? '' : 's'}`, 'Instant answers'].map((x) => (
              <Box key={x} sx={{ px: 1.4, py: 0.6, borderRadius: '999px', bgcolor: 'action.hover', fontSize: 13, fontWeight: 700 }}>{x}</Box>
            ))}
          </Stack>
          {chapters.length > 0 && (
            <Stack component="ol" gap={0.6} sx={{ mt: 2.5, pl: 2.5, mb: 0, color: 'text.secondary' }}>
              {chapters.map((c) => <Typography component="li" key={c} variant="body2">{c.replace(/^Chapter\s*\d+\s*[:–-]\s*/i, '')}</Typography>)}
            </Stack>
          )}
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2.5 }}>{t('mcqHowTo')}</Typography>
          <Button onClick={start} variant="contained" size="large" startIcon={<PlayArrowRoundedIcon />} fullWidth sx={{ mt: 2.5, maxWidth: { sm: 280 } }}>{t('mcqStart')}</Button>
        </Card>
      </Shell>
    );
  }

  // ---------- Completion ----------
  if (done) {
    const wrong = questions.map((q, i) => ({ q, i })).filter(({ q, i }) => answers[i] !== q.answer);
    const pct = Math.round((score / total) * 100);
    return (
      <Shell book={book} promo>
        <Card sx={{ textAlign: 'center' }}>
          <Typography variant="h2" sx={{ fontSize: { xs: 28, md: 36 } }}>{t('mcqDoneTitle')}</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>You’ve finished all {total} questions of {book.title}.</Typography>
          <Box sx={{ position: 'relative', width: 140, height: 140, mx: 'auto', mt: 3 }}>
            <CircularProgress variant="determinate" value={100} size={140} thickness={4} sx={{ color: 'action.hover', position: 'absolute', inset: 0 }} />
            <CircularProgress variant="determinate" value={pct} size={140} thickness={4} sx={{ color: pct >= 60 ? GREEN : 'secondary.main', position: 'absolute', inset: 0, '& circle': { strokeLinecap: 'round' } }} />
            <Stack sx={{ position: 'absolute', inset: 0 }} alignItems="center" justifyContent="center">
              <Typography sx={{ fontSize: 30, fontWeight: 800, lineHeight: 1 }}>{score}/{total}</Typography>
              <Typography variant="caption" color="text.secondary">{pct}% correct</Typography>
            </Stack>
          </Box>
          <Stack direction={{ xs: 'column', sm: 'row' }} gap={1.2} justifyContent="center" sx={{ mt: 3 }}>
            {wrong.length > 0 && <Button variant="contained" onClick={() => setReview((r) => !r)}>{review ? 'Hide mistakes' : `Review ${wrong.length} mistake${wrong.length === 1 ? '' : 's'}`}</Button>}
            <Button variant="outlined" color="inherit" startIcon={<ReplayRoundedIcon />} onClick={start} sx={{ borderColor: 'divider' }}>Try again</Button>
            <Button component={Link} to={`/resources/ncert-mcqs?class=${book.cls}&subject=${book.subjectSlug}`} color="inherit" sx={{ borderColor: 'divider' }}>Choose another book</Button>
          </Stack>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>Your score is kept only in this browser tab.</Typography>
        </Card>

        {review && (
          <Stack gap={1.5} sx={{ mt: 2 }}>
            {wrong.map(({ q, i }) => (
              <Card key={i} sx={{ p: { xs: 2, sm: 2.5 } }}>
                <Typography variant="caption" color="text.secondary">Q{i + 1}{q.chapter ? ` · ${q.chapter}` : ''}</Typography>
                <Typography sx={{ fontWeight: 700, whiteSpace: 'pre-line', mt: 0.5 }}>{q.q}</Typography>
                {answers[i] && <Typography variant="body2" sx={{ mt: 1, color: RED }}>Your answer: {answers[i]}. {q.options[LETTERS.indexOf(answers[i])]}</Typography>}
                <Typography variant="body2" sx={{ mt: 0.5, color: GREEN, fontWeight: 700 }}>Correct: {q.answer}. {q.options[LETTERS.indexOf(q.answer)]}</Typography>
                {q.explanation && <Typography variant="body2" color="text.secondary" sx={{ mt: 1, whiteSpace: 'pre-line' }}>{q.explanation}</Typography>}
              </Card>
            ))}
          </Stack>
        )}
      </Shell>
    );
  }

  // ---------- Question ----------
  const correct = picked && picked === current.answer;
  return (
    <Shell book={book}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
        <Typography sx={{ fontWeight: 800, fontSize: 14 }}>Question {index + 1} <Box component="span" sx={{ color: 'text.secondary', fontWeight: 600 }}>of {total}</Box></Typography>
        <Typography sx={{ fontWeight: 800, fontSize: 14, color: GREEN }}>{score} correct</Typography>
      </Stack>
      <LinearProgress variant="determinate" value={(index / total) * 100} sx={{ height: 8, borderRadius: 9, mb: 2, bgcolor: 'action.hover', '& .MuiLinearProgress-bar': { borderRadius: 9, background: 'var(--grad)' } }} />

      <AnimatePresence mode="wait">
        <motion.div key={index} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }}>
          <Card>
            {current.chapter && <Typography variant="caption" sx={{ fontWeight: 700, color: 'secondary.main' }}>{current.chapter}</Typography>}
            <Typography component="h2" sx={{ mt: 0.5, fontWeight: 800, fontSize: { xs: 18, md: 21 }, lineHeight: 1.4, whiteSpace: 'pre-line' }}>{current.q}</Typography>

            <Stack gap={1.1} sx={{ mt: 2.5 }} role="radiogroup" aria-label="Options">
              {current.options.map((opt, i) => {
                const L = LETTERS[i];
                const isAnswer = L === current.answer;
                const isPicked = L === picked;
                const tone = picked ? (isAnswer ? GREEN : isPicked ? RED : null) : null;
                return (
                  <ButtonBase
                    key={L}
                    role="radio"
                    aria-checked={isPicked}
                    disabled={Boolean(picked)}
                    onClick={() => choose(L)}
                    sx={{
                      justifyContent: 'flex-start', gap: 1.5, p: 1.4, pr: 1.6, borderRadius: '16px', textAlign: 'left', border: 2,
                      borderColor: tone || 'divider', bgcolor: tone ? `${tone}14` : 'background.paper',
                      opacity: picked && !tone ? 0.6 : 1, transition: 'border-color .2s, background-color .2s',
                      '&:hover': picked ? {} : { borderColor: 'primary.main' },
                    }}
                  >
                    <Box sx={{ width: 34, height: 34, flexShrink: 0, borderRadius: '10px', display: 'grid', placeItems: 'center', fontWeight: 800, color: tone ? '#fff' : 'text.primary', bgcolor: tone || 'action.hover' }}>
                      {tone === GREEN ? <CheckCircleRoundedIcon fontSize="small" /> : tone === RED ? <CancelRoundedIcon fontSize="small" /> : L}
                    </Box>
                    <Typography sx={{ flex: 1, fontWeight: 600, fontSize: { xs: 15, md: 16 } }}>{opt}</Typography>
                  </ButtonBase>
                );
              })}
            </Stack>

            {picked && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <Box role="status" sx={{ mt: 2, p: 1.8, borderRadius: '16px', bgcolor: correct ? `${GREEN}12` : `${RED}10`, border: '1px solid', borderColor: correct ? `${GREEN}55` : `${RED}44` }}>
                  <Typography sx={{ fontWeight: 800, color: correct ? GREEN : RED }}>
                    {correct ? t('mcqCorrect') : `${t('mcqIncorrect')} ${current.answer}. ${current.options[LETTERS.indexOf(current.answer)]}`}
                  </Typography>
                  {current.explanation && <Typography variant="body2" sx={{ mt: 0.8, whiteSpace: 'pre-line' }}>{current.explanation}</Typography>}
                </Box>
                <Button onClick={next} variant="contained" size="large" endIcon={<ArrowForwardRoundedIcon />} fullWidth sx={{ mt: 2 }}>
                  {index + 1 < total ? t('mcqNext') : t('mcqSeeResult')}
                </Button>
              </motion.div>
            )}
          </Card>
        </motion.div>
      </AnimatePresence>
      <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', md: 'block' }, mt: 1.5, textAlign: 'center' }}>Tip: press A–D to answer and Enter for the next question.</Typography>
    </Shell>
  );
};

export default McqBook;
