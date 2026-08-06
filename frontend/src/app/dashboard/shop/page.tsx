"use client";

import DashboardLayout from "@/components/DashboardLayout";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, API_ENDPOINTS } from "@/lib/api";
import { getUser, hasPermission } from "@/lib/auth";
import { 
  Users, 
  Wallet, 
  CalendarClock, 
  AlertCircle, 
  UserPlus, 
  Network, 
  IndianRupee, 
  Ticket,
  ChevronRight,
  TrendingUp,
  CreditCard,
  Banknote,
  LayoutDashboard,
  Zap,
  Loader2
} from "lucide-react";

interface CollectionStats {
  due: number;
  collected: number;
  online: number;
  offline: number;
}

interface ExpiryItem {
  name: string;
  expiry_date: string;
  days_left?: number;
  days_passed?: number;
}

interface StaffPerformance {
  worker_name: string;
  collected: number;
  tx_count: number;
}

interface OwnerMetrics {
  collections_today: CollectionStats;
  collections_month: CollectionStats;
  expiry_report: ExpiryItem[];
  expired_report: ExpiryItem[];
  subscribers: { today: number; month: number };
  connections: { active: number; inactive: number; total: number };
  financials: { outstanding: number; advance: number };
  tickets: { open: number; closed: number; canceled: number };
  staff_performance: StaffPerformance[];
}

