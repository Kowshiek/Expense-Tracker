import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

const COLORS = ["#c9a227", "#b6552c", "#6f8a6f", "#7f9bb0", "#a879b0", "#c98f4d", "#7a7a5c", "#9c6b4f"];

const formatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function ExpenseChart({ data }) {
  if (!data || data.length === 0) {
    return <div className="empty-state">Add entries to see your spending breakdown.</div>;
  }

  const chartData = data.map((d) => ({ name: d._id, value: d.total }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={chartData}
          dataKey="value"
          nameKey="name"
          innerRadius={55}
          outerRadius={90}
          paddingAngle={2}
        >
          {chartData.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="var(--ink-2)" strokeWidth={2} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value) => formatter.format(value)}
          contentStyle={{ background: "#1b2329", border: "1px solid rgba(236,230,214,0.14)", borderRadius: 4, fontSize: 12 }}
        />
        <Legend wrapperStyle={{ fontSize: 12, color: "#9aa39a" }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
