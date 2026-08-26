import { loadExpenses, addExpense, removeExpense, monthlyBreakdown } from './expenses.js';
import { sendMonthlyBreakdown } from './api.js';
import { trackEvent } from './firebase.js';

const form = document.getElementById('expense-form');
const categoryInput = document.getElementById('category');
const amountInput = document.getElementById('amount');
const dateInput = document.getElementById('date');
const listEl = document.getElementById('expense-list');
const monthSelect = document.getElementById('month-select');
const sendButton = document.getElementById('send-button');
const statusEl = document.getElementById('status');
const graphEl = document.getElementById('breakdown-graph');

let expenses = loadExpenses();

function today() {
  return new Date().toISOString().slice(0, 10);
}

function populateMonthOptions() {
  const months = new Set(expenses.map((e) => e.date.slice(0, 7))); // 'YYYY-MM'
  months.add(today().slice(0, 7));

  monthSelect.innerHTML = '';
  [...months].sort().reverse().forEach((ym) => {
    const option = document.createElement('option');
    option.value = ym;
    option.textContent = ym;
    monthSelect.appendChild(option);
  });
}

function renderExpenses() {
  listEl.innerHTML = '';
  expenses.forEach((expense, index) => {
    const li = document.createElement('li');
    li.className = 'expense-row';
    li.innerHTML = `
      <span class="expense-date">${expense.date}</span>
      <span class="expense-category">${expense.category}</span>
      <span class="expense-amount">$${expense.amount.toFixed(2)}</span>
      <button type="button" class="remove-btn" data-index="${index}" aria-label="Remove entry">&times;</button>
    `;
    listEl.appendChild(li);
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!categoryInput.value || !amountInput.value || !dateInput.value) return;

  expenses = addExpense(expenses, {
    category: categoryInput.value,
    amount: amountInput.value,
    date: dateInput.value,
  });

  trackEvent('add_expense', {
    category: categoryInput.value,
    value: Number(amountInput.value),
  });

  form.reset();
  dateInput.value = today();
  populateMonthOptions();
  renderExpenses();
});

listEl.addEventListener('click', (event) => {
  const index = event.target.dataset.index;
  if (index === undefined) return;
  trackEvent('remove_expense', { category: expenses[Number(index)]?.category });
  expenses = removeExpense(expenses, Number(index));
  populateMonthOptions();
  renderExpenses();
});

sendButton.addEventListener('click', async () => {
  const [year, month] = monthSelect.value.split('-').map(Number);
  const breakdown = monthlyBreakdown(expenses, year, month - 1);

  if (breakdown.categories.length === 0) {
    statusEl.textContent = 'No expenses for that month yet.';
    statusEl.className = 'status status-warn';
    return;
  }

  statusEl.textContent = 'Sending...';
  statusEl.className = 'status';

  trackEvent('send_monthly_breakdown', {
    month: monthSelect.value,
    category_count: breakdown.categories.length,
  });

  try {
    const graphBlob = await sendMonthlyBreakdown(breakdown);
    if (graphEl.src) URL.revokeObjectURL(graphEl.src);
    graphEl.src = URL.createObjectURL(graphBlob);
    graphEl.hidden = false;
    statusEl.textContent = 'Sent! Breakdown is with the backend.';
    statusEl.className = 'status status-ok';
    trackEvent('send_monthly_breakdown_success', { month: monthSelect.value });
  } catch (err) {
    statusEl.textContent = `Failed to send: ${err.message}`;
    statusEl.className = 'status status-error';
    trackEvent('send_monthly_breakdown_failure', {
      month: monthSelect.value,
      error: err.message,
    });
  }
});

dateInput.value = today();
populateMonthOptions();
renderExpenses();
