import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'No hay resultados', description = 'Prueba con otro término de búsqueda o crea un registro nuevo.' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blush">
        <Inbox className="h-5 w-5 text-accent-dark" />
      </div>
      <div>
        <p className="font-heading text-xl text-ink">{title}</p>
        <p className="mt-1 text-xs text-muted">{description}</p>
      </div>
    </div>
  );
}
