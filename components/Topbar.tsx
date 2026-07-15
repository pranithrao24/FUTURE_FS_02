import { Bell, Search } from "lucide-react";
import { User } from "firebase/auth";

export default function Topbar({ user }: { user: User | null }) {
  return (
    <header className="border-b border-orange-100 bg-white px-6 py-5">
      <div className="flex items-center justify-between gap-6">
        <div>
          <p className="text-sm font-black uppercase tracking-widest text-orange-500">
            CRM Workspace
          </p>
          <h2 className="mt-1 text-3xl font-black text-[#3b0764]">
            LeadFlow CRM
          </h2>
        </div>

        <div className="hidden w-full max-w-md items-center gap-3 rounded-2xl border border-orange-100 bg-[#fff7ed] px-5 py-3 md:flex">
          <Search size={18} className="text-orange-500" />
          <input
            placeholder="Search leads..."
            className="w-full bg-transparent text-slate-900 outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
            <Bell size={19} />
          </div>

          <div className="rounded-2xl bg-[#f5f3ff] px-5 py-3 text-sm font-bold text-[#3b0764]">
            {user?.email || "Admin"}
          </div>
        </div>
      </div>
    </header>
  );
}