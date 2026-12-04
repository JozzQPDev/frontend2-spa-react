import { useCallback, useState } from 'react';
import { CalendarDays, Pencil, Plus, Trash2, UserPlus } from 'lucide-react';
import { citasService } from '../services/citasService';
import { clientesService } from '../services/clientesService';
import { especialistasService } from '../services/especialistasService';
import { serviciosService } from '../services/serviciosService';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import FormField from '../components/ui/FormField';
import Loader from '../components/ui/Loader';
import Modal from '../components/ui/Modal';
import PageHeader from '../components/ui/PageHeader';
import SearchInput from '../components/ui/SearchInput';
import Toast from '../components/ui/Toast';
import { useToast } from '../components/ui/useToast';
import { useAsyncData } from '../hooks/useAsyncData';

const estados = ['Confirmada', 'Completada', 'Cancelada'];
const metodosPago = ['Efectivo', 'Yape', 'Plin', 'Tarjeta', 'Transferencia'];

const today = () => new Date().toISOString().slice(0, 10);

const fetchCatalogos = async (options) => {
  const [clientes, servicios, especialistas] = await Promise.all([
    clientesService.getAll(options),
    serviciosService.getAll(options),
    especialistasService.getAll(options),
  ]);

  return { clientes, servicios, especialistas };
};

const emptyForm = {
  clienteId: '',
  servicioId: '',
  especialistaId: '',
  fecha: today(),
  horaInicio: '09:00',
  estado: '',
  metodoPago: 'Efectivo',
  descuento: '0',
  observaciones: '',
};

const emptyClienteRapido = {
  nombres: '',
  documento: '',
  telefono: '',
  email: '',
  fechaNacimiento: '',
  alergiasNotas: '',
  preferencias: '',
};

function estadoStyle(estado) {
  if (estado === 'Completada') return 'bg-blush text-gold';
  if (estado === 'Confirmada') return 'bg-[#EEF3EE] text-[#5B7A62]';
  if (estado === 'Cancelada') return 'bg-[#F5ECEA] text-[#A96D66]';
  return 'bg-pearl text-muted';
}

