"use client";

import { CalendarDays, Edit3, Save, Trash2, X } from "lucide-react";
import { useState } from "react";
import { LeadInput } from "./LeadForm";

export type Lead = LeadInput & {
  id: string;
  createdAt?: {
    seconds: number;
  };
};

type LeadTableProps = {
  leads: Lead[];
  onStatusChange: (
    id: string,
    status: Lead["status"]
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onNotesUpdate: (id: string, notes: string) => Promise<void>;
};

export default function LeadTable({
  leads,
  onStatusChange,
  onDelete,
  onNotesUpdate,
}: LeadTableProps) {
  const [editingId, setEditingId] = useState("");
  const [noteText, setNoteText] = useState("");
  const [savingId, setSavingId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const statusStyles: Record<Lead["status"], string> = {
    New: "border-purple-200 bg-purple-100 text-purple-700",
    Contacted: "border-orange-200 bg-orange-100 text-orange-700",
    Converted: "border-emerald-200 bg-emerald-100 text-emerald-700",
  };

  const formatCreatedDate = (lead: Lead) => {
    if (!lead.createdAt?.seconds) {
      return "Recently added";
    }

    return new Date(lead.createdAt.seconds * 1000).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const formatFollowUpDate = (date: string) => {
    if (!date) {
      return "Not scheduled";
    }

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const isOverdue = (lead: Lead) => {
    if (!lead.followUpDate || lead.status === "Converted") {
      return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const followUp = new Date(`${lead.followUpDate}T00:00:00`);

    return followUp < today;
  };

  const startEditing = (lead: Lead) => {
    setEditingId(lead.id);
    setNoteText(lead.notes || "");
  };

  const cancelEditing = () => {
    setEditingId("");
    setNoteText("");
  };

  const saveNotes = async (id: string) => {
    setSavingId(id);

    try {
      await onNotesUpdate(id, noteText.trim());
      setEditingId("");
      setNoteText("");
    } finally {
      setSavingId("");
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this lead?"
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(id);

    try {
      await onDelete(id);
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div>
      <div className="overflow-x-auto rounded-[2rem] border border-orange-100 bg-white">
        <table className="w-full min-w-[1400px] text-left">
          <thead className="bg-[#fff7ed]">
            <tr className="text-sm font-bold text-slate-500">
              <th className="px-5 py-4">Client</th>
              <th className="px-4 py-4">Contact</th>
              <th className="px-4 py-4">Source</th>
              <th className="px-4 py-4">Created</th>
              <th className="px-4 py-4">Follow-up</th>
              <th className="px-4 py-4">Priority</th>
              <th className="px-4 py-4">Status</th>
              <th className="px-4 py-4">Notes</th>
              <th className="px-4 py-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {leads.map((lead) => (
              <tr
                key={lead.id}
                className="border-t border-orange-100 transition hover:bg-orange-50/50"
              >
                <td className="px-5 py-5">
                  <p className="font-black text-[#3b0764]">
                    {lead.name}
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    ID: {lead.id.slice(0, 7)}
                  </p>
                </td>

                <td className="px-4 py-5">
                  <p className="text-sm font-semibold text-slate-700">
                    {lead.email}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {lead.phone}
                  </p>
                </td>

                <td className="px-4 py-5">
                  <span className="rounded-full bg-orange-100 px-3 py-1.5 text-sm font-bold text-orange-700">
                    {lead.source}
                  </span>
                </td>

                <td className="px-4 py-5 text-sm font-semibold text-slate-500">
                  {formatCreatedDate(lead)}
                </td>

                <td className="px-4 py-5">
                  <div
                    className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${
                      isOverdue(lead)
                        ? "bg-red-100 text-red-700"
                        : lead.followUpDate
                          ? "bg-amber-100 text-amber-700"
                          : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <CalendarDays size={16} />
                    {formatFollowUpDate(lead.followUpDate)}
                  </div>

                  {isOverdue(lead) && (
                    <p className="mt-2 text-xs font-bold text-red-600">
                      Follow-up overdue
                    </p>
                  )}
                </td>
                <td className="px-4 py-5">
  <span
    className={`inline-flex rounded-full px-3 py-2 text-sm font-bold ${
      lead.priority === "High"
        ? "bg-red-100 text-red-700"
        : lead.priority === "Medium"
        ? "bg-orange-100 text-orange-700"
        : "bg-emerald-100 text-emerald-700"
    }`}
  >
    {lead.priority === "High" && "🔴"}
    {lead.priority === "Medium" && "🟠"}
    {lead.priority === "Low" && "🟢"}

    <span className="ml-2">{lead.priority}</span>
  </span>
</td>

                <td className="px-4 py-5">
                  <select
                    value={lead.status}
                    onChange={(event) =>
                      onStatusChange(
                        lead.id,
                        event.target.value as Lead["status"]
                      )
                    }
                    className={`rounded-xl border px-3 py-2 text-sm font-black outline-none ${statusStyles[lead.status]}`}
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Converted">Converted</option>
                  </select>
                </td>

                <td className="max-w-[290px] px-4 py-5">
                  {editingId === lead.id ? (
                    <div className="space-y-3">
                      <textarea
                        rows={4}
                        value={noteText}
                        onChange={(event) =>
                          setNoteText(event.target.value)
                        }
                        placeholder="Enter follow-up notes"
                        className="w-full rounded-2xl border border-orange-100 bg-[#fff7ed] px-4 py-3 text-sm text-slate-900 outline-none focus:border-orange-400"
                      />

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => saveNotes(lead.id)}
                          disabled={savingId === lead.id}
                          className="flex items-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-2 text-sm font-bold text-white hover:bg-[#6d28d9] disabled:opacity-60"
                        >
                          <Save size={16} />
                          {savingId === lead.id ? "Saving..." : "Save"}
                        </button>

                        <button
                          type="button"
                          onClick={cancelEditing}
                          className="flex items-center gap-2 rounded-xl bg-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-300"
                        >
                          <X size={16} />
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="line-clamp-4 text-sm leading-6 text-slate-500">
                      {lead.notes || "No follow-up notes added."}
                    </p>
                  )}
                </td>

                <td className="px-4 py-5">
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => startEditing(lead)}
                      className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-orange-600"
                    >
                      <Edit3 size={16} />
                      Edit Notes
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(lead.id)}
                      disabled={deletingId === lead.id}
                      className="flex items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-60"
                    >
                      <Trash2 size={16} />
                      {deletingId === lead.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {leads.length === 0 && (
        <div className="mt-6 rounded-[2rem] border-2 border-dashed border-orange-200 bg-[#fff7ed] px-6 py-14 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-100 text-4xl">
            📭
          </div>

          <h3 className="mt-5 text-3xl font-black text-[#3b0764]">
            No leads found
          </h3>

          <p className="mt-3 text-slate-500">
            Add a new client lead or change your search and filter options.
          </p>
        </div>
      )}
    </div>
  );
}