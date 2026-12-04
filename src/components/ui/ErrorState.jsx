import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blush">
        <AlertCircle className="h-5 w-5 text-accent-dark" />
      </div>
      <div>
        <p className="font-heading text-xl text-ink">No pudimos cargar la información</p>
        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-muted">{message}</p>
      </div>
      {onRetry && (
        <button type="button" className="btn-secondary mt-1" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" /> Reintentar
        </button>
      )}
    </div>
  );
}
