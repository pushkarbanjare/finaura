"use client";

import { useState } from "react";
import { toast } from "sonner";
import MonthlyBarChart from "@/components/charts/BarChart";
import CategoryPieChart from "@/components/charts/PieChart";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

type Props = {
  userName: string;
  goalAmount: number | null;
  goalYear: number | null;
  initialMonth: number;
  initialYear: number;
  initialSummary: any;
  initialInsights: string[];
};

export default function DashboardClient({
  userName,
  goalAmount,
  initialMonth,
  initialYear,
  initialSummary,
  initialInsights,
}: Props) {
  const [month, setMonth] = useState(initialMonth);
  const [year, setYear] = useState(initialYear);
  const [summary, setSummary] = useState(initialSummary);
  const [insights, setInsights] = useState(initialInsights);
  const [loading, setLoading] = useState(false);

  async function applyFilter() {
    setLoading(true);

    try {
      const res = await fetch(`/api/dashboard?month=${month}&year=${year}`);
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to load dashboard data");
        return;
      }

      setSummary(data);
      setInsights(data.insights ?? []);
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const hasData = summary?.totalSpend > 0;
  const isGoalComplete = !!goalAmount && summary?.cumulativeSavings >= goalAmount;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 space-y-4">
      {/* Header */}
      <h1 className="text-2xl font-semibold pt-4 text-white">
        Hi {userName || "there"}
      </h1>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row flex-wrap gap-3 text-sm">
        <select
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
          className="rounded-md border border-foreground/20 bg-background px-3 py-2 w-full sm:w-auto"
        >
          {Array.from({ length: 12 }).map((_, i) => (
            <option key={i} value={i}>
              {new Date(0, i).toLocaleString("default", { month: "long" })}
            </option>
          ))}
        </select>

        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="rounded-md border border-foreground/20 bg-background px-3 py-2 w-full sm:w-auto"
        >
          {[2024, 2025, 2026].map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>

        <Button onClick={applyFilter} disabled={loading}>
          {loading ? "Loading..." : "Apply"}
        </Button>
      </div>

      {!hasData ? (
        <p className="text-center text-foreground/50 p-10">
          No expenses found for this period.
        </p>
      ) : (
        <>
          {/* charts */}
          <div className="flex flex-col lg:flex-row gap-6">
            <Card className="min-h-80 lg:h-80 flex-1 p-4 shadow-lg shadow-indigo-500/10 overflow-y-auto">
              <CategoryPieChart categoryTotals={summary.categoryTotals} />
            </Card>

            <Card className="min-h-80 lg:h-80 flex-1 p-4 shadow-lg shadow-indigo-500/10">
              <MonthlyBarChart
                salary={summary.salary}
                totalSpend={summary.totalSpend}
                savings={summary.savings}
              />
            </Card>
          </div>

          {/* summary & insights */}
          <div className="flex flex-col lg:flex-row gap-6">
            <Card className="flex-1 p-4 shadow-lg shadow-indigo-500/10">
              <h2 className="text-lg font-semibold mb-3 text-white">Summary</h2>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-foreground/70">Salary</span>
                  <span>₹{summary.salary}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground/70">Total Spend</span>
                  <span>₹{summary.totalSpend}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Savings</span>
                  <span>₹{summary.savings}</span>
                </div>
              </div>

              {goalAmount && summary.cumulativeSavings >= 0 && (
                <div className="mt-4">
                  <p className="text-sm mb-1">
                    Goal Progress: ₹{summary.cumulativeSavings} / ₹{goalAmount}
                  </p>
                  <div className="h-2 w-full rounded-full bg-foreground/10">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isGoalComplete ? "bg-green-500" : "bg-accent"
                      }`}
                      style={{
                        width: `${Math.min(
                          (summary.cumulativeSavings / goalAmount) * 100,
                          100,
                        )}%`,
                      }}
                    />
                  </div>
                  {isGoalComplete && (
                    <p className="text-xs text-green-400 mt-1">
                      Goal accomplished!
                    </p>
                  )}
                </div>
              )}
            </Card>

            <Card className="flex-1 p-4 shadow-lg shadow-indigo-500/10">
              <h2 className="text-lg font-semibold mb-3 text-white">
                Insights
              </h2>
              {insights.length ? (
                insights.map((line, i) => (
                  <p key={i} className="text-sm text-foreground/80">
                    {line}
                  </p>
                ))
              ) : (
                <p className="text-sm text-foreground/50">
                  No insights available.
                </p>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
