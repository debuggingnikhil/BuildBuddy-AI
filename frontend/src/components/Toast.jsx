import { Icon } from './Icons.jsx'

export function ToastStack({ toasts, onDismiss }) {
  if (!toasts.length) return null
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type || 'info'}`}>
          <span
            style={{
              color:
                t.type === 'success'
                  ? 'var(--success)'
                  : t.type === 'error'
                    ? 'var(--danger)'
                    : 'var(--primary)',
              marginTop: 2,
            }}
          >
            <Icon
              name={t.type === 'success' ? 'check' : t.type === 'error' ? 'alert' : 'info'}
              size={16}
            />
          </span>
          <div style={{ flex: 1 }}>{t.message}</div>
          <button
            type="button"
            className="btn-ghost"
            style={{ border: 'none', padding: 2, cursor: 'pointer', borderRadius: 4 }}
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
          >
            <Icon name="x" size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
