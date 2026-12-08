"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function AuthForm() {
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;

    if (mode === "signup" && password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);

    const url = mode === "login" ? "/api/auth/login" : "/api/auth/signup";

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Something went wrong");
        return;
      }

      if (mode === "login") {
        router.replace("/dashboard");
        router.refresh();
      } else {
        setMode("login");
        toast.success("Signup successful. Please login.");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-sm p-6 shadow-lg shadow-indigo-500/10">
      <h1 className="font-heading text-2xl text-center mb-6 font-semibold text-white">
        {mode === "login" ? "Login to Finaura" : "Create Your Account"}
      </h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="email" className="block text-sm text-white/70 mb-1">Email</label>
          <Input id="email" type="email" value={email} required onChange={(e) => setEmail(e.target.value)} />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm text-white/70 mb-1">Password</label>
          <Input type="password" value={password} required onChange={(e) => setPassword(e.target.value)} />
        </div>

        <Button disabled={loading} type="submit" className="mt-2">
          {loading ? "Please wait..." : mode === "login" ? "Login" : "Signup"}
        </Button>
      </form>

      <Button
        variant="secondary"
        type="button"
        className="mt-3 w-full border-dashed"
        onClick={() => {
          setEmail("test@mail.com");
          setPassword("123456");
          setMode("login");
        }}
      >
        Login as Demo User
      </Button>

      <button
        onClick={() => {
          setMode(mode === "login" ? "signup" : "login");
        }}
        className="mt-4 w-full text-center text-sm text-white/60 hover:text-indigo-400 transition"
      >
        Switch to {mode === "login" ? "SIGNUP" : "LOGIN"}
      </button>
    </Card>
  );
}
