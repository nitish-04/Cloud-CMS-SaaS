"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/DashboardLayout";
import { useNotify } from "@/components/ui/notifications";
import { api, API_ENDPOINTS } from "@/lib/api";
import { Users, Building2, Wallet, UserCog, Activity, Settings, Database, History } from "lucide-react";

interface AdminStats {
  role: string;
  platform_overview: {
    total_tenants: number;
    active_tenants: number;
    inactive_tenants: number;
    total_users: number;
    active_users: number;
    total_customers: number;
    active_customers: number;
  };
  financial_overview: {
    monthly_revenue: number;
    weekly_revenue: number;
    monthly_revenue_formatted: string;
    weekly_revenue_formatted: string;
    pending_invoices: number;
    paid_invoices: number;
  };
  user_breakdown: {
    admin_users: number;
    owner_users: number;
    worker_users: number;
  };
  support_overview: {
    open_tickets: number;
    total_tickets: number;
  };
  recent_activity: {
    recent_payments: number;
    recent_users: number;
  };
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const notify = useNotify();

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await api.get<AdminStats>(API_ENDPOINTS.ANALYTICS.DASHBOARD);

        if (response.data) {
          setStats(response.data);
        } else if (response.error) {
          notify.error("Error", "Failed to load dashboard stats");
        }
      } catch (error) {
        notify.error("Error", "Failed to load dashboard stats");
      }
    }
    fetchStats();
  }, []);

  const displayStats = [
    {
      label: "Total Shops / Owners",
      value: stats ? stats.platform_overview.total_tenants.toString() : "-",
      icon: <Building2 size={24} className="text-black" />,
      trend: stats ? `${stats.platform_overview.active_tenants} active` : "-",
    },
    {
      label: "Platform Users",
      value: stats ? stats.platform_overview.total_users.toString() : "-",
      icon: <Users size={24} className="text-black" />,
      trend: stats ? `${stats.platform_overview.active_users} active` : "-",
    },
    {
      label: "Gross Platform Revenue",
      value: stats ? stats.financial_overview.monthly_revenue_formatted : "-",
      icon: <Wallet size={24} className="text-black" />,
      trend: stats ? `${stats.financial_overview.weekly_revenue_formatted} this week` : "-",
    },
  ];

  const actions = [
    { label: "Manage Owners", icon: <Building2 size={24} />, desc: "Add, edit, disable shops", href: "/dashboard/admin/tenants" },
    { label: "User Management", icon: <UserCog size={24} />, desc: "Global user control", href: "/dashboard/admin/users" },
    { label: "Revenue Tracker", icon: <Activity size={24} />, desc: "Monitor owner revenue", href: "/dashboard/admin/revenue" },
    { label: "Platform Analytics", icon: <Database size={24} />, desc: "Owner-specific insights", href: "/dashboard/admin/analytics" },
    { label: "Audit Logs", icon: <History size={24} />, desc: "Track platform events", href: "/dashboard/admin/audit" },
    { label: "System Settings", icon: <Settings size={24} />, desc: "Global configuration", href: "/dashboard/admin/settings" },
  ];

  return (
    <DashboardLayout allowedRoles={["admin"]}>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]">
        
        {/* Header */}
        <div>
          <h1 className="font-display text-4xl font-bold text-black tracking-tight drop-shadow-sm">Super-Admin Control Panel</h1>
          <p className="text-black mt-2 font-medium">Full platform sovereignty — monitoring every owner and business.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayStats.map((s) => (
            <div key={s.label} className="bg-white/60 border border-white/80 rounded-[2rem] p-8 backdrop-blur-3xl shadow-[0_12px_40px_rgba(0,0,0,0.05)] relative overflow-hidden group hover:bg-white/80 transition-colors duration-500">
              <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-white/90 to-transparent pointer-events-none rounded-t-[2rem]" />
              
              <div className="relative z-10 flex items-center justify-between mb-6">
                <div className="w-14 h-14 rounded-2xl bg-white border border-gray-200 flex items-center justify-center shadow-[4px_4px_12px_rgba(0,0,0,0.05),_inset_2px_2px_4px_rgba(255,255,255,1)] group-hover:scale-105 transition-transform duration-500">
                  {s.icon}
                </div>
                {stats && (
                  <div className="text-[10px] font-extrabold text-black bg-white/80 border border-gray-200 px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                    {s.trend}
                  </div>
                )}
              </div>
              <div className="font-display relative z-10 text-4xl font-bold text-black tracking-tight">{s.value}</div>
              <div className="relative z-10 text-sm font-semibold text-black mt-2">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Lower Section Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* User Distribution Card */}
          <div className="lg:col-span-1 bg-white/60 border border-white/80 rounded-[2.5rem] p-8 backdrop-blur-3xl shadow-[0_12px_40px_rgba(0,0,0,0.05)] relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-white/90 to-transparent pointer-events-none rounded-t-[2.5rem]" />
            <h2 className="font-display relative z-10 text-xl font-bold text-black mb-6">User Distribution</h2>
            
            {stats ? (
              <div className="relative z-10 space-y-4">
                <div className="flex justify-between items-center p-4 bg-white/40 border border-white/50 rounded-2xl shadow-[inset_2px_2px_6px_rgba(0,0,0,0.03)]">
                  <span className="text-gray-600 font-bold text-sm">Global Admins</span>
                  <span className="font-extrabold text-white bg-black px-3 py-1 rounded-xl text-xs shadow-sm">{stats.user_breakdown.admin_users}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-white/40 border border-white/50 rounded-2xl shadow-[inset_2px_2px_6px_rgba(0,0,0,0.03)]">
                  <span className="text-gray-600 font-bold text-sm">Shop Owners</span>
                  <span className="font-extrabold text-white bg-black px-3 py-1 rounded-xl text-xs shadow-sm">{stats.user_breakdown.owner_users}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-white/40 border border-white/50 rounded-2xl shadow-[inset_2px_2px_6px_rgba(0,0,0,0.03)]">
                  <span className="text-gray-600 font-bold text-sm">Field Workers</span>
                  <span className="font-extrabold text-white bg-black px-3 py-1 rounded-xl text-xs shadow-sm">{stats.user_breakdown.worker_users}</span>
                </div>
              </div>
            ) : (
              <div className="relative z-10 text-black font-medium">Loading platform data...</div>
            )}
          </div>

          {/* Master Control Actions */}
          <div className="lg:col-span-2 bg-white/60 border border-white/80 rounded-[2.5rem] p-8 backdrop-blur-3xl shadow-[0_12px_40px_rgba(0,0,0,0.05)] relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-white/90 to-transparent pointer-events-none rounded-t-[2.5rem]" />
            <h2 className="font-display relative z-10 text-xl font-bold text-black mb-6">Master Control Actions</h2>
            
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {actions.map((action) => (
                <Link 
                  key={action.label} 
                  href={action.href} 
                  className="flex items-center gap-5 p-5 rounded-[1.5rem] bg-white/40 border border-white/60 hover:border-gray-200 hover:bg-white/80 transition-all duration-300 group shadow-sm hover:shadow-md"
                >
                  <div className="w-12 h-12 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-black group-hover:text-black group-hover:scale-110 transition-all duration-300 shadow-[2px_2px_8px_rgba(0,0,0,0.05)]">
                    {action.icon}
                  </div>
                  <div>
                    <div className="font-extrabold text-black tracking-tight">{action.label}</div>
                    <div className="text-xs font-semibold text-black mt-0.5">{action.desc}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
