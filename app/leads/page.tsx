"use client";

import DashboardCards from "@/components/DashboardCards";
import LeadForm, { LeadInput } from "@/components/LeadForm";
import LeadTable, { Lead } from "@/components/LeadTable";
import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  AlertTriangle,
  CalendarDays,
  Download,
  Filter,
  Flame,
  LogOut,
  Plus,
  Search,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

type SortOption =
  | "Newest"
  | "Oldest"
  | "Name A-Z"
  | "Name Z-A"
  | "Follow-up Date";

export default function LeadsPage() {
  const router = useRouter();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState<SortOption>("Newest");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeLeads: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setLeads([]);
        setLoading(false);
        return;
      }

      const leadsQuery = query(
        collection(db, "leads"),
        where("businessId", "==", user.uid)
      );

      unsubscribeLeads = onSnapshot(
        leadsQuery,
        (snapshot) => {
          const data = snapshot.docs.map((document) => ({
            id: document.id,
            ...document.data(),
          })) as Lead[];

          setLeads(data);
          setLoading(false);
        },
        (error) => {
          console.error("Unable to load leads:", error);
          toast.error("Unable to load business leads");
          setLoading(false);
        }
      );
    });

    return () => {
      unsubscribeAuth();

      if (unsubscribeLeads) {
        unsubscribeLeads();
      }
    };
  }, []);

  const addLead = async (lead: LeadInput) => {
    const user = auth.currentUser;

    if (!user) {
      toast.error("Please sign in again.");
      return;
    }

    try {
      await addDoc(collection(db, "leads"), {
        ...lead,
        businessId: user.uid,
        createdBy: user.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      toast.success("Lead added successfully");
      setShowForm(false);
    } catch (error) {
      console.error("Unable to add lead:", error);
      toast.error("Unable to add lead");
      throw error;
    }
  };

  const updateStatus = async (id: string, status: Lead["status"]) => {
    try {
      await updateDoc(doc(db, "leads", id), {
        status,
        updatedAt: serverTimestamp(),
      });

      toast.success("Lead status updated");
    } catch (error) {
      console.error("Unable to update status:", error);
      toast.error("Unable to update status");
    }
  };

  const updateNotes = async (id: string, notes: string) => {
    try {
      await updateDoc(doc(db, "leads", id), {
        notes,
        updatedAt: serverTimestamp(),
      });

      toast.success("Follow-up notes updated");
    } catch (error) {
      console.error("Unable to update notes:", error);
      toast.error("Unable to update notes");
    }
  };

  const deleteLead = async (id: string) => {
    try {
      await deleteDoc(doc(db, "leads", id));
      toast.success("Lead deleted");
    } catch (error) {
      console.error("Unable to delete lead:", error);
      toast.error("Unable to delete lead");
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const filteredLeads = useMemo(() => {
    const result = leads.filter((lead) => {
      const searchText =
        `${lead.name} ${lead.email} ${lead.phone} ${lead.source} ${lead.status} ${lead.priority}`.toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || lead.status === statusFilter;

      const matchesSource =
        sourceFilter === "All" || lead.source === sourceFilter;

      const matchesPriority =
        priorityFilter === "All" || lead.priority === priorityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesSource &&
        matchesPriority
      );
    });

    return [...result].sort((firstLead, secondLead) => {
      if (sortBy === "Name A-Z") {
        return firstLead.name.localeCompare(secondLead.name);
      }

      if (sortBy === "Name Z-A") {
        return secondLead.name.localeCompare(firstLead.name);
      }

      if (sortBy === "Oldest") {
        return (
          (firstLead.createdAt?.seconds || 0) -
          (secondLead.createdAt?.seconds || 0)
        );
      }

      if (sortBy === "Follow-up Date") {
        const firstDate = firstLead.followUpDate
          ? new Date(`${firstLead.followUpDate}T00:00:00`).getTime()
          : Number.MAX_SAFE_INTEGER;

        const secondDate = secondLead.followUpDate
          ? new Date(`${secondLead.followUpDate}T00:00:00`).getTime()
          : Number.MAX_SAFE_INTEGER;

        return firstDate - secondDate;
      }

      return (
        (secondLead.createdAt?.seconds || 0) -
        (firstLead.createdAt?.seconds || 0)
      );
    });
  }, [
    leads,
    search,
    statusFilter,
    sourceFilter,
    priorityFilter,
    sortBy,
  ]);

  const exportToCSV = () => {
    if (filteredLeads.length === 0) {
      toast.error("No leads available to export");
      return;
    }

    const headers = [
      "Name",
      "Email",
      "Phone",
      "Source",
      "Status",
      "Priority",
      "Follow-up Date",
      "Notes",
    ];

    const rows = filteredLeads.map((lead) => [
      lead.name,
      lead.email,
      lead.phone,
      lead.source,
      lead.status,
      lead.priority,
      lead.followUpDate || "",
      lead.notes || "",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replaceAll('"', '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `leadflow-leads-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    anchor.click();
    URL.revokeObjectURL(url);

    toast.success("Leads exported successfully");
  };

  const newLeads = leads.filter((lead) => lead.status === "New").length;

  const contacted = leads.filter(
    (lead) => lead.status === "Contacted"
  ).length;

  const converted = leads.filter(
    (lead) => lead.status === "Converted"
  ).length;

  const overdueFollowUps = leads.filter((lead) => {
    if (!lead.followUpDate || lead.status === "Converted") {
      return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const followUpDate = new Date(`${lead.followUpDate}T00:00:00`);

    return followUpDate < today;
  });

  const todayString = new Date().toISOString().split("T")[0];

  const todayFollowUps = leads.filter(
    (lead) =>
      lead.followUpDate === todayString &&
      lead.status !== "Converted"
  );

  const highPriorityLeads = leads.filter(
    (lead) =>
      lead.priority === "High" &&
      lead.status !== "Converted"
  );

  const sources = Array.from(
    new Set(leads.map((lead) => lead.source).filter(Boolean))
  );

  return (
    <ProtectedRoute>
      <main className="flex min-h-screen bg-[#fff7ed]">
        <Sidebar />

        <section className="min-w-0 flex-1">
          <Topbar user={auth.currentUser} />

          <div className="space-y-8 p-4 sm:p-6 lg:p-8">
            <DashboardCards
              total={leads.length}
              newLeads={newLeads}
              contacted={contacted}
              converted={converted}
            />

            <div className="grid gap-5 lg:grid-cols-3">
              <div className="rounded-3xl border border-blue-200 bg-blue-50 p-6">
                <div className="flex items-center gap-3 text-blue-700">
                  <CalendarDays size={24} />

                  <h2 className="text-xl font-black">
                    Today&apos;s Follow-ups
                  </h2>
                </div>

                <p className="mt-3 text-4xl font-black text-blue-800">
                  {todayFollowUps.length}
                </p>

                <p className="mt-2 text-sm text-blue-600">
                  Clients scheduled for follow-up today.
                </p>
              </div>

              <div className="rounded-3xl border border-red-200 bg-red-50 p-6">
                <div className="flex items-center gap-3 text-red-700">
                  <AlertTriangle size={24} />

                  <h2 className="text-xl font-black">
                    Overdue Follow-ups
                  </h2>
                </div>

                <p className="mt-3 text-4xl font-black text-red-800">
                  {overdueFollowUps.length}
                </p>

                <p className="mt-2 text-sm text-red-600">
                  Follow-ups that require immediate attention.
                </p>
              </div>

              <div className="rounded-3xl border border-orange-200 bg-orange-50 p-6">
                <div className="flex items-center gap-3 text-orange-700">
                  <Flame size={24} />

                  <h2 className="text-xl font-black">
                    High Priority
                  </h2>
                </div>

                <p className="mt-3 text-4xl font-black text-orange-800">
                  {highPriorityLeads.length}
                </p>

                <p className="mt-2 text-sm text-orange-600">
                  Important leads that need faster action.
                </p>
              </div>
            </div>

            {todayFollowUps.length > 0 && (
              <section className="rounded-3xl border border-blue-200 bg-blue-50 p-6">
                <div className="flex items-center gap-3 text-blue-700">
                  <CalendarDays size={22} />

                  <h2 className="text-xl font-black">
                    Follow-ups Scheduled for Today
                  </h2>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {todayFollowUps.map((lead) => (
                    <div
                      key={lead.id}
                      className="rounded-2xl bg-white p-4 shadow-sm"
                    >
                      <p className="font-black text-[#2e1065]">
                        {lead.name}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {lead.phone}
                      </p>

                      <span className="mt-3 inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                        {lead.priority || "Medium"} Priority
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {highPriorityLeads.length > 0 && (
              <section className="rounded-3xl border border-orange-200 bg-orange-50 p-6">
                <div className="flex items-center gap-3 text-orange-700">
                  <Flame size={22} />

                  <h2 className="text-xl font-black">
                    High Priority Leads
                  </h2>
                </div>

                <p className="mt-2 text-sm text-orange-600">
                  {highPriorityLeads.length} active lead
                  {highPriorityLeads.length > 1 ? "s require" : " requires"}{" "}
                  immediate attention.
                </p>
              </section>
            )}

            {overdueFollowUps.length > 0 && (
              <section className="rounded-3xl border border-red-200 bg-red-50 p-6">
                <div className="flex items-center gap-3 text-red-700">
                  <AlertTriangle size={22} />

                  <h2 className="text-xl font-black">
                    Overdue Follow-ups
                  </h2>
                </div>

                <p className="mt-2 text-sm text-red-600">
                  {overdueFollowUps.length} follow-up
                  {overdueFollowUps.length > 1 ? "s are" : " is"} overdue.
                  Contact these clients as soon as possible.
                </p>
              </section>
            )}

            <section className="rounded-[2rem] border border-orange-100 bg-white p-5 shadow-xl shadow-orange-100/60 sm:p-8">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm font-extrabold uppercase tracking-widest text-orange-500">
                    Private Business Leads
                  </p>

                  <h1 className="mt-2 text-3xl font-black text-[#2e1065]">
                    Client Leads
                  </h1>

                  <p className="mt-2 text-slate-500">
                    Only leads belonging to your business are shown here.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={exportToCSV}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-orange-50 px-5 py-3 font-black text-orange-700 transition hover:bg-orange-100"
                  >
                    <Download size={19} />
                    Export CSV
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowForm((previous) => !previous)}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-[#7c3aed] px-6 py-3 font-extrabold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-0.5 hover:bg-[#6d28d9]"
                  >
                    <Plus size={20} />
                    {showForm ? "Close Form" : "Add Lead"}
                  </button>
                </div>
              </div>

              {showForm && (
                <div className="mt-7 rounded-[2rem] border border-orange-100 bg-orange-50 p-5 sm:p-7">
                  <LeadForm onAddLead={addLead} />
                </div>
              )}

              <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                <div className="relative md:col-span-2">
                  <Search
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-500"
                  />

                  <input
                    type="search"
                    placeholder="Search name, email, phone, source, status, or priority..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="w-full rounded-2xl border border-orange-100 bg-[#fff7ed] py-3 pl-12 pr-5 text-slate-900 outline-none focus:border-orange-400"
                  />
                </div>

                <div className="relative">
                  <Filter
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-orange-500"
                  />

                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value)
                    }
                    className="w-full appearance-none rounded-2xl border border-orange-100 bg-[#fff7ed] py-3 pl-12 pr-5 font-bold outline-none focus:border-orange-400"
                  >
                    <option value="All">All Statuses</option>
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Converted">Converted</option>
                  </select>
                </div>

                <select
                  value={sourceFilter}
                  onChange={(event) =>
                    setSourceFilter(event.target.value)
                  }
                  className="rounded-2xl border border-orange-100 bg-[#fff7ed] px-5 py-3 font-bold outline-none focus:border-orange-400"
                >
                  <option value="All">All Sources</option>

                  {sources.map((source) => (
                    <option key={source} value={source}>
                      {source}
                    </option>
                  ))}
                </select>

                <select
                  value={priorityFilter}
                  onChange={(event) =>
                    setPriorityFilter(event.target.value)
                  }
                  className="rounded-2xl border border-orange-100 bg-[#fff7ed] px-5 py-3 font-bold outline-none focus:border-orange-400"
                >
                  <option value="All">All Priorities</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-semibold text-slate-500">
                  Showing {filteredLeads.length} of {leads.length} leads
                </p>

                <select
                  value={sortBy}
                  onChange={(event) =>
                    setSortBy(event.target.value as SortOption)
                  }
                  className="rounded-xl border border-orange-100 bg-white px-4 py-2 text-sm font-bold text-slate-700 outline-none"
                >
                  <option value="Newest">Newest First</option>
                  <option value="Oldest">Oldest First</option>
                  <option value="Name A-Z">Name A-Z</option>
                  <option value="Name Z-A">Name Z-A</option>
                  <option value="Follow-up Date">Follow-up Date</option>
                </select>
              </div>

              <div className="mt-8">
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((item) => (
                      <div
                        key={item}
                        className="h-24 animate-pulse rounded-2xl bg-orange-50"
                      />
                    ))}
                  </div>
                ) : (
                  <LeadTable
                    leads={filteredLeads}
                    onStatusChange={updateStatus}
                    onDelete={deleteLead}
                    onNotesUpdate={updateNotes}
                  />
                )}
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="mt-8 flex items-center gap-2 rounded-2xl bg-[#3b0764] px-6 py-3 font-bold text-white transition hover:bg-[#581c87]"
              >
                <LogOut size={19} />
                Logout
              </button>
            </section>
          </div>
        </section>
      </main>
    </ProtectedRoute>
  );
}