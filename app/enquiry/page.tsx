"use client";

import { db } from "@/lib/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import {
  Building2,
  CheckCircle2,
  Mail,
  MessageSquare,
  Phone,
  User,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";

type EnquiryForm = {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
};

const initialForm: EnquiryForm = {
  name: "",
  email: "",
  phone: "",
  service: "Website Development",
  message: "",
};

function EnquiryFormContent() {
  const searchParams = useSearchParams();
  const businessId = searchParams.get("businessId") || "";

  const [form, setForm] = useState<EnquiryForm>(initialForm);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!businessId) {
      setError("This enquiry link is incomplete. Please contact the business.");
      return;
    }

    const cleanedPhone = form.phone.replace(/\D/g, "");

    if (cleanedPhone.length < 10) {
      setError("Please enter a valid phone number.");
      return;
    }

    setLoading(true);

    try {
      await addDoc(collection(db, "leads"), {
        businessId,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: cleanedPhone,
        source: "Public Enquiry Form",
        service: form.service,
        status: "New",
        notes: form.message.trim(),
        followUpDate: "",
        createdBy: "Customer",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setForm(initialForm);
      setSubmitted(true);
    } catch (submissionError) {
      console.error("Unable to submit enquiry:", submissionError);
      setError("Unable to submit your enquiry. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-2xl border border-orange-100 bg-[#fff7ed] px-5 py-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100";

  if (!businessId) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fff7ed] px-6">
        <div className="w-full max-w-lg rounded-[2rem] bg-white p-8 text-center shadow-xl">
          <Building2 className="mx-auto text-orange-500" size={48} />

          <h1 className="mt-5 text-3xl font-black text-[#3b0764]">
            Invalid Enquiry Link
          </h1>

          <p className="mt-3 text-slate-500">
            The business ID is missing. Ask the business owner to share their
            complete enquiry link.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="grid min-h-screen bg-[#fff7ed] lg:grid-cols-2">
      <section className="hidden bg-[#2e1065] px-12 py-16 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-orange-500 text-2xl font-black">
            LF
          </div>

          <h1 className="mt-8 text-5xl font-black">
            Tell us what you need
          </h1>

          <p className="mt-5 max-w-lg text-lg leading-8 text-purple-100">
            Submit your enquiry and the business team will contact you with the
            right solution.
          </p>
        </div>

        <div className="space-y-4">
          {[
            "Quick enquiry submission",
            "Directly reaches the business",
            "Easy follow-up communication",
          ].map((item) => (
            <div
              key={item}
              className="flex items-center gap-3 rounded-2xl bg-white/10 p-4"
            >
              <CheckCircle2 className="text-orange-300" size={21} />
              <span className="font-semibold text-purple-100">{item}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl rounded-[2rem] border border-orange-100 bg-white p-7 shadow-2xl shadow-orange-100 sm:p-9">
          {submitted ? (
            <div className="py-12 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 size={42} />
              </div>

              <h2 className="mt-6 text-4xl font-black text-[#3b0764]">
                Enquiry Submitted
              </h2>

              <p className="mx-auto mt-4 max-w-md leading-7 text-slate-500">
                Your details have been sent successfully. The business team
                will contact you shortly.
              </p>

              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-8 rounded-2xl bg-[#7c3aed] px-7 py-4 font-black text-white hover:bg-[#6d28d9]"
              >
                Submit Another Enquiry
              </button>
            </div>
          ) : (
            <>
              <p className="text-sm font-black uppercase tracking-widest text-orange-500">
                Customer Enquiry
              </p>

              <h2 className="mt-3 text-4xl font-black text-[#3b0764]">
                How can we help?
              </h2>

              <p className="mt-3 text-slate-500">
                Fill in your details and the business will contact you.
              </p>

              <form
                onSubmit={handleSubmit}
                className="mt-8 grid gap-5 md:grid-cols-2"
              >
                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-500"
                  />

                  <input
                    required
                    name="name"
                    placeholder="Full Name"
                    value={form.name}
                    onChange={handleChange}
                    className={`${inputClass} pl-12`}
                  />
                </div>

                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-500"
                  />

                  <input
                    required
                    type="tel"
                    name="phone"
                    placeholder="Phone Number"
                    value={form.phone}
                    onChange={handleChange}
                    className={`${inputClass} pl-12`}
                  />
                </div>

                <div className="relative md:col-span-2">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-500"
                  />

                  <input
                    required
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={handleChange}
                    className={`${inputClass} pl-12`}
                  />
                </div>

                <select
                  name="service"
                  value={form.service}
                  onChange={handleChange}
                  className={`${inputClass} md:col-span-2`}
                >
                  <option>Website Development</option>
                  <option>Mobile Application</option>
                  <option>Digital Marketing</option>
                  <option>Design Services</option>
                  <option>Consultation</option>
                  <option>Product Enquiry</option>
                  <option>Other</option>
                </select>

                <div className="relative md:col-span-2">
                  <MessageSquare
                    size={18}
                    className="absolute left-4 top-5 text-orange-500"
                  />

                  <textarea
                    required
                    rows={5}
                    name="message"
                    placeholder="Describe your requirement"
                    value={form.message}
                    onChange={handleChange}
                    className={`${inputClass} pl-12`}
                  />
                </div>

                {error && (
                  <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600 md:col-span-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-2xl bg-[#7c3aed] px-6 py-4 font-black text-white shadow-lg shadow-purple-200 transition hover:bg-[#6d28d9] disabled:opacity-60 md:col-span-2"
                >
                  {loading ? "Submitting Enquiry..." : "Submit Enquiry"}
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default function EnquiryPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#fff7ed]">
          <p className="font-bold text-[#3b0764]">Loading enquiry form...</p>
        </main>
      }
    >
      <EnquiryFormContent />
    </Suspense>
  );
}