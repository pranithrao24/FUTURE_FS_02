"use client";

import { useState } from "react";

export type LeadInput = {
  name: string;
  email: string;
  phone: string;
  source: string;
  status: "New" | "Contacted" | "Converted";
  notes: string;
};

export default function LeadForm({
  onAddLead,
}: {
  onAddLead: (lead: LeadInput) => Promise<void>;
}) {
  const [form, setForm] = useState<LeadInput>({
    name: "",
    email: "",
    phone: "",
    source: "Website",
    status: "New",
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAddLead(form);
    setForm({
      name: "",
      email: "",
      phone: "",
      source: "Website",
      status: "New",
      notes: "",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
      <input
        required
        placeholder="Client Name"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        className="rounded-2xl border border-orange-100 bg-white px-5 py-4 outline-none focus:border-orange-400"
      />

      <input
        type="email"
        required
        placeholder="Email Address"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        className="rounded-2xl border border-orange-100 bg-white px-5 py-4 outline-none focus:border-orange-400"
      />

      <input
        required
        placeholder="Phone Number"
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
        className="rounded-2xl border border-orange-100 bg-white px-5 py-4 outline-none focus:border-orange-400"
      />

      <select
        value={form.source}
        onChange={(e) => setForm({ ...form, source: e.target.value })}
        className="rounded-2xl border border-orange-100 bg-white px-5 py-4 outline-none focus:border-orange-400"
      >
        <option>Website</option>
        <option>LinkedIn</option>
        <option>Instagram</option>
        <option>Referral</option>
        <option>Direct Call</option>
        <option>Other</option>
      </select>

      <textarea
        placeholder="Follow-up notes"
        value={form.notes}
        onChange={(e) => setForm({ ...form, notes: e.target.value })}
        className="rounded-2xl border border-orange-100 bg-white px-5 py-4 outline-none focus:border-orange-400 md:col-span-2"
      />

      <button className="rounded-2xl bg-[#7c3aed] px-6 py-4 font-black text-white hover:bg-[#6d28d9] md:col-span-2">
        Save Lead
      </button>
    </form>
  );
}