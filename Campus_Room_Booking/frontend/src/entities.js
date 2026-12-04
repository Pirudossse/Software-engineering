import { Building2, CalendarDays, DoorOpen, UsersRound } from 'lucide-react'

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
const roles = { student: 'Étudiant', teacher: 'Enseignant', admin: 'Administrateur' }

export const entities = {
  rooms: {
    title: 'Salles', description: 'Consultez et gérez les espaces du campus.',
    icon: DoorOpen, create: 'Ajouter une salle',
    fields: [
      { name: 'name', label: 'Nom de la salle', placeholder: 'Ex. A101' },
      { name: 'building', label: 'Bâtiment', placeholder: 'Ex. Building A' },
      { name: 'capacity', label: 'Capacité', type: 'number' },
      { name: 'equipment', label: 'Équipements', placeholder: 'Ex. Projecteur, tableau', type: 'tags' },
      { name: 'available', label: 'Disponible à la réservation', type: 'checkbox', initial: true }
    ],
    titleOf: item => item.name,
    detailOf: item => [item.building, item.capacity + ' places', ...item.equipment].join(' · '),
    badgeOf: item => ({ label: item.available ? 'Disponible' : 'Indisponible', muted: !item.available })
  },
  bookings: {
    title: 'Réservations', description: 'Créez un créneau ou gérez les réservations déjà enregistrées.',
    icon: CalendarDays, create: 'Nouvelle réservation',
    fields: [
      { name: 'roomId', label: 'Salle', type: 'select', source: 'rooms' },
      { name: 'userId', label: 'Utilisateur', type: 'select', source: 'users' },
      { name: 'startTime', label: 'Début du créneau', type: 'datetime-local' },
      { name: 'endTime', label: 'Fin du créneau', type: 'datetime-local' }
    ],
    titleOf: (item, lookups) => lookups.rooms?.find(room => room.id === item.roomId)?.name ?? 'Salle #' + item.roomId,
    detailOf: (item, lookups) => [
      dateFormat.format(new Date(item.startTime)) + ' → ' + dateFormat.format(new Date(item.endTime)),
      lookups.users?.find(user => user.id === item.userId)?.name ?? 'Utilisateur #' + item.userId
    ].join(' · ')
  },
  buildings: {
    title: 'Bâtiments', description: 'Retrouvez les bâtiments qui composent le Campus du Parc.',
    icon: Building2, create: 'Ajouter un bâtiment',
    fields: [{ name: 'name', label: 'Nom du bâtiment', placeholder: 'Ex. D' }],
    titleOf: item => 'Bâtiment ' + item.name,
    detailOf: item => item.campus
  },
  users: {
    title: 'Utilisateurs', description: 'Gérez les profils qui peuvent réserver les salles du campus.',
    icon: UsersRound, create: 'Ajouter un utilisateur',
    fields: [
      { name: 'name', label: 'Nom complet' },
      { name: 'email', label: 'Adresse e-mail', type: 'email' },
      { name: 'role', label: 'Rôle', type: 'select', options: Object.entries(roles) }
    ],
    titleOf: item => item.name,
    detailOf: item => item.email,
    badgeOf: item => ({ label: roles[item.role] ?? item.role, muted: true })
  }
}
