"use client";

import { chartTooltipProps } from "@/lib/chartTheme";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

export default function MonthlyBarChart({ salary, totalSpend, savings }: any) {
  const data = [
    { name: "Salary", value: Number(salary) },
    { name: "Spend", value: Number(totalSpend) },
    { name: "Savings", value: Number(savings) },
  ];

  return (
    <div className="w-full min-h-[220px] sm:min-h-[260px] lg:min-h-[300px]">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} barSize={32}>
          <CartesianGrid
            strokeDasharray="2 2"
            stroke="#334155"
            vertical={false}
          />

          <XAxis
            dataKey="name"
            tick={{ fill: "#cbd5f5", fontSize: 12 }}
            axisLine={{ stroke: "#475569" }}
            tickLine={false}
          />

          <YAxis
            tick={{ fill: "#94a3b8", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />

          <Tooltip {...chartTooltipProps} />

          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#818cf8" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0.55} />
            </linearGradient>
          </defs>

          <Bar
            dataKey="value"
            fill="url(#barGradient)"
            radius={[6, 6, 0, 0]}
            animationDuration={700}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
