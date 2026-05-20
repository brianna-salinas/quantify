import { useState } from 'react'
import { useQuotes } from '../context/QuotesContext'
import { useSettings } from '../context/SettingsContext'
import {
  Plus, ChevronDown, ChevronUp, Pencil, Trash2, X, Check,
  Calendar, Clock, User, AlertTriangle, Layers, Phone,
} from 'lucide-react'

const STATUS_CONFIG = {
  pendiente:  { label: 'Pendiente',  color: '#f59e0b', bg: 'rgba(245,158,11,.12)',  border: 'rgba(245,158,11,.3)' },
  activo:     { label: 'Activo',     color: '#22c55e', bg: 'rgba(34,197,94,.12)',   border: 'rgba(34,197,94,.3)' },
  pausado:    { label: 'Pausado',    color: '#94a3b8', bg: 'rgba(148,163,184,.12)', border: 'rgba(148,163,184,.3)' },
  finalizado: { label: 'Finalizado', color: '#818cf8', bg: 'rgba(129,140,248,.12)', border: 'rgba(129,140,248,.3)' },
  cancelado:  { label: 'Cancelado',  color: '#ef4444', bg: 'rgba(239,68,68,.12)',   border: 'rgba(239,68,68,.3)' },
}

const CC = { Baja: '#22c55e', Media: '#f59e0b', Alta: '#ef4444', 'Muy Alta': '#a855f7' }

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pendiente
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, padding: '3px 9px', borderRadius: 20,
      background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color,
      letterSpacing: '.05em', textTransform: 'uppercase',
    }}>{cfg.label}</span>
  )
}

function calcProgress(project) {
  if (!project.fechaInicio) return null
  const start = new Date(project.fechaInicio)
  const today = new Date()
  const totalWeeks = project.duracionSemanas || 1
  const weeksPassed = Math.max(0, Math.floor((today - start) / (7 * 24 * 60 * 60 * 1000)))
  const weeksLeft = Math.max(0, totalWeeks - weeksPassed)
  const pct = Math.min(100, Math.round((weeksPassed / totalWeeks) * 100))
  const isOverdue = weeksPassed > totalWeeks && project.status !== 'finalizado'
  return { weeksPassed, weeksLeft, pct, isOverdue, totalWeeks }
}

// ── Shared input style helper ──
const inp = (extra = {}) => ({
  width: '100%', background: 'rgba(0,0,0,.06)', border: '1px solid var(--border)',
  borderRadius: 8, color: 'var(--text)', padding: '9px 12px', fontSize: 13, outline: 'none', ...extra,
})
const focusIn = e => e.target.style.borderColor = 'var(--accent)'
const focusOut = e => e.target.style.borderColor = 'var(--border)'

