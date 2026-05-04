import { useState } from "react";
import { useStore, Sport, PricingRule } from "../store/useStore";
import { Plus, Tag, Trash2, X, Clock, Sun, Moon, Calendar } from "lucide-react";

const SPORTS: (Sport | "all")[] = ["all", "Badminton", "Futsal", "Basket", "Tenis", "Voli"];
const DAY_TYPES = ["all", "weekday", "weekend", "holiday"] as const;
const MEMBER_TYPES = ["all", "regular", "community"] as const;
const HOURS = Array.from({ length: 18 }, (_, i) => i + 6);

const dayLabel: Record<string, string> = { all: "Semua Hari", weekday: "Hari Kerja", weekend: "Weekend", holiday: "Libur Nasional" };
const memberLabel: Record<string, string> = { all: "Semua Member", regular: "Reguler", community: "Komunitas" };

export default function PricingView() {
  const { pricingRules, addPricingRule, deletePricingRule } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<Omit<PricingRule, "id">>({
    name: "",
    sport: "Badminton",
    dayType: "weekday",
    startHour: 6,
    endHour: 12,
    memberType: "all",
    pricePerHour: 60000,
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addPricingRule(form);
    setShowAdd(false);
    setForm({ name: "", sport: "Badminton", dayType: "weekday", startHour: 6, endHour: 12, memberType: "all", pricePerHour: 60000 });
  };

  const timeOfDay = (startHour: number) => {
    if (startHour < 12) return { label: "Pagi", icon: <Sun size={11} className="text-yellow-500" />, color: "bg-yellow-50 text-yellow-700 border-yellow-200" };
    if (startHour < 17) return { label: "Siang", icon: <Sun size={11} className="text-orange-500" />, color: "bg-orange-50 text-orange-700 border-orange-200" };
    return { label: "Malam", icon: <Moon size={11} className="text-indigo-500" />, color: "bg-indigo-50 text-indigo-700 border-indigo-200" };
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-auto">
      <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-800">Dynamic Pricing Engine</h1>
          <p className="text-xs text-slate-500">{pricingRules.length} aturan harga aktif</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 px-4 py-2 bg-violet-500 text-white text-sm font-semibold rounded-xl hover:bg-violet-600 transition-all shadow-sm">
          <Plus size={16} /> Tambah Aturan
        </button>
      </div>

      {/* Info Banner */}
      <div className="mx-6 mt-4 bg-violet-50 border border-violet-200 rounded-xl p-3 flex items-start gap-2">
        <Tag size={14} className="text-violet-500 mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-xs font-semibold text-violet-700">Dynamic Pricing Engine Aktif</p>
          <p className="text-[11px] text-violet-600 mt-0.5">Harga dihitung otomatis berdasarkan waktu, tipe hari, dan tipe member. Aturan lebih spesifik akan diprioritaskan.</p>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {pricingRules.map((rule) => {
          const tod = timeOfDay(rule.startHour);
          return (
            <div key={rule.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-slate-800 truncate">{rule.name}</h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium border ${tod.color} flex items-center gap-0.5`}>
                      {tod.icon} {tod.label}
                    </span>
                    {rule.sport !== "all" && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full font-medium bg-slate-100 text-slate-600 border border-slate-200">{rule.sport}</span>
                    )}
                  </div>
                </div>
                <button onClick={() => deletePricingRule(rule.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-all ml-2">
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Clock size={12} className="text-slate-400" />
                  <span className="text-xs text-slate-600">{String(rule.startHour).padStart(2, "0")}:00 – {String(rule.endHour).padStart(2, "0")}:00</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={12} className="text-slate-400" />
                  <span className="text-xs text-slate-600">{dayLabel[rule.dayType]}</span>
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                  <span className="text-[10px] text-slate-500 bg-slate-50 px-2 py-0.5 rounded-full">{memberLabel[rule.memberType]}</span>
                  <span className="text-base font-bold text-violet-600">Rp{rule.pricePerHour.toLocaleString("id")}<span className="text-xs font-normal text-slate-400">/jam</span></span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white">
              <h3 className="font-bold text-sm">Tambah Aturan Harga</h3>
              <button onClick={() => setShowAdd(false)} className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30"><X size={14} /></button>
            </div>
            <form onSubmit={handleAdd} className="p-5 space-y-3">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama aturan harga" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400" />
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-1 block">Olahraga</label>
                  <select value={form.sport} onChange={(e) => setForm({ ...form, sport: e.target.value as Sport | "all" })} className="w-full px-2 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white">
                    {SPORTS.map(s => <option key={s} value={s}>{s === "all" ? "Semua" : s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-1 block">Tipe Hari</label>
                  <select value={form.dayType} onChange={(e) => setForm({ ...form, dayType: e.target.value as typeof form.dayType })} className="w-full px-2 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white">
                    {DAY_TYPES.map(d => <option key={d} value={d}>{dayLabel[d]}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-1 block">Jam Mulai</label>
                  <select value={form.startHour} onChange={(e) => setForm({ ...form, startHour: Number(e.target.value) })} className="w-full px-2 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white">
                    {HOURS.map(h => <option key={h} value={h}>{String(h).padStart(2,"0")}:00</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-1 block">Jam Selesai</label>
                  <select value={form.endHour} onChange={(e) => setForm({ ...form, endHour: Number(e.target.value) })} className="w-full px-2 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white">
                    {HOURS.filter(h => h > form.startHour).map(h => <option key={h} value={h}>{String(h).padStart(2,"0")}:00</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Tipe Member</label>
                <div className="flex gap-2">
                  {MEMBER_TYPES.map(t => (
                    <button key={t} type="button" onClick={() => setForm({ ...form, memberType: t })} className={`flex-1 py-1.5 text-[10px] font-semibold rounded-lg border transition-all ${form.memberType === t ? "bg-violet-500 text-white border-violet-500" : "border-slate-200 text-slate-600"}`}>
                      {memberLabel[t]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Harga per Jam (Rp)</label>
                <input type="number" required value={form.pricePerHour} onChange={(e) => setForm({ ...form, pricePerHour: Number(e.target.value) })} step={5000} min={0} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400" />
              </div>

              <button type="submit" className="w-full py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-bold rounded-xl hover:opacity-90">
                Simpan Aturan Harga
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
