import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { categoriasService } from '../services/categoriasService';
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

const emptyForm = { nombre: '', descripcion: '', activo: true };

export default function CategoriasPage() {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { toast, showToast, hideToast } = useToast();
  const { data: categorias = [], loading, error, reload } = useAsyncData(categoriasService.getAll, showToast);

  const filtered = categorias.filter((categoria) =>
    `${categoria.nombre || ''} ${categoria.descripcion || ''}`.toLowerCase().includes(search.toLowerCase().trim()),
  );

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (categoria) => {
    setEditingId(categoria.id);
    setForm({
      nombre: categoria.nombre || '',
      descripcion: categoria.descripcion || '',
      activo: categoria.activo ?? true,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.nombre.trim()) {
      showToast('El nombre de la categoría es obligatorio.', 'error');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim(),
        activo: form.activo,
      };

      if (editingId) {
        await categoriasService.update(editingId, payload);
        showToast('Categoría actualizada correctamente.');
      } else {
        await categoriasService.create(payload);
        showToast('Categoría creada correctamente.');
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
      await categoriasService.remove(toDelete.id);
      showToast('Categoría eliminada correctamente.');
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
        title="Categorías"
        description="Organiza los servicios del spa en grupos fáciles de encontrar."
        actions={
          <button type="button" className="btn-primary" onClick={openCreate}>
            <Plus className="h-4 w-4" /> Nueva categoría
          </button>
        }
      />

      <section className="spa-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl">Listado de categorías</h2>
            <p className="mt-0.5 text-xs text-muted">{filtered.length} registro(s)</p>
          </div>
          <SearchInput value={search} onChange={setSearch} placeholder="Buscar categoría..." className="w-full sm:w-72" />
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
                  <th className="th-cell">Nombre</th>
                  <th className="th-cell">Descripción</th>
                  <th className="th-cell text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td className="td-cell" colSpan={3}>
                      <EmptyState />
                    </td>
                  </tr>
                ) : (
                  filtered.map((categoria) => (
                    <tr key={categoria.id} className="transition-colors hover:bg-pearl/70">
                      <td className="td-cell">
                        <p className="font-semibold text-ink">{categoria.nombre || '—'}</p>
                      </td>
                      <td className="td-cell max-w-md text-sm text-muted">{categoria.descripcion || '—'}</td>
                      <td className="td-cell">
                        <div className="flex justify-end gap-2">
                          <button type="button" className="icon-btn" onClick={() => openEdit(categoria)} aria-label={`Editar ${categoria.nombre}`}>
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button type="button" className="icon-btn hover:border-accent-dark hover:bg-blush hover:text-accent-dark" onClick={() => setToDelete(categoria)} aria-label={`Eliminar ${categoria.nombre}`}>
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
        title={editingId ? 'Editar categoría' : 'Nueva categoría'}
        subtitle={editingId ? 'Actualiza la información de la categoría.' : 'Crea un nuevo grupo de servicios.'}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" form="categoria-form" className="btn-primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar categoría'}
            </button>
          </>
        }
      >
        <form id="categoria-form" onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Nombre" htmlFor="categoria-nombre" required>
            <input
              id="categoria-nombre"
              className="input-field"
              value={form.nombre}
              onChange={(event) => setForm((previous) => ({ ...previous, nombre: event.target.value }))}
              placeholder="Ej. Facial"
            />
          </FormField>
          <FormField label="Descripción" htmlFor="categoria-descripcion">
            <textarea
              id="categoria-descripcion"
              className="input-field min-h-24 resize-y"
              value={form.descripcion}
              onChange={(event) => setForm((previous) => ({ ...previous, descripcion: event.target.value }))}
              placeholder="Describe los servicios incluidos..."
            />
          </FormField>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        message={`¿Eliminar la categoría "${toDelete?.nombre || ''}"? Esta acción no se puede deshacer.`}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />

      <Toast toast={toast} onClose={hideToast} />
    </div>
  );
}
