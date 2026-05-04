import { useStore, View } from "../store/useStore";
import {
  LayoutDashboard,
  CalendarDays,
  Building2,
  Tag,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Shield,
  Zap,
  Crown,
  LogOut,
} from "lucide-react";

const navItems: { icon: React.ReactNode; label: string; view: View; ownerOnly?: boolean }[] = [
  { icon: <LayoutDashboard size={20} />, label: "Dashboard", view: "dashboard" },
  { icon: <CalendarDays size={20} />, label: "Reservasi", view: "booking" },
  { icon: <Building2 size={20} />, label: "Lapangan", view: "courts", ownerOnly: true },
  { icon: <Tag size={20} />, label: "Pricing", view: "pricing", ownerOnly: true },
  { icon: <BarChart3 size={20} />, label: "Laporan", view: "reports", ownerOnly: true },
  { icon: <Crown size={20} />, label: "Langganan", view: "subscription", ownerOnly: true },
  { icon: <Settings size={20} />, label: "Pengaturan", view: "settings", ownerOnly: true },
];

export default function Sidebar() {
  const { activeView, setActiveView, currentRole, currentUser, sidebarCollapsed, setSidebarCollapsed, currentTenant, logout } = useStore();

  return (
    <div
      className={`flex flex-col h-full bg-gradient-to-b from-slate-900 to-slate-800 text-white transition-all duration-300 ${
        sidebarCollapsed ? "w-16" : "w-56"
      }`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-3 py-4 border-b border-slate-700">
        <div className="flex-shrink-0 w-9 h-9 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center shadow-lg">
          <Zap size={18} className="text-white" />
        </div>
        {!sidebarCollapsed && (
          <div className="min-w-0">
            <p className="text-sm font-bold text-white leading-tight">FieldMaster</p>
            <p className="text-[10px] text-slate-400 leading-tight truncate">{currentTenant?.name || "Memuat..."}</p>
          </div>
        )}
      </div>

      {/* Role Badge */}
      {!sidebarCollapsed && (
        <div className="px-3 py-2">
          <div className="flex items-center gap-2 bg-slate-700/50 rounded-lg px-2 py-1.5">
            <Shield size={12} className={currentRole === "owner" ? "text-amber-400" : "text-slate-400"} />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] text-slate-400 leading-none">Logged in as</p>
              <p className="text-xs font-semibold text-white truncate leading-tight mt-0.5">{currentUser}</p>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-2 py-2 space-y-0.5 overflow-y-auto">
        {navItems
          .filter((item) => !item.ownerOnly || currentRole === "owner")
          .map((item) => (
            <button
              key={item.view}
              onClick={() => setActiveView(item.view)}
              className={`w-full flex items-center gap-3 px-2.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                activeView === item.view
                  ? "bg-emerald-500 text-white shadow-md shadow-emerald-900/50"
                  : "text-slate-400 hover:text-white hover:bg-slate-700/60"
              } ${sidebarCollapsed ? "justify-center" : ""}`}
              title={sidebarCollapsed ? item.label : ""}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            </button>
          ))}
      </nav>

      {/* Role Switch (dev convenience) */}
      {!sidebarCollapsed && (
        <div className="px-3 py-2 border-t border-slate-700">
          <button
            onClick={() => logout()}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-all font-medium text-sm"
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      )}

      {/* Collapse Toggle */}
      <div className="px-2 py-2 border-t border-slate-700">
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="w-full flex items-center justify-center py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
        >
          {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
    </div>
  );
}
