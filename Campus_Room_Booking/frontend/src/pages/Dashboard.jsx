import { ArrowDownRight, ArrowRight, Building2, CalendarDays, DoorOpen, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import useCollection from '../hooks/useCollection.js'

export default function Dashboard() {
  const rooms = useCollection('/rooms')
  const bookings = useCollection('/bookings')
  const buildings = useCollection('/buildings')
  const users = useCollection('/users')
  const metrics = [
    { label: 'Salles', data: rooms, icon: DoorOpen, variant: 'mint', link: '/rooms' },
    { label: 'Réservations', data: bookings, icon: CalendarDays, variant: 'blue', link: '/bookings' },
    { label: 'Bâtiments', data: buildings, icon: Building2, variant: 'amber', link: '/buildings' },
    { label: 'Utilisateurs', data: users, icon: UsersRound, variant: 'pink', link: '/users' }
  ]
  const upcoming = bookings.items.filter(booking => new Date(booking.endTime) >= new Date())
    .sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime)).slice(0, 4)
  const format = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <h1>Réservez une salle<br className="desktop-break" /> au Campus du Parc</h1>
          <p>Consultez les salles et gérez les créneaux de réservation du campus.</p>
          <Link className="button hero-button" to="/bookings">Voir les réservations <ArrowRight size={17} /></Link>
        </div>
        <div className="campus-plan" aria-hidden="true">
          <div className="plan-room room-a"><span>A</span></div>
          <div className="plan-room room-b"><span>B</span></div>
          <div className="plan-room room-c"><span>C</span></div>
        </div>
      </section>
      <section aria-labelledby="overview-title" className="overview">
        <h2 id="overview-title">Le campus en bref</h2>
        <div className="metrics">
          {metrics.map(({ label, data, icon: Icon, variant, link }) => (
            <Link to={link} className="metric" key={link}>
              <span className={'metric-icon ' + variant}><Icon size={20} /></span>
              <ArrowDownRight className="metric-arrow" size={17} />
              <strong>{data.status === 'ready' ? data.items.length : '–'}</strong>
              <span className="metric-label">{label}</span>
            </Link>
          ))}
        </div>
        {metrics.some(({ data }) => data.status === 'error') && (
          <p className="alert" role="alert">Certaines données sont indisponibles. Vérifie que le backend est démarré.</p>
        )}
      </section>
      <section className="panel dashboard-bookings" aria-labelledby="upcoming-title">
        <div className="section-heading">
          <h2 id="upcoming-title">Prochaines réservations</h2>
          <Link to="/bookings">Tout voir <ArrowRight size={15} /></Link>
        </div>
        {bookings.status === 'loading' ? <p className="empty" role="status">Chargement…</p> :
          bookings.status === 'error' ? <p className="empty">Impossible de charger les réservations.</p> :
          upcoming.length ? <ul className="entity-list">{upcoming.map(booking => (
            <li className="entity-row" key={booking.id}>
              <span className="row-icon"><CalendarDays size={19} /></span>
              <div className="row-text"><strong>{rooms.items.find(room => room.id === booking.roomId)?.name ?? 'Salle #' + booking.roomId}</strong>
                <p>{format.format(new Date(booking.startTime))} · {users.items.find(user => user.id === booking.userId)?.name ?? 'Utilisateur #' + booking.userId}</p></div>
            </li>
          ))}</ul> : <div className="empty dashboard-empty">
            <span className="row-icon"><CalendarDays size={20} /></span>
            <strong>Aucune réservation à venir</strong>
            <Link to="/bookings">Gérer les réservations <ArrowRight size={15} /></Link>
          </div>}
      </section>
    </>
  )
}
