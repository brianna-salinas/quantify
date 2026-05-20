import { useNavigate } from 'react-router-dom'
import { useQuotes } from '../context/QuotesContext'
import { useSettings } from '../context/SettingsContext'
import { Plus, FileText, FolderKanban, TrendingUp, DollarSign } from 'lucide-react'

const STATUS_CONFIG = {
  pendiente:  { label: 'Pendiente',  color: '#f59e0b', bg: 'rgba(245,158,11,.12)',  border: 'rgba(245,158,11,.3)' },
  activo:     { label: 'Activo',     color: '#22c55e', bg: 'rgba(34,197,94,.12)',   border: 'rgba(34,197,94,.3)' },
  pausado:    { label: 'Pausado',    color: '#94a3b8', bg: 'rgba(148,163,184,.12)', border: 'rgba(148,163,184,.3)' },
  finalizado: { label: 'Finalizado', color: '#818cf8', bg: 'rgba(129,140,248,.12)', border: 'rgba(129,140,248,.3)' },
  cancelado:  { label: 'Cancelado',  color: '#ef4444', bg: 'rgba(239,68,68,.12)',   border: 'rgba(239,68,68,.3)' },
}

const CC = { Baja: '#22c55e', Media: '#f59e0b', Alta: '#ef4444', 'Muy Alta': '#a855f7' }

function calcProgress(project) {
  if (!project.fechaInicio) return null
  const start = new Date(project.fechaInicio)
  const today = new Date()
  const totalWeeks = project.duracionSemanas || 1
  const weeksPassed = Math.max(0, Math.floor((today - start) / (7 * 24 * 60 * 60 * 1000)))
  const pct = Math.min(100, Math.round((weeksPassed / totalWeeks) * 100))
  const isOverdue = weeksPassed > totalWeeks && project.status !== 'finalizado'
  return { weeksPassed, weeksLeft: Math.max(0, totalWeeks - weeksPassed), pct, isOverdue, totalWeeks }
}

