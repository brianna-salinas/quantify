import { NavLink } from 'react-router-dom'
import { LayoutDashboard, PlusCircle, History, FolderKanban, Settings } from 'lucide-react'

const links = [
  { to: '/',            icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/nueva',       icon: PlusCircle,      label: 'Nueva Cotización' },
  { to: '/historial',   icon: History,         label: 'Cotizaciones' },
  { to: '/proyectos',   icon: FolderKanban,    label: 'Proyectos' },
  { to: '/configuracion', icon: Settings,      label: 'Configuración' },
]

export default function Sidebar() {
  return (
    <aside style={{
      width: 220, minHeight: '100vh', background: 'var(--sidebar-bg)',
      display: 'flex', flexDirection: 'column', flexShrink: 0,
      position: 'sticky', top: 0, height: '100vh',
    }}>
      {/* Logo */}
      <div style={{ padding: '26px 20px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 12,
            background: 'linear-gradient(135deg, #5b70f0, #7c4dff)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(91,112,240,.45)',
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="white" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 16, letterSpacing: '-0.01em', lineHeight: 1.2 }}>Quotify</div>
            <div style={{ color: 'rgba(255,255,255,.4)', fontSize: 9, letterSpacing: '.12em', fontWeight: 600, marginTop: 1 }}>STUDIO PRO</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '4px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
              borderRadius: 9, textDecoration: 'none',
              color: isActive ? '#fff' : 'var(--sidebar-text)',
              background: isActive ? 'var(--sidebar-active)' : 'transparent',
              fontWeight: isActive ? 600 : 400, fontSize: 13.5,
              transition: 'all .15s',
            })}
            onMouseEnter={e => { if (!e.currentTarget.style.background.includes('0.15')) e.currentTarget.style.background = 'var(--sidebar-hover)' }}
            onMouseLeave={e => { if (!e.currentTarget.style.background.includes('0.15')) e.currentTarget.style.background = 'transparent' }}
          >
            {({ isActive }) => (
              <><Icon size={16} color={isActive ? '#fff' : 'rgba(255,255,255,.55)'} />{label}</>
            )}
          </NavLink>
        ))}
      </nav>

      {/* CTA Button */}
      <div style={{ padding: '14px 14px 22px' }}>
        <NavLink to="/nueva" style={{ textDecoration: 'none' }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
            padding: '10px 16px', borderRadius: 10,
            background: 'linear-gradient(135deg, #5b70f0, #7c4dff)',
            color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(91,112,240,.4)',
          }}>
            <span style={{ fontSize: 16, lineHeight: 1 }}>+</span> New Quote
          </div>
        </NavLink>
      </div>
    </aside>
  )
}
