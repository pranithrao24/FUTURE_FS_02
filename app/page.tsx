import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";

const features = [
  {
    icon: Users,
    title: "Manage Leads",
    description:
      "Store customer enquiries, contact information, sources, and follow-up notes.",
  },
  {
    icon: BarChart3,
    title: "Track Performance",
    description:
      "Monitor new, contacted, and converted leads using real-time analytics.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Business Access",
    description:
      "Each business receives a private account and can only access its own data.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#fff7ed] text-slate-900">
      <header className="border-b border-orange-100 bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#7c3aed] font-black text-white">
              LF
            </div>

            <div>
              <h1 className="text-xl font-black text-[#3b0764]">LeadFlow</h1>
              <p className="text-xs font-semibold text-slate-500">
                Business CRM
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-xl px-5 py-3 font-bold text-[#3b0764] transition hover:bg-purple-50"
            >
              Login
            </Link>

            <Link
              href="/register"
              className="rounded-xl bg-orange-500 px-5 py-3 font-black text-white transition hover:bg-orange-600"
            >
              Start Free
            </Link>
          </div>
        </nav>
      </header>

      <section className="px-6 py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.25em] text-orange-500">
              Client Lead Management
            </p>

            <h2 className="mt-5 text-5xl font-black leading-tight text-[#2e1065] md:text-7xl">
              Turn enquiries into
              <span className="block text-orange-500">real customers.</span>
            </h2>

            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600">
              LeadFlow helps freelancers, agencies, startups, and local
              businesses store leads, schedule follow-ups, track conversions,
              and manage customer relationships securely.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/register"
                className="flex items-center justify-center gap-2 rounded-2xl bg-[#7c3aed] px-7 py-4 font-black text-white shadow-lg shadow-purple-200 transition hover:-translate-y-0.5 hover:bg-[#6d28d9]"
              >
                Create Business Account
                <ArrowRight size={20} />
              </Link>

              <Link
                href="/login"
                className="rounded-2xl border border-orange-200 bg-white px-7 py-4 text-center font-black text-orange-600 transition hover:bg-orange-50"
              >
                Existing Business Login
              </Link>
            </div>

            <div className="mt-9 space-y-3">
              {[
                "No technical knowledge required",
                "Secure business dashboard",
                "Real-time Firebase database",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 font-semibold text-slate-600"
                >
                  <CheckCircle2 size={20} className="text-emerald-500" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2.5rem] bg-[#2e1065] p-8 text-white shadow-2xl">
            <p className="text-sm font-black uppercase tracking-widest text-orange-300">
              Business Overview
            </p>

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              {[
                ["Total Leads", "148"],
                ["New Leads", "24"],
                ["Contacted", "89"],
                ["Converted", "35"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-3xl bg-white/10 p-6 backdrop-blur"
                >
                  <p className="text-sm text-purple-100">{label}</p>
                  <p className="mt-3 text-4xl font-black">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="font-black uppercase tracking-widest text-orange-500">
              Everything in one place
            </p>

            <h2 className="mt-3 text-4xl font-black text-[#2e1065]">
              Built for growing businesses
            </h2>
          </div>

          <div className="mt-14 grid gap-7 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="rounded-[2rem] border border-orange-100 bg-[#fff7ed] p-7"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500 text-white">
                    <Icon size={27} />
                  </div>

                  <h3 className="mt-6 text-xl font-black text-[#3b0764]">
                    {feature.title}
                  </h3>

                  <p className="mt-3 leading-7 text-slate-600">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}