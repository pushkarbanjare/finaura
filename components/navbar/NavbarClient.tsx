"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

type NavItem = {
  label: string;
  href: string;
};

export default function NavbarClient({ navItems }: { navItems: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  async function handleLogout() {
    await fetch("/api/auth/logout", {
      method: "POST",
    });

    router.replace("/auth");
    router.refresh();
  }

  return (
    <>
      {/* Desktop logout */}
      <Button variant="secondary" className="hidden md:block" onClick={handleLogout}>
        Logout
      </Button>

      {/* Mobile toggle */}
      <button
        onClick={() => setOpen((p) => !p)}
        aria-label={open ? "Close menu" : "Open menu"}
        className="md:hidden text-foreground/80 hover:text-foreground transition"
      >
        {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Mobile menu */}
      {open && (
        <div className="absolute top-full left-0 w-full border-b border-surface-border bg-popover shadow-xl px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`text-sm hover:text-foreground ${
                  pathname === item.href
                    ? "font-medium text-foreground"
                    : "text-foreground/70"
                }`}
              >
                {item.label}
              </Link>
            ))}

            <Button variant="secondary" className="w-full" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
