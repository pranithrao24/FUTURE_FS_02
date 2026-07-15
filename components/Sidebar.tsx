"use client";

import {
  BarChart3,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Leads", href: "/leads", icon: Users },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden min-h-screen w-72 bg-[#2e1065] px-6 py-8 text-white lg:flex lg:flex-col">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-xl font-black">
          LF
        </div>

        <div>
          <h1 className="text-2xl font-black">LeadFlow</h1>
          <p className="text-sm text-purple-200">Mini CRM System</p>
        </div>
      </div>

      <nav className="mt-12 flex flex-1 flex-col gap-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 rounded-2xl px-5 py-4 text-sm font-bold transition ${
                active
                  ? "bg-orange-500 text-white shadow-xl shadow-orange-500/30"
                  : "text-purple-100 hover:bg-white/10"
              }`}
            >
              <Icon size={20} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="rounded-3xl bg-gradient-to-br from-orange-500 to-amber-400 p-6 text-slate-900">
        <p className="text-lg font-black">Business Target</p>
        <p className="mt-3 text-sm leading-6">
          Track every enquiry and convert leads into real clients.
        </p>
      </div>
    </aside>
  );
}