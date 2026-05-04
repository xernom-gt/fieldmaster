import { useStore } from "../store/useStore";
import { Crown, Check, X, Zap, Rocket, Shield } from "lucide-react";

const tiers = [
  {
    id: "standard" as const,
    name: "Standard",
    price: "GRATIS",
    priceNote: "Selamanya",
    icon: <Shield size={24} />,
    gradient: "from-slate-500 to-slate-700",
    badge: "bg-slate-100 text-slate-700",
    features: [
      { text: "Maksimal 3 Lapangan", included: true },
      { text: "Unlimited Booking", included: true },
      { text: "Dashboard Operasional", included: true },
      { text: "Manajemen Reservasi", included: true },
      { text: "Walk-in Booking", included: true },
      { text: "Pricing Rules Dasar", included: true },
      { text: "Laporan Bisnis Lanjutan", included: false },
      { text: "Multi-Staff Akses", included: false },
      { text: "Custom Branding", included: false },
      { text: "Dukungan Prioritas", included: false },
    ],
  },
  {
    id: "pro" as const,
    name: "Pro",
    price: "Rp149.000",
    priceNote: "/bulan",
    icon: <Zap size={24} />,
    gradient: "from-emerald-500 to-teal-600",
    badge: "bg-emerald-100 text-emerald-700",
    popular: true,
    features: [
      { text: "Maksimal 10 Lapangan", included: true },
      { text: "Unlimited Booking", included: true },
      { text: "Dashboard Operasional", included: true },
      { text: "Manajemen Reservasi", included: true },
      { text: "Walk-in Booking", included: true },
      { text: "Pricing Rules Lanjutan", included: true },
      { text: "Laporan Bisnis Lanjutan", included: true },
      { text: "Multi-Staff Akses (3 akun)", included: true },
      { text: "Custom Branding", included: false },
      { text: "Dukungan Prioritas", included: false },
    ],
  },
  {
    id: "max" as const,
    name: "Max",
    price: "Rp349.000",
    priceNote: "/bulan",
    icon: <Rocket size={24} />,
    gradient: "from-amber-500 to-orange-600",
    badge: "bg-amber-100 text-amber-700",
    features: [
      { text: "Unlimited Lapangan", included: true },
      { text: "Unlimited Booking", included: true },
      { text: "Dashboard Operasional", included: true },
      { text: "Manajemen Reservasi", included: true },
      { text: "Walk-in Booking", included: true },
      { text: "Pricing Rules Lanjutan", included: true },
      { text: "Laporan Bisnis Lanjutan", included: true },
      { text: "Multi-Staff Akses (Unlimited)", included: true },
      { text: "Custom Branding", included: true },
      { text: "Dukungan Prioritas 24/7", included: true },
    ],
  },
];

export default function SubscriptionView() {
  const { currentTenant, addNotification } = useStore();
  const currentTier = currentTenant?.subscriptionTier || "standard";

  const handleUpgrade = (tierId: string) => {
    if (tierId === currentTier) return;
    addNotification({ type: "info", message: `Mengarahkan ke halaman pembayaran paket ${tierId.toUpperCase()}...` });
    setTimeout(() => {
      window.open(`https://mayar.id/fieldmaster-${tierId}`, "_blank");
    }, 500);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-auto">
      <div className="px-6 py-4 bg-white border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Crown size={20} className="text-amber-500" />
          <div>
            <h1 className="text-lg font-bold text-slate-800">Langganan</h1>
            <p className="text-xs text-slate-500">Pilih paket yang sesuai dengan kebutuhan GOR Anda</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Current Plan Badge */}
        <div className="mb-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white">
              <Crown size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-500">Paket Saat Ini</p>
              <p className="text-sm font-bold text-slate-800 capitalize">{currentTier}</p>
            </div>
          </div>
          <span className={`text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-wider ${
            currentTier === "max" ? "bg-amber-100 text-amber-700" :
            currentTier === "pro" ? "bg-emerald-100 text-emerald-700" :
            "bg-slate-100 text-slate-600"
          }`}>
            {currentTier === "standard" ? "Free" : "Active"}
          </span>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {tiers.map((tier) => {
            const isCurrent = tier.id === currentTier;
            return (
              <div
                key={tier.id}
                className={`relative bg-white rounded-2xl border-2 shadow-sm overflow-hidden transition-all hover:shadow-lg ${
                  tier.popular ? "border-emerald-400" : isCurrent ? "border-blue-400" : "border-slate-200"
                }`}
              >
                {/* Popular Badge */}
                {tier.popular && (
                  <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[9px] font-bold uppercase tracking-wider px-3 py-1 rounded-bl-xl">
                    Populer
                  </div>
                )}

                {/* Header */}
                <div className={`px-5 py-5 bg-gradient-to-br ${tier.gradient} text-white`}>
                  <div className="flex items-center gap-2 mb-2">
                    {tier.icon}
                    <h3 className="text-lg font-bold">{tier.name}</h3>
                  </div>
                  <div className="flex items-end gap-1">
                    <span className="text-2xl font-black">{tier.price}</span>
                    <span className="text-sm opacity-80 pb-0.5">{tier.priceNote}</span>
                  </div>
                </div>

                {/* Features */}
                <div className="p-5 space-y-2.5">
                  {tier.features.map((f, i) => (
                    <div key={i} className="flex items-center gap-2">
                      {f.included ? (
                        <Check size={14} className="text-emerald-500 flex-shrink-0" />
                      ) : (
                        <X size={14} className="text-slate-300 flex-shrink-0" />
                      )}
                      <span className={`text-xs ${f.included ? "text-slate-700" : "text-slate-400"}`}>
                        {f.text}
                      </span>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <div className="px-5 pb-5">
                  {isCurrent ? (
                    <div className="w-full py-2.5 text-center text-xs font-bold text-blue-600 bg-blue-50 rounded-xl border border-blue-200">
                      ✓ Paket Aktif
                    </div>
                  ) : (
                    <button
                      onClick={() => handleUpgrade(tier.id)}
                      className={`w-full py-2.5 text-xs font-bold rounded-xl transition-all ${
                        tier.popular
                          ? "bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm"
                          : "bg-slate-800 text-white hover:bg-slate-700"
                      }`}
                    >
                      {tiers.indexOf(tier) > tiers.findIndex(t => t.id === currentTier) ? "Upgrade Sekarang" : "Downgrade"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* FAQ */}
        <div className="mt-8 bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-bold text-slate-800 mb-3">Pertanyaan Umum</h3>
          <div className="space-y-3 text-xs text-slate-600">
            <div>
              <p className="font-semibold text-slate-800 mb-0.5">Apakah bisa upgrade atau downgrade kapan saja?</p>
              <p>Ya! Anda bisa mengubah paket kapan saja. Perubahan berlaku segera dan biaya dihitung secara prorata.</p>
            </div>
            <div>
              <p className="font-semibold text-slate-800 mb-0.5">Apa yang terjadi jika saya melebihi batas lapangan?</p>
              <p>Anda tidak bisa menambah lapangan baru melebihi kuota paket. Upgrade ke paket lebih tinggi untuk menambah kapasitas.</p>
            </div>
            <div>
              <p className="font-semibold text-slate-800 mb-0.5">Apakah data saya aman?</p>
              <p>Tentu. Semua data disimpan di server cloud aman dengan enkripsi dan isolasi per-GOR. Tidak ada GOR lain yang bisa melihat data Anda.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
