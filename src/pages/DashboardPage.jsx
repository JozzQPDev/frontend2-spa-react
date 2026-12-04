import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  Flower2,
  Layers,
  Plus,
  Scissors,
  UserRound,
  Users,
  Wallet,
} from 'lucide-react';
import { citasService } from '../services/citasService';
import { resumenService } from '../services/resumenService';
import { useAuth } from '../context/authStore';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import Loader from '../components/ui/Loader';
import PageHeader from '../components/ui/PageHeader';
import Toast from '../components/ui/Toast';
import { useToast } from '../components/ui/useToast';
import { useAsyncData } from '../hooks/useAsyncData';

const currency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' });
const longDate = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' });
const shortMonth = new Intl.DateTimeFormat('es-PE', { month: 'short' });

const quickAccess = [
  { to: '/citas', label: 'Gestionar citas', description: 'Agenda y confirma sesiones', icon: CalendarDays },
  { to: '/servicios', label: 'Catálogo de servicios', description: 'Precios y duraciones', icon: Scissors },
  { to: '/categorias', label: 'Categorías', description: 'Organiza tu catálogo', icon: Layers },
  { to: '/clientes', label: 'Clientes', description: 'Historial y preferencias', icon: Users },
  { to: '/especialistas', label: 'Especialistas', description: 'Equipo y comisiones', icon: UserRound },
];

const estadosAgenda = [
  { label: 'Pendiente', bar: 'bg-[#C5A059]' },
  { label: 'Confirmada', bar: 'bg-[#5B7A62]' },
  { label: 'Completada', bar: 'bg-accent-dark' },
  { label: 'Cancelada', bar: 'bg-[#A96D66]' },
];

const fetchPanel = async (options) => {
  const [resumen, citas] = await Promise.all([
    resumenService.getResumen(options),
    citasService.getAll(options),
  ]);

  return { resumen, citas };
};