export default function Dashboard() {
  const { quotes, projects } = useQuotes()
  const { settings } = useSettings()
  const navigate = useNavigate()

  const totalUSD = quotes.reduce((a, q) => a + (q.result?.costo_total_usd || 0), 0)
  const avgUSD = quotes.length ? Math.round(totalUSD / quotes.length) : 0
  const activeProjects = projects.filter(p => p.status === 'activo')

  const usd = n => `$${Number(n).toLocaleString('en-US')}`
  const pen = n => `S/ ${Math.round(n * settings.exchangeRate).toLocaleString('es-PE')}`
  const fmt = d => d ? new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Header */}
      <div style={{
        padding: '16px 28px', background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-.02em' }}>Dashboard</h1>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 1 }}>Bienvenido a Quotify Studio Pro</div>
        </div>
        <button onClick={() => navigate('/nueva')} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '9px 18px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          border: 'none', borderRadius: 9, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
          boxShadow: '0 4px 14px rgba(99,102,241,.35)',
        }}>
          <Plus size={14} /> Nueva Cotización
        </button>
      </div>

      <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 22 }}>
        {/* Stat cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14 }}>
          {[
            { icon: FileText, label: 'Cotizaciones', value: quotes.length, sub: 'total', color: '#6366f1', bg: 'rgba(99,102,241,.1)' },
            { icon: DollarSign, label: 'Valor Total', value: usd(totalUSD), sub: pen(totalUSD), color: '#22c55e', bg: 'rgba(34,197,94,.1)' },
            { icon: TrendingUp, label: 'Promedio', value: usd(avgUSD), sub: 'por proyecto', color: '#f59e0b', bg: 'rgba(245,158,11,.1)' },
            { icon: FolderKanban, label: 'Activos', value: activeProjects.length, sub: 'en ejecución', color: '#a855f7', bg: 'rgba(168,85,247,.1)' },
          ].map(({ icon: Icon, label, value, sub, color, bg }) => (
            <div key={label} style={{
              background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
              padding: '18px 20px', boxShadow: 'var(--shadow)', display: 'flex', alignItems: 'center', gap: 14,
            }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={18} color={color} />
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 3 }}>{label}</div>
                <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-.02em', lineHeight: 1 }}>{value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Two columns */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: 18, alignItems: 'start' }}>
          {/* Recent Quotes */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em' }}>Cotizaciones Recientes</span>
              <button onClick={() => navigate('/historial')} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Ver todas →</button>
            </div>
            {quotes.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                <p style={{ fontSize: 13 }}>No hay cotizaciones.<br />
                  <span style={{ color: 'var(--accent)', cursor: 'pointer', fontWeight: 600 }} onClick={() => navigate('/nueva')}>Crear la primera →</span>
                </p>
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Proyecto', 'Cliente', 'Valor', 'Estado'].map(h => (
                      <th key={h} style={{ padding: '8px 14px', textAlign: 'left', fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em', borderBottom: '1px solid var(--border)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {quotes.slice(0, 7).map(q => {
                    const proj = projects.find(p => p.quoteId === q.id)
                    return (
                      <tr key={q.id} style={{ cursor: 'pointer', transition: 'background .1s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        onClick={() => navigate('/historial')}
                      >
                        <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)' }}>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{q.result?.nombre_proyecto || 'Sin nombre'}</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{q.result?.tipo_proyecto}</div>
                        </td>
                        <td style={{ padding: '10px 14px', fontSize: 12, color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)' }}>
                          {proj?.cliente || <span style={{ color: 'var(--text-muted)' }}>—</span>}
                        </td>
                        <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)' }}>
                          <div style={{ fontWeight: 700, color: '#818cf8', fontSize: 13 }}>{usd(q.result?.costo_total_usd || 0)}</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{pen(q.result?.costo_total_usd || 0)}</div>
                        </td>
                        <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)' }}>
                          {(() => {
                            const s = proj?.status || 'pendiente'
                            const cfg = STATUS_CONFIG[s]
                            return <span style={{ fontSize: 9, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color, letterSpacing: '.05em', textTransform: 'uppercase' }}>{cfg.label}</span>
                          })()}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Project status panel */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em' }}>Estado de Proyectos</span>
            </div>
            <div style={{ padding: '10px 0' }}>
              {Object.entries(STATUS_CONFIG).map(([k, v]) => {
                const cnt = projects.filter(p => p.status === k).length
                return (
                  <div key={k} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 18px', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: v.color }} />
                      <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{v.label}</span>
                    </div>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>{cnt}</span>
                  </div>
                )
              })}
            </div>
            <div style={{ padding: '13px 18px' }}>
              <button onClick={() => navigate('/proyectos')} style={{
                width: '100%', padding: '8px', background: 'var(--accent-light)', border: '1px solid #d0d5f7',
                borderRadius: 8, color: 'var(--accent)', fontSize: 12, fontWeight: 700, cursor: 'pointer',
              }}>
                Ver todos los proyectos →
              </button>
            </div>
          </div>
        </div>

        {/* Active projects quick view */}
        {activeProjects.length > 0 && (
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 12 }}>Proyectos Activos</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
              {activeProjects.map(p => {
                const q = quotes.find(x => x.id === p.quoteId)
                const r = q?.result || {}
                const etapas = p.etapasPersonalizadas || []
                const etapaIdx = Math.min(p.etapaCompletada || 0, etapas.length)
                const etapaActual = etapas[etapaIdx] || '—'
                const pctEtapas = etapas.length ? Math.round((etapaIdx / etapas.length) * 100) : 0
                const prog = calcProgress(p)
                return (
                  <div key={p.id} style={{
                    background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                    padding: '16px 18px', boxShadow: 'var(--shadow)', cursor: 'pointer', transition: 'border-color .15s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,.4)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                    onClick={() => navigate('/proyectos')}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 2 }}>{r.nombre_proyecto || 'Proyecto'}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>👤 {p.cliente}</div>
                      </div>
                      <div style={{ fontWeight: 800, color: '#818cf8', fontSize: 14 }}>{usd(r.costo_total_usd || 0)}</div>
                    </div>

                    <div style={{ fontSize: 11, color: '#f59e0b', fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                      ⚡ {etapaActual}
                    </div>

                    {prog && (
                      <div style={{ marginBottom: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)', marginBottom: 3 }}>
                          <span>Tiempo: {prog.weeksPassed}/{prog.totalWeeks} sem</span>
                          <span style={{ color: prog.isOverdue ? '#ef4444' : 'var(--text-muted)' }}>
                            {prog.isOverdue ? '⚠ Retraso' : `${prog.weeksLeft} sem. restantes`}
                          </span>
                        </div>
                        <div style={{ height: 4, background: 'rgba(0,0,0,.07)', borderRadius: 2, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${prog.pct}%`, background: prog.isOverdue ? '#ef4444' : 'linear-gradient(90deg, #6366f1, #8b5cf6)', borderRadius: 2 }} />
                        </div>
                      </div>
                    )}

                    {etapas.length > 0 && (
                      <div style={{ display: 'flex', gap: 2 }}>
                        {etapas.map((_, i) => (
                          <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i < etapaIdx ? '#6366f1' : 'rgba(0,0,0,.08)' }} />
                        ))}
                      </div>
                    )}
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, textAlign: 'right' }}>Etapas: {pctEtapas}%</div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
