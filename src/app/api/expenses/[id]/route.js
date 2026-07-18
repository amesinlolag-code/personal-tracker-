import { NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Expense from "@/models/Expense";
import { CATEGORIES } from "@/lib/expenseUtils";
import { logger } from "@/lib/logger";

export async function GET(req, { params }) {
  const payload = getUserFromRequest(req);
  if (!payload) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  await connectDB();
  const expense = await Expense.findOne({ _id: params.id, user_id: payload.userId });
  if (!expense) {
    return NextResponse.json({ error: "Expense not found." }, { status: 404 });
  }
  return NextResponse.json({ expense });
}

export async function PUT(req, { params }) {
  const payload = getUserFromRequest(req);
  if (!payload) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  try {
    const { amount, category, description, date } = await req.json();

    if (amount !== undefined && Number(amount) <= 0) {
      return NextResponse.json({ error: "Amount must be a positive number." }, { status: 400 });
    }
    if (category !== undefined && !CATEGORIES.includes(category)) {
      return NextResponse.json({ error: `Category must be one of: ${CATEGORIES.join(", ")}.` }, { status: 400 });
    }
    if (date !== undefined && isNaN(new Date(date).getTime())) {
      return NextResponse.json({ error: "A valid date is required." }, { status: 400 });
    }

    await connectDB();
    const expense = await Expense.findOneAndUpdate(
      { _id: params.id, user_id: payload.userId },
      {
        ...(amount !== undefined && { amount: Number(amount) }),
        ...(category !== undefined && { category }),
        ...(description !== undefined && { description }),
        ...(date !== undefined && { date: new Date(date) }),
      },
      { new: true, runValidators: true }
    );

    if (!expense) {
      return NextResponse.json({ error: "Expense not found." }, { status: 404 });
    }

    logger.info("Expense updated", { userId: payload.userId, expenseId: params.id });
    return NextResponse.json({ expense });
  } catch (err) {
    logger.error("Update expense failed", { error: err.message });
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const payload = getUserFromRequest(req);
  if (!payload) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  await connectDB();
  const result = await Expense.findOneAndDelete({ _id: params.id, user_id: payload.userId });
  if (!result) {
    return NextResponse.json({ error: "Expense not found." }, { status: 404 });
  }

  logger.info("Expense deleted", { userId: payload.userId, expenseId: params.id });
  return NextResponse.json({ ok: true });
}
