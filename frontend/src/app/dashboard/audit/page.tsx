"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { api, API_ENDPOINTS } from "@/lib/api";
import { History, User, Activity, Search, Filter, ShieldCheck, Clock } from "lucide-react";

interface AuditLog {
  id: number;
  created_at: string;
  action: string;
  resource: string;
  resource_id: string;
  details: any;
  user_profiles: {
    full_name: string;
    email: string;
  };
}

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("");

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const url = `${API_ENDPOINTS.AUDIT.LIST}?action=${actionFilter}`;
      const response = await api.get<AuditLog[]>(url);
      if (response.data) {
        setLogs(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch audit logs", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [actionFilter]);

  const filteredLogs = logs.filter(log => 
    log.user_profiles?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    log.action.toLowerCase().includes(search.toLowerCase()) ||
    log.resource_id?.includes(search)
  );

  return (
    <DashboardLayout allowedRoles={["owner", "admin"]}>
      <div className="space-y-6 max-w-6xl mx-auto pb-10">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="font-display text-2xl font-black text-black tracking-tighter flex items-center gap-3">
                <History className="text-black" size={28} /> Audit Trail
            </h1>
            <p className="text-black mt-1">Track every action taken by your staff and yourself.</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white/60 backdrop-blur-3xl border border-white/80 p-4 rounded-3xl shadow-[0_12px_40px_rgba(0,0,0,0.05)] border border-white/80 flex flex-col md:flex-row gap-4 items-center">
           <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-black" size={18} />
              <input 
                type="text" 
                placeholder="Search by staff or action..." 
                className="w-full pl-12 pr-4 py-3 bg-white/40 border border-gray-300 rounded-2xl text-sm font-bold focus:border-black focus:ring-black"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
           </div>
           <div className="flex gap-3 w-full md:w-auto">
              <select 
                className="px-4 py-3 bg-white/40 border border-gray-300 rounded-2xl text-xs font-black text-black uppercase flex-1 md:flex-none focus:border-black focus:ring-black"
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
              >
                 <option value="">ALL ACTIONS</option>
                 <option value="CREATE_CUSTOMER">NEW SUBSCRIBER</option>
                 <option value="UPDATE_CUSTOMER">UPDATE PROFILE</option>
                 <option value="RENEW_SUBSCRIPTION">RENEWAL</option>
                 <option value="RETRACT_TRANSACTION">RETRACT</option>
                 <option value="CREATE_STAFF">STAFF ADDED</option>
              </select>
           </div>
        </div>

        {/* Log List */}
        <div className="bg-white/60 backdrop-blur-3xl border border-white/80 rounded-[40px] shadow-xl border border-white/80 overflow-hidden">
           <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                 <thead className="bg-white/40/50">
                    <tr>
                       <th className="px-8 py-5 text-[10px] font-black text-black uppercase tracking-widest">Timestamp</th>
                       <th className="px-8 py-5 text-[10px] font-black text-black uppercase tracking-widest">Staff Member</th>
                       <th className="px-8 py-5 text-[10px] font-black text-black uppercase tracking-widest">Action</th>
                       <th className="px-8 py-5 text-[10px] font-black text-black uppercase tracking-widest">Resource</th>
                       <th className="px-8 py-5 text-[10px] font-black text-black uppercase tracking-widest">Details</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-50">
                    {loading ? (
                       <tr><td colSpan={5} className="p-20 text-center"><div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div></td></tr>
                    ) : filteredLogs.length === 0 ? (
                       <tr><td colSpan={5} className="p-20 text-center font-bold text-black">No logs found matching your criteria.</td></tr>
                    ) : (
                       filteredLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-white/40/30 transition-colors">
                             <td className="px-8 py-6">
                                <div className="text-sm font-bold text-black">{new Date(log.created_at).toLocaleDateString()}</div>
                                <div className="text-[10px] text-black font-black flex items-center gap-1"><Clock size={10} /> {new Date(log.created_at).toLocaleTimeString()}</div>
                             </td>
                             <td className="px-8 py-6">
                                <div className="flex items-center gap-3">
                                   <div className="w-10 h-10 rounded-2xl bg-gray-100 flex items-center justify-center text-black font-black"><User size={20} /></div>
                                   <div>
                                      <div className="text-sm font-black text-black tracking-tighter">{log.user_profiles?.full_name || "System"}</div>
                                      <div className="text-[10px] text-black font-medium">{log.user_profiles?.email}</div>
                                   </div>
                                </div>
                             </td>
                             <td className="px-8 py-6">
                                <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-tighter ${getActionColor(log.action)}`}>
                                   {log.action.replace(/_/g, ' ')}
                                </span>
                             </td>
                             <td className="px-8 py-6">
                                <div className="text-[10px] text-black font-black uppercase tracking-widest mb-1">{log.resource}</div>
                                <div className="text-xs font-bold text-gray-800">ID: {log.resource_id || 'N/A'}</div>
                             </td>
                             <td className="px-8 py-6">
                                <pre className="text-[10px] font-medium bg-white/40 p-2 rounded-lg max-w-xs overflow-x-auto text-black">
                                   {JSON.stringify(log.details, null, 2)}
                                </pre>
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

function getActionColor(action: string) {
    if (action.includes('CREATE')) return 'bg-white/40 text-black';
    if (action.includes('DELETE')) return 'bg-white/40 text-black';
    if (action.includes('RETRACT')) return 'bg-white/40 text-black';
    if (action.includes('UPDATE')) return 'bg-white/40 text-black';
    return 'bg-white/40 text-black';
}
