"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type Profile = {
  name: string;
  salary: number;
  goalAmount: number;
  goalYear: number;
};

export default function ProfileClient({
  initialProfile,
}: {
  initialProfile: Profile;
}) {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: initialProfile.name ?? "",
    salary: initialProfile.salary?.toString() ?? "",
    goalAmount: initialProfile.goalAmount?.toString() ?? "",
    goalYear: initialProfile.goalYear?.toString() ?? "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;

    setLoading(true);

    const payload: any = {};
    if (form.name.trim()) payload.name = form.name.trim();
    if (form.salary !== "") payload.salary = Number(form.salary);
    if (form.goalAmount !== "") payload.goalAmount = Number(form.goalAmount);
    if (form.goalYear !== "") payload.goalYear = Number(form.goalYear);

    const res = await fetch("/api/profile/update", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "Failed to update profile");
      setLoading(false);
      return;
    }

    toast.success("Profile updated successfully");
    setLoading(false);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Card className="mx-auto max-w-xl p-6 space-y-5 shadow-lg shadow-indigo-500/10">
        <h1 className="text-xl font-semibold text-center text-white">Profile Settings</h1>
        <p className="text-sm text-center text-white/60">
          Update your details to get personalize insights
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm mb-1 text-white/70">
              Full Name
            </label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
            />
          </div>

          <div>
            <label className="block text-sm mb-1 text-white/70">
              Monthly Salary
            </label>
            <Input
              type="number"
              value={form.salary}
              onChange={(e) => setForm({ ...form, salary: e.target.value })}
              placeholder="e.g. 50000"
            />
          </div>

          <div>
            <label className="block text-sm mb-1 text-white/70">
              Savings Goal Amount
            </label>
            <Input
              type="number"
              value={form.goalAmount}
              onChange={(e) => setForm({ ...form, goalAmount: e.target.value })}
              placeholder="e.g. 300000"
            />
          </div>

          <div>
            <label className="block text-sm mb-1 text-white/70">
              Target Year
            </label>
            <Input
              type="number"
              value={form.goalYear}
              onChange={(e) => setForm({ ...form, goalYear: e.target.value })}
              placeholder="e.g. 2026"
            />
          </div>

          <Button disabled={loading} className="w-full font-medium">
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
