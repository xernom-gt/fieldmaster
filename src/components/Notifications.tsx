import { useStore } from "../store/useStore";
import { CheckCircle, AlertTriangle, XCircle, Info, X } from "lucide-react";

const icons = {
  success: <CheckCircle size={16} className="text-emerald-400" />,
  warning: <AlertTriangle size={16} className="text-amber-400" />,
  error: <XCircle size={16} className="text-red-400" />,
  info: <Info size={16} className="text-blue-400" />,
};

const colors = {
  success: "border-emerald-500/30 bg-slate-800",
  warning: "border-amber-500/30 bg-slate-800",
  error: "border-red-500/30 bg-slate-800",
  info: "border-blue-500/30 bg-slate-800",
};

export default function Notifications() {
  const { notifications, clearNotification } = useStore();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-xs">
      {notifications.map((n) => (
        <div
          key={n.id}
          className={`flex items-start gap-2.5 px-3 py-2.5 rounded-xl border shadow-xl animate-slide-in ${colors[n.type]}`}
        >
          <span className="flex-shrink-0 mt-0.5">{icons[n.type]}</span>
          <p className="text-xs text-slate-200 flex-1 leading-relaxed">{n.message}</p>
          <button onClick={() => clearNotification(n.id)} className="text-slate-500 hover:text-slate-300 flex-shrink-0">
            <X size={12} />
          </button>
        </div>
      ))}
    </div>
  );
}
