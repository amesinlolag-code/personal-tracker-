import { redirect } from "next/navigation";
import { getUserFromCookies } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import ExpensesClient from "./ExpensesClient";

export default async function ExpensesPage() {
  const payload = getUserFromCookies();
  if (!payload) {
    redirect("/login");
  }

  await connectDB();
  const user = await User.findById(payload.userId).select("name email");
  if (!user) {
    redirect("/login");
  }

  return <ExpensesClient userName={user.name} />;
}
