export const CATEGORIES = ["Food", "Transport", "Entertainment", "Bills", "Shopping", "Health", "Other"];

/**
 * Filters a list of expenses by category, date range, and amount range.
 * Any filter left undefined/empty is skipped.
 */
export function filterExpenses(expenses, filters = {}) {
  const { category, startDate, endDate, minAmount, maxAmount } = filters;

  return expenses.filter((exp) => {
    if (category && exp.category !== category) return false;

    const expDate = new Date(exp.date);
    if (startDate && expDate < new Date(startDate)) return false;
    if (endDate && expDate > new Date(endDate)) return false;

    if (minAmount !== undefined && minAmount !== "" && exp.amount < Number(minAmount)) return false;
    if (maxAmount !== undefined && maxAmount !== "" && exp.amount > Number(maxAmount)) return false;

    return true;
  });
}

/**
 * Sorts expenses by "date" or "amount", ascending or descending.
 * Returns a new array; does not mutate the input.
 */
export function sortExpenses(expenses, sortBy = "date", sortDir = "desc") {
  const sorted = [...expenses].sort((a, b) => {
    let diff;
    if (sortBy === "amount") {
      diff = a.amount - b.amount;
    } else {
      diff = new Date(a.date) - new Date(b.date);
    }
    return sortDir === "asc" ? diff : -diff;
  });
  return sorted;
}

/** True if the given date falls in the same month+year as `reference` (defaults to now). */
function isSameMonth(date, reference = new Date()) {
  const d = new Date(date);
  return d.getMonth() === reference.getMonth() && d.getFullYear() === reference.getFullYear();
}

/** True if the given date falls in the same year as `reference` (defaults to now). */
function isSameYear(date, reference = new Date()) {
  const d = new Date(date);
  return d.getFullYear() === reference.getFullYear();
}

/**
 * Builds the dashboard summary: total this month, total this year,
 * a category breakdown, and the 5 most recent expenses.
 */
export function summarizeExpenses(expenses, reference = new Date()) {
  let monthTotal = 0;
  let yearTotal = 0;
  const byCategory = {};

  for (const exp of expenses) {
    if (isSameYear(exp.date, reference)) yearTotal += exp.amount;
    if (isSameMonth(exp.date, reference)) monthTotal += exp.amount;
    byCategory[exp.category] = (byCategory[exp.category] || 0) + exp.amount;
  }

  const categoryBreakdown = Object.entries(byCategory)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);

  const recent = sortExpenses(expenses, "date", "desc").slice(0, 5);

  return { monthTotal, yearTotal, categoryBreakdown, recent };
}

/** Converts an array of expenses into a CSV string, escaping commas/quotes in text fields. */
export function expensesToCSV(expenses) {
  const header = ["Date", "Category", "Amount", "Description"];
  const escape = (val) => {
    const str = String(val ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = expenses.map((exp) =>
    [
      new Date(exp.date).toISOString().slice(0, 10),
      exp.category,
      exp.amount,
      exp.description || "",
    ]
      .map(escape)
      .join(",")
  );

  return [header.join(","), ...rows].join("\n");
}
