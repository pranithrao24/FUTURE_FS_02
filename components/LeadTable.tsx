"use client";

import { useState } from "react";
import { LeadInput } from "./LeadForm";

export type Lead = LeadInput & {
  id: string;
  createdAt?: { seconds: number };
};

export default function LeadTable({
  leads,
  onStatusChange,
  onDelete,
  onNotesUpdate,
}: {
  leads: Lead[];
  onStatusChange: (id: string, status: Lead["status"]) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onNotesUpdate: (id: string, notes: string) => Promise<void>;
}) {
  const [editingId, setEditingId] = useState("");
  const [noteText, setNoteText] = useState("");

  const formatDate = (lead: Lead) => {
    if (!lead.createdAt?.seconds) return "Recent";
    return new Date(lead.createdAt.seconds * 1000).toLocaleDateString();
  };

  const statusClass = {
    New: "bg-purple-100 text-purple-700",
    Contacted: "bg-orange-100 text-orange-700",
    Converted: "bg-emerald-100 text-emerald-700",
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this lead?")) {
      await onDelete(id);
    }
  };

  return (
    <div>
      <div className="overflow-x-auto rounded-3xl border border-orange-100">
        <table className="w-full min-w-[1000px] bg-white text-left">
          <thead className="bg-[#fff7ed] text-sm text-slate-500">
            <tr>
              <th className="px-5 py-4">Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Source</th>
              <th>Date</th>
              <th>Status</th>
              <th>Notes</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {leads.map((lead) => (
              <tr
                key={lead.id}
                className="border-t border-orange-100 hover:bg-orange-50/40"
              >
                <td className="px-5 py-5 font-black text-[#3b0764]">
                  {lead.name}
                </td>
                <td className="text-slate-600">{lead.email}</td>
                <td className="text-slate-600">{lead.phone}</td>
                <td>
                  <span className="rounded-full bg-orange-100 px-3 py-1 text-sm font-bold text-orange-700">
                    {lead.source}
                  </span>
                </td>
                <td className="text-slate-500">{formatDate(lead)}</td>
                <td>
                  <select
                    value={lead.status}
                    onChange={(e) =>
                      onStatusChange(lead.id, e.target.value as Lead["status"])
                    }
                    className={`rounded-xl px-3 py-2 text-sm font-black outline-none ${
                      statusClass[lead.status]
                    }`}
                  >
                    <option>New</option>
                    <option>Contacted</option>
                    <option>Converted</option>
                  </select>
                </td>
                <td className="max-w-[260px]">
                  {editingId === lead.id ? (
                    <div className="space-y-2">
                      <textarea
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        className="w-full rounded-xl border border-orange-100 bg-[#fff7ed] px-3 py-2 text-sm outline-none"
                      />
                      <button
                        onClick={() => {
                          onNotesUpdate(lead.id, noteText);
                          setEditingId("");
                        }}
                        className="rounded-xl bg-[#7c3aed] px-4 py-2 text-sm font-bold text-white"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">
                      {lead.notes || "No notes"}
                    </p>
                  )}
                </td>
                <td>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingId(lead.id);
                        setNoteText(lead.notes || "");
                      }}
                      className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-bold text-white hover:bg-orange-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(lead.id)}
                      className="rounded-xl bg-red-500 px-4 py-2 text-sm font-bold text-white hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {leads.length === 0 && (
        <div className="mt-6 rounded-3xl border-2 border-dashed border-orange-200 bg-[#fff7ed] p-12 text-center">
          <h3 className="text-3xl font-black text-[#3b0764]">📭 No Leads Yet</h3>
          <p className="mt-3 text-slate-500">
            Click “Add Lead” to create your first client lead.
          </p>
        </div>
      )}
    </div>
  );
}