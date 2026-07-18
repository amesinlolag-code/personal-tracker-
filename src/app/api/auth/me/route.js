import { NextResponse } from "next/server";
import { getUserFromCookies } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export async function GET() {
  const payload = getUserFromCookies();
  if (!payload) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  await connectDB();
  const user = await User.findById(payload.userId).select("name email");
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  return NextResponse.json({ user: { id: user._id, name: user.name, email: user.email } });
}