function estadoBadge(estado) {
  if (estado === 'Completada') return 'bg-blush text-gold';
  if (estado === 'Confirmada') return 'bg-[#EEF3EE] text-[#5B7A62]';
  if (estado === 'Cancelada') return 'bg-[#F5ECEA] text-[#A96D66]';
  return 'bg-pearl text-muted';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { toast, showToast, hideToast } = useToast();
  const { data: panel, loading, error, reload } = useAsyncData(fetchPanel, showToast);

  const resumen = panel?.resumen ?? {};
  const citas = panel?.citas ?? [];
  const pendientes = Number(resumen.citasPendientes ?? 0);
  const hoy = new Date().toISOString().slice(0, 10);

  const proximas = citas
    .filter((cita) => !['Cancelada', 'Completada'].includes(cita.estado || 'Pendiente'))
    .filter((cita) => String(cita.fecha || '') >= hoy)
    .sort((a, b) => `${a.fecha || ''}T${a.horaInicio || ''}`.localeCompare(`${b.fecha || ''}T${b.horaInicio || ''}`))
    .slice(0, 4);

  const estadoCounts = estadosAgenda.map((estado) => ({
    ...estado,
    value: citas.filter((cita) => (cita.estado || 'Pendiente') === estado.label).length,
  }));
  const totalCitas = citas.length || 1;

  const ingresosPorServicio = Object.values(
    citas.reduce((acumulado, cita) => {
      const nombre = cita.servicioNombre || 'Servicio';
      const actual = acumulado[nombre] || { nombre, total: 0, count: 0 };
      actual.total += Number(cita.total ?? 0);
      actual.count += 1;
      acumulado[nombre] = actual;
      return acumulado;
    }, {}),
  )
    .sort((a, b) => b.total - a.total)
    .slice(0, 3);
  const maxIngreso = Math.max(...ingresosPorServicio.map((servicio) => servicio.total), 1);

  const kpis = [
    {
      label: 'Clientes',
      value: resumen.totalClientes ?? 0,
      caption: 'En la base de datos',
      icon: Users,
      accent: 'text-accent-dark',
      to: '/clientes',
    },
    {
      label: 'Servicios activos',
      value: resumen.serviciosActivos ?? 0,
      caption: 'Disponibles en carta',
      icon: Scissors,
      accent: 'text-gold',
      to: '/servicios',
    },
    {
      label: 'Citas pendientes',
      value: pendientes,
      caption: 'Por atender',
      icon: CalendarCheck2,
      accent: 'text-accent-dark',
      to: '/citas',
    },
    {
      label: 'Ingresos',
      value: currency.format(resumen.ingresosCompletados ?? 0),
      caption: 'De citas completadas',
      icon: Wallet,
      accent: 'text-gold',
      to: '/citas',
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Resumen general"
        title={`Hola, ${user?.nombreCompleto?.split(' ')[0] || 'bienvenida'}`}
        description="Una mirada clara a lo que sucede hoy en tu spa."
        actions={
          <Link to="/citas" className="btn-primary">
            <Plus className="h-4 w-4" /> Nueva cita
          </Link>
        }
      />

      <section className="relative mb-8 overflow-hidden rounded-2xl border border-line bg-gradient-to-r from-blush via-white to-white px-7 py-8 sm:px-10">
        <Flower2 className="absolute -right-6 -top-10 h-44 w-44 text-gold/10" strokeWidth={1} />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold capitalize">
              {longDate.format(new Date())}
            </p>
            <h2 className="mt-2 max-w-xl text-3xl leading-tight sm:text-4xl">
              {pendientes > 0
                ? `${pendientes} ${pendientes === 1 ? 'cita espera' : 'citas esperan'} tu atención.`
                : 'Todo listo para un día impecable.'}
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
              {pendientes > 0
                ? 'Revisa la agenda y confirma las sesiones pendientes para mantener el ritmo del spa.'
                : 'No hay citas pendientes. Aprovecha para actualizar el catálogo o registrar nuevos clientes.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/citas" className="btn-primary">
              Ver agenda <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/clientes" className="btn-secondary">
              Registrar cliente
            </Link>
          </div>
        </div>
      </section>

      {loading ? (
        <Loader />
      ) : error ? (
        <div className="spa-card">
          <ErrorState message={error.message} onRetry={reload} />
        </div>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpis.map(({ label, value, caption, icon: Icon, accent, to }) => (
              <Link
                key={label}
                to={to}
                className="spa-card group p-5 transition-shadow hover:border-accent/40 hover:shadow-[0_10px_30px_rgba(45,42,41,0.07)]"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{label}</p>
                    <p className="mt-3 font-heading text-4xl leading-none text-ink">{value}</p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blush">
                    <Icon className={`h-5 w-5 ${accent}`} strokeWidth={1.6} />
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                  <p className="text-[11px] text-muted">{caption}</p>
                  <ArrowRight className="h-3.5 w-3.5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent-dark" />
                </div>
              </Link>
            ))}
          </section>

          <section className="mt-8 grid gap-5 lg:grid-cols-3">
            <article className="spa-card overflow-hidden lg:col-span-2">
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blush">
                    <CalendarClock className="h-5 w-5 text-accent-dark" strokeWidth={1.6} />
                  </div>
                  <div>
                    <h2 className="text-xl">Próximas citas</h2>
                    <p className="mt-0.5 text-xs text-muted">Sesiones programadas que aún no se atienden</p>
                  </div>
                </div>
                <Link to="/citas" className="shrink-0 text-xs font-semibold text-accent-dark hover:underline">
                  Ver todas
                </Link>
              </div>

              {proximas.length === 0 ? (
                <EmptyState
                  title="Agenda despejada"
                  description="No hay citas programadas para los próximos días."
                />
              ) : (
                <div>
                  {proximas.map((cita) => {
                    const fecha = new Date(`${cita.fecha}T00:00:00`);
                    return (
                      <div
                        key={cita.id}
                        className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 last:border-b-0"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-pearl">
                            <span className="text-[10px] font-semibold uppercase text-accent-dark">
                              {shortMonth.format(fecha).replace('.', '')}
                            </span>
                            <span className="text-sm font-bold leading-none text-ink">{fecha.getDate()}</span>
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink">{cita.clienteNombre || 'Cliente'}</p>
                            <p className="truncate text-xs text-muted">
                              {cita.servicioNombre || 'Servicio'} · {cita.especialistaNombre || 'Sin especialista'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="text-xs font-semibold text-ink">{cita.horaInicio || '--:--'}</p>
                            <p className="text-[11px] text-muted">
                              {cita.horaFin ? `hasta ${cita.horaFin}` : 'Sin hora de fin'}
                            </p>
                          </div>
                          <span className={`badge ${estadoBadge(cita.estado)}`}>{cita.estado || 'Pendiente'}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </article>

            <div className="grid gap-5">
              <article className="spa-card p-5">
                <h2 className="text-lg">Estado de la agenda</h2>
                <p className="mt-0.5 text-xs text-muted">Distribución de las citas registradas</p>
                <div className="mt-4">
                  {estadoCounts.map(({ label, value, bar }) => (
                    <div key={label} className="mt-3 first:mt-0">
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-muted">{label}</span>
                        <span className="font-semibold text-ink">{value}</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-pearl">
                        <div
                          className={`h-full rounded-full ${bar}`}
                          style={{ width: `${(value / totalCitas) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </article>

              <article className="spa-card p-5">
                <h2 className="text-lg">Ingresos por servicio</h2>
                <p className="mt-0.5 text-xs text-muted">Citas con mayor facturación</p>
                <div className="mt-4">
                  {ingresosPorServicio.length === 0 ? (
                    <p className="text-xs text-muted">Aún no hay ingresos registrados.</p>
                  ) : (
                    ingresosPorServicio.map((servicio) => (
                      <div key={servicio.nombre} className="mt-3 first:mt-0">
                        <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                          <span className="truncate text-muted">{servicio.nombre}</span>
                          <span className="shrink-0 font-semibold text-gold">{currency.format(servicio.total)}</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-pearl">
                          <div
                            className="h-full rounded-full bg-gold"
                            style={{ width: `${(servicio.total / maxIngreso) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </article>
            </div>
          </section>
        </>
      )}

      <section className="mt-9">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">Atajos</p>
            <h2 className="mt-1 text-2xl">Accesos rápidos</h2>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {quickAccess.map(({ to, label, description, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="spa-card group flex items-center gap-4 p-5 transition-colors hover:border-accent/50 hover:bg-blush/30"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blush">
                <Icon className="h-5 w-5 text-accent-dark" strokeWidth={1.6} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-ink">{label}</p>
                <p className="mt-0.5 text-xs text-muted">{description}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent-dark" />
            </Link>
          ))}
        </div>
      </section>

      <Toast toast={toast} onClose={hideToast} />
    </div>
  );
}
