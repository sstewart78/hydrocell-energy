import { Suspense } from "react";
import { loginAction } from "@/app/lib/auth/actions";

type Props = {
  searchParams: Promise<{ error?: string }>;
};

async function LoginForm({ searchParams }: Props) {
  const { error } = await searchParams;

  return (
    <div className="mx-auto mt-16 max-w-md rounded-xl border border-slate-800 bg-slate-900 p-8">
      <h1 className="text-2xl font-semibold">
        Administrator Login
      </h1>

      <p className="mt-2 text-sm text-slate-400">
        Hydrocell Operations
      </p>

      {error === "1" && (
        <p
          role="alert"
          className="mt-5 rounded-lg border border-red-800 bg-red-950/40 p-3 text-sm text-red-300"
        >
          Invalid email or password.
        </p>
      )}
      
      <form action={loginAction} className="mt-8 space-y-5">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            required
            autoComplete="username"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white"
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-2 block text-sm">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            required
            autoComplete="current-password"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white"
          />
        </div>
        {error && (
          <p style={{ color: "red" }}>
            Invalid email or password.
          </p>
        )}
        <button type="submit" className="w-full rounded-lg bg-cyan-500 px-4 py-3 font-semibold text-slate-950 hover:bg-cyan-400">
          Sign In
        </button>
      </form>
    </div>
  );
}

export default function loginPage(props: Props) {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <LoginForm {...props} />
    </Suspense>
  );
}