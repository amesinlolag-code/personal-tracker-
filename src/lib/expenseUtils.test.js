import {
  filterExpenses,
  sortExpenses,
  summarizeExpenses,
  expensesToCSV,
} from "./expenseUtils";

const sample = [
  { _id: "1", amount: 5000, category: "Food", description: "Rice and beans", date: "2026-07-10" },
  { _id: "2", amount: 15000, category: "Bills", description: "Electricity", date: "2026-07-05" },
  { _id: "3", amount: 2000, category: "Transport", description: "Bus fare", date: "2026-06-20" },
  { _id: "4", amount: 8000, category: "Food", description: "Groceries", date: "2025-12-15" },
];

describe("filterExpenses", () => {
  test("filters by category", () => {
    const result = filterExpenses(sample, { category: "Food" });
    expect(result).toHaveLength(2);
    expect(result.every((e) => e.category === "Food")).toBe(true);
  });

  test("filters by date range", () => {
    const result = filterExpenses(sample, { startDate: "2026-07-01", endDate: "2026-07-31" });
    expect(result.map((e) => e._id)).toEqual(["1", "2"]);
  });

  test("filters by min and max amount", () => {
    const result = filterExpenses(sample, { minAmount: 3000, maxAmount: 10000 });
    expect(result.map((e) => e._id).sort()).toEqual(["1", "4"]);
  });

  test("returns all expenses when no filters are given", () => {
    expect(filterExpenses(sample, {})).toHaveLength(sample.length);
  });
});

describe("sortExpenses", () => {
  test("sorts by amount ascending", () => {
    const result = sortExpenses(sample, "amount", "asc");
    expect(result.map((e) => e._id)).toEqual(["3", "1", "4", "2"]);
  });

  test("sorts by date descending by default", () => {
    const result = sortExpenses(sample, "date", "desc");
    expect(result[0]._id).toBe("1");
    expect(result[result.length - 1]._id).toBe("4");
  });

  test("does not mutate the original array", () => {
    const copy = [...sample];
    sortExpenses(sample, "amount", "asc");
    expect(sample).toEqual(copy);
  });
});

describe("summarizeExpenses", () => {
  const reference = new Date("2026-07-18");

  test("computes month and year totals relative to a reference date", () => {
    const { monthTotal, yearTotal } = summarizeExpenses(sample, reference);
    expect(monthTotal).toBe(20000); // ids 1 + 2, both July 2026
    expect(yearTotal).toBe(22000); // ids 1 + 2 + 3, all 2026
  });

  test("builds a category breakdown sorted by total descending", () => {
    const { categoryBreakdown } = summarizeExpenses(sample, reference);
    expect(categoryBreakdown[0]).toEqual({ category: "Bills", total: 15000 });
  });

  test("returns at most 5 recent expenses, most recent first", () => {
    const { recent } = summarizeExpenses(sample, reference);
    expect(recent).toHaveLength(4);
    expect(recent[0]._id).toBe("1");
  });
});

describe("expensesToCSV", () => {
  test("produces a header row plus one row per expense", () => {
    const csv = expensesToCSV(sample);
    const lines = csv.split("\n");
    expect(lines[0]).toBe("Date,Category,Amount,Description");
    expect(lines).toHaveLength(sample.length + 1);
  });

  test("escapes commas in descriptions", () => {
    const csv = expensesToCSV([
      { amount: 100, category: "Other", description: "Lunch, drinks", date: "2026-01-01" },
    ]);
    expect(csv).toContain('"Lunch, drinks"');
  });
});
