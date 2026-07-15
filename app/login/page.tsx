"use client";

import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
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

          <h1 className="mt-8 text-5xl font-black">LeadFlow CRM</h1>

          <p className="mt-5 max-w-md text-lg leading-8 text-purple-100">
            A modern mini CRM for managing client leads, follow-ups, and
            conversions from a secure admin dashboard.
          </p>
        </div>

        <div className="grid gap-5">
          <div className="rounded-3xl bg-white/10 p-6 backdrop-blur">
            <h3 className="text-xl font-black text-orange-300">
              Manage Leads
            </h3>
            <p className="mt-2 text-sm leading-6 text-purple-100">
              Store and organize incoming client enquiries in one dashboard.
            </p>
          </div>

          <div className="rounded-3xl bg-white/10 p-6 backdrop-blur">
            <h3 className="text-xl font-black text-orange-300">
              Track Status
            </h3>
            <p className="mt-2 text-sm leading-6 text-purple-100">
              Move leads from New to Contacted and Converted.
            </p>
          </div>

          <div className="rounded-3xl bg-white/10 p-6 backdrop-blur">
            <h3 className="text-xl font-black text-orange-300">
              Follow Up
            </h3>
            <p className="mt-2 text-sm leading-6 text-purple-100">
              Add follow-up notes and manage client conversations.
            </p>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center px-6">
        <div className="w-full max-w-md rounded-[2rem] border border-orange-100 bg-white p-8 shadow-2xl shadow-orange-100">
          <p className="text-sm font-black uppercase tracking-widest text-orange-500">
            Admin Access
          </p>

          <h2 className="mt-3 text-4xl font-black text-[#3b0764]">
            Sign in to CRM
          </h2>

          <p className="mt-3 text-slate-500">
            Use your admin credentials to manage business leads.
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <input
              type="email"
              required
              placeholder="Admin Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-2xl border border-orange-100 bg-[#fff7ed] px-5 py-4 text-slate-900 outline-none transition focus:border-orange-400 focus:bg-white"
            />

            <input
              type="password"
              required
              placeholder="Admin Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-2xl border border-orange-100 bg-[#fff7ed] px-5 py-4 text-slate-900 outline-none transition focus:border-orange-400 focus:bg-white"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-[#7c3aed] px-6 py-4 font-black text-white shadow-lg shadow-purple-200 transition hover:-translate-y-0.5 hover:bg-[#6d28d9] disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600">
              {error}
            </p>
          )}
        </div>
      </section>
    </main>
  );
}