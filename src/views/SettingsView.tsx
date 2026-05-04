import { useState } from "react";
import { useStore } from "../store/useStore";
import {
  MessageSquare, CreditCard, Shield, Building2,
  Clock, CheckCircle
} from "lucide-react";

interface ToggleRowProps {
  label: string;
  desc: string;
  value: boolean;
  onChange: (v: boolean) => void;
}

function ToggleRow({ label, desc, value, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
      <div className="flex-1 min-w-0 pr-4">
        <p className="text-sm font-medium text-slate-800">{label}</p>
        <p className="text-[11px] text-slate-500 mt-0.5">{desc}</p>
      </div>
      <button
        onClick={() => onChange(!value)}
        className={`relative w-10 h-5 rounded-full transition-all flex-shrink-0 ${value ? "bg-emerald-500" : "bg-slate-200"}`}
      >
        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${value ? "left-5" : "left-0.5"}`} />
      </button>
    </div>
  );
}

export default function SettingsView() {
  const { courts } = useStore();
  const [gorName, setGorName] = useState("GOR Maju Jaya");
  const [address, setAddress] = useState("Jl. Olahraga No. 123, Jakarta Selatan");
  const [phone, setPhone] = useState("021-12345678");
  const [bufferTime, setBufferTime] = useState(10);
  const [autoReminder, setAutoReminder] = useState(true);
  const [whatsappApi, setWhatsappApi] = useState(true);
  const [offlineMode, setOfflineMode] = useState(true);
  const [autoCheckout, setAutoCheckout] = useState(false);
  const [bluetoothPrint, setBluetoothPrint] = useState(false);
  const [qrisEnabled, setQrisEnabled] = useState(true);
  const [ewalletEnabled, setEwalletEnabled] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-auto">
      <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-800">Pengaturan Sistem</h1>
          <p className="text-xs text-slate-500">Konfigurasi GOR & Integrasi</p>
        </div>
        <button
          onClick={handleSave}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl transition-all shadow-sm ${
            saved ? "bg-emerald-500 text-white" : "bg-slate-800 text-white hover:bg-slate-700"
          }`}
        >
          {saved ? <><CheckCircle size={15} /> Tersimpan</> : "Simpan Perubahan"}
        </button>
      </div>

      <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-5 max-w-5xl">
        {/* GOR Profile */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
            <Building2 size={16} className="text-slate-600" />
            <h3 className="text-sm font-bold text-slate-800">Profil GOR</h3>
          </div>
          <div className="p-4 space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Nama GOR</label>
              <input value={gorName} onChange={(e) => setGorName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-400" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Alamat</label>
              <input value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-400" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">No. Telepon</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-400" />
            </div>
            <div className="bg-slate-50 rounded-xl p-3">
              <p className="text-xs text-slate-500">Total Lapangan Aktif</p>
              <p className="text-sm font-bold text-slate-800">{courts.filter(c => c.status === "active").length} Lapangan</p>
            </div>
          </div>
        </div>

        {/* Buffer Time */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
            <Clock size={16} className="text-slate-600" />
            <h3 className="text-sm font-bold text-slate-800">Operasional</h3>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-2 block">Buffer Time Antar Sesi</label>
              <div className="flex gap-2">
                {[0, 5, 10, 15, 20].map((m) => (
                  <button
                    key={m}
                    onClick={() => setBufferTime(m)}
                    className={`flex-1 py-2 text-xs font-semibold rounded-xl border transition-all ${
                      bufferTime === m ? "bg-slate-800 text-white border-slate-800" : "border-slate-200 text-slate-600 hover:border-slate-400"
                    }`}
                  >
                    {m === 0 ? "Off" : `${m}m`}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-400 mt-1.5">Jeda otomatis antara sesi untuk pembersihan lapangan</p>
            </div>

            <ToggleRow label="Auto Checkout" desc="Otomatis selesaikan booking setelah waktu habis" value={autoCheckout} onChange={setAutoCheckout} />
            <ToggleRow label="Mode Offline (Local-First)" desc="Tetap berfungsi saat koneksi internet buruk" value={offlineMode} onChange={setOfflineMode} />
          </div>
        </div>

        {/* Notifications & WhatsApp */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
            <MessageSquare size={16} className="text-slate-600" />
            <h3 className="text-sm font-bold text-slate-800">Notifikasi & Komunikasi</h3>
          </div>
          <div className="p-4">
            <ToggleRow label="WhatsApp Automation" desc="Kirim invoice & reminder via WhatsApp API" value={whatsappApi} onChange={setWhatsappApi} />
            <ToggleRow label="Reminder Otomatis" desc="Ingatkan pelanggan 1 jam sebelum sesi" value={autoReminder} onChange={setAutoReminder} />

            {whatsappApi && (
              <div className="mt-3 bg-green-50 border border-green-200 rounded-xl p-3">
                <p className="text-xs font-semibold text-green-700 mb-1">WhatsApp API Terhubung</p>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5"><CheckCircle size={11} className="text-green-500" /><span className="text-[10px] text-green-600">Invoice Digital</span></div>
                  <div className="flex items-center gap-1.5"><CheckCircle size={11} className="text-green-500" /><span className="text-[10px] text-green-600">Reminder Booking (H-1 & H-0)</span></div>
                  <div className="flex items-center gap-1.5"><CheckCircle size={11} className="text-green-500" /><span className="text-[10px] text-green-600">Konfirmasi Pembayaran</span></div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Payment */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
            <CreditCard size={16} className="text-slate-600" />
            <h3 className="text-sm font-bold text-slate-800">Metode Pembayaran</h3>
          </div>
          <div className="p-4">
            <ToggleRow label="QRIS (Midtrans/Xendit)" desc="Terima pembayaran via QRIS" value={qrisEnabled} onChange={setQrisEnabled} />
            <ToggleRow label="E-Wallet (GoPay, OVO, dll)" desc="Integrasi e-wallet lokal" value={ewalletEnabled} onChange={setEwalletEnabled} />
            <ToggleRow label="Bluetooth Thermal Printer" desc="Cetak struk via printer Bluetooth" value={bluetoothPrint} onChange={setBluetoothPrint} />

            <div className="mt-3 grid grid-cols-3 gap-2">
              {["Cash", "Transfer", "Deposit"].map((m) => (
                <div key={m} className="bg-slate-50 rounded-xl p-2 text-center border border-slate-100">
                  <CheckCircle size={14} className="text-emerald-500 mx-auto mb-0.5" />
                  <p className="text-[10px] font-semibold text-slate-700">{m}</p>
                  <p className="text-[8px] text-slate-400">Aktif</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Security / RBAC */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden lg:col-span-2">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
            <Shield size={16} className="text-slate-600" />
            <h3 className="text-sm font-bold text-slate-800">Keamanan & Akses (RBAC)</h3>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  role: "Owner",
                  color: "amber",
                  permissions: ["Dashboard & Statistik", "Manajemen Lapangan", "Dynamic Pricing", "Laporan Lengkap", "Pengaturan Sistem", "Manajemen Staff", "Semua Fitur Kasir"],
                },
                {
                  role: "Staff / Kasir",
                  color: "blue",
                  permissions: ["Dashboard (Read-only)", "Input Booking", "Walk-in Booking", "Check-in Pelanggan", "Proses Pembayaran", "Lihat Data Member"],
                },
              ].map((r) => (
                <div key={r.role} className={`rounded-xl border p-3 ${r.color === "amber" ? "bg-amber-50 border-amber-200" : "bg-blue-50 border-blue-200"}`}>
                  <p className={`text-xs font-bold mb-2 ${r.color === "amber" ? "text-amber-700" : "text-blue-700"}`}>
                    🛡️ {r.role}
                  </p>
                  <div className="space-y-1">
                    {r.permissions.map((p) => (
                      <div key={p} className="flex items-center gap-1.5">
                        <CheckCircle size={11} className={r.color === "amber" ? "text-amber-500" : "text-blue-500"} />
                        <span className="text-[11px] text-slate-700">{p}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
