// HTML for each page, built from the budget data. Every value that can
// come from a user is escaped before it goes into the page.

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const money = (n) =>
  '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const pct = (spent, planned) =>
  planned > 0 ? Math.round((spent / planned) * 100) : 0;

function bar(used, total, color) {
  const w = Math.min(100, Math.round((used / total) * 100));
  const over = used > total;
  return `<div class="bar"><span style="width:${w}%;background:${color}"></span></div>
    <p class="barline">${money(used)} of ${money(total)} · ${pct(used, total)}%${over ? ' · <b class="over">over budget</b>' : ''}</p>`;
}

export function dashboard(state) {
  const { income, spentByCat, totalSpent, totalPlanned, unallocated } = state.totals;
  const saved = spentByCat.savings || 0;
  const rate = income > 0 ? Math.round((saved / income) * 100) : 0;
  const rows = state.categories
    .map((c) => {
      const spent = spentByCat[c.id] || 0;
      return `<tr>
        <td><span class="dot" style="background:${c.color}"></span> ${esc(c.label)}</td>
        <td>${money(spent)}</td><td>${money(c.planned)}</td>
        <td>${pct(spent, c.planned)}%</td>
        <td>${money(c.planned - spent)}</td>
      </tr>`;
    })
    .join('');
  const recent = [...state.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6)
    .map((t) => {
      const c = state.categories.find((x) => x.id === t.category);
      return `<li><span>${esc(t.date)}</span> ${esc(t.note)} <b>${money(t.amount)}</b> <em>${esc(c ? c.label : t.category)}</em></li>`;
    })
    .join('');
  return `
  <h1>${esc(state.household.month)} budget</h1>
  <p class="lede">${esc(state.household.name)} · ${esc(state.household.note)}</p>
  <section class="cards">
    <div class="card"><span>Income</span><strong>${money(income)}</strong><small>${state.incomeSources.length} sources</small></div>
    <div class="card"><span>Spent so far</span><strong>${money(totalSpent)}</strong><small>of ${money(totalPlanned)} planned</small></div>
    <div class="card"><span>Left to spend</span><strong>${money(totalPlanned - totalSpent)}</strong><small>across all categories</small></div>
    <div class="card"><span>Savings rate</span><strong>${rate}%</strong><small>${money(saved)} saved of ${money(income)} income</small></div>
  </section>
  <section class="panel">
    <h2>Where the money went</h2>
    <table><thead><tr><th>Category</th><th>Spent</th><th>Planned</th><th>Used</th><th>Left</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="fine">${money(unallocated)} of this month's income is not allocated to any category yet — <a href="#/plan">assign it on the Plan page</a>.</p>
  </section>
  <section class="panel">
    <h2>Recent spending</h2>
    <ul class="recent">${recent}</ul>
    <p><a href="#/transactions">See all ${state.transactions.length} transactions →</a></p>
  </section>`;
}

export function plan(state) {
  const { income, spentByCat, totalPlanned, unallocated } = state.totals;
  const blocks = state.categories
    .map((c) => {
      const spent = spentByCat[c.id] || 0;
      const left = c.planned - spent;
      return `<article class="cat">
        <h3><span class="dot" style="background:${c.color}"></span> ${esc(c.label)}</h3>
        ${bar(spent, c.planned, c.color)}
        <p class="barline">${left >= 0 ? money(left) + ' left this month' : money(-left) + ' over — trim next week'}</p>
        <label>Monthly limit $<input type="number" min="0" step="10" value="${c.planned}" data-plan="${c.id}" aria-label="Monthly limit for ${esc(c.label)}"></label>
      </article>`;
    })
    .join('');
  const sources = state.incomeSources
    .map((s) => `<li>${esc(s.label)} — <b>${money(s.amount)}</b></li>`)
    .join('');
  return `
  <h1>Monthly plan</h1>
  <p class="lede">Set a limit per category, then watch the bars fill as you spend. Changing a limit here updates the dashboard too.</p>
  <section class="panel"><h2>Income — ${money(income)}</h2><ul class="plain">${sources}</ul>
  <p class="fine">Planned total ${money(totalPlanned)} · ${money(unallocated)} unallocated.</p></section>
  <section class="cats">${blocks}</section>
  <p class="fine">Tip: a category that hits 100% before the month is over is a signal, not a failure — move money from a category with room left.</p>`;
}

