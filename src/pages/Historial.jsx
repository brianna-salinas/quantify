import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuotes } from '../context/QuotesContext'
import { useSettings } from '../context/SettingsContext'
import ResultView from '../components/ResultView'
import EditQuoteModal from '../components/EditQuoteModal'
import Topbar from '../components/Topbar'
import { Trash2, ChevronDown, ChevronUp, AlertTriangle, Pencil, FolderKanban } from 'lucide-react'

const CC = { Baja: '#22c55e', Media: '#f59e0b', Alta: '#ef4444', 'Muy Alta': '#a855f7' }

export default function Historial() {
  const { quotes, projects, removeQuote, clearQuotes, updateQuote } = useQuotes()
  const { settings } = useSettings()
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const [editingQuote, setEditingQuote] = useState(null)
  const [search, setSearch] = useState('')

  const usd = n => `$${Number(n).toLocaleString('en-US')}`
  const pen = n => `S/ ${Math.round(n * settings.exchangeRate).toLocaleString('es-PE')}`

  const filtered = quotes.filter(q => {
    if (!search) return true
    const s = search.toLowerCase()
    return (
      q.result?.nombre_proyecto?.toLowerCase().includes(s) ||
      q.result?.tipo_proyecto?.toLowerCase().includes(s) ||
      q.idea?.toLowerCase().includes(s)
    )
  })

  const handleEditSave = (changes) => {
    updateQuote(editingQuote.id, changes)
    setEditingQuote(null)
  }

  const hasProject = (id) => projects.some(p => p.quoteId === id)

  if (quotes.length === 0) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Topbar />
      <div style={{ padding: '28px' }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4, letterSpacing: '-.02em' }}>Cotizaciones</h1>
        <div style={{ marginTop: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 44, marginBottom: 14 }}>📭</div>
          <p>No hay cotizaciones guardadas aún.</p>
        </div>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Topbar />
      <div style={{ padding: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-.02em', marginBottom: 4 }}>Cotizaciones</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{quotes.length} cotización{quotes.length !== 1 ? 'es' : ''}</p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Buscar..."
              style={{
                background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8,
                color: 'var(--text)', padding: '8px 14px', fontSize: 13, outline: 'none', width: 200,
              }}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
            {!confirmClear ? (
              <button onClick={() => setConfirmClear(true)} style={{ padding: '7px 13px', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.22)', borderRadius: 7, color: '#f87171', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Trash2 size={12} /> Limpiar todo
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: '#f87171', display: 'flex', alignItems: 'center', gap: 4 }}><AlertTriangle size={12} /> ¿Eliminar todo?</span>
                <button onClick={() => { clearQuotes(); setConfirmClear(false) }} style={{ padding: '5px 11px', background: '#ef4444', border: 'none', borderRadius: 6, color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Sí</button>
                <button onClick={() => setConfirmClear(false)} style={{ padding: '5px 11px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>No</button>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(q => (
            <div key={q.id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', cursor: 'pointer' }}
                onClick={() => setExpanded(expanded === q.id ? null : q.id)}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: 13 }}>{q.result?.nombre_proyecto || 'Sin nombre'}</span>
                    {q.result?.complejidad && (
                      <span style={{
                        fontSize: 9, fontWeight: 700, padding: '2px 7px', borderRadius: 20,
                        background: (CC[q.result.complejidad] || '#64748b') + '1a',
                        border: `1px solid ${(CC[q.result.complejidad] || '#64748b')}30`,
                        color: CC[q.result.complejidad] || '#64748b',
                      }}>{q.result.complejidad}</span>
                    )}
                    {q.updatedAt && <span style={{ fontSize: 9, color: 'var(--accent)', fontWeight: 600, background: 'var(--accent-light)', padding: '2px 7px', borderRadius: 20 }}>Editada</span>}
                    {hasProject(q.id) && <span style={{ fontSize: 9, color: '#22c55e', fontWeight: 600, background: 'rgba(34,197,94,.1)', padding: '2px 7px', borderRadius: 20, border: '1px solid rgba(34,197,94,.25)' }}>📁 Con proyecto</span>}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                    {q.result?.tipo_proyecto} · {q.result?.tiempo_total_semanas} sem · {new Date(q.createdAt).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontWeight: 700, color: '#818cf8', fontSize: 14 }}>{usd(q.result?.costo_total_usd || 0)}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{pen(q.result?.costo_total_usd || 0)}</div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 5, flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                  <button onClick={() => setEditingQuote(q)} style={{
                    background: 'rgba(99,102,241,.1)', border: '1px solid rgba(99,102,241,.25)',
                    borderRadius: 6, color: '#818cf8', padding: '5px 8px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600,
                  }}>
                    <Pencil size={11} /> Editar
                  </button>
                  {!hasProject(q.id) && (
                    <button onClick={() => navigate('/proyectos')} style={{
                      background: 'rgba(34,197,94,.1)', border: '1px solid rgba(34,197,94,.25)',
                      borderRadius: 6, color: '#22c55e', padding: '5px 8px', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600,
                    }}>
                      <FolderKanban size={11} /> Proyecto
                    </button>
                  )}
                  <button onClick={() => removeQuote(q.id)} style={{
                    background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer',
                    padding: 5, borderRadius: 5, display: 'flex', alignItems: 'center', transition: 'color .15s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                <div style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                  {expanded === q.id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </div>
              </div>
              {expanded === q.id && (
                <div style={{ borderTop: '1px solid var(--border)', padding: '18px 22px' }} className="fade-in">
                  <div style={{ marginBottom: 14, padding: '9px 13px', background: 'var(--surface2)', borderRadius: 7, fontSize: 13, color: 'var(--text-secondary)' }}>
                    <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Idea: </span>{q.idea}
                  </div>
                  <ResultView result={q.result} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {editingQuote && (
        <EditQuoteModal
          quote={editingQuote}
          onSave={handleEditSave}
          onClose={() => setEditingQuote(null)}
        />
      )}
    </div>
  )
}
