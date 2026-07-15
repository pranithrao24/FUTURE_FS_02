"use client";

import DashboardCards from "@/components/DashboardCards";
import LeadForm, { LeadInput } from "@/components/LeadForm";
import LeadTable, { Lead } from "@/components/LeadTable";
import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { auth, db } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function LeadsPage() {
  const router = useRouter();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    const q = query(collection(db, "leads"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      })) as Lead[];

      setLeads(data);
    });

    return () => unsubscribe();
  }, []);

  const addLead = async (lead: LeadInput) => {
    await addDoc(collection(db, "leads"), {
      ...lead,
      createdAt: serverTimestamp(),
    });

    toast.success("Lead added successfully");
    setShowForm(false);
  };

  const updateStatus = async (id: string, status: Lead["status"]) => {
    await updateDoc(doc(db, "leads", id), { status });
    toast.success("Lead status updated");
  };

  const updateNotes = async (id: string, notes: string) => {
    await updateDoc(doc(db, "leads", id), { notes });
    toast.success("Follow-up notes updated");
  };

  const deleteLead = async (id: string) => {
    await deleteDoc(doc(db, "leads", id));
    toast.success("Lead deleted");
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch = `${lead.name} ${lead.email} ${lead.phone} ${lead.source}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || lead.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const newLeads = leads.filter((lead) => lead.status === "New").length;
  const contacted = leads.filter((lead) => lead.status === "Contacted").length;
  const converted = leads.filter((lead) => lead.status === "Converted").length;

  return (
    <ProtectedRoute>
      <main className="flex min-h-screen bg-[#fff7ed]">
        <Sidebar />

        <section className="flex-1">
          <Topbar user={auth.currentUser} />

          <div className="space-y-8 p-8">
            <DashboardCards
              total={leads.length}
              newLeads={newLeads}
              contacted={contacted}
              converted={converted}
            />

            <div className="rounded-[2rem] border border-orange-100 bg-white p-8 shadow-xl shadow-orange-100/60">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-extrabold uppercase tracking-widest text-orange-500">
                    Lead Management
                  </p>

                  <h2 className="mt-2 text-3xl font-black text-[#2e1065]">
                    Client Leads
                  </h2>

                  <p className="mt-2 text-slate-500">
                    Add, search, filter, update, and manage client enquiries.
                  </p>
                </div>

                <button
                  onClick={() => setShowForm(!showForm)}
                  className="rounded-2xl bg-[#7c3aed] px-6 py-3 font-extrabold text-white shadow-lg shadow-purple-200 hover:bg-[#6d28d9]"
                >
                  {showForm ? "Close Form" : "+ Add Lead"}
                </button>
              </div>

              {showForm && (
                <div className="mt-6 rounded-3xl border border-orange-100 bg-orange-50 p-6">
                  <LeadForm onAddLead={addLead} />
                </div>
              )}

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <input
                  placeholder="Search by name, email, phone, or source..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="rounded-2xl border border-orange-100 bg-[#fff7ed] px-5 py-3 outline-none focus:border-orange-400"
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-2xl border border-orange-100 bg-[#fff7ed] px-5 py-3 font-bold outline-none focus:border-orange-400"
                >
                  <option>All</option>
                  <option>New</option>
                  <option>Contacted</option>
                  <option>Converted</option>
                </select>
              </div>

              <div className="mt-8">
                <LeadTable
                  leads={filteredLeads}
                  onStatusChange={updateStatus}
                  onDelete={deleteLead}
                  onNotesUpdate={updateNotes}
                />
              </div>

              <button
                onClick={handleLogout}
                className="mt-8 rounded-2xl bg-[#3b0764] px-6 py-3 font-bold text-white hover:bg-[#581c87]"
              >
                Logout
              </button>
            </div>
          </div>
        </section>
      </main>
    </ProtectedRoute>
  );
}