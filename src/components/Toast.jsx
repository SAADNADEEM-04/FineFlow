import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useFineFlow } from '../context/FineFlowContext';

export default function Toast() {
  const { toast, setToast } = useFineFlow();
  if (!toast) return null;

  const styles = {
    success: {
      icon: CheckCircle2,
      iconColor: 'text-emerald-500',
      border: 'border-emerald-200 dark:border-emerald-500/30',
    },
    info: {
      icon: Info,
      iconColor: 'text-blue-500',
      border: 'border-blue-200 dark:border-blue-500/30',
    },
    error: {
      icon: AlertCircle,
      iconColor: 'text-rose-500',
      border: 'border-rose-200 dark:border-rose-500/30',
    },
  };

  const cfg = styles[toast.variant] || styles.success;
  const Icon = cfg.icon;

  return (
    <div className="fixed bottom-5 right-5 z-[70] ff-scale-in">
      <div
        className={`flex items-center gap-3 rounded-xl border bg-white px-4 py-3 text-[13px] font-medium text-[#0F172A] shadow-lg shadow-slate-900/10 dark:bg-slate-800 dark:text-slate-100 ${cfg.border}`}
        role="status"
      >
        <Icon className={`h-4 w-4 shrink-0 ${cfg.iconColor}`} />
        <span>{toast.message}</span>
        <button
          type="button"
          onClick={() => setToast(null)}
          className="ml-1 rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 cursor-pointer"
          aria-label="Dismiss notification"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