export default function OwnerDashboard() {
  const [metrics, setMetrics] = useState<OwnerMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const user = getUser();

  const handleBulkBilling = async () => {
    if (!confirm("Start Monthly Billing? This will generate invoices for all Active subscribers for the current month. This cannot be undone.")) return;
    
    try {
      setIsSubmitting(true);
      const response = await api.post(API_ENDPOINTS.BILLING.GENERATE_INVOICES, {});
      if (response.data) {
        alert(response.data.message || "Billing successful!");
        const mRes = await api.get(API_ENDPOINTS.ANALYTICS.OWNER_METRICS);
        if (mRes.data) setMetrics(mRes.data);
      }
    } catch (err) {
      alert("Billing process failed. Please check audit logs.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    async function fetchMetrics() {
      try {
        const response = await api.get(API_ENDPOINTS.ANALYTICS.OWNER_METRICS);
        if (response.data) {
          setMetrics(response.data);
        }
      } catch (err) {
        console.error("Failed to fetch owner metrics", err);
      } finally {
        setLoading(false);
      }
    }
    fetchMetrics();
  }, []);

  return (
    <DashboardLayout allowedRoles={["owner", "senior_worker", "worker"]}>
      <div className="space-y-8 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="font-display text-4xl font-bold text-black tracking-tight flex items-center gap-3">
               <div className="w-12 h-12 rounded-xl bg-black text-white flex items-center justify-center shadow-[4px_4px_12px_rgba(0,0,0,0.15)]">
                 <LayoutDashboard size={24} />
               </div> 
               Shop Command Center
            </h1>
            <p className="text-black mt-2 font-medium">Real-time overview of your business performance.</p>
          </div>
          <div className="hidden sm:block text-[10px] font-extrabold uppercase tracking-widest text-black bg-white/60 backdrop-blur-md px-4 py-2 rounded-xl border border-white/80 shadow-[0_4px_12px_rgba(0,0,0,0.05)]">
            {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
        </div>

        {/* 8-Box Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Box 1: Today's Collection */}
          {hasPermission(user, "view_today_collection") && (
            <MetricBox title="Today's Collections" icon={<Wallet className="text-black" />} loading={loading}>
               <div className="space-y-4">
                 <div className="flex justify-between items-center">
                   <span className="text-black text-sm font-semibold">Total Due</span>
                   <span className="font-display font-extrabold text-black text-lg">₹{metrics?.collections_today?.due?.toLocaleString() || '0'}</span>
                 </div>
                 <div className="h-px bg-black/5"></div>
                 <div className="grid grid-cols-2 gap-3">
                   <div className="bg-white/40 border border-white/60 p-3 rounded-2xl shadow-[inset_1px_1px_4px_rgba(0,0,0,0.02)]">
                     <div className="text-[10px] text-black font-extrabold uppercase tracking-wider mb-1">Collected</div>
                     <div className="font-display text-base font-extrabold text-black">₹{metrics?.collections_today?.collected?.toLocaleString() || '0'}</div>
                   </div>
                   <div className="bg-white/40 border border-white/60 p-3 rounded-2xl shadow-[inset_1px_1px_4px_rgba(0,0,0,0.02)]">
                     <div className="text-[10px] text-black font-extrabold uppercase tracking-wider mb-1">Online</div>
                     <div className="font-display text-base font-extrabold text-black">₹{metrics?.collections_today?.online?.toLocaleString() || '0'}</div>
                   </div>
                 </div>
                 <div className="text-xs text-black font-bold flex items-center gap-2">
                   <Banknote size={12} className="text-black" /> Cash: <span className="text-black">₹{metrics?.collections_today?.offline?.toLocaleString() || '0'}</span>
                 </div>
               </div>
            </MetricBox>
          )}

          {/* Box 2: Month's Collection */}
          {hasPermission(user, "view_monthly_collection") && (
            <MetricBox title="Monthly Collections" icon={<IndianRupee className="text-black" />} loading={loading}>
               <div className="space-y-4">
                 <div className="flex justify-between items-center">
                   <span className="text-black text-sm font-semibold">Target</span>
                   <span className="font-display font-extrabold text-black text-lg">₹{metrics?.collections_month?.due?.toLocaleString() || '0'}</span>
                 </div>
                 <div className="w-full bg-black/5 h-2 rounded-full overflow-hidden shadow-[inset_1px_1px_3px_rgba(0,0,0,0.1)]">
                   <div 
                     className="bg-black h-full transition-all duration-1000" 
                     style={{ width: `${Math.min(100, (metrics?.collections_month?.collected || 0) / (metrics?.collections_month?.due || 1) * 100)}%` }}
                   ></div>
                 </div>
                 <div className="grid grid-cols-2 gap-3 pt-1">
                   <div className="p-1">
                     <div className="text-[10px] text-black font-extrabold uppercase tracking-wider mb-1">Online</div>
                     <div className="font-display text-sm font-extrabold text-black">₹{metrics?.collections_month?.online?.toLocaleString() || '0'}</div>
                   </div>
                   <div className="p-1">
                     <div className="text-[10px] text-black font-extrabold uppercase tracking-wider mb-1">Offline</div>
                     <div className="font-display text-sm font-extrabold text-black">₹{metrics?.collections_month?.offline?.toLocaleString() || '0'}</div>
                   </div>
                 </div>
               </div>
            </MetricBox>
          )}

          {/* Box 3: Expiry Report */}
          {hasPermission(user, "view_expiry_reports") && (
            <MetricBox title="Expiring Soon (7d)" icon={<CalendarClock className="text-black" />} loading={loading}>
               <div className="space-y-3 max-h-[140px] overflow-y-auto pr-2 custom-scrollbar">
                 {metrics?.expiry_report?.length ? metrics.expiry_report.map((item, i) => (
                   <div key={i} className="flex justify-between items-center p-3 bg-white/40 border border-white/60 rounded-xl group hover:bg-white/80 transition-colors shadow-[inset_1px_1px_3px_rgba(0,0,0,0.02)]">
                     <div className="min-w-0 flex-1">
                       <div className="text-sm font-extrabold text-black truncate">{item.name}</div>
                       <div className="text-[10px] text-black font-bold uppercase tracking-wider">{item.days_left} days left</div>
                     </div>
                     <button className="p-1 text-black hover:text-black transition-colors">
                       <ChevronRight size={16} />
                     </button>
                   </div>
                 )) : (
                   <div className="text-center py-6 text-xs text-black font-semibold">No upcoming expiries</div>
                 )}
               </div>
            </MetricBox>
          )}

          {/* Box 4: Expired Report */}
          {hasPermission(user, "view_expiry_reports") && (
            <MetricBox title="Expired Accounts" icon={<AlertCircle className="text-black" />} loading={loading}>
               <div className="space-y-3 max-h-[140px] overflow-y-auto pr-2 custom-scrollbar">
                 {metrics?.expired_report?.length ? metrics.expired_report.map((item, i) => (
                   <div key={i} className="flex justify-between items-center p-3 bg-white/40 border border-white/60 rounded-xl group hover:bg-white/80 transition-colors shadow-[inset_1px_1px_3px_rgba(0,0,0,0.02)]">
                     <div className="min-w-0 flex-1">
                       <div className="text-sm font-extrabold text-black truncate">{item.name}</div>
                       <div className="text-[10px] text-black font-bold uppercase tracking-wider">{item.days_passed} days ago</div>
                     </div>
                     <button className="px-3 py-1 bg-black text-white text-[10px] font-extrabold rounded-lg uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity shadow-[2px_2px_8px_rgba(0,0,0,0.15)]">
                       Recharge
                     </button>
                   </div>
                 )) : (
                   <div className="text-center py-6 text-xs text-black font-semibold">Clean slate! No expired accounts.</div>
                 )}
               </div>
            </MetricBox>
          )}

          {/* Box 5: Subscriber Growth */}
          {hasPermission(user, "view_growth_metrics") && (
            <MetricBox title="Subscriber Growth" icon={<UserPlus className="text-black" />} loading={loading}>
               <div className="flex items-center justify-around h-32">
                 <div className="text-center">
                   <div className="font-display text-4xl font-extrabold text-black">{metrics?.subscribers?.today || 0}</div>
                   <div className="text-[10px] text-black font-extrabold uppercase tracking-widest mt-1">Today</div>
                 </div>
                 <div className="w-px h-12 bg-black/10"></div>
                 <div className="text-center">
                   <div className="font-display text-4xl font-extrabold text-black">{metrics?.subscribers?.month || 0}</div>
                   <div className="text-[10px] text-black font-extrabold uppercase tracking-widest mt-1">This Month</div>
                 </div>
               </div>
            </MetricBox>
          )}

          {/* Box 6: Total Connections */}
          {hasPermission(user, "view_connections") && (
            <MetricBox title="Network Pulse" icon={<Network className="text-black" />} loading={loading}>
               <div className="space-y-5 pt-2">
                 <div className="flex items-end justify-between">
                   <div className="font-display text-4xl font-extrabold text-black">{metrics?.connections?.total || 0}</div>
                   <div className="text-[10px] text-black font-extrabold uppercase tracking-wider flex items-center gap-1 mb-1">
                     <TrendingUp size={14} /> Total Connections
                   </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                   <div className="bg-white/40 border border-white/60 p-3 rounded-2xl">
                     <div className="font-display text-base font-extrabold text-black">{metrics?.connections?.active || 0}</div>
                     <div className="text-[10px] text-black uppercase font-extrabold tracking-wider mt-1">Active</div>
                   </div>
                   <div className="bg-white/40 border border-white/60 p-3 rounded-2xl">
                     <div className="font-display text-base font-extrabold text-black">{metrics?.connections?.inactive || 0}</div>
                     <div className="text-[10px] text-black uppercase font-extrabold tracking-wider mt-1">Inactive</div>
                   </div>
                 </div>
               </div>
            </MetricBox>
          )}

          {/* Box 7: Financial Status */}
          {hasPermission(user, "view_financial_status") && (
            <MetricBox title="Financial Status" icon={<CreditCard className="text-black" />} loading={loading}>
               <div className="space-y-4">
                 <div className="p-4 bg-white/40 rounded-2xl border border-white/60 shadow-[inset_1px_1px_4px_rgba(0,0,0,0.02)]">
                   <div className="text-[10px] text-black font-extrabold uppercase tracking-wider mb-1">Outstanding</div>
                   <div className="font-display text-2xl font-extrabold text-black">₹{metrics?.financials?.outstanding?.toLocaleString() || '0'}</div>
                 </div>
                 <div className="p-4 bg-white/40 rounded-2xl border border-white/60 shadow-[inset_1px_1px_4px_rgba(0,0,0,0.02)]">
                   <div className="text-[10px] text-black font-extrabold uppercase tracking-wider mb-1">Advance Payment</div>
                   <div className="font-display text-2xl font-extrabold text-black">₹{metrics?.financials?.advance?.toLocaleString() || '0'}</div>
                 </div>
               </div>
            </MetricBox>
          )}

          {/* Box 8: Ticketing Today */}
          {hasPermission(user, "view_tickets") && (
            <MetricBox title="Support Overview" icon={<Ticket className="text-black" />} loading={loading}>
               <div className="grid grid-cols-3 gap-3 h-32 items-center">
                 <div className="text-center bg-white/40 py-4 rounded-2xl border border-white/60 shadow-[inset_1px_1px_3px_rgba(0,0,0,0.02)]">
                   <div className="font-display text-2xl font-extrabold text-black">{metrics?.tickets?.open || 0}</div>
                   <div className="text-[9px] text-black font-extrabold uppercase tracking-wider mt-1">Open</div>
                 </div>
                 <div className="text-center bg-white/40 py-4 rounded-2xl border border-white/60 shadow-[inset_1px_1px_3px_rgba(0,0,0,0.02)]">
                   <div className="font-display text-2xl font-extrabold text-black">{metrics?.tickets?.closed || 0}</div>
                   <div className="text-[9px] text-black font-extrabold uppercase tracking-wider mt-1">Closed</div>
                 </div>
                 <div className="text-center bg-white/40 py-4 rounded-2xl border border-white/60 shadow-[inset_1px_1px_3px_rgba(0,0,0,0.02)]">
                   <div className="font-display text-2xl font-extrabold text-black">{metrics?.tickets?.canceled || 0}</div>
                   <div className="text-[9px] text-black font-extrabold uppercase tracking-wider mt-1">Cxl</div>
                 </div>
               </div>
            </MetricBox>
          )}

        </div>

        {/* Quick Admin Actions (Monochrome) */}
        {hasPermission(user, "manage_plans") && (
          <div className="bg-white/60 backdrop-blur-3xl border border-white/80 rounded-[3rem] p-10 shadow-[0_12px_40px_rgba(0,0,0,0.05)] flex flex-col md:flex-row justify-between items-center gap-8">
             <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-3xl bg-black flex items-center justify-center text-white shadow-[4px_4px_12px_rgba(0,0,0,0.15)]">
                   <TrendingUp size={32} />
                </div>
                <div>
                   <h2 className="font-display text-3xl font-bold text-black tracking-tight mb-1">Monthly Billing Cycle</h2>
                   <p className="text-black text-xs font-bold uppercase tracking-widest">Generate invoices for all active subscribers for {new Date().toLocaleString('default', { month: 'long' })}.</p>
                </div>
             </div>
             <button 
                onClick={handleBulkBilling}
                disabled={isSubmitting}
                className={`px-10 py-5 rounded-[2rem] font-extrabold uppercase tracking-widest text-xs shadow-[4px_4px_12px_rgba(0,0,0,0.15),_inset_1px_1px_2px_rgba(255,255,255,0.2)] transition-all flex items-center gap-3 active:translate-y-1 ${isSubmitting ? 'bg-gray-300 text-gray-600' : 'bg-black text-white hover:bg-gray-900'}`}
             >
                {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <Zap size={18} />}
                {isSubmitting ? "Generating..." : "Start Billing Run"}
             </button>
          </div>
        )}

        {/* Quick Actions & Navigation */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white/60 backdrop-blur-3xl border border-white/80 rounded-[3rem] p-8 shadow-[0_12px_40px_rgba(0,0,0,0.05)]">
            <h2 className="font-extrabold text-black mb-8 flex items-center gap-3 text-xs uppercase tracking-widest">
              <div className="p-2 bg-black rounded-lg text-white">
                <TrendingUp size={16} />
              </div>
              Operational Shortcuts
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {hasPermission(user, "view_subscribers") && (
                <Link href="/dashboard/customers" className="flex flex-col items-center justify-center p-8 rounded-[2rem] border border-white/60 bg-white/40 hover:bg-white/80 transition-all group shadow-[inset_1px_1px_4px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
                  <div className="w-14 h-14 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-black mb-4 group-hover:scale-110 transition-transform shadow-sm">
                    <Users size={28} />
                  </div>
                  <span className="font-extrabold text-black text-[10px] uppercase tracking-widest">Subscribers</span>
                </Link>
              )}
              
              {hasPermission(user, "manage_staff") && (
                <Link href="/dashboard/staff" className="flex flex-col items-center justify-center p-8 rounded-[2rem] border border-white/60 bg-white/40 hover:bg-white/80 transition-all group shadow-[inset_1px_1px_4px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
                  <div className="w-14 h-14 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-black mb-4 group-hover:scale-110 transition-transform shadow-sm">
                    <UserPlus size={28} />
                  </div>
                  <span className="font-extrabold text-black text-[10px] uppercase tracking-widest">Manage Staff</span>
                </Link>
              )}

              {hasPermission(user, "view_plans") && (
                <Link href="/dashboard/billing/plans" className="flex flex-col items-center justify-center p-8 rounded-[2rem] border border-white/60 bg-white/40 hover:bg-white/80 transition-all group shadow-[inset_1px_1px_4px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.05)]">
                  <div className="w-14 h-14 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-black mb-4 group-hover:scale-110 transition-transform shadow-sm">
                    <CreditCard size={28} />
                  </div>
                  <span className="font-extrabold text-black text-[10px] uppercase tracking-widest">Pricing Plans</span>
                </Link>
              )}
            </div>
          </div>

          <div className="bg-black rounded-[3rem] p-10 text-white shadow-[0_12px_40px_rgba(0,0,0,0.1)] relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:rotate-12 transition-transform duration-700">
               <Network size={160} />
             </div>
             <h2 className="font-display font-bold text-3xl mb-3 relative z-10 tracking-tight">Network Alerts</h2>
             <p className="text-black text-xs font-bold mb-8 relative z-10 uppercase tracking-widest">Broadcast maintenance updates.</p>
             <Link href="/dashboard/outages" className="inline-flex items-center gap-3 bg-white hover:bg-gray-200 px-8 py-4 rounded-[2rem] text-[10px] text-black font-extrabold uppercase tracking-widest transition-all relative z-10 shadow-lg active:translate-y-1">
               Broadcast Alert <ChevronRight size={18} />
             </Link>
          </div>
        </div>

        {/* Staff Collections Section */}
        {hasPermission(user, "manage_staff") && (
          <div className="bg-white/60 backdrop-blur-3xl border border-white/80 rounded-[3rem] p-10 shadow-[0_12px_40px_rgba(0,0,0,0.05)]">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                <div>
                  <h2 className="font-display text-3xl font-bold text-black tracking-tight mb-2">Daily Staff Reconciliation</h2>
                  <p className="text-black text-xs font-bold uppercase tracking-widest">Verify cash collected by field staff.</p>
                </div>
                <div className="px-6 py-4 bg-black text-white rounded-2xl text-[10px] font-extrabold uppercase tracking-widest shadow-[4px_4px_12px_rgba(0,0,0,0.15)] flex items-center gap-3">
                  <span className="text-black">Today's Total:</span>
                  <span className="text-sm">₹{metrics?.collections_today?.collected?.toLocaleString() || '0'}</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {metrics?.staff_performance?.length ? metrics.staff_performance.map((staff, i) => (
                  <div key={i} className="flex items-center justify-between p-6 rounded-[2rem] bg-white/40 border border-white/60 hover:bg-white/80 transition-all shadow-[inset_1px_1px_4px_rgba(0,0,0,0.02)]">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-black border border-gray-100 shadow-sm font-display font-bold text-xl">
                        {staff.worker_name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-extrabold text-black tracking-tight">{staff.worker_name}</div>
                        <div className="text-[10px] text-black font-bold uppercase mt-1 tracking-widest">{staff.tx_count} Collections</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-display text-xl font-bold text-black">₹{staff.collected.toLocaleString()}</div>
                      <div className="text-[9px] text-black font-extrabold uppercase tracking-widest mt-1">In Hand</div>
                    </div>
                  </div>
                )) : (
                  <div className="lg:col-span-3 py-16 text-center border-2 border-dashed border-gray-300 rounded-[2.5rem] bg-white/30">
                    <p className="text-black font-extrabold text-xs uppercase tracking-widest">No staff collections recorded today yet.</p>
                  </div>
                )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function MetricBox({ title, icon, children, loading }: any) {
  return (
    <div className="bg-white/60 backdrop-blur-3xl rounded-[2.5rem] p-8 shadow-[0_12px_40px_rgba(0,0,0,0.05)] border border-white/80 hover:bg-white/80 transition-all duration-500 relative overflow-hidden group">
      <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-white/90 to-transparent pointer-events-none rounded-t-[2.5rem]" />
      
      <div className="relative z-10 flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-white border border-gray-100 rounded-2xl group-hover:scale-110 transition-transform duration-500 flex items-center justify-center shadow-[2px_2px_8px_rgba(0,0,0,0.05)]">
          {icon}
        </div>
        <h3 className="font-extrabold text-black text-[10px] uppercase tracking-widest">{title}</h3>
      </div>
      
      <div className="relative z-10">
        {loading ? (
          <div className="space-y-4">
            <div className="h-6 w-3/4 bg-gray-200/50 animate-pulse rounded-xl"></div>
            <div className="h-10 w-full bg-gray-200/50 animate-pulse rounded-xl"></div>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
