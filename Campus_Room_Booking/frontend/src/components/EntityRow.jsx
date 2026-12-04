import PropTypes from 'prop-types'
import { Pencil, Trash2 } from 'lucide-react'

export default function EntityRow({ title, detail, badge, icon: Icon, onEdit, onDelete }) {
  return (
    <li className="entity-row">
      <span className="row-icon"><Icon size={19} aria-hidden="true" /></span>
      <div className="row-text"><strong>{title}</strong><p>{detail}</p></div>
      {badge && <span className={'badge' + (badge.muted ? ' muted' : '')}>{badge.label}</span>}
      <div className="row-actions">
        <button type="button" className="icon-btn" onClick={onEdit} aria-label={'Modifier ' + title} title="Modifier"><Pencil size={17} /></button>
        <button type="button" className="icon-btn danger" onClick={onDelete} aria-label={'Supprimer ' + title} title="Supprimer"><Trash2 size={17} /></button>
      </div>
    </li>
  )
}

EntityRow.propTypes = {
  title: PropTypes.string.isRequired,
  detail: PropTypes.string.isRequired,
  badge: PropTypes.shape({ label: PropTypes.string.isRequired, muted: PropTypes.bool }),
  icon: PropTypes.elementType.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
}
