"use client";

import { CHART_COLORS, chartTooltipProps } from "@/lib/chartTheme";
import { PieChart, Pie, Tooltip, ResponsiveContainer, Label } from "recharts";

export default function CategoryPieChart({ categoryTotals }: any) {
  const data = Object.entries(categoryTotals).map(([name, value], i) => ({
    name,
    value: Number(value),
    fill: CHART_COLORS[i % CHART_COLORS.length],
    stroke: "#020617",
    strokeWidth: 2,
  }));

  if (!data.length) return null;

  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="flex flex-col items-center w-full">
      <div className="w-52 h-52 sm:w-56 sm:h-56 min-h-[220px]">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius="58%"
              outerRadius="78%"
              paddingAngle={3}
              isAnimationActive
            >
              <Label
                value={`₹${total}`}
                position="center"
                className="fill-foreground text-lg font-semibold"
              />
            </Pie>

            <Tooltip
              {...chartTooltipProps}
              formatter={(value, name) => [`₹${value ?? 0}`, name]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm w-full max-h-40 overflow-y-auto pr-1">
        {data.map((entry, index) => (
          <div
            key={index}
            className="flex items-center gap-2 text-foreground/80"
          >
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
            />
            <span className="wrap-break-words">
              {entry.name}: ₹{entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
