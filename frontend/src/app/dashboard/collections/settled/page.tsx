"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { api, API_ENDPOINTS } from "@/lib/api";
import { CheckCircle, Calendar, User, IndianRupee } from "lucide-react";

export default function SettledCollectionsPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSettled() {
      try {
        setLoading(true);
        // Settled = Invoices that are fully cleared
        const response = await api.get(API_ENDPOINTS.BILLING.COLLECTIONS_SETTLED);
        if (response.data) setData(response.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchSettled();
  }, []);

  return (
    <DashboardLayout allowedRoles={["owner"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-black">Settled Collections</h1>
          <p className="text-black text-sm">List of all successfully processed payments.</p>
        </div>

        <div className="bg-white/60 backdrop-blur-3xl border border-white/80 rounded-3xl shadow-[0_12px_40px_rgba(0,0,0,0.05)] border border-white/80 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/40 border-b border-white/80">
                <th className="px-6 py-4 text-xs font-bold text-black uppercase">Customer ID</th>
                <th className="px-6 py-4 text-xs font-bold text-black uppercase">Amount</th>
                <th className="px-6 py-4 text-xs font-bold text-black uppercase">Method</th>
                <th className="px-6 py-4 text-xs font-bold text-black uppercase">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-black uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan={5} className="text-center py-10 animate-pulse">Loading...</td></tr>
              ) : data.map((item) => (
                <tr key={item.id} className="hover:bg-white/40/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-black">{item.customers?.full_name || "Unknown"}</div>
                    <div className="text-[10px] text-black font-black uppercase tracking-widest">{item.customers?.card_number || item.customer_id}</div>
                  </td>
                  <td className="px-6 py-4 font-black text-black">₹{item.amount?.toLocaleString() || "0"}</td>
                  <td className="px-6 py-4 text-sm text-black font-medium">{item.payment_method}</td>
                  <td className="px-6 py-4 text-xs text-black font-bold">{item.payment_date ? new Date(item.payment_date).toLocaleDateString() : "N/A"}</td>
                  <td className="px-6 py-4">
                    <span className="flex items-center gap-1 text-black text-[10px] font-black uppercase bg-white/40 px-3 py-1.5 rounded-xl w-fit border border-emerald-100/50 shadow-[0_12px_40px_rgba(0,0,0,0.05)]">
                      <CheckCircle size={12} /> Settled
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
