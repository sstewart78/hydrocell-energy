
import Link from "next/link";
import type { ReactNode } from "react";
import { logoutAction } from "@/app/lib/auth/actions";

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 px-6 py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/admin/orders" className="font-bold tracking-wider">
            HYDROCELL
            <span className="ml-3 text-sm font-normal text-cyan-400">
              / Operations
            </span>
          </Link>

          <form action={logoutAction}>
            <button type="submit" className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800">
              Sign Out
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-6">
        {children}
      </main>
    </div>
  );
}