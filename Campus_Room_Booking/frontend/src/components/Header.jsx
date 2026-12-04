import { Building2, CalendarDays, DoorOpen, LayoutDashboard, UsersRound } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'

const links = [
  ['/', 'Vue d’ensemble', LayoutDashboard],
  ['/rooms', 'Salles', DoorOpen],
  ['/bookings', 'Réservations', CalendarDays],
  ['/buildings', 'Bâtiments', Building2],
  ['/users', 'Utilisateurs', UsersRound]
]

export default function Header() {
  return (
    <aside className="sidebar">
      <Link to="/" className="brand">
        <span className="brand-mark"><Building2 size={21} /></span>
        <span>Campus du Parc<small>Réservation de salles</small></span>
      </Link>
      <nav aria-label="Navigation principale">
        {links.map(([href, label, Icon]) => (
          <NavLink key={href} to={href} end={href === '/'}>
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
