"use client";

import DashboardLayout from "@/components/DashboardLayout";
import Link from "next/link";

export default function SeniorDashboard() {
  return (
    <DashboardLayout allowedRoles={["senior_worker"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-black">Senior Worker Dashboard</h1>
          <p className="text-black mt-1">Oversee customers and view reports.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Link href="/dashboard/customers" className="flex items-center gap-3 p-6 rounded-2xl bg-white/60 backdrop-blur-3xl border border-white/80 shadow-[0_12px_40px_rgba(0,0,0,0.05)] border border-white/80 hover:border-purple-300 hover:shadow-[0_12px_40px_rgba(0,0,0,0.05)] transition">
            <div className="w-12 h-12 flex items-center justify-center bg-purple-100 text-black rounded-xl font-display text-2xl">👥</div>
            <div>
              <div className="font-semibold text-black">Customers</div>
              <div className="text-sm text-black">View all customers</div>
            </div>
          </Link>
          <Link href="/dashboard/reports" className="flex items-center gap-3 p-6 rounded-2xl bg-white/60 backdrop-blur-3xl border border-white/80 shadow-[0_12px_40px_rgba(0,0,0,0.05)] border border-white/80 hover:border-purple-300 hover:shadow-[0_12px_40px_rgba(0,0,0,0.05)] transition">
            <div className="w-12 h-12 flex items-center justify-center bg-blue-100 text-black rounded-xl font-display text-2xl">📊</div>
            <div>
              <div className="font-semibold text-black">Reports</div>
              <div className="text-sm text-black">View customer reports</div>
            </div>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
