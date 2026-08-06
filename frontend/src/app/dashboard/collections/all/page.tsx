"use client";
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { api, API_ENDPOINTS } from "@/lib/api";
import Link from "next/link";
import { 
  Search, 
  Filter, 
  Plus, 
  FileText, 
  MoreVertical, 
  Calendar, 
  User, 
  Phone, 
  Hash, 
  Box as BoxIcon,
  CreditCard,
  Wallet,
  TrendingUp
} from "lucide-react";

type CollectionItem = {
  id: string;
  amount: number;
  date: string;
  method: string;
  type: string;
  customer: {
    id: number;
    customer_id: string;
    full_name: string;
    phone_number: string;
    card_number: string;
    door_number: string;
  };
  invoice_status: string;
  ref: string;
};

export default function AllCollectionsPage() {
  const [activeTab, setActiveTab] = useState<"all" | "recharge" | "outstanding">("all");
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [metrics, setMetrics] = useState<any>(null);

  const fetchCollections = async () => {
    try {
      setLoading(true);
      const response = await api.get<CollectionItem[]>(API_ENDPOINTS.BILLING.COLLECTIONS_ALL, {
          params: { search }
      });
      if (response.data) {
        setCollections(response.data);
      }

      const mResponse = await api.get(API_ENDPOINTS.ANALYTICS.OWNER_METRICS);
      if (mResponse.data) {
        setMetrics(mResponse.data);
      }
    } catch (err) {
      console.error("Failed to fetch collections", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollections();
  }, [search]);

  // Tab filtering in frontend for instant speed
  const filteredCollections = collections.filter(item => {
      if (activeTab === 'all') return true;
      if (activeTab === 'recharge') return item.type === 'Payment';
      if (activeTab === 'outstanding') return item.type === 'Credit Recharge';
      return true;
  });

  return (
    <DashboardLayout allowedRoles={["owner"]}>
      <div className="space-y-6 pb-20">
        {/* Header */}
        <div className="flex justify-between items-center">
           <div>
             <h1 className="font-display text-3xl font-black text-black tracking-tighter flex items-center gap-3">
                <Wallet className="text-black" size={32} /> Ledger Feed
             </h1>
             <p className="text-black mt-1 font-medium text-sm italic">Live stream of cash collections and credit recharges.</p>
           </div>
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
        </div>

        {/* Tabs */}
        <div className="flex gap-2 p-1.5 bg-gray-100 rounded-[24px] w-fit border border-gray-200/50">
          <button 
            onClick={() => setActiveTab("all")}
            className={`px-8 py-3 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === "all" ? "bg-white/60 backdrop-blur-3xl border border-white/80 text-black shadow-[0_12px_40px_rgba(0,0,0,0.05)] scale-105" : "text-black hover:text-black"}`}
          >
            FEED (ALL)
          </button>
          <button 
            onClick={() => setActiveTab("recharge")}
            className={`px-8 py-3 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === "recharge" ? "bg-white/60 backdrop-blur-3xl border border-white/80 text-black shadow-[0_12px_40px_rgba(0,0,0,0.05)] scale-105" : "text-black hover:text-black"}`}
          >
            CASH RECHARGES
          </button>
          <button 
            onClick={() => setActiveTab("outstanding")}
            className={`px-8 py-3 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === "outstanding" ? "bg-white/60 backdrop-blur-3xl border border-white/80 text-black shadow-[0_12px_40px_rgba(0,0,0,0.05)] scale-105" : "text-black hover:text-black"}`}
          >
            CREDIT RECHARGES
          </button>
        </div>

        {/* Table */}
        <div className="bg-white/60 backdrop-blur-3xl border border-white/80 rounded-[40px] shadow-xl border border-white/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/40/50 border-b border-white/80">
                  <th className="px-8 py-5 text-[10px] font-black text-black uppercase tracking-widest">Subscriber Info</th>
                  <th className="px-8 py-5 text-[10px] font-black text-black uppercase tracking-widest">Entry Detail</th>
                  <th className="px-8 py-5 text-[10px] font-black text-black uppercase tracking-widest">Amount</th>
                  <th className="px-8 py-5 text-[10px] font-black text-black uppercase tracking-widest text-right">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                   [1,2,3].map(i => <tr key={i} className="animate-pulse"><td colSpan={4} className="px-8 py-10 h-24 bg-white/40/10"></td></tr>)
                ) : filteredCollections.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-8 py-20 text-center font-bold text-black">No matching entries found in this period.</td>
                  </tr>
                ) : (
                  filteredCollections.map((item) => (
                    <tr key={item.id} className="hover:bg-white/40/30 transition-colors group">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-black ${item.type === 'Payment' ? 'bg-white/40 text-black shadow-[0_12px_40px_rgba(0,0,0,0.05)] border border-emerald-100/50' : 'bg-white/40 text-black shadow-[0_12px_40px_rgba(0,0,0,0.05)] border border-rose-100/50'}`}>
                            {item.customer.full_name.charAt(0)}
                          </div>
                          <div>
                            <div className="text-base font-black text-black tracking-tighter">{item.customer.full_name}</div>
                            <div className="text-[10px] text-black font-bold uppercase tracking-widest flex items-center gap-2">
                               <Hash size={10}/> {item.customer.customer_id} • <CreditCard size={10}/> {item.customer.card_number}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                         <div className="space-y-1">
                            <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase ${item.type === 'Payment' ? 'bg-emerald-100 text-black' : 'bg-rose-100 text-black'}`}>
                               {item.type}
                            </span>
                            <div className="text-xs text-black font-bold flex items-center gap-1.5 mt-1">
                               <Calendar size={12} className="text-black" /> {new Date(item.date).toLocaleString()}
                            </div>
                            <div className="text-[10px] text-black font-medium">via {item.method}</div>
                         </div>
                      </td>
                      <td className="px-8 py-6">
                         <div>
                            <div className={`font-display text-xl font-black tracking-tighter ${item.type === 'Payment' ? 'text-black' : 'text-black'}`}>
                               ₹{item.amount.toLocaleString()}
                            </div>
                            <div className="text-[9px] text-black font-bold uppercase italic">{item.invoice_status === 'Paid' ? 'Fully Settled' : 'Unpaid (Due)'}</div>
                         </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="inline-flex flex-col items-end gap-2">
                            <div className="text-xs font-black text-black uppercase tracking-widest">{item.ref}</div>
                            {item.type === 'Credit Recharge' ? (
                                <Link 
                                    href={`/dashboard/customers/${item.customer.id}?settle=true`}
                                    className="bg-black text-white text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-xl hover:bg-black transition-all shadow-[0_12px_40px_rgba(0,0,0,0.05)]"
                                >
                                    Settle Bill
                                </Link>
                            ) : (
                                <Link 
                                    href={`/dashboard/customers/${item.customer.id}`}
                                    className="text-[9px] font-black text-black uppercase hover:underline"
                                >
                                    View Profile
                                </Link>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
