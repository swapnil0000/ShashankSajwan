// Default content for every editable block. The admin panel overrides any of these
// by writing a document with the same key to the Firestore `content` collection.
import { strings } from '../i18n/strings';
import { PRELIMS_DATE, socials, studySections, youtubeVideos } from './studyHub';
import { bookCombo, bookList } from './books';
import { faqs } from './faqs';
import { choosedata } from './data';
import { resourcePages } from './resources';
import { policies } from './policies';

const both = (key) => ({ en: strings.en[key], hi: strings.hi[key] });

const allVideos = [
  { id: 'LKDJZ4kgxbA', title: 'NCERTs for IAS exam', cat: 'Strategy' },
  { id: 'RD5uvkib1EY', title: 'How to start IAS preparation?', cat: 'Beginners' },
  { id: 'MS_vuWUDRj0', title: 'My UPSC CSE journey mistakes', cat: 'Motivation' },
  { id: 'mX4nHl2LDmk', title: 'All about CSAT', cat: 'Strategy' },
  { id: '81Af345gor0', title: 'IAS exam pattern', cat: 'Beginners' },
  { id: '590IoW54OXU', title: 'Prelims syllabus analysis', cat: 'Strategy' },
  { id: '4LwUI3_kBtU', title: 'How to read newspaper?', cat: 'Strategy' },
  { id: 'l3J50LCh31k', title: 'English improvement tips', cat: 'Skills' },
  { id: 'c1Kj0nvG6n8', title: 'Time management for aspirants', cat: 'Skills' },
  { id: 'tQMQmtcb1G4', title: 'For school students', cat: 'Beginners' },
  { id: 'RwkX6ThaM_8', title: 'Optional selection strategy', cat: 'Strategy' },
  { id: 'zigTkDzCdvo', title: 'How to read NCERTs?', cat: 'Strategy' },
  { id: 'tI7qhKQGcnE', title: 'Biggest mistake during preparation', cat: 'Motivation' },
  { id: '_IkGnczXwck', title: 'Important UPSC CSE subjects', cat: 'Beginners' },
  { id: '0BQPGWAKfNU', title: 'Answer writing tips', cat: 'Skills' },
  { id: 'HbcHQBsQTAI', title: 'Game changer for UPSC CSE aspirants', cat: 'Motivation' },
  { id: 'd4aegXqxE-U', title: 'Mistakes during preparation', cat: 'Motivation' },
  { id: 'vGRYeiFf2YU', title: 'Social media addiction', cat: 'Motivation' },
  { id: 'gmXMDbwt_so', title: 'UPSC prelims syllabus analysis', cat: 'Strategy' },
  { id: 'kBnZHlYfhPg', title: 'Important IAS exam books', cat: 'Beginners' },
].map((v) => ({ ...v, featured: youtubeVideos.some((y) => y.id === v.id) }));

export const HOME_SECTIONS = [
  { id: 'carousel', label: 'Top carousel (slides from Admin → Carousel)' },
  { id: 'offers', label: 'Batch + 1:1 Mentorship cards (right below the banner)' },
  { id: 'hero', label: 'Hero (headline, search, countdown)' },
  { id: 'updates', label: "Today's updates (latest daily posts)" },
  { id: 'stats', label: 'Stats strip' },
  { id: 'batch', label: 'Batch / mentorship teaser' },
  { id: 'study', label: 'Study sections grid' },
  { id: 'books', label: 'Books row' },
  { id: 'features', label: 'Book features' },
  { id: 'director', label: "Director's pen" },
  { id: 'josh', label: 'Josh Talks' },
  { id: 'videos', label: 'Most viewed videos' },
];

