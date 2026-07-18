"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import DarkModeToggle from "./DarkModeToggle";

export default function NavBar({ userName }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const linkClass = (href) =>
    `px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
      pathname === href
        ? "bg-brand-600 text-white"
        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
    }`;

  return (
    <nav className="flex items-center justify-between mb-8 flex-wrap gap-3">
      <div className="flex items-center gap-4">
        <span className="font-display font-bold text-lg bg-gradient-to-r from-brand-500 to-pink-500 bg-clip-text text-transparent">
          💸 ExpenseTracker
        </span>
        <div className="flex gap-1">
          <Link href="/dashboard" className={linkClass("/dashboard")}>
            Dashboard
          </Link>
          <Link href="/expenses" className={linkClass("/expenses")}>
            Expenses
          </Link>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm text-slate-500 dark:text-slate-400 hidden sm:inline">Hi, {userName}</span>
        <DarkModeToggle />
        <button
          onClick={handleLogout}
          className="text-sm text-slate-500 dark:text-slate-400 hover:text-rose-500 underline underline-offset-2"
        >
          Sign out
        </button>
      </div>
    </nav>
  );
}
