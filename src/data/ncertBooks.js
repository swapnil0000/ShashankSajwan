// NCERT MCQs: which books appear under each class and subject (from the developer handoff).
// A book's questions are uploaded from Admin → NCERT MCQs; until then it shows "Coming soon".

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Subject display order and icons (emoji → icon via IconTile).
export const SUBJECTS = {
  History: { icon: '🏛️' },
  Geography: { icon: '🌏' },
  Polity: { icon: '🧭' },
  Economy: { icon: '💸' },
  'Science, Culture and Society': { icon: '🧠' },
  Sociology: { icon: '🤝' },
};

// [class, subject, book title, note?]
const RAW = [
  ['6', 'History', 'Our Pasts I'],
  ['6', 'Geography', 'The Earth: Our Habitat'],
  ['6', 'Polity', 'Social and Political Life I'],
  ['6', 'Science, Culture and Society', 'Science', 'Biology and environment focus'],

  ['7', 'History', 'Our Pasts II'],
  ['7', 'Geography', 'Our Environment'],
  ['7', 'Polity', 'Social and Political Life II'],
  ['7', 'Science, Culture and Society', 'Science', 'Biology and environment focus'],

  ['8', 'History', 'Our Pasts III'],
  ['8', 'Geography', 'Resources and Development'],
  ['8', 'Polity', 'Social and Political Life III'],
  ['8', 'Science, Culture and Society', 'Science', 'Biology and environment focus'],

  ['9', 'History', 'India and the Contemporary World I'],
  ['9', 'Geography', 'Contemporary India I'],
  ['9', 'Polity', 'Democratic Politics I'],
  ['9', 'Economy', 'Economics'],
  ['9', 'Science, Culture and Society', 'Science', 'Biology and environment focus'],

  ['10', 'History', 'India and the Contemporary World II'],
  ['10', 'Geography', 'Contemporary India II'],
  ['10', 'Polity', 'Democratic Politics II'],
  ['10', 'Economy', 'Understanding Economic Development'],
  ['10', 'Science, Culture and Society', 'Science', 'Biology and environment focus'],

  ['11', 'History', 'Themes in World History'],
  ['11', 'Geography', 'Fundamentals of Physical Geography'],
  ['11', 'Geography', 'India: Physical Environment'],
  ['11', 'Polity', 'Indian Constitution at Work'],
  ['11', 'Polity', 'Political Theory'],
  ['11', 'Economy', 'Indian Economic Development'],
  ['11', 'Science, Culture and Society', 'An Introduction to Indian Art'],
  ['11', 'Sociology', 'Introducing Sociology'],
  ['11', 'Sociology', 'Understanding Society'],

  ['12', 'History', 'Themes in Indian History I'],
  ['12', 'History', 'Themes in Indian History II'],
  ['12', 'History', 'Themes in Indian History III'],
  ['12', 'Geography', 'Fundamentals of Human Geography'],
  ['12', 'Geography', 'India: People and Economy'],
  ['12', 'Polity', 'Contemporary World Politics'],
  ['12', 'Polity', 'Politics in India since Independence'],
  ['12', 'Economy', 'Introductory Macroeconomics'],
  ['12', 'Science, Culture and Society', 'Biology', 'Ecology and biotechnology focus'],
  ['12', 'Sociology', 'Indian Society'],
  ['12', 'Sociology', 'Social Change and Development in India'],
];

export const NCERT_BOOKS = RAW.map(([cls, subject, title, note]) => ({
  id: `c${cls}-${slug(subject)}-${slug(title)}`,
  cls,
  subject,
  subjectSlug: slug(subject),
  title,
  note: note || '',
}));

export const CLASSES = ['6', '7', '8', '9', '10', '11', '12'];

export const bookById = (id) => NCERT_BOOKS.find((b) => b.id === id);
export const subjectsForClass = (cls) => Object.keys(SUBJECTS).filter((s) => NCERT_BOOKS.some((b) => b.cls === cls && b.subject === s));
export const booksFor = (cls, subjectSlug) => NCERT_BOOKS.filter((b) => b.cls === cls && b.subjectSlug === subjectSlug);
export const subjectSlug = slug;