export const contentDefaults = {
  site: {
    tagline: both('tagline'),
    email: 'ask.iasmentor@gmail.com',
    // General contact number shown in the footer (tap to call).
    phone: '+91 70607 48896',
    socials,
    prelimsDate: PRELIMS_DATE,
    prelimsLabel: both('prelimsIn'),
    announcement: { enabled: false, text: '', link: '' },
    footerText: '© 2022 · All rights reserved',
    logo: '/assets/shashank.webp',
    nameA: 'SHASHANK',
    nameB: 'SAJWAN',
  },

  // Every heading, label and button text on the site (Admin → Site text).
  texts: { ...strings.en },

  // Home top carousel. Image size: desktop 3:1 (e.g. 2172×724), mobile square (1080×1080).
  carousel: {
    interval: 5,
    slides: [
      { enabled: true, img: '/assets/2026/carousel-batch.jpg', imgMobile: '/assets/2026/carousel-batch-mob.jpg', link: '/courses', alt: 'UPSC CSE Preparation Batch — CSE 2027', start: '', end: '' },
      { enabled: true, img: '/assets/2026/carousel-books.jpg', imgMobile: '/assets/2026/carousel-books-mob.jpg', link: '/books', alt: 'Disha General Studies Compendium Series — 7 books', start: '', end: '' },
    ],
  },

  // Pop-ups shown over the site. The first active one that matches the page is shown.
  popups: {
    items: [
      { enabled: true, id: 'batch-2026', image: '/assets/2026/popup-batch.jpg', title: '', text: '', ctaLabel: '', ctaLink: '/courses', pages: 'home', frequency: 'session', delay: 3, start: '', end: '' },
    ],
  },

  // Daily posts. Each item: { date: 'YYYY-MM-DD', title, link, note }.
  feed_newspaper: { title: 'Daily Newspaper', accent: 'Notes', subtitle: 'The Hindu & Indian Express analysis for UPSC — posted every day.', items: [] },
  feed_ca: { title: 'Current', accent: 'Affairs', subtitle: 'Daily current affairs for Prelims & Mains.', items: [] },
  feed_mcq: { title: 'NCERT', accent: 'MCQs', subtitle: 'Daily NCERT-based practice questions.', items: [] },
  // NCERT MCQ quiz: number of questions per book (kept up to date by Admin → NCERT MCQs).
  mcqIndex: { counts: {} },
  feed_pyq: { title: 'Previous Year', accent: 'Questions', subtitle: 'UPSC PYQs with analysis.', items: [] },
  home: {
    sections: HOME_SECTIONS.map((s) => ({ id: s.id, visible: true })),
    heroBadge: both('heroBadge'),
    heroTitleA: both('heroTitleA'),
    heroTitleB: both('heroTitleB'),
    heroSub: both('heroSub'),
    heroChips: ['Polity', 'Economics', 'History', 'Geography', 'Art & Culture', 'Science'],
    stats: [
      { value: 650, suffix: 'K+', label: 'YouTube subscribers', icon: 'youtube' },
      { value: 150, suffix: 'K+', label: 'Instagram followers', icon: 'instagram' },
      { value: 80, suffix: 'K+', label: 'Telegram members', icon: 'telegram' },
    ],
    featuresTitle: both('keyFeatures'),
    features: choosedata.map((f) => ({ img: f.img, title: f.title, text: [f.value, f.value1].filter(Boolean).join(' ').trim() })),
    directorImg: '/assets/top.webp',
    directorQuote: "There is a myth that the IAS exam is the toughest and hard to achieve. However, I believe that with discipline, self-belief, hard work, and consistent efforts, one can definitely achieve the goal of becoming an officer. With the right guidance and clear direction, my purpose is to make the aspirants' journey smooth.",
    joshVideoId: '2h3V2g58Whg',
    joshPoints: [
      'Tackles the real trials UPSC aspirants face',
      'Most-viewed talk among civil services aspirants',
      'Actionable solutions for time management & motivation',
      'Practical advice to overcome preparation obstacles',
    ],
  },
  // UPSC Full-Fledged Preparation Batch (/courses). Text from the original course & payment pages.
  batch: {
    enabled: true,
    // 'coming_soon' shows only a Coming Soon screen; switch to 'live' at launch.
    status: 'coming_soon',
    comingSoonTitle: 'Coming Soon',
    comingSoonText: 'Our UPSC Full-Fledged Preparation Batch is launching soon. Leave your number and we will tell you first.',
    navLabel: 'Batch',
    ctaNav: 'Join Batch',
    badge: 'Admissions open',
    title: 'UPSC Full-Fledged',
    accent: 'Preparation Batch',
    subtitle: 'Complete preparation with proper mentorship and guidance, all study materials, and direct interaction with Shashank Sir.',
    image: '/assets/2026/batch-ias.jpg',
    videoUrl: 'https://www.youtube.com/watch?v=iMgo6KXEjC8',
    brochureUrl: 'https://drive.google.com/file/d/1uaihxINODY8nbJVZhnNMun-HkYmbg6L2/view?pli=1',
    price: '',
    ctaLabel: 'Enquire now',
    ctaLink: '',
    // Batch enquiries open WhatsApp with this message already typed.
    shortTitle: 'UPSC Prep Batch',
    whatsapp: '+91 70607 48896',
    whatsappLabel: 'Batch enquiry on WhatsApp',
    whatsappHeader: true,
    whatsappHeaderLabel: 'Batch Enquiry',
    whatsappHeaderShort: 'Enquire',
    whatsappMessage: 'Hi! I want to know about the UPSC Full-Fledged Preparation Batch by Shashank Sajwan. Please share the fees, schedule and admission details.',
    enquiryTitle: 'Enquire on WhatsApp',
    enquiryText: 'Choose what you want to know — we reply on WhatsApp.',
    enquiryTypes: ['Admission & fees', 'Batch schedule & timings', 'Study material & notes', 'Books', 'Other'],
    highlights: [
      { icon: '📅', text: '2 Years Access' },
      { icon: '🧭', text: 'Proper Mentorship/Guidance' },
      { icon: '📘', text: 'Full Course Completion' },
      { icon: '🔤', text: 'English Medium' },
      { icon: '📝', text: 'All Micro-Topics covered with lectures and notes' },
      { icon: '🎥', text: 'Live Interaction/Doubt Sessions' },
    ],
    details: [
      { title: 'Comprehensive UPSC preparation', text: 'Complete course with lectures and study materials. Mentorship provided throughout the journey.' },
      { title: 'Personalized Guidance', text: 'Direct interaction with Shashank Sajwan sir. 24/7 support for doubts and queries.' },
      { title: 'Practise and Revision', text: 'Over 40 previous Year Questions (PYQs) sessions. Monthly Current Affairs Magazine/Analysis.' },
      { title: 'CSAT Preparation', text: 'Dedicated sessions to excel in the CSAT paper.' },
      { title: 'Optional Subject Guidance', text: 'Expert assistance in selecting and preparing optional subjects.' },
      { title: 'Extended Access', text: '2 years of access to the course content.' },
      { title: 'Continuous Support', text: 'Personalized touch maintained even after course completion.' },
      { title: 'Mains Preparation', text: 'Rigorous training for mains answer writing.' },
      { title: 'Interview Preparation', text: 'Specialized guidance to ace the interview round.' },
      { title: 'Essay Writing Training', text: 'Techniques and practice for mastering essay writing.' },
    ],
    terms: [
      'We request for the Confidentiality of course materials.',
      'Sharing materials outside the course leads to immediate ban without refund.',
      'Fees is Non-Refundable.',
      '2-year access to course materials upon enrollment.',
      'Professional conduct required; disruptive behavior results in expulsion.',
    ],
    faqs: [
      { q: 'Will this UPSC Full-Fledged Batch offer study materials such as notes and video lectures?', a: 'Yes, All the notes of all the subjects including with proper lectures, PYQ Analysis, tips & tricks will be delivered.' },
      { q: 'What are Mentorship Sessions?', a: 'Mentorship Sessions will be conducted every week, students will interact directly with Shashank Sir.' },
      { q: 'Who will conduct mentorship sessions, and how will participants receive their session schedules?', a: 'Shashank Sir will conduct Mentorship Sessions, students will get the notification & access of live sessions through their telegram channel.' },
      { q: 'Are the lectures presented live or in recorded format?', a: 'That is totally combined format, modules are designed in a way that students will not study but they’ll enjoy their preparation journey also.' },
      { q: 'Are weekly assessments part of the course structure?', a: 'Yes, we will track your progress on weekly & monthly basis through weekly test and all.' },
      { q: 'How can participants access the classes?', a: 'Private portal will be shared after your admissions.' },
      { q: 'What is Direct Interaction in this course?', a: 'Throughout your journey, you’ll have personal number of Shashank Sir, on which aspirants can ask their doubts (Subjective/Non-Subjective), and the Personal Interaction will not be discontinued after the course ends.' },
    ],
  },
  studySections: { items: studySections },
  books: { combo: bookCombo, items: bookList, trailerUrl: 'https://book-video.s3.ap-south-1.amazonaws.com/Sajwam+Video+FINAL+For+Amazon.mp4' },
  videos: { categories: ['Beginners', 'Strategy', 'Skills', 'Motivation'], items: allVideos },
  faqs: { items: faqs },
  // One-to-One Mentorship: shown as a card below the Home banner and in the header enquiry chooser.
  mentorship: {
    enabled: true,
    badge: '1:1 with Shashank Sir',
    title: 'One-to-One',
    accent: 'Mentorship',
    shortTitle: '1:1 Mentorship',
    subtitle: 'Personal guidance for your UPSC journey, with a plan made for you and direct interaction with Shashank Sir.',
    points: ['Personal study plan', 'Direct interaction with Shashank Sir', 'Regular progress check-ins'],
    link: '',
    whatsapp: '',
    whatsappMessage: 'Hi! I want to know about the One-to-One Mentorship with Shashank Sajwan sir. Please share the fees, duration and how it works.',
  },

  about: {
    heroTitle: 'Meet your',
    heroAccent: 'mentor',
    heroSub: 'Shashank Sajwan — UPSC mentor, author and educator helping lakhs of aspirants prepare with clarity.',
    photo: '/assets/shashanksajwan2.0.webp',
    bio: [
      'Shashank Sajwan, originally from Uttarakhand, pursued Physics Hons. from Delhi University, followed by a Post-Graduation in Public Administration from IGNOU. His passion for UPSC emerged during his undergraduate years, and after post-graduation he dedicated himself to this pursuit.',
      'Recognising the challenges faced by aspirants lacking proper guidance, he began sharing insights on Instagram — reaching over 1 million followers and subscribers across platforms. Today aspirants find free notes, PYQs and resources right here.',
      'As Shashank embarks on this new journey, his commitment to empowering aspirants remains unwavering.',
    ],
    milestones: [
      { value: '1 Lakh+', label: 'Aspirants mentored' },
      { value: '10%+', label: 'Success ratio' },
      { value: '#1', label: 'Most viewed Josh Talks session' },
      { value: '1M+', label: 'Followers across platforms' },
    ],
    vision: [
      { icon: '💸', title: 'Cost-effectiveness', text: 'Top-notch education at affordable rates.' },
      { icon: '🎯', title: 'Customized Education', text: 'Guidance that fits where you are in your journey.' },
      { icon: '🏅', title: 'Exceptional Instruction', text: 'Faculty who have faced the UPSC interview themselves.' },
      { icon: '🤝', title: 'Needed Mentorship', text: 'Personal mentorship that consistently helps students.' },
      { icon: '🧠', title: 'Smart Study', text: 'Work on what matters most for the exam.' },
    ],
    team: 'Our team comprises highly educated and experienced professionals, with several faculty members having undergone the interview process themselves. Our collective aim is to deliver the utmost quality education, prioritising excellence in every aspect of our teaching approach.',
    teamPoints: [
      'Recognised as one of the most innovative UPSC YouTube channels in India',
      'Pioneering mentorship programmes',
      'Setting new standards in affordable UPSC education',
    ],
  },
  contact: {
    heroSub: 'Questions about preparation, feedback or suggestions — we read every email.',
    emailText: 'For guidance on Civil Services preparation or feedback, write to:',
    workText: 'Interested in being part of this growing organisation? Send your resume and a few work samples by email. The team will get back to you soon.',
    officeText: 'All email communication is managed and answered by our head office in Dehradun, Uttarakhand.',
  },
};

Object.entries(policies).forEach(([key, page]) => {
  contentDefaults[`policy_${key}`] = page;
});

Object.entries(resourcePages).forEach(([key, page]) => {
  contentDefaults[`resource_${key}`] = page;
});
