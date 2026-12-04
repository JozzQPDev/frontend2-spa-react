import Modal from './Modal';

export default function ConfirmDialog({
  open,
  title = 'Confirmar eliminación',
  message,
  confirmLabel = 'Eliminar',
  onConfirm,
  onClose,
  loading = false,
}) {
  return (
    <Modal
      open={open}
      title={title}
      size="sm"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose} disabled={loading}>
            Cancelar
          </button>
          <button type="button" className="btn-primary bg-accent-dark hover:bg-[#b57f75]" onClick={onConfirm} disabled={loading}>
            {loading ? 'Eliminando...' : confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-muted">{message}</p>
    </Modal>
  );
}
