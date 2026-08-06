"use client";

import DashboardLayout from "@/components/DashboardLayout";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchMe, User } from "@/lib/auth";

export default function WorkerDashboard() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    fetchMe().then(setUser);
  }, []);

  return (
    <DashboardLayout allowedRoles={["worker"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-black">Worker Dashboard</h1>
          <p className="text-black mt-1">Welcome back, {user?.full_name || "Agent"}.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Link href="/dashboard/customers" className="flex items-center gap-3 p-6 rounded-2xl bg-white/60 backdrop-blur-3xl border border-white/80 shadow-[0_12px_40px_rgba(0,0,0,0.05)] border border-white/80 hover:border-green-300 hover:shadow-[0_12px_40px_rgba(0,0,0,0.05)] transition">
            <div className="w-12 h-12 flex items-center justify-center bg-green-100 text-green-600 rounded-xl font-display text-2xl">🔍</div>
            <div>
              <div className="font-semibold text-black">Find Customers</div>
              <div className="text-sm text-black">Search and update</div>
            </div>
          </Link>
          <Link href="/dashboard/payments/new" className="flex items-center gap-3 p-6 rounded-2xl bg-white/60 backdrop-blur-3xl border border-white/80 shadow-[0_12px_40px_rgba(0,0,0,0.05)] border border-white/80 hover:border-green-300 hover:shadow-[0_12px_40px_rgba(0,0,0,0.05)] transition">
            <div className="w-12 h-12 flex items-center justify-center bg-emerald-100 text-black rounded-xl font-display text-2xl">💵</div>
            <div>
              <div className="font-semibold text-black">Record Payment</div>
              <div className="text-sm text-black">Log a new payment</div>
            </div>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