export default function CitasPage() {
  const [search, setSearch] = useState('');
  const [filtroEspecialista, setFiltroEspecialista] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [quickClientOpen, setQuickClientOpen] = useState(false);
  const [quickClient, setQuickClient] = useState(emptyClienteRapido);
  const [savingClient, setSavingClient] = useState(false);
  const { toast, showToast, hideToast } = useToast();
  const { data: catalogos, reload: reloadCatalogos } = useAsyncData(fetchCatalogos, showToast);
  const clientes = catalogos?.clientes ?? [];
  const servicios = catalogos?.servicios ?? [];
  const especialistas = catalogos?.especialistas ?? [];

  const fetchCitas = useCallback(
    (options) =>
      filtroEspecialista
        ? citasService.getByEspecialista(filtroEspecialista, options)
        : citasService.getAll(options),
    [filtroEspecialista],
  );

  const { data: citas = [], loading, error, reload } = useAsyncData(fetchCitas, showToast, filtroEspecialista);

  const handleFilterChange = (event) => {
    setFiltroEspecialista(event.target.value);
  };

  const handleQuickClientChange = (field, value) => {
    setQuickClient((previous) => ({ ...previous, [field]: value }));
  };

  const handleQuickClientSubmit = async () => {
    if (!quickClient.nombres.trim()) {
      showToast('Escribe el nombre del cliente para registrarlo.', 'error');
      return;
    }

    setSavingClient(true);

    try {
      const creado = await clientesService.create({
        nombres: quickClient.nombres.trim(),
        documento: quickClient.documento.trim(),
        telefono: quickClient.telefono.trim(),
        email: quickClient.email.trim(),
        fechaNacimiento: quickClient.fechaNacimiento,
        alergiasNotas: quickClient.alergiasNotas.trim() || 'Ninguna',
        preferencias: quickClient.preferencias.trim(),
        activo: true,
      });

      reloadCatalogos();
      setForm((previous) => ({ ...previous, clienteId: String(creado?.id ?? '') }));
      setQuickClient(emptyClienteRapido);
      setQuickClientOpen(false);
      showToast('Cliente registrado y seleccionado para la cita.');
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setSavingClient(false);
    }
  };

  const filtered = citas.filter((cita) =>
    `${cita.clienteNombre || ''} ${cita.servicioNombre || ''} ${cita.especialistaNombre || ''} ${cita.estado || ''}`
      .toLowerCase()
      .includes(search.toLowerCase().trim()),
  );

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, fecha: today() });
    setQuickClient(emptyClienteRapido);
    setQuickClientOpen(false);
    setModalOpen(true);
  };

  const openEdit = (cita) => {
    setEditingId(cita.id);
    setForm({
      clienteId: String(cita.clienteId ?? ''),
      servicioId: String(cita.servicioId ?? ''),
      especialistaId: String(cita.especialistaId ?? ''),
      fecha: cita.fecha || today(),
      horaInicio: cita.horaInicio || '09:00',
      estado: cita.estado || '',
      metodoPago: cita.metodoPago || 'Efectivo',
      descuento: String(cita.descuento ?? 0),
      observaciones: cita.observaciones || '',
    });
    setQuickClient(emptyClienteRapido);
    setQuickClientOpen(false);
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.clienteId || !form.servicioId || !form.especialistaId || !form.fecha || !form.horaInicio) {
      showToast('Selecciona cliente, servicio, especialista, fecha y hora.', 'error');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        clienteId: Number(form.clienteId),
        servicioId: Number(form.servicioId),
        especialistaId: Number(form.especialistaId),
        fecha: form.fecha,
        horaInicio: form.horaInicio,
        metodoPago: form.metodoPago,
        descuento: Number(form.descuento || 0),
        precioServicio: Number(
          servicios.find((servicio) => Number(servicio.id) === Number(form.servicioId))?.precioBase ?? 0,
        ),
        observaciones: form.observaciones.trim(),
      };

      if (form.estado) {
        payload.estado = form.estado;
      }

      if (editingId) {
        await citasService.update(editingId, payload);
        showToast('Cita actualizada correctamente.');
      } else {
        await citasService.create(payload);
        showToast('Cita registrada correctamente.');
      }

      setModalOpen(false);
      reload();
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;

    setDeleting(true);

    try {
      await citasService.remove(toDelete.id);
      showToast('Cita eliminada correctamente.');
      setToDelete(null);
      reload();
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Agenda"
        title="Citas"
        description="Organiza la agenda del spa. La hora de fin y el total se calculan automáticamente."
        actions={
          <button type="button" className="btn-primary" onClick={openCreate}>
            <Plus className="h-4 w-4" /> Nueva cita
          </button>
        }
      />

      <section className="spa-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl">Agenda de citas</h2>
            <p className="mt-0.5 text-xs text-muted">{filtered.length} registro(s)</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:items-center">
            <div className="relative sm:w-56">
              <select
                className="input-field appearance-none pr-9"
                value={filtroEspecialista}
                onChange={handleFilterChange}
                aria-label="Filtrar por especialista"
              >
                <option value="">Todos los especialistas</option>
                {especialistas.map((especialista) => (
                  <option key={especialista.id} value={especialista.id}>
                    {especialista.nombres}
                  </option>
                ))}
              </select>
              <CalendarDays className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            </div>
            <SearchInput value={search} onChange={setSearch} placeholder="Buscar cita..." className="w-full sm:w-72" />
          </div>
        </div>

        {loading ? (
          <Loader />
        ) : error ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : (
          <div className="overflow-x-auto">
            <table className="table-shell">
              <thead>
                <tr>
                  <th className="th-cell">Fecha y hora</th>
                  <th className="th-cell">Cliente</th>
                  <th className="th-cell">Servicio</th>
                  <th className="th-cell">Especialista</th>
                  <th className="th-cell">Estado</th>
                  <th className="th-cell">Total</th>
                  <th className="th-cell text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td className="td-cell" colSpan={7}>
                      <EmptyState description="No hay citas que coincidan con los filtros seleccionados." />
                    </td>
                  </tr>
                ) : (
                  filtered.map((cita) => (
                    <tr key={cita.id} className="transition-colors hover:bg-pearl/70">
                      <td className="td-cell whitespace-nowrap">
                        <p className="font-semibold text-ink">{cita.fecha || '—'}</p>
                        <p className="mt-0.5 text-xs text-muted">
                          {cita.horaInicio || '--:--'} {cita.horaFin ? `– ${cita.horaFin}` : ''}
                        </p>
                      </td>
                      <td className="td-cell whitespace-nowrap text-sm">{cita.clienteNombre || '—'}</td>
                      <td className="td-cell">
                        <p className="max-w-[220px] truncate text-sm text-ink">{cita.servicioNombre || '—'}</p>
                        {Number(cita.descuento ?? 0) > 0 && (
                          <p className="mt-0.5 text-xs text-muted">Desc. S/ {Number(cita.descuento).toFixed(2)}</p>
                        )}
                      </td>
                      <td className="td-cell whitespace-nowrap text-sm text-muted">{cita.especialistaNombre || '—'}</td>
                      <td className="td-cell">
                        <span className={`badge ${estadoStyle(cita.estado)}`}>{cita.estado || 'Pendiente'}</span>
                        {cita.metodoPago && <p className="mt-1 text-[11px] text-muted">{cita.metodoPago}</p>}
                      </td>
                      <td className="td-cell whitespace-nowrap font-semibold text-gold">
                        S/ {Number(cita.total ?? 0).toFixed(2)}
                      </td>
                      <td className="td-cell">
                        <div className="flex justify-end gap-2">
                          <button type="button" className="icon-btn" onClick={() => openEdit(cita)} aria-label={`Editar cita ${cita.id}`}>
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button type="button" className="icon-btn hover:border-accent-dark hover:bg-blush hover:text-accent-dark" onClick={() => setToDelete(cita)} aria-label={`Eliminar cita ${cita.id}`}>
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Editar cita' : 'Nueva cita'}
        subtitle="Selecciona cliente, servicio y especialista; el sistema calcula el resto."
        size="lg"
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" form="cita-form" className="btn-primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar cita'}
            </button>
          </>
        }
      >
        <form id="cita-form" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FormField label="Cliente" htmlFor="cita-cliente" required>
              <div className="flex flex-col gap-2 sm:flex-row">
                <select
                  id="cita-cliente"
                  className="input-field flex-1"
                  value={form.clienteId}
                  onChange={(event) => setForm((previous) => ({ ...previous, clienteId: event.target.value }))}
                >
                  <option value="">Seleccionar cliente</option>
                  {clientes.map((cliente) => (
                    <option key={cliente.id} value={cliente.id}>
                      {cliente.nombres}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn-secondary whitespace-nowrap"
                  onClick={() => setQuickClientOpen((open) => !open)}
                >
                  <UserPlus className="h-4 w-4" /> {quickClientOpen ? 'Ocultar registro' : 'Nuevo cliente'}
                </button>
              </div>
            </FormField>

            {quickClientOpen && (
              <div
                className="mt-3 rounded-xl border border-line bg-pearl/40 p-4"
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    handleQuickClientSubmit();
                  }
                }}
              >
                <p className="mb-3 text-sm font-semibold text-ink">Registrar cliente nuevo</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField label="Nombre del cliente" htmlFor="cliente-rapido-nombres" required>
                    <input
                      id="cliente-rapido-nombres"
                      className="input-field"
                      value={quickClient.nombres}
                      onChange={(event) => handleQuickClientChange('nombres', event.target.value)}
                      placeholder="Nombre y apellido"
                    />
                  </FormField>
                  <FormField label="Documento" htmlFor="cliente-rapido-documento">
                    <input
                      id="cliente-rapido-documento"
                      className="input-field"
                      value={quickClient.documento}
                      onChange={(event) => handleQuickClientChange('documento', event.target.value)}
                      placeholder="DNI o RUC"
                    />
                  </FormField>
                  <FormField label="Teléfono" htmlFor="cliente-rapido-telefono">
                    <input
                      id="cliente-rapido-telefono"
                      className="input-field"
                      value={quickClient.telefono}
                      onChange={(event) => handleQuickClientChange('telefono', event.target.value)}
                      placeholder="999000000"
                    />
                  </FormField>
                  <FormField label="Correo" htmlFor="cliente-rapido-email">
                    <input
                      id="cliente-rapido-email"
                      type="email"
                      className="input-field"
                      value={quickClient.email}
                      onChange={(event) => handleQuickClientChange('email', event.target.value)}
                      placeholder="cliente@correo.com"
                    />
                  </FormField>
                  <FormField label="Fecha de nacimiento" htmlFor="cliente-rapido-nacimiento">
                    <input
                      id="cliente-rapido-nacimiento"
                      type="date"
                      className="input-field"
                      value={quickClient.fechaNacimiento}
                      onChange={(event) => handleQuickClientChange('fechaNacimiento', event.target.value)}
                    />
                  </FormField>
                  <FormField label="Preferencias" htmlFor="cliente-rapido-preferencias">
                    <input
                      id="cliente-rapido-preferencias"
                      className="input-field"
                      value={quickClient.preferencias}
                      onChange={(event) => handleQuickClientChange('preferencias', event.target.value)}
                      placeholder="Ej. sin fragancia cítrica"
                    />
                  </FormField>
                  <div className="sm:col-span-2">
                    <FormField label="Alergias / notas" htmlFor="cliente-rapido-alergias">
                      <textarea
                        id="cliente-rapido-alergias"
                        className="input-field min-h-16 resize-y"
                        value={quickClient.alergiasNotas}
                        onChange={(event) => handleQuickClientChange('alergiasNotas', event.target.value)}
                        placeholder="Ninguna"
                      />
                    </FormField>
                  </div>
                </div>
                <div className="mt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={savingClient}
                    onClick={() => {
                      setQuickClient(emptyClienteRapido);
                      setQuickClientOpen(false);
                    }}
                  >
                    Cancelar
                  </button>
                  <button type="button" className="btn-primary" onClick={handleQuickClientSubmit} disabled={savingClient}>
                    {savingClient ? 'Registrando...' : 'Registrar cliente'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <FormField label="Servicio" htmlFor="cita-servicio" required>
            <select
              id="cita-servicio"
              className="input-field"
              value={form.servicioId}
              onChange={(event) => setForm((previous) => ({ ...previous, servicioId: event.target.value }))}
            >
              <option value="">Seleccionar servicio</option>
              {servicios.map((servicio) => (
                <option key={servicio.id} value={servicio.id}>
                  {servicio.nombre} · S/ {Number(servicio.precioBase ?? 0).toFixed(2)}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Especialista" htmlFor="cita-especialista" required>
            <select
              id="cita-especialista"
              className="input-field"
              value={form.especialistaId}
              onChange={(event) => setForm((previous) => ({ ...previous, especialistaId: event.target.value }))}
            >
              <option value="">Seleccionar especialista</option>
              {especialistas.map((especialista) => (
                <option key={especialista.id} value={especialista.id}>
                  {especialista.nombres}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Fecha" htmlFor="cita-fecha" required>
            <input
              id="cita-fecha"
              type="date"
              className="input-field"
              value={form.fecha}
              onChange={(event) => setForm((previous) => ({ ...previous, fecha: event.target.value }))}
            />
          </FormField>

          <FormField label="Hora de inicio" htmlFor="cita-hora" required>
            <input
              id="cita-hora"
              type="time"
              className="input-field"
              value={form.horaInicio}
              onChange={(event) => setForm((previous) => ({ ...previous, horaInicio: event.target.value }))}
            />
          </FormField>

          <FormField label="Estado" htmlFor="cita-estado">
            <select
              id="cita-estado"
              className="input-field"
              value={form.estado}
              onChange={(event) => setForm((previous) => ({ ...previous, estado: event.target.value }))}
            >
              <option value="">Pendiente (sin confirmar)</option>
              {estados.map((estado) => (
                <option key={estado} value={estado}>
                  {estado}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Método de pago" htmlFor="cita-pago">
            <select
              id="cita-pago"
              className="input-field"
              value={form.metodoPago}
              onChange={(event) => setForm((previous) => ({ ...previous, metodoPago: event.target.value }))}
            >
              {metodosPago.map((metodo) => (
                <option key={metodo} value={metodo}>
                  {metodo}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Descuento (S/)" htmlFor="cita-descuento">
            <input
              id="cita-descuento"
              type="number"
              min="0"
              step="0.01"
              className="input-field"
              value={form.descuento}
              onChange={(event) => setForm((previous) => ({ ...previous, descuento: event.target.value }))}
              placeholder="0.00"
            />
          </FormField>

          <div className="sm:col-span-2">
            <FormField label="Observaciones" htmlFor="cita-observaciones">
              <textarea
                id="cita-observaciones"
                className="input-field min-h-20 resize-y"
                value={form.observaciones}
                onChange={(event) => setForm((previous) => ({ ...previous, observaciones: event.target.value }))}
                placeholder="Notas para la sesión..."
              />
            </FormField>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Confirmar eliminación de cita"
        message={`¿Eliminar la cita del ${toDelete?.fecha || ''} de ${toDelete?.clienteNombre || ''}? Esta acción no se puede deshacer.`}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />

      <Toast toast={toast} onClose={hideToast} />
    </div>
  );
}
