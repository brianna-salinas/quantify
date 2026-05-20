import { useState } from 'react'
import { useQuotes } from '../context/QuotesContext'
import { useSettings } from '../context/SettingsContext'
import ResultView from '../components/ResultView'
import { Trash2, ChevronDown, ChevronUp, AlertTriangle, FolderPlus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const CC = { Baja: '#22c55e', Media: '#f59e0b', Alta: '#ef4444', 'Muy Alta': '#a855f7' }

export default function Historial() {
  const { quotes, remove, clear, convertToProject } = useQuotes()
  const { settings } = useSettings()
  const [expanded, setExpanded] = useState(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const [converted, setConverted] = useState({})
  const navigate = useNavigate()

  const usd = n => `$${Number(n).toLocaleString('en-US')}`
  const pen = n => `S/ ${Math.round(n * settings.exchangeRate).toLocaleString('es-PE')}`

  const handleConvert = (q) => {
    convertToProject(q)
    setConverted(prev => ({ ...prev, [q.id]: true }))
    navigate('/proyectos')
  }

  if (quotes.length === 0) return (
    <div style={{ padding: '28px 32px', flex: 1 }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 4 }}>Historial</h1>
      <div style={{ marginTop: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: 44, marginBottom: 14 }}>📭</div>
        <p>No hay cotizaciones guardadas aún.</p>
      </div>
    </div>
  )

  return (
    <div style={{ padding: '28px 32px', flex: 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 4 }}>Historial</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{quotes.length} cotización{quotes.length !== 1 ? 'es' : ''}</p>
        </div>
        {!confirmClear ? (
          <button onClick={() => setConfirmClear(true)} style={{ padding: '7px 13px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.22)', borderRadius: 7, color: '#f87171', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}>
            <Trash2 size={12} /> Limpiar todo
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: '#f87171', display: 'flex', alignItems: 'center', gap: 4 }}><AlertTriangle size={12} /> ¿Eliminar todo?</span>
            <button onClick={() => { clear(); setConfirmClear(false) }} style={{ padding: '5px 11px', background: '#ef4444', border: 'none', borderRadius: 6, color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Sí</button>
            <button onClick={() => setConfirmClear(false)} style={{ padding: '5px 11px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-soft)', fontSize: 12, cursor: 'pointer' }}>No</button>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {quotes.map(q => (
          <div key={q.id} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', cursor: 'pointer' }}
              onClick={() => setExpanded(expanded === q.id ? null : q.id)}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, fontSize: 13 }}>{q.result?.nombre_proyecto}</span>
                  <span style={{
                    fontSize: 9, fontWeight: 700, padding: '2px 7px', borderRadius: 20,
                    background: (CC[q.result?.complejidad] || '#64748b') + '1a',
                    border: `1px solid ${(CC[q.result?.complejidad] || '#64748b')}30`,
                    color: CC[q.result?.complejidad] || '#64748b',
                  }}>{q.result?.complejidad}</span>
                  {q.clientName && (
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', background: 'rgba(255,255,255,0.04)', padding: '1px 6px', borderRadius: 4 }}>
                      👤 {q.clientName}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                  {q.result?.tipo_proyecto} · {q.result?.tiempo_total_semanas} sem · {new Date(q.createdAt).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontWeight: 700, color: '#818cf8', fontSize: 14 }}>{usd(q.result?.costo_total_usd || 0)}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{pen(q.result?.costo_total_usd || 0)}</div>
              </div>
              <button
                onClick={e => { e.stopPropagation(); handleConvert(q) }}
                title="Convertir a Proyecto"
                style={{
                  padding: '5px 10px', background: converted[q.id] ? 'rgba(34,197,94,0.1)' : 'rgba(99,102,241,0.1)',
                  border: `1px solid ${converted[q.id] ? 'rgba(34,197,94,0.3)' : 'rgba(99,102,241,0.25)'}`,
                  borderRadius: 6, color: converted[q.id] ? '#4ade80' : '#a5b4fc',
                  cursor: 'pointer', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0,
                }}>
                <FolderPlus size={11} /> {converted[q.id] ? '✓' : '→ Proyecto'}
              </button>
              <button onClick={e => { e.stopPropagation(); remove(q.id) }} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 5, borderRadius: 5, display: 'flex', alignItems: 'center', transition: 'color 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
                <Trash2 size={13} />
              </button>
              <div style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                {expanded === q.id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </div>
            </div>
            {expanded === q.id && (
              <div style={{ borderTop: '1px solid var(--border)', padding: '18px 22px' }} className="fade-in">
                {(q.clientName || q.clientContact) && (
                  <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
                    {q.clientName && <span style={{ fontSize: 12, color: 'var(--text-soft)', background: 'rgba(99,102,241,0.07)', padding: '5px 10px', borderRadius: 6 }}>👤 {q.clientName}</span>}
                    {q.clientContact && <span style={{ fontSize: 12, color: 'var(--text-soft)', background: 'rgba(99,102,241,0.07)', padding: '5px 10px', borderRadius: 6 }}>📞 {q.clientContact}</span>}
                  </div>
                )}
                <div style={{ marginBottom: 14, padding: '9px 13px', background: 'rgba(99,102,241,0.05)', borderRadius: 7, fontSize: 13, color: 'var(--text-soft)' }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Idea: </span>{q.idea}
                </div>
                <ResultView result={q.result} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
