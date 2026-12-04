import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  const isError = toast.type === 'error';
  const Icon = isError ? AlertCircle : CheckCircle2;

  return (
    <div className="fixed bottom-6 right-6 z-[60] max-w-sm animate-[toast-in_0.25s_ease-out]">
      <div className="flex items-start gap-3 rounded-xl border border-line bg-white px-4 py-3 shadow-[0_12px_40px_rgba(45,42,41,0.14)]">
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${isError ? 'text-accent-dark' : 'text-gold'}`} />
        <div className="flex-1">
          <p className="text-sm font-semibold text-ink">{isError ? 'No se pudo completar' : 'Listo'}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">{toast.message}</p>
        </div>
        <button type="button" onClick={onClose} className="text-muted transition hover:text-ink" aria-label="Cerrar aviso">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
