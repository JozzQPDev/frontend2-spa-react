import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { categoriasService } from '../services/categoriasService';
import { serviciosService } from '../services/serviciosService';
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

const fetchCatalogos = async (options) => {
  const [serviciosData, categoriasData] = await Promise.all([
    serviciosService.getAll(options),
    categoriasService.getAll(options),
  ]);

  return { servicios: serviciosData, categorias: categoriasData };
};

const emptyForm = {
  categoriaId: '',
  nombre: '',
  descripcion: '',
  duracionMin: '',
  precioBase: '',
  comisionPct: '',
  activo: true,
};

export default function ServiciosPage() {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { toast, showToast, hideToast } = useToast();
  const { data, loading, error, reload } = useAsyncData(fetchCatalogos, showToast);
  const servicios = data?.servicios ?? [];
  const categorias = data?.categorias ?? [];

  const filtered = servicios.filter((servicio) =>
    `${servicio.nombre || ''} ${servicio.descripcion || ''} ${servicio.categoriaNombre || ''}`
      .toLowerCase()
      .includes(search.toLowerCase().trim()),
  );

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (servicio) => {
    setEditingId(servicio.id);
    setForm({
      categoriaId: String(servicio.categoriaId ?? ''),
      nombre: servicio.nombre || '',
      descripcion: servicio.descripcion || '',
      duracionMin: String(servicio.duracionMin ?? ''),
      precioBase: String(servicio.precioBase ?? ''),
      comisionPct: servicio.comisionPct == null ? '' : String(servicio.comisionPct),
      activo: servicio.activo ?? true,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.categoriaId || !form.nombre.trim() || !form.duracionMin || form.precioBase === '') {
      showToast('Completa la categoría, el nombre, la duración y el precio.', 'error');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        categoriaId: Number(form.categoriaId),
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim(),
        duracionMin: Number(form.duracionMin),
        precioBase: Number(form.precioBase),
        activo: form.activo,
      };

      if (form.comisionPct !== '') {
        payload.comisionPct = Number(form.comisionPct);
      }

      if (editingId) {
        await serviciosService.update(editingId, payload);
        showToast('Servicio actualizado correctamente.');
      } else {
        await serviciosService.create(payload);
        showToast('Servicio creado correctamente.');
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
      await serviciosService.remove(toDelete.id);
      showToast('Servicio eliminado correctamente.');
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
        eyebrow="Catálogo"
        title="Servicios"
        description="Administra el catálogo de tratamientos, duraciones y precios."
        actions={
          <button type="button" className="btn-primary" onClick={openCreate}>
            <Plus className="h-4 w-4" /> Nuevo servicio
          </button>
        }
      />

      <section className="spa-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl">Listado de servicios</h2>
            <p className="mt-0.5 text-xs text-muted">{filtered.length} registro(s)</p>
          </div>
          <SearchInput value={search} onChange={setSearch} placeholder="Buscar servicio..." className="w-full sm:w-72" />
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
                  <th className="th-cell">Servicio</th>
                  <th className="th-cell">Categoría</th>
                  <th className="th-cell">Duración</th>
                  <th className="th-cell">Precio base</th>
                  <th className="th-cell">Comisión</th>
                  <th className="th-cell text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td className="td-cell" colSpan={6}>
                      <EmptyState />
                    </td>
                  </tr>
                ) : (
                  filtered.map((servicio) => (
                    <tr key={servicio.id} className="transition-colors hover:bg-pearl/70">
                      <td className="td-cell">
                        <p className="font-semibold text-ink">{servicio.nombre || '—'}</p>
                        <p className="mt-0.5 max-w-xs truncate text-xs text-muted">{servicio.descripcion || 'Sin descripción'}</p>
                      </td>
                      <td className="td-cell">
                        <span className="badge bg-blush text-accent-dark">{servicio.categoriaNombre || '—'}</span>
                      </td>
                      <td className="td-cell whitespace-nowrap text-muted">{servicio.duracionMin ?? '—'} min</td>
                      <td className="td-cell whitespace-nowrap font-semibold text-gold">
                        S/ {Number(servicio.precioBase ?? 0).toFixed(2)}
                      </td>
                      <td className="td-cell whitespace-nowrap text-muted">
                        {servicio.comisionPct == null ? '—' : `${servicio.comisionPct}%`}
                      </td>
                      <td className="td-cell">
                        <div className="flex justify-end gap-2">
                          <button type="button" className="icon-btn" onClick={() => openEdit(servicio)} aria-label={`Editar ${servicio.nombre}`}>
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button type="button" className="icon-btn hover:border-accent-dark hover:bg-blush hover:text-accent-dark" onClick={() => setToDelete(servicio)} aria-label={`Eliminar ${servicio.nombre}`}>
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
        title={editingId ? 'Editar servicio' : 'Nuevo servicio'}
        subtitle="El precio y la duración se usan para calcular cada cita."
        size="lg"
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" form="servicio-form" className="btn-primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar servicio'}
            </button>
          </>
        }
      >
        <form id="servicio-form" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <FormField label="Categoría" htmlFor="servicio-categoria" required>
            <select
              id="servicio-categoria"
              className="input-field"
              value={form.categoriaId}
              onChange={(event) => setForm((previous) => ({ ...previous, categoriaId: event.target.value }))}
            >
              <option value="">Seleccionar categoría</option>
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Nombre del servicio" htmlFor="servicio-nombre" required>
            <input
              id="servicio-nombre"
              className="input-field"
              value={form.nombre}
              onChange={(event) => setForm((previous) => ({ ...previous, nombre: event.target.value }))}
              placeholder="Ej. Masaje relajante"
            />
          </FormField>

          <div className="sm:col-span-2">
            <FormField label="Descripción" htmlFor="servicio-descripcion">
              <textarea
                id="servicio-descripcion"
                className="input-field min-h-20 resize-y"
                value={form.descripcion}
                onChange={(event) => setForm((previous) => ({ ...previous, descripcion: event.target.value }))}
                placeholder="Describe en breves palabras el tratamiento..."
              />
            </FormField>
          </div>

          <FormField label="Duración (minutos)" htmlFor="servicio-duracion" required>
            <input
              id="servicio-duracion"
              type="number"
              min="1"
              className="input-field"
              value={form.duracionMin}
              onChange={(event) => setForm((previous) => ({ ...previous, duracionMin: event.target.value }))}
              placeholder="60"
            />
          </FormField>

          <FormField label="Precio base (S/)" htmlFor="servicio-precio" required>
            <input
              id="servicio-precio"
              type="number"
              min="0"
              step="0.01"
              className="input-field"
              value={form.precioBase}
              onChange={(event) => setForm((previous) => ({ ...previous, precioBase: event.target.value }))}
              placeholder="85.00"
            />
          </FormField>

          <FormField label="Comisión del especialista (%)" htmlFor="servicio-comision" hint="Opcional. Se usa para el cálculo de comisiones.">
            <input
              id="servicio-comision"
              type="number"
              min="0"
              step="0.01"
              className="input-field"
              value={form.comisionPct}
              onChange={(event) => setForm((previous) => ({ ...previous, comisionPct: event.target.value }))}
              placeholder="35"
            />
          </FormField>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        message={`¿Eliminar el servicio "${toDelete?.nombre || ''}"? Esta acción no se puede deshacer.`}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />

      <Toast toast={toast} onClose={hideToast} />
    </div>
  );
}
