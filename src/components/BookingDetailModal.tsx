import { useStore } from "../store/useStore";
import { X, Phone, Clock, CreditCard, MapPin, QrCode, CheckCircle, XCircle, Calendar } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";

const statusLabel: Record<string, string> = {
  confirmed: "Terkonfirmasi",
  pending: "Pending",
  checkedin: "Checked In",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

const statusColor: Record<string, string> = {
  confirmed: "bg-blue-100 text-blue-700",
  pending: "bg-amber-100 text-amber-700",
  checkedin: "bg-emerald-100 text-emerald-700",
  completed: "bg-slate-100 text-slate-600",
  cancelled: "bg-red-100 text-red-700",
};

const payLabel: Record<string, string> = {
  paid: "Lunas",
  dp: "DP",
  unpaid: "Belum Bayar",
};

export default function BookingDetailModal() {
  const { selectedBooking, setSelectedBooking, courts, cancelBooking, checkInBooking, updateBooking, addNotification } = useStore();
  const [showPaymentInput, setShowPaymentInput] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);

  if (!selectedBooking) return null;

  const court = courts.find((c) => c.id === selectedBooking.courtId);
  const remaining = selectedBooking.totalAmount - selectedBooking.paidAmount;

  const handleCustomPayment = async () => {
    const newPaidAmount = selectedBooking.paidAmount + paymentAmount;
    if (newPaidAmount >= selectedBooking.totalAmount) {
      await updateBooking(selectedBooking.id, { paidAmount: selectedBooking.totalAmount, paymentStatus: "paid" });
      addNotification({ type: "success", message: "Pembayaran lunas!" });
    } else {
      await updateBooking(selectedBooking.id, { paidAmount: newPaidAmount, paymentStatus: "dp" });
      addNotification({ type: "success", message: `Pembayaran DP sebesar Rp${paymentAmount.toLocaleString("id")} berhasil!` });
    }
    setSelectedBooking(null);
  };

  const handleCheckIn = async () => {
    await checkInBooking(selectedBooking.id);
    addNotification({ type: "success", message: "Member berhasil Check-in!" });
    setSelectedBooking(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
        {/* Header */}
        <div
          className="px-5 py-4 text-white relative"
          style={{ background: `linear-gradient(135deg, ${court?.color || "#3b82f6"}, ${court?.color || "#3b82f6"}cc)` }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider opacity-80">Detail Reservasi</p>
              <h2 className="text-sm font-bold mt-0.5">{selectedBooking.customerName}</h2>
              <p className="text-xs opacity-80 flex items-center gap-1 mt-0.5">
                <MapPin size={10} /> {court?.name}
              </p>
            </div>
            <button onClick={() => setSelectedBooking(null)} className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30">
              <X size={14} />
            </button>
          </div>
          {/* QR Mock */}
          <div className="mt-3 flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
              <QrCode size={28} style={{ color: court?.color || "#3b82f6" }} />
            </div>
            <div>
              <p className="text-[9px] opacity-70">Booking ID</p>
              <p className="text-xs font-mono font-bold">{selectedBooking.id.toUpperCase()}</p>
              <span className={`text-[9px] px-2 py-0.5 rounded-full font-medium bg-white/20`}>
                {statusLabel[selectedBooking.status]}
              </span>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="px-5 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <InfoRow icon={<Calendar size={12} />} label="Tanggal" value={format(new Date(selectedBooking.date), "dd MMM yyyy")} />
            <InfoRow icon={<Clock size={12} />} label="Waktu" value={`${String(selectedBooking.startHour).padStart(2, "0")}:00 – ${String(selectedBooking.startHour + selectedBooking.duration).padStart(2, "0")}:00`} />
            <InfoRow icon={<Phone size={12} />} label="No. HP" value={selectedBooking.customerPhone} />
            <InfoRow icon={<CreditCard size={12} />} label="Metode" value={selectedBooking.paymentMethod.toUpperCase()} />
          </div>

          {/* Payment Summary */}
          <div className="bg-slate-50 rounded-xl p-3 space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Total Tagihan</span>
              <span className="font-semibold text-slate-800">Rp{selectedBooking.totalAmount.toLocaleString("id")}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Sudah Dibayar</span>
              <span className="font-semibold text-emerald-600">Rp{selectedBooking.paidAmount.toLocaleString("id")}</span>
            </div>
            {remaining > 0 && (
              <div className="flex justify-between text-xs border-t border-slate-200 pt-1.5 mt-1.5">
                <span className="text-red-500 font-medium">Sisa Bayar</span>
                <span className="font-bold text-red-600">Rp{remaining.toLocaleString("id")}</span>
              </div>
            )}
            <div className="flex justify-end">
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                selectedBooking.paymentStatus === "paid" ? "bg-emerald-100 text-emerald-700" :
                selectedBooking.paymentStatus === "dp" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
              }`}>
                {payLabel[selectedBooking.paymentStatus]}
              </span>
            </div>
          </div>

          {/* Status */}
          <div className="flex items-center gap-1.5">
            <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold ${statusColor[selectedBooking.status]}`}>
              {statusLabel[selectedBooking.status]}
            </span>
            {selectedBooking.isWalkIn && (
              <span className="text-[10px] px-2.5 py-1 rounded-full font-semibold bg-purple-100 text-purple-700">Walk-in</span>
            )}
            {selectedBooking.checkInTime && (
              <span className="text-[10px] text-slate-400">
                Check-in: {format(new Date(selectedBooking.checkInTime), "HH:mm")}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="px-5 pb-5 flex gap-2 flex-col">
          {showPaymentInput ? (
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-3 mb-2">
              <p className="text-xs font-bold text-slate-700">Input Pembayaran</p>
              <div>
                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Nominal (Rp)</label>
                <input
                  type="number"
                  value={paymentAmount || ''}
                  onChange={(e) => setPaymentAmount(parseInt(e.target.value, 10) || 0)}
                  placeholder="Masukkan jumlah..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={handleCustomPayment}
                  disabled={paymentAmount <= 0}
                  className="flex-1 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  Bayar
                </button>
                <button
                  onClick={() => { setShowPaymentInput(false); setPaymentAmount(0); }}
                  className="flex-1 py-2 bg-slate-200 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-300"
                >
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2 flex-wrap">
              {selectedBooking.status === "confirmed" && (
                <button
                  onClick={handleCheckIn}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-emerald-500 text-white text-xs font-bold rounded-xl hover:bg-emerald-600 transition-all"
                >
                  <CheckCircle size={14} /> Check-In
                </button>
              )}
              {remaining > 0 && selectedBooking.status !== "cancelled" && (
                <button
                  onClick={() => setShowPaymentInput(true)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-blue-500 text-white text-xs font-bold rounded-xl hover:bg-blue-600 transition-all"
                >
                  <CreditCard size={14} /> Update Bayar
                </button>
              )}
              {selectedBooking.status !== "cancelled" && selectedBooking.status !== "completed" && (
                <button
                  onClick={async () => { await cancelBooking(selectedBooking.id); setSelectedBooking(null); }}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 bg-red-50 text-red-600 text-xs font-bold rounded-xl hover:bg-red-100 transition-all border border-red-200"
                >
                  <XCircle size={14} />
                </button>
              )}
              <button
                onClick={() => setSelectedBooking(null)}
                className="px-3 py-2.5 text-xs font-semibold text-slate-600 rounded-xl hover:bg-slate-100 transition-all"
              >
                Tutup
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <p className="text-[9px] text-slate-400 flex items-center gap-1 mb-0.5">{icon} {label}</p>
      <p className="text-xs font-semibold text-slate-800 truncate">{value}</p>
    </div>
  );
}
