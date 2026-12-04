import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { especialistasService } from '../services/especialistasService';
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
  profileId: '',
  nombres: '',
  especialidad: '',
  telefono: '',
  turno: '',
  comisionPct: '',
  activo: true,
};

export default function EspecialistasPage() {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { toast, showToast, hideToast } = useToast();
  const { data: especialistas = [], loading, error, reload } = useAsyncData(especialistasService.getAll, showToast);

  const filtered = especialistas.filter((especialista) =>
    `${especialista.nombres || ''} ${especialista.especialidad || ''} ${especialista.profileEmail || ''}`
      .toLowerCase()
      .includes(search.toLowerCase().trim()),
  );

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (especialista) => {
    setEditingId(especialista.id);
    setForm({
      profileId: String(especialista.profileId ?? ''),
      nombres: especialista.nombres || '',
      especialidad: especialista.especialidad || '',
      telefono: especialista.telefono || '',
      turno: especialista.turno || '',
      comisionPct: especialista.comisionPct == null ? '' : String(especialista.comisionPct),
      activo: especialista.activo ?? true,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.profileId || !form.nombres.trim() || !form.especialidad.trim() || !form.telefono.trim() || !form.turno) {
      showToast('Completa el perfil, nombres, especialidad, teléfono y turno.', 'error');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        profileId: Number(form.profileId),
        nombres: form.nombres.trim(),
        especialidad: form.especialidad.trim(),
        telefono: form.telefono.trim(),
        turno: form.turno,
        activo: form.activo,
      };

      if (form.comisionPct !== '') {
        payload.comisionPct = Number(form.comisionPct);
      }

      if (editingId) {
        await especialistasService.update(editingId, payload);
        showToast('Especialista actualizado correctamente.');
      } else {
        await especialistasService.create(payload);
        showToast('Especialista creado correctamente.');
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
      await especialistasService.remove(toDelete.id);
      showToast('Especialista eliminado correctamente.');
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
        eyebrow="Equipo"
        title="Especialistas"
        description="Gestiona al equipo, sus especialidades y comisiones."
        actions={
          <button type="button" className="btn-primary" onClick={openCreate}>
            <Plus className="h-4 w-4" /> Nuevo especialista
          </button>
        }
      />

      <section className="spa-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl">Listado de especialistas</h2>
            <p className="mt-0.5 text-xs text-muted">{filtered.length} registro(s)</p>
          </div>
          <SearchInput value={search} onChange={setSearch} placeholder="Buscar especialista..." className="w-full sm:w-72" />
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
                  <th className="th-cell">Especialista</th>
                  <th className="th-cell">Perfil</th>
                  <th className="th-cell">Contacto</th>
                  <th className="th-cell">Turno</th>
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
                  filtered.map((especialista) => (
                    <tr key={especialista.id} className="transition-colors hover:bg-pearl/70">
                      <td className="td-cell">
                        <p className="font-semibold text-ink">{especialista.nombres || '—'}</p>
                        <p className="mt-0.5 text-xs text-muted">{especialista.especialidad || '—'}</p>
                      </td>
                      <td className="td-cell text-xs text-muted">{especialista.profileEmail || `Perfil #${especialista.profileId ?? '—'}`}</td>
                      <td className="td-cell text-sm text-muted">{especialista.telefono || '—'}</td>
                      <td className="td-cell">
                        <span className="badge bg-blush text-accent-dark">{especialista.turno || '—'}</span>
                      </td>
                      <td className="td-cell whitespace-nowrap text-gold">
                        {especialista.comisionPct == null ? '—' : `${especialista.comisionPct}%`}
                      </td>
                      <td className="td-cell">
                        <div className="flex justify-end gap-2">
                          <button type="button" className="icon-btn" onClick={() => openEdit(especialista)} aria-label={`Editar ${especialista.nombres}`}>
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button type="button" className="icon-btn hover:border-accent-dark hover:bg-blush hover:text-accent-dark" onClick={() => setToDelete(especialista)} aria-label={`Eliminar ${especialista.nombres}`}>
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
        title={editingId ? 'Editar especialista' : 'Nuevo especialista'}
        subtitle="Asocia un perfil de usuario y define su especialidad."
        size="lg"
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" form="especialista-form" className="btn-primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar especialista'}
            </button>
          </>
        }
      >
        <form id="especialista-form" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="ID de perfil"
            htmlFor="especialista-profile"
            required
            hint={editingId ? 'El perfil asociado no se puede cambiar.' : 'ID del perfil de usuario registrado en el sistema.'}
          >
            <input
              id="especialista-profile"
              type="number"
              min="1"
              className="input-field"
              value={form.profileId}
              onChange={(event) => setForm((previous) => ({ ...previous, profileId: event.target.value }))}
              disabled={Boolean(editingId)}
              placeholder="Ej. 7"
            />
          </FormField>

          <FormField label="Correo del perfil" htmlFor="especialista-email" hint="Dato informativo del backend.">
            <input
              key={editingId ?? 'nuevo'}
              id="especialista-email"
              className="input-field"
              defaultValue={editingId ? (especialistas.find((item) => item.id === editingId)?.profileEmail || '') : ''}
              placeholder="Se muestra al editar"
              readOnly
            />
          </FormField>

          <FormField label="Nombres completos" htmlFor="especialista-nombres" required>
            <input
              id="especialista-nombres"
              className="input-field"
              value={form.nombres}
              onChange={(event) => setForm((previous) => ({ ...previous, nombres: event.target.value }))}
              placeholder="Ej. Valeria Mendoza"
            />
          </FormField>

          <FormField label="Especialidad" htmlFor="especialista-especialidad" required>
            <input
              id="especialista-especialidad"
              className="input-field"
              value={form.especialidad}
              onChange={(event) => setForm((previous) => ({ ...previous, especialidad: event.target.value }))}
              placeholder="Ej. Cosmiatra Facial"
            />
          </FormField>

          <FormField label="Teléfono" htmlFor="especialista-telefono" required>
            <input
              id="especialista-telefono"
              className="input-field"
              value={form.telefono}
              onChange={(event) => setForm((previous) => ({ ...previous, telefono: event.target.value }))}
              placeholder="Ej. 987654321"
            />
          </FormField>

          <FormField label="Turno" htmlFor="especialista-turno" required>
            <select
              id="especialista-turno"
              className="input-field"
              value={form.turno}
              onChange={(event) => setForm((previous) => ({ ...previous, turno: event.target.value }))}
            >
              <option value="">Seleccionar turno</option>
              <option value="Mañana">Mañana</option>
              <option value="Tarde">Tarde</option>
              <option value="Noche">Noche</option>
            </select>
          </FormField>

          <FormField label="Comisión (%)" htmlFor="especialista-comision" hint="Opcional.">
            <input
              id="especialista-comision"
              type="number"
              min="0"
              step="0.01"
              className="input-field"
              value={form.comisionPct}
              onChange={(event) => setForm((previous) => ({ ...previous, comisionPct: event.target.value }))}
              placeholder="Ej. 35"
            />
          </FormField>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        message={`¿Eliminar al especialista "${toDelete?.nombres || ''}"? Esta acción no se puede deshacer.`}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />

      <Toast toast={toast} onClose={hideToast} />
    </div>
  );
}
