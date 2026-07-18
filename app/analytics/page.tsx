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
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Lead = {
  id: string;
  source: string;
  status: "New" | "Contacted" | "Converted";
  businessId?: string;
};

const COLORS = ["#7c3aed", "#f97316", "#10b981"];

export default function AnalyticsPage() {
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
          console.error("Unable to load analytics:", error);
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

  const total = leads.length;

  const newLeads = leads.filter(
    (lead) => lead.status === "New"
  ).length;

  const contacted = leads.filter(
    (lead) => lead.status === "Contacted"
  ).length;

  const converted = leads.filter(
    (lead) => lead.status === "Converted"
  ).length;

  const pieData = [
    { name: "New", value: newLeads },
    { name: "Contacted", value: contacted },
    { name: "Converted", value: converted },
  ];

  const sourceMap: Record<string, number> = {};

  leads.forEach((lead) => {
    const source = lead.source || "Unknown";
    sourceMap[source] = (sourceMap[source] || 0) + 1;
  });

  const barData = Object.entries(sourceMap).map(([source, count]) => ({
    source,
    count,
  }));

  const conversionRate =
    total === 0 ? 0 : Math.round((converted / total) * 100);

  const contactRate =
    total === 0
      ? 0
      : Math.round(((contacted + converted) / total) * 100);

  return (
    <ProtectedRoute>
      <main className="flex min-h-screen bg-[#fff7ed]">
        <Sidebar />

        <section className="min-w-0 flex-1">
          <Topbar user={auth.currentUser} />

          <div className="space-y-8 p-4 sm:p-6 lg:p-8">
            <DashboardCards
              total={total}
              newLeads={newLeads}
              contacted={contacted}
              converted={converted}
            />

            {loading ? (
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="h-[410px] animate-pulse rounded-3xl bg-white" />
                <div className="h-[410px] animate-pulse rounded-3xl bg-white" />
              </div>
            ) : (
              <>
                <div className="grid gap-6 lg:grid-cols-2">
                  <section className="rounded-3xl bg-white p-6 shadow-xl shadow-orange-100 sm:p-8">
                    <p className="text-sm font-black uppercase tracking-widest text-orange-500">
                      Status Overview
                    </p>

                    <h2 className="mt-2 text-2xl font-black text-[#2e1065]">
                      Lead Distribution
                    </h2>

                    <div className="mt-6 h-[320px]">
                      {total === 0 ? (
                        <div className="flex h-full items-center justify-center rounded-2xl bg-[#fff7ed] text-slate-500">
                          Add leads to view analytics.
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={pieData}
                              dataKey="value"
                              nameKey="name"
                              outerRadius={110}
                              label
                            >
                              {pieData.map((item, index) => (
                                <Cell
                                  key={item.name}
                                  fill={COLORS[index]}
                                />
                              ))}
                            </Pie>

                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </section>

                  <section className="rounded-3xl bg-white p-6 shadow-xl shadow-orange-100 sm:p-8">
                    <p className="text-sm font-black uppercase tracking-widest text-orange-500">
                      Acquisition Sources
                    </p>

                    <h2 className="mt-2 text-2xl font-black text-[#2e1065]">
                      Leads by Source
                    </h2>

                    <div className="mt-6 h-[320px]">
                      {barData.length === 0 ? (
                        <div className="flex h-full items-center justify-center rounded-2xl bg-[#fff7ed] text-slate-500">
                          No source data available.
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={barData}>
                            <CartesianGrid strokeDasharray="3 3" />

                            <XAxis dataKey="source" />

                            <YAxis allowDecimals={false} />

                            <Tooltip />

                            <Bar
                              dataKey="count"
                              fill="#7c3aed"
                              radius={[10, 10, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </section>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <section className="rounded-3xl bg-gradient-to-r from-[#2e1065] to-[#7c3aed] p-8 text-white shadow-xl">
                    <p className="text-sm font-black uppercase tracking-widest text-orange-300">
                      Conversion Rate
                    </p>

                    <h2 className="mt-3 text-6xl font-black">
                      {conversionRate}%
                    </h2>

                    <p className="mt-3 text-purple-100">
                      Percentage of leads successfully converted into clients.
                    </p>
                  </section>

                  <section className="rounded-3xl bg-gradient-to-r from-orange-500 to-amber-400 p-8 text-slate-900 shadow-xl">
                    <p className="text-sm font-black uppercase tracking-widest text-orange-950/70">
                      Contact Rate
                    </p>

                    <h2 className="mt-3 text-6xl font-black">
                      {contactRate}%
                    </h2>

                    <p className="mt-3 text-orange-950/80">
                      Percentage of leads that have been contacted or converted.
                    </p>
                  </section>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
    </ProtectedRoute>
  );
}