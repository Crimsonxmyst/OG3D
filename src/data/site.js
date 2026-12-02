/**
 * site.js — all copy and structured content in one place.
 * The four chapters sit physically on the O boundary clockwise from 12 o'clock:
 *   Home (top, 90°) · About (right, 0°) · Pricing (bottom, -90°) · Contact (left, 180°)
 */

export const SECTIONS = [
  {
    id: 'home',
    index: '01',
    label: 'Home',
    title: 'A studio inside the O.',
    coord: { x: 0, y: 100 },
    angle: 90,
  },
  {
    id: 'about',
    index: '02',
    label: 'About',
    title: 'Small team. Wide lens.',
    coord: { x: 100, y: 0 },
    angle: 0,
  },
  {
    id: 'pricing',
    index: '03',
    label: 'Pricing',
    title: 'Pick a lane.',
    coord: { x: 0, y: -100 },
    angle: -90,
  },
  {
    id: 'contact',
    index: '04',
    label: 'Contact',
    title: 'Tell us what you are building.',
    coord: { x: -100, y: 0 },
    angle: 180,
  },
];

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((s) => [s.id, s]));

export const SERVICES = [
  { name: 'Web development', detail: 'Fast, resilient sites and web apps.' },
  { name: 'Mobile apps', detail: 'iOS, Android and cross-platform.' },
  { name: 'UI / UX design', detail: 'Interfaces that explain themselves.' },
  { name: 'Game development', detail: 'Playable worlds, end to end.' },
];

export const INDUSTRIES = ['Fintech', 'Healthcare', 'Retail', 'Real estate'];

export const VALUES = [
  { title: 'Integrity', detail: 'Straight answers, honest scope.' },
  { title: 'Excellence', detail: 'Nothing ships until it feels right.' },
  { title: 'Collaboration', detail: 'You are in the room the whole way.' },
  { title: 'Client-first', detail: 'Your outcome beats our ego.' },
];

export const PROCESS = [
  { step: '01', title: 'Branding', detail: 'An identity that can travel.' },
  { step: '02', title: 'Prototype', detail: 'Test the idea before the build.' },
  { step: '03', title: 'Development', detail: 'Design turned into real software.' },
  { step: '04', title: 'Launch', detail: 'Ship, measure, refine, repeat.' },
];

export const PLANS = [
  {
    id: 'sprint',
    name: 'Sprint',
    duration: '2–4 weeks',
    price: 'From $3,000',
    summary: 'A focused push for one high-leverage thing.',
    points: ['Landing pages & microsites', 'Brand or product audit', 'Handoff-ready design'],
    action: 'Book a sprint',
    intent: 'Website / landing page',
  },
  {
    id: 'build',
    name: 'Build',
    duration: '6–12 weeks',
    price: 'From $12,000',
    summary: 'The full path from sketch to shipped product.',
    points: ['Design + engineering, one team', 'Weekly demo, no black boxes', 'QA, launch & handover'],
    action: 'Plan a build',
    intent: 'Web app / product build',
    featured: true,
  },
  {
    id: 'partner',
    name: 'Partner',
    duration: 'Monthly',
    price: 'Custom',
    summary: 'An embedded product team on your roadmap.',
    points: ['Dedicated squad & rituals', 'Continuous delivery', 'Ongoing support'],
    action: 'Talk partnership',
    intent: 'Ongoing partnership',
  },
];

export const CONTACT = {
  email: 'contact@opusgeeks.com',
  phone: '+92 323 8085110',
  phoneHref: '+923238085110',
  address: 'B-129, Block 6, Gulshan-e-Iqbal, Karachi, PK',
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/opusgeeks' },
    { label: 'X', href: 'https://x.com/opusgeeks' },
    { label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=100083553187361' },
  ],
};

export const PROJECT_TYPES = [
  'Website / landing page',
  'Web app / product build',
  'Mobile app',
  'UI / UX design',
  'Game development',
  'Ongoing partnership',
  'Something else',
];
