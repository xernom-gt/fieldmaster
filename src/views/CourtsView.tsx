import { useState } from "react";
import { useStore, Sport, CourtStatus } from "../store/useStore";
import { Plus, Wrench, Trash2, Edit3, X, CheckCircle, AlertTriangle, Crown } from "lucide-react";

const SPORTS: Sport[] = ["Badminton", "Futsal", "Basket", "Tenis", "Voli"];
const STATUS_OPTIONS: { value: CourtStatus; label: string }[] = [
  { value: "active", label: "Aktif" },
  { value: "maintenance", label: "Maintenance" },
  { value: "closed", label: "Tutup" },
];

export default function CourtsView() {
  const { courts, addCourt, updateCourt, deleteCourt, toggleMaintenanceMode, canAddCourt, getCourtLimit, addNotification, setActiveView } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [maintenanceNote, setMaintenanceNote] = useState("");
  const [showMaintModal, setShowMaintModal] = useState<string | null>(null);

  const [form, setForm] = useState({ name: "", sport: "Badminton" as Sport, status: "active" as CourtStatus, pricePerHour: 75000 });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addCourt({ ...form, color: "#3b82f6" });
    setForm({ name: "", sport: "Badminton", status: "active", pricePerHour: 75000 });
    setShowAdd(false);
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editId) return;
    updateCourt(editId, form);
    setEditId(null);
  };

  const startEdit = (courtId: string) => {
    const c = courts.find((x) => x.id === courtId);
    if (!c) return;
    setForm({ name: c.name, sport: c.sport, status: c.status, pricePerHour: c.pricePerHour });
    setEditId(courtId);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-auto">
      <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-800">Manajemen Lapangan</h1>
          <p className="text-xs text-slate-500">{courts.length}/{getCourtLimit()} lapangan (Paket saat ini)</p>
        </div>
        <button
          onClick={() => {
            if (!canAddCourt()) {
              addNotification({ type: "warning", message: `Batas ${getCourtLimit()} lapangan tercapai! Upgrade paket Anda.` });
              setActiveView("subscription");
              return;
            }
            setShowAdd(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white text-sm font-semibold rounded-xl hover:bg-emerald-600 transition-all shadow-sm"
        >
          <Plus size={16} /> Tambah Lapangan
        </button>
      </div>

      <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {courts.map((court) => (
          <div key={court.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
            {/* Color Bar */}
            <div className="h-2" style={{ backgroundColor: court.color }} />
            <div className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-slate-800 truncate">{court.name}</h3>
                  <p className="text-xs text-slate-500">{court.sport}</p>
                </div>
                <div className="flex items-center gap-1 ml-2">
                  <button onClick={() => startEdit(court.id)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all">
                    <Edit3 size={14} />
                  </button>
                  <button onClick={() => deleteCourt(court.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-all">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">Status</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                    court.status === "active" ? "bg-emerald-100 text-emerald-700" :
                    court.status === "maintenance" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
                  }`}>
                    {court.status === "active" ? "Aktif" : court.status === "maintenance" ? "Maintenance" : "Tutup"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">Harga/Jam</span>
                  <span className="text-xs font-bold text-slate-800">Rp{court.pricePerHour.toLocaleString("id")}</span>
                </div>
                {court.maintenanceNote && (
                  <div className="bg-amber-50 rounded-lg px-2 py-1.5">
                    <p className="text-[10px] text-amber-700">📝 {court.maintenanceNote}</p>
                  </div>
                )}
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100">
                <button
                  onClick={() => {
                    if (court.status === "maintenance") {
                      toggleMaintenanceMode(court.id);
                    } else {
                      setShowMaintModal(court.id);
                    }
                  }}
                  className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    court.status === "maintenance"
                      ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                      : "bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200"
                  }`}
                >
                  {court.status === "maintenance" ? <CheckCircle size={13} /> : <Wrench size={13} />}
                  {court.status === "maintenance" ? "Aktifkan Kembali" : "Set Maintenance"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Maintenance Modal */}
      {showMaintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle size={20} className="text-amber-500" />
              <h3 className="font-bold text-slate-800">Set Maintenance Mode</h3>
            </div>
            <p className="text-xs text-slate-500 mb-3">Masukkan catatan penyebab maintenance (opsional):</p>
            <input
              type="text"
              value={maintenanceNote}
              onChange={(e) => setMaintenanceNote(e.target.value)}
              placeholder="Contoh: Lampu mati, perbaikan lantai..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 mb-4"
            />
            <div className="flex gap-2">
              <button onClick={() => { toggleMaintenanceMode(showMaintModal, maintenanceNote); setShowMaintModal(null); setMaintenanceNote(""); }} className="flex-1 py-2 bg-amber-500 text-white text-sm font-bold rounded-xl hover:bg-amber-600">
                Konfirmasi
              </button>
              <button onClick={() => setShowMaintModal(null)} className="px-4 py-2 text-sm text-slate-600 rounded-xl hover:bg-slate-100">Batal</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {(showAdd || editId) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 bg-slate-800 text-white">
              <h3 className="font-bold text-sm">{editId ? "Edit Lapangan" : "Tambah Lapangan Baru"}</h3>
              <button onClick={() => { setShowAdd(false); setEditId(null); }} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20">
                <X size={14} />
              </button>
            </div>
            <form onSubmit={editId ? handleEdit : handleAdd} className="p-5 space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Nama Lapangan</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: Lapangan VIP Vinyl A"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-400"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Jenis Olahraga</label>
                <select
                  value={form.sport}
                  onChange={(e) => setForm({ ...form, sport: e.target.value as Sport })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-400 bg-white"
                >
                  {SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as CourtStatus })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-400 bg-white"
                >
                  {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Harga per Jam (Rp)</label>
                <input
                  type="number"
                  required
                  value={form.pricePerHour === 0 ? '' : form.pricePerHour}
                  onChange={(e) => setForm({ ...form, pricePerHour: parseInt(e.target.value, 10) || 0 })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-400"
                />
              </div>
              <button type="submit" className="w-full py-2.5 bg-slate-800 text-white text-sm font-bold rounded-xl hover:bg-slate-700 transition-all">
                {editId ? "Simpan Perubahan" : "Tambah Lapangan"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
