"use client";

import { auth, db } from "@/lib/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type RegistrationForm = {
  businessName: string;
  ownerName: string;
  businessType: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const initialForm: RegistrationForm = {
  businessName: "",
  ownerName: "",
  businessType: "Freelancer",
  phone: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState<RegistrationForm>(initialForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (form.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const cleanedPhone = form.phone.replace(/\D/g, "");

    if (cleanedPhone.length < 10) {
      setError("Please enter a valid phone number.");
      return;
    }

    setLoading(true);

    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        form.email.trim(),
        form.password
      );

      await setDoc(doc(db, "businesses", credential.user.uid), {
        businessId: credential.user.uid,
        businessName: form.businessName.trim(),
        ownerName: form.ownerName.trim(),
        businessType: form.businessType,
        phone: cleanedPhone,
        email: form.email.trim(),
        plan: "Free",
        createdAt: serverTimestamp(),
      });

      router.push("/dashboard");
    } catch (registrationError) {
      console.error(registrationError);

      setError(
        registrationError instanceof Error
          ? registrationError.message
          : "Unable to create the business account."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-2xl border border-orange-100 bg-[#fff7ed] px-5 py-4 text-slate-900 outline-none transition focus:border-orange-400 focus:bg-white";

  return (
    <main className="grid min-h-screen bg-[#fff7ed] lg:grid-cols-2">
      <section className="hidden bg-[#2e1065] px-12 py-16 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-orange-500 text-2xl font-black">
            LF
          </div>

          <h1 className="mt-8 text-5xl font-black">
            Create your business workspace
          </h1>

          <p className="mt-5 max-w-lg text-lg leading-8 text-purple-100">
            Register your business, create a secure account, and start managing
            client enquiries from one professional dashboard.
          </p>
        </div>

        <div className="rounded-3xl bg-white/10 p-7">
          <p className="text-xl font-black text-orange-300">
            Separate and secure data
          </p>

          <p className="mt-3 leading-7 text-purple-100">
            Every registered business receives its own private leads,
            analytics, settings, and dashboard.
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl rounded-[2rem] border border-orange-100 bg-white p-8 shadow-2xl shadow-orange-100">
          <p className="text-sm font-black uppercase tracking-widest text-orange-500">
            Business Registration
          </p>

          <h2 className="mt-3 text-4xl font-black text-[#3b0764]">
            Start using LeadFlow
          </h2>

          <form
            onSubmit={handleRegister}
            className="mt-8 grid gap-5 md:grid-cols-2"
          >
            <input
              required
              name="businessName"
              placeholder="Business Name"
              value={form.businessName}
              onChange={handleChange}
              className={inputClass}
            />

            <input
              required
              name="ownerName"
              placeholder="Owner Name"
              value={form.ownerName}
              onChange={handleChange}
              className={inputClass}
            />

            <select
              name="businessType"
              value={form.businessType}
              onChange={handleChange}
              className={inputClass}
            >
              <option>Freelancer</option>
              <option>Agency</option>
              <option>Restaurant</option>
              <option>Gym</option>
              <option>Salon</option>
              <option>Clinic</option>
              <option>Startup</option>
              <option>Retail Business</option>
              <option>Other</option>
            </select>

            <input
              required
              type="tel"
              name="phone"
              placeholder="Business Phone"
              value={form.phone}
              onChange={handleChange}
              className={inputClass}
            />

            <input
              required
              type="email"
              name="email"
              placeholder="Business Email"
              value={form.email}
              onChange={handleChange}
              className={`${inputClass} md:col-span-2`}
            />

            <input
              required
              type="password"
              name="password"
              placeholder="Create Password"
              value={form.password}
              onChange={handleChange}
              className={inputClass}
            />

            <input
              required
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={handleChange}
              className={inputClass}
            />

            {error && (
              <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600 md:col-span-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="rounded-2xl bg-[#7c3aed] px-6 py-4 font-black text-white shadow-lg shadow-purple-200 hover:bg-[#6d28d9] disabled:opacity-60 md:col-span-2"
            >
              {loading ? "Creating Business Account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-slate-500">
            Already registered?{" "}
            <Link href="/login" className="font-black text-[#7c3aed]">
              Login here
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}