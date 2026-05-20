import { useState } from 'react'
import { useAnalyze } from '../hooks/useAnalyze'
import { useQuotes } from '../context/QuotesContext'
import { useSettings } from '../context/SettingsContext'
import ResultView from '../components/ResultView'
import { Sparkles, Save, RotateCcw, FolderPlus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const EXAMPLES = [
  'Landing page para una barbería con galería de fotos, formulario de contacto y mapa de ubicación.',
  'App móvil para delivery de comida tipo Rappi con tracking en tiempo real y pagos en línea.',
  'Tienda virtual de ropa con carrito, múltiples métodos de pago, inventario y panel de administración.',
  'Sistema de agendamiento de citas médicas para clínica con panel de doctor, paciente y recordatorios por WhatsApp.',
  'Plataforma SaaS de gestión de proyectos tipo Notion con tableros, documentos y colaboración en tiempo real.',
  'Bot de trading automatizado con estrategias configurables, backtesting y dashboard de resultados.',
]

export default function NuevaCotizacion() {
  const [idea, setIdea] = useState('')
  const [clientName, setClientName] = useState('')
  const [clientContact, setClientContact] = useState('')
  const [result, setResult] = useState(null)
  const [saved, setSaved] = useState(false)
  const [savedEntry, setSavedEntry] = useState(null)
  const { analyze, loading, error, setError } = useAnalyze()
  const { save, convertToProject } = useQuotes()
  const { settings } = useSettings()
  const navigate = useNavigate()

  const handleAnalyze = async () => {
    const data = await analyze(idea)
    if (data) { setResult(data); setSaved(false); setSavedEntry(null) }
  }

  const handleSave = () => {
    if (!result || saved) return
    const entry = save({ idea, result, clientName, clientContact })
    setSaved(true)
    setSavedEntry(entry)
  }

  const handleConvertToProject = () => {
    if (!savedEntry) return
    const proj = convertToProject(savedEntry)
    navigate('/proyectos')
  }

  const handleReset = () => { setIdea(''); setResult(null); setSaved(false); setSavedEntry(null); setError(''); setClientName(''); setClientContact('') }

  const PROVIDER_LABEL = { groq: 'Groq', gemini: 'Gemini', openai: 'OpenAI' }

  const inp = {
    width: '100%', background: 'rgba(0,0,0,0.28)', border: '1px solid var(--border)',
    borderRadius: 9, color: 'var(--text)', padding: '10px 13px', fontSize: 13,
    outline: 'none', transition: 'border-color 0.15s',
  }

  return (
    <div style={{ padding: '28px 32px', flex: 1, maxWidth: 960 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 4 }}>Nueva Cotización</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          Usando <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{PROVIDER_LABEL[settings.provider] || settings.provider}</span> · ${settings.hourlyRateUSD} USD/hora · Tipo de cambio S/{settings.exchangeRate}
        </p>
      </div>

      <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 22, marginBottom: 22 }}>

        {/* Client info */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: 12, color: '#c7d2fe', marginBottom: 6 }}>👤 Nombre del Cliente</label>
            <input
              value={clientName}
              onChange={e => setClientName(e.target.value)}
              placeholder="Ej: Empresa SAC, Juan Pérez..."
              style={inp}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: 12, color: '#c7d2fe', marginBottom: 6 }}>📞 Contacto / Email</label>
            <input
              value={clientContact}
              onChange={e => setClientContact(e.target.value)}
              placeholder="correo@empresa.com o +51 999..."
              style={inp}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>
        </div>

        <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#c7d2fe', marginBottom: 9 }}>
          💡 Describe la idea del software
        </label>
        <textarea
          value={idea}
          onChange={e => { setIdea(e.target.value); setError('') }}
          placeholder="Describe con detalle qué quiere el cliente. Puede ser cualquier cosa: landing page, app móvil, e-commerce, IA, sistema de gestión..."
          rows={5}
          style={{
            ...inp, resize: 'vertical', lineHeight: 1.7,
          }}
          onFocus={e => e.target.style.borderColor = 'var(--accent)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />

        <div style={{ marginTop: 10 }}>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 7, fontWeight: 700, letterSpacing: '0.06em' }}>EJEMPLOS:</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {EXAMPLES.map((ex, i) => (
              <button key={i} onClick={() => setIdea(ex)} style={{
                background: 'rgba(99,102,241,0.07)', border: '1px solid rgba(99,102,241,0.18)',
                color: '#a5b4fc', fontSize: 11, padding: '3px 9px', borderRadius: 5,
                cursor: 'pointer', transition: 'background 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.16)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(99,102,241,0.07)'}
              >
                {ex.slice(0, 40)}…
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div style={{ marginTop: 11, padding: '11px 13px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 8, color: '#fca5a5', fontSize: 13 }}>
            ⚠️ {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: 9, marginTop: 13, flexWrap: 'wrap' }}>
          <button onClick={handleAnalyze} disabled={loading || !idea.trim()} style={{
            flex: 1, minWidth: 160, padding: '12px 18px',
            background: loading || !idea.trim() ? 'rgba(99,102,241,0.22)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            border: 'none', borderRadius: 9, color: '#fff', fontSize: 14, fontWeight: 700,
            cursor: loading || !idea.trim() ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
          }}>
            {loading ? <><span className="spin">⚙️</span> Analizando...</> : <><Sparkles size={15} /> Generar Cotización</>}
          </button>

          {result && (
            <>
              <button onClick={handleSave} disabled={saved} style={{
                padding: '12px 16px', background: saved ? 'rgba(34,197,94,0.12)' : 'rgba(34,197,94,0.18)',
                border: '1px solid rgba(34,197,94,0.35)', borderRadius: 9,
                color: '#4ade80', fontSize: 13, fontWeight: 700, cursor: saved ? 'default' : 'pointer',
                display: 'flex', alignItems: 'center', gap: 5,
              }}>
                <Save size={13} /> {saved ? 'Guardado ✓' : 'Guardar'}
              </button>
              {saved && (
                <button onClick={handleConvertToProject} style={{
                  padding: '12px 16px', background: 'rgba(99,102,241,0.18)',
                  border: '1px solid rgba(99,102,241,0.4)', borderRadius: 9,
                  color: '#a5b4fc', fontSize: 13, fontWeight: 700, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 5,
                }}>
                  <FolderPlus size={13} /> → Proyecto
                </button>
              )}
              <button onClick={handleReset} style={{
                padding: '12px 16px', background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border)', borderRadius: 9,
                color: 'var(--text-soft)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 5,
              }}>
                <RotateCcw size={13} /> Nueva
              </button>
            </>
          )}
        </div>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '50px 20px' }}>
          <div style={{ fontSize: 38, marginBottom: 14 }} className="spin">⚙️</div>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Analizando con {PROVIDER_LABEL[settings.provider]}...<br />Estimando features, tecnologías y costos.</p>
        </div>
      )}

      {result && !loading && <ResultView result={result} />}
    </div>
  )
}
