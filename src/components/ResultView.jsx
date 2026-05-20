import { useSettings } from '../context/SettingsContext'

const PC = { Esencial: '#22c55e', Importante: '#f59e0b', Opcional: '#94a3b8' }
const CC = { Baja: '#22c55e', Media: '#f59e0b', Alta: '#ef4444', 'Muy Alta': '#a855f7' }
const IC = { Alto: '#ef4444', Medio: '#f59e0b', Bajo: '#22c55e' }

const Tag = ({ color, children }) => (
  <span style={{
    background: color + '1a', border: `1px solid ${color}33`,
    color, fontSize: 10, fontWeight: 700, padding: '2px 8px',
    borderRadius: 20, whiteSpace: 'nowrap', letterSpacing: '0.04em',
  }}>{children}</span>
)

const Section = ({ title, children, style = {} }) => (
  <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px 22px', ...style }}>
    <h3 style={{ margin: '0 0 14px', fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-display)', color: '#c7d2fe', letterSpacing: '0.03em' }}>{title}</h3>
    {children}
  </div>
)

export default function ResultView({ result }) {
  const { settings } = useSettings()
  const rate = settings.exchangeRate
  const igv = settings.includeIGV ? result.costo_total_usd * (settings.igvRate / 100) : 0
  const total = result.costo_total_usd + igv

  const usd = n => `$${Number(n).toLocaleString('en-US')}`
  const pen = n => `S/ ${Math.round(n * rate).toLocaleString('es-PE')}`

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(99,102,241,0.14), rgba(139,92,246,0.07))',
        border: '1px solid var(--border-accent)', borderRadius: 'var(--radius)', padding: '24px 26px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 10, color: 'var(--accent)', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 5 }}>{result.tipo_proyecto}</div>
            <h2 style={{ margin: 0, fontSize: 'clamp(18px, 3.5vw, 26px)', fontWeight: 800, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>{result.nombre_proyecto}</h2>
            <p style={{ color: 'var(--text-soft)', marginTop: 7, fontSize: 13, lineHeight: 1.7, maxWidth: 520 }}>{result.descripcion}</p>
          </div>
          <Tag color={CC[result.complejidad]}>Complejidad {result.complejidad}</Tag>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10 }}>
          {[
            { icon: '📅', label: 'Semanas', value: `${result.tiempo_total_semanas} sem` },
            { icon: '⏱️', label: 'Horas', value: `${result.horas_totales}h` },
            { icon: '💵', label: 'USD', value: usd(total) },
            { icon: '🇵🇪', label: 'Soles', value: pen(total) },
          ].map(s => (
            <div key={s.label} style={{ background: 'rgba(0,0,0,0.25)', borderRadius: 10, padding: '12px 14px', border: '1px solid rgba(255,255,255,0.04)' }}>
              <div style={{ fontSize: 18, marginBottom: 5 }}>{s.icon}</div>
              <div style={{ fontSize: 'clamp(13px, 2.5vw, 17px)', fontWeight: 800, fontFamily: 'var(--font-display)' }}>{s.value}</div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2, fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {result.resumen_ejecutivo && (
          <div style={{ marginTop: 14, padding: '12px 16px', background: 'rgba(99,102,241,0.07)', borderRadius: 9, borderLeft: '3px solid var(--accent)' }}>
            <div style={{ fontSize: 10, color: 'var(--accent)', fontWeight: 700, marginBottom: 4, letterSpacing: '0.08em' }}>RESUMEN EJECUTIVO</div>
            <p style={{ fontSize: 13, color: 'var(--text-soft)', lineHeight: 1.7, margin: 0 }}>{result.resumen_ejecutivo}</p>
          </div>
        )}
      </div>

      {/* Features */}
      <Section title="📋 Funcionalidades">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {result.features?.map((f, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, background: 'rgba(0,0,0,0.18)', borderRadius: 9, padding: '11px 14px', border: '1px solid rgba(255,255,255,0.04)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, minWidth: 58 }}>
                <Tag color={PC[f.prioridad]}>{f.prioridad}</Tag>
                <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>{f.horas_estimadas}h</span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap', marginBottom: 2 }}>
                  <span style={{ fontWeight: 600, fontSize: 13 }}>{f.nombre}</span>
                  {f.categoria && <Tag color="#6366f1">{f.categoria}</Tag>}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{f.descripcion}</div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#818cf8', whiteSpace: 'nowrap' }}>
                {usd(f.horas_estimadas * settings.hourlyRateUSD)}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Tech Stack */}
      <Section title="🛠️ Stack Tecnológico">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
          {Object.entries(result.tecnologias || {}).map(([cat, techs]) =>
            techs?.length > 0 ? (
              <div key={cat} style={{ background: 'rgba(0,0,0,0.22)', borderRadius: 9, padding: '12px 14px', border: '1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ fontSize: 9, color: 'var(--accent)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>{cat.replace('_', ' ')}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {techs.map(t => (
                    <span key={t} style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)', color: '#a5b4fc', fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 5 }}>{t}</span>
                  ))}
                </div>
              </div>
            ) : null
          )}
        </div>
      </Section>

      {/* Phases + Costs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}>
        <Section title="🗺️ Fases de Desarrollo">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {result.fases?.map((f, i) => (
              <div key={i} style={{ display: 'flex', gap: 12 }}>
                <div style={{ width: 26, height: 26, borderRadius: '50%', flexShrink: 0, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: '#fff', marginTop: 1 }}>{f.numero || i + 1}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{f.nombre}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5, marginTop: 2 }}>{f.descripcion}</div>
                  {f.entregables?.length > 0 && (
                    <div style={{ marginTop: 5, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {f.entregables.map(e => (
                        <span key={e} style={{ fontSize: 10, background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.18)', color: '#67e8f9', padding: '2px 6px', borderRadius: 4 }}>{e}</span>
                      ))}
                    </div>
                  )}
                  <div style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600, marginTop: 4 }}>⏱ {f.semanas} semanas</div>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="💰 Desglose de Costos">
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {result.desglose_costos?.map((d, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{d.rubro}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{d.horas}h · {d.descripcion}</div>
                </div>
                <div style={{ textAlign: 'right', marginLeft: 10, flexShrink: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#818cf8' }}>{usd(d.costo_usd)}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{pen(d.costo_usd)}</div>
                </div>
              </div>
            ))}
            {settings.includeIGV && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontSize: 13, color: 'var(--text-soft)' }}>IGV ({settings.igvRate}%)</div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{usd(igv)}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{pen(igv)}</div>
                </div>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, padding: '12px 14px', background: 'linear-gradient(135deg, rgba(99,102,241,0.14), rgba(139,92,246,0.08))', borderRadius: 9, border: '1px solid var(--border-accent)' }}>
              <span style={{ fontWeight: 800, fontSize: 13, fontFamily: 'var(--font-display)' }}>TOTAL</span>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 800, fontSize: 16, color: '#a5b4fc', fontFamily: 'var(--font-display)' }}>{usd(total)}</div>
                <div style={{ fontSize: 11, color: 'var(--text-soft)' }}>{pen(total)}</div>
              </div>
            </div>
          </div>
        </Section>
      </div>

      {/* Team */}
      {result.equipo_recomendado?.length > 0 && (
        <Section title="👥 Equipo Recomendado">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 9 }}>
            {result.equipo_recomendado.map((m, i) => (
              <div key={i} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 9, padding: '12px 14px', border: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 3 }}>{m.rol}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>{m.descripcion}</div>
                <div style={{ marginTop: 7, fontSize: 11, color: 'var(--accent)', fontWeight: 600 }}>{m.horas}h</div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Recs + Risks */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}>
        <Section title="✅ Recomendaciones" style={{ border: '1px solid rgba(34,197,94,0.18)', background: 'rgba(34,197,94,0.03)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {result.recomendaciones?.map((r, i) => (
              <div key={i} style={{ display: 'flex', gap: 7, fontSize: 13, color: 'var(--text-soft)', lineHeight: 1.5 }}>
                <span style={{ color: '#22c55e', flexShrink: 0 }}>→</span>{r}
              </div>
            ))}
          </div>
        </Section>
        <Section title="⚠️ Riesgos" style={{ border: '1px solid rgba(239,68,68,0.18)', background: 'rgba(239,68,68,0.03)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {result.riesgos?.map((r, i) => (
              <div key={i} style={{ background: 'rgba(0,0,0,0.15)', borderRadius: 8, padding: '9px 11px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{r.riesgo}</span>
                  <Tag color={IC[r.impacto]}>{r.impacto}</Tag>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>💡 {r.mitigacion}</div>
              </div>
            ))}
          </div>
        </Section>
      </div>

      {/* KPIs + Competitors */}
      {(result.kpis_sugeridos?.length > 0 || result.competidores_referencia?.length > 0) && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18 }}>
          {result.kpis_sugeridos?.length > 0 && (
            <Section title="📊 KPIs de Éxito">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {result.kpis_sugeridos.map((k, i) => (
                  <div key={i} style={{ display: 'flex', gap: 7, fontSize: 13, color: 'var(--text-soft)' }}>
                    <span style={{ color: '#06b6d4' }}>◆</span>{k}
                  </div>
                ))}
              </div>
            </Section>
          )}
          {result.competidores_referencia?.length > 0 && (
            <Section title="🎯 Referentes del Mercado">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {result.competidores_referencia.map((c, i) => (
                  <span key={i} style={{ background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.18)', color: '#67e8f9', fontSize: 12, fontWeight: 600, padding: '4px 10px', borderRadius: 20 }}>{c}</span>
                ))}
              </div>
            </Section>
          )}
        </div>
      )}
    </div>
  )
}
