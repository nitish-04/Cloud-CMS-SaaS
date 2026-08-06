"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { api, API_ENDPOINTS } from "@/lib/api";
import { AlertCircle, Calendar, User, IndianRupee, ArrowRight, Search, Hash, Phone, CreditCard, Wallet } from "lucide-react";
import Link from "next/link";

export default function CollectionDuePage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function fetchDue() {
      try {
        setLoading(true);
        // Due = Invoices that are Pending
        const response = await api.get(API_ENDPOINTS.BILLING.COLLECTIONS_OUTSTANDING);
        if (response.data) setData(response.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchDue();
  }, []);

  const filteredData = data.filter(item => 
    item.customers?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    item.customers?.customer_id?.toLowerCase().includes(search.toLowerCase()) ||
    item.customers?.card_number?.includes(search)
  );

  return (
    <DashboardLayout allowedRoles={["owner"]}>
      <div className="space-y-6 pb-20">
        <div>
          <h1 className="font-display text-3xl font-black text-black tracking-tighter flex items-center gap-3">
             <AlertCircle className="text-black" size={32} /> Collection Due
          </h1>
          <p className="text-black mt-1 font-medium text-sm italic">Immediate attention required: Pending bills and unpaid recharges.</p>
        </div>

        {/* Search Bar */}
        <div className="bg-white/60 backdrop-blur-3xl border border-white/80 p-4 rounded-[32px] shadow-[0_12px_40px_rgba(0,0,0,0.05)] border border-white/80 flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-black" size={20} />
            <input 
              type="text" 
              placeholder="Search by name, ID or card number..." 
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/40 border-none focus:ring-2 focus:ring-black font-bold text-black transition-all outline-none border border-gray-300 focus:border-black focus:ring-black"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="hidden md:flex bg-white/40 text-black px-6 py-4 rounded-2xl items-center gap-3 border border-rose-100/50">
             <Wallet size={20} />
             <div className="flex flex-col">
                <span className="text-[9px] font-black uppercase tracking-widest leading-none">Total Due</span>
                <span className="text-lg font-black tracking-tighter">₹{filteredData.reduce((sum, i) => sum + i.total_amount, 0).toLocaleString()}</span>
             </div>
          </div>
        </div>

        <div className="bg-white/60 backdrop-blur-3xl border border-white/80 rounded-[40px] shadow-xl border border-white/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/40/50 border-b border-white/80">
                  <th className="px-8 py-5 text-[10px] font-black text-black uppercase tracking-widest">Subscriber</th>
                  <th className="px-8 py-5 text-[10px] font-black text-black uppercase tracking-widest">Bill Details</th>
                  <th className="px-8 py-5 text-[10px] font-black text-black uppercase tracking-widest">Amount Due</th>
                  <th className="px-8 py-5 text-[10px] font-black text-black uppercase tracking-widest text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  [1,2,3].map(i => <tr key={i} className="animate-pulse"><td colSpan={4} className="px-8 py-10 h-24 bg-white/40/10"></td></tr>)
                ) : filteredData.length === 0 ? (
                  <tr><td colSpan={4} className="px-8 py-20 text-center font-bold text-black uppercase tracking-widest">No outstanding collections found.</td></tr>
                ) : filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-white/40/30 transition-colors group">
                    <td className="px-8 py-6">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-white/40 flex items-center justify-center text-black font-black text-lg border border-rose-100/50">
                             {item.customers?.full_name?.charAt(0) || "?"}
                          </div>
                          <div>
                             <div className="text-base font-black text-black tracking-tighter">{item.customers?.full_name || "Unknown"}</div>
                             <div className="text-[10px] text-black font-bold uppercase tracking-widest flex items-center gap-2">
                                <Hash size={10}/> {item.customers?.customer_id} • <CreditCard size={10}/> {item.customers?.card_number}
                             </div>
                          </div>
                       </div>
                    </td>
                    <td className="px-8 py-6">
                       <div className="space-y-1">
                          <div className="text-xs font-black text-gray-800 uppercase tracking-tighter">{item.billing_cycle}</div>
                          <div className="text-[10px] text-black font-medium flex items-center gap-1.5">
                             <Calendar size={12} className="text-black" /> Due: {new Date(item.due_date).toLocaleDateString()}
                          </div>
                          <div className="text-[9px] font-black text-black uppercase tracking-widest">Ref: {item.invoice_number}</div>
                       </div>
                    </td>
                    <td className="px-8 py-6">
                       <div className="font-display text-2xl font-black text-black tracking-tighter">
                          ₹{item.total_amount?.toLocaleString() || "0"}
                       </div>
                       <div className="text-[9px] text-black font-bold uppercase italic">Immediate Payment Pending</div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <Link 
                        href={`/dashboard/customers/${item.customers?.id}?settle=true`}
                        className="inline-flex items-center gap-2 bg-black text-white text-[10px] font-black uppercase tracking-widest px-6 py-3 rounded-2xl hover:bg-black transition-all shadow-lg shadow-slate-200"
                      >
                        Settle Payment <ArrowRight size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
