"use client";

import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatInr } from "@/lib/format";

/** Dashboard: money in (area) against money out (dashed line), by month. */
export default function CashTrendChart({ data }: { data: { month: string; revenue: number; target: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1565c0" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#1565c0" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
        <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
        <YAxis
          tick={{ fontSize: 12 }}
          tickLine={false}
          axisLine={false}
          width={56}
          tickFormatter={formatInr}
        />
        <Tooltip
          cursor={{ stroke: "var(--border)" }}
          contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: "var(--border)" }}
          formatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`}
        />
        <Area type="monotone" dataKey="revenue" stroke="#1565c0" strokeWidth={2} fill="url(#revenueFill)" />
        <Line type="monotone" dataKey="target" stroke="#ef4444" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