function ProjectForm({ quote, onSave, onCancel, existing }) {
  const fases = quote?.result?.fases || []
  const totalSemanas = quote?.result?.tiempo_total_semanas || 4

  const defaultEtapas = existing?.etapasPersonalizadas?.length
    ? existing.etapasPersonalizadas
    : fases.length
      ? fases.map(f => f.nombre)
      : ['Kickoff', 'Diseño UX/UI', 'Desarrollo Backend', 'Desarrollo Frontend', 'Testing', 'Deploy', 'Entrega Final']

  const [form, setForm] = useState({
    cliente: existing?.cliente || '',
    contacto: existing?.contacto || '',
    fechaInicio: existing?.fechaInicio || '',
    duracionSemanas: existing?.duracionSemanas ?? totalSemanas,
    status: existing?.status || 'pendiente',
    etapasPersonalizadas: defaultEtapas,
    etapaCompletada: existing?.etapaCompletada ?? 0,
    notas: existing?.notas || '',
  })

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const etapasText = form.etapasPersonalizadas.join('\n')
  const setEtapasText = (txt) => {
    const etapas = txt.split('\n').filter(l => l.trim())
    set('etapasPersonalizadas', etapas)
    if (form.etapaCompletada > etapas.length) set('etapaCompletada', etapas.length)
  }

  const label = (txt) => (
    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 5 }}>{txt}</div>
  )

  const canSave = form.cliente.trim().length > 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          {label('Cliente *')}
          <input style={inp()} value={form.cliente} onChange={e => set('cliente', e.target.value)}
            placeholder="Nombre del cliente o empresa" onFocus={focusIn} onBlur={focusOut} />
        </div>
        <div>
          {label('Contacto')}
          <input style={inp()} value={form.contacto} onChange={e => set('contacto', e.target.value)}
            placeholder="Email o teléfono" onFocus={focusIn} onBlur={focusOut} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
        <div>
          {label('Fecha de Inicio')}
          <input type="date" style={inp({ colorScheme: 'light' })} value={form.fechaInicio}
            onChange={e => set('fechaInicio', e.target.value)} onFocus={focusIn} onBlur={focusOut} />
        </div>
        <div>
          {label('Duración (semanas)')}
          <input type="number" min="1" style={inp()} value={form.duracionSemanas}
            onChange={e => set('duracionSemanas', Number(e.target.value))} onFocus={focusIn} onBlur={focusOut} />
        </div>
        <div>
          {label('Estado')}
          <select style={inp()} value={form.status} onChange={e => set('status', e.target.value)} onFocus={focusIn} onBlur={focusOut}>
            {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
      </div>

      {/* Etapas */}
      <div>
        {label(`Etapas del Proyecto (${form.etapaCompletada}/${form.etapasPersonalizadas.length} completadas)`)}
        <textarea
          style={inp({ resize: 'vertical', lineHeight: 1.7, marginBottom: 8 })}
          rows={6}
          value={etapasText}
          onChange={e => setEtapasText(e.target.value)}
          placeholder="Una etapa por línea&#10;Kickoff&#10;Diseño UX/UI&#10;Desarrollo&#10;Testing&#10;Deploy"
          onFocus={focusIn} onBlur={focusOut}
        />
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>Una etapa por línea. Usa el control de abajo para marcar cuántas están completadas.</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>Etapas completadas:</span>
          <input type="number" min="0" max={form.etapasPersonalizadas.length} style={{ ...inp(), width: 70 }}
            value={form.etapaCompletada} onChange={e => set('etapaCompletada', Math.min(form.etapasPersonalizadas.length, Math.max(0, Number(e.target.value))))}
            onFocus={focusIn} onBlur={focusOut} />
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>de {form.etapasPersonalizadas.length}</span>
        </div>
        {form.etapasPersonalizadas.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 10 }}>
            {form.etapasPersonalizadas.map((etapa, i) => (
              <span key={i} style={{
                fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 6, cursor: 'pointer',
                background: i < form.etapaCompletada ? 'rgba(99,102,241,.15)' : i === form.etapaCompletada ? 'rgba(245,158,11,.12)' : 'rgba(0,0,0,.04)',
                border: `1px solid ${i < form.etapaCompletada ? 'rgba(99,102,241,.4)' : i === form.etapaCompletada ? 'rgba(245,158,11,.4)' : 'var(--border)'}`,
                color: i < form.etapaCompletada ? '#818cf8' : i === form.etapaCompletada ? '#d97706' : 'var(--text-muted)',
              }}
                onClick={() => set('etapaCompletada', i < form.etapaCompletada ? i : i + 1)}
              >
                {i < form.etapaCompletada ? '✓ ' : `${i + 1}. `}{etapa}
                {i === form.etapaCompletada && ' ← actual'}
              </span>
            ))}
          </div>
        )}
      </div>

      <div>
        {label('Notas Internas')}
        <textarea style={inp({ resize: 'vertical', lineHeight: 1.6 })} rows={3}
          value={form.notas} onChange={e => set('notas', e.target.value)}
          placeholder="Observaciones, acuerdos, detalles importantes del proyecto..."
          onFocus={focusIn} onBlur={focusOut} />
      </div>

      <div style={{ display: 'flex', gap: 9, justifyContent: 'flex-end' }}>
        <button onClick={onCancel} style={{
          padding: '9px 16px', background: 'var(--bg)', border: '1px solid var(--border)',
          borderRadius: 8, color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
        }}>Cancelar</button>
        <button
          onClick={() => canSave && onSave(form)}
          disabled={!canSave}
          style={{
            padding: '9px 18px',
            background: canSave ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(99,102,241,.2)',
            border: 'none', borderRadius: 8, color: '#fff', fontSize: 13, fontWeight: 700,
            cursor: canSave ? 'pointer' : 'not-allowed',
            display: 'flex', alignItems: 'center', gap: 5,
          }}>
          <Check size={13} /> {existing ? 'Actualizar Proyecto' : 'Crear Proyecto'}
        </button>
      </div>
    </div>
  )
}

