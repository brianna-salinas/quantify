import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Sparkles, History, Settings, Zap, FolderKanban } from 'lucide-react'
import { useQuotes } from '../context/QuotesContext'

const links = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/nueva', icon: Sparkles, label: 'Nueva Cotización' },
  { to: '/proyectos', icon: FolderKanban, label: 'Proyectos' },
  { to: '/historial', icon: History, label: 'Historial' },
  { to: '/configuracion', icon: Settings, label: 'Configuración' },
]

export default function Sidebar() {
  const { projects } = useQuotes()
  const activeProjects = projects.filter(p => p.status === 'activo')
  const alertProjects = activeProjects.filter(p => {
    if (!p.startDate || !p.result?.tiempo_total_semanas) return false
    const start = new Date(p.startDate)
    const totalWeeks = p.result.tiempo_total_semanas
    const endDate = new Date(start.getTime() + totalWeeks * 7 * 24 * 60 * 60 * 1000)
    const weeksLeft = Math.ceil((endDate - new Date()) / (7 * 24 * 60 * 60 * 1000))
    return weeksLeft <= 2 && weeksLeft >= 0
  })

  return (
    <aside style={{
      width: 210, minHeight: '100vh', background: 'var(--surface)',
      borderRight: '1px solid var(--border)', display: 'flex',
      flexDirection: 'column', flexShrink: 0, position: 'sticky', top: 0, height: '100vh',
    }}>
      <div style={{ padding: '24px 20px 18px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 9,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <Zap size={15} color="#fff" fill="#fff" />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15, letterSpacing: '-0.01em' }}>Quotify</div>
            <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.1em', fontWeight: 600 }}>AI STUDIO</div>
          </div>
        </div>
      </div>

      <nav style={{ flex: 1, padding: '14px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 9, padding: '9px 12px',
              borderRadius: 8, textDecoration: 'none',
              color: isActive ? '#fff' : 'var(--text-soft)',
              background: isActive ? 'rgba(99,102,241,0.15)' : 'transparent',
              fontWeight: isActive ? 600 : 400, fontSize: 13,
              borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
              transition: 'all 0.15s', position: 'relative',
            })}>
            {({ isActive }) => (
              <>
                <Icon size={15} color={isActive ? 'var(--accent)' : 'var(--text-muted)'} />
                {label}
                {to === '/proyectos' && alertProjects.length > 0 && (
                  <span style={{
                    marginLeft: 'auto', background: '#ef4444', color: '#fff',
                    fontSize: 9, fontWeight: 800, padding: '1px 5px', borderRadius: 20,
                  }}>{alertProjects.length}</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.7 }}>
        Quotify AI v3.0<br />
        <span style={{ color: 'var(--accent)', fontWeight: 600 }}>Groq · Gemini · OpenAI</span>
      </div>
    </aside>
  )
}
