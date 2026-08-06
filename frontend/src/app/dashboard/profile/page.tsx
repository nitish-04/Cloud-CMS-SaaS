"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { api, API_ENDPOINTS } from "@/lib/api";
import { Store, User, Mail, Shield, Save, CheckCircle2 } from "lucide-react";

export default function ShopProfilePage() {
  const [shop, setShop] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const fetchShop = async () => {
    try {
      setLoading(true);
      const response = await api.get('/tenants/my-shop/');
      if (response.data) {
        setShop(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch shop details", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShop();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const response = await api.put('/tenants/my-shop/', { name: shop.name });
      if (response.data) {
        setMessage("Shop profile updated successfully!");
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (err) {
       console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <DashboardLayout allowedRoles={["owner", "admin"]}><div className="p-20 text-center animate-pulse font-black text-black">LOADING PROFILE...</div></DashboardLayout>;

  return (
    <DashboardLayout allowedRoles={["owner", "admin"]}>
      <div className="max-w-2xl mx-auto space-y-8 pb-20">
        <div>
          <h1 className="font-display text-3xl font-black text-black tracking-tighter flex items-center gap-4">
            <Store className="text-black" size={32} /> Shop Profile
          </h1>
          <p className="text-black mt-2 font-medium">Manage your shop identity and public details.</p>
        </div>

        {message && (
            <div className="p-4 bg-white/40 text-black border border-emerald-100 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                <CheckCircle2 size={20} />
                <span className="font-bold text-sm">{message}</span>
            </div>
        )}

        <form onSubmit={handleUpdate} className="bg-white/60 backdrop-blur-3xl border border-white/80 rounded-[40px] shadow-xl border border-white/80 overflow-hidden">
           <div className="p-10 space-y-8">
              <div className="grid grid-cols-1 gap-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-black uppercase tracking-widest ml-1">Shop Display Name</label>
                    <div className="relative">
                       <Store className="absolute left-4 top-1/2 -translate-y-1/2 text-black" size={18} />
                       <input 
                         type="text" 
                         className="w-full pl-12 pr-4 py-4 bg-white/40 border border-gray-300 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-black outline-none transition-all focus:border-black focus:ring-black"
                         value={shop?.name || ""}
                         onChange={(e) => setShop({...shop, name: e.target.value})}
                         required
                       />
                    </div>
                 </div>

                 <div className="space-y-2 opacity-60 cursor-not-allowed">
                    <label className="text-[10px] font-black text-black uppercase tracking-widest ml-1">Shop Slug (URL Identifier)</label>
                    <div className="relative">
                       <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-black" size={18} />
                       <input 
                         type="text" 
                         className="w-full pl-12 pr-4 py-4 bg-gray-100 border border-gray-300 rounded-2xl text-sm font-bold cursor-not-allowed focus:border-black focus:ring-black"
                         value={shop?.slug || ""}
                         readOnly
                       />
                    </div>
                    <p className="text-[9px] text-black font-bold ml-1 uppercase">Slug cannot be changed after creation.</p>
                 </div>
              </div>

              <div className="h-px bg-white/40"></div>

              <div className="flex items-center gap-4 bg-white/40/50 p-6 rounded-3xl border border-blue-100/50">
                 <div className="w-12 h-12 rounded-2xl bg-black flex items-center justify-center text-white shadow-lg shadow-blue-200"><User size={24} /></div>
                 <div>
                    <h4 className="font-black text-black tracking-tighter">Owner Verification</h4>
                    <p className="text-[11px] text-black font-medium italic">Managed by Platform Administrator</p>
                 </div>
              </div>
           </div>

           <div className="bg-white/40 p-6 flex justify-end">
              <button 
                type="submit"
                disabled={saving}
                className="px-8 py-4 bg-black text-white rounded-2xl text-xs font-black uppercase tracking-widest flex items-center gap-3 hover:bg-black disabled:opacity-50 transition-all shadow-lg shadow-slate-200"
              >
                {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Save size={16} />}
                {saving ? "Saving..." : "Update Shop Profile"}
              </button>
           </div>
        </form>

        <div className="bg-white/40 rounded-[32px] p-8 border border-rose-100">
           <h4 className="font-black text-black uppercase tracking-tighter text-sm mb-2">Danger Zone</h4>
           <p className="text-black text-xs font-medium leading-relaxed mb-6">
              Closing your shop will permanently delete all subscriber data, invoices, and collection records. This action cannot be undone.
           </p>
           <button className="px-6 py-3 bg-black text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-900 transition-colors">
              Request Shop Deletion
           </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