function ProjectCard({ project, quote, onEdit, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const { settings } = useSettings()

  const r = quote?.result || {}
  const etapas = project.etapasPersonalizadas || []
  const etapaIdx = Math.min(project.etapaCompletada || 0, etapas.length)
  const etapaActual = etapas[etapaIdx] || (etapaIdx >= etapas.length && etapas.length > 0 ? '✅ Completado' : '—')
  const pctEtapas = etapas.length ? Math.round((etapaIdx / etapas.length) * 100) : 0
  const prog = calcProgress(project)

  const usd = n => `$${Number(n).toLocaleString('en-US')}`
  const pen = n => `S/ ${Math.round(n * settings.exchangeRate).toLocaleString('es-PE')}`

  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
      overflow: 'hidden', boxShadow: 'var(--shadow)', transition: 'border-color .2s',
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,.35)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      {/* Main row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '16px 18px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Title + badges */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 5 }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>{r.nombre_proyecto || 'Proyecto sin nombre'}</span>
            <StatusBadge status={project.status} />
            {r.complejidad && (
              <span style={{
                fontSize: 9, fontWeight: 700, padding: '2px 7px', borderRadius: 20,
                background: (CC[r.complejidad] || '#64748b') + '1a',
                border: `1px solid ${(CC[r.complejidad] || '#64748b')}30`,
                color: CC[r.complejidad] || '#64748b',
              }}>{r.complejidad}</span>
            )}
          </div>

          {/* Meta info */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <User size={11} /> {project.cliente}
            </span>
            {project.contacto && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Phone size={11} /> {project.contacto}
              </span>
            )}
            {project.fechaInicio ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Calendar size={11} /> Inicio: {new Date(project.fechaInicio).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            ) : (
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#f59e0b' }}>
                <Calendar size={11} /> Sin fecha de inicio
              </span>
            )}
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={11} /> {project.duracionSemanas} semanas
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Layers size={11} /> Etapa: <strong style={{ color: '#818cf8' }}>{etapaActual}</strong>
            </span>
          </div>

          {/* Timeline progress */}
          {prog && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                <span>{prog.weeksPassed} sem. transcurridas de {prog.totalWeeks}</span>
                <span style={{ color: prog.isOverdue ? '#ef4444' : 'var(--text-muted)' }}>
                  {prog.isOverdue
                    ? `⚠ ${prog.weeksPassed - prog.totalWeeks} sem. de retraso`
                    : prog.pct === 100
                      ? '✅ Tiempo completado'
                      : `${prog.weeksLeft} sem. restantes`}
                </span>
              </div>
              <div style={{ height: 6, background: 'rgba(0,0,0,.07)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', width: `${prog.pct}%`,
                  background: prog.isOverdue ? '#ef4444' : project.status === 'finalizado' ? '#22c55e' : 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                  borderRadius: 3, transition: 'width .6s ease',
                }} />
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2, textAlign: 'right' }}>{prog.pct}% del tiempo</div>
            </div>
          )}

          {/* Stages progress */}
          {etapas.length > 0 && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                <span>Progreso de etapas</span>
                <span>{etapaIdx}/{etapas.length} ({pctEtapas}%)</span>
              </div>
              <div style={{ display: 'flex', gap: 2 }}>
                {etapas.map((_, i) => (
                  <div key={i} style={{
                    flex: 1, height: 5, borderRadius: 2,
                    background: i < etapaIdx ? '#6366f1' : 'rgba(0,0,0,.08)',
                    transition: 'background .3s',
                  }} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right side */}
        <div style={{ textAlign: 'right', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
          <div style={{ fontWeight: 800, color: '#818cf8', fontSize: 16 }}>{usd(r.costo_total_usd || 0)}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{pen(r.costo_total_usd || 0)}</div>
          <div style={{ display: 'flex', gap: 5 }}>
            <button onClick={() => onEdit(project)} style={{
              background: 'rgba(99,102,241,.1)', border: '1px solid rgba(99,102,241,.25)',
              borderRadius: 6, color: '#818cf8', padding: '5px 8px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600,
            }}>
              <Pencil size={11} /> Editar
            </button>
            <button onClick={() => onDelete(project.id)} style={{
              background: 'rgba(239,68,68,.06)', border: '1px solid rgba(239,68,68,.18)',
              borderRadius: 6, color: '#f87171', padding: '5px 7px', cursor: 'pointer',
              display: 'flex', alignItems: 'center',
            }}>
              <Trash2 size={11} />
            </button>
            <button onClick={() => setExpanded(v => !v)} style={{
              background: 'var(--surface2)', border: '1px solid var(--border)',
              borderRadius: 6, color: 'var(--text-muted)', padding: '5px 7px', cursor: 'pointer',
              display: 'flex', alignItems: 'center',
            }}>
              {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>
        </div>
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div style={{ borderTop: '1px solid var(--border)', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 14 }} className="fade-in">
          {etapas.length > 0 && (
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 }}>Etapas del Proyecto</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {etapas.map((etapa, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 8, padding: '7px 12px',
                    background: i < etapaIdx ? 'rgba(99,102,241,.07)' : i === etapaIdx ? 'rgba(245,158,11,.06)' : 'transparent',
                    borderRadius: 7,
                    border: `1px solid ${i === etapaIdx ? 'rgba(245,158,11,.2)' : 'transparent'}`,
                  }}>
                    <div style={{
                      width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                      background: i < etapaIdx ? '#6366f1' : i === etapaIdx ? '#f59e0b' : 'rgba(0,0,0,.07)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 9, fontWeight: 800,
                      color: i < etapaIdx || i === etapaIdx ? '#fff' : 'var(--text-muted)',
                    }}>
                      {i < etapaIdx ? '✓' : i + 1}
                    </div>
                    <span style={{
                      fontSize: 12, fontWeight: i === etapaIdx ? 700 : 500,
                      color: i < etapaIdx ? '#818cf8' : i === etapaIdx ? '#d97706' : 'var(--text-secondary)',
                    }}>{etapa}</span>
                    {i === etapaIdx && <span style={{ marginLeft: 'auto', fontSize: 10, color: '#f59e0b', fontWeight: 700 }}>← EN CURSO</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
          {project.notas && (
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>Notas Internas</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, background: 'var(--surface2)', borderRadius: 8, padding: '10px 13px', borderLeft: '3px solid var(--accent)' }}>
                {project.notas}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function Proyectos() {
  const { quotes, projects, addProject, updateProject, removeProject } = useQuotes()
  const [showForm, setShowForm] = useState(null)
  const [editingProject, setEditingProject] = useState(null)
  const [filterStatus, setFilterStatus] = useState('todos')
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [search, setSearch] = useState('')

  const enriched = projects.map(p => ({ ...p, quote: quotes.find(q => q.id === p.quoteId) || null }))

  const filtered = enriched
    .filter(p => filterStatus === 'todos' || p.status === filterStatus)
    .filter(p => {
      if (!search) return true
      const s = search.toLowerCase()
      return (
        p.cliente?.toLowerCase().includes(s) ||
        p.quote?.result?.nombre_proyecto?.toLowerCase().includes(s) ||
        p.contacto?.toLowerCase().includes(s)
      )
    })

  const quotesWithoutProject = quotes.filter(q => !projects.some(p => p.quoteId === q.id))

  const counts = {
    activo: projects.filter(p => p.status === 'activo').length,
    pendiente: projects.filter(p => p.status === 'pendiente').length,
    finalizado: projects.filter(p => p.status === 'finalizado').length,
    total: projects.length,
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Topbar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 16, padding: '14px 28px',
        background: 'var(--surface)', borderBottom: '1px solid var(--border)',
        position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-.02em' }}>Proyectos</h1>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 1 }}>{counts.total} proyectos · {counts.activo} activos</div>
        </div>
        <div style={{ flex: 1 }} />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Buscar cliente o proyecto..."
          style={{
            background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 9,
            color: 'var(--text)', padding: '8px 14px', fontSize: 13, outline: 'none', width: 220,
          }}
          onFocus={e => e.target.style.borderColor = 'var(--accent)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />
        <button onClick={() => setShowForm('new')} style={{
          display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px',
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none',
          borderRadius: 9, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
        }}>
          <Plus size={14} /> Nuevo Proyecto
        </button>
      </div>

      <div style={{ padding: '24px 28px' }}>
        {/* Stat cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12, marginBottom: 22 }}>
          {[
            { label: 'Activos', value: counts.activo, color: '#22c55e', icon: '🟢' },
            { label: 'Pendientes', value: counts.pendiente, color: '#f59e0b', icon: '🟡' },
            { label: 'Finalizados', value: counts.finalizado, color: '#818cf8', icon: '✅' },
            { label: 'Total', value: counts.total, color: 'var(--text)', icon: '📁' },
          ].map((s, i) => (
            <div key={i} style={{
              background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
              padding: '14px 16px', boxShadow: 'var(--shadow)',
            }}>
              <div style={{ fontSize: 18, marginBottom: 5 }}>{s.icon}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 18, flexWrap: 'wrap' }}>
          {[['todos', 'Todos'], ...Object.entries(STATUS_CONFIG).map(([k, v]) => [k, v.label])].map(([k, label]) => (
            <button key={k} onClick={() => setFilterStatus(k)} style={{
              padding: '5px 13px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer',
              border: '1px solid', transition: 'all .15s',
              background: filterStatus === k ? 'rgba(99,102,241,.15)' : 'transparent',
              borderColor: filterStatus === k ? 'rgba(99,102,241,.4)' : 'var(--border)',
              color: filterStatus === k ? '#818cf8' : 'var(--text-muted)',
            }}>
              {label}
            </button>
          ))}
        </div>

        {/* New Project Form */}
        {showForm === 'new' && (
          <div style={{ background: 'var(--surface)', border: '1px solid rgba(99,102,241,.35)', borderRadius: 'var(--radius)', padding: '20px 22px', marginBottom: 18, boxShadow: 'var(--shadow)' }} className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#818cf8' }}>Nuevo Proyecto</h3>
              <button onClick={() => setShowForm(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            {quotesWithoutProject.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: 13 }}>
                No hay cotizaciones disponibles.<br />
                <span style={{ color: 'var(--accent)', fontWeight: 600 }}>Crea una cotización primero.</span>
              </div>
            ) : (
              <>
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 }}>Cotización base</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
                    {quotesWithoutProject.map(q => (
                      <button key={q.id} onClick={() => setShowForm(q.id)} style={{
                        textAlign: 'left', padding: '10px 13px',
                        background: showForm === q.id ? 'rgba(99,102,241,.12)' : 'var(--surface2)',
                        border: `1px solid ${showForm === q.id ? 'rgba(99,102,241,.4)' : 'var(--border)'}`,
                        borderRadius: 9, cursor: 'pointer', transition: 'all .15s',
                      }}>
                        <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)' }}>{q.result?.nombre_proyecto || q.idea?.slice(0, 50)}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                          {q.result?.tipo_proyecto} · {q.result?.tiempo_total_semanas} sem · ${q.result?.costo_total_usd?.toLocaleString()}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                {typeof showForm === 'number' && (
                  <ProjectForm
                    quote={quotes.find(q => q.id === showForm)}
                    onSave={(form) => { addProject(showForm, form); setShowForm(null) }}
                    onCancel={() => setShowForm('new')}
                  />
                )}
              </>
            )}
          </div>
        )}

        {/* Edit Project Form */}
        {editingProject && (
          <div style={{ background: 'var(--surface)', border: '1px solid rgba(99,102,241,.35)', borderRadius: 'var(--radius)', padding: '20px 22px', marginBottom: 18, boxShadow: 'var(--shadow)' }} className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#818cf8' }}>Editar Proyecto</h3>
              <button onClick={() => setEditingProject(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <ProjectForm
              quote={quotes.find(q => q.id === editingProject.quoteId)}
              existing={editingProject}
              onSave={(form) => { updateProject(editingProject.id, form); setEditingProject(null) }}
              onCancel={() => setEditingProject(null)}
            />
          </div>
        )}

        {/* Projects list */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 44, marginBottom: 14 }}>📋</div>
            <p style={{ fontSize: 13 }}>
              {filterStatus === 'todos' && !search
                ? 'No hay proyectos aún. Crea uno desde una cotización.'
                : 'No se encontraron proyectos con ese filtro.'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map(p => (
              <div key={p.id}>
                {confirmDelete === p.id ? (
                  <div style={{
                    background: 'rgba(239,68,68,.07)', border: '1px solid rgba(239,68,68,.25)',
                    borderRadius: 'var(--radius)', padding: '14px 18px',
                    display: 'flex', alignItems: 'center', gap: 10,
                  }}>
                    <AlertTriangle size={14} color="#f87171" />
                    <span style={{ fontSize: 13, color: '#f87171', flex: 1 }}>¿Eliminar este proyecto? Esta acción no se puede deshacer.</span>
                    <button onClick={() => { removeProject(p.id); setConfirmDelete(null) }} style={{ padding: '5px 12px', background: '#ef4444', border: 'none', borderRadius: 6, color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Eliminar</button>
                    <button onClick={() => setConfirmDelete(null)} style={{ padding: '5px 12px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>Cancelar</button>
                  </div>
                ) : (
                  <ProjectCard
                    project={p}
                    quote={p.quote}
                    onEdit={(proj) => setEditingProject(proj)}
                    onDelete={(id) => setConfirmDelete(id)}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
