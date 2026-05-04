import { useState } from "react";
import { useStore } from "../store/useStore";
import { X, Zap, Phone, User, Clock, CreditCard } from "lucide-react";
import { format } from "date-fns";

export default function WalkInModal() {
  const { showWalkInModal, setShowWalkInModal, courts, selectedDate, addBooking, calculatePrice, selectedSlot } = useStore();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [courtId, setCourtId] = useState(selectedSlot?.courtId || courts.find((c) => c.status === "active")?.id || "");
  const [startHour, setStartHour] = useState(selectedSlot?.hour || new Date().getHours() || 8);
  const [duration, setDuration] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "qris" | "transfer" | "ewallet" | "deposit">("cash");
  const [paymentStatus, setPaymentStatus] = useState<"paid" | "dp" | "unpaid">("paid");

  if (!showWalkInModal) return null;

  const activeCourts = courts.filter((c) => c.status === "active");
  const price = courtId ? calculatePrice(courtId, selectedDate, startHour, duration) : 0;
  const hours = Array.from({ length: 18 }, (_, i) => i + 6);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !courtId) return;
    
    let dpAmount = Math.floor(price / 2);
    if (paymentStatus === "dp") {
      const el = document.getElementById("hidden-dp-input") as HTMLInputElement;
      if (el && el.value) dpAmount = parseInt(el.value, 10);
    }
    
    const paidAmount = paymentStatus === "paid" ? price : paymentStatus === "dp" ? dpAmount : 0;

    await addBooking({
      courtId,
      customerName: name,
      customerPhone: phone,
      date: selectedDate,
      startHour,
      duration,
      status: "confirmed",
      paymentMethod,
      paymentStatus,
      totalAmount: price,
      paidAmount,
      isWalkIn: true,
    });
    
    // Notification handled by addBooking in store, but we can add specific here
    useStore.getState().addNotification({ type: "success", message: "Booking berhasil dibuat!" });
    
    if (paymentMethod !== "cash" && paymentMethod !== "deposit") {
      useStore.getState().addNotification({ type: "info", message: "Membuka halaman pembayaran Mayar.id..." });
      setTimeout(() => {
        window.open(`https://mayar.id/demo-payment?amount=${paidAmount}`, '_blank');
      }, 500);
    }

    setName("");
    setPhone("");
    setDuration(1);
    setShowWalkInModal(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <Zap size={16} />
          </div>
          <div>
            <h2 className="text-sm font-bold">Quick Walk-in Booking</h2>
            <p className="text-xs text-emerald-100">{format(new Date(selectedDate), "EEEE, d MMM yyyy")}</p>
          </div>
          <button onClick={() => setShowWalkInModal(false)} className="ml-auto p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-all">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Customer Info */}
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1"><User size={11} /> Nama Pelanggan</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Masukkan nama..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1"><Phone size={11} /> No. HP</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder="08xxxxxxxxxx"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
              />
            </div>
          </div>

          {/* Court & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Lapangan</label>
              <select
                value={courtId}
                onChange={(e) => setCourtId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white"
              >
                {activeCourts.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1"><Clock size={11} /> Mulai Jam</label>
              <select
                value={startHour}
                onChange={(e) => setStartHour(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white"
              >
                {hours.map((h) => (
                  <option key={h} value={h}>{String(h).padStart(2, "0")}:00</option>
                ))}
              </select>
            </div>
          </div>

          {/* Duration */}
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-2 block">Durasi</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDuration(d)}
                  className={`flex-1 py-2 text-xs font-semibold rounded-xl border transition-all ${
                    duration === d
                      ? "bg-emerald-500 text-white border-emerald-500 shadow-sm"
                      : "border-slate-200 text-slate-600 hover:border-emerald-300"
                  }`}
                >
                  {d}j
                </button>
              ))}
            </div>
          </div>

          {/* Payment */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-600 flex items-center gap-1"><CreditCard size={11} /> Metode Bayar</label>
            <div className="grid grid-cols-3 gap-2">
              {(["cash", "qris", "transfer", "ewallet", "deposit"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMethod(m)}
                  className={`py-1.5 text-[11px] font-semibold rounded-lg border capitalize transition-all ${
                    paymentMethod === m ? "bg-slate-800 text-white border-slate-800" : "border-slate-200 text-slate-600 hover:border-slate-400"
                  }`}
                >
                  {m === "ewallet" ? "E-Wallet" : m.toUpperCase()}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              {(["paid", "dp", "unpaid"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setPaymentStatus(s)}
                  className={`flex-1 py-1.5 text-[11px] font-semibold rounded-lg border transition-all ${
                    paymentStatus === s
                      ? s === "paid" ? "bg-emerald-500 text-white border-emerald-500" : s === "dp" ? "bg-amber-500 text-white border-amber-500" : "bg-red-100 text-red-700 border-red-300"
                      : "border-slate-200 text-slate-600 hover:border-slate-400"
                  }`}
                >
                  {s === "paid" ? "Lunas" : s === "dp" ? "DP" : "Belum Bayar"}
                </button>
              ))}
            </div>
            {paymentStatus === "dp" && (
              <div className="mt-2">
                <input
                  type="number"
                  placeholder="Nominal DP (Rp)"
                  onChange={(e) => {
                    const el = document.getElementById("hidden-dp-input") as HTMLInputElement;
                    if (el) el.value = e.target.value;
                  }}
                  className="w-full px-3 py-2 text-xs border border-amber-200 bg-amber-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
                <input type="hidden" id="hidden-dp-input" defaultValue={price * 0.5} />
              </div>
            )}
          </div>

          {/* Price Summary */}
          <div className="bg-slate-50 rounded-xl p-3 flex items-center justify-between">
            <span className="text-xs text-slate-600">Total Harga</span>
            <span className="text-lg font-bold text-emerald-600">Rp{price.toLocaleString("id")}</span>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-bold rounded-xl hover:shadow-md transition-all hover:opacity-90"
          >
            ⚡ Konfirmasi Booking
          </button>
        </form>
      </div>
    </div>
  );
}
