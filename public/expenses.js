// Local persistence + aggregation for expense entries.
// Expense shape: { category: string, amount: number, date: 'YYYY-MM-DD' }

const STORAGE_KEY = 'budgeting-app.expenses';

export function loadExpenses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveExpenses(expenses) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

export function addExpense(expenses, { category, amount, date }) {
  const next = [...expenses, { category: category.trim(), amount: Number(amount), date }];
  saveExpenses(next);
  return next;
}

export function removeExpense(expenses, index) {
  const next = expenses.filter((_, i) => i !== index);
  saveExpenses(next);
  return next;
}

// Aggregates expenses for a given year/month (month is 0-indexed) into
// the { categories, proportions } shape the backend pi-graph endpoint expects.
export function monthlyBreakdown(expenses, year, month) {
  const totals = new Map();
  for (const { category, amount, date } of expenses) {
    const d = new Date(date);
    if (d.getFullYear() !== year || d.getMonth() !== month) continue;
    totals.set(category, (totals.get(category) ?? 0) + amount);
  }
  return {
    categories: [...totals.keys()],
    proportions: [...totals.values()],
  };
}
