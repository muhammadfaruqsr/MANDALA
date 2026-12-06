const COLOR_MAP = {
  navy: "bg-navy text-white",
  sage: "bg-sage text-white",
  blue: "bg-blue text-white",
  gold: "bg-gold text-navy",
};

export default function StatCard({ label, value, color = "navy" }) {
  return (
    <div className="bg-white rounded-xl2 shadow-soft p-4 flex flex-col gap-2">
      <span className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold ${COLOR_MAP[color]}`}>
        {String(value).slice(0, 3)}
      </span>
      <div>
        <div className="text-2xl font-semibold text-navy">{value}</div>
        <div className="text-xs text-blue">{label}</div>
      </div>
    </div>
  );
}
