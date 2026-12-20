import { useEffect } from 'react'
import { Icon } from './Icons.jsx'

export function Modal({ title, onClose, children, footer, wide = false }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className={`modal-panel ${wide ? 'modal-xl' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <Icon name="x" size={17} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  )
}

export function ConfirmDeleteModal({ title, onCancel, onConfirm, busy }) {
  return (
    <Modal
      title="Delete Project Plan"
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger-solid" onClick={onConfirm} disabled={busy}>
            {busy ? <span className="spinner" /> : <Icon name="trash" size={15} />}
            Delete Permanently
          </button>
        </>
      }
    >
      <p style={{ color: 'var(--text-secondary)' }}>
        Are you sure you want to delete <strong style={{ color: 'var(--text)' }}>{title}</strong>?
        This action removes the blueprint from the database and cannot be undone.
      </p>
    </Modal>
  )
}
