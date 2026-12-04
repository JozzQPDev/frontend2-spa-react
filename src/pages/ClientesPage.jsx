import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { clientesService } from '../services/clientesService';
import { useAsyncData } from '../hooks/useAsyncData';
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

const emptyForm = {
  nombres: '',
  documento: '',
  telefono: '',
  email: '',
  fechaNacimiento: '',
  alergiasNotas: '',
  preferencias: '',
  activo: true,
};

export default function ClientesPage() {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { toast, showToast, hideToast } = useToast();
  const { data: clientes = [], loading, error, reload } = useAsyncData(clientesService.getAll, showToast);

  const filtered = clientes.filter((cliente) =>
    `${cliente.nombres || ''} ${cliente.documento || ''} ${cliente.telefono || ''} ${cliente.email || ''}`
      .toLowerCase()
      .includes(search.toLowerCase().trim()),
  );

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (cliente) => {
    setEditingId(cliente.id);
    setForm({
      nombres: cliente.nombres || '',
      documento: cliente.documento || '',
      telefono: cliente.telefono || '',
      email: cliente.email || '',
      fechaNacimiento: cliente.fechaNacimiento || '',
      alergiasNotas: cliente.alergiasNotas || '',
      preferencias: cliente.preferencias || '',
      activo: cliente.activo ?? true,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.nombres.trim()) {
      showToast('El nombre del cliente es obligatorio.', 'error');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        nombres: form.nombres.trim(),
        documento: form.documento.trim(),
        telefono: form.telefono.trim(),
        email: form.email.trim(),
        fechaNacimiento: form.fechaNacimiento,
        alergiasNotas: form.alergiasNotas.trim(),
        preferencias: form.preferencias.trim(),
        activo: form.activo,
      };

      if (editingId) {
        await clientesService.update(editingId, payload);
        showToast('Cliente actualizado correctamente.');
      } else {
        await clientesService.create(payload);
        showToast('Cliente creado correctamente.');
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
      await clientesService.remove(toDelete.id);
      showToast('Cliente eliminado correctamente.');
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
        eyebrow="Relaciones"
        title="Clientes"
        description="Conoce a quienes confían en tu spa y guarda sus preferencias."
        actions={
          <button type="button" className="btn-primary" onClick={openCreate}>
            <Plus className="h-4 w-4" /> Nuevo cliente
          </button>
        }
      />

      <section className="spa-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl">Listado de clientes</h2>
            <p className="mt-0.5 text-xs text-muted">{filtered.length} registro(s)</p>
          </div>
          <SearchInput value={search} onChange={setSearch} placeholder="Buscar por nombre, DNI o correo..." className="w-full sm:w-80" />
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
                  <th className="th-cell">Cliente</th>
                  <th className="th-cell">Contacto</th>
                  <th className="th-cell">Fecha de nacimiento</th>
                  <th className="th-cell">Preferencias / Notas</th>
                  <th className="th-cell text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td className="td-cell" colSpan={5}>
                      <EmptyState />
                    </td>
                  </tr>
                ) : (
                  filtered.map((cliente) => (
                    <tr key={cliente.id} className="transition-colors hover:bg-pearl/70">
                      <td className="td-cell">
                        <p className="font-semibold text-ink">{cliente.nombres || '—'}</p>
                        <p className="mt-0.5 text-xs text-muted">Doc. {cliente.documento || '—'}</p>
                      </td>
                      <td className="td-cell">
                        <p className="text-sm text-ink">{cliente.email || '—'}</p>
                        <p className="mt-0.5 text-xs text-muted">{cliente.telefono || 'Sin teléfono'}</p>
                      </td>
                      <td className="td-cell whitespace-nowrap text-muted">{cliente.fechaNacimiento || '—'}</td>
                      <td className="td-cell max-w-xs">
                        <p className="line-clamp-1 text-xs text-muted">{cliente.preferencias || '—'}</p>
                        {cliente.alergiasNotas && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-accent-dark">{cliente.alergiasNotas}</p>
                        )}
                      </td>
                      <td className="td-cell">
                        <div className="flex justify-end gap-2">
                          <button type="button" className="icon-btn" onClick={() => openEdit(cliente)} aria-label={`Editar ${cliente.nombres}`}>
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button type="button" className="icon-btn hover:border-accent-dark hover:bg-blush hover:text-accent-dark" onClick={() => setToDelete(cliente)} aria-label={`Eliminar ${cliente.nombres}`}>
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
        title={editingId ? 'Editar cliente' : 'Nuevo cliente'}
        subtitle="Los datos de contacto y las preferencias ayudan a personalizar cada visita."
        size="lg"
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" form="cliente-form" className="btn-primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar cliente'}
            </button>
          </>
        }
      >
        <form id="cliente-form" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FormField label="Nombres completos" htmlFor="cliente-nombres" required>
              <input
                id="cliente-nombres"
                className="input-field"
                value={form.nombres}
                onChange={(event) => setForm((previous) => ({ ...previous, nombres: event.target.value }))}
                placeholder="Ej. Mariana Castillo"
              />
            </FormField>
          </div>

          <FormField label="Documento" htmlFor="cliente-documento">
            <input
              id="cliente-documento"
              className="input-field"
              value={form.documento}
              onChange={(event) => setForm((previous) => ({ ...previous, documento: event.target.value }))}
              placeholder="Ej. 71234561"
            />
          </FormField>

          <FormField label="Teléfono" htmlFor="cliente-telefono">
            <input
              id="cliente-telefono"
              className="input-field"
              value={form.telefono}
              onChange={(event) => setForm((previous) => ({ ...previous, telefono: event.target.value }))}
              placeholder="Ej. 966111222"
            />
          </FormField>

          <FormField label="Correo electrónico" htmlFor="cliente-email">
            <input
              id="cliente-email"
              type="email"
              className="input-field"
              value={form.email}
              onChange={(event) => setForm((previous) => ({ ...previous, email: event.target.value }))}
              placeholder="nombre@correo.com"
            />
          </FormField>

          <FormField label="Fecha de nacimiento" htmlFor="cliente-nacimiento">
            <input
              id="cliente-nacimiento"
              type="date"
              className="input-field"
              value={form.fechaNacimiento}
              onChange={(event) => setForm((previous) => ({ ...previous, fechaNacimiento: event.target.value }))}
            />
          </FormField>

          <div className="sm:col-span-2">
            <FormField label="Preferencias" htmlFor="cliente-preferencias">
              <textarea
                id="cliente-preferencias"
                className="input-field min-h-20 resize-y"
                value={form.preferencias}
                onChange={(event) => setForm((previous) => ({ ...previous, preferencias: event.target.value }))}
                placeholder="Ej. Música suave, presión firme..."
              />
            </FormField>
          </div>

          <div className="sm:col-span-2">
            <FormField label="Alergias o notas importantes" htmlFor="cliente-alergias">
              <textarea
                id="cliente-alergias"
                className="input-field min-h-20 resize-y"
                value={form.alergiasNotas}
                onChange={(event) => setForm((previous) => ({ ...previous, alergiasNotas: event.target.value }))}
                placeholder="Ej. Alergia leve al látex"
              />
            </FormField>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        message={`¿Eliminar al cliente "${toDelete?.nombres || ''}"? Esta acción no se puede deshacer.`}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />

      <Toast toast={toast} onClose={hideToast} />
    </div>
  );
}
