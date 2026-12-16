import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean; title: string; message: string;
  confirmText?: string; cancelText?: string;
  variant?: 'danger' | 'warning' | 'primary';
  onConfirm: () => void; onCancel: () => void; isLoading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen, title, message, confirmText = 'Confirm', cancelText = 'Cancel',
  variant = 'danger', onConfirm, onCancel, isLoading = false,
}) => {
  if (!isOpen) return null;
  const confirmBg = variant === 'danger'
    ? { background: 'linear-gradient(135deg,#C62828,#b71c1c)' }
    : { background: 'linear-gradient(135deg,#FF7A10,#E86000)' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md p-6 relative"
        style={{ background: 'rgba(5,5,5,0.85)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 20, boxShadow: '0 24px 64px rgba(0,0,0,0.60)' }}>
        <button onClick={onCancel} className="absolute top-4 right-4 p-1.5 rounded-lg text-white/40 hover:text-white transition-colors"
          style={{ background: 'rgba(255,255,255,0.08)' }}>
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-start gap-4 mb-5">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-red-400 flex-shrink-0"
            style={{ background: 'rgba(198,40,40,0.18)', border: '1px solid rgba(198,40,40,0.30)' }}>
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">{title}</h3>
            <p className="text-xs text-white/55 mt-1 leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <button type="button" onClick={onCancel} disabled={isLoading}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white/60 hover:text-white transition-all cursor-pointer"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
            {cancelText}
          </button>
          <button type="button" onClick={onConfirm} disabled={isLoading}
            className="px-5 py-2 rounded-xl text-xs font-bold text-white transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
            style={confirmBg}>
            {isLoading && <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
