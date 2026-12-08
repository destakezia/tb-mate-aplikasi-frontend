import { X } from 'lucide-react';

/**
 * Pop-up di tengah layar.
 * tone: 'white' | 'green' | 'yellow' | 'red' (warna latar sesuai Figma)
 */
export default function Modal({ open, onClose, icon, title, children, actions, tone = 'white', closable = false }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={closable ? onClose : undefined}>
      <div
        className={`modal ${tone !== 'white' ? `modal-${tone}` : ''}`}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        {closable && (
          <button className="close" aria-label="Tutup" onClick={onClose}>
            <X size={18} />
          </button>
        )}
        {icon}
        {title && <h2>{title}</h2>}
        {children}
        {actions && <div className="actions">{actions}</div>}
      </div>
    </div>
  );
}
