// HomeLedger: dashboard, monthly plan, transactions, savings goals and
// budget basics, on hash routes. The example data lives in data.js; any
// change the household makes is kept in this browser's local storage, so
// the site works fully offline and remembers its own edits.
//
//   #/                dashboard
//   #/plan            monthly limits per category
//   #/transactions    every purchase, add and delete
//   #/goals           savings goals
//   #/tips            50-30-20 calculator and habits
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { household, incomeSources, categories, transactions, goals, tips } from './data.js';
import { dashboard, plan, transactionsPage, goalsPage, tipsPage, missing, money } from './views.js';

const STORE_KEY = 'homeledger-v1';

function loadState() {
  const fresh = {
    household,
    incomeSources: structuredClone(incomeSources),
    categories: structuredClone(categories),
    transactions: structuredClone(transactions),
    goals: structuredClone(goals),
    tips,
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (saved && Array.isArray(saved.transactions)) {
      fresh.transactions = saved.transactions;
      fresh.categories = saved.categories;
      fresh.goals = saved.goals;
    }
  } catch {
    // A damaged store is ignored: the example data still loads.
  }
  return fresh;
}

function saveState(state) {
  try {
    localStorage.setItem(
      STORE_KEY,
      JSON.stringify({ transactions: state.transactions, categories: state.categories, goals: state.goals }),
    );
  } catch {
    // Private mode may refuse storage; the page still works for the visit.
  }
}

function totals(state) {
  const income = state.incomeSources.reduce((s, x) => s + x.amount, 0);
  const spentByCat = {};
  for (const t of state.transactions) spentByCat[t.category] = (spentByCat[t.category] || 0) + t.amount;
  const totalSpent = Object.values(spentByCat).reduce((s, x) => s + x, 0);
  const totalPlanned = state.categories.reduce((s, c) => s + c.planned, 0);
  return { income, spentByCat, totalSpent, totalPlanned, unallocated: income - totalPlanned };
}

const state = loadState();
const app = document.getElementById('app');
let filter = 'all';

function render() {
  window.__shotReady = false;
  state.totals = totals(state);
  const hash = location.hash.replace(/^#/, '') || '/';
  let html;
  if (hash === '/' || hash === '') html = dashboard(state);
  else if (hash === '/plan') html = plan(state);
  else if (hash === '/transactions') html = transactionsPage(state, filter);
  else if (hash === '/goals') html = goalsPage(state);
  else if (hash === '/tips') html = tipsPage(state, state.totals.income);
  else html = missing();
  app.innerHTML = html;
  document.title = `${state.household.name} — HomeLedger`;
  window.scrollTo(0, 0);
  wire(hash);
  window.__shotReady = true;
}

function wire(hash) {
  // Monthly limits on the Plan page.
  for (const input of app.querySelectorAll('input[data-plan]')) {
    input.addEventListener('change', () => {
      const cat = state.categories.find((c) => c.id === input.dataset.plan);
      const value = Math.max(0, Math.round(Number(input.value) || 0));
      if (cat) {
        cat.planned = value;
        saveState(state);
        render();
      }
    });
  }
  // Adding a transaction.
  const addForm = document.getElementById('addTx');
  if (addForm) {
    addForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(addForm);
      state.transactions.push({
        date: String(data.get('date')),
        category: String(data.get('category')),
        amount: Math.round(Number(data.get('amount')) * 100) / 100,
        note: String(data.get('note')).trim(),
      });
      saveState(state);
      render();
    });
  }
  // Deleting a transaction.
  for (const btn of app.querySelectorAll('button[data-del]')) {
    btn.addEventListener('click', () => {
      state.transactions.splice(Number(btn.dataset.del), 1);
      saveState(state);
      render();
    });
  }
  // Category filter on the Transactions page.
  const select = document.getElementById('catFilter');
  if (select) {
    select.addEventListener('change', () => {
      filter = select.value;
      render();
    });
  }
  // Adding money to a savings goal.
  for (const form of app.querySelectorAll('form.goalForm')) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      const amount = Math.max(0, Math.round(Number(new FormData(form).get('amount')) || 0));
      if (goal && amount > 0) {
        goal.saved += amount;
        saveState(state);
        render();
      }
    });
  }
  // The 50-30-20 calculator.
  const calc = document.getElementById('calc');
  if (calc) {
    calc.addEventListener('submit', (event) => {
      event.preventDefault();
      const pay = Math.max(0, Number(document.getElementById('calcIncome').value) || 0);
      const out = document.getElementById('calcOut');
      out.innerHTML = `<p>Needs (50%): <b>${money(pay * 0.5)}</b></p>
        <p>Wants (30%): <b>${money(pay * 0.3)}</b></p>
        <p>Savings &amp; debt (20%): <b>${money(pay * 0.2)}</b></p>`;
    });
  }
}

window.addEventListener('hashchange', render);
render();
