import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Flower2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/authStore';
import FormField from '../components/ui/FormField';
import Toast from '../components/ui/Toast';
import { useToast } from '../components/ui/useToast';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.email.trim() || !form.password) {
      showToast('Ingresa tu correo y contraseña para continuar.', 'error');
      return;
    }

    setSubmitting(true);

    try {
      const session = await login(form.email.trim(), form.password);
      showToast(`Bienvenida, ${session.nombreCompleto}`);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-pearl lg:grid lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-blush via-pearl to-white px-12 py-14 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full border border-gold/20" />
        <div className="absolute -bottom-40 -left-24 h-[30rem] w-[30rem] rounded-full border border-accent/20" />
        <div className="absolute right-16 top-32 h-52 w-52 rounded-full border border-gold/25" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-white/70">
            <Flower2 className="h-6 w-6 text-gold" strokeWidth={1.5} />
          </div>
          <div>
            <p className="font-heading text-3xl leading-none text-ink">Aura</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">Spa & Estética</p>
          </div>
        </div>

        <div className="relative max-w-lg">
          <p className="mb-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">Un espacio para tu bienestar</p>
          <h1 className="font-heading text-[64px] leading-[1.02] text-ink">
            Armonía, <span className="italic text-accent-dark">belleza</span> y calma en un solo lugar.
          </h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-muted">
            Gestiona citas, servicios y clientes con la misma delicadeza con la que cuidamos cada detalle.
          </p>
        </div>

        <div className="relative flex items-center gap-8 text-[11px] uppercase tracking-[0.14em] text-muted">
          <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-gold" /> Acceso seguro</span>
          <span className="h-px w-10 bg-gold/40" />
          <span>Gestión integral</span>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-9 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-blush">
              <Flower2 className="h-5 w-5 text-gold" strokeWidth={1.5} />
            </div>
            <div>
              <p className="font-heading text-2xl leading-none text-ink">Aura</p>
              <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-muted">Spa & Estética</p>
            </div>
          </div>

          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">Iniciar sesión</p>
          <h2 className="text-4xl leading-tight">Tu espacio de gestión</h2>
          <p className="mt-3 text-sm text-muted">Ingresa con las credenciales de tu cuenta para continuar.</p>

          <form onSubmit={handleSubmit} className="mt-9 space-y-5">
            <FormField label="Correo electrónico" htmlFor="email" required>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => setForm((previous) => ({ ...previous, email: event.target.value }))}
                  placeholder="tu@correo.com"
                  className="input-field py-3 pl-10"
                />
              </div>
            </FormField>

            <FormField label="Contraseña" htmlFor="password" required>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(event) => setForm((previous) => ({ ...previous, password: event.target.value }))}
                  placeholder="••••••••"
                  className="input-field py-3 pl-10 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </FormField>

            <button type="submit" className="btn-primary w-full py-3" disabled={submitting}>
              {submitting ? 'Conectando...' : 'Entrar al panel'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-8 text-center text-[11px] leading-relaxed text-muted">
            La primera conexión puede tardar unos segundos mientras el servidor se inicia.
          </p>
        </div>
      </section>

      <Toast toast={toast} onClose={hideToast} />
    </div>
  );
}
