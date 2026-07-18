import { redirect } from "next/navigation";
import { getUserFromCookies } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
  const payload = getUserFromCookies();
  if (!payload) {
    redirect("/login");
  }

  await connectDB();
  const user = await User.findById(payload.userId).select("name email");
  if (!user) {
    redirect("/login");
  }

  return <DashboardClient userName={user.name} />;
}
