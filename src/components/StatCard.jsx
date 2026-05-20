export default function StatCard({ icon, label, value, sub, accent }) {
  return (
    <div style={{
      background: accent
        ? 'linear-gradient(135deg, rgba(99,102,241,0.18), rgba(139,92,246,0.12))'
        : 'var(--surface2)',
      border: accent ? '1px solid var(--border-accent)' : '1px solid var(--border)',
      borderRadius: 'var(--radius)',
      padding: '20px 22px',
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
    }}>
      <div style={{ fontSize: 22 }}>{icon}</div>
      <div style={{ fontSize: 'clamp(18px, 3vw, 24px)', fontWeight: 800, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', color: accent ? '#a5b4fc' : 'var(--text)' }}>
        {value}
      </div>
      <div>
        <div style={{ fontSize: 12, fontWeight: 600, color: accent ? '#818cf8' : 'var(--text-soft)' }}>{label}</div>
        {sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  )
}
