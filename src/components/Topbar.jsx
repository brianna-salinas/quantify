import { useNavigate, useLocation } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'

const TITLES = {
  '/': 'Dashboard',
  '/nueva': 'Nueva Cotización',
  '/historial': 'Cotizaciones',
  '/proyectos': 'Proyectos',
  '/configuracion': 'Configuración',
}

export default function Topbar({ title, back }) {
  const navigate = useNavigate()
  const location = useLocation()
  const pageTitle = title || TITLES[location.pathname] || 'Quotify'

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10, padding: '14px 28px',
      background: 'var(--surface)', borderBottom: '1px solid var(--border)',
      position: 'sticky', top: 0, zIndex: 10,
    }}>
      {back && (
        <button onClick={() => navigate(back)} style={{
          background: 'none', border: 'none', color: 'var(--text-muted)',
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 3,
          fontSize: 12, fontWeight: 600, padding: '4px 8px', borderRadius: 6,
        }}>
          <ChevronLeft size={14} /> Volver
        </button>
      )}
      <h1 style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-.02em' }}>{pageTitle}</h1>
    </div>
  )
}
