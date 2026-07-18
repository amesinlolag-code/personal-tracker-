"use client";

import { useCallback, useEffect, useState } from "react";
import NavBar from "@/components/NavBar";

const CATEGORIES = ["Food", "Transport", "Entertainment", "Bills", "Shopping", "Health", "Other"];
const CATEGORY_COLORS = {
  Food: "#f97316",
  Transport: "#3b82f6",
  Entertainment: "#ec4899",
  Bills: "#ef4444",
  Shopping: "#a855f7",
  Health: "#22c55e",
  Other: "#64748b",
};

function formatNaira(amount) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

const emptyForm = {
  amount: "",
  category: CATEGORIES[0],
  description: "",
  date: new Date().toISOString().slice(0, 10),
};

export default function ExpensesClient({ userName }) {
  const [expenses, setExpenses] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [filters, setFilters] = useState({
    category: "",
    startDate: "",
    endDate: "",
    minAmount: "",
    maxAmount: "",
    sortBy: "date",
    sortDir: "desc",
    page: 1,
  });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  const loadExpenses = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    try {
      const res = await fetch(`/api/expenses?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not load expenses.");
      } else {
        setExpenses(data.expenses);
        setPagination(data.pagination);
      }
    } catch {
      setError("Could not reach the server.");
    }
    setLoading(false);
  }, [filters]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  function updateFilter(key, value) {
    setFilters((f) => ({ ...f, [key]: value, page: key === "page" ? value : 1 }));
  }

  function resetFilters() {
    setFilters({
      category: "",
      startDate: "",
      endDate: "",
      minAmount: "",
      maxAmount: "",
      sortBy: "date",
      sortDir: "desc",
      page: 1,
    });
  }

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setShowForm(true);
  }

  function openEditForm(exp) {
    setEditingId(exp._id);
    setForm({
      amount: String(exp.amount),
      category: exp.category,
      description: exp.description || "",
      date: new Date(exp.date).toISOString().slice(0, 10),
    });
    setFormError("");
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    if (!form.amount || Number(form.amount) <= 0) {
      setFormError("Enter an amount greater than zero.");
      return;
    }
    if (!form.date) {
      setFormError("Pick a date.");
      return;
    }

    setSubmitting(true);
    try {
      const url = editingId ? `/api/expenses/${editingId}` : "/api/expenses";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Could not save this expense.");
        setSubmitting(false);
        return;
      }
      setShowForm(false);
      setSubmitting(false);
      loadExpenses();
    } catch {
      setFormError("Could not reach the server.");
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    const prev = expenses;
    setExpenses((e) => e.filter((exp) => exp._id !== id));
    const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setExpenses(prev);
      setError("Could not delete that expense.");
    } else {
      loadExpenses();
    }
  }

  function handleExport() {
    const params = new URLSearchParams();
    ["category", "startDate", "endDate", "minAmount", "maxAmount"].forEach((key) => {
      if (filters[key]) params.set(key, filters[key]);
    });
    window.location.href = `/api/expenses/export?${params.toString()}`;
  }

  return (
    <main className="min-h-screen px-4 py-8 md:py-12">
      <div className="max-w-5xl mx-auto">
        <NavBar userName={userName.split(" ")[0]} />

        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h1 className="font-display text-2xl font-bold">Expenses</h1>
          <div className="flex gap-2">
            <button
              onClick={handleExport}
              className="px-4 py-2 rounded-full text-sm font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              ⬇ Export CSV
            </button>
            <button
              onClick={openAddForm}
              className="px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-brand-500 to-pink-500 text-white hover:opacity-90 transition-opacity"
            >
              + Add expense
            </button>
          </div>
        </div>

        {error && (
          <p className="text-rose-600 text-sm bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 rounded-lg px-3 py-2 mb-4">
            {error}
          </p>
        )}

        {/* Filters */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow border border-slate-200 dark:border-slate-800 mb-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">
                Category
              </label>
              <select
                value={filters.category}
                onChange={(e) => updateFilter("category", e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-2 py-1.5 text-sm outline-none focus:border-brand-500"
              >
                <option value="">All</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">From</label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => updateFilter("startDate", e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-2 py-1.5 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">To</label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => updateFilter("endDate", e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-2 py-1.5 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">
                Min ₦
              </label>
              <input
                type="number"
                value={filters.minAmount}
                onChange={(e) => updateFilter("minAmount", e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-2 py-1.5 text-sm outline-none focus:border-brand-500"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">
                Max ₦
              </label>
              <input
                type="number"
                value={filters.maxAmount}
                onChange={(e) => updateFilter("maxAmount", e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-2 py-1.5 text-sm outline-none focus:border-brand-500"
                placeholder="Any"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">Sort</label>
              <select
                value={`${filters.sortBy}-${filters.sortDir}`}
                onChange={(e) => {
                  const [sortBy, sortDir] = e.target.value.split("-");
                  setFilters((f) => ({ ...f, sortBy, sortDir, page: 1 }));
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-2 py-1.5 text-sm outline-none focus:border-brand-500"
              >
                <option value="date-desc">Date (newest)</option>
                <option value="date-asc">Date (oldest)</option>
                <option value="amount-desc">Amount (highest)</option>
                <option value="amount-asc">Amount (lowest)</option>
              </select>
            </div>
          </div>
          <button onClick={resetFilters} className="text-xs text-brand-500 hover:underline mt-3">
            Clear filters
          </button>
        </section>

        {/* Add/Edit form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow border border-slate-200 dark:border-slate-800 mb-6"
          >
            <h2 className="font-display font-bold mb-3">{editingId ? "Edit expense" : "Add expense"}</h2>
            {formError && (
              <p className="text-rose-600 text-sm bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 rounded-lg px-3 py-2 mb-3">
                {formError}
              </p>
            )}
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">
                  Amount (₦)
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={form.amount}
                  onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2 font-mono outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2 outline-none focus:border-brand-500"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2 outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">
                  Description (optional)
                </label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 dark:bg-slate-800 px-3 py-2 outline-none focus:border-brand-500"
                  placeholder="e.g. Jollof at the buka"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-gradient-to-r from-brand-500 to-pink-500 text-white rounded-lg py-2.5 font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                {submitting ? "Saving…" : editingId ? "Save changes" : "Add expense"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Expense list */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl shadow border border-slate-200 dark:border-slate-800 overflow-hidden">
          {loading ? (
            <p className="text-slate-500 p-6">Loading…</p>
          ) : expenses.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-slate-400">No expenses match these filters.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {expenses.map((exp) => (
                <li key={exp._id} className="flex items-center justify-between px-5 py-3.5 group">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: CATEGORY_COLORS[exp.category] || "#64748b" }}
                    />
                    <div className="min-w-0">
                      <p className="font-medium truncate">
                        {exp.category}
                        {exp.description && (
                          <span className="text-slate-400 font-normal"> — {exp.description}</span>
                        )}
                      </p>
                      <p className="text-xs text-slate-400 font-mono">
                        {new Date(exp.date).toLocaleDateString("en-NG", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="font-mono font-semibold">{formatNaira(exp.amount)}</span>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEditForm(exp)}
                        className="text-xs text-slate-500 hover:text-brand-500"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(exp._id)}
                        className="text-xs text-slate-500 hover:text-rose-500"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-5">
            <button
              disabled={filters.page <= 1}
              onClick={() => updateFilter("page", filters.page - 1)}
              className="px-3 py-1.5 rounded-full text-sm border border-slate-300 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              ← Prev
            </button>
            <span className="text-sm text-slate-500">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              disabled={filters.page >= pagination.totalPages}
              onClick={() => updateFilter("page", filters.page + 1)}
              className="px-3 py-1.5 rounded-full text-sm border border-slate-300 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
