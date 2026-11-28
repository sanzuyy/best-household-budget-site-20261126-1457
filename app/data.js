// HomeLedger's example household. Every figure below is labelled as an
// example in the site itself: a four-person household's November 2026
// budget, in US dollars. The site lets the household edit everything and
// keeps its own edits in the browser's local storage.

export const household = {
  name: 'The Hartono Family',
  month: 'November 2026',
  note: 'Example figures — replace them with your own household numbers.',
};

export const incomeSources = [
  { label: 'Salary — Rina (nurse)', amount: 3850 },
  { label: 'Freelance — Budi (design)', amount: 650 },
  { label: 'Other (cashback & refunds)', amount: 350 },
];

export const categories = [
  { id: 'housing', label: 'Housing', planned: 1450, color: '#2f6f4f' },
  { id: 'food', label: 'Food', planned: 620, color: '#c98a2b' },
  { id: 'transport', label: 'Transport', planned: 310, color: '#3a6ea5' },
  { id: 'utilities', label: 'Bills', planned: 240, color: '#7a5aa6' },
  { id: 'fun', label: 'Fun', planned: 180, color: '#c65a6e' },
  { id: 'health', label: 'Health', planned: 150, color: '#4a9a8c' },
  { id: 'savings', label: 'Savings', planned: 900, color: '#557a2e' },
];

// Money already spent this month, one row per purchase. The dashboard and
// the plan page add these up per category and compare them with `planned`.
export const transactions = [
  { date: '2026-11-01', category: 'housing', amount: 1450, note: 'Apartment rent' },
  { date: '2026-11-02', category: 'food', amount: 86.4, note: 'Weekly shop — market' },
  { date: '2026-11-03', category: 'transport', amount: 42, note: 'Petrol' },
  { date: '2026-11-04', category: 'utilities', amount: 118.75, note: 'Electricity' },
  { date: '2026-11-05', category: 'food', amount: 23.5, note: 'Family lunch out' },
  { date: '2026-11-07', category: 'fun', amount: 15.99, note: 'Streaming subscription' },
  { date: '2026-11-08', category: 'food', amount: 94.2, note: 'Weekly shop — supermarket' },
  { date: '2026-11-09', category: 'health', amount: 38, note: 'Medicine & vitamins' },
  { date: '2026-11-10', category: 'transport', amount: 65, note: 'Monthly bus pass' },
  { date: '2026-11-12', category: 'food', amount: 41.8, note: 'Vegetables & fruit' },
  { date: '2026-11-13', category: 'utilities', amount: 54.3, note: 'Internet' },
  { date: '2026-11-14', category: 'fun', amount: 48, note: 'Cinema — 2 tickets' },
  { date: '2026-11-15', category: 'food', amount: 102.6, note: 'Weekly shop — supermarket' },
  { date: '2026-11-17', category: 'health', amount: 72, note: 'Dental check-up' },
  { date: '2026-11-18', category: 'transport', amount: 38.5, note: 'Petrol' },
  { date: '2026-11-19', category: 'food', amount: 36.9, note: 'Bread, milk & eggs' },
  { date: '2026-11-21', category: 'fun', amount: 27.5, note: "Children's books" },
  { date: '2026-11-22', category: 'food', amount: 88.35, note: 'Weekly shop — market' },
  { date: '2026-11-24', category: 'utilities', amount: 61.2, note: 'Water & gas' },
  { date: '2026-11-25', category: 'savings', amount: 900, note: 'Moved to savings' },
];

export const goals = [
  { id: 'emergency', label: 'Emergency fund', target: 6000, saved: 4250, note: 'Target: 3 months of core spending.' },
  { id: 'holiday', label: 'Family holiday', target: 1800, saved: 950, note: 'Departing July 2027.' },
  { id: 'laptop', label: 'New laptop', target: 1200, saved: 300, note: 'Replacing Budi’s work laptop.' },
];

export const tips = [
  {
    title: 'The 50-30-20 rule',
    body: 'Split take-home pay: 50% for needs (housing, food, transport), 30% for wants (fun, eating out), 20% for savings and debt. If needs cost more than 50%, shrink the wants first — never the savings.',
  },
  {
    title: 'Pay yourself first',
    body: 'Move savings on payday, not from whatever is left at month’s end. In this example $900 moved on the 25th — better still if it moves automatically on payday.',
  },
  {
    title: 'One category, one limit',
    body: 'The categories households blow most often are food and fun. Check the Plan page every week: if Food is already at 80% in week two, cook from the pantry until month’s end.',
  },
  {
    title: 'Emergency fund before holidays',
    body: 'Three months of core spending is the first priority. Holidays can wait for their own pot — and if the emergency fund is ever spent, refill it before saving for anything else.',
  },
];
