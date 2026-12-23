import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading TelecomPro...' }) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center gap-3" role="status" aria-live="polite">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50">
        <Loader2 className="w-6 h-6 text-[#1769FF] animate-spin" />
      </div>
      <p className="text-sm font-semibold text-slate-500">{label}</p>
    </div>
  );
}
