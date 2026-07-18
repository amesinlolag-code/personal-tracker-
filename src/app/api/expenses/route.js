import { NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Expense from "@/models/Expense";
import { CATEGORIES } from "@/lib/expenseUtils";
import { logger } from "@/lib/logger";

export async function GET(req) {
  const payload = getUserFromRequest(req);
  if (!payload) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const minAmount = searchParams.get("minAmount");
    const maxAmount = searchParams.get("maxAmount");
    const sortBy = searchParams.get("sortBy") === "amount" ? "amount" : "date";
    const sortDir = searchParams.get("sortDir") === "asc" ? 1 : -1;
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 10));

    const query = { user_id: payload.userId };
    if (category) query.category = category;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    if (minAmount || maxAmount) {
      query.amount = {};
      if (minAmount) query.amount.$gte = Number(minAmount);
      if (maxAmount) query.amount.$lte = Number(maxAmount);
    }

    const [expenses, total] = await Promise.all([
      Expense.find(query)
        .sort({ [sortBy]: sortDir })
        .skip((page - 1) * limit)
        .limit(limit),
      Expense.countDocuments(query),
    ]);

    return NextResponse.json({
      expenses,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (err) {
    logger.error("List expenses failed", { error: err.message });
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

export async function POST(req) {
  const payload = getUserFromRequest(req);
  if (!payload) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  try {
    const { amount, category, description, date } = await req.json();

    if (!amount || Number(amount) <= 0) {
      return NextResponse.json({ error: "Amount must be a positive number." }, { status: 400 });
    }
    if (!category || !CATEGORIES.includes(category)) {
      return NextResponse.json({ error: `Category must be one of: ${CATEGORIES.join(", ")}.` }, { status: 400 });
    }
    if (!date || isNaN(new Date(date).getTime())) {
      return NextResponse.json({ error: "A valid date is required." }, { status: 400 });
    }

    await connectDB();
    const expense = await Expense.create({
      user_id: payload.userId,
      amount: Number(amount),
      category,
      description: description || "",
      date: new Date(date),
    });

    logger.info("Expense created", { userId: payload.userId, expenseId: expense._id.toString() });

    return NextResponse.json({ expense }, { status: 201 });
  } catch (err) {
    logger.error("Create expense failed", { error: err.message });
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
