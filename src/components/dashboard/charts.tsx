"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatBDT } from "@/lib/format";

const PIE_COLORS = ["#C1502E", "#5B6B4A", "#E8A33D", "#7A3E52", "#8C7A63", "#B9A58C"];

export function RevenueChart({
  data,
  height = 260,
}: {
  data: Array<{ label: string; revenue: number; transactions: number }>;
  height?: number;
}) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(28,26,23,0.08)" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "#6B6357" }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "#6B6357" }}
            tickFormatter={(value: number) => `${Math.round(value / 1000)}k`}
          />
          <Tooltip
            cursor={{ fill: "rgba(193,80,46,0.06)" }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid rgba(28,26,23,0.12)",
              fontSize: 12,
              background: "#FFFCF6",
            }}
            formatter={(value: number, name: string) =>
              name === "revenue" ? [formatBDT(value), "Revenue"] : [value, "Transactions"]
            }
          />
          <Bar dataKey="revenue" fill="#C1502E" radius={[8, 8, 0, 0]} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusDonut({
  data,
  labels,
  height = 240,
}: {
  data: Array<{ _id: string; count: number }>;
  labels?: Record<string, string>;
  height?: number;
}) {
  const parsed = data.map((row) => ({
    name: labels?.[row._id] ?? row._id.replace(/_/g, " "),
    value: row.count,
  }));

  if (!parsed.length) {
    return (
      <div style={{ height }} className="flex items-center justify-center text-xs text-ink-muted">
        No booking data yet
      </div>
    );
  }

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={parsed}
            dataKey="value"
            nameKey="name"
            innerRadius="55%"
            outerRadius="82%"
            paddingAngle={3}
            strokeWidth={0}
          >
            {parsed.map((entry, index) => (
              <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid rgba(28,26,23,0.12)",
              fontSize: 12,
              background: "#FFFCF6",
            }}
          />
          <Legend wrapperStyle={{ fontSize: 11, textTransform: "capitalize" }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
