import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Box, ButtonBase, Container, Stack, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import PageHero from '../../components/ui/PageHero';
import IconTile from '../../components/ui/IconTile';
import BatchPromo from '../../components/ui/BatchPromo';
import { stagger, staggerItem } from '../../components/ui/Motion';
import { CLASSES, SUBJECTS, booksFor, subjectSlug, subjectsForClass } from '../../data/ncertBooks';
import { useMcqCounts } from '../../lib/mcq';
import { useApp } from '../../context/AppContext';

const StepTitle = ({ n, children }) => (
  <Stack direction="row" alignItems="center" gap={1.2} sx={{ mb: 1.5 }}>
    <Box sx={{ width: 26, height: 26, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 800, color: '#fff', background: 'var(--grad)', flexShrink: 0 }}>{n}</Box>
    <Typography variant="h6" sx={{ fontWeight: 800 }}>{children}</Typography>
  </Stack>
);

const choiceSx = (active) => ({
  borderRadius: '18px', border: 2, borderColor: active ? 'primary.main' : 'divider', bgcolor: active ? 'rgba(224,41,74,.06)' : 'background.paper',
  transition: 'border-color .2s, transform .15s', '&:hover': { borderColor: 'primary.main' }, '&:active': { transform: 'scale(.97)' },
});

// Practice → NCERT MCQs: choose class → subject → book. The choice lives in the URL
// (?class=6&subject=geography) so the back button and shared links work.
const McqHome = () => {
  const { t } = useApp();
  const [params, setParams] = useSearchParams();
  const counts = useMcqCounts();
  const cls = CLASSES.includes(params.get('class')) ? params.get('class') : '';
  const subjects = cls ? subjectsForClass(cls) : [];
  const subj = subjects.map(subjectSlug).includes(params.get('subject')) ? params.get('subject') : '';
  const books = cls && subj ? booksFor(cls, subj) : [];
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  const pick = (next) => setParams(next, { replace: false });

  return (
    <Box sx={{ pb: 4 }}>
      <PageHero title={t('mcqTitle')} accent={t('mcqAccent')} eyebrow={t('mcqTitle') + ' ' + t('mcqAccent')} subtitle={t('mcqSub')}>
        {total > 0 && (
          <Typography sx={{ mt: 1.5, fontSize: 14, fontWeight: 700, color: 'secondary.main' }}>{total} questions ready · Class 6–12</Typography>
        )}
      </PageHero>

      <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3 } }}>
        {/* Step 1: class */}
        <StepTitle n={1}>{t('mcqChooseClass')}</StepTitle>
        <Box className="no-scrollbar" sx={{ display: 'grid', gridAutoFlow: { xs: 'column', md: 'initial' }, gridAutoColumns: { xs: '84px' }, gridTemplateColumns: { md: 'repeat(7, 1fr)' }, gap: 1.2, overflowX: { xs: 'auto', md: 'visible' }, pb: 0.5, mx: { xs: -2, sm: 0 }, px: { xs: 2, sm: 0 } }}>
          {CLASSES.map((c) => (
            <ButtonBase key={c} onClick={() => pick({ class: c })} aria-pressed={c === cls} sx={{ ...choiceSx(c === cls), py: 1.6, flexDirection: 'column' }}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '.08em' }}>Class</Typography>
              <Typography sx={{ fontSize: 26, fontWeight: 800, lineHeight: 1.1, color: c === cls ? 'primary.main' : 'text.primary' }}>{c}</Typography>
            </ButtonBase>
          ))}
        </Box>

        {/* Step 2: subject */}
        {cls && (
          <Box sx={{ mt: 4 }}>
            <StepTitle n={2}>{t('mcqChooseSubject')}</StepTitle>
            <motion.div key={cls} variants={stagger} initial="hidden" animate="show">
              <Box sx={{ display: 'grid', gap: 1.2, gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, 1fr)', md: 'repeat(6, 1fr)' } }}>
                {subjects.map((s) => {
                  const sl = subjectSlug(s);
                  const ready = booksFor(cls, sl).reduce((n, b) => n + (counts[b.id] || 0), 0);
                  return (
                    <motion.div key={s} variants={staggerItem}>
                      <ButtonBase onClick={() => pick({ class: cls, subject: sl })} aria-pressed={sl === subj} sx={{ ...choiceSx(sl === subj), width: '100%', height: '100%', p: 1.6, flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left', gap: 1 }}>
                        <IconTile icon={SUBJECTS[s].icon} size={40} radius={12} />
                        <Typography sx={{ fontWeight: 800, fontSize: 14.5, lineHeight: 1.25 }}>{s}</Typography>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: ready ? 'success.main' : 'text.secondary' }}>{ready ? `${ready} questions` : 'Coming soon'}</Typography>
                      </ButtonBase>
                    </motion.div>
                  );
                })}
              </Box>
            </motion.div>
          </Box>
        )}

        {/* Step 3: book */}
        {subj && (
          <Box sx={{ mt: 4 }}>
            <StepTitle n={3}>{t('mcqChooseBook')}</StepTitle>
            <Stack gap={1.2}>
              {books.map((b) => {
                const n = counts[b.id] || 0;
                const Row = (
                  <Stack direction="row" alignItems="center" gap={1.5} sx={{ p: 1.6, width: '100%', borderRadius: '18px', bgcolor: 'background.paper', border: 1, borderColor: 'divider', opacity: n ? 1 : 0.7 }}>
                    <Box sx={{ width: 48, height: 48, flexShrink: 0, borderRadius: '14px', display: 'grid', placeItems: 'center', color: '#fff', background: n ? 'var(--grad-navy)' : 'rgba(11,22,64,.25)' }}><MenuBookRoundedIcon /></Box>
                    <Box sx={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                      <Typography sx={{ fontWeight: 800, fontSize: 16, lineHeight: 1.25 }}>{b.title}</Typography>
                      <Typography variant="body2" color="text.secondary">Class {b.cls} · {b.subject}{b.note ? ` · ${b.note}` : ''}</Typography>
                    </Box>
                    {n
                      ? <Stack direction="row" alignItems="center" gap={0.6} sx={{ flexShrink: 0, color: 'primary.main', fontWeight: 800, fontSize: 14 }}><Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{n} questions</Box><ArrowForwardRoundedIcon fontSize="small" /></Stack>
                      : <Typography variant="caption" sx={{ flexShrink: 0, fontWeight: 800, color: 'text.secondary' }}>Coming soon</Typography>}
                  </Stack>
                );
                return n
                  ? <ButtonBase key={b.id} component={Link} to={`/resources/ncert-mcqs/${b.id}`} sx={{ borderRadius: '18px', '&:hover > div': { borderColor: 'primary.main' } }}>{Row}</ButtonBase>
                  : <Box key={b.id}>{Row}</Box>;
              })}
            </Stack>
          </Box>
        )}

        {!cls && (
          <Typography color="text.secondary" sx={{ mt: 3 }}>Pick your class to see subjects and books.</Typography>
        )}
      </Container>
      <BatchPromo />
    </Box>
  );
};

export default McqHome;
