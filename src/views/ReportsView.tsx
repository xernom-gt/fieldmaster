import { useStore } from "../store/useStore";
import { format, subDays, parseISO } from "date-fns";
import { id } from "date-fns/locale";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area
} from "recharts";
import { TrendingUp, DollarSign, CalendarCheck, Target } from "lucide-react";

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444"];

export default function ReportsView() {
  const { bookings, courts, selectedDate } = useStore();

  // Last 7 days revenue data
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = format(subDays(new Date(), 6 - i), "yyyy-MM-dd");
    const dayBookings = bookings.filter((b) => b.date === date && b.status !== "cancelled");
    const revenue = dayBookings.reduce((s, b) => s + b.paidAmount, 0);
    const bookingCount = dayBookings.length;
    return {
      day: format(parseISO(date), "EEE", { locale: id }),
      date,
      revenue,
      bookings: bookingCount,
    };
  });

  // Occupancy by court
  const todayBookings = bookings.filter((b) => b.date === selectedDate && b.status !== "cancelled");
  const courtOccupancy = courts.map((court) => {
    const courtBookings = todayBookings.filter((b) => b.courtId === court.id);
    const usedSlots = courtBookings.reduce((s, b) => s + b.duration, 0);
    const totalSlots = 18; // 06:00-23:00
    return {
      name: court.name.replace("Lapangan ", "").substring(0, 12),
      pct: Math.round((usedSlots / totalSlots) * 100),
      used: usedSlots,
      color: court.color,
    };
  });

  // Payment method distribution
  const paymentDist = ["cash", "qris", "transfer", "ewallet", "deposit"].map((method) => ({
    name: method === "ewallet" ? "E-Wallet" : method.toUpperCase(),
    value: bookings.filter((b) => b.paymentMethod === method && b.status !== "cancelled").length,
  })).filter((d) => d.value > 0);

  // Revenue summary
  const totalRevenue = bookings.filter((b) => b.paymentStatus === "paid").reduce((s, b) => s + b.paidAmount, 0);
  const totalBookings = bookings.filter((b) => b.status !== "cancelled").length;
  const avgRevPerBooking = totalBookings > 0 ? Math.round(totalRevenue / totalBookings) : 0;
  const pendingRevenue = bookings.filter((b) => b.paymentStatus !== "paid" && b.status !== "cancelled").reduce((s, b) => s + (b.totalAmount - b.paidAmount), 0);

  const kpis = [
    { label: "Total Pendapatan", value: `Rp${(totalRevenue / 1000000).toFixed(1)}jt`, icon: <DollarSign size={18} />, color: "emerald", sub: "semua waktu" },
    { label: "Total Booking", value: totalBookings, icon: <CalendarCheck size={18} />, color: "blue", sub: `${bookings.filter(b => b.status === "cancelled").length} dibatalkan` },
    { label: "Avg/Booking", value: `Rp${(avgRevPerBooking / 1000).toFixed(0)}K`, icon: <TrendingUp size={18} />, color: "violet", sub: "pendapatan rata-rata" },
    { label: "Piutang", value: `Rp${(pendingRevenue / 1000).toFixed(0)}K`, icon: <Target size={18} />, color: "amber", sub: "belum dilunasi" },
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

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-auto">
      <div className="px-6 py-4 bg-white border-b border-slate-200">
        <h1 className="text-lg font-bold text-slate-800">Laporan & Analitik</h1>
        <p className="text-xs text-slate-500">Business intelligence dashboard</p>
      </div>

      <div className="p-5 space-y-5">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {kpis.map((k) => (
            <div key={k.label} className={`flex items-center gap-3 px-3 py-3 rounded-xl border ${bgMap[k.color]}`}>
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colorMap[k.color]} flex items-center justify-center text-white flex-shrink-0 shadow-sm`}>
                {k.icon}
              </div>
              <div>
                <p className="text-base font-bold text-slate-800 leading-tight">{k.value}</p>
                <p className="text-[10px] text-slate-500 leading-tight">{k.label}</p>
                <p className="text-[9px] text-slate-400">{k.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Revenue 7 Days */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <h3 className="text-sm font-bold text-slate-800 mb-1">Pendapatan 7 Hari Terakhir</h3>
            <p className="text-[10px] text-slate-400 mb-4">Revenue harian dalam ribuan (Rp)</p>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={last7Days}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}K`} />
                <Tooltip formatter={(v: unknown) => [`Rp${Number(v).toLocaleString("id")}`, "Pendapatan"]} contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: 11 }} />
                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2.5} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Payment Methods */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <h3 className="text-sm font-bold text-slate-800 mb-1">Metode Pembayaran</h3>
            <p className="text-[10px] text-slate-400 mb-3">Distribusi semua booking</p>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={paymentDist} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                  {paymentDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: "12px", fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Court Occupancy */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <h3 className="text-sm font-bold text-slate-800 mb-1">Occupancy Rate Lapangan</h3>
            <p className="text-[10px] text-slate-400 mb-4">Persentase pemakaian hari ini</p>
            <div className="space-y-3">
              {courtOccupancy.map((c) => (
                <div key={c.name}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }} />
                      <span className="text-xs text-slate-700 font-medium truncate max-w-[150px]">{c.name}</span>
                    </div>
                    <span className="text-xs font-bold text-slate-800">{c.pct}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${c.pct}%`, backgroundColor: c.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bookings Trend */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <h3 className="text-sm font-bold text-slate-800 mb-1">Tren Jumlah Booking</h3>
            <p className="text-[10px] text-slate-400 mb-4">7 hari terakhir</p>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={last7Days} barSize={24}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: "12px", fontSize: 11 }} />
                <Bar dataKey="bookings" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Booking" />
              </BarChart>
            </ResponsiveContainer>
          </div>
      </div>
    </div>
  );
}
