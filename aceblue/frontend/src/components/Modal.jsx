import { X } from 'lucide-react';

export default function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-6 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#0B0F1C] p-6 shadow-glow">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-display text-lg tracking-tight text-white">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-muted transition hover:bg-white/5 hover:text-white"
            aria-label="Fermer"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
