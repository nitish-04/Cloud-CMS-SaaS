"use client";

import { useEffect, useState, ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { getUser, getToken, logout, UserInfo, ROLE_DASHBOARD, ROLE_LABELS, ROLE_COLORS, hasPermission } from "@/lib/auth";
import { 
  Users, 
  LayoutDashboard, 
  Wallet, 
  Package, 
  Ticket, 
  UserCog, 
  Database, 
  User, 
  History, 
  Trash2, 
  ChevronDown, 
  ChevronRight,
  Menu,
  X
} from "lucide-react";
import { api, API_ENDPOINTS } from "@/lib/api";

interface DashboardLayoutProps {
  children: ReactNode;
  allowedRoles: string[];
}

export default function DashboardLayout({ children, allowedRoles }: DashboardLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isCollectionsOpen, setIsCollectionsOpen] = useState(false);

  useEffect(() => {
    const token = getToken();
    const storedUser = getUser();

    if (!token || !storedUser) {
      router.replace("/");
      return;
    }

    const isShopRole = ["owner", "senior_worker", "worker"].includes(storedUser.role);
    const isAllowed = allowedRoles.includes(storedUser.role) || (isShopRole && allowedRoles.includes("owner"));

    if (!isAllowed && storedUser.role !== 'admin') {
      router.replace(ROLE_DASHBOARD[storedUser.role] || "/");
      return;
    }

    setUser(storedUser);
    
    async function syncUser() {
        try {
            const response = await api.get(API_ENDPOINTS.AUTH.ME);
            if (response.data) {
                const latestUser = response.data;
                localStorage.setItem('user', JSON.stringify(latestUser));
                setUser(latestUser);
            }
        } catch (err) {
            console.error("Session sync failed", err);
        } finally {
            setLoading(false);
        }
    }
    syncUser();
  }, [router, allowedRoles]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-black" />
      </div>
    );
  }

  if (!user) return null;

  const navigation: any = {
    owner: [
      { name: "Dashboard", href: "/dashboard/shop", icon: LayoutDashboard, permission: "view_dashboard" },
      { 
        name: "Collections", 
        icon: Wallet,
        dropdown: true,
        isOpen: isCollectionsOpen,
        toggle: () => setIsCollectionsOpen(!isCollectionsOpen),
        permission: "view_collections",
        items: [
          { name: "True Feed", href: "/dashboard/collections/true-feed" },
          { name: "All Collection", href: "/dashboard/collections/all" },
          { name: "Settled Collections", href: "/dashboard/collections/settled" },
          { name: "Collection Due", href: "/dashboard/collections/due" },
        ]
      },
      { name: "Subscribers", href: "/dashboard/customers", icon: Users, permission: "view_subscribers" },
      { name: "Packs/Plans", href: "/dashboard/billing/plans", icon: Package, permission: "view_plans" },
      { name: "Tickets", href: "/dashboard/tickets", icon: Ticket, permission: "view_tickets" },
      { name: "Staff Management", href: "/dashboard/staff", icon: UserCog, permission: "manage_staff" },
      { name: "Data Management", href: "/dashboard/data", icon: Database, permission: "view_data_manager" },
      { name: "Profile", href: "/dashboard/profile", icon: User },
      { name: "Audit Logs", href: "/dashboard/audit", icon: History, permission: "view_audit_logs" },
      { name: "Recycle Bin", href: "/dashboard/deleted", icon: Trash2, permission: "delete_subscriber" },
    ],
    admin: [
      { name: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
      { name: "Tenants", href: "/dashboard/admin/tenants", icon: Database },
      { name: "All Users", href: "/dashboard/admin/users", icon: Users },
      { name: "Audit Logs", href: "/dashboard/admin/audit", icon: History },
    ]
  };

  const menuKey = user.role === 'admin' ? 'admin' : 'owner';
  const navItems = (navigation[menuKey] || []).filter((item: any) => {
    if (!item.permission) return true;
    return hasPermission(user, item.permission);
  });

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex font-sans text-black selection:bg-black selection:text-white relative overflow-hidden">
      
      {/* Background blobs for subtle depth (Light Mode) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] bg-gray-200/50 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] bg-gray-100 rounded-full blur-[120px]" />
      </div>

      {/* Sidebar */}
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-white/60 backdrop-blur-3xl border-r border-white/80 transition-all duration-300 flex flex-col fixed inset-y-0 z-30 shadow-[4px_0_24px_rgba(0,0,0,0.02)]`}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200/50">
          {isSidebarOpen ? (
             <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-xl bg-black flex items-center justify-center text-white font-extrabold shadow-[inset_1px_1px_3px_rgba(255,255,255,0.2)]">C</div>
               <span className="font-display font-bold text-black text-lg tracking-tight">Cloud CMS</span>
             </div>
          ) : (
             <div className="w-8 h-8 rounded-xl bg-black flex items-center justify-center text-white font-extrabold mx-auto shadow-[inset_1px_1px_3px_rgba(255,255,255,0.2)]">C</div>
          )}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-black/5 rounded-lg text-black transition-colors lg:hidden">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 custom-scrollbar">
          <ul className="space-y-1 px-3">
            {navItems.map((item: any) => (
              <li key={item.name}>
                {item.dropdown ? (
                  <div className="space-y-1">
                    <button
                      onClick={item.toggle}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-300 group font-bold text-sm
                        ${item.items.some((sub: any) => pathname === sub.href) ? 'text-black bg-black/5 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.05)]' : 'text-black hover:text-black hover:bg-black/5'}
                      `}
                    >
                      <item.icon size={20} className={item.items.some((sub: any) => pathname === sub.href) ? 'text-black' : 'group-hover:text-black transition-colors'} />
                      {isSidebarOpen && (
                        <>
                          <span className="flex-1 text-left">{item.name}</span>
                          {item.isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </>
                      )}
                    </button>
                    {isSidebarOpen && item.isOpen && (
                      <ul className="ml-9 space-y-1 py-1">
                        {item.items.map((sub: any) => (
                          <li key={sub.name}>
                            <Link
                              href={sub.href}
                              className={`block px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-300
                                ${pathname === sub.href ? 'text-black bg-black/5 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.05)]' : 'text-black hover:text-black hover:bg-black/5'}
                              `}
                            >
                              {sub.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : (
                  <Link
                    href={item.href || "#"}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-300 group font-bold text-sm
                      ${pathname === item.href ? 'text-white bg-black shadow-[0_4px_12px_rgba(0,0,0,0.15),_inset_0_2px_4px_rgba(255,255,255,0.2)]' : 'text-black hover:text-black hover:bg-black/5'}
                    `}
                  >
                    <item.icon size={20} className={pathname === item.href ? 'text-white' : 'group-hover:text-black transition-colors'} />
                    {isSidebarOpen && <span>{item.name}</span>}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 border-t border-gray-200/50 bg-white/40">
          <div className={`flex items-center ${isSidebarOpen ? 'gap-3' : 'justify-center'} mb-4`}>
             <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center font-extrabold text-sm text-black shadow-[inset_1px_1px_3px_rgba(0,0,0,0.1)] uppercase">
               {user.full_name?.charAt(0) || user.email.charAt(0)}
             </div>
             {isSidebarOpen && (
               <div className="flex-1 min-w-0">
                 <div className="text-sm font-extrabold text-black truncate">{user.full_name || user.email}</div>
                 <div className="text-[10px] text-black font-bold uppercase tracking-wider truncate">{user.role.replace('_', ' ')}</div>
               </div>
             )}
          </div>
          <button
            onClick={logout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-black hover:text-white hover:bg-black transition-all duration-300 font-bold
              ${!isSidebarOpen && 'justify-center'}
            `}
          >
            <X size={18} />
            {isSidebarOpen && <span className="text-xs uppercase tracking-wider">Logout</span>}
          </button>
        </div>
      </aside>

      <div className={`flex-1 flex flex-col ${isSidebarOpen ? 'ml-64' : 'ml-20'} transition-all duration-300 relative z-10`}>
        <header className="h-16 bg-white/80 backdrop-blur-3xl border-b border-gray-200/50 sticky top-0 z-20 flex items-center justify-between px-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-4">
             <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-black/5 rounded-xl transition-colors text-black hover:text-black">
               <Menu size={20} />
             </button>
             <nav className="flex items-center gap-2 text-sm text-black font-semibold">
               <button onClick={() => router.back()} className="hover:text-black px-2 py-1 rounded-lg transition-colors">Back</button>
               <span>/</span>
               <span className="text-black tracking-tight">{pathname.split('/').pop()?.replace(/-/g, ' ')}</span>
             </nav>
          </div>
          <div className="flex items-center gap-4">
             <div className={`text-[10px] font-extrabold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-[inset_1px_1px_2px_rgba(0,0,0,0.1)] bg-gray-100 text-black border border-gray-200`}>
               {user.role.replace('_', ' ')} Mode
             </div>
          </div>
        </header>

        <main className="p-6 md:p-10">
          {children}
        </main>
      </div>
    </div>
  );
}
