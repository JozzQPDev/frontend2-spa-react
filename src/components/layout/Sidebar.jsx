import { NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  Flower2,
  Layers,
  LayoutDashboard,
  LogOut,
  Scissors,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/authStore';

const navigation = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/citas', label: 'Citas', icon: CalendarDays },
  { to: '/servicios', label: 'Servicios', icon: Scissors },
  { to: '/categorias', label: 'Categorías', icon: Layers },
  { to: '/clientes', label: 'Clientes', icon: Users },
  { to: '/especialistas', label: 'Especialistas', icon: UserRound },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {open && <button type="button" className="fixed inset-0 z-30 bg-ink/30 backdrop-blur-[2px] lg:hidden" onClick={onClose} aria-label="Cerrar menú" />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col border-r border-line bg-white transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-6 pb-8 pt-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-blush">
              <Flower2 className="h-5 w-5 text-gold" strokeWidth={1.5} />
            </div>
            <div>
              <p className="font-heading text-[26px] leading-none tracking-wide text-ink">Aura</p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-muted">Spa & Estética</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="icon-btn lg:hidden" aria-label="Cerrar menú">
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted/80">Menú principal</p>
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors duration-200 ${
                  isActive
                    ? 'bg-blush font-semibold text-ink'
                    : 'font-medium text-muted hover:bg-pearl hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`h-[18px] w-[18px] ${isActive ? 'text-accent-dark' : ''}`} strokeWidth={1.7} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-line px-5 py-5">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blush font-heading text-lg text-accent-dark">
              {(user?.nombreCompleto || 'A').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink">{user?.nombreCompleto || 'Invitado'}</p>
              <p className="truncate text-[11px] text-muted">{user?.rol || 'Usuario'}</p>
            </div>
          </div>
          <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-sm font-medium text-muted transition-colors hover:bg-blush hover:text-ink">
            <LogOut className="h-[18px] w-[18px]" strokeWidth={1.7} />
            Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  );
}
