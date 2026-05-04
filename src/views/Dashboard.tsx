import { useStore } from "../store/useStore";
import {
  TrendingUp, CalendarCheck, AlertCircle, Wrench, DollarSign
} from "lucide-react";
import BookingCell from "../components/BookingCell";
import WalkInModal from "../components/WalkInModal";
import BookingDetailModal from "../components/BookingDetailModal";

const HOURS = Array.from({ length: 18 }, (_, i) => i + 6); // 06:00 - 23:00

export default function Dashboard() {
  const { courts, bookings, selectedDate, setSelectedSlot, setShowBookingModal, showBookingModal } = useStore();
  const activeCourts = courts.filter((c) => c.status !== "closed");

  const todayBookings = bookings.filter((b) => b.date === selectedDate && b.status !== "cancelled");
  const confirmedCount = todayBookings.filter((b) => b.status === "confirmed" || b.status === "checkedin").length;
  const totalRevenue = todayBookings.filter((b) => b.paymentStatus === "paid").reduce((s, b) => s + b.paidAmount, 0);
  const pendingCount = todayBookings.filter((b) => b.paymentStatus === "unpaid" || b.paymentStatus === "dp").length;
  const occupancySlots = activeCourts.length * 18;
  const usedSlots = todayBookings.reduce((s, b) => s + b.duration, 0);
  const occupancyRate = occupancySlots > 0 ? Math.round((usedSlots / occupancySlots) * 100) : 0;

  const stats = [
    { label: "Booking Aktif", value: confirmedCount, icon: <CalendarCheck size={18} />, color: "emerald", sub: `${todayBookings.length} total hari ini` },
    { label: "Pendapatan", value: `Rp${(totalRevenue / 1000).toFixed(0)}K`, icon: <DollarSign size={18} />, color: "blue", sub: "hari ini (lunas)" },
    { label: "Occupancy", value: `${occupancyRate}%`, icon: <TrendingUp size={18} />, color: "violet", sub: `${usedSlots}/${occupancySlots} slot` },
    { label: "Pending Bayar", value: pendingCount, icon: <AlertCircle size={18} />, color: "amber", sub: "perlu konfirmasi" },
  ];

  const colorMap: Record<string, string> = {
    emerald: "from-emerald-500 to-teal-600",
    blue: "from-blue-500 to-indigo-600",
    violet: "from-violet-500 to-purple-600",
    amber: "from-amber-500 to-orange-500",
  };
  const bgMap: Record<string, string> = {
    emerald: "bg-emerald-50 border-emerald-100",
    blue: "bg-blue-50 border-blue-100",
    violet: "bg-violet-50 border-violet-100",
    amber: "bg-amber-50 border-amber-100",
  };

  const getBookingForSlot = (courtId: string, hour: number) => {
    return todayBookings.find((b) => b.courtId === courtId && hour >= b.startHour && hour < b.startHour + b.duration);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-slate-50">
      {/* Stats Row */}
      <div className="flex gap-3 px-4 pt-3 pb-2 flex-shrink-0">
        {stats.map((s) => (
          <div key={s.label} className={`flex-1 flex items-center gap-3 px-3 py-2.5 rounded-xl border ${bgMap[s.color]} min-w-0`}>
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${colorMap[s.color]} flex items-center justify-center text-white flex-shrink-0 shadow-sm`}>
              {s.icon}
            </div>
            <div className="min-w-0">
              <p className="text-lg font-bold text-slate-800 leading-tight">{s.value}</p>
              <p className="text-[10px] text-slate-500 leading-tight truncate">{s.label}</p>
              <p className="text-[9px] text-slate-400 leading-tight truncate">{s.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Court Status Bar */}
      <div className="flex gap-2 px-4 pb-2 flex-shrink-0 flex-wrap">
        {courts.map((court) => (
          <div
            key={court.id}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
              court.status === "active"
                ? "bg-white border-slate-200 text-slate-700"
                : court.status === "maintenance"
                ? "bg-amber-50 border-amber-200 text-amber-700"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: court.status === "active" ? court.color : court.status === "maintenance" ? "#f59e0b" : "#ef4444" }}
            />
            <span className="truncate max-w-[100px]">{court.name}</span>
            {court.status === "maintenance" && <Wrench size={10} />}
          </div>
        ))}
      </div>

      {/* Grid Calendar */}
      <div className="flex-1 overflow-auto px-4 pb-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-w-max">
          {/* Header Row */}
          <div className="flex sticky top-0 z-10 bg-slate-50 border-b border-slate-200">
            <div className="w-16 flex-shrink-0 border-r border-slate-200" />
            {activeCourts.map((court) => (
              <div
                key={court.id}
                className="flex-1 min-w-[110px] px-2 py-2 text-center border-r border-slate-200 last:border-r-0"
              >
                <div className="flex items-center justify-center gap-1.5 mb-0.5">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: court.color }} />
                  <p className="text-[11px] font-bold text-slate-700 truncate">{court.name}</p>
                </div>
                <div className="flex items-center justify-center gap-1">
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium ${
                      court.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {court.status === "active" ? "Aktif" : "Maintenance"}
                  </span>
                  <span className="text-[9px] text-slate-400">{court.sport}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Time Rows */}
          {HOURS.map((hour) => (
            <div key={hour} className="flex border-b border-slate-100 last:border-b-0 group">
              <div className="w-16 flex-shrink-0 flex items-center justify-center border-r border-slate-200 bg-slate-50 group-hover:bg-slate-100 transition-colors py-0.5">
                <span className="text-[10px] font-semibold text-slate-500">
                  {String(hour).padStart(2, "0")}:00
                </span>
              </div>
              {activeCourts.map((court) => {
                const booking = getBookingForSlot(court.id, hour);
                const isStart = booking?.startHour === hour;
                const isOccupied = !!booking;
                const isMaintenance = court.status === "maintenance";

                return (
                  <BookingCell
                    key={court.id}
                    court={court}
                    hour={hour}
                    booking={booking && isStart ? booking : undefined}
                    isOccupied={isOccupied && !isStart}
                    isMaintenance={isMaintenance}
                    onEmpty={() => {
                      if (!isMaintenance) {
                        setSelectedSlot({ courtId: court.id, hour });
                        setShowBookingModal(true);
                      }
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      <WalkInModal />
      <BookingDetailModal />

      {/* New Booking Modal from grid click */}
      {showBookingModal && <NewBookingModal />}
    </div>
  );
}

function NewBookingModal() {
  const { setShowBookingModal, selectedSlot, courts, selectedDate, addBooking, calculatePrice } = useStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [duration, setDuration] = useState(1);
  const [payMethod, setPayMethod] = useState<"cash" | "qris" | "transfer" | "ewallet" | "deposit">("cash");
  const [payStatus, setPayStatus] = useState<"paid" | "dp" | "unpaid">("paid");

  const court = courts.find((c) => c.id === selectedSlot?.courtId);
  const price = selectedSlot ? calculatePrice(selectedSlot.courtId, selectedDate, selectedSlot.hour, duration) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot || !name || !phone) return;
    addBooking({
      courtId: selectedSlot.courtId,
      customerName: name,
      customerPhone: phone,
      date: selectedDate,
      startHour: selectedSlot.hour,
      duration,
      status: "confirmed",
      paymentMethod: payMethod,
      paymentStatus: payStatus,
      totalAmount: price,
      paidAmount: payStatus === "paid" ? price : payStatus === "dp" ? Math.floor(price / 2) : 0,
      isWalkIn: false,
    });
    setShowBookingModal(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between" style={{ background: court?.color || "#3b82f6" }}>
          <div>
            <p className="text-xs font-bold text-white">{court?.name}</p>
            <p className="text-[10px] text-white/80">{String(selectedSlot?.hour || 0).padStart(2, "0")}:00 – {selectedDate}</p>
          </div>
          <button onClick={() => setShowBookingModal(false)} className="p-1.5 bg-white/20 rounded-lg text-white">
            <X size={14} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama Pelanggan" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400" />
          <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="No. HP" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400" />
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-1.5">Durasi</p>
            <div className="flex gap-2">
              {[1,2,3,4].map(d => (
                <button key={d} type="button" onClick={() => setDuration(d)} className={`flex-1 py-2 text-xs font-semibold rounded-xl border ${duration === d ? "bg-blue-500 text-white border-blue-500" : "border-slate-200 text-slate-600"}`}>{d}j</button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            {(["cash","qris","transfer","ewallet","deposit"] as const).map(m => (
              <button key={m} type="button" onClick={() => setPayMethod(m)} className={`flex-1 py-1.5 text-[10px] font-semibold rounded-lg border ${payMethod === m ? "bg-slate-800 text-white" : "border-slate-200 text-slate-600"}`}>{m === "ewallet" ? "EWallet" : m}</button>
            ))}
          </div>
          <div className="flex gap-2">
            {(["paid","dp","unpaid"] as const).map(s => (
              <button key={s} type="button" onClick={() => setPayStatus(s)} className={`flex-1 py-1.5 text-[10px] font-semibold rounded-lg border ${payStatus === s ? (s === "paid" ? "bg-emerald-500 text-white" : s === "dp" ? "bg-amber-500 text-white" : "bg-red-100 text-red-700") : "border-slate-200 text-slate-600"}`}>{s === "paid" ? "Lunas" : s === "dp" ? "DP 50%" : "Belum"}</button>
            ))}
          </div>
          <div className="flex justify-between items-center bg-slate-50 rounded-xl p-3">
            <span className="text-xs text-slate-500">Total</span>
            <span className="text-base font-bold text-blue-600">Rp{price.toLocaleString("id")}</span>
          </div>
          <button type="submit" className="w-full py-2.5 text-sm font-bold text-white rounded-xl transition-all" style={{ background: court?.color || "#3b82f6" }}>
            Simpan Booking
          </button>
        </form>
      </div>
    </div>
  );
}

import { useState } from "react";
import { X } from "lucide-react";
