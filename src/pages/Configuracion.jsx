import { useState } from 'react'
import { useSettings } from '../context/SettingsContext'
import { useQuotes } from '../context/QuotesContext'
import { Check, AlertTriangle } from 'lucide-react'

const inp = {
  width: '100%', background: 'var(--surface2)', border: '1px solid var(--border)',
  borderRadius: 8, color: 'var(--text)', padding: '9px 12px', fontSize: 13, outline: 'none',
  transition: 'border-color .15s',
}
const fi = e => e.target.style.borderColor = 'var(--accent)'
const fo = e => e.target.style.borderColor = 'var(--border)'

export default function Configuracion() {
  const { settings, updateSettings } = useSettings()
  const { clearQuotes } = useQuotes()
  const [form, setForm] = useState({ ...settings })
  const [saved, setSaved] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSave = () => {
    updateSettings(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2200)
  }

  const sectionTitle = (emoji, title, subtitle) => (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 3 }}>{emoji} {title}</div>
      {subtitle && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{subtitle}</div>}
    </div>
  )

  const label = (txt) => (
    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 5 }}>{txt}</div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <div style={{
        padding: '16px 28px', background: 'var(--surface)', borderBottom: '1px solid var(--border)',
        position: 'sticky', top: 0, zIndex: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-.02em' }}>Configuración</h1>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 1 }}>Ajusta tarifas, tipo de cambio y proveedor de IA</div>
        </div>
        <button onClick={handleSave} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '9px 18px', background: saved ? '#22c55e' : 'var(--accent)',
          border: 'none', borderRadius: 9, color: '#fff', fontSize: 13, fontWeight: 700,
          cursor: 'pointer', transition: 'background .3s',
        }}>
          <Check size={14} /> {saved ? '¡Guardado!' : 'Guardar Cambios'}
        </button>
      </div>

      <div style={{ padding: '28px', maxWidth: 700, display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Tarifas */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '22px 24px', boxShadow: 'var(--shadow)' }}>
          {sectionTitle('💰', 'Tarifas', 'Valores usados para calcular presupuestos automáticamente')}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              {label('Tarifa por Hora (USD)')}
              <input style={inp} type="number" min="1" value={form.hourlyRateUSD} onChange={e => set('hourlyRateUSD', Number(e.target.value))} onFocus={fi} onBlur={fo} />
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Cuánto cobras por hora de trabajo</div>
            </div>
            <div>
              {label('Tipo de Cambio (S/ por USD)')}
              <input style={inp} type="number" min="1" step="0.01" value={form.exchangeRate} onChange={e => set('exchangeRate', Number(e.target.value))} onFocus={fi} onBlur={fo} />
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Para mostrar precios en soles</div>
            </div>
            <div>
              {label('Multiplicador de Complejidad')}
              <input style={inp} type="number" min="0.5" max="5" step="0.1" value={form.defaultComplexityMultiplier} onChange={e => set('defaultComplexityMultiplier', Number(e.target.value))} onFocus={fi} onBlur={fo} />
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>1x = normal · 1.3x = +30% al total estimado</div>
            </div>
            <div>
              {label('IGV (%)')}
              <input style={inp} type="number" min="0" max="30" value={form.igvRate} onChange={e => set('igvRate', Number(e.target.value))} onFocus={fi} onBlur={fo} />
            </div>
          </div>

          <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 10, padding: '11px 13px', background: 'var(--surface2)', borderRadius: 9, cursor: 'pointer' }}
            onClick={() => set('includeIGV', !form.includeIGV)}>
            <div style={{
              width: 18, height: 18, borderRadius: 5, border: `2px solid ${form.includeIGV ? 'var(--accent)' : 'var(--border)'}`,
              background: form.includeIGV ? 'var(--accent)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              {form.includeIGV && <Check size={11} color="#fff" />}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Incluir IGV en cotizaciones</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>El costo final mostrará el precio con impuesto incluido</div>
            </div>
          </div>

          {/* Preview */}
          <div style={{ marginTop: 14, padding: '12px 14px', background: 'rgba(99,102,241,.06)', border: '1px solid rgba(99,102,241,.18)', borderRadius: 9 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', marginBottom: 7, textTransform: 'uppercase', letterSpacing: '.06em' }}>Vista previa de ejemplo</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <span>100h × ${form.hourlyRateUSD}/h = <strong style={{ color: 'var(--accent)' }}>${(100 * form.hourlyRateUSD * form.defaultComplexityMultiplier).toLocaleString()}</strong></span>
              <span>En soles: <strong style={{ color: '#22c55e' }}>S/ {Math.round(100 * form.hourlyRateUSD * form.defaultComplexityMultiplier * form.exchangeRate).toLocaleString()}</strong></span>
              {form.includeIGV && <span>Con IGV: <strong style={{ color: '#f59e0b' }}>S/ {Math.round(100 * form.hourlyRateUSD * form.defaultComplexityMultiplier * form.exchangeRate * (1 + form.igvRate / 100)).toLocaleString()}</strong></span>}
            </div>
          </div>
        </div>

        {/* Proveedor IA */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '22px 24px', boxShadow: 'var(--shadow)' }}>
          {sectionTitle('🤖', 'Proveedor de IA', 'Elige qué modelo usará Quotify para analizar proyectos')}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              {label('Proveedor')}
              <select style={{ ...inp, cursor: 'pointer' }} value={form.provider} onChange={e => set('provider', e.target.value)} onFocus={fi} onBlur={fo}>
                <option value="groq">Groq (LLaMA · Ultra rápido)</option>
                <option value="gemini">Gemini (Google)</option>
                <option value="openai">OpenAI (GPT-4o)</option>
              </select>
            </div>
            <div>
              {label('API Key')}
              <input style={inp} type="password" value={form.apiKey} onChange={e => set('apiKey', e.target.value)} placeholder="sk-..." onFocus={fi} onBlur={fo} />
            </div>
          </div>

          {/* Provider guides */}
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { prov: 'groq', name: 'Groq', url: 'https://console.groq.com', free: true, note: 'Gratis con límite · LLaMA 3.3 70B · Respuestas en segundos' },
              { prov: 'gemini', name: 'Gemini', url: 'https://aistudio.google.com/app/apikey', free: true, note: 'Gratis con límite · Gemini 1.5 Flash' },
              { prov: 'openai', name: 'OpenAI', url: 'https://platform.openai.com/api-keys', free: false, note: 'De pago · GPT-4o · Mejor calidad' },
            ].map(({ prov, name, url, free, note }) => (
              <div key={prov} style={{
                padding: '10px 13px', borderRadius: 9,
                background: form.provider === prov ? 'rgba(99,102,241,.07)' : 'var(--surface2)',
                border: `1px solid ${form.provider === prov ? 'rgba(99,102,241,.28)' : 'var(--border)'}`,
                transition: 'all .15s',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                  <span style={{ fontWeight: 700, fontSize: 13 }}>{name}</span>
                  {free && <span style={{ fontSize: 9, fontWeight: 700, padding: '1px 6px', borderRadius: 10, background: 'rgba(34,197,94,.15)', color: '#22c55e', border: '1px solid rgba(34,197,94,.3)' }}>GRATIS</span>}
                  <a href={url} target="_blank" rel="noreferrer" style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600, marginLeft: 'auto', textDecoration: 'none' }}>Obtener key →</a>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{note}</div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 13, padding: '10px 13px', background: 'rgba(245,158,11,.06)', border: '1px solid rgba(245,158,11,.2)', borderRadius: 9, fontSize: 12, color: 'var(--text-secondary)' }}>
            ⚠️ <strong>Requiere el servidor backend</strong> (<code>npm start</code> en la carpeta <code>/server</code>). Sin él, las llamadas a la API serán rechazadas por CORS.
          </div>
        </div>

        {/* Datos */}
        <div style={{ background: 'var(--surface)', border: '1px solid rgba(239,68,68,.22)', borderRadius: 'var(--radius)', padding: '22px 24px', boxShadow: 'var(--shadow)' }}>
          {sectionTitle('🗑️', 'Zona de Peligro', 'Estas acciones son irreversibles')}
          {!confirmClear ? (
            <button onClick={() => setConfirmClear(true)} style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px',
              background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.25)',
              borderRadius: 8, color: '#f87171', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            }}>
              <AlertTriangle size={13} /> Eliminar todas las cotizaciones y proyectos
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, color: '#f87171', fontWeight: 600 }}>¿Confirmar? Esto borrará TODO el historial.</span>
              <button onClick={() => { clearQuotes(); setConfirmClear(false) }} style={{ padding: '7px 14px', background: '#ef4444', border: 'none', borderRadius: 7, color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Sí, eliminar todo</button>
              <button onClick={() => setConfirmClear(false)} style={{ padding: '7px 14px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 7, color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>Cancelar</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
