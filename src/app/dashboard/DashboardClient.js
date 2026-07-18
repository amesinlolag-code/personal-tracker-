"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import NavBar from "@/components/NavBar";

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

export default function DashboardClient({ userName }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/expenses/summary")
      .then((res) => res.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else setSummary(data.summary);
        setLoading(false);
      })
      .catch(() => {
        setError("Could not reach the server.");
        setLoading(false);
      });
  }, []);

  return (
    <main className="min-h-screen px-4 py-8 md:py-12">
      <div className="max-w-5xl mx-auto">
        <NavBar userName={userName.split(" ")[0]} />

        {error && (
          <p className="text-rose-600 text-sm bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 rounded-lg px-3 py-2 mb-4">
            {error}
          </p>
        )}

        {loading ? (
          <p className="text-slate-500">Loading your dashboard…</p>
        ) : !summary ? null : (
          <>
            {/* Stat cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <div className="bg-gradient-to-br from-brand-500 to-purple-600 text-white rounded-2xl p-5 shadow-lg">
                <p className="text-xs uppercase tracking-wide opacity-80 mb-1">This month</p>
                <p className="text-3xl font-bold font-mono">{formatNaira(summary.monthTotal)}</p>
              </div>
              <div className="bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-2xl p-5 shadow-lg">
                <p className="text-xs uppercase tracking-wide opacity-80 mb-1">This year</p>
                <p className="text-3xl font-bold font-mono">{formatNaira(summary.yearTotal)}</p>
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Category chart */}
              <section className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow border border-slate-200 dark:border-slate-800">
                <h2 className="font-display font-bold mb-3">Spending by category</h2>
                {summary.categoryBreakdown.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-slate-400">Nothing to show yet — add an expense to see your breakdown.</p>
                  </div>
                ) : (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={summary.categoryBreakdown}
                          dataKey="total"
                          nameKey="category"
                          innerRadius={50}
                          outerRadius={85}
                          paddingAngle={2}
                        >
                          {summary.categoryBreakdown.map((entry) => (
                            <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] || "#64748b"} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => formatNaira(value)} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </section>

              {/* Recent expenses */}
              <section className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-display font-bold">Recent expenses</h2>
                  <Link href="/expenses" className="text-sm text-brand-500 hover:underline">
                    View all →
                  </Link>
                </div>
                {summary.recent.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-slate-400">No expenses yet.</p>
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {summary.recent.map((exp) => (
                      <li key={exp._id} className="flex items-center justify-between py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: CATEGORY_COLORS[exp.category] || "#64748b" }}
                          />
                          <div className="min-w-0">
                            <p className="font-medium truncate">{exp.category}</p>
                            <p className="text-xs text-slate-400">
                              {new Date(exp.date).toLocaleDateString("en-NG", {
                                day: "numeric",
                                month: "short",
                              })}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono font-semibold shrink-0">{formatNaira(exp.amount)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
