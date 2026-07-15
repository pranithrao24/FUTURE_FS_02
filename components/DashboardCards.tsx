type DashboardCardsProps = {
  total: number;
  newLeads: number;
  contacted: number;
  converted: number;
};

export default function DashboardCards({
  total,
  newLeads,
  contacted,
  converted,
}: DashboardCardsProps) {
  const cards = [
    {
      title: "Total Leads",
      value: total,
      icon: "👥",
      bg: "from-violet-600 to-purple-700",
    },
    {
      title: "New Leads",
      value: newLeads,
      icon: "🆕",
      bg: "from-orange-400 to-orange-500",
    },
    {
      title: "Contacted",
      value: contacted,
      icon: "📞",
      bg: "from-sky-500 to-cyan-500",
    },
    {
      title: "Converted",
      value: converted,
      icon: "✅",
      bg: "from-emerald-500 to-green-600",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.title}
          className={`overflow-hidden rounded-[28px] bg-gradient-to-br ${card.bg} p-6 text-white shadow-xl transition duration-300 hover:-translate-y-2 hover:shadow-2xl`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-white/80">
                {card.title}
              </p>

              <h2 className="mt-4 text-5xl font-black">
                {card.value}
              </h2>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-3xl backdrop-blur-sm">
              {card.icon}
            </div>
          </div>

          <div className="mt-8 h-2 rounded-full bg-white/20">
            <div className="h-2 w-2/3 rounded-full bg-white" />
          </div>
        </div>
      ))}
    </div>
  );
}