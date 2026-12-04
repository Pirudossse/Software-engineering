import { LocationEdit } from 'lucide-react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/Header.jsx'
import { entities } from './entities.js'
import Dashboard from './pages/Dashboard.jsx'
import EntityPage, { BookingsPage } from './pages/EntityPage.jsx'

export default function App() {
  const { pathname } = useLocation()
  const sectionName = entities[pathname.split('/')[1]]?.title ?? 'Vue d’ensemble'

  return (
    <div className="app-shell">
      <a className="skip-link" href="#content">Aller au contenu</a>
      <Header />
      <div className="workspace">
        <div className="topbar"><span>{sectionName}</span><span className="campus-name"><LocationEdit size={16} aria-hidden="true" /> Campus du Parc</span></div>
        <main className="content" id="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            {Object.keys(entities).filter(key => key !== 'bookings').map(key => (
              <Route key={key} path={'/' + key} element={<EntityPage key={key} resource={key} />} />
            ))}
            <Route path="/bookings" element={<BookingsPage />} />
            <Route path="*" element={<div className="page-title"><h1>Page introuvable</h1><Link to="/">Retour à l’accueil</Link></div>} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
