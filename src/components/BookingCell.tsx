import { Court, Booking, useStore } from "../store/useStore";
import { CheckCircle, Clock, AlertCircle } from "lucide-react";

interface Props {
  court: Court;
  hour: number;
  booking?: Booking;
  isOccupied: boolean;
  isMaintenance: boolean;
  onEmpty: () => void;
}

const statusConfig = {
  confirmed: { label: "Konfirmasi", color: "bg-blue-500", textColor: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200", icon: <Clock size={11} className="text-blue-500" /> },
  pending: { label: "Pending", color: "bg-amber-500", textColor: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200", icon: <AlertCircle size={11} className="text-amber-500" /> },
  checkedin: { label: "Check-in", color: "bg-emerald-500", textColor: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", icon: <CheckCircle size={11} className="text-emerald-500" /> },
  completed: { label: "Selesai", color: "bg-slate-400", textColor: "text-slate-600", bg: "bg-slate-50", border: "border-slate-200", icon: <CheckCircle size={11} className="text-slate-400" /> },
  cancelled: { label: "Batal", color: "bg-red-400", textColor: "text-red-600", bg: "bg-red-50", border: "border-red-200", icon: null },
};

export default function BookingCell({ court, hour, booking, isOccupied, isMaintenance, onEmpty }: Props) {
  const { setSelectedBooking } = useStore();

  if (isMaintenance) {
    return (
      <div className="flex-1 min-w-[110px] h-10 border-r border-slate-200 last:border-r-0 bg-amber-50/80">
        {hour === 6 || true ? (
          <div className="h-full flex items-center justify-center">
            <span className="text-[9px] text-amber-500 font-medium">🔧</span>
          </div>
        ) : null}
      </div>
    );
  }

  if (isOccupied) {
    return (
      <div
        className="flex-1 min-w-[110px] h-10 border-r border-slate-200 last:border-r-0"
        style={{ backgroundColor: `${court.color}15` }}
      />
    );
  }

  if (booking) {
    const cfg = statusConfig[booking.status] || statusConfig.confirmed;
    const heightClass = booking.duration === 1 ? "h-10" : booking.duration === 2 ? "h-20" : "h-[120px]";

    return (
      <div
        className={`flex-1 min-w-[110px] border-r border-slate-200 last:border-r-0 relative ${heightClass} cursor-pointer group`}
        onClick={() => setSelectedBooking(booking)}
      >
        <div
          className={`absolute inset-1 rounded-lg border ${cfg.bg} ${cfg.border} px-1.5 py-1 flex flex-col overflow-hidden hover:shadow-sm transition-all`}
          style={{ borderLeftWidth: "3px", borderLeftColor: court.color }}
        >
          <div className="flex items-center gap-1 min-w-0">
            {cfg.icon}
            <span className="text-[10px] font-bold text-slate-800 truncate leading-tight">{booking.customerName}</span>
          </div>
          {booking.duration > 1 && (
            <>
              <span className="text-[9px] text-slate-500 truncate">{booking.customerPhone}</span>
              <div className="flex items-center gap-1 mt-auto">
                <span className={`text-[8px] px-1 py-0.5 rounded-full ${cfg.bg} ${cfg.textColor} font-medium border ${cfg.border}`}>
                  {cfg.label}
                </span>
                {booking.isWalkIn && (
                  <span className="text-[8px] px-1 py-0.5 rounded-full bg-purple-50 text-purple-600 border border-purple-200 font-medium">
                    Walk-in
                  </span>
                )}
                <span className="ml-auto text-[9px] font-semibold text-slate-700">
                  Rp{(booking.totalAmount / 1000).toFixed(0)}K
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex-1 min-w-[110px] h-10 border-r border-slate-200 last:border-r-0 cursor-pointer hover:bg-slate-50 transition-colors group"
      onClick={onEmpty}
    >
      <div className="h-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-[9px] text-emerald-500 font-semibold">+ Book</span>
      </div>
    </div>
  );
}
