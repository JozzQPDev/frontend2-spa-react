import { LoaderCircle } from 'lucide-react';

export default function Loader({
  message = 'Conectando con el servidor...',
  description = 'El servicio puede estar despertando. Gracias por tu paciencia.',
  fullPage = false,
  compact = false,
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${
        fullPage ? 'fixed inset-0 z-40 bg-pearl/90 backdrop-blur-sm' : ''
      } ${compact ? 'gap-2 py-6' : 'gap-3 py-14'}`}
    >
      <div className="relative flex items-center justify-center">
        <span className="absolute h-14 w-14 rounded-full bg-blush" />
        <LoaderCircle className="relative h-9 w-9 animate-spin text-accent" strokeWidth={1.6} />
      </div>
      <p className="font-heading text-xl text-ink">{message}</p>
      {description && !compact && <p className="max-w-sm text-xs text-muted">{description}</p>}
    </div>
  );
}
