import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useAuth } from '../../context/authStore';
import Sidebar from './Sidebar';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/citas': 'Citas',
  '/servicios': 'Servicios',
  '/categorias': 'Categorías',
  '/clientes': 'Clientes',
  '/especialistas': 'Especialistas',
};

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-pearl">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center gap-4 border-b border-line bg-pearl/90 px-4 backdrop-blur-md sm:px-8">
          <button type="button" onClick={() => setSidebarOpen(true)} className="icon-btn lg:hidden" aria-label="Abrir menú">
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">Panel de gestión</p>
            <h1 className="truncate text-2xl leading-tight">{pageTitles[pathname] || 'Aura Spa'}</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-ink">{user?.nombreCompleto}</p>
              <p className="text-[11px] text-muted">Bienvenida de nuevo</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 bg-blush font-heading text-lg text-accent-dark">
              {(user?.nombreCompleto || 'A').charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-8 sm:py-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
