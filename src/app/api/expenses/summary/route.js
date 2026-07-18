import { NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Expense from "@/models/Expense";
import { summarizeExpenses } from "@/lib/expenseUtils";

export async function GET(req) {
  const payload = getUserFromRequest(req);
  if (!payload) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  await connectDB();
  const startOfYear = new Date(new Date().getFullYear(), 0, 1);

  // Year-to-date expenses cover the month/year totals and category breakdown.
  // The "5 most recent" is fetched separately since it should reflect the
  // whole history, not just the current year.
  const [yearToDate, recentRaw] = await Promise.all([
    Expense.find({ user_id: payload.userId, date: { $gte: startOfYear } }),
    Expense.find({ user_id: payload.userId }).sort({ date: -1 }).limit(5),
  ]);

  const { monthTotal, yearTotal, categoryBreakdown } = summarizeExpenses(yearToDate);

  return NextResponse.json({ summary: { monthTotal, yearTotal, categoryBreakdown, recent: recentRaw } });
}
