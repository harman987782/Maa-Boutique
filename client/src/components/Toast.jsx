import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-sm z-50 px-4 py-3.5 shadow-xl border flex items-center gap-3 page-transition ${
        isError
          ? 'bg-[#382923] text-[#FAF7F2] border-red-400/70'
          : 'bg-[#382923] text-[#FAF7F2] border-[#AF8B5C]/60'
      }`}
    >
      {isError ? (
        <AlertCircle size={18} className="text-red-300 shrink-0" />
      ) : (
        <CheckCircle2 size={18} className="text-[#AF8B5C] shrink-0" />
      )}
      <span className="text-xs sm:text-sm font-normal tracking-wide">{toast.message}</span>
    </div>
  );
}
