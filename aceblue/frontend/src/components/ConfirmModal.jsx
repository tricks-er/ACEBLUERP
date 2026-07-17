import Modal from './Modal.jsx';

export default function ConfirmModal({ title, message, confirmLabel = 'SUPPRIMER', onClose, onConfirm }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm text-muted">{message}</p>
      <div className="mt-6 flex gap-3">
        <button
          onClick={onClose}
          className="flex-1 rounded-md border border-white/10 py-3 text-xs font-semibold tracking-wide text-white/80 transition hover:bg-white/5"
        >
          ANNULER
        </button>
        <button
          onClick={onConfirm}
          className="flex-1 rounded-md bg-red-600/90 py-3 text-xs font-bold tracking-wide text-white transition hover:bg-red-600"
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
