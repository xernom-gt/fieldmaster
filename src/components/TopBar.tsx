import { useStore } from "../store/useStore";
import { Bell, Wifi, WifiOff, Printer, Search, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { format, addDays, subDays, parseISO } from "date-fns";
import { id } from "date-fns/locale";
import { useState } from "react";

export default function TopBar() {
  const { selectedDate, setSelectedDate, notifications, setShowWalkInModal, activeView } = useStore();
  const [isOnline] = useState(true);

  const dateObj = parseISO(selectedDate);

  return (
    <div className="flex items-center gap-3 px-4 py-2.5 bg-white border-b border-slate-200 shadow-sm">
      {/* Date Navigator (only for dashboard/booking) */}
      {(activeView === "dashboard" || activeView === "booking") && (
        <div className="flex items-center gap-1.5 bg-slate-100 rounded-xl px-1.5 py-1">
          <button
            onClick={() => setSelectedDate(format(subDays(dateObj, 1), "yyyy-MM-dd"))}
            className="p-1 rounded-lg hover:bg-white hover:shadow-sm transition-all text-slate-600"
          >
            <ChevronLeft size={16} />
          </button>
          <div className="text-center min-w-[130px]">
            <p className="text-xs font-semibold text-slate-800 leading-tight">
              {format(dateObj, "EEEE, d MMMM yyyy", { locale: id })}
            </p>
          </div>
          <button
            onClick={() => setSelectedDate(format(addDays(dateObj, 1), "yyyy-MM-dd"))}
            className="p-1 rounded-lg hover:bg-white hover:shadow-sm transition-all text-slate-600"
          >
            <ChevronRight size={16} />
          </button>
          <button
            onClick={() => setSelectedDate(format(new Date(), "yyyy-MM-dd"))}
            className="px-2 py-0.5 text-[10px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-all"
          >
            Hari Ini
          </button>
        </div>
      )}

      <div className="flex-1" />

      {/* Search */}
      <div className="relative hidden md:flex items-center">
        <Search size={14} className="absolute left-2.5 text-slate-400" />
        <input
          type="text"
          placeholder="Cari booking / member..."
          className="pl-8 pr-3 py-1.5 text-xs bg-slate-100 rounded-lg border border-transparent focus:border-slate-300 focus:outline-none w-44 transition-all focus:w-56"
        />
      </div>

      {/* Quick Walk-in */}
      <button
        onClick={() => setShowWalkInModal(true)}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold transition-all shadow-sm hover:shadow-md"
      >
        <Plus size={14} />
        Walk-in
      </button>

      {/* Print */}
      <button className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-all" title="Print Struk">
        <Printer size={16} />
      </button>

      {/* Online Status */}
      <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium ${isOnline ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
        {isOnline ? <Wifi size={13} /> : <WifiOff size={13} />}
        <span className="hidden sm:block">{isOnline ? "Online" : "Offline"}</span>
      </div>

      {/* Notifications Bell */}
      <div className="relative">
        <button className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-all">
          <Bell size={16} />
        </button>
        {notifications.length > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {notifications.length}
          </span>
        )}
      </div>
    </div>
  );
}
