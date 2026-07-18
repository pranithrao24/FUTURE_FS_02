"use client";

import DashboardCards from "@/components/DashboardCards";
import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Lead = {
  id: string;
  name: string;
  email: string;
  status: "New" | "Contacted" | "Converted";
  businessId?: string;
  createdAt?: {
    seconds: number;
  };
};

export default function DashboardPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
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
          console.error("Unable to load dashboard leads:", error);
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

  const sortedLeads = useMemo(() => {
    return [...leads].sort(
      (firstLead, secondLead) =>
        (secondLead.createdAt?.seconds || 0) -
        (firstLead.createdAt?.seconds || 0)
    );
  }, [leads]);

  const newLeads = leads.filter((lead) => lead.status === "New").length;

  const contacted = leads.filter(
    (lead) => lead.status === "Contacted"
  ).length;

  const converted = leads.filter(
    (lead) => lead.status === "Converted"
  ).length;

  const conversionRate =
    leads.length === 0
      ? 0
      : Math.round((converted / leads.length) * 100);

  const recentLeads = sortedLeads.slice(0, 5);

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

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="rounded-[2rem] bg-white p-6 shadow-xl shadow-orange-100 sm:p-8">
                <p className="text-sm font-black uppercase tracking-widest text-orange-500">
                  Quick Actions
                </p>

                <h2 className="mt-2 text-3xl font-black text-[#2e1065]">
                  Business Workspace
                </h2>

                <p className="mt-3 text-slate-500">
                  Manage your private leads, monitor performance, and update
                  your business details.
                </p>

                <div className="mt-8 grid gap-4">
                  <Link
                    href="/leads"
                    className="rounded-2xl bg-[#7c3aed] p-5 text-center font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#6d28d9]"
                  >
                    Manage Leads
                  </Link>

                  <Link
                    href="/analytics"
                    className="rounded-2xl bg-orange-500 p-5 text-center font-bold text-white transition hover:-translate-y-0.5 hover:bg-orange-600"
                  >
                    View Analytics
                  </Link>

                  <Link
                    href="/settings"
                    className="rounded-2xl bg-[#2e1065] p-5 text-center font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#4c1d95]"
                  >
                    Business Settings
                  </Link>
                </div>
              </section>

              <section className="rounded-[2rem] bg-gradient-to-br from-[#2e1065] to-[#7c3aed] p-6 text-white shadow-xl sm:p-8">
                <p className="text-sm font-black uppercase tracking-widest text-orange-300">
                  CRM Summary
                </p>

                <h2 className="mt-2 text-3xl font-black">
                  Business Performance
                </h2>

                <div className="mt-8 space-y-4">
                  <div className="flex justify-between rounded-2xl bg-white/10 p-4">
                    <span>Total Leads</span>
                    <span className="font-black">{leads.length}</span>
                  </div>

                  <div className="flex justify-between rounded-2xl bg-white/10 p-4">
                    <span>Contacted Leads</span>
                    <span className="font-black">{contacted}</span>
                  </div>

                  <div className="flex justify-between rounded-2xl bg-white/10 p-4">
                    <span>Converted Leads</span>
                    <span className="font-black">{converted}</span>
                  </div>

                  <div className="flex justify-between rounded-2xl bg-orange-400/20 p-4">
                    <span>Conversion Rate</span>
                    <span className="font-black">{conversionRate}%</span>
                  </div>
                </div>
              </section>
            </div>

            <section className="rounded-[2rem] bg-white p-6 shadow-xl shadow-orange-100 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-black uppercase tracking-widest text-orange-500">
                    Latest Activity
                  </p>

                  <h2 className="mt-2 text-3xl font-black text-[#2e1065]">
                    Recent Leads
                  </h2>
                </div>

                <Link
                  href="/leads"
                  className="rounded-xl bg-orange-500 px-5 py-3 text-center font-bold text-white hover:bg-orange-600"
                >
                  View All Leads
                </Link>
              </div>

              <div className="mt-8 space-y-4">
                {loading ? (
                  [1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="h-20 animate-pulse rounded-2xl bg-orange-50"
                    />
                  ))
                ) : recentLeads.length === 0 ? (
                  <div className="rounded-3xl border-2 border-dashed border-orange-200 bg-[#fff7ed] p-12 text-center">
                    <h3 className="text-2xl font-black text-[#2e1065]">
                      No Leads Yet
                    </h3>

                    <p className="mt-2 text-slate-500">
                      Go to the Leads page and add your first client enquiry.
                    </p>
                  </div>
                ) : (
                  recentLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="flex flex-col gap-4 rounded-2xl bg-[#fff7ed] p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <h3 className="font-black text-[#2e1065]">
                          {lead.name}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          {lead.email}
                        </p>
                      </div>

                      <span
                        className={`w-fit rounded-full px-4 py-2 text-sm font-bold ${
                          lead.status === "Converted"
                            ? "bg-emerald-100 text-emerald-700"
                            : lead.status === "Contacted"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-purple-100 text-purple-700"
                        }`}
                      >
                        {lead.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </section>
      </main>
    </ProtectedRoute>
  );
}