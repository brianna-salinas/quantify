import { useState } from 'react'
import { X, Plus, Trash2, Check } from 'lucide-react'

const inp = {
  width: '100%', background: 'var(--bg)', border: '1px solid var(--border)',
  borderRadius: 8, color: 'var(--text)', padding: '9px 12px', fontSize: 13,
  outline: 'none', transition: 'border-color .15s',
}
const focusIn = e => e.target.style.borderColor = 'var(--accent)'
const focusOut = e => e.target.style.borderColor = 'var(--border)'

const PRIORIDADES = ['Esencial', 'Importante', 'Opcional']
const CATEGORIAS = ['Frontend', 'Backend', 'Fullstack', 'Mobile', 'IA/ML', 'Diseño', 'Infraestructura', 'DevOps']
const PC = { Esencial: '#22c55e', Importante: '#f59e0b', Opcional: '#94a3b8' }

export default function EditQuoteModal({ quote, onSave, onClose }) {
  const r = quote?.result || {}
  const [nombre, setNombre] = useState(r.nombre_proyecto || '')
  const [tipo, setTipo] = useState(r.tipo_proyecto || '')
  const [descripcion, setDescripcion] = useState(r.descripcion || '')
  const [complejidad, setComplejidad] = useState(r.complejidad || 'Media')
  const [semanas, setSemanas] = useState(r.tiempo_total_semanas || 0)
  const [horas, setHoras] = useState(r.horas_totales || 0)
  const [costo, setCosto] = useState(r.costo_total_usd || 0)
  const [resumen, setResumen] = useState(r.resumen_ejecutivo || '')
  const [idea, setIdea] = useState(quote?.idea || '')
  const [features, setFeatures] = useState(r.features ? [...r.features] : [])

  const setFeat = (i, key, val) => setFeatures(prev => prev.map((f, idx) => idx === i ? { ...f, [key]: val } : f))
  const addFeat = () => setFeatures(prev => [...prev, { nombre: '', descripcion: '', prioridad: 'Importante', horas_estimadas: 0, categoria: 'Fullstack' }])
  const removeFeat = (i) => setFeatures(prev => prev.filter((_, idx) => idx !== i))

  const handleSave = () => {
    onSave({
      idea,
      result: {
        ...r,
        nombre_proyecto: nombre,
        tipo_proyecto: tipo,
        descripcion,
        complejidad,
        tiempo_total_semanas: Number(semanas),
        horas_totales: Number(horas),
        costo_total_usd: Number(costo),
        resumen_ejecutivo: resumen,
        features,
      }
    })
  }

  const label = (txt) => (
    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 5 }}>{txt}</div>
  )

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,.55)', zIndex: 100,
      display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
      overflowY: 'auto', padding: '32px 16px',
    }} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div style={{
        background: 'var(--surface)', borderRadius: 'var(--radius)', width: '100%', maxWidth: 760,
        border: '1px solid var(--border)', boxShadow: '0 20px 60px rgba(0,0,0,.25)',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>Editar Cotización</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Modifica cualquier campo y guarda los cambios</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 6, borderRadius: 7 }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* General */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 12, padding: '6px 10px', background: 'var(--surface2)', borderRadius: 6 }}>📋 Información General</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>{label('Nombre del Proyecto')}<input style={inp} value={nombre} onChange={e => setNombre(e.target.value)} onFocus={focusIn} onBlur={focusOut} /></div>
              <div>{label('Tipo de Proyecto')}<input style={inp} value={tipo} onChange={e => setTipo(e.target.value)} onFocus={focusIn} onBlur={focusOut} /></div>
              <div style={{ gridColumn: 'span 2' }}>{label('Descripción')}<textarea style={{ ...inp, resize: 'vertical', lineHeight: 1.6 }} rows={3} value={descripcion} onChange={e => setDescripcion(e.target.value)} onFocus={focusIn} onBlur={focusOut} /></div>
              <div>{label('Complejidad')}
                <select style={inp} value={complejidad} onChange={e => setComplejidad(e.target.value)} onFocus={focusIn} onBlur={focusOut}>
                  {['Baja', 'Media', 'Alta', 'Muy Alta'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>{label('Resumen Ejecutivo')}<textarea style={{ ...inp, resize: 'vertical', lineHeight: 1.6 }} rows={3} value={resumen} onChange={e => setResumen(e.target.value)} onFocus={focusIn} onBlur={focusOut} /></div>
            </div>
          </div>

          {/* Estimaciones */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 12, padding: '6px 10px', background: 'var(--surface2)', borderRadius: 6 }}>📊 Estimaciones</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              <div>{label('Semanas Totales')}<input style={inp} type="number" min="1" value={semanas} onChange={e => setSemanas(e.target.value)} onFocus={focusIn} onBlur={focusOut} /></div>
              <div>{label('Horas Totales')}<input style={inp} type="number" min="0" value={horas} onChange={e => setHoras(e.target.value)} onFocus={focusIn} onBlur={focusOut} /></div>
              <div>{label('Costo Total (USD)')}<input style={inp} type="number" min="0" value={costo} onChange={e => setCosto(e.target.value)} onFocus={focusIn} onBlur={focusOut} /></div>
            </div>
          </div>

          {/* Features */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 12, padding: '6px 10px', background: 'var(--surface2)', borderRadius: 6 }}>⚡ Funcionalidades ({features.length})</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {features.map((f, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 110px 70px 110px 32px', gap: 7, alignItems: 'center', background: 'var(--surface2)', borderRadius: 8, padding: '10px 12px' }}>
                  <input style={{ ...inp, background: 'var(--surface)', fontSize: 12, padding: '7px 10px' }} value={f.nombre} onChange={e => setFeat(i, 'nombre', e.target.value)} placeholder="Nombre del feature" onFocus={focusIn} onBlur={focusOut} />
                  <select style={{ ...inp, background: 'var(--surface)', fontSize: 12, padding: '7px 8px', color: PC[f.prioridad] }} value={f.prioridad} onChange={e => setFeat(i, 'prioridad', e.target.value)} onFocus={focusIn} onBlur={focusOut}>
                    {PRIORIDADES.map(p => <option key={p}>{p}</option>)}
                  </select>
                  <input style={{ ...inp, background: 'var(--surface)', fontSize: 12, padding: '7px 10px' }} type="number" min="0" value={f.horas_estimadas} onChange={e => setFeat(i, 'horas_estimadas', Number(e.target.value))} placeholder="Hrs" onFocus={focusIn} onBlur={focusOut} />
                  <select style={{ ...inp, background: 'var(--surface)', fontSize: 12, padding: '7px 8px' }} value={f.categoria} onChange={e => setFeat(i, 'categoria', e.target.value)} onFocus={focusIn} onBlur={focusOut}>
                    {CATEGORIAS.map(c => <option key={c}>{c}</option>)}
                  </select>
                  <button onClick={() => removeFeat(i)} style={{ background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.3)', borderRadius: 7, color: '#ef4444', cursor: 'pointer', padding: '6px 8px', display: 'flex', alignItems: 'center' }}>
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
            <button onClick={addFeat} style={{
              marginTop: 8, display: 'flex', alignItems: 'center', gap: 5,
              background: 'var(--accent-light)', border: '1px solid #d0d5f7',
              color: 'var(--accent)', fontSize: 12, fontWeight: 600, padding: '7px 13px',
              borderRadius: 8, cursor: 'pointer',
            }}>
              <Plus size={13} /> Agregar Funcionalidad
            </button>
          </div>

          {/* Idea original */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 12, padding: '6px 10px', background: 'var(--surface2)', borderRadius: 6 }}>💬 Idea Original del Cliente</div>
            <textarea style={{ ...inp, resize: 'vertical', lineHeight: 1.7 }} rows={4} value={idea} onChange={e => setIdea(e.target.value)} onFocus={focusIn} onBlur={focusOut} />
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={handleSave} style={{
              flex: 1, padding: '12px 20px', background: 'var(--accent)', border: 'none',
              borderRadius: 9, color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
            }}>
              <Check size={15} /> Guardar Cambios
            </button>
            <button onClick={onClose} style={{
              padding: '12px 20px', background: 'var(--bg)', border: '1px solid var(--border)',
              borderRadius: 9, color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            }}>
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
