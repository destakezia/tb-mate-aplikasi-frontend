import { X } from 'lucide-react';

/** Dialog untuk dashboard (lebih lebar dari modal versi mobile). */
export default function Dialog({ open, title, onClose, children, footer }) {
  if (!open) return null;
  return (
    <div className="nk-dialog-bg" onClick={onClose}>
      <div className="nk-dialog" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="nk-panel-head"><h2>{title}</h2><button className="nk-x" aria-label="Tutup" onClick={onClose}><X size={16} /></button></div>
        <div className="nk-dialog-body">{children}</div>
        {footer && <div className="nk-dialog-foot">{footer}</div>}
      </div>
    </div>
  );
}
