"use client";

import { auth } from "@/lib/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.push("/dashboard");
    } catch {
      setError("Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-[#fff7ed] lg:grid-cols-2">
      <section className="hidden bg-[#2e1065] px-12 py-16 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-orange-500 text-2xl font-black">
            LF
          </div>

          <h1 className="mt-8 text-5xl font-black">Welcome back</h1>

          <p className="mt-5 max-w-md text-lg leading-8 text-purple-100">
            Sign in to manage your business leads, follow-ups, analytics, and
            customer conversions.
          </p>
        </div>

        <Link
          href="/"
          className="w-fit rounded-xl border border-white/20 px-5 py-3 font-bold text-white hover:bg-white/10"
        >
          Back to Home
        </Link>
      </section>

      <section className="flex items-center justify-center px-6">
        <div className="w-full max-w-md rounded-[2rem] border border-orange-100 bg-white p-8 shadow-2xl shadow-orange-100">
          <p className="text-sm font-black uppercase tracking-widest text-orange-500">
            Business Login
          </p>

          <h2 className="mt-3 text-4xl font-black text-[#3b0764]">
            Sign in to LeadFlow
          </h2>

          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <input
              required
              type="email"
              placeholder="Business Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-2xl border border-orange-100 bg-[#fff7ed] px-5 py-4 text-slate-900 outline-none focus:border-orange-400"
            />

            <input
              required
              type="password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-2xl border border-orange-100 bg-[#fff7ed] px-5 py-4 text-slate-900 outline-none focus:border-orange-400"
            />

            <div className="text-right">
              <Link
                href="/forgot-password"
                className="text-sm font-bold text-[#7c3aed]"
              >
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-[#7c3aed] px-6 py-4 font-black text-white shadow-lg shadow-purple-200 hover:bg-[#6d28d9] disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600">
              {error}
            </p>
          )}

          <p className="mt-6 text-center text-slate-500">
            New business?{" "}
            <Link href="/register" className="font-black text-[#7c3aed]">
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}