export function transactionsPage(state, filter) {
  const opts = ['all', ...state.categories.map((c) => c.id)]
    .map(
      (id) =>
        `<option value="${id}"${id === filter ? ' selected' : ''}>${id === 'all' ? 'All categories' : esc(state.categories.find((c) => c.id === id).label)}</option>`,
    )
    .join('');
  const rows = state.transactions
    .filter((t) => filter === 'all' || t.category === filter)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(
      (t, i) => {
        const c = state.categories.find((x) => x.id === t.category);
        return `<tr><td>${esc(t.date)}</td><td>${esc(t.note)}</td><td>${esc(c ? c.label : t.category)}</td><td>${money(t.amount)}</td>
        <td><button data-del="${state.transactions.indexOf(t)}" aria-label="Delete ${esc(t.note)}">Delete</button></td></tr>`;
      },
    )
    .join('');
  const catOpts = state.categories
    .map((c) => `<option value="${c.id}">${esc(c.label)}</option>`)
    .join('');
  return `
  <h1>Transactions</h1>
  <p class="lede">${state.transactions.length} purchases this month. Add one below and every total updates.</p>
  <section class="panel">
    <form id="addTx">
      <label>Date <input type="date" name="date" value="2026-11-28" required></label>
      <label>Category <select name="category">${catOpts}</select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="25.00" required></label>
      <label>Note <input type="text" name="note" maxlength="80" placeholder="What was it?" required></label>
      <button type="submit">Add transaction</button>
    </form>
  </section>
  <section class="panel">
    <label class="filter">Show <select id="catFilter">${opts}</select></label>
    <table><thead><tr><th>Date</th><th>What</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="5">Nothing in this category yet.</td></tr>'}</tbody></table>
  </section>`;
}

export function goalsPage(state) {
  const cards = state.goals
    .map((g) => {
      const p = Math.min(100, Math.round((g.saved / g.target) * 100));
      return `<article class="cat">
        <h3>${esc(g.label)}</h3>
        <div class="bar"><span style="width:${p}%;background:#2f6f4f"></span></div>
        <p class="barline">${money(g.saved)} of ${money(g.target)} · ${p}%</p>
        <p>${esc(g.note)}</p>
        <form class="goalForm" data-goal="${g.id}">
          <label>Add $ <input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
          <button type="submit">Add to goal</button>
        </form>
      </article>`;
    })
    .join('');
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <h1>Savings goals</h1>
  <p class="lede">${money(totalSaved)} saved towards ${money(totalTarget)} of goals. Add money to a goal and watch its bar move.</p>
  <section class="cats">${cards}</section>
  <p class="fine">Goals are funded from the Savings category of the monthly plan — ${money(state.totals.spentByCat.savings || 0)} moved there so far this month.</p>`;
}

export function tipsPage(state, income) {
  const needs = income * 0.5;
  const wants = income * 0.3;
  const save = income * 0.2;
  const cards = state.tips
    .map((t) => `<article class="cat"><h3>${esc(t.title)}</h3><p>${esc(t.body)}</p></article>`)
    .join('');
  return `
  <h1>Budget basics</h1>
  <p class="lede">Four habits that keep a household budget working, plus a 50-30-20 calculator.</p>
  <section class="panel">
    <h2>50-30-20 calculator</h2>
    <form id="calc">
      <label>Monthly take-home pay ($) <input type="number" id="calcIncome" min="1" step="10" value="${income}" required></label>
      <button type="submit">Calculate</button>
    </form>
    <div id="calcOut" class="calcOut">
      <p>Needs (50%): <b>${money(needs)}</b></p>
      <p>Wants (30%): <b>${money(wants)}</b></p>
      <p>Savings &amp; debt (20%): <b>${money(save)}</b></p>
    </div>
  </section>
  <section class="cats">${cards}</section>`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no page at this address. <a href="#/">Back to the dashboard</a>.</p>`;
}
