"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { auth, db } from "@/lib/firebase";
import DashboardCards from "@/components/DashboardCards";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Bar,
} from "recharts";
import { collection, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";

type Lead = {
  id: string;
  source: string;
  status: "New" | "Contacted" | "Converted";
};

const COLORS = ["#7C3AED", "#F97316", "#10B981"];

export default function AnalyticsPage() {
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

  const total = leads.length;
  const newLeads = leads.filter((l) => l.status === "New").length;
  const contacted = leads.filter((l) => l.status === "Contacted").length;
  const converted = leads.filter((l) => l.status === "Converted").length;

  const pieData = [
    { name: "New", value: newLeads },
    { name: "Contacted", value: contacted },
    { name: "Converted", value: converted },
  ];

  const sourceMap: Record<string, number> = {};

  leads.forEach((lead) => {
    sourceMap[lead.source] = (sourceMap[lead.source] || 0) + 1;
  });

  const barData = Object.entries(sourceMap).map(([source, count]) => ({
    source,
    count,
  }));

  const conversionRate =
    total === 0 ? 0 : Math.round((converted / total) * 100);

  return (
    <ProtectedRoute>
      <main className="flex min-h-screen bg-[#fff7ed]">
        <Sidebar />

        <section className="flex-1">
          <Topbar user={auth.currentUser} />

          <div className="p-8">

            <DashboardCards
              total={total}
              newLeads={newLeads}
              contacted={contacted}
              converted={converted}
            />

            <div className="mt-8 grid gap-6 lg:grid-cols-2">

              <div className="rounded-3xl bg-white p-8 shadow-xl">
                <h2 className="text-2xl font-black text-[#2e1065]">
                  Lead Status
                </h2>

                <div className="mt-6 h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        outerRadius={110}
                        label
                      >
                        {pieData.map((_, index) => (
                          <Cell
                            key={index}
                            fill={COLORS[index]}
                          />
                        ))}
                      </Pie>

                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-3xl bg-white p-8 shadow-xl">
                <h2 className="text-2xl font-black text-[#2e1065]">
                  Lead Sources
                </h2>

                <div className="mt-6 h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData}>
                      <CartesianGrid strokeDasharray="3 3" />

                      <XAxis dataKey="source" />

                      <YAxis />

                      <Tooltip />

                      <Bar
                        dataKey="count"
                        fill="#7C3AED"
                        radius={[10, 10, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>

            <div className="mt-8 rounded-3xl bg-gradient-to-r from-[#2e1065] to-[#7c3aed] p-8 text-white shadow-xl">

              <p className="text-sm uppercase tracking-widest text-orange-300 font-black">
                Conversion Rate
              </p>

              <h2 className="mt-3 text-6xl font-black">
                {conversionRate}%
              </h2>

              <p className="mt-3 text-purple-100">
                Percentage of leads successfully converted into clients.
              </p>

            </div>

          </div>
        </section>
      </main>
    </ProtectedRoute>
  );
}