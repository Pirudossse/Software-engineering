import PropTypes from 'prop-types'
import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function Modal({ title, children, busy, onClose }) {
  const dialog = useRef(null)
  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  return (
    <dialog ref={dialog} aria-labelledby="modal-title" onCancel={event => {
      event.preventDefault()
      if (!busy) onClose()
    }}>
      <div className="dialog-heading">
        <h2 id="modal-title">{title}</h2>
        <button type="button" className="icon-btn" onClick={onClose} disabled={busy} aria-label="Fermer"><X size={20} /></button>
      </div>
      {children}
    </dialog>
  )
}

Modal.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  busy: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired
}
