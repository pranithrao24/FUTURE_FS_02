"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  return (
    <ProtectedRoute>
      <main className="flex min-h-screen bg-[#fff7ed]">
        <Sidebar />

        <section className="flex-1">
          <Topbar user={auth.currentUser} />

          <div className="p-8">
            <div className="rounded-[2rem] border border-orange-100 bg-white p-8 shadow-xl shadow-orange-100/60">
              <p className="text-sm font-extrabold uppercase tracking-widest text-orange-500">
                Admin Settings
              </p>

              <h2 className="mt-2 text-3xl font-black text-[#2e1065]">
                CRM Settings
              </h2>

              <div className="mt-8 grid gap-6 md:grid-cols-2">
                <div className="rounded-3xl bg-[#fff7ed] p-6">
                  <h3 className="text-xl font-black text-[#3b0764]">
                    Admin Account
                  </h3>
                  <p className="mt-2 text-slate-500">
                    {auth.currentUser?.email || "Admin"}
                  </p>
                </div>

                <div className="rounded-3xl bg-[#fff7ed] p-6">
                  <h3 className="text-xl font-black text-[#3b0764]">
                    Project
                  </h3>
                  <p className="mt-2 text-slate-500">
                    Future Interns Full Stack Task 2
                  </p>
                </div>

                <div className="rounded-3xl bg-[#fff7ed] p-6">
                  <h3 className="text-xl font-black text-[#3b0764]">
                    Database
                  </h3>
                  <p className="mt-2 text-slate-500">
                    Firebase Firestore
                  </p>
                </div>

                <div className="rounded-3xl bg-[#fff7ed] p-6">
                  <h3 className="text-xl font-black text-[#3b0764]">
                    Security
                  </h3>
                  <p className="mt-2 text-slate-500">
                    Protected admin dashboard using Firebase Authentication.
                  </p>
                </div>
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