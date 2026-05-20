import { Bell, HelpCircle } from 'lucide-react'

export default function Topbar({ title, subtitle }) {
  return (
    <header style={{
      display: 'flex', alignItems: 'center', gap: 16,
      padding: '14px 28px', background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky', top: 0, zIndex: 10,
    }}>
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', gap: 10,
        background: 'var(--bg)', borderRadius: 10, padding: '8px 14px',
        border: '1px solid var(--border)', maxWidth: 380,
      }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input placeholder="Buscar cotizaciones, clientes..." style={{
          border: 'none', background: 'transparent', outline: 'none',
          fontSize: 13, color: 'var(--text)', width: '100%',
        }} />
      </div>
      <div style={{ flex: 1 }} />
      <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 6 }}>
        <Bell size={18} />
      </button>
      <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 6 }}>
        <HelpCircle size={18} />
      </button>
      <div style={{ width: 1, height: 24, background: 'var(--border)' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>Lead Developer</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Quotify AI Studio</div>
        </div>
        <div style={{
          width: 36, height: 36, borderRadius: '50%',
          background: 'linear-gradient(135deg, #5b70f0, #7c4dff)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontSize: 14, fontWeight: 700, flexShrink: 0,
        }}>L</div>
      </div>
    </header>
  )
}
