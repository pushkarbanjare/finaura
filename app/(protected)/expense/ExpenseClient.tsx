"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { Receipt } from "lucide-react";

type Expense = {
  _id: string;
  amount: number;
  item: string;
  merchant?: string;
  notes?: string;
  date?: string;
  category: string;
  status?: string;
};

export default function ExpenseClient({
  initialExpenses,
}: {
  initialExpenses: Expense[];
}) {
  const [expenses, setExpenses] = useState(initialExpenses);

  // add form
  const [amount, setAmount] = useState("");
  const [item, setItem] = useState("");
  const [merchant, setMerchant] = useState("");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(false);

  // edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    amount: "",
    item: "",
    merchant: "",
    notes: "",
    date: "",
  });

  async function reload() {
    const res = await fetch("/api/expense/list");
    const data = await res.json();
    setExpenses(data.expenses ?? []);
  }

  useEffect(() => {
    const hasPending = expenses.some((exp) => exp.status === "PENDING");
    if (!hasPending) return;

    const interval = setInterval(() => {
      reload();
    }, 3000);

    return () => clearInterval(interval);
  }, [expenses]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();

    if (!amount || Number(amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (!item.trim()) {
      toast.error("Please enter an item name");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/expense/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(amount),
          item: item.trim(),
          merchant: merchant || undefined,
          notes: notes || undefined,
          date: date || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to add expense");
        return;
      }

      setAmount("");
      setItem("");
      setMerchant("");
      setNotes("");
      setDate("");

      toast.success("Expense added successfully");
      reload();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    await fetch("/api/expense/delete", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expenseId: id }),
    });
    reload();
  }

  function startEdit(exp: Expense) {
    setEditingId(exp._id);
    setEditForm({
      amount: exp.amount.toString(),
      item: exp.item,
      merchant: exp.merchant ?? "",
      notes: exp.notes ?? "",
      date: exp.date?.slice(0, 10) ?? "",
    });
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editingId) return;

    const payload: any = { expenseId: editingId };

    if (editForm.amount) payload.amount = Number(editForm.amount);
    if (editForm.item.trim()) payload.item = editForm.item.trim();
    if (editForm.merchant.trim()) payload.merchant = editForm.merchant.trim();
    if (editForm.notes.trim()) payload.notes = editForm.notes.trim();
    if (editForm.date) payload.date = editForm.date;

    const res = await fetch("/api/expense/update", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setEditingId(null);
      reload();
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5">
        {/* add expense form */}
        <Card className="p-5 shadow-lg shadow-indigo-500/10">
          <h2 className="text-lg font-semibold mb-4 text-white">Add Expense</h2>

          <form
            onSubmit={handleAdd}
            className="flex flex-col gap-3 text-sm pt-3"
          >
            <Input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount" />
            <Input value={item} onChange={(e) => setItem(e.target.value)} placeholder="Item" />
            <Input value={merchant} onChange={(e) => setMerchant(e.target.value)} placeholder="Merchant (optional)" />
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes (optional)" />
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />

            <Button disabled={loading}>{loading ? "Adding..." : "Add Expense"}</Button>
          </form>
        </Card>

        {/* expense list */}
        <Card className="md:col-span-2 p-5 flex flex-col shadow-lg shadow-indigo-500/10">
          <h2 className="text-lg font-semibold mb-4 text-white">
            Your Expenses
          </h2>

          <div className="flex-1 max-h-[520px] overflow-y-auto pr-2 divide-y divide-surface-border">
            {expenses.length === 0 ? (
              <EmptyState
                icon={Receipt}
                title="No expenses found yet"
                description="Add your first expense to see it here."
              />
            ) : (
              expenses.map((exp) => (
                <div key={exp._id} className="py-4 first:pt-0">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <p className="text-base font-medium text-foreground">
                        ₹{exp.amount} · {exp.item}
                      </p>
                      <p className="text-xs text-foreground/60 mt-1">
                        {exp.category}
                        {exp.status === "PENDING" && (
                          <span className="text-accent-foreground"> · categorizing…</span>
                        )}
                        {exp.date && ` · ${exp.date.slice(0, 10)}`}
                      </p>
                    </div>

                    <div className="flex gap-2 text-xs">
                      <Button variant="secondary" className="px-2 py-1 text-xs" onClick={() => startEdit(exp)}>
                        Edit
                      </Button>
                      <Button variant="danger" className="px-2 py-1 text-xs" onClick={() => handleDelete(exp._id)}>
                        Delete
                      </Button>
                    </div>
                  </div>

                  {editingId === exp._id && (
                    <form
                      onSubmit={handleUpdate}
                      className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm"
                    >
                      <Input
                        value={editForm.amount}
                        onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                        placeholder="Amount"
                      />
                      <Input
                        value={editForm.item}
                        onChange={(e) => setEditForm({ ...editForm, item: e.target.value })}
                        placeholder="Item"
                      />
                      <Input
                        value={editForm.merchant}
                        onChange={(e) => setEditForm({ ...editForm, merchant: e.target.value })}
                        placeholder="Merchant"
                      />
                      <Input
                        value={editForm.notes}
                        onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                        placeholder="Notes"
                      />
                      <Input
                        type="date"
                        value={editForm.date}
                        onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                      />

                      <Button className="sm:col-span-2 mt-1">Save Changes</Button>
                    </form>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
