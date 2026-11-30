import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 bg-[#3D302B] text-[#F8F5F0] px-5 py-3.5 shadow-xl border border-[#C5A477]/40 flex items-center gap-3 page-transition max-w-sm">
      <CheckCircle2 size={18} className="text-[#C5A477] shrink-0" />
      <span className="text-xs sm:text-sm font-light tracking-wide">{toast.message}</span>
    </div>
  );
}
