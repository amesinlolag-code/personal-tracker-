import { redirect } from "next/navigation";
import { getUserFromCookies } from "@/lib/auth";

export default function Home() {
  const user = getUserFromCookies();
  redirect(user ? "/dashboard" : "/login");
}
