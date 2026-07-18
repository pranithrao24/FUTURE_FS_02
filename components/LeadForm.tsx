"use client";

import { useState } from "react";

export type LeadInput = {
  name: string;
  email: string;
  phone: string;
  source: string;
  status: "New" | "Contacted" | "Converted";
  notes: string;
  followUpDate: string;
  priority: "Low" | "Medium" | "High";
};

type LeadFormProps = {
  onAddLead: (lead: LeadInput) => Promise<void>;
};

const initialForm: LeadInput = {
  name: "",
  email: "",
  phone: "",
  source: "Website",
  status: "New",
  notes: "",
  followUpDate: "",
  priority: "Medium",
};

export default function LeadForm({ onAddLead }: LeadFormProps) {
  const [form, setForm] = useState<LeadInput>(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const cleanedPhone = form.phone.replace(/\D/g, "");

    if (cleanedPhone.length < 10) {
      setError("Please enter a valid phone number.");
      return;
    }

    setLoading(true);

    try {
      await onAddLead({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: cleanedPhone,
        notes: form.notes.trim(),
      });

      setForm(initialForm);
    } catch (submitError) {
      console.error("Unable to add lead:", submitError);
      setError("Unable to save the lead. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-2xl border border-orange-100 bg-white px-5 py-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100";

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-5 rounded-[2rem] bg-orange-50 p-1 md:grid-cols-2"
    >
      <div>
        <label className="mb-2 block text-sm font-bold text-[#3b0764]">
          Client Name
        </label>

        <input
          required
          type="text"
          name="name"
          placeholder="Enter client name"
          value={form.name}
          onChange={handleChange}
          className={inputClass}
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-bold text-[#3b0764]">
          Email Address
        </label>

        <input
          required
          type="email"
          name="email"
          placeholder="Enter email address"
          value={form.email}
          onChange={handleChange}
          className={inputClass}
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-bold text-[#3b0764]">
          Phone Number
        </label>

        <input
          required
          type="tel"
          name="phone"
          placeholder="Enter phone number"
          value={form.phone}
          onChange={handleChange}
          className={inputClass}
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-bold text-[#3b0764]">
          Lead Source
        </label>

        <select
          name="source"
          value={form.source}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="Website">Website</option>
          <option value="LinkedIn">LinkedIn</option>
          <option value="Instagram">Instagram</option>
          <option value="Referral">Referral</option>
          <option value="Direct Call">Direct Call</option>
          <option value="Walk-in">Walk-in</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm font-bold text-[#3b0764]">
          Lead Status
        </label>

        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Converted">Converted</option>
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm font-bold text-[#3b0764]">
          Priority
        </label>

        <select
          name="priority"
          value={form.priority}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm font-bold text-[#3b0764]">
          Follow-up Date
        </label>

        <input
          type="date"
          name="followUpDate"
          value={form.followUpDate}
          onChange={handleChange}
          className={inputClass}
        />
      </div>

      <div className="md:col-span-2">
        <label className="mb-2 block text-sm font-bold text-[#3b0764]">
          Follow-up Notes
        </label>

        <textarea
          rows={4}
          name="notes"
          placeholder="Add discussion notes, requirements, or next steps"
          value={form.notes}
          onChange={handleChange}
          className={inputClass}
        />
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-600 md:col-span-2">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="rounded-2xl bg-[#7c3aed] px-6 py-4 font-black text-white shadow-lg shadow-purple-200 transition hover:-translate-y-0.5 hover:bg-[#6d28d9] disabled:cursor-not-allowed disabled:opacity-60 md:col-span-2"
      >
        {loading ? "Saving Lead..." : "Save Lead"}
      </button>
    </form>
  );
}