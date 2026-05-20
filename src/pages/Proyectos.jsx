import { useState } from 'react'
import { useQuotes } from '../context/QuotesContext'
import { useSettings } from '../context/SettingsContext'
import { FolderKanban, AlertTriangle, Clock, CheckCircle, PauseCircle, XCircle, ChevronDown, ChevronUp, Edit3, X, Save } from 'lucide-react'

const STATUS_CONFIG = {
  cotizacion: { label: 'Cotización', color: '#6366f1', bg: 'rgba(99,102,241,0.12)', icon: '📋' },
  activo:     { label: 'Activo',     color: '#22c55e', bg: 'rgba(34,197,94,0.12)',   icon: '🟢' },
  pausado:    { label: 'Pausado',    color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  icon: '⏸️' },
  completado: { label: 'Completado', color: '#06b6d4', bg: 'rgba(6,182,212,0.12)',   icon: '✅' },
  cancelado:  { label: 'Cancelado',  color: '#ef4444', bg: 'rgba(239,68,68,0.12)',   icon: '❌' },
}

function getWeeksInfo(project) {
  if (!project.startDate || !project.result?.tiempo_total_semanas) return null
  const start = new Date(project.startDate)
  const totalWeeks = project.result.tiempo_total_semanas
  const now = new Date()
  const msPerWeek = 7 * 24 * 60 * 60 * 1000
  const weeksElapsed = Math.max(0, Math.floor((now - start) / msPerWeek))
  const weeksLeft = Math.max(0, totalWeeks - weeksElapsed)
  const progress = Math.min(100, Math.round((weeksElapsed / totalWeeks) * 100))
  const endDate = new Date(start.getTime() + totalWeeks * msPerWeek)
  return { weeksElapsed, weeksLeft, progress, totalWeeks, endDate, start }
}

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.cotizacion
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20,
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}30`,
      display: 'inline-flex', alignItems: 'center', gap: 4,
    }}>
      {cfg.icon} {cfg.label}
    </span>
  )
}

function ProjectModal({ project, onClose, onUpdate }) {
  const { settings } = useSettings()
  const [tab, setTab] = useState('info')
  const [edit, setEdit] = useState({
    clientName: project.clientName || '',
    clientContact: project.clientContact || '',
    status: project.status || 'cotizacion',
    startDate: project.startDate || '',
    currentPhase: project.currentPhase ?? 0,
    notes: project.notes || '',
    cost: project.cost || project.result?.costo_total_usd || 0,
  })

  const weeks = getWeeksInfo(project)
  const phases = project.result?.fases || []
  const usd = n => `$${Number(n).toLocaleString('en-US')}`
  const pen = n => `S/ ${Math.round(n * settings.exchangeRate).toLocaleString('es-PE')}`

  const handleSave = () => {
    onUpdate(project.id, edit)
    onClose()
  }

  const inp = {
    width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)',
    borderRadius: 8, color: 'var(--text)', padding: '9px 12px', fontSize: 13, outline: 'none',
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }} onClick={onClose}>
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 16, width: '100%', maxWidth: 680, maxHeight: '90vh',
        overflow: 'hidden', display: 'flex', flexDirection: 'column',
      }} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 10, color: 'var(--accent)', fontWeight: 700, letterSpacing: '0.1em', marginBottom: 4 }}>PROYECTO</div>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800 }}>{project.result?.nombre_proyecto}</h2>
            {project.clientName && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>👤 {project.clientName}</div>}
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}><X size={18} /></button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', padding: '0 24px' }}>
          {[['info', 'ℹ️ Info'], ['fases', '🗺️ Fases'], ['editar', '✏️ Editar']].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} style={{
              padding: '12px 16px', background: 'none', border: 'none',
              borderBottom: tab === key ? '2px solid var(--accent)' : '2px solid transparent',
              color: tab === key ? 'var(--accent)' : 'var(--text-muted)',
              fontSize: 13, fontWeight: tab === key ? 700 : 400, cursor: 'pointer',
              marginBottom: -1,
            }}>{label}</button>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>

          {tab === 'info' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Alert */}
              {weeks && weeks.weeksLeft <= 2 && project.status === 'activo' && (
                <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 9 }}>
                  <AlertTriangle size={15} color="#ef4444" />
                  <span style={{ fontSize: 13, color: '#fca5a5', fontWeight: 600 }}>¡Quedan solo {weeks.weeksLeft} semana{weeks.weeksLeft !== 1 ? 's' : ''}!</span>
                </div>
              )}

              {/* Status + Dates */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px,1fr))', gap: 10 }}>
                <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px' }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 5 }}>ESTADO</div>
                  <StatusBadge status={project.status} />
                </div>
                <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px' }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 5 }}>COSTO</div>
                  <div style={{ fontWeight: 800, fontSize: 14, color: '#818cf8' }}>{usd(project.cost || project.result?.costo_total_usd || 0)}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{pen(project.cost || project.result?.costo_total_usd || 0)}</div>
                </div>
                {project.startDate && (
                  <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px' }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 5 }}>INICIO</div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{new Date(project.startDate).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                  </div>
                )}
                {weeks && (
                  <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px' }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 5 }}>FIN ESTIMADO</div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{weeks.endDate.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                  </div>
                )}
              </div>

              {/* Progress */}
              {weeks && project.status === 'activo' && (
                <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 12 }}>
                    <span style={{ color: 'var(--text-soft)', fontWeight: 600 }}>Progreso estimado</span>
                    <span style={{ color: '#818cf8', fontWeight: 800 }}>{weeks.progress}%</span>
                  </div>
                  <div style={{ height: 8, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${weeks.progress}%`, background: 'linear-gradient(90deg, #6366f1, #8b5cf6)', borderRadius: 4, transition: 'width 0.5s' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>
                    <span>{weeks.weeksElapsed} sem transcurridas</span>
                    <span>{weeks.weeksLeft} sem restantes</span>
                  </div>
                </div>
              )}

              {/* Client info */}
              {(project.clientContact) && (
                <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px' }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 8 }}>CONTACTO</div>
                  <div style={{ fontSize: 13, color: 'var(--text-soft)' }}>📞 {project.clientContact}</div>
                </div>
              )}

              {/* Current phase */}
              {phases.length > 0 && (
                <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px' }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 8 }}>ETAPA ACTUAL</div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#c7d2fe' }}>
                    {phases[project.currentPhase]?.nombre || phases[0]?.nombre || 'Sin definir'}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                    {phases[project.currentPhase]?.descripcion}
                  </div>
                </div>
              )}

              {/* Notes */}
              {project.notes && (
                <div style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 10, padding: '12px 16px' }}>
                  <div style={{ fontSize: 10, color: 'var(--accent)', marginBottom: 6, fontWeight: 700 }}>NOTAS</div>
                  <div style={{ fontSize: 13, color: 'var(--text-soft)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{project.notes}</div>
                </div>
              )}

              {/* Project description */}
              <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, padding: '10px 0', borderTop: '1px solid var(--border)' }}>
                {project.result?.descripcion}
              </div>
            </div>
          )}

          {tab === 'fases' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                Total: {project.result?.tiempo_total_semanas} semanas · {project.result?.horas_totales}h
              </div>
              {phases.map((fase, i) => {
                const isCurrent = i === (project.currentPhase ?? 0)
                const isDone = i < (project.currentPhase ?? 0)
                return (
                  <div key={i} style={{
                    background: isCurrent ? 'rgba(99,102,241,0.08)' : 'var(--surface2)',
                    border: `1px solid ${isCurrent ? 'rgba(99,102,241,0.35)' : 'var(--border)'}`,
                    borderRadius: 10, padding: '14px 16px',
                    display: 'flex', gap: 14, alignItems: 'flex-start',
                  }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                      background: isDone ? '#22c55e' : isCurrent ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(255,255,255,0.05)',
                      border: `1px solid ${isDone ? '#22c55e' : isCurrent ? 'var(--accent)' : 'var(--border)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 800, color: isDone || isCurrent ? '#fff' : 'var(--text-muted)',
                      marginTop: 1,
                    }}>
                      {isDone ? '✓' : i + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                        <span style={{ fontWeight: 700, fontSize: 14 }}>{fase.nombre}</span>
                        {isCurrent && <span style={{ fontSize: 9, fontWeight: 700, color: 'var(--accent)', background: 'rgba(99,102,241,0.15)', padding: '1px 6px', borderRadius: 10 }}>ACTUAL</span>}
                        {isDone && <span style={{ fontSize: 9, fontWeight: 700, color: '#22c55e', background: 'rgba(34,197,94,0.1)', padding: '1px 6px', borderRadius: 10 }}>COMPLETADA</span>}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 6 }}>{fase.descripcion}</div>
                      <div style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600, marginBottom: 5 }}>⏱ {fase.semanas} semanas</div>
                      {fase.entregables?.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                          {fase.entregables.map((e, j) => (
                            <span key={j} style={{ fontSize: 10, background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.18)', color: '#67e8f9', padding: '2px 7px', borderRadius: 4 }}>{e}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {tab === 'editar' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 5, fontWeight: 600 }}>CLIENTE</label>
                  <input value={edit.clientName} onChange={e => setEdit(p => ({ ...p, clientName: e.target.value }))}
                    placeholder="Nombre del cliente" style={inp} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 5, fontWeight: 600 }}>CONTACTO</label>
                  <input value={edit.clientContact} onChange={e => setEdit(p => ({ ...p, clientContact: e.target.value }))}
                    placeholder="Email o teléfono" style={inp} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 5, fontWeight: 600 }}>ESTADO</label>
                  <select value={edit.status} onChange={e => setEdit(p => ({ ...p, status: e.target.value }))} style={{ ...inp }}>
                    {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                      <option key={k} value={k}>{v.icon} {v.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 5, fontWeight: 600 }}>FECHA DE INICIO</label>
                  <input type="date" value={edit.startDate} onChange={e => setEdit(p => ({ ...p, startDate: e.target.value }))} style={{ ...inp }} />
                </div>
              </div>

              {phases.length > 0 && (
                <div>
                  <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 5, fontWeight: 600 }}>ETAPA ACTUAL ({edit.currentPhase + 1} de {phases.length})</label>
                  <select value={edit.currentPhase} onChange={e => setEdit(p => ({ ...p, currentPhase: Number(e.target.value) }))} style={{ ...inp }}>
                    {phases.map((f, i) => <option key={i} value={i}>{i + 1}. {f.nombre}</option>)}
                  </select>
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 5, fontWeight: 600 }}>COSTO ACORDADO (USD)</label>
                <input type="number" value={edit.cost} onChange={e => setEdit(p => ({ ...p, cost: Number(e.target.value) }))} style={inp} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 5, fontWeight: 600 }}>NOTAS INTERNAS</label>
                <textarea value={edit.notes} onChange={e => setEdit(p => ({ ...p, notes: e.target.value }))}
                  rows={4} placeholder="Observaciones, acuerdos, pendientes..." style={{ ...inp, resize: 'vertical', lineHeight: 1.6 }} />
              </div>

              <button onClick={handleSave} style={{
                padding: '12px 20px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                border: 'none', borderRadius: 9, color: '#fff', fontSize: 14, fontWeight: 700,
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              }}>
                <Save size={14} /> Guardar cambios
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ProjectCard({ project, onOpen, onRemove }) {
  const { settings } = useSettings()
  const weeks = getWeeksInfo(project)
  const cfg = STATUS_CONFIG[project.status] || STATUS_CONFIG.cotizacion
  const phases = project.result?.fases || []
  const usd = n => `$${Number(n).toLocaleString('en-US')}`
  const isAlert = project.status === 'activo' && weeks && weeks.weeksLeft <= 2 && weeks.weeksLeft >= 0

  return (
    <div onClick={onOpen} style={{
      background: 'var(--surface2)', border: `1px solid ${isAlert ? 'rgba(239,68,68,0.4)' : 'var(--border)'}`,
      borderRadius: 'var(--radius)', padding: '18px 20px', cursor: 'pointer',
      transition: 'border-color 0.2s, transform 0.15s',
      position: 'relative',
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = isAlert ? 'rgba(239,68,68,0.7)' : 'var(--border-accent)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = isAlert ? 'rgba(239,68,68,0.4)' : 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)' }}
    >
      {/* Alert banner */}
      {isAlert && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, background: 'rgba(239,68,68,0.08)', borderBottom: '1px solid rgba(239,68,68,0.2)', borderRadius: '14px 14px 0 0', padding: '5px 14px', fontSize: 11, color: '#fca5a5', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
          <AlertTriangle size={11} /> ¡Quedan {weeks.weeksLeft} semana{weeks.weeksLeft !== 1 ? 's' : ''}!
        </div>
      )}

      <div style={{ marginTop: isAlert ? 18 : 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 14, fontFamily: 'var(--font-display)', marginBottom: 3 }}>{project.result?.nombre_proyecto || 'Proyecto sin nombre'}</div>
            {project.clientName && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>👤 {project.clientName}</div>}
            {project.clientContact && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>📞 {project.clientContact}</div>}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
            <StatusBadge status={project.status} />
            <div style={{ fontWeight: 800, fontSize: 14, color: '#818cf8' }}>{usd(project.cost || project.result?.costo_total_usd || 0)}</div>
          </div>
        </div>

        {/* Phase */}
        {phases.length > 0 && (
          <div style={{ fontSize: 12, color: 'var(--text-soft)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ color: 'var(--accent)' }}>▸</span>
            Etapa: <strong>{phases[project.currentPhase ?? 0]?.nombre || phases[0]?.nombre}</strong>
            <span style={{ color: 'var(--text-muted)' }}>({(project.currentPhase ?? 0) + 1}/{phases.length})</span>
          </div>
        )}

        {/* Progress bar */}
        {weeks && project.status === 'activo' && (
          <div style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
              <span>{weeks.weeksElapsed} sem transcurridas</span>
              <span style={{ color: '#818cf8', fontWeight: 700 }}>{weeks.progress}%</span>
              <span>{weeks.weeksLeft} sem restantes</span>
            </div>
            <div style={{ height: 5, background: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{
                height: '100%', width: `${weeks.progress}%`,
                background: weeks.progress >= 90 ? '#ef4444' : weeks.progress >= 70 ? '#f59e0b' : 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                borderRadius: 3, transition: 'width 0.5s',
              }} />
            </div>
          </div>
        )}

        {/* Dates */}
        <div style={{ display: 'flex', gap: 10, fontSize: 11, color: 'var(--text-muted)' }}>
          {project.startDate && <span>🚀 {new Date(project.startDate).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })}</span>}
          {weeks && <span>🏁 {weeks.endDate.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}</span>}
          <span>⏱ {project.result?.tiempo_total_semanas} sem totales</span>
        </div>

        <button
          onClick={e => { e.stopPropagation(); onRemove(project.id) }}
          style={{
            position: 'absolute', top: isAlert ? 36 : 14, right: 14,
            background: 'none', border: 'none', color: 'transparent', cursor: 'pointer', padding: 4, borderRadius: 5,
          }}
          onMouseEnter={e => { e.currentTarget.style.color = '#ef4444' }}
          onMouseLeave={e => { e.currentTarget.style.color = 'transparent' }}
        >
          <X size={13} />
        </button>
      </div>
    </div>
  )
}

export default function Proyectos() {
  const { projects, updateProject, removeProject } = useQuotes()
  const { settings } = useSettings()
  const [selectedProject, setSelectedProject] = useState(null)
  const [filterStatus, setFilterStatus] = useState('todos')

  const usd = n => `$${Number(n).toLocaleString('en-US')}`

  const filtered = filterStatus === 'todos' ? projects : projects.filter(p => p.status === filterStatus)

  const stats = {
    total: projects.length,
    activos: projects.filter(p => p.status === 'activo').length,
    cotizaciones: projects.filter(p => p.status === 'cotizacion').length,
    completados: projects.filter(p => p.status === 'completado').length,
    valorTotal: projects.reduce((s, p) => s + (Number(p.cost) || p.result?.costo_total_usd || 0), 0),
  }

  const alertProjects = projects.filter(p => {
    if (p.status !== 'activo' || !p.startDate || !p.result?.tiempo_total_semanas) return false
    const weeks = getWeeksInfo(p)
    return weeks && weeks.weeksLeft <= 2 && weeks.weeksLeft >= 0
  })

  return (
    <div style={{ padding: '28px 32px', flex: 1 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 4 }}>Proyectos</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{projects.length} proyecto{projects.length !== 1 ? 's' : ''} en total</p>
      </div>

      {/* Alert */}
      {alertProjects.length > 0 && (
        <div style={{ marginBottom: 20, padding: '12px 16px', background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
          <AlertTriangle size={16} color="#ef4444" />
          <div>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#fca5a5' }}>
              {alertProjects.length} proyecto{alertProjects.length !== 1 ? 's' : ''} con plazo próximo:
            </span>
            <span style={{ fontSize: 12, color: '#f87171', marginLeft: 8 }}>
              {alertProjects.map(p => p.result?.nombre_proyecto || p.clientName).join(', ')}
            </span>
          </div>
        </div>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Total', value: stats.total, icon: '📁', color: false },
          { label: 'Activos', value: stats.activos, icon: '🟢', color: '#22c55e' },
          { label: 'Cotizaciones', value: stats.cotizaciones, icon: '📋', color: '#6366f1' },
          { label: 'Completados', value: stats.completados, icon: '✅', color: '#06b6d4' },
          { label: 'Valor Total', value: usd(stats.valorTotal), icon: '💵', color: '#818cf8', wide: true },
        ].map((s, i) => (
          <div key={i} style={{
            background: 'var(--surface2)', border: '1px solid var(--border)',
            borderRadius: 10, padding: '14px 16px',
            gridColumn: s.wide ? 'span 2' : undefined,
          }}>
            <div style={{ fontSize: 18, marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontSize: 18, fontWeight: 800, fontFamily: 'var(--font-display)', color: s.color || 'var(--text)' }}>{s.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 7, marginBottom: 18, flexWrap: 'wrap' }}>
        {[['todos', '📂 Todos'], ...Object.entries(STATUS_CONFIG).map(([k, v]) => [k, `${v.icon} ${v.label}`])].map(([key, label]) => (
          <button key={key} onClick={() => setFilterStatus(key)} style={{
            padding: '6px 14px', borderRadius: 7, fontSize: 12, fontWeight: 600,
            border: filterStatus === key ? '1px solid var(--accent)' : '1px solid var(--border)',
            background: filterStatus === key ? 'rgba(99,102,241,0.15)' : 'transparent',
            color: filterStatus === key ? 'var(--accent)' : 'var(--text-muted)',
            cursor: 'pointer', transition: 'all 0.15s',
          }}>{label}</button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 44, marginBottom: 14 }}><FolderKanban size={44} /></div>
          <p style={{ fontSize: 14 }}>No hay proyectos{filterStatus !== 'todos' ? ' con este estado' : ''}.</p>
          <p style={{ fontSize: 12, marginTop: 6 }}>Convierte una cotización en proyecto desde Historial o Nueva Cotización.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
          {filtered.map(p => (
            <ProjectCard key={p.id} project={p} onOpen={() => setSelectedProject(p)} onRemove={removeProject} />
          ))}
        </div>
      )}

      {selectedProject && (
        <ProjectModal
          project={projects.find(p => p.id === selectedProject.id) || selectedProject}
          onClose={() => setSelectedProject(null)}
          onUpdate={(id, patch) => { updateProject(id, patch); setSelectedProject(prev => ({ ...prev, ...patch })) }}
        />
      )}
    </div>
  )
}
