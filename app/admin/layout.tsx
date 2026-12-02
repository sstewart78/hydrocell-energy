
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Temporary development-only protection.
  // Replace with authentication before deployment.
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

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

          <span className="rounded bg-amber-500/10 px-3 py-1 text-xs text-amber-300">
            Development Only
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-6">
        {children}
      </main>
    </div>
  );
}