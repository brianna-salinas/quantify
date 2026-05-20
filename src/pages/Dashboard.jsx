import { useNavigate } from 'react-router-dom'
import { useQuotes } from '../context/QuotesContext'
import { useSettings } from '../context/SettingsContext'
import { Sparkles, ArrowRight, FolderKanban, AlertTriangle } from 'lucide-react'

const CC = { Baja: '#22c55e', Media: '#f59e0b', Alta: '#ef4444', 'Muy Alta': '#a855f7' }

function getWeeksLeft(project) {
  if (!project.startDate || !project.result?.tiempo_total_semanas) return null
  const start = new Date(project.startDate)
  const totalWeeks = project.result.tiempo_total_semanas
  const endDate = new Date(start.getTime() + totalWeeks * 7 * 24 * 60 * 60 * 1000)
  const weeksLeft = Math.ceil((endDate - new Date()) / (7 * 24 * 60 * 60 * 1000))
  const progress = Math.min(100, Math.max(0, Math.round(((totalWeeks - weeksLeft) / totalWeeks) * 100)))
  return { weeksLeft, progress }
}

export default function Dashboard() {
  const { quotes, projects } = useQuotes()
  const { settings } = useSettings()
  const navigate = useNavigate()

  const activeProjects = projects.filter(p => p.status === 'activo')
  const alertProjects = activeProjects.filter(p => { const w = getWeeksLeft(p); return w && w.weeksLeft <= 2 })
  const totalProjectValue = projects.reduce((s, p) => s + (Number(p.cost) || p.result?.costo_total_usd || 0), 0)
  const totalQuoteValue = quotes.reduce((s, q) => s + (q.result?.costo_total_usd || 0), 0)
  const avgCost = quotes.length ? Math.round(totalQuoteValue / quotes.length) : 0

  const PROVIDER_LABEL = { groq: 'Groq (Llama 3.3)', gemini: 'Google Gemini', openai: 'OpenAI' }
  const usd = n => `$${Number(n).toLocaleString('en-US')}`
  const pen = n => `S/ ${Math.round(n * settings.exchangeRate).toLocaleString('es-PE')}`
  const complexCount = quotes.reduce((a, q) => { const c = q.result?.complejidad || 'Media'; a[c] = (a[c] || 0) + 1; return a }, {})

  return (
    <div style={{ padding: '28px 32px', flex: 1 }}>
      <div style={{ marginBottom: 26 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 4 }}>Dashboard</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{settings.companyName} · IA: {PROVIDER_LABEL[settings.provider] || settings.provider}</p>
      </div>

      {/* Alert */}
      {alertProjects.length > 0 && (
        <div onClick={() => navigate('/proyectos')} style={{
          marginBottom: 20, padding: '12px 16px', background: 'rgba(239,68,68,0.07)',
          border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10,
          display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
        }}>
          <AlertTriangle size={16} color="#ef4444" />
          <span style={{ fontSize: 13, color: '#fca5a5', fontWeight: 600 }}>
            {alertProjects.length} proyecto{alertProjects.length !== 1 ? 's' : ''} con plazo ≤ 2 semanas
          </span>
          <ArrowRight size={13} color="#f87171" style={{ marginLeft: 'auto' }} />
        </div>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14, marginBottom: 26 }}>
        {[
          { icon: '📁', label: 'Proyectos', value: projects.length, sub: `${activeProjects.length} activos` },
          { icon: '⚡', label: 'Cotizaciones', value: quotes.length, sub: 'generadas', },
          { icon: '💵', label: 'Valor Proyectos', value: usd(totalProjectValue), sub: pen(totalProjectValue), accent: true },
          { icon: '📈', label: 'Promedio Cot.', value: usd(avgCost), sub: 'por proyecto' },
          { icon: '✅', label: 'Completados', value: projects.filter(p => p.status === 'completado').length, sub: 'proyectos' },
        ].map((s, i) => (
          <div key={i} style={{
            background: s.accent ? 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))' : 'var(--surface2)',
            border: s.accent ? '1px solid var(--border-accent)' : '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '18px 20px',
          }}>
            <div style={{ fontSize: 20, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: 20, fontWeight: 800, fontFamily: 'var(--font-display)', color: s.accent ? '#a5b4fc' : 'var(--text)' }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-soft)', marginTop: 4, fontWeight: 500 }}>{s.label}</div>
            {s.sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{s.sub}</div>}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18, marginBottom: 18 }}>
        {/* CTA */}
        <div onClick={() => navigate('/nueva')} style={{
          background: 'linear-gradient(135deg, rgba(99,102,241,0.18), rgba(139,92,246,0.1))',
          border: '1px dashed rgba(99,102,241,0.4)', borderRadius: 'var(--radius)',
          padding: '24px', cursor: 'pointer', transition: 'border-color 0.2s',
          display: 'flex', flexDirection: 'column', gap: 10,
        }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.8)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.4)'}
        >
          <div style={{ fontSize: 30 }}>⚡</div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, marginBottom: 5 }}>Nueva Cotización</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>Ingresa cualquier idea de software y obtén análisis, tecnologías y precio en segundos.</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--accent)', fontSize: 13, fontWeight: 600 }}>
            Comenzar <ArrowRight size={13} />
          </div>
        </div>

        {/* Complexity */}
        <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px 22px' }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', color: '#c7d2fe' }}>📊 Cotizaciones por Complejidad</h3>
          {quotes.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '16px 0' }}>Sin cotizaciones aún</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {['Baja', 'Media', 'Alta', 'Muy Alta'].map(k => {
                const count = complexCount[k] || 0
                const pct = Math.round((count / quotes.length) * 100)
                return (
                  <div key={k}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                      <span style={{ color: 'var(--text-soft)' }}>{k}</span>
                      <span style={{ color: CC[k], fontWeight: 700 }}>{count}</span>
                    </div>
                    <div style={{ height: 5, background: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: CC[k], borderRadius: 3, transition: 'width 0.5s ease' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}>
        {/* Active Projects */}
        <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px 22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', color: '#c7d2fe' }}>🟢 Proyectos Activos</h3>
            <button onClick={() => navigate('/proyectos')} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
              Ver todos <ArrowRight size={11} />
            </button>
          </div>
          {activeProjects.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '16px 0' }}>Sin proyectos activos</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {activeProjects.slice(0, 4).map(p => {
                const w = getWeeksLeft(p)
                return (
                  <div key={p.id} onClick={() => navigate('/proyectos')} style={{
                    padding: '10px 13px', background: 'rgba(0,0,0,0.18)', borderRadius: 9,
                    border: '1px solid var(--border)', cursor: 'pointer',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{p.result?.nombre_proyecto}</span>
                      {w && <span style={{ fontSize: 11, color: w.weeksLeft <= 2 ? '#ef4444' : 'var(--text-muted)', fontWeight: w.weeksLeft <= 2 ? 700 : 400 }}>{w.weeksLeft}sem</span>}
                    </div>
                    {p.clientName && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 5 }}>👤 {p.clientName}</div>}
                    {w && (
                      <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${w.progress}%`, background: w.progress >= 90 ? '#ef4444' : 'linear-gradient(90deg, #6366f1, #8b5cf6)', borderRadius: 2 }} />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Recent quotes */}
        <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px 22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', color: '#c7d2fe' }}>🕐 Últimas Cotizaciones</h3>
            {quotes.length > 0 && (
              <button onClick={() => navigate('/historial')} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                Ver todas <ArrowRight size={11} />
              </button>
            )}
          </div>
          {quotes.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '16px 0' }}>Sin cotizaciones aún</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {quotes.slice(0, 4).map(q => (
                <div key={q.id} onClick={() => navigate('/historial')} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '10px 13px', background: 'rgba(0,0,0,0.18)', borderRadius: 9,
                  border: '1px solid var(--border)', cursor: 'pointer',
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{q.result?.nombre_proyecto}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      {q.clientName ? `👤 ${q.clientName} · ` : ''}{new Date(q.createdAt).toLocaleDateString('es-PE')}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, color: '#818cf8', fontSize: 13 }}>{usd(q.result?.costo_total_usd || 0)}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{q.result?.tiempo_total_semanas} sem</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
