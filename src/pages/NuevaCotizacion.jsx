import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAnalyze } from '../hooks/useAnalyze'
import { useQuotes } from '../context/QuotesContext'
import { useSettings } from '../context/SettingsContext'
import ResultView from '../components/ResultView'
import EditQuoteModal from '../components/EditQuoteModal'
import Topbar from '../components/Topbar'
import { Sparkles, Save, RotateCcw, Pencil } from 'lucide-react'

const EXAMPLES = [
  'Landing page para una barbería con galería de fotos, formulario de contacto y mapa de ubicación.',
  'App móvil para delivery de comida tipo Rappi con tracking en tiempo real y pagos en línea.',
  'Tienda virtual de ropa con carrito, múltiples métodos de pago, inventario y panel de administración.',
  'Sistema de agendamiento de citas médicas para clínica con panel de doctor, paciente y recordatorios por WhatsApp.',
  'Plataforma SaaS de gestión de proyectos tipo Notion con tableros, documentos y colaboración en tiempo real.',
  'Inteligencia artificial para analizar imágenes de radiografías y detectar anomalías con deep learning.',
  'Bot de trading automatizado con estrategias configurables, backtesting y dashboard de resultados.',
  'Marketplace de freelancers tipo Fiverr con sistema de pagos, reviews y mensajería interna.',
]

const PROVIDER_LABEL = { groq: 'Groq', gemini: 'Gemini', openai: 'OpenAI' }

export default function NuevaCotizacion() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { quotes, saveQuote, updateQuote } = useQuotes()
  const { settings } = useSettings()
  const { analyze, loading, error, setError } = useAnalyze()

  const [idea, setIdea] = useState('')
  const [result, setResult] = useState(null)
  const [saved, setSaved] = useState(false)
  const [savedId, setSavedId] = useState(null)
  const [showEdit, setShowEdit] = useState(false)

  // Si viene con :id, cargamos la cotización existente para editar
  useEffect(() => {
    if (id) {
      const q = quotes.find(x => x.id === Number(id))
      if (q) { setIdea(q.idea || ''); setResult(q.result || null); setSaved(true); setSavedId(q.id) }
    }
  }, [id])

  const handleAnalyze = async () => {
    const data = await analyze(idea)
    if (data) { setResult(data); setSaved(false); setSavedId(null) }
  }

  const handleSave = () => {
    if (!result || saved) return
    const entry = saveQuote(idea, result)
    setSaved(true)
    setSavedId(entry.id)
  }

  const handleReset = () => { setIdea(''); setResult(null); setSaved(false); setSavedId(null); setError('') }

  const handleEditSave = (changes) => {
    if (savedId) updateQuote(savedId, changes)
    setResult(prev => ({ ...prev, ...changes.result }))
    setShowEdit(false)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Topbar />
      <div style={{ padding: '28px', maxWidth: 980 }}>
        <div style={{ marginBottom: 22 }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-.02em', marginBottom: 4 }}>
            {id ? 'Editar Cotización' : 'Nueva Cotización'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
            Usando <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{PROVIDER_LABEL[settings.provider] || settings.provider}</span> · ${settings.hourlyRateUSD} USD/hora · Tipo de cambio S/{settings.exchangeRate}
          </p>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 22, marginBottom: 22, boxShadow: 'var(--shadow)' }}>
          <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: 'var(--text)', marginBottom: 9 }}>
            💡 Describe la idea del software
          </label>
          <textarea
            value={idea}
            onChange={e => { setIdea(e.target.value); setError('') }}
            placeholder="Describe con detalle qué quiere el cliente. Puede ser cualquier cosa: landing page, app móvil, e-commerce, IA, sistema de gestión, videojuego..."
            rows={5}
            style={{
              width: '100%', background: 'var(--bg)', border: '1px solid var(--border)',
              borderRadius: 9, color: 'var(--text)', padding: '12px 14px', fontSize: 13,
              resize: 'vertical', outline: 'none', lineHeight: 1.7, transition: 'border-color .15s',
            }}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />

          <div style={{ marginTop: 10 }}>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 7, fontWeight: 700, letterSpacing: '.06em' }}>EJEMPLOS:</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {EXAMPLES.map((ex, i) => (
                <button key={i} onClick={() => setIdea(ex)} style={{
                  background: 'var(--accent-light)', border: '1px solid #d0d5f7',
                  color: 'var(--accent)', fontSize: 11, padding: '3px 9px', borderRadius: 5,
                  cursor: 'pointer',
                }}>
                  {ex.slice(0, 40)}…
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div style={{ marginTop: 11, padding: '11px 13px', background: 'var(--red-bg)', border: '1px solid #fca5a5', borderRadius: 8, color: '#c62828', fontSize: 13 }}>
              ⚠️ {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: 9, marginTop: 13 }}>
            <button onClick={handleAnalyze} disabled={loading || !idea.trim()} style={{
              flex: 1, padding: '12px 18px',
              background: loading || !idea.trim() ? '#c7cffa' : 'var(--accent)',
              border: 'none', borderRadius: 9, color: '#fff', fontSize: 14, fontWeight: 700,
              cursor: loading || !idea.trim() ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
            }}>
              {loading ? <><span className="spin">⚙️</span> Analizando...</> : <><Sparkles size={15} /> Generar Cotización</>}
            </button>

            {result && (
              <>
                <button onClick={handleSave} disabled={saved} style={{
                  padding: '12px 16px', background: 'var(--green-bg)',
                  border: '1px solid #86efac', borderRadius: 9,
                  color: '#166534', fontSize: 13, fontWeight: 700, cursor: saved ? 'default' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: 5,
                }}>
                  <Save size={13} /> {saved ? 'Guardado ✓' : 'Guardar'}
                </button>

                {saved && (
                  <button onClick={() => setShowEdit(true)} style={{
                    padding: '12px 16px', background: 'var(--accent-light)',
                    border: '1px solid #d0d5f7', borderRadius: 9,
                    color: 'var(--accent)', fontSize: 13, fontWeight: 700, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 5,
                  }}>
                    <Pencil size={13} /> Editar
                  </button>
                )}

                <button onClick={handleReset} style={{
                  padding: '12px 16px', background: 'var(--bg)',
                  border: '1px solid var(--border)', borderRadius: 9,
                  color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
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

      {showEdit && savedId && (
        <EditQuoteModal
          quote={quotes.find(q => q.id === savedId)}
          onSave={handleEditSave}
          onClose={() => setShowEdit(false)}
        />
      )}
    </div>
  )
}
