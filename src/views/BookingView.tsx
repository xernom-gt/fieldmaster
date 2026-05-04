import { useState } from "react";
import { useStore } from "../store/useStore";
import { format } from "date-fns";
import { CalendarCheck, Search, CheckCircle, Clock, AlertCircle, XCircle, Phone, MapPin } from "lucide-react";
import BookingDetailModal from "../components/BookingDetailModal";

const STATUS_COLORS: Record<string, string> = {
  confirmed: "bg-blue-100 text-blue-700 border-blue-200",
  pending: "bg-amber-100 text-amber-700 border-amber-200",
  checkedin: "bg-emerald-100 text-emerald-700 border-emerald-200",
  completed: "bg-slate-100 text-slate-600 border-slate-200",
  cancelled: "bg-red-100 text-red-600 border-red-200",
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  confirmed: <Clock size={11} />,
  pending: <AlertCircle size={11} />,
  checkedin: <CheckCircle size={11} />,
  completed: <CheckCircle size={11} />,
  cancelled: <XCircle size={11} />,
};

const STATUS_LABELS: Record<string, string> = {
  confirmed: "Terkonfirmasi",
  pending: "Pending",
  checkedin: "Checked In",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

export default function BookingView() {
  const { bookings, courts, selectedDate, setSelectedBooking } = useStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = bookings
    .filter((b) => b.date === selectedDate)
    .filter((b) => statusFilter === "all" || b.status === statusFilter)
    .filter((b) =>
      !search ||
      b.customerName.toLowerCase().includes(search.toLowerCase()) ||
      b.customerPhone.includes(search)
    )
    .sort((a, b) => a.startHour - b.startHour);

  const statuses = ["all", "confirmed", "checkedin", "pending", "completed", "cancelled"];

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-white border-b border-slate-200">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-lg font-bold text-slate-800">Daftar Reservasi</h1>
            <p className="text-xs text-slate-500">{filtered.length} booking – {format(new Date(selectedDate), "dd MMM yyyy")}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama / HP..."
                className="pl-8 pr-3 py-2 text-xs bg-slate-100 rounded-xl border border-transparent focus:border-slate-300 focus:outline-none w-40 transition-all focus:w-52"
              />
            </div>
          </div>
        </div>

        {/* Status Filter */}
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {statuses.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`flex-shrink-0 px-3 py-1 text-[11px] font-semibold rounded-full transition-all border ${
                statusFilter === s
                  ? "bg-slate-800 text-white border-slate-800"
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              }`}
            >
              {s === "all" ? "Semua" : STATUS_LABELS[s]}
              {s !== "all" && (
                <span className="ml-1 text-[9px] opacity-70">
                  ({bookings.filter((b) => b.date === selectedDate && b.status === s).length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Booking List */}
      <div className="flex-1 overflow-auto p-4">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400">
            <CalendarCheck size={40} className="mb-3 opacity-30" />
            <p className="text-sm font-medium">Tidak ada booking</p>
            <p className="text-xs mt-1">Ubah filter atau pilih tanggal lain</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((booking) => {
              const court = courts.find((c) => c.id === booking.courtId);
              return (
                <div
                  key={booking.id}
                  onClick={() => setSelectedBooking(booking)}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm p-3.5 cursor-pointer hover:shadow-md transition-shadow flex items-center gap-3"
                >
                  {/* Time */}
                  <div className="flex-shrink-0 w-14 text-center bg-slate-50 rounded-xl py-2">
                    <p className="text-sm font-bold text-slate-800 leading-tight">{String(booking.startHour).padStart(2, "0")}:00</p>
                    <p className="text-[9px] text-slate-400">{booking.duration}j</p>
                  </div>

                  {/* Court Color Line */}
                  <div className="w-0.5 h-12 rounded-full flex-shrink-0" style={{ backgroundColor: court?.color || "#94a3b8" }} />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-sm font-bold text-slate-800 truncate">{booking.customerName}</p>
                      {booking.isWalkIn && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium flex-shrink-0">Walk-in</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1"><Phone size={10} /> {booking.customerPhone}</span>
                      <span className="flex items-center gap-1"><MapPin size={10} /> {court?.name?.replace("Lapangan ", "") || "-"}</span>
                    </div>
                  </div>

                  {/* Right */}
                  <div className="flex-shrink-0 text-right">
                    <p className="text-sm font-bold text-slate-800">Rp{(booking.totalAmount / 1000).toFixed(0)}K</p>
                    <div className="flex items-center justify-end gap-1 mt-1">
                      <span className={`flex items-center gap-0.5 text-[10px] px-2 py-0.5 rounded-full border font-medium ${STATUS_COLORS[booking.status]}`}>
                        {STATUS_ICONS[booking.status]}
                        {STATUS_LABELS[booking.status]}
                      </span>
                    </div>
                    <span className={`text-[9px] font-medium ${booking.paymentStatus === "paid" ? "text-emerald-600" : booking.paymentStatus === "dp" ? "text-amber-600" : "text-red-500"}`}>
                      {booking.paymentStatus === "paid" ? "Lunas" : booking.paymentStatus === "dp" ? "DP" : "Belum Bayar"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <BookingDetailModal />
    </div>
  );
}
