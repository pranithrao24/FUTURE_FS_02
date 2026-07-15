"use client";

import DashboardCards from "@/components/DashboardCards";
import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { auth, db } from "@/lib/firebase";
import { collection, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";

type Lead = {
  id: string;
  name: string;
  email: string;
  status: "New" | "Contacted" | "Converted";
};

export default function DashboardPage() {
  const [leads, setLeads] = useState<Lead[]>([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "leads"), (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Lead[];

      setLeads(data);
    });

    return () => unsubscribe();
  }, []);

  const newLeads = leads.filter((l) => l.status === "New").length;
  const contacted = leads.filter((l) => l.status === "Contacted").length;
  const converted = leads.filter((l) => l.status === "Converted").length;

  const recentLeads = leads.slice(0, 5);

  return (
    <ProtectedRoute>
      <main className="flex min-h-screen bg-[#fff7ed]">
        <Sidebar />

        <section className="flex-1">
          <Topbar user={auth.currentUser} />

          <div className="p-8 space-y-8">
            <DashboardCards
              total={leads.length}
              newLeads={newLeads}
              contacted={contacted}
              converted={converted}
            />

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Quick Actions */}
              <div className="rounded-[2rem] bg-white p-8 shadow-xl shadow-orange-100">
                <p className="text-sm font-black uppercase tracking-widest text-orange-500">
                  Quick Actions
                </p>

                <h2 className="mt-2 text-3xl font-black text-[#2e1065]">
                  Business Overview
                </h2>

                <div className="mt-8 grid gap-4">
                  <a
                    href="/leads"
                    className="rounded-2xl bg-[#7c3aed] p-5 text-center font-bold text-white transition hover:bg-[#6d28d9]"
                  >
                    👥 Manage Leads
                  </a>

                  <a
                    href="/analytics"
                    className="rounded-2xl bg-orange-500 p-5 text-center font-bold text-white transition hover:bg-orange-600"
                  >
                    📈 View Analytics
                  </a>

                  <a
                    href="/settings"
                    className="rounded-2xl bg-[#2e1065] p-5 text-center font-bold text-white transition hover:bg-[#4c1d95]"
                  >
                    ⚙ Settings
                  </a>
                </div>
              </div>

              {/* CRM Summary */}
              <div className="rounded-[2rem] bg-gradient-to-br from-[#2e1065] to-[#7c3aed] p-8 text-white shadow-xl">
                <p className="text-sm font-black uppercase tracking-widest text-orange-300">
                  CRM Summary
                </p>

                <h2 className="mt-2 text-3xl font-black">
                  Today's Progress
                </h2>

                <div className="mt-8 space-y-4">
                  <div className="flex justify-between rounded-2xl bg-white/10 p-4">
                    <span>Total Leads</span>
                    <span className="font-black">{leads.length}</span>
                  </div>

                  <div className="flex justify-between rounded-2xl bg-white/10 p-4">
                    <span>New Leads</span>
                    <span className="font-black">{newLeads}</span>
                  </div>

                  <div className="flex justify-between rounded-2xl bg-white/10 p-4">
                    <span>Converted</span>
                    <span className="font-black">{converted}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Leads */}
            <div className="rounded-[2rem] bg-white p-8 shadow-xl shadow-orange-100">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-black text-[#2e1065]">
                  Recent Leads
                </h2>

                <a
                  href="/leads"
                  className="rounded-xl bg-orange-500 px-5 py-2 font-bold text-white hover:bg-orange-600"
                >
                  View All
                </a>
              </div>

              <div className="mt-8 space-y-4">
                {recentLeads.length === 0 ? (
                  <div className="rounded-3xl border-2 border-dashed border-orange-200 bg-[#fff7ed] p-12 text-center">
                    <h3 className="text-2xl font-black text-[#2e1065]">
                      No Recent Leads
                    </h3>

                    <p className="mt-2 text-slate-500">
                      Go to the Leads page to add your first client.
                    </p>
                  </div>
                ) : (
                  recentLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="flex items-center justify-between rounded-2xl bg-[#fff7ed] p-5"
                    >
                      <div>
                        <h3 className="font-black text-[#2e1065]">
                          {lead.name}
                        </h3>

                        <p className="text-slate-500">{lead.email}</p>
                      </div>

                      <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-bold text-orange-700">
                        {lead.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </ProtectedRoute>
  );
}