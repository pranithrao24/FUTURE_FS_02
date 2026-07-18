"use client";

import { auth } from "@/lib/firebase";
import { sendPasswordResetEmail } from "firebase/auth";
import Link from "next/link";
import { FormEvent, useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email.trim());

      setMessage(
        "Password reset email sent. Check your inbox and follow the instructions."
      );
    } catch {
      setError("Unable to send the reset email. Check the email address.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fff7ed] px-6">
      <div className="w-full max-w-md rounded-[2rem] border border-orange-100 bg-white p-8 shadow-2xl shadow-orange-100">
        <p className="text-sm font-black uppercase tracking-widest text-orange-500">
          Account Recovery
        </p>

        <h1 className="mt-3 text-4xl font-black text-[#3b0764]">
          Reset Password
        </h1>

        <p className="mt-3 text-slate-500">
          Enter the email used while creating your business account.
        </p>

        <form onSubmit={handleReset} className="mt-8 space-y-4">
          <input
            required
            type="email"
            placeholder="Business Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-2xl border border-orange-100 bg-[#fff7ed] px-5 py-4 outline-none focus:border-orange-400"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-[#7c3aed] px-6 py-4 font-black text-white hover:bg-[#6d28d9] disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send Reset Email"}
          </button>
        </form>

        {message && (
          <p className="mt-5 rounded-xl bg-green-50 px-4 py-3 text-sm font-bold text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600">
            {error}
          </p>
        )}

        <Link
          href="/login"
          className="mt-6 block text-center font-bold text-[#7c3aed]"
        >
          Back to Login
        </Link>
      </div>
    </main>
  );
}