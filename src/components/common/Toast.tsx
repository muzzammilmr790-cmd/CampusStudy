import React from 'react';
import { useToast, ToastType } from '../../context/ToastContext';
import { CheckCircle2, AlertCircle, Info, XCircle, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToast();

  const getIcon = (type: ToastType) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 size={18} color="#10b981" />;
      case 'warning':
        return <AlertCircle size={18} color="#f59e0b" />;
      case 'error':
        return <XCircle size={18} color="#f43f5e" />;
      default:
        return <Info size={18} color="#06b6d4" />;
    }
  };

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" role="region" aria-label="Notifications">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="glass-panel"
          style={{
            minWidth: '280px',
            maxWidth: '380px',
            padding: '0.85rem 1rem',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem',
            boxShadow: 'var(--shadow-lg)',
            borderLeft: `4px solid ${
              toast.type === 'success'
                ? '#10b981'
                : toast.type === 'warning'
                ? '#f59e0b'
                : toast.type === 'error'
                ? '#f43f5e'
                : '#06b6d4'
            }`,
            animation: 'fadeIn 0.25s ease forwards'
          }}
        >
          <div style={{ marginTop: '2px' }}>{getIcon(toast.type)}</div>
          <div style={{ flex: 1 }}>
            <h5 style={{ fontSize: '0.9rem', fontWeight: 600, margin: 0 }}>{toast.title}</h5>
            {toast.description && (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px', margin: 0 }}>
                {toast.description}
              </p>
            )}
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            style={{
              color: 'var(--text-muted)',
              padding: '2px',
              borderRadius: '4px',
              display: 'flex'
            }}
            aria-label="Close notification"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};
