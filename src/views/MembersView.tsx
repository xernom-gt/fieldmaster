import { useState } from "react";
import { useStore } from "../store/useStore";
import { Plus, Users, Wallet, TrendingUp, Phone, Mail, X, PlusCircle } from "lucide-react";

export default function MembersView() {
  const { members, addMember, topUpDeposit } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [topUpId, setTopUpId] = useState<string | null>(null);
  const [topUpAmount, setTopUpAmount] = useState(200000);
  const [filter, setFilter] = useState<"all" | "regular" | "community">("all");
  const [form, setForm] = useState({ name: "", phone: "", email: "", type: "regular" as "regular" | "community", depositBalance: 0 });

  const filtered = members.filter((m) => filter === "all" || m.type === filter);
  const totalDeposit = members.reduce((s, m) => s + m.depositBalance, 0);
  const totalBookings = members.reduce((s, m) => s + m.totalBookings, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addMember(form);
    setForm({ name: "", phone: "", email: "", type: "regular", depositBalance: 0 });
    setShowAdd(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-auto">
      <div className="px-6 py-4 bg-white border-b border-slate-200">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-lg font-bold text-slate-800">Manajemen Member</h1>
            <p className="text-xs text-slate-500">{members.length} member terdaftar</p>
          </div>
          <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white text-sm font-semibold rounded-xl hover:bg-emerald-600 transition-all shadow-sm">
            <Plus size={16} /> Tambah Member
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-blue-50 border border-blue-100 rounded-xl px-3 py-2.5 flex items-center gap-2">
            <Users size={16} className="text-blue-500" />
            <div>
              <p className="text-sm font-bold text-blue-700">{members.length}</p>
              <p className="text-[10px] text-blue-500">Total Member</p>
            </div>
          </div>
          <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2.5 flex items-center gap-2">
            <Wallet size={16} className="text-emerald-500" />
            <div>
              <p className="text-sm font-bold text-emerald-700">Rp{(totalDeposit / 1000).toFixed(0)}K</p>
              <p className="text-[10px] text-emerald-500">Total Deposit</p>
            </div>
          </div>
          <div className="bg-violet-50 border border-violet-100 rounded-xl px-3 py-2.5 flex items-center gap-2">
            <TrendingUp size={16} className="text-violet-500" />
            <div>
              <p className="text-sm font-bold text-violet-700">{totalBookings}</p>
              <p className="text-[10px] text-violet-500">Total Booking</p>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mt-3">
          {(["all", "regular", "community"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 text-xs font-semibold rounded-full transition-all ${
                filter === f ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {f === "all" ? "Semua" : f === "regular" ? "Reguler" : "Komunitas"}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((member) => (
          <div key={member.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3 mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0 ${member.type === "community" ? "bg-gradient-to-br from-violet-500 to-purple-600" : "bg-gradient-to-br from-blue-500 to-indigo-600"}`}>
                {member.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-slate-800 truncate">{member.name}</h3>
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-semibold ${member.type === "community" ? "bg-violet-100 text-violet-700" : "bg-blue-100 text-blue-700"}`}>
                  {member.type === "community" ? "Komunitas" : "Reguler"}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 mb-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <Phone size={11} className="text-slate-400" /> {member.phone}
              </div>
              {member.email && (
                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                  <Mail size={11} className="text-slate-400" /> {member.email}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="bg-emerald-50 rounded-xl p-2 text-center">
                <p className="text-xs font-bold text-emerald-700">Rp{(member.depositBalance / 1000).toFixed(0)}K</p>
                <p className="text-[9px] text-emerald-500">Saldo Deposit</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-2 text-center">
                <p className="text-xs font-bold text-slate-700">{member.totalBookings}x</p>
                <p className="text-[9px] text-slate-500">Total Booking</p>
              </div>
            </div>

            <button
              onClick={() => setTopUpId(member.id)}
              className="w-full flex items-center justify-center gap-1.5 py-2 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-xl hover:bg-emerald-100 border border-emerald-200 transition-all"
            >
              <PlusCircle size={13} /> Top-up Deposit
            </button>
          </div>
        ))}
      </div>

      {/* Top-up Modal */}
      {topUpId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800">Top-up Deposit</h3>
              <button onClick={() => setTopUpId(null)}><X size={16} className="text-slate-500" /></button>
            </div>
            <p className="text-xs text-slate-500 mb-3">Member: <span className="font-semibold text-slate-700">{members.find(m => m.id === topUpId)?.name}</span></p>
            <p className="text-xs text-slate-500 mb-1">Saldo saat ini: <span className="font-semibold text-emerald-600">Rp{(members.find(m => m.id === topUpId)?.depositBalance || 0).toLocaleString("id")}</span></p>
            <div className="mb-3">
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Jumlah Top-up (Rp)</label>
              <input
                type="number"
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(Number(e.target.value))}
                step={50000}
                min={50000}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <div className="flex gap-2 mb-3">
              {[100000, 200000, 500000, 1000000].map((a) => (
                <button key={a} onClick={() => setTopUpAmount(a)} className={`flex-1 py-1.5 text-[10px] font-semibold rounded-lg border transition-all ${topUpAmount === a ? "bg-emerald-500 text-white border-emerald-500" : "border-slate-200 text-slate-600 hover:border-emerald-300"}`}>
                  {a >= 1000000 ? `${a/1000000}jt` : `${a/1000}K`}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => { topUpDeposit(topUpId, topUpAmount); setTopUpId(null); }}
                className="flex-1 py-2.5 bg-emerald-500 text-white text-sm font-bold rounded-xl hover:bg-emerald-600"
              >
                Konfirmasi Top-up
              </button>
              <button onClick={() => setTopUpId(null)} className="px-4 py-2 text-sm text-slate-600 rounded-xl hover:bg-slate-100">Batal</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
              <h3 className="font-bold text-sm">Tambah Member Baru</h3>
              <button onClick={() => setShowAdd(false)} className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30"><X size={14} /></button>
            </div>
            <form onSubmit={handleAdd} className="p-5 space-y-3">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama Lengkap / Komunitas" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400" />
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Nomor HP" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400" />
              <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email (opsional)" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400" />
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Tipe Member</label>
                <div className="flex gap-2">
                  {(["regular", "community"] as const).map((t) => (
                    <button key={t} type="button" onClick={() => setForm({ ...form, type: t })} className={`flex-1 py-2 text-xs font-semibold rounded-xl border transition-all ${form.type === t ? "bg-blue-500 text-white border-blue-500" : "border-slate-200 text-slate-600"}`}>
                      {t === "regular" ? "Reguler" : "Komunitas"}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Saldo Deposit Awal (Rp)</label>
                <input type="number" value={form.depositBalance} onChange={(e) => setForm({ ...form, depositBalance: Number(e.target.value) })} step={50000} min={0} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold rounded-xl hover:opacity-90">
                Daftarkan Member
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